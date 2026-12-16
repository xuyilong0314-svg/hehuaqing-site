(() => {
  'use strict'
  const root = document.documentElement
  const mode = document.getElementById('mode'), font = document.getElementById('size')
  const dark = matchMedia('(prefers-color-scheme: dark)')
  const key = 'gm-v2-view'
  const sizes = ['标准', '大', '小']
  let prefs = {}
  try { prefs = JSON.parse(localStorage.getItem(key)) || {} } catch {}
  if (!['light','dark'].includes(prefs.mode)) prefs.mode = null
  if (![0,1,2].includes(prefs.size)) prefs.size = 0
  function render() {
    const night = prefs.mode ? prefs.mode === 'dark' : dark.matches
    root.dataset.theme = night ? 'dark' : 'light'
    root.dataset.size = String(prefs.size)
    mode.textContent = night ? '日读' : '夜读'
    mode.setAttribute('aria-label',night ? '切换到日间阅读' : '切换到夜间阅读')
    mode.hidden = false
    if (font) {
      font.setAttribute('aria-label','字号为'+sizes[prefs.size]+'，切换至'+sizes[(prefs.size+1)%3]+'字号')
      font.textContent = prefs.size === 0 ? '字号' : '字号·'+sizes[prefs.size]
      font.hidden = false
    }
  }
  function save() {
    render()
    try { localStorage.setItem(key,JSON.stringify(prefs)) } catch {}
  }
  mode.addEventListener('click',() => {
    prefs.mode = root.dataset.theme === 'dark' ? 'light' : 'dark'
    save()
  })
  dark.addEventListener?.('change',render)
  font?.addEventListener('click',() => {
    const p = [...document.querySelectorAll('#chapter [data-n], #notes li')].find(el => el.getBoundingClientRect().bottom > 92)
    const y = p?.getBoundingClientRect().top
    prefs.size = (prefs.size+1)%3
    save()
    if (p && y < innerHeight) scrollBy(0,p.getBoundingClientRect().top - y)
  })
  render()
})()
