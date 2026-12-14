// These services remain independent. Only return catalogue summaries, never
// bodies, titles, attachments or reader identities. A link grants no access.
const reader = Object.freeze({morning:'/morning/mine/', founders:'/account/founders/'});

function published(dates) {
  if (!Array.isArray(dates)) throw new Error('Invalid catalogue');
  // A Shanghai publishing day begins at 07:00 (23:00 UTC the previous day).
  const cutoff = new Date(Date.now() + 3600000).toISOString().slice(0, 10);
  const days = new Set();
  let latest = '';
  for (const d of dates) {
    if (typeof d !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(d) ||
        new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) !== d) {
      throw new Error('Invalid date');
    }
    if (d > cutoff) continue;
    days.add(d);
    if (d > latest) latest = d;
  }
  return {status:days.size ? 'ready' : 'empty', count:days.size, latest};
}

export async function checkLegacy(id, rpc) {
  if (id !== 'morning' && id !== 'founders') throw new TypeError('Unknown catalogue');
  const href = reader[id];
  let owner = null;
  const state = status => ({status, owner, count:0, latest:'', href});
  try {
    if (id === 'founders') {
      const library = await rpc('founder_library');
      if (typeof library?.owner !== 'boolean' || !Array.isArray(library.issues)) return state('error');
      owner = library.owner;
      if (!owner && !library.issues.length) return state('denied');
      return {href, owner, ...published(library.issues.map(issue => issue?.day))};
    }
    const account = await rpc('number_character_context');
    if (typeof account?.is_owner !== 'boolean') return state('error');
    owner = account.is_owner;
    if (!owner) {
      const permission = await rpc('morning_reader_status');
      if (permission === false) return state('denied');
      if (permission !== true) return state('error');
    }
    const days = await rpc(owner ? 'morning_library' : 'morning_reader_library');
    return {href, owner, ...published(days)};
  } catch (error) {
    if (error?.code === 'PGRST202' || error?.code === '42883') return state('pending');
    if (error?.code === '42501' || error?.status === 403) return state('denied');
    return state('error');
  }
}
