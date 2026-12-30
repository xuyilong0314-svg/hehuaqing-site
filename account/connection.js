// Transport only: keep the existing project URL, session storage key and callback URLs.
export const ACCOUNT_GATEWAY_ORIGIN = 'https://account-api.hehuaqing.com';
const PROJECT_ORIGIN = 'https://mdwbtgjyrdqfwupvadir.supabase.co';
let connections = new WeakMap();
// Only route choices live here. No persistent data, session or request body.
const ROUTE_AGE_MS = 120000, FAILURE_AGE_MS = 90000;
function accountNetworkChanged() { connections = new WeakMap(); }
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('online', accountNetworkChanged);
  window.addEventListener('offline', accountNetworkChanged);
  window.addEventListener('pageshow', e => { if (e.persisted) accountNetworkChanged(); });
  const link = window.navigator?.connection;
  if (link?.addEventListener) {
    let type = link.type || link.effectiveType;
    link.addEventListener('change', () => {
      const next = link.type || link.effectiveType;
      if (!next || type !== next) accountNetworkChanged();
      type = next;
    });
  }
}

function projectAccountUrl(input) {
  const url = new URL(input instanceof Request ? input.url : String(input));
  return url.origin === PROJECT_ORIGIN && /^\/(auth|rest)\/v1\//.test(url.pathname) ? url : null;
}

export function accountConnectionInput(input, origin = ACCOUNT_GATEWAY_ORIGIN) {
  const request = input instanceof Request;
  const url = projectAccountUrl(input);
  if (!url || origin === PROJECT_ORIGIN) return input;
  if (origin !== ACCOUNT_GATEWAY_ORIGIN) throw new TypeError('未知账号线路');
  const target = ACCOUNT_GATEWAY_ORIGIN + url.pathname + url.search;
  return request ? new Request(target, input) : target;
}

// Race anonymous GET requests with the same non-secret header names used by login.
// Prefer a route that did not just fail a real request, but keep a sole survivor.
export function chooseAccountOrigin(key, fetcher = fetch, timeoutMs = 12000, avoid = '') {
  const origins = [PROJECT_ORIGIN, ACCOUNT_GATEWAY_ORIGIN];
  return new Promise((resolve, reject) => {
    let controllers = [], finished = false, fallback = '', grace, retry;
    const finish = origin => {
      if (finished) return;
      finished = true;
      clearTimeout(deadline); clearTimeout(grace); clearTimeout(retry);
      controllers.forEach(c => c.abort());
      if (origin) resolve(origin);
      else reject(new TypeError('账号连接未成功，请稍后重试。'));
    };
    const deadline = setTimeout(() => finish(fallback), timeoutMs);
    const start = Date.now();
    function probe(legacy) {
      let pending = 2, transient = 0;
      controllers = origins.map(() => new AbortController());
      origins.forEach(async (origin, index) => {
        const headers = {apikey:key, Accept:'application/json'};
        if (!legacy) Object.assign(headers, {
          'Content-Type':'application/json', 'X-Client-Info':'hhq-connection-check/1',
          'X-Supabase-Api-Version':'2024-01-01'
        });
        try {
          const response = await fetcher(origin + '/auth/v1/settings', {
            method:'GET', headers, credentials:'omit', cache:'no-store',
            redirect:'error', signal:controllers[index].signal
          });
          if (finished) return;
          if (response.ok) {
            const settings = await response.json();
            if (finished) return;
            if (typeof settings?.disable_signup === 'boolean' && settings.external?.email === true) {
              if (origin !== avoid) return finish(origin);
              fallback = origin;
              grace = setTimeout(() => finish(origin), 4500);
            }
          } else if (response.status >= 500) transient++;
        } catch { transient++; }
        if (finished || --pending) return;
        // A short network handoff may drop both probes. Retry only public GETs,
        // once with the former headers, without extending the overall deadline.
        if (!fallback && !legacy && transient === 2 && Date.now()-start < 3500 && timeoutMs > 500) {
          retry = setTimeout(() => probe(true), 260);
        } else finish(fallback);
      });
    }
    probe(false);
  });
}

export function resetAccountConnection(key, fetcher = fetch, ticket) {
  const state = connections.get(fetcher)?.get(key);
  if (!state) return;
  if (ticket) {
    // Stale requests may not demote a newer selection or a changed network.
    if (ticket.state !== state || ticket.pending !== state.pending || !ticket.origin) return;
    state.avoid = ticket.origin;
    state.until = Date.now()+FAILURE_AGE_MS;
  }
  // The public "check connection" action keeps recent transport failures.
  state.pending = null;
  return true;
}

export async function connectedAccountInput(input, key, fetcher = fetch, ticket) {
  if (!projectAccountUrl(input)) return input;
  for (let turn=0; turn<3; turn++) {
    let bank = connections.get(fetcher);
    if (!bank) { bank = new Map(); connections.set(fetcher, bank); }
    let state = bank.get(key);
    if (!state) { state = {}; bank.set(key, state); }
    const now = Date.now();
    if (!state.pending || now >= state.expires) {
      state.expires = now+ROUTE_AGE_MS;
      const avoid = now < state.until ? state.avoid : '';
      const selection = chooseAccountOrigin(key, fetcher, 12000, avoid).then(origin => {
        // A sole surviving route can be retried. Recheck soon if it was suspect.
        if (state.pending === selection && avoid === origin) state.expires = Date.now()+8000;
        return origin;
      }).catch(error => {
        if (state.pending === selection) state.pending = null;
        throw error;
      });
      state.pending = selection;
    }
    const pending = state.pending;
    let origin;
    try { origin = await pending; }
    catch (error) { if (connections.get(fetcher) !== bank) continue; throw error; }
    if (connections.get(fetcher) !== bank || state.pending !== pending) continue;
    if (ticket) Object.assign(ticket,{state,pending,origin});
    return accountConnectionInput(input,origin);
  }
  throw new TypeError('账号连接未成功，请稍后重试。');
}
