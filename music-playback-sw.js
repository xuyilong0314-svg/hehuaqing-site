// Use a versioned URL in the catalog if the bytes of an existing song change.
const CACHE_NAME = 'hhq-music-playback-v1';
const MAX_TRACK_BYTES = 24 * 1024 * 1024;
const MAX_CACHE_BYTES = 96 * 1024 * 1024;
const saving = new Set();
let trimming = Promise.resolve();

function publicAudioUrl(value) {
  let url;
  try { url = new URL(value, self.location.origin); }
  catch { return null; }
  if (url.origin === self.location.origin && /^\/music\/(shixu|xiangsheng|shenti)\/\d{2}\.(mp3|m4a)$/.test(url.pathname)) {
    return url.href;
  }
  return null;
}

function contentLength(response) {
  return Number(response.headers.get('Content-Length'));
}

function isFullAudio(response) {
  const size = contentLength(response);
  return response.status === 200 && response.body && Number.isSafeInteger(size) && size > 0 && size <= MAX_TRACK_BYTES
    && !response.headers.has('Content-Encoding') && /^audio\//i.test(response.headers.get('Content-Type') || '');
}

async function trim(cache) {
  const keys = await cache.keys();
  const sizes = await Promise.all(keys.map(async key => {
    const response = await cache.match(key);
    if (!response) return 0;
    response.body?.cancel().catch(() => {});
    return contentLength(response);
  }));
  let total = sizes.reduce((sum, size) => sum + size, 0);
  for (const [index, key] of keys.entries()) {
    if (total <= MAX_CACHE_BYTES) break;
    if (await cache.delete(key)) total -= sizes[index];
  }
}

function save(cache, url, response) {
  return cache.put(url, response).then(() => {
    trimming = trimming.catch(() => {}).then(() => trim(cache));
    return trimming;
  });
}

function partialResponse(response, body, start, end, size) {
  const headers = new Headers(response.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(body, { status: 206, headers });
}

async function fromCache(response, range) {
  if (!range) return response;
  const [, from, to] = range;
  const size = contentLength(response);
  const start = from ? Number(from) : Math.max(0, size - Number(to));
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
  if (start >= size || end < start) {
    response.body?.cancel().catch(() => {});
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  if (start === 0) {
    const body = end + 1 === size ? response.body : firstBytes(response.body, end + 1);
    return partialResponse(response, body, start, end, size);
  }
  const audio = await response.blob();
  return partialResponse(response, audio.slice(start, end + 1), start, end, size);
}

// A short initial range can start playing while the same download fills the cache.
function firstBytes(body, length) {
  const reader = body.getReader();
  let remaining = length;
  return new ReadableStream({
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) { controller.close(); return; }
      controller.enqueue(value.subarray(0, remaining));
      remaining -= value.byteLength;
      if (remaining <= 0) {
        controller.close();
        reader.cancel().catch(() => {});
      }
    },
    cancel() { reader.cancel().catch(() => {}); },
  });
}

async function playAudio(request, url) {
  const header = request.headers.get('Range');
  const validator = request.headers.get('If-Range');
  const range = header?.trim().match(/^bytes=(\d*)-(\d*)$/i);
  if (header && (!range || (!range[1] && !range[2]))) {
    return { response: await fetch(request) };
  }
  const cache = await caches.open(CACHE_NAME).catch(() => null);
  const cached = await cache?.match(url).catch(() => null);
  if (cached) {
    if (validator && validator !== cached.headers.get('ETag') && validator !== cached.headers.get('Last-Modified')) {
      cached.body?.cancel().catch(() => {});
      return { response: await fetch(request) };
    }
    try { return { response: await fromCache(cached, range) }; }
    catch { /* A storage error must not interrupt online playback. */ }
  }

  // Let the browser probe the format or seek in a file while it is being saved.
  if (!cache || validator || saving.has(url) || (range && (range[1] !== '0' || (range[2] && Number(range[2]) <= 1)))) {
    return { response: await fetch(request) };
  }

  saving.add(url);
  const full = await fetch(url).catch(() => null);
  if (!full || !isFullAudio(full)) {
    saving.delete(url);
    if (full && !range) return { response: full };
    full?.body?.cancel().catch(() => {});
    return { response: await fetch(request) };
  }

  const saved = save(cache, url, full.clone()).finally(() => saving.delete(url));
  if (!range) return { response: full, saved };
  const size = contentLength(full);
  const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  const body = end + 1 === size ? full.body : firstBytes(full.body, end + 1);
  return { response: partialResponse(full, body, 0, end, size), saved };
}

// The first play can begin during installation. Save that song once the worker is ready.
async function saveFirstPlay(url) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(url);
  cached?.body?.cancel().catch(() => {});
  if (cached || saving.has(url)) return;
  saving.add(url);
  try {
    const response = await fetch(url);
    if (isFullAudio(response)) await save(cache, url, response);
    else response.body?.cancel().catch(() => {});
  } finally {
    saving.delete(url);
  }
}

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.destination !== 'audio') return;
  const url = publicAudioUrl(request.url);
  if (!url) return;
  const result = playAudio(request, url);
  event.respondWith(result.then(({ response }) => response));
  event.waitUntil(result.then(({ saved }) => saved).catch(() => {}));
});
self.addEventListener('message', event => {
  if (event.data?.type !== 'cache-first-music-play' || typeof event.data.src !== 'string') return;
  const url = publicAudioUrl(event.data.src);
  if (url) event.waitUntil(saveFirstPlay(url).catch(() => {}));
});
