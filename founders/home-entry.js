// 在主站入口 / 与 /#home 上挂载。无存储、无跳转、无网络请求。
(() => {
  if (!['/', '/index.html'].includes(location.pathname)) return;
  const root = document.getElementById('root');
  if (!root || root.dataset.foundersGate === '1') return;
  root.dataset.foundersGate = '1';
  let pending, timeout;
  function stop() {
    pending?.disconnect();
    clearTimeout(timeout);
  }
  function link(name, label) {
    const a = document.createElement('a');
    a.href = '/founders/';
    a.className = name;
    a.textContent = label;
    return a;
  }
  function mount() {
    const entrance = !location.hash || location.hash === '#entrance';
    if (!entrance && location.hash !== '#home') return true;
    const host = root.querySelector(entrance ? '.entry-copy' : '.home-hero');
    if (!host || (!entrance && !host.querySelector('.home-identity'))) return false;
    if (!host.querySelector(':scope > .founders-strip')) {
      const item = link('founders-strip', '');
      for (const [tag, text] of [['span', '创始人晨读'], ['b', '换作你，会怎么选？'], ['i', '做今日选择 →']]) {
        const field = document.createElement(tag);
        field.textContent = text;
        item.append(field);
      }
      // 世界晨报需紧挨 reader-welcome，把新入口放在晨报之前。
      host.insertBefore(item, host.querySelector(':scope > .morning-strip, :scope > .reader-welcome'));
    }
    return true;
  }
  function start() {
    stop();
    if (mount()) return;
    pending = new MutationObserver(() => { if (mount()) stop(); });
    pending.observe(root, {childList:true, subtree:true});
    timeout = setTimeout(stop, 15000);
  }
  addEventListener('hashchange', start);
  addEventListener('pageshow', start);
  addEventListener('pagehide', stop);
  start();
})();
