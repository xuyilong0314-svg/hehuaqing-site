const checked = new WeakMap();
// An opaque in-memory reference, valid only for the current identity in this tab.
// This never authorizes a read. It only associates UI state with a checked session.
const readers = new WeakMap();
export function readerToken(client) { return readers.get(client)?.token; }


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
    if (!state.id) { readers.delete(client); return {status:'guest', client}; }
    if (readers.get(client)?.id !== state.id) readers.set(client, {id:state.id, token:{}});
    const {data, error} = await client.rpc('number_character_context');
    if (error || typeof data?.is_owner !== 'boolean') throw Error();
    if (await currentUser(client) !== state.id || checked.get(client) !== state) throw Error();
    if (data.is_owner) return {status:'owner',client};
    const result=await client.rpc('morning_reader_status');
    if (result.error?.code==='PGRST202'||result.status===404) return {status:'pending',client};
    if (result.error || typeof result.data!=='boolean') throw Error();
    if (await currentUser(client)!==state.id || checked.get(client)!==state)throw Error();
    return {status:result.data?'reader':'other',client};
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
    const current = session?.user?.id ?? null;
    const baseline = checked.get(client)?.id;
    // A failed initial session lookup has no baseline. Let the user retry once.
    if (event === 'INITIAL_SESSION' && (baseline === undefined || current === baseline)) return;
    if (event === 'SIGNED_OUT' || current !== readers.get(client)?.id) readers.delete(client);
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
