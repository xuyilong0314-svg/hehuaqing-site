// Keep compressed input in the File; never turn a camera original into a preview or a data URL.
const LONG_EDGE = 1600;
const invalidPhoto = () => Error('无法读取照片，请重新选择 JPG、PNG 或 WebP 图片。');
const oversized = () => Object.assign(Error('照片分辨率过高，请选用较小的照片。'),{code:'photo_resolution'});
const fit = (w, h, scale = Math.min(1, LONG_EDGE / Math.max(w,h))) =>
  [Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale))];

// EXIF's orientation is applied by the browser. Only the fallback resize needs
// to know whether to swap its requested dimensions. Ignore all other metadata.
function swapsAxes(view, offset, end) {
  if (end-offset < 14 || view.getUint32(offset)!==0x45786966 || view.getUint16(offset+4)!==0) return false;
  const start = offset + 6, little = view.getUint16(start)===0x4949;
  if (view.getUint16(start+2, little)!==42) return false;
  let p = start + view.getUint32(start+4, little);
  if (p+2 > end) return false;
  const count = view.getUint16(p, little);
  p += 2;
  for (let i=0; i<count && p+12<=end; i++, p+=12) {
    if (view.getUint16(p,little)!==0x112 || view.getUint16(p+2,little)!==3 || view.getUint32(p+4,little)!==1) continue;
    const orientation = view.getUint16(p+8,little);
    return orientation>=5 && orientation<=8;
  }
  return false;
}

async function dimensions(file) {
  // Bound the header read even when a malformed file announces enormous dimensions.
  const head = file.slice(0, 512*1024);
  const buffer = head.arrayBuffer ? await head.arrayBuffer() : await new Response(head).arrayBuffer();
  const bytes = new Uint8Array(buffer), v = new DataView(buffer), n = bytes.length;
  if (n<12) throw invalidPhoto();
  if (v.getUint16(0)===0xffd8) {
    let swap = false, p = 2;
    while (p+4<=n && bytes[p]===0xff) {
      while (bytes[p]===0xff) p++;
      const kind = bytes[p++];
      if (kind===0xda || kind===0xd9 || p+2>n) break;
      const len = v.getUint16(p), end = p+len;
      if (len<2 || end>n) break;
      if (kind===0xe1 && swapsAxes(v,p+2,end)) swap = true;
      if (kind>=0xc0 && kind<=0xcf && ![0xc4,0xc8,0xcc].includes(kind) && len>=8)
        return {w:v.getUint16(p+5),h:v.getUint16(p+3),jpeg:true,swap};
      p = end;
    }
  }
  if (n>=24 && v.getUint32(0)===0x89504e47 && v.getUint32(12)===0x49484452)
    return {w:v.getUint32(16),h:v.getUint32(20)};
  if (n>=30 && v.getUint32(0)===0x52494646 && v.getUint32(8)===0x57454250) {
    switch (v.getUint32(12)) {
      case 0x56503858: return {w:1+(v.getUint32(24,true)&0xffffff),h:1+(v.getUint32(26,true)>>>8)}; // VP8X
      case 0x5650384c: return {w:1+(v.getUint16(21,true)&16383),h:1+((v.getUint32(21,true)>>>14)&16383)}; // VP8L
      case 0x56503820: return {w:v.getUint16(26,true)&16383,h:v.getUint16(28,true)&16383}; // VP8
    }
  }
  throw invalidPhoto();
}

async function drawPhoto(file, paint) {
  const {w,h,jpeg,swap} = await dimensions(file);
  if (!w || !h) throw invalidPhoto();
  if (w*h>80e6 || Math.max(w,h)>32768) throw oversized();
  const edge = Math.max(w,h);
  if (jpeg && edge>LONG_EDGE && typeof ImageDecoder==='function' && file.stream &&
      typeof VideoFrame==='function' && 'rotation' in VideoFrame.prototype) {
    // JPEG decoders commonly support native 1/8 scale steps. Ask for the
    // smallest step at or above our output, then finish the resize on canvas.
    const step = Math.ceil(8*LONG_EDGE/edge)/8;
    const [desiredWidth,desiredHeight] = fit(w,h,step);
    let decoder, frame;
    try {
      decoder = new ImageDecoder({type:'image/jpeg', data:file.stream(), desiredWidth, desiredHeight});
      ({image:frame} = await decoder.decode({frameIndex:0}));
      paint(frame,frame.displayWidth,frame.displayHeight);
      return;
    } catch { /* Older embedded engines may expose only some WebCodecs operations. */ }
    finally { frame?.close(); decoder?.close(); }
  }
  // An engine without scaled JPEG decode can allocate the entire source buffer.
  if (w*h>32e6) throw oversized();
  if (jpeg && edge>LONG_EDGE && typeof createImageBitmap==='function') {
    const [resizeWidth,resizeHeight] = swap ? fit(h,w) : fit(w,h);
    let bitmap;
    try {
      bitmap = await createImageBitmap(file,{imageOrientation:'from-image',resizeWidth,resizeHeight,resizeQuality:'high'});
      paint(bitmap,bitmap.width,bitmap.height);
      return;
    } catch { /* Fall back to the platform image element. */ }
    finally { bitmap?.close(); }
  }
  const image = new Image(), url = URL.createObjectURL(file);
  try {
    await new Promise((resolve,reject)=>{
      image.onload=resolve;
      image.onerror=()=>reject(invalidPhoto());
      image.src=url;
    });
    paint(image,image.naturalWidth,image.naturalHeight);
  } finally {
    image.onload=image.onerror=null;
    image.removeAttribute('src');
    URL.revokeObjectURL(url);
  }
}

export async function preparePhoto(file) {
  const canvas = document.createElement('canvas');
  try {
    await drawPhoto(file,(source,w,h)=>{
      if (!w || !h) throw invalidPhoto();
      [canvas.width,canvas.height] = fit(w,h);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw invalidPhoto();
      ctx.fillStyle='#fff';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(source,0,0,canvas.width,canvas.height);
    });
    const encode = quality => new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
    const jpeg = await encode(.88);
    if (!jpeg?.size) throw invalidPhoto();
    if (jpeg.size>480*1024) {
      const smaller = await encode(.78);
      if (smaller?.size && smaller.size<jpeg.size) return smaller;
    }
    return jpeg;
  } finally { canvas.width=canvas.height=0; }
}
