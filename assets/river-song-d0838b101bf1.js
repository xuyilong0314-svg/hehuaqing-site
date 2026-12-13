// A companion to the two endpapers. No audio URL is assigned before a user gesture.
const AUDIO_URL = '/books/lun-hui-zhi-yan-1/assets/guohe-b077fe39042a.mp3';
const SECONDS = 173.6;
const selector = '.river-volume .book-contents[data-book-id="lun-hui-zhi-yan-1"] .river-song';
const stamp = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
const spoken = seconds => Math.floor(seconds / 60) + '分' + Math.floor(seconds % 60) + '秒';
const lines = ['天又黑喽——', '我看不见你。', '喊我一声呀。', '我听得见你。', '我回来喽——'];

// These MPEG frame offsets apply only to the fingerprinted MP3 above.
// Skip its embedded book cover and Xing header when feeding a raw frame stream.
function startStream(el, fallback) {
  const mime = 'audio/mpeg';
  if (!window.MediaSource?.isTypeSupported?.(mime) || !window.AbortController) return null;
  const source = new MediaSource();
  const url = URL.createObjectURL(source);
  const stop = new AbortController();
  const first = 165803, end = 4333065;
  const spans = [];
  for (let pos = first; pos < end;) {
    const next = Math.min(end, pos + (pos === first ? 98304 : 196608));
    spans.push([pos, next - 1]);
    pos = next;
  }
  const pending = new Map();
  let next = 0, issued = 0, buffer, timer;
  function dispose() {
    clearTimeout(timer);
    stop.abort();
    pending.clear();
    URL.revokeObjectURL(url);
  }
  function recover() {
    if (!stop.signal.aborted) fallback();
  }
  function add() {
    if (stop.signal.aborted || buffer.updating) return;
    try {
      if (next === spans.length) {
        clearTimeout(timer);
        if (source.readyState === 'open') source.endOfStream();
        return;
      }
      if (!pending.has(next)) return;
      const data = pending.get(next);
      pending.delete(next++);
      buffer.appendBuffer(data);
      clearTimeout(timer);
      timer = setTimeout(recover, 30000);
    } catch { recover(); }
  }
  async function loadParts() {
    while (issued < spans.length && !stop.signal.aborted) {
      const index = issued++;
      const [from, to] = spans[index];
      try {
        const res = await fetch(AUDIO_URL, {signal:stop.signal, headers:{Range:'bytes=' + from + '-' + to}});
        if (res.status !== 206 || res.headers.get('content-range') !== 'bytes ' + from + '-' + to + '/' + end) throw Error('unavailable range');
        const data = await res.arrayBuffer();
        if (stop.signal.aborted) return;
        if (data.byteLength !== to - from + 1) throw Error('incomplete range');
        pending.set(index, data);
        add();
      } catch { recover(); return; }
    }
  }
  source.addEventListener('sourceopen', () => {
    if (stop.signal.aborted) return;
    try {
      buffer = source.addSourceBuffer(mime);
      source.duration = 173.636;
      buffer.addEventListener('updateend', add);
      buffer.addEventListener('error', recover);
      for (let i = 0; i < 4; i++) loadParts();
    } catch { recover(); }
  }, {once:true});
  timer = setTimeout(recover, 20000);
  el.src = url;
  return dispose;
}

