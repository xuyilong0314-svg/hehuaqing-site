const checked = new WeakMap();

async function currentUser(client) {
  const {data, error} = await client.auth.getSession();
  if (error || !data || data.session === undefined) throw Error();
  if (data.session === null) return null;
  const id = data.session?.user?.id;
  if (typeof id !== 'string' || !id) throw Error();
  return id;
}

// 仅用于显示控制。正文的每次读取和写入仍须由服务器独立验证本人权限。
export async function checkOwner() {
  let client = null;
  try {
    const {getClient, storageKey} = await import('/account/client.js?v=20261121-gender-1');
    client = await getClient();
    const state = {storageKey, id: undefined};
    checked.set(client, state);
    state.id = await currentUser(client);
    if (checked.get(client) !== state) throw Error();
    if (!state.id) return {status:'guest', client};
    const {data, error} = await client.rpc('number_character_context');
    if (error || typeof data?.is_owner !== 'boolean') throw Error();
    if (await currentUser(client) !== state.id || checked.get(client) !== state) throw Error();
    return {status:data.is_owner ? 'owner' : 'other', client};
  } catch {
    return {status:'error', client};
  }
}

// 回调只接收事件名。同步撤下私有内容并使旧请求失效，setTimeout 后再重验，
// 不在 Supabase 认证回调内等待异步操作。每个 client 只挂一次，返回卸载函数。
export function watch(client, callback) {
  if (!client) return () => {};
  const invalidate = reason => {
    checked.delete(client);
    callback(reason);
  };
  const key = checked.get(client)?.storageKey;
  const {data:{subscription}} = client.auth.onAuthStateChange((event, session) => {
    if (event === 'INITIAL_SESSION' && (session?.user?.id ?? null) === checked.get(client)?.id) return;
    invalidate(event);
  });
  const storage = event => {
    if (event.key === key || event.key === null) invalidate('STORAGE');
  };
  const focus = () => { if(!document.hidden)invalidate('FOCUS'); };
  const restore = event => { if (event.persisted) invalidate('RESTORE'); };
  window.addEventListener('storage', storage);
  window.addEventListener('focus', focus);
  window.addEventListener('pageshow', restore);
  return () => {
    subscription.unsubscribe();
    window.removeEventListener('storage', storage);
    window.removeEventListener('focus', focus);
    window.removeEventListener('pageshow', restore);
  };
}
