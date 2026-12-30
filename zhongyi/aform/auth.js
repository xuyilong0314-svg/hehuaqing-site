import {safeReturn,pendingReturn} from '../../account/return-to.js?v=20261119-ux-1';
import {connectedAccountInput,resetAccountConnection} from '../../account/connection.js?v=20261230-route-2';
// Only the public application key belongs in this browser bundle.
export function publicApiFetch(key, fetcher = fetch, {timeoutMs = 20000, logoutTimeoutMs = 4000} = {}) {
  if (!key?.startsWith('sb_publishable_')) throw new Error('网站连接参数无效，请联系管理员。');
  return async (input, init = {}) => {
    const headers = new Headers(input instanceof Request ? input.headers : undefined);
    new Headers(init.headers).forEach((value, name) => headers.set(name, value));
    // The gateway requires the publishable key in apikey, never as a user JWT.
    if (headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
    headers.set('apikey', key);
    const url = new URL(input instanceof Request ? input.url : String(input));
    const accountRequest = url.origin === 'https://mdwbtgjyrdqfwupvadir.supabase.co' && /^\/(auth|rest)\/v1\//.test(url.pathname);
    if (!accountRequest) return fetcher(input, {...init, headers});
    const method = String(init.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
    // Only the current user's read-only identity check may use a second route.
    // No form, token, logout, REST, storage or health request is replayed.
    const passwordLogin = method === 'POST' && url.pathname === '/auth/v1/token' &&
      url.searchParams.get('grant_type') === 'password';
    const readIdentity = method === 'GET' && url.pathname === '/auth/v1/user' &&
      !url.search && headers.has('Authorization') && !init.body;
    const controller = new AbortController();
    const callerSignal = init.signal === undefined && input instanceof Request ? input.signal : init.signal;
    let timer, onAbort, ticket;
    const stopped = new Promise((_, reject) => {
      onAbort = () => { controller.abort(); reject(callerSignal?.reason || new DOMException('Aborted', 'AbortError')); };
      if (callerSignal?.aborted) onAbort();
      else callerSignal?.addEventListener('abort', onAbort, {once:true});
      timer = setTimeout(() => {
        if (ticket?.origin) resetAccountConnection(key,fetcher,ticket);
        controller.abort();
        reject(new DOMException('账号请求超时（timeout），请使用原邮箱重试。', 'TimeoutError'));
      }, url.pathname === '/auth/v1/logout' ? logoutTimeoutMs : timeoutMs);
    });
    function checkActive() {
      if (controller.signal.aborted) throw callerSignal?.reason || new DOMException('Aborted', 'AbortError');
    }
    async function sendOnce(connected, firstRead) {
      const request = new AbortController();
      let readTimer;
      const cancel = () => request.abort();
      controller.signal.addEventListener('abort',cancel,{once:true});
      try {
        const work = (async () => {
          const result = await fetcher(connected,{...init,headers,signal:request.signal,
            credentials:'omit',cache:'no-store',redirect:'error'});
          const body = [204,205,304].includes(result.status) || method === 'HEAD' ? null : await result.arrayBuffer();
          return new Response(body,{status:result.status,statusText:result.statusText,headers:result.headers});
        })();
        if (!firstRead && !passwordLogin) return await work;
        const stalled = new Promise((_, reject) => {
          readTimer = setTimeout(() => {
            reject(new DOMException('账号请求超时（timeout）','TimeoutError')); cancel();
          }, passwordLogin ? 12000 : Math.min(7000, Math.max(1, Math.floor(timeoutMs/2))));
        });
        return await Promise.race([work,stalled]);
      } finally {
        clearTimeout(readTimer);
        controller.signal.removeEventListener('abort',cancel);
      }
    }
    async function run() {
      let failed = '', last, error;
      for (let attempt=0; attempt<2; attempt++) {
        checkActive();
        ticket = {};
        const connected = await connectedAccountInput(input,key,fetcher,ticket);
        checkActive();
        if (ticket.origin === failed) {
          ticket = null;
          if (error) throw error;
          return last;
        }
        try {
          last = await sendOnce(connected,readIdentity && attempt===0);
          if (last.status < 500) return last;
          error = null;
        } catch (e) {
          checkActive();
          if (e?.name === 'AbortError') throw e;
          error = e;
        }
        checkActive();
        const changed = resetAccountConnection(key,fetcher,ticket);
        // Warm only public GETs while the reader decides whether to submit again.
        if (passwordLogin && changed) {
          connectedAccountInput(url.origin+'/auth/v1/settings',key,fetcher).catch(()=>{});
        }
        if (!readIdentity || attempt || (!error && ![502,503,504].includes(last.status))) {
          if (error) throw error;
          return last;
        }
        failed = ticket.origin;
      }
    }
    try { return await Promise.race([stopped,run()]); }
    finally { clearTimeout(timer); callerSignal?.removeEventListener('abort',onAbort); }
  };
}

export function authReturnUrl(location) {
  const url = new URL(location.origin + location.pathname);
  const target=safeReturn(new URLSearchParams(location.search||'').get('return')||'')||pendingReturn();
  const suffix=target?'?return='+encodeURIComponent(target):'';
  if (['www.hehuaqing.com', 'hehuaqing.com', 'xuyilong0314-svg.github.io'].includes(url.hostname)) {
    return 'https://www.hehuaqing.com/zhongyi/aform/'+suffix;
  }
  return url.origin + url.pathname + suffix;
}

export function authCallback(hash) {
  const values = new URLSearchParams(hash.replace(/^#/, ''));
  return {
    setup: ['invite', 'magiclink', 'recovery'].includes(values.get('type')) || hash === '#/activate',
    signup: values.get('type') === 'signup',
    hasAccessToken: Boolean(values.get('access_token')),
    error: values.has('error') || values.has('error_code') ? '验证链接已过期或无法使用，请重新获取验证或重设密码邮件。' : '',
    received: values.has('access_token') || values.has('error') || values.has('error_code')
  };
}