function attach(aside, actions) {
  if (!document.querySelector('link[data-river-duet]')) {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.dataset.riverDuet = '';
    style.href = '/assets/river-song-14d1454fff21.css';
    document.head.append(style);
  }
  const jump = document.createElement('button');
  jump.className = 'text-link river-jump';
  jump.type = 'button';
  jump.setAttribute('aria-controls', 'river-duet');
  jump.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" aria-hidden="true"><path d="M2 8v2m3.5-5v8M9 2v14m3.5-10v6M16 8v2"/></svg>过河歌';
  const panel = document.createElement('div');
  panel.id = 'river-duet';
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', '过河歌播放器');
  panel.innerHTML = '<div class="river-transport">' +
    '<button type="button" class="river-play"><svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5.8 3.7v12.6L16.2 10Z"/><path d="M4.7 4H8v12H4.7zm7.3 0h3.3v12H12z"/></svg></button>' +
    '<time class="river-now" aria-hidden="true">0:00</time>' +
    '<input type="range" aria-label="过河歌播放进度" min="0" step="1" value="0">' +
    '<time class="river-length" aria-hidden="true"></time>' +
    '<button class="river-words" type="button" aria-expanded="false" aria-controls="river-verses">对唱词<svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4"><path d="m1 1.5 5 5 5-5"/></svg></button>' +
    '</div><audio hidden preload="none"></audio><div class="river-status" role="status"></div>' +
    '<table id="river-verses" aria-label="过河歌对唱词" hidden><caption>《轮回之眼I》远古篇原词 · AI 合成演唱</caption><thead><tr><th scope="col">坡上</th><th scope="col">水边</th></tr></thead><tbody>' +
    lines.map((line, i) => '<tr><td>' + line + '</td><td>' + lines[lines.length - 1 - i] + '</td></tr>').join('') +
    '</tbody></table>';
  const get = css => panel.querySelector(css);
  const audio = get('audio'), start = get('.river-play'), range = get('input');
  const words = get('.river-words'), verses = get('table'), status = get('.river-status');
  const elapsed = get('.river-now'), total = get('.river-length');
  let length = SECONDS, offset = 0, loading, ticket = 0, broken = false, closed = false;
  function label(text) {
    const name = text + '《过河歌》';
    start.setAttribute('aria-label', name);
    start.title = name;
    jump.setAttribute('aria-label', (audio.paused ? name + '，' : '') + '前往过河歌播放器');
    panel.classList.toggle('is-playing', !audio.paused);
  }
  function show(position) {
    range.value = String(Math.floor(position));
    range.style.setProperty('--sung', (100 * Math.min(1, position / length)) + '%');
    range.setAttribute('aria-valuetext', spoken(position) + '，共' + spoken(length));
    elapsed.textContent = stamp(position);
  }
  function setLength(n) {
    length = n;
    range.max = String(Math.ceil(n));
    total.textContent = stamp(n);
    show(offset);
  }
  function clearStatus() {
    clearTimeout(loading);
    status.textContent = '';
  }
  function wait() {
    clearTimeout(loading);
    loading = setTimeout(() => {
      if (!audio.paused && !closed) status.textContent = '正在缓冲…';
    }, 750);
  }
  let release = null;
  function direct() {
    if (!release || closed) return;
    const resume = !audio.paused;
    const position = audio.currentTime || offset;
    release();
    release = null;
    ticket++;
    audio.src = AUDIO_URL;
    offset = position;
    if (resume) { audio.pause(); play(); }
    else { audio.load(); label('播放'); }
  }
  function failed() {
    if (release) { direct(); return; }
    if (closed) return;
    broken = true;
    audio.pause();
    clearStatus();
    status.textContent = '暂时无法播放，轻点播放键重试。';
    label('重新加载');
  }
  function pause() {
    ticket++;
    audio.pause();
    if (!broken) {
      clearStatus();
      label(audio.ended ? '重播' : '播放');
    }
  }
  function play() {
    if (closed || !audio.paused) return;
    const attempt = ++ticket;
    clearStatus();
    if (audio.ended || offset >= length) offset = 0;
    if (broken || !audio.hasAttribute('src')) {
      if (!broken) {
        try { release = startStream(audio, direct); } catch { release = null; }
      }
      if (!release) audio.src = AUDIO_URL;
      broken = false;
    }
    // The site's album player is a sibling of the page, in the same React root.
    aside.closest('#root')?.querySelectorAll('audio').forEach(other => {
      if (other !== audio && !other.paused) other.pause();
    });
    import('/books/book-listening.js?v=20261121-1').then(m => {
      if (attempt === ticket && !audio.paused) m.pauseBookListening();
    }).catch(() => {});
    // Keep play() in the original gesture for iOS. Never change volume or mute state.
    const promise = audio.play();
    label('暂停');
    wait();
    promise?.catch(err => {
      if (attempt !== ticket || closed || broken || err.name === 'AbortError') return;
      if (err.name === 'NotAllowedError') {
        pause();
        status.textContent = '请轻点播放键开始。';
      } else failed();
    });
  }
  function toggle() {
    if (audio.paused) play();
    else pause();
  }
  function otherPlaying(event) {
    if (event.target !== audio && event.target instanceof HTMLMediaElement && !audio.paused) pause();
  }
  audio.addEventListener('loadedmetadata', () => {
    if (closed || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    offset = Math.min(offset, audio.duration);
    setLength(audio.duration);
    if (offset > 0) audio.currentTime = offset;
  });
  audio.addEventListener('timeupdate', () => {
    if (!broken && audio.readyState && !closed) {
      offset = audio.currentTime;
      show(offset);
    }
  });
  audio.addEventListener('playing', () => { clearStatus(); label('暂停'); });
  audio.addEventListener('pause', () => {
    if (audio.paused && !broken && !closed) { clearStatus(); label(audio.ended ? '重播' : '播放'); }
  });
  audio.addEventListener('waiting', wait);
  audio.addEventListener('error', failed);
  audio.addEventListener('ended', () => { show(length); label('重播'); });
  range.addEventListener('input', () => {
    offset = Math.min(length, Number(range.value));
    if (!broken && audio.readyState) audio.currentTime = offset;
    show(offset);
  });
  range.addEventListener('keydown', event => {
    if (event.code === 'Space' && !event.repeat) { event.preventDefault(); toggle(); }
  });
  start.addEventListener('click', toggle);
  jump.addEventListener('click', () => {
    play();
    start.focus({preventScroll: true});
    const target = aside.offsetHeight + 100 <= innerHeight ? aside : panel;
    target.scrollIntoView({block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  });
  words.addEventListener('click', () => {
    verses.hidden = !verses.hidden;
    words.setAttribute('aria-expanded', String(!verses.hidden));
    if (!verses.hidden) panel.scrollIntoView({block: 'nearest', behavior: 'instant'});
  });
  setLength(length);
  label('播放');
  aside.querySelector('.lh-diptych').after(panel);
  actions.append(jump);
  document.addEventListener('play', otherPlaying, true);
  window.addEventListener('pagehide', pause);
  return {
    panel,
    destroy() {
      closed = true;
      document.removeEventListener('play', otherPlaying, true);
      window.removeEventListener('pagehide', pause);
      pause();
      release?.();
      release = null;
      if (audio.hasAttribute('src')) { audio.removeAttribute('src'); audio.load(); }
      panel.remove();
      jump.remove();
    }
  };
}

// The reader swaps a single main element on both direct and hash navigation.
let mounted;
function sync() {
  if (mounted?.panel.isConnected) return;
  if (mounted) { mounted.destroy(); mounted = null; }
  const aside = document.querySelector(selector);
  const actions = aside?.closest('.river-volume').querySelector('.river-title .actions');
  if (actions && aside.querySelector('.lh-diptych') && !aside.querySelector('#river-duet')) mounted = attach(aside, actions);
}
if (typeof document !== 'undefined') {
const root = document.querySelector('#root') || document.body;
new MutationObserver(changes => {
  if (!mounted && !changes.some(change => Array.from(change.addedNodes).some(node =>
    node.nodeType === 1 && (node.matches('.river-volume,.river-song') || node.querySelector('.river-volume'))))) return;
  sync();
}).observe(root, {childList:true, subtree:true});
sync();
}
