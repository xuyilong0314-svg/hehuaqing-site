
;(()=>{
 const root=document.documentElement
 const fallback=()=>{root.classList.add('print-fallback');root.dataset.lettering='system'}
 if(!document.fonts){fallback();return}
 const audit=()=>{
  for(const face of document.fonts)if(face.family.replace(/["']/g,'')==='HHQEdition'&&face.status==='error'){fallback();return}
  if(!root.classList.contains('print-fallback'))root.dataset.lettering='ready'
 }
 document.fonts.addEventListener('loadingerror',audit)
 document.fonts.addEventListener('loadingdone',audit)
 document.addEventListener('DOMContentLoaded',()=>document.fonts.ready.then(audit))
})()


;
window.ICONS={"book": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0\" />\n  <path d=\"M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0\" />\n  <path d=\"M3 6l0 13\" />\n  <path d=\"M12 6l0 13\" />\n  <path d=\"M21 6l0 13\" />", "book-2": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M19 4v16h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12\" />\n  <path d=\"M19 16h-12a2 2 0 0 0 -2 2\" />\n  <path d=\"M9 8h6\" />", "feather": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M4 20l10 -10m0 -5v5h5m-9 -1v5h5m-9 -1v5h5m-5 -5l4 -4l4 -4\" />\n  <path d=\"M19 10c.638 -.636 1 -1.515 1 -2.486a3.515 3.515 0 0 0 -3.517 -3.514c-.97 0 -1.847 .367 -2.483 1m-3 13l4 -4l4 -4\" />", "music": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 17a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" />\n  <path d=\"M13 17a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" />\n  <path d=\"M9 17v-13h10v13\" />\n  <path d=\"M9 8h10\" />", "headphones": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M4 15a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2l0 -3\" />\n  <path d=\"M15 15a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2l0 -3\" />\n  <path d=\"M4 15v-3a8 8 0 0 1 16 0v3\" />", "sunrise": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 17h1m16 0h1m-15.4 -6.4l.7 .7m12.1 -.7l-.7 .7m-9.7 5.7a4 4 0 0 1 8 0\" />\n  <path d=\"M3 21l18 0\" />\n  <path d=\"M12 9v-6l3 3m-6 0l3 -3\" />", "arrow-up-right": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M17 7l-10 10\" />\n  <path d=\"M8 7l9 0l0 9\" />", "arrow-narrow-right": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M5 12l14 0\" />\n  <path d=\"M15 16l4 -4\" />\n  <path d=\"M15 8l4 4\" />", "arrow-right": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M5 12l14 0\" />\n  <path d=\"M13 18l6 -6\" />\n  <path d=\"M13 6l6 6\" />", "arrow-left": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M5 12l14 0\" />\n  <path d=\"M5 12l6 6\" />\n  <path d=\"M5 12l6 -6\" />", "chevron-left": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M15 6l-6 6l6 6\" />", "chevron-down": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M6 9l6 6l6 -6\" />", "chevron-right": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M9 6l6 6l-6 6\" />", "menu-2": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M4 6l16 0\" />\n  <path d=\"M4 12l16 0\" />\n  <path d=\"M4 18l16 0\" />", "x": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M18 6l-12 12\" />\n  <path d=\"M6 6l12 12\" />", "dots": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M4 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" />\n  <path d=\"M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" />\n  <path d=\"M18 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" />", "search": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0\" />\n  <path d=\"M21 21l-6 -6\" />", "heart": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572\" />", "lock": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6\" />\n  <path d=\"M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0\" />\n  <path d=\"M8 11v-4a4 4 0 1 1 8 0v4\" />", "bookmark": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M18 7v14l-6 -4l-6 4v-14a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4\" />", "bookmarks": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M15 10v11l-5 -3l-5 3v-11a3 3 0 0 1 3 -3h4a3 3 0 0 1 3 3\" />\n  <path d=\"M11 3h5a3 3 0 0 1 3 3v11\" />", "moon": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454l0 .008\" />", "sun": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0\" />\n  <path d=\"M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7\" />", "user": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0\" />\n  <path d=\"M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2\" />", "circle-check": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0\" />\n  <path d=\"M9 12l2 2l4 -4\" />", "check": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M5 12l5 5l10 -10\" />", "layout-list": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -2\" />\n  <path d=\"M4 16a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -2\" />", "list": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M9 6l11 0\" />\n  <path d=\"M9 12l11 0\" />\n  <path d=\"M9 18l11 0\" />\n  <path d=\"M5 6l0 .01\" />\n  <path d=\"M5 12l0 .01\" />\n  <path d=\"M5 18l0 .01\" />", "numbers": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M8 10v-7l-2 2\" />\n  <path d=\"M6 16a2 2 0 1 1 4 0c0 .591 -.601 1.46 -1 2l-3 3h4\" />\n  <path d=\"M15 14a2 2 0 1 0 2 -2a2 2 0 1 0 -2 -2\" />\n  <path d=\"M6.5 10h3\" />", "file-text": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M14 3v4a1 1 0 0 0 1 1h4\" />\n  <path d=\"M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2\" />\n  <path d=\"M9 9l1 0\" />\n  <path d=\"M9 13l6 0\" />\n  <path d=\"M9 17l6 0\" />", "pencil": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4\" />\n  <path d=\"M13.5 6.5l4 4\" />", "edit": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1\" />\n  <path d=\"M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415\" />\n  <path d=\"M16 5l3 3\" />", "download": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2\" />\n  <path d=\"M7 11l5 5l5 -5\" />\n  <path d=\"M12 4l0 12\" />", "share": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0\" />\n  <path d=\"M15 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0\" />\n  <path d=\"M15 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0\" />\n  <path d=\"M8.7 10.7l6.6 -3.4\" />\n  <path d=\"M8.7 13.3l6.6 3.4\" />", "printer": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M17 17h2a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2h-14a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h2\" />\n  <path d=\"M17 9v-4a2 2 0 0 0 -2 -2h-6a2 2 0 0 0 -2 2v4\" />\n  <path d=\"M7 15a2 2 0 0 1 2 -2h6a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2l0 -4\" />", "volume": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M15 8a5 5 0 0 1 0 8\" />\n  <path d=\"M17.7 5a9 9 0 0 1 0 14\" />\n  <path d=\"M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5\" />", "player-play": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M7 4v16l13 -8l-13 -8\" />", "player-pause": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M6 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -12\" />\n  <path d=\"M14 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -12\" />", "player-track-prev": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M21 5v14l-8 -7l8 -7\" />\n  <path d=\"M10 5v14l-8 -7l8 -7\" />", "player-track-next": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 5v14l8 -7l-8 -7\" />\n  <path d=\"M14 5v14l8 -7l-8 -7\" />", "player-skip-forward": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M4 5v14l12 -7l-12 -7\" />\n  <path d=\"M20 5l0 14\" />", "player-skip-back": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M20 5v14l-12 -7l12 -7\" />\n  <path d=\"M4 5l0 14\" />", "repeat": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M4 12v-3a3 3 0 0 1 3 -3h13m-3 -3l3 3l-3 3\" />\n  <path d=\"M20 12v3a3 3 0 0 1 -3 3h-13m3 3l-3 -3l3 -3\" />", "repeat-once": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M4 12v-3a3 3 0 0 1 3 -3h13m-3 -3l3 3l-3 3\" />\n  <path d=\"M20 12v3a3 3 0 0 1 -3 3h-13m3 3l-3 -3l3 -3\" />\n  <path d=\"M11 11l1 -1v4\" />", "playlist": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M11 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0\" />\n  <path d=\"M17 17v-13h4\" />\n  <path d=\"M13 5h-10\" />\n  <path d=\"M3 9l10 0\" />\n  <path d=\"M9 13h-6\" />", "plus": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M12 5l0 14\" />\n  <path d=\"M5 12l14 0\" />", "minus": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M5 12l14 0\" />", "device-floppy": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M6 4h10l4 4v10a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2\" />\n  <path d=\"M10 14a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" />\n  <path d=\"M14 4l0 4l-6 0l0 -4\" />", "trash": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M4 7l16 0\" />\n  <path d=\"M10 11l0 6\" />\n  <path d=\"M14 11l0 6\" />\n  <path d=\"M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12\" />\n  <path d=\"M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3\" />", "clock": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0\" />\n  <path d=\"M12 7v5l3 3\" />", "writing": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M20 17v-12c0 -1.121 -.879 -2 -2 -2s-2 .879 -2 2v12l2 2l2 -2\" />\n  <path d=\"M16 7h4\" />\n  <path d=\"M18 19h-13a2 2 0 1 1 0 -4h4a2 2 0 1 0 0 -4h-3\" />", "notes": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M5 5a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2l0 -14\" />\n  <path d=\"M9 7l6 0\" />\n  <path d=\"M9 11l6 0\" />\n  <path d=\"M9 15l4 0\" />", "notebook": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-11a1 1 0 0 1 -1 -1v-14a1 1 0 0 1 1 -1m3 0v18\" />\n  <path d=\"M13 8l2 0\" />\n  <path d=\"M13 12l2 0\" />", "library": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M7 5.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666\" />\n  <path d=\"M4.012 7.26a2.005 2.005 0 0 0 -1.012 1.737v10c0 1.1 .9 2 2 2h10c.75 0 1.158 -.385 1.5 -1\" />\n  <path d=\"M11 7h5\" />\n  <path d=\"M11 10h6\" />\n  <path d=\"M11 13h3\" />", "books": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M5 5a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -14\" />\n  <path d=\"M9 5a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -14\" />\n  <path d=\"M5 8h4\" />\n  <path d=\"M9 16h4\" />\n  <path d=\"M13.803 4.56l2.184 -.53c.562 -.135 1.133 .19 1.282 .732l3.695 13.418a1.02 1.02 0 0 1 -.634 1.219l-.133 .041l-2.184 .53c-.562 .135 -1.133 -.19 -1.282 -.732l-3.695 -13.418a1.02 1.02 0 0 1 .634 -1.219l.133 -.041\" />\n  <path d=\"M14 9l4 -1\" />\n  <path d=\"M16 16l3.923 -.98\" />", "armchair": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M5 11a2 2 0 0 1 2 2v2h10v-2a2 2 0 1 1 4 0v4a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2\" />\n  <path d=\"M5 11v-5a3 3 0 0 1 3 -3h8a3 3 0 0 1 3 3v5\" />\n  <path d=\"M6 19v2\" />\n  <path d=\"M18 19v2\" />", "building-store": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 21l18 0\" />\n  <path d=\"M3 7v1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1h-18l2 -4h14l2 4\" />\n  <path d=\"M5 21l0 -10.15\" />\n  <path d=\"M19 21l0 -10.15\" />\n  <path d=\"M9 21v-4a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v4\" />", "leaf": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M5 21c.5 -4.5 2.5 -8 7 -10\" />\n  <path d=\"M9 18c6.218 0 10.5 -3.288 11 -12v-2h-4.014c-9 0 -11.986 4 -12 9c0 1 0 3 2 5h3l.014 0\" />", "world": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0\" />\n  <path d=\"M3.6 9h16.8\" />\n  <path d=\"M3.6 15h16.8\" />\n  <path d=\"M11.5 3a17 17 0 0 0 0 18\" />\n  <path d=\"M12.5 3a17 17 0 0 1 0 18\" />", "calendar": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12\" />\n  <path d=\"M16 3v4\" />\n  <path d=\"M8 3v4\" />\n  <path d=\"M4 11h16\" />", "calendar-week": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12\" />\n  <path d=\"M16 3v4\" />\n  <path d=\"M8 3v4\" />\n  <path d=\"M4 11h16\" />\n  <path d=\"M7 14h.013\" />\n  <path d=\"M10.01 14h.005\" />\n  <path d=\"M13.01 14h.005\" />\n  <path d=\"M16.015 14h.005\" />\n  <path d=\"M13.015 17h.005\" />\n  <path d=\"M7.01 17h.005\" />\n  <path d=\"M10.01 17h.005\" />", "map": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 7l6 -3l6 3l6 -3v13l-6 3l-6 -3l-6 3v-13\" />\n  <path d=\"M9 4v13\" />\n  <path d=\"M15 7v13\" />", "external-link": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6\" />\n  <path d=\"M11 13l9 -9\" />\n  <path d=\"M15 4h5v5\" />", "text-size": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 7v-2h13v2\" />\n  <path d=\"M10 5v14\" />\n  <path d=\"M12 19h-4\" />\n  <path d=\"M15 13v-1h6v1\" />\n  <path d=\"M18 12v7\" />\n  <path d=\"M17 19h2\" />", "typography": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M4 20l3 0\" />\n  <path d=\"M14 20l7 0\" />\n  <path d=\"M6.9 15l6.9 0\" />\n  <path d=\"M10.2 6.3l5.8 13.7\" />\n  <path d=\"M5 20l6 -16l2 0l7 16\" />", "contrast": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0\" />\n  <path d=\"M12 17a5 5 0 0 0 0 -10v10\" />", "refresh": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4\" />\n  <path d=\"M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4\" />", "home": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M5 12l-2 0l9 -9l9 9l-2 0\" />\n  <path d=\"M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7\" />\n  <path d=\"M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6\" />", "door": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M14 12v.01\" />\n  <path d=\"M3 21h18\" />\n  <path d=\"M6 21v-16a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v16\" />", "wind": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M5 8h8.5a2.5 2.5 0 1 0 -2.34 -3.24\" />\n  <path d=\"M3 12h15.5a2.5 2.5 0 1 1 -2.34 3.24\" />\n  <path d=\"M4 16h5.5a2.5 2.5 0 1 1 -2.34 3.24\" />", "writing-sign": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 19c3.333 -2 5 -4 5 -6c0 -3 -1 -3 -2 -3s-2.032 1.085 -2 3c.034 2.048 1.658 2.877 2.5 4c1.5 2 2.5 2.5 3.5 1c.667 -1 1.167 -1.833 1.5 -2.5c1 2.333 2.333 3.5 4 3.5h2.5\" />\n  <path d=\"M20 17v-12c0 -1.121 -.879 -2 -2 -2s-2 .879 -2 2v12l2 2l2 -2\" />\n  <path d=\"M16 7h4\" />", "arrow-up": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M12 5l0 14\" />\n  <path d=\"M18 11l-6 -6\" />\n  <path d=\"M6 11l6 -6\" />", "arrow-down": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M12 5l0 14\" />\n  <path d=\"M18 13l-6 6\" />\n  <path d=\"M6 13l6 6\" />", "microphone": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M9 5a3 3 0 0 1 3 -3a3 3 0 0 1 3 3v5a3 3 0 0 1 -3 3a3 3 0 0 1 -3 -3l0 -5\" />\n  <path d=\"M5 10a7 7 0 0 0 14 0\" />\n  <path d=\"M8 21l8 0\" />\n  <path d=\"M12 17l0 4\" />", "zoom-in": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0\" />\n  <path d=\"M7 10l6 0\" />\n  <path d=\"M10 7l0 6\" />\n  <path d=\"M21 21l-6 -6\" />", "zoom-out": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0\" />\n  <path d=\"M7 10l6 0\" />\n  <path d=\"M21 21l-6 -6\" />", "align-center": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n  <path d=\"M4 6l16 0\" />\n  <path d=\"M8 12l8 0\" />\n  <path d=\"M6 18l12 0\" />"};
;
window.HHQBOOKS=[{"id":"guangyao-xinkangmei","cover":"/assets/covers/edition-20261213/guangyao-xinkangmei-640.webp","title":"广药新康美","restricted":false,"kind":"著作","chapters":{"length":33}},{"id":"chuan-yue-shi-kong-de-ai","cover":"/books/chuan-yue-shi-kong-de-ai/assets/cover.webp","title":"穿越时空的爱","restricted":false,"kind":"著作","contents":"二十九篇 · 跨时空对话散文","chapters":{"length":29}},{"id":"meng-zhong-deng","cover":"/books/meng-zhong-deng/assets/cover.jpg","title":"梦中灯","restricted":false,"kind":"著作","chapters":{"length":108}},{"id":"shenti-shiheng","cover":"/assets/covers/edition-20261213/shenti-shiheng-640.webp","title":"身体为什么总在同一个地方失衡","restricted":false,"kind":"著作","chapters":{"length":25}},{"id":"renjian-huayan","cover":"/assets/covers/edition-20261213/renjian-huayan-640.webp","title":"在人间读华严","restricted":false,"kind":"著作","chapters":{"length":51}},{"id":"geming-de-zuzhi-luoji","title":"革命的组织逻辑","kind":"著作","cover":"/assets/covers/edition-20261213/geming-de-zuzhi-luoji-v2-640.webp","contents":"第二版 · 五编三十四章","restricted":false,"chapters":{"length":35}},{"id":"jing-mi-de-kuang-chao","cover":"/assets/covers/edition-20261213/jing-mi-de-kuang-chao-640.webp","title":"静谧的狂潮","restricted":false,"kind":"诗集","chapters":{"length":78}},{"id":"renjian-tanjing","cover":"/assets/covers/edition-20261213/renjian-tanjing-640.webp","title":"在人间读六祖坛经","restricted":false,"kind":"著作","chapters":{"length":50}},{"id":"yizhou-yihui","cover":"/assets/covers/edition-20261213/yizhou-yihui-640.webp","title":"一周一会","restricted":false,"kind":"著作","chapters":{"length":80},"contents":"访谈修订本 · 三辑76篇 · 总序与三篇辑序"},{"id":"lun-hui-zhi-yan-1","title":"轮回之眼I","desc":"远古篇","kind":"著作","url":"https://www.hehuaqing.com/books/lun-hui-zhi-yan-1/","cover":"/assets/covers/lun-hui-zhi-yan-1-640-9c5e330ac79e.webp","contents":"远古篇 · 含《过河歌》","restricted":false,"chapters":[]}];window.HHQESSAYS=[{"id":"ren-bu-shi-canque","desc":"愿景思维的第一个判断，也是整部书最具有分水岭意义的判断。","title":"人不是残缺，而是被遮蔽的圆满","topic":"知识建构","kind":"文章","paragraphs":["愿景主义的第一个判断，也是整部书最具有分水岭意义的判断：人不是等待修补的残缺者，而是等待显化的圆满者。"],"charCount":702},{"id":"yuan-shengming-de-ben-gen","desc":"一个人只有根不乱，风雨才不会把他完全带走。","title":"元：生命的本根","topic":"知识建构","kind":"文章","paragraphs":["如果说上一章回答的是“人不是残缺，而是被遮蔽的圆满”，那么这一章进一步回答的，就是这种圆满究竟落在哪里。愿景思维用一个核心概念来回答：元。"],"charCount":607},{"id":"si-xia-ni-de-hei-jiao-dai","desc":"很多时候，不是世界本身变窄了，而是我们的心镜被贴上了太多黑胶带，只能从那一道缝里看世界。","title":"撕下你的黑胶带","topic":"知识建构","kind":"文章","paragraphs":["假如你是一面镜子，那么你映出来的，不只是外面的光景，也包括你内心的状态。你怎样看世界，很多时候并不只取决于世界本身，更取决于你以什么样的心去看它。"],"charCount":1272},{"id":"zhu-zhao-shi-wu","desc":"神话不是答案，而是一种向上的观看；真正的照见，最后仍然要回到自心。","title":"烛照事物","topic":"知识建构","kind":"文章","paragraphs":["如果把生命放回最初的想象里，也许一切并不是从秩序开始的，而是从混沌开始的。像中国神话里的盘古，在漫长的寂寞里，忽然决定做点什么，于是有了天地的开辟，也有了世界的轮廓。"],"charCount":1045},{"id":"yuan-shang-ji-mo-de-cun-zhuang","desc":"每个人心里都可能有一座村庄。它寂静、稀薄、少有人至，却替人守着一点火，使他不至于在尘世里彻底失散。","title":"原上寂寞的村庄：在寂寞中回到自己","topic":"精神","kind":"文章","paragraphs":["原上有一座村庄。"],"charCount":1222},{"id":"guang-yu-yin","desc":"一个人真正开始靠近自己，也许不是只向着光，而是终于不再急着驱逐阴影。","title":"光与阴：与自己的暗面共处","topic":"精神","kind":"文章","paragraphs":["有时候，光一落下来，阴影也就随之出现。它并不突兀，只是安静地在旁边。人心里的光与阴，大概也是这样。"],"charCount":1161},{"id":"po-jiu","desc":"很多时候，人不是不能开始，而是背着太多旧东西活着。真正的“破旧”，不是否认过去，而是把不必再背负的东西轻轻放下。","title":"破旧：回到此刻，重新开始","topic":"精神","kind":"文章","paragraphs":["人活久了，心里总会积下一些旧东西。"],"charCount":1254},{"id":"he-fang-xiang-cong-ben-ti-zhong-sheng-zhang","desc":"元让你知道自己从哪里来，核让你知道自己要往哪里去。","title":"核：方向如何从本体中生长","topic":"知识建构","kind":"文章","paragraphs":["知道自己本自具足，只是第一步。若一个人只停留在“我本来就很好”的感受里，生命依然可能失去方向。所以在“元”之后，愿景思维必须继续谈“核”。"],"charCount":680},{"id":"yuan-xin-bu-ken-xi-mie-de-huo","desc":"愿心不是最热闹的念头，而是那个在岁月深处始终不肯熄灭的火。","title":"愿心：生命深处不肯熄灭的火","topic":"知识建构","kind":"文章","paragraphs":["一个人真正的人生方向，并不是从外部灌输进来的。它往往先以一种很安静的形式存在于生命深处，像火种、像微光、像很多年里并没有真正熄灭的一点向往。愿景思维把这种深处的向往，称作“愿心”。"],"charCount":646},{"id":"shi-jian-zhi-wai","desc":"当人不再沉在时间的洪流里，而能站在岸上看它流过，生命会出现另一种从容。","title":"时间之外","topic":"精神","kind":"文章","paragraphs":["佛教里有一个词，叫“刹那”。那是一个心念起动的时间，是极短的一瞬，也是很多明悟发生的地方。人常常以为自己被漫长的人生困住，其实很多真正的转变，都发生在刹那之间。"],"charCount":844},{"id":"weilai-buke-de-rengyao-zuo-jihua","desc":"未来不可得，不等于未来不重要。要放下的，不是方向，不是计划，而是那种还未抵达就先把自己耗尽的焦虑、执著与妄念。","title":"未来不可得，为什么我们仍要做计划","topic":"精神","kind":"文章","paragraphs":["一听见“未来心不可得”，很多人就会下意识地问：既然不可得，还计划什么，还往前看什么？"],"charCount":986},{"id":"huan-quan-zi-gai-bu-liao-ming","desc":"圈层可以让人看见更大的世界，却不能替一个人完成命运的更新。真正把人带向不同处境的，往往不是靠近了谁，而是自己身上慢慢长出来的扎实、信用、判断与作品。","title":"换圈子改不了命，真正要更新的是自己","topic":"社会关系","kind":"文章","paragraphs":["这些年，很多人都很相信“圈层”。"],"charCount":1007},{"id":"hai-zi-bu-ting-hua-xian-bie-shuo-shou-shang","desc":"很多父母一说起孩子“不听话”，很快就会说自己受伤了。可那份受伤，未必只是爱被辜负，很多时候，更像是控制落空之后的失衡。真正要先看见的，也许不是孩子的问题，而是大人自己心里发生了什么。","title":"孩子不听话时，先别急着说自己受伤","topic":"家庭","kind":"文章","paragraphs":["孩子一不听话，很多父母心里最先冒出来的，往往不是理解，也不是判断，而是一种受伤感。"],"charCount":1588},{"id":"zhang-da-zhi-hou-bu-bi-fan-shi-shun-cong-fu-mu","desc":"成熟的代际关系，不是继续把人生交给父母，而是在尊重之中长出自己的选择、方向与担当。要放下的不是爱与敬意，而是那种把顺从当成孝顺、把失去自己当成懂事的旧逻辑。","title":"长大之后，不必凡事顺从父母","topic":"家庭","kind":"文章","paragraphs":["长大之后，很多人仍然会习惯性地问一句：这件事，父母同不同意。"],"charCount":1355},{"id":"qing-ting-sheng-ming-de-dan-yin","desc":"当一个人不再急着追逐整段旋律，而是安静地听见一个单音，很多被日常遮住的东西，也会慢慢回到眼前。","title":"倾听生命的单音","topic":"精神","kind":"文章","paragraphs":["人忙起来的时候，心会先变钝。日子一层一层叠上来，感官也跟着被磨平。看见很多，真正落进心里的却很少；听见很多，真正听进去的也很少。久了之后，人像是始终活在一整片喧响里，知道自己在经历什么，却并不真的在场。"],"charCount":1199},{"id":"xin-zhong-bu-diao-ling-de-lan-lian-hua","desc":"并不是每个人都能立刻回到故乡。更多时候，人是在漂泊、彷徨与无常里，凭着心里那一点未曾熄灭的光，慢慢认出归途。","title":"心中不凋零的蓝莲花","topic":"精神","kind":"文章","paragraphs":["人活在世上，常以为自己要的是更广阔的天地，更自由的去处，更少束缚的人生。可走得久了才会发现，真正难得的，并不是远方，而是心里那一点始终没有彻底熄灭的东西。它像一朵蓝莲花，不喧哗，也不炫目，只是在漫长的岁月里，静静开着。"],"charCount":1007},{"id":"lv-xing-de-yi-yi","desc":"离开熟悉之后，路、风景、相遇和偏离，会慢慢把一个人带回自己。","title":"旅行的意义","topic":"精神","kind":"文章","paragraphs":["人一上路，熟悉的生活就会在身后慢慢退下去。那些平日里看得很重的事情，也会暂时松开一点。不是因为它们忽然就不重要了，而是因为路把人从原来的惯性里轻轻挪开，让你重新用眼睛、身体和心去碰一碰这个世界。"],"charCount":1229},{"id":"xing-yuan-jing-jin-ru-shi-jie-de-shen-ti","desc":"形不是愿景的装饰，而是愿景在现实中终于愿意承担自己的身体。","title":"形：愿景进入世界的身体","topic":"知识建构","kind":"文章","paragraphs":["当一个人逐渐认出自己的元，也开始听见生命的核，他很快会遇到另一个无法回避的问题：这一切，如何进入现实？这正是愿景思维为什么必须提出“形”。"],"charCount":610},{"id":"jia-ting-sheng-ming-wen-du-de-lu-huo","desc":"家庭不是理所当然的庇护所，而是需要被认真建造的生命结构。","title":"家庭：生命温度的炉火","topic":"家庭","kind":"文章","paragraphs":["家庭，是人生里最容易被低估、也最容易被误解的一部分。有人把它看作理想和使命的拖累，也有人把它看作只要在一起就会自动稳固的存在。但愿景思维知道，家庭既不是天然的阻碍，也不是自动运转的庇护所。"],"charCount":618},{"id":"he-yi-wei-fu-xian-huo-cheng-bang-yang","desc":"父亲真正的作用，不在于要求孩子成为什么，而在于自己先活成什么。很多时候，孩子并不是听父亲讲了多少道理，而是在看他怎样做人，怎样承担，怎样走过自己的一生。","title":"何以为父：先把自己活成榜样","topic":"家庭","kind":"文章","paragraphs":["一提到父亲，很多人先想到的，往往是责任、权威、担当，甚至是一种沉默而坚硬的形象。"],"charCount":1372},{"id":"jian-kang-yuan-jing-de-zhou-yu-zai-ti","desc":"身体不是愿景的附庸，而是愿景得以在人间停留的舟。","title":"健康：愿景的舟与载体","topic":"健康","kind":"文章","paragraphs":["在许多有理想的人身上，身体常常是最容易被亏欠的部分。热情会让人误以为自己可以长期透支，使命感也会让人忘记：愿景若没有身体承载，终究只能停在精神层面。"],"charCount":494},{"id":"rang-sheng-ming-bao-chi-bo-dong","desc":"健康不只是少生病，也不只是维持指标正常。很多时候，它更像是一种仍在流动的状态: 身体没有在久坐与停滞里慢慢钝下去，生命也还保有向上的生机。","title":"让生命保持搏动","topic":"健康","kind":"文章","paragraphs":["有时候，人是在春天里重新意识到身体的。"],"charCount":977},{"id":"dong-tai-feng-bao","desc":"一次东台徒步救援经历，把团队、责任、等待与愿力重新放回现实现场。","title":"东台风暴：慢下来，才能一起抵达","topic":"社会关系","kind":"文章","paragraphs":["有些路，不是走完以后才知道它的意义。它是在最狼狈的时候，把意义直接推到你面前。"],"charCount":1538},{"id":"hai-zi-tou-tou-zao-lian","desc":"与其一味紧张和禁止，不如把爱、边界与安全讲清楚。","title":"孩子偷偷早恋了，我该怎么办？","topic":"家庭","kind":"文章","paragraphs":["一提到“早恋”，很多父母的第一反应往往是紧张、愤怒，甚至把这件事直接定义成问题。但在原始问答里，这个回答恰恰很不一样：孩子过早地接触爱情，不一定是坏事，它也可能是他开始认识自己、认识关系、认识爱情观的一个入口。"],"charCount":506},{"id":"hai-zi-zui-xu-yao-de-shi-bei-xiang-xin","desc":"不要用自己的处境定义孩子。很多时候，孩子最深的支持，是被爱、被相信、被尊重。","title":"孩子最需要的支持，是被相信","topic":"家庭","kind":"文章","paragraphs":["在亲子问题上，成年人最容易做的一件事，就是用自己的焦虑、环境和标准去提前定义孩子。可在相关问答里，反复出现的是另一种判断：普通家庭能够给孩子最好的支持，不是更早给出框架，而是爱，是相信，是不急着把孩子固定成一个“普通”或“有问题”的人。"],"charCount":549},{"id":"wei-shen-me-yi-zhi-zai-nu-li","desc":"越努力越疲惫，很多时候不是因为努力错了，而是因为努力的起点错了。","title":"为什么我一直在努力，但还是不快乐？","topic":"事业","kind":"文章","paragraphs":["你是不是也发现了，自己越努力越疲惫，快乐反而更少？这个问题看上去在问效率，实际上是在问动力的来源。"],"charCount":437},{"id":"zhe-ge-shi-dai-zen-me-gao-qian","desc":"与其追逐短期机会，不如发展 AI 难以替代的表达、沟通与长期创造能力。","title":"这个时代，怎么搞钱？","topic":"事业","kind":"文章","paragraphs":["这则问答的语气很直接，它没有把“搞钱”讲成一场短线投机，而是把重点放在长期能力上。文稿里提到，未来世界会越来越看重人与人之间的沟通、表达、情绪价值与精神价值，这意味着真正能持续产生价值的，不只是会执行的人，更是能表达、能创造、能连接的人。"],"charCount":434},{"id":"gong-si-cong-miao-xiao-zou-xiang-wei-da","desc":"真正的伟大，不是等规模变大才开始，而是先要有一个伟大的心。","title":"一个公司如何从渺小走向伟大？","topic":"事业","kind":"文章","paragraphs":["这则问答最有力量的地方，在于它没有把“伟大”只理解成结果，而是先理解成一种心的尺度。文稿里说，一个公司若想从渺小走向伟大，首先要有一个伟大的心，也就是一种不被眼前规模限制的大愿景。"],"charCount":395},{"id":"xiang-xu-de-li-liang","desc":"真正改变一个人的，往往不是某一次激动、某一句道理，而是那些日复一日、看似微小却没有中断的累积。","title":"相续的力量","topic":"事业","kind":"文章","paragraphs":["有些东西，并不是一下子长出来的。"],"charCount":1633},{"id":"yuan-shang-ji-mo-de-cun-zhuang-topic","desc":"这是一片内在原野上的连续书写。它关乎寂寞、行路、归乡、相遇与停留，也关乎一个人如何在风声与尘土之间，把自己慢慢带回去。","title":"《原上寂寞的村庄》","topic":"精神","kind":"文章","paragraphs":["原上有风，村庄寂静"],"charCount":1247},{"id":"wo-zong-jue-de-bu-gou-hao","desc":"不够好很多时候不是事实，而是一种被训练出来的信念。","title":"我总觉得我不够好，是不是我有问题？","topic":"精神","kind":"文章","paragraphs":["你有没有这种感觉，哪怕做得再好，总还是觉得不够？这个问题之所以常见，不是因为你真的有问题，而是因为你太容易把一种后天训练出来的信念，当成了事实。"],"charCount":537},{"id":"zi-ji-bian-shi-zi-ji-de-hao-you","desc":"回忆、文字与生死，最终都把人带回同一个练习：如何与自己相处。","title":"自己便是自己的好友","topic":"精神","kind":"文章","paragraphs":["有时候，一首歌就足以把人带回很久以前。那些以为已经被埋进岁月深处的东西，会忽然在一个旋律里浮现出来，像梦一样回返。于是人开始明白，回忆并不是一块坚硬的石头，它更像梦境，偶尔沉下去，偶尔又浮上来，在某个意想不到的时刻，与现在相遇。"],"charCount":1002},{"id":"zhen-zheng-de-an-quan-gan","desc":"安全感不是外界永远不变，而是即使面对无常，你仍然能够生活下去。","title":"真正的安全感，从哪里来？","topic":"精神","kind":"文章","paragraphs":["在几则相关问答里，关于安全感和不安的回答，最终都指向同一个地方：人之所以心总是不安，常常不是因为世界问题太多，而是因为内在没有真正着地，不知道自己要什么，也没有从更深处承认自己本自具足。"],"charCount":503},{"id":"cong-ku-nan-zhi-zhong-zhan-fang","desc":"不能因为花会落，就拒绝拥有玫瑰；不能因为会受伤，就拒绝继续生长。","title":"从苦难之中绽放","topic":"精神","kind":"文章","paragraphs":["在这首诗性短文里，苦难并没有被写成一种悲情姿态，也没有被神化成必须崇拜的东西。它更像一个提醒：事物没有恒常，这是无需辩驳的至理；而真正的生长，恰恰发生在你明知无常仍愿意继续投入的时候。"],"charCount":404},{"id":"yuan-jing-bu-shi-di-da","desc":"愿景不是焦躁地奔向某个远方，而是在每个当下，让生命的感知与方向慢慢一致。","title":"愿景不是抵达","topic":"精神","kind":"文章","paragraphs":["在诗集和相关散文里，“愿景”并不总被写成一张远方的蓝图。很多时候，它更像是一种当下的姿态，一种人与自己、与世界、与所走之路重新对齐的方式。"],"charCount":438},{"id":"wo-dao-di-shi-shei","desc":"当身份、角色与评价退下去，一个人才可能真正开始回答这个问题。","title":"我到底是谁？","topic":"知识建构","kind":"文章","paragraphs":["“我到底是谁”看上去像一句很抽象的话，但它其实常常发生在很现实的时刻：当人被工作、家庭、角色、成绩和外界评价包围太久之后，心里会忽然冒出一种失重感。明明一直在活着，却说不清自己究竟是谁。"],"charCount":666},{"id":"bie-ji-zhe-gai-bian-dui-fang","desc":"很多关系真正变紧，不是因为分歧本身，而是因为我们总想把对方改成自己能够接受的样子。","title":"别急着改变对方","topic":"社会关系","kind":"文章","paragraphs":["两个人靠近之后，价值观不完全一样，其实再正常不过。真正让关系变得紧绷的，很多时候不是分歧本身，而是我们一看见分歧，就立刻想把对方改过来。"],"charCount":1273},{"id":"shui-mian-bu-shi-ke-yi-xi-sheng-de-cheng-ben","desc":"睡眠不是可有可无的休息，而是大脑和身体重启的重要机制。","title":"睡眠不是可以牺牲的成本","topic":"健康","kind":"文章","paragraphs":["在相关问答里，关于失眠和熬夜的判断很一致：睡眠不是可有可无的附属品，也不是可以长期挪用的时间成本。它和大脑恢复、神经系统放松、身体节律以及一个人的整体状态直接相关。"],"charCount":562},{"id":"yuan-xin-ling-01","desc":"都向我我奔袭而来吧","title":"怀业祈请文","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["都向我我奔袭而来吧\n黄金与徽章\n圆满界中不增减\n世间法中行饶益\n愿菩提心永不停歇\n在人间\n在法界"],"charCount":48},{"id":"yuan-xin-ling-02","desc":"双手合十吧，曼殊说","title":"东台黑风暴","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["双手合十吧，曼殊说\n我们一起合掌\n所有的黑暗都会被击碎\n你说光在哪里，室利说\n就在这里\n往你的心轮处更深邃"],"charCount":53},{"id":"yuan-xin-ling-03","desc":"在这个世界的一隅","title":"我的世界","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["在这个世界的一隅\n意识去了知晓的角落。\n然而真相只在我内心，\n丑陋与美丽共融。\n善良天使徜徉心间，\n所在即是净土。\n反之亦有魔鬼身影，\n取決于我每个当下\n我选择什么，即是我\n我的感知决定我的境界。\n在这片浪漫的世界里，\n我和自己约定盟约。"],"charCount":119},{"id":"yuan-xin-ling-04","desc":"我愿身居于幽暗","title":"转化道","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["我愿身居于幽暗\n无声的坛城中\n召唤众生的业力\n向我奔袭而来\n无有疲倦地吞噬\n呼出星云万朵"],"charCount":44},{"id":"yuan-xin-ling-05","desc":"修行并非赶路，好像有一个可以到达的地方，而是让你学会欣赏，当你开始欣赏你就到了。","title":"道了","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["修行并非赶路，好像有一个可以到达的地方，而是让你学会欣赏，当你开始欣赏你就到了。"],"charCount":40},{"id":"yuan-xin-ling-06","desc":"时间之外我是谁","title":"净观","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["时间之外我是谁\n时间之内谁是我\n寻寻觅觅\n探源溯流\n当我向大道致敬\n将疑惑通通揉碎\n藏进中脉里\n每个呼吸中\n窥见世界的折射\n混沌初开\n净障合一"],"charCount":71},{"id":"yuan-xin-ling-07","desc":"举起手来","title":"合十","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["举起手来\n凝视内心\n那最热望的希求\n当你以诚相见时\n希求也会凝视你\n至此\n自信不疑"],"charCount":41},{"id":"yuan-xin-ling-08","desc":"让我升起了本初","title":"度母，度母","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["让我升起了本初\n慈悲力\n随时性\n全然付出\n繁衍与传承\n把能给予的都给予\n普照地\n笼罩着"],"charCount":43},{"id":"yuan-xin-ling-09","desc":"锋利吗","title":"文殊，文殊","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["锋利吗\n你说能斩断过去现在未来\n自此你不会再被时间切割\n你即将成为你当下的怙主\n请你用上最准确的角度\n毫不留情地刺向我的心\n唤醒我"],"charCount":65},{"id":"yuan-xin-ling-10","desc":"在无限的自然里投射里","title":"撕下心镜上的胶带","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["在无限的自然里投射里\n从孩童到成人\n从无暇到复杂\n对世界\n开始映射出数条\n带有颜色的胶布\n蒙蔽真实的见解。\n你已无法完全映射出真实\n你陷入甘于平庸的原罪里\n放松\n本来无一物，何处惹尘埃"],"charCount":92},{"id":"yuan-xin-ling-11","desc":"寻一物，沉浸其中，烦恼散去，拨云见月明，铅华脱落，心彻底放松","title":"神","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["寻一物，沉浸其中，烦恼散去，拨云见月明，铅华脱落，心彻底放松\n得此物，执此能虚度\n幸甚至哉"],"charCount":45},{"id":"yuan-xin-ling-12","desc":"如果说时间是空白的","title":"空音不二","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["如果说时间是空白的\n那么音乐便是时间的调味\n快或者慢，悲或喜\n悲的苦寒，喜的甘热。\n音乐为时间加入烟火味\n自此时间不再空洞无华\n音乐是人间值得的证据\n空是音的底色，音是空的答案"],"charCount":88},{"id":"yuan-xin-ling-13","desc":"你不动如山","title":"观众","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["你不动如山\n我静默无言\n你眼帘低垂\n我虔诚合十\n抬头\n从你眼中\n我看到人世里最美的花\n闭上眼睛\n我闻到了蝶翼上的幽香\n以及心愿\n睁眼时\n你已如云烟\n低头时\n看见脚下的路\n真善不在雕塑\n而在众生之中"],"charCount":98},{"id":"yuan-xin-ling-14","desc":"把所有别离细分，背后有无数种失去，这无数种，苦的程度都不同。","title":"驭苦观景","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["把所有别离细分，背后有无数种失去，这无数种，苦的程度都不同。\n修行是为了把失去与执着的相随剥离，做到存在失去但不存在痛苦。\n苦海这个词之所以能成立，是因为一波接一波，每一波段都不同，有高也低。我们应接不暇，被冲刷击倒\n如想在苦海里乘风破浪，驭苦观景，保持平衡是第一要训练的技巧。"],"charCount":139},{"id":"yuan-xin-ling-15","desc":"抬头","title":"夜空","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["抬头\n看见神圣\n先祖与诸佛\n他们在天空燃起篝火\n灿烂中充盈着光明与希望\n启示于自心浮现\n与篝火照相辉映\n犹如灯塔\n令我不曾迷失"],"charCount":63},{"id":"yuan-xin-ling-16","desc":"无论在何时何地","title":"脚下皆净土","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["无论在何时何地\n我眼中只有黄金铺地\n七宝闪烁的华光\n映射出本来面目\n九品莲花之上\n有你有我\n个个都\n拈花微笑"],"charCount":54},{"id":"yuan-xin-ling-17","desc":"终于有一天","title":"生命之书","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["终于有一天\n待我翻尽经藏\n仍有疑惑时\n浪漫星空里\n向我展现了\n一部以七宝\n铸造的经书\n我从极力仰望中\n看到了\n最最深刻的\n无限禅机的\n令我无惑的\n刹那"],"charCount":75},{"id":"yuan-xin-ling-18","desc":"我问","title":"地藏，地藏","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["我问\n你什么时候会圆满？\n他说\n这是无有穷尽的路\n我在众多愿望之中\n选择了\n所有捷径里最远的那条路\n大圆满\n它在那里不增不减\n而此时此刻\n我在这里，它也在这里"],"charCount":79},{"id":"yuan-xin-ling-19","desc":"虚度是清欢","title":"福","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["虚度是清欢\n清者，无华也\n心之内恬淡虚无\n于无参照物中取悦\n为常乐"],"charCount":33},{"id":"yuan-xin-ling-20","desc":"我曾向天的尽头","title":"入道指南","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["我曾向天的尽头\n抛洒十万恒河沙\n化为十万条星河\n托付十万个心愿\n我深知\n星空的存在\n并非用来实现\n而是用以启明"],"charCount":55},{"id":"yuan-xin-ling-21","desc":"当念绝于此刻","title":"无垢清凉园","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["当念绝于此刻\n烦恼剥落\n此身已在清凉园中\n心归梦蝶"],"charCount":25},{"id":"yuan-xin-ling-22","desc":"菩萨的天赋是爱","title":"爱是勇敢者的游戏","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["菩萨的天赋是爱\n爱他的轮回\n爱他的众生"],"charCount":19},{"id":"yuan-xin-ling-23","desc":"不为破镜愁","title":"看见","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["不为破镜愁\n破镜之时\n心镜显\n定风波"],"charCount":18},{"id":"yuan-xin-ling-24","desc":"对众生当然要慈悲，但是先对自己慈悲，你自己也是众生","title":"自慈","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["对众生当然要慈悲，但是先对自己慈悲，你自己也是众生"],"charCount":25},{"id":"yuan-xin-ling-25","desc":"呼吸说","title":"交响的沉思","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["呼吸说\n所有的伊始与消亡都得来我这里报道\n频率说\n生命的深度与厚度，由我说了算\n自然说\n你看到了吗？风在动\n鼻腔说\n我看到了，存在与虚无正交替"],"charCount":71},{"id":"yuan-xin-ling-26","desc":"无常说","title":"光明心髓","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["无常说\n没有一帧是可以被重复的\n当下说\n终点与起点在我这里合一\n虚无说\n一切终归于尘土\n冒险家说\n不是无知而无畏，而是知危而面对\n人生当如蜡烛，始终光明\n用温柔去对待黑暗是无用的\n得用火"],"charCount":93},{"id":"yuan-xin-ling-27","desc":"不必追光，","title":"得大自在","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["不必追光，\n只需抬头时，\n正好照我。\n得大自在\n非彼岸所赐\n是本初所现"],"charCount":35},{"id":"yuan-xin-ling-28","desc":"愿景不是抵达，","title":"愿景不是抵达","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["愿景不是抵达，\n它是所有意义熄灭后，仍未熄灭的某种光。\n不是照亮路径，而是允许黑暗存在。\n我在黑中听见自我低语，\n它说：“你终于回来了。”\n不要再搭建庇护，\n让愿景腐朽在风中，\n让目标成为尘埃的回声，\n唯有那一刻——\n无庇护，无遮蔽，\n我，成为无限。"],"charCount":125},{"id":"yuan-xin-ling-29","desc":"我愿一生都遵从","title":"新世界","topic":"诗文","kind":"诗歌","part":"元 · 心灵","groupId":"yuan-xin-ling","paragraphs":["我愿一生都遵从\n臣服于当下之中\n请接受我袒露的贪心\n我只想摈弃一切纷扰\n静静地看着你"],"charCount":42},{"id":"yuan-jia-ting-01","desc":"愿你目光所及","title":"致女儿诗","topic":"诗文","kind":"诗歌","part":"元 · 家庭","groupId":"yuan-jia-ting","paragraphs":["愿你目光所及\n皆星河的浪漫\n尘世的暗触及你心扉\n也能如飞蛾扑火\n有来无往\n你是天使的荣光\n散落于人间的希望\n愿你眼里有光\n心有暖意\n一如既往"],"charCount":70},{"id":"yuan-jia-ting-02","desc":"（我看见清净的湖面","title":"致女儿诗2","topic":"诗文","kind":"诗歌","part":"元 · 家庭","groupId":"yuan-jia-ting","paragraphs":["（我看见清净的湖面\n静止的波纹\n如G弦上的咏叹调\n我看见垂柳\n春风里生命的样子\n我愿守护这如同画卷\n你的眼，音声以及青丝"],"charCount":60},{"id":"yuan-jia-ting-03","desc":"我是无神论者，","title":"致女儿诗 3","topic":"诗文","kind":"诗歌","part":"元 · 家庭","groupId":"yuan-jia-ting","paragraphs":["我是无神论者，\n从不仰望天空，\n也未等过奇迹。\n直到你来，\n一笑胜光照世，\n我信有天使。"],"charCount":44},{"id":"yuan-jia-ting-04","desc":"迎接生命的第一缕阳光","title":"脐带","topic":"诗文","kind":"诗歌","part":"元 · 家庭","groupId":"yuan-jia-ting","paragraphs":["迎接生命的第一缕阳光\n始于一条温暖的线\n五彩斑斓的\n从有形到无形\n拉动风筝的手\n始终常在"],"charCount":44},{"id":"yuan-jia-ting-05","desc":"原来","title":"凤求凰","topic":"诗文","kind":"诗歌","part":"元 · 家庭","groupId":"yuan-jia-ting","paragraphs":["原来\n以爱去觉悟\n淡化我执是这般感受\n这本经\n走向你也走向我\n全，字不好写\n但得笔耕不辍\n这是对生命与爱的双向奔赴\n莫怪 莫奇怪 莫责怪"],"charCount":68},{"id":"yuan-jia-ting-06","desc":"世间万物","title":"师","topic":"诗文","kind":"诗歌","part":"元 · 家庭","groupId":"yuan-jia-ting","paragraphs":["世间万物\n皆有消长\n但你\n超越时间\n我坐过你坐过的山坡\n发过你发过的誓言\n在每一个黎明和黄昏\n你，如晨星般闪烁"],"charCount":55},{"id":"he-she-hui-guan-xi-01","desc":"让彼此再靠近一些","title":"没有人比我们更接近","topic":"诗文","kind":"诗歌","part":"核 · 社会关系","groupId":"he-she-hui-guan-xi","paragraphs":["让彼此再靠近一些\n像空气一样\n在此刻\n我们同归于沉默\n立足于不败之地\n当下之中"],"charCount":39},{"id":"he-she-hui-guan-xi-02","desc":"我把秘密倾倒进云海","title":"不能说的秘密","topic":"诗文","kind":"诗歌","part":"核 · 社会关系","groupId":"he-she-hui-guan-xi","paragraphs":["我把秘密倾倒进云海\n溅起漫天的啤酒花\n一饮而尽在胃里\n醉后陶然\n云消散\n在星光市集上\n风将你的身影\n隐入夜的迷离"],"charCount":56},{"id":"he-she-hui-guan-xi-03","desc":"我看到遥远的","title":"致朱茵诗","topic":"诗文","kind":"诗歌","part":"核 · 社会关系","groupId":"he-she-hui-guan-xi","paragraphs":["我看到遥远的\n明媚的你的脸\n记忆火车开向我\n春去秋来又一遍\n而今\n船都坚固，海面都光明"],"charCount":43},{"id":"he-she-hui-guan-xi-04","desc":"我想撑着长杆乘着船","title":"告白","topic":"诗文","kind":"诗歌","part":"核 · 社会关系","groupId":"he-she-hui-guan-xi","paragraphs":["我想撑着长杆乘着船\n带你穿越这河流\n任风吹过来又打浪\n我想说给你听\n那河的尽头\n有净土流传爱的力量"],"charCount":49},{"id":"he-she-hui-guan-xi-05","desc":"往风里刻录潜意识","title":"遇","topic":"诗文","kind":"诗歌","part":"核 · 社会关系","groupId":"he-she-hui-guan-xi","paragraphs":["往风里刻录潜意识\n遇海起浪\n遇林落花\n遇水涟漪\n……\n最终入山\n冲散轮回"],"charCount":36},{"id":"he-she-hui-guan-xi-06","desc":"我聆听着世界的耳语","title":"旅行的意义","topic":"诗文","kind":"诗歌","part":"核 · 社会关系","groupId":"he-she-hui-guan-xi","paragraphs":["我聆听着世界的耳语\n景与你\n你与心\n同时笑了起来\n你穷尽生命之河灌溉此时\n此时也尽数溶于生命之流"],"charCount":48},{"id":"he-she-hui-guan-xi-07","desc":"抱紧我","title":"欢喜","topic":"诗文","kind":"诗歌","part":"核 · 社会关系","groupId":"he-she-hui-guan-xi","paragraphs":["抱紧我\n再靠近些\n往最深处走去\n在洞中\n观沧海\n我看见大乐\n及洪波涌起"],"charCount":35},{"id":"he-she-hui-guan-xi-08","desc":"道生一","title":"老三，你快来","topic":"诗文","kind":"诗歌","part":"核 · 社会关系","groupId":"he-she-hui-guan-xi","paragraphs":["道生一\n一生二\n三生万物\n时间阿\n你再往前来一点\n满足我这彻夜的满怀的期待\n在这岛上\n沧海之中\n我等待万物的到来\n升起的是月亮或太阳？"],"charCount":67},{"id":"he-she-hui-guan-xi-09","desc":"多想","title":"不如不见","topic":"诗文","kind":"诗歌","part":"核 · 社会关系","groupId":"he-she-hui-guan-xi","paragraphs":["多想\n在某一路段的街头\n因缘际会的街头\n遇见\n道一句\n好久不见\n知你不幸\n而构成的再次相遇\n心中的疼\n无言\n情愿你安好\n来成就我一生的遗憾"],"charCount":69},{"id":"he-she-hui-guan-xi-10","desc":"心不可无神","title":"不可以","topic":"诗文","kind":"诗歌","part":"核 · 社会关系","groupId":"he-she-hui-guan-xi","paragraphs":["心不可无神\n山不可无林\n泉不可无茶\n树不可无鸣\n人不可无癖\n以上皆可无\n唯情不可无你"],"charCount":42},{"id":"he-she-hui-guan-xi-11","desc":"只是你不知道","title":"旋转木马","topic":"诗文","kind":"诗歌","part":"核 · 社会关系","groupId":"he-she-hui-guan-xi","paragraphs":["只是你不知道\n这最最后的一圈\n我用尽气力\n从人影交错的缝隙里\n哪怕是多多看你一眼\n你去过游乐园吗？\n我的爱人在那里\n走丢了"],"charCount":61},{"id":"he-she-hui-guan-xi-12","desc":"让我观想起你","title":"观音/观音","topic":"诗文","kind":"诗歌","part":"核 · 社会关系","groupId":"he-she-hui-guan-xi","paragraphs":["让我观想起你\n容颜以及所有的细节\n我的心从城市跃入洪荒\n原始野性中浮动着暗香\n在混沌中渗出一丝海运\n势以开天之势\n扶摇直上\n这思念\n夜长一寸\n今夜如此\n夜夜皆然"],"charCount":80},{"id":"he-she-hui-guan-xi-13","desc":"我们一直在告别，无时无刻都在与人事物告别。","title":"为了告别的聚会","topic":"诗文","kind":"诗歌","part":"核 · 社会关系","groupId":"he-she-hui-guan-xi","paragraphs":["我们一直在告别，无时无刻都在与人事物告别。\n虽知别离苦，但仍然要学会去享受，不怕它发生，也不怕他结束，我们勇于让它发生。也坦然让它结束。\n我要告诉你光是从哪里来的。"],"charCount":82},{"id":"he-she-hui-guan-xi-14","desc":"事物的拥有终有极限","title":"缠的延续","topic":"诗文","kind":"诗歌","part":"核 · 社会关系","groupId":"he-she-hui-guan-xi","paragraphs":["事物的拥有终有极限\n让我们享受每一个刹那\n刹那的狂喜\n切勿让那患得患失得逞\n我身上所有的粒子\n都奔涌向你"],"charCount":52},{"id":"he-she-hui-guan-xi-15","desc":"我将版纳的春天","title":"520","topic":"诗文","kind":"诗歌","part":"核 · 社会关系","groupId":"he-she-hui-guan-xi","paragraphs":["我将版纳的春天\n格兰菲迪15及窦唯和你\n揉进阿赖耶识\n化为一颗璀璨金刚不坏的晶体\n美妙的降临堪比金字塔的奇迹\n灵虚香在空中游舞\n懒散且自由\n完美地诠释\n虚度的秘密\n莎翁不合时宜地出现\n左手持金刚铃\n右手攥金刚杵\n在晶体的四个面分别写上\n“求而不得”"],"charCount":124},{"id":"he-shi-ye-01","desc":"我","title":"愿爱无忧","topic":"诗文","kind":"诗歌","part":"核 · 事业","groupId":"he-shi-ye","paragraphs":["我\n在文殊的中台\n从碧落中看到\n不远处的将来\n一群人向正心奔赴\n他们走过的每条路\n绽放无数的智慧花"],"charCount":49},{"id":"he-shi-ye-02","desc":"智慧是什么？","title":"去，触摸","topic":"诗文","kind":"诗歌","part":"核 · 事业","groupId":"he-shi-ye","paragraphs":["智慧是什么？\n是高僧隐士？是某种玄之又玄的现象？等等等？\n这些答案是否能确切集中你内心的靶子？\n它不在书斋与草庐中，它在高铁飞驰而过扬起的尘土里"],"charCount":72},{"id":"he-shi-ye-03","desc":"仙人下落","title":"囚","topic":"诗文","kind":"诗歌","part":"核 · 事业","groupId":"he-shi-ye","paragraphs":["仙人下落\n遇高山隐雾\n往深处望去\n钢筋铁骨\n惊诧"],"charCount":24},{"id":"he-shi-ye-04","desc":"我已圆满于当下","title":"行路","topic":"诗文","kind":"诗歌","part":"核 · 事业","groupId":"he-shi-ye","paragraphs":["我已圆满于当下\n无惧行路上的风雨\n我已决定与它\n同舟共济\n一切的悲喜\n都如画卷展开\n在此岸与彼岸间\n幻化生命之舟"],"charCount":56},{"id":"he-shi-ye-05","desc":"我们如盘古开天","title":"不止是路","topic":"诗文","kind":"诗歌","part":"核 · 事业","groupId":"he-shi-ye","paragraphs":["我们如盘古开天\n以身为进，不问疲惫\n风不止，是愿景在说话\n雨落下，是意志在回应\n雷电若至，便让它劈开心中的恐惧\n这不是路\n是我们的心，走在一起\n不是孤征，是共鸣\n不是前进，是同行\n彼此是火，在黑夜中相认\n脚下是山，土地更是信念"],"charCount":113},{"id":"he-shi-ye-06","desc":"如果一个人，能够唤醒千万人心中沉睡的火，那么时代，便无法拒绝他。","title":"丙火","topic":"诗文","kind":"诗歌","part":"核 · 事业","groupId":"he-shi-ye","paragraphs":["如果一个人，能够唤醒千万人心中沉睡的火，那么时代，便无法拒绝他。"],"charCount":32},{"id":"he-shi-ye-07","desc":"夜间的首都机场，人还多","title":"首都机场","topic":"诗文","kind":"诗歌","part":"核 · 事业","groupId":"he-shi-ye","paragraphs":["夜间的首都机场，人还多\n北京很大\n大到一切都显得不足挂齿\n都不稀奇\ni bet my life\n我用右手 触摸我的心脏\n元一直在 生活就是一切的答案"],"charCount":74},{"id":"he-shi-ye-08","desc":"当你心中装下整个宇宙，你不仅承受了它的沉默，也亲吻了它的热闹，所有努力，只为让心安然地在宇宙之中“相安无事”。","title":"慈照人间","topic":"诗文","kind":"诗歌","part":"核 · 事业","groupId":"he-shi-ye","paragraphs":["当你心中装下整个宇宙，你不仅承受了它的沉默，也亲吻了它的热闹，所有努力，只为让心安然地在宇宙之中“相安无事”。"],"charCount":55},{"id":"he-shi-ye-09","desc":"身处苦海中","title":"太阳必将胜利","topic":"诗文","kind":"诗歌","part":"核 · 事业","groupId":"he-shi-ye","paragraphs":["身处苦海中\n不愿再重复\n的你\n成为战神般\n置之死地而\n奋力\n咬掉那蛇头\n连同其毒液\n吞下\n我愿意伸出最诚恳的双手\n在河边以及隧道的光明里\n太阳东升西落，\n既是旭日也是落日。\n少年眺望人间，\n老人离开带走回忆。\n永恒传承生命死亡，\n散布颓唐与希望。\n世间沧桑昔人已逝，\n一日复一日见证残照。\n岁月易逝\n细数流年不负轮回。"],"charCount":159},{"id":"he-shi-ye-10","desc":"倘若你居于","title":"安内攘外","topic":"诗文","kind":"诗歌","part":"核 · 事业","groupId":"he-shi-ye","paragraphs":["倘若你居于\n置之度外\n当下\n就会眷注你\n前额会忘掉忧思\n你已决定不再彷徨\n遇水填土\n见土生木"],"charCount":46},{"id":"he-shi-ye-11","desc":"把你生疑的底色拿来","title":"入我门来","topic":"诗文","kind":"诗歌","part":"核 · 事业","groupId":"he-shi-ye","paragraphs":["把你生疑的底色拿来\n向我坦露\n我愿显明满弦的弓箭\n予你赤诚\n洞穿你本性外的屏障\n虚室生白"],"charCount":44},{"id":"he-shi-ye-12","desc":"在长夜的混沌里","title":"破旧","topic":"诗文","kind":"诗歌","part":"核 · 事业","groupId":"he-shi-ye","paragraphs":["在长夜的混沌里\n于海底轮中屏息\n以巧妙的触机\n觉醒坛城的心子\n窥见新世界\n寂止与光明"],"charCount":42},{"id":"xing-jian-kang-01","desc":"身处苦海中","title":"苦海有边","topic":"诗文","kind":"诗歌","part":"形 · 健康","groupId":"xing-jian-kang","paragraphs":["身处苦海中\n不愿再重复\n的你\n成为战神般\n置之死地而\n奋力\n咬掉那蛇头\n连同其毒液\n吞下\n我愿意伸出最诚恳的双手\n在河边以及隧道的光明里"],"charCount":68},{"id":"xing-jian-kang-02","desc":"厨门里散落的光","title":"灶","topic":"诗文","kind":"诗歌","part":"形 · 健康","groupId":"xing-jian-kang","paragraphs":["厨门里散落的光\n烟缭绕\n气腾跃\n火焰明黄\n烟火气与你\n融和人世间的暖意\n静谧处\n蓬勃始"],"charCount":43},{"id":"xing-jian-kang-03","desc":"茶里的雾气升腾","title":"一杯茶里","topic":"诗文","kind":"诗歌","part":"形 · 健康","groupId":"xing-jian-kang","paragraphs":["茶里的雾气升腾\n飘向我\n奔向你\n融于空性\n将眉间与心\n用上亘古的洪荒\n全然地\n无疑的"],"charCount":42},{"id":"xing-jian-kang-04","desc":"我在液体黄金之中","title":"春","topic":"诗文","kind":"诗歌","part":"形 · 健康","groupId":"xing-jian-kang","paragraphs":["我在液体黄金之中\n看到了梦\n在梦境中看到了你\n云雨之中\n倩影在海底轮奔涌\n一刹那后\n在最山巅走向寂止"],"charCount":50},{"id":"xing-jian-kang-05","desc":"女人的胸","title":"发源地","topic":"诗文","kind":"诗歌","part":"形 · 健康","groupId":"xing-jian-kang","paragraphs":["女人的胸\n珠峰上的雪\n都很白\n从远古到现在\n白了很多很多年"],"charCount":29},{"id":"xing-jian-kang-06","desc":"待最后一缕香散尽于虚空","title":"凝视","topic":"诗文","kind":"诗歌","part":"形 · 健康","groupId":"xing-jian-kang","paragraphs":["待最后一缕香散尽于虚空\n待最后一滴茶汤饮用入喉\n达味觉与嗅觉高潮\n寂静的天空挂圆月\n所有思念从这一刻\n戛然而止\n漫天花雨\n芬芳美丽"],"charCount":65},{"id":"xing-jian-kang-07","desc":"一朵花","title":"绽放","topic":"诗文","kind":"诗歌","part":"形 · 健康","groupId":"xing-jian-kang","paragraphs":["一朵花\n从灿烂到腐烂\n每一步的旅程\n都饱含\n自然与勇敢"],"charCount":27},{"id":"xing-jian-kang-08","desc":"我曾从绝崖走过","title":"永生花","topic":"诗文","kind":"诗歌","part":"形 · 健康","groupId":"xing-jian-kang","paragraphs":["我曾从绝崖走过\n摘下遗世而独立的花\n在她最美的时候\n我看着她\n她望向我\n当我心存妄想时\n尸陀林的长者告诉我\n孩子阿\n跟我来\n享受这里的腐烂\n也享受这里的灿烂"],"charCount":78},{"id":"xing-jian-kang-09","desc":"心在尘世漂","title":"沉浮","topic":"诗文","kind":"诗歌","part":"形 · 健康","groupId":"xing-jian-kang","paragraphs":["心在尘世漂\n既是飘\n见风缭乱也应该"],"charCount":17},{"id":"xing-jian-kang-10","desc":"事物是没有恒常的。这是无需辩驳的至理。","title":"从苦难之中绽放","topic":"诗文","kind":"诗歌","part":"形 · 健康","groupId":"xing-jian-kang","paragraphs":["事物是没有恒常的。这是无需辩驳的至理。\n不能因为花会落，就拒绝去拥有一棵娇艳的玫瑰；不能因为看到一些不美满的婚姻，就拒绝走进婚姻的殿堂。\n能否收货是完全自然性的，它充满变数的。青涩的小麦，它不知道明年是旱是涝或是有蝗虫。\n但如果你是农民，你不管明年什么情况，你都会在春天播种，因为不播种就是一个确定的失败。\n你要接受不顺利，也接受顺利，你要像树一样生长，即使四季旱涝，闪电雷劈，依旧继续生长。\n人生当如蜡烛，始终光明。"],"charCount":209},{"id":"xing-jian-kang-11","desc":"它在山间伫立以及等待","title":"秦越梦中话","topic":"诗文","kind":"诗歌","part":"形 · 健康","groupId":"xing-jian-kang","paragraphs":["它在山间伫立以及等待\n全然地，长成它会长成的样子\n甚至无神论者也愿意称他们为药神。\n如果世界有倒影\n倒影成为了天上星\n在伫立的林间入梦，我看见的是星河。\n本草是繁星，还是繁星是本草？"],"charCount":91},{"id":"xing-zhi-shi-ji-neng-01","desc":"伸出手来","title":"普巴普巴","topic":"诗文","kind":"诗歌","part":"形 · 知识技能","groupId":"xing-zhi-shi-ji-neng","paragraphs":["伸出手来\n让我紧握你的双手\n以原子对撞的速度相拥\n合而为一\n钩召众生的业火\n铸成铁围山里的熔炎\n伸出手来\n举杯向空性致敬\n将世间最炙热的烦恼\n一饮而尽\n窥见无瑕的密语"],"charCount":83},{"id":"xing-zhi-shi-ji-neng-02","desc":"但愿孤独的高处并不永远孤独和自足，也但愿高山能降临深谷，高处的风也能吹至平地。","title":"进身神圣香巴拉","topic":"诗文","kind":"诗歌","part":"形 · 知识技能","groupId":"xing-zhi-shi-ji-neng","paragraphs":["但愿孤独的高处并不永远孤独和自足，也但愿高山能降临深谷，高处的风也能吹至平地。"],"charCount":39},{"id":"xing-zhi-shi-ji-neng-03","desc":"过客","title":"桥都光明","topic":"诗文","kind":"诗歌","part":"形 · 知识技能","groupId":"xing-zhi-shi-ji-neng","paragraphs":["过客\n生命终点\n无法躲藏\n愿你的旅途\n化为星光的灿烂\n在天空的一隅里\n照耀仍然前行的\n旅人"],"charCount":45},{"id":"xing-zhi-shi-ji-neng-04","desc":"愿你目光至此时","title":"愿当下从你的眉间绽放","topic":"诗文","kind":"诗歌","part":"形 · 知识技能","groupId":"xing-zhi-shi-ji-neng","paragraphs":["愿你目光至此时\n去标签\n息疑虑\n契入密钥\n唯一不变的\n它是万物生的底色\n存真意\n不思量"],"charCount":43},{"id":"xing-zhi-shi-ji-neng-05","desc":"感谢生老病死，让河流得以顺畅，在苦难中坚守，在乐中怡情。感谢低地与高山，给河流有了起伏。感谢无常，生成河流两岸的四季。感谢成败，河流有了波澜。","title":"生命之河","topic":"诗文","kind":"诗歌","part":"形 · 知识技能","groupId":"xing-zhi-shi-ji-neng","paragraphs":["感谢生老病死，让河流得以顺畅，在苦难中坚守，在乐中怡情。感谢低地与高山，给河流有了起伏。感谢无常，生成河流两岸的四季。感谢成败，河流有了波澜。\n哎玛吙，我们终会汇入海洋，彼此相融，我们会再一次蒸腾，共赴明日，共赴人世间的剧场，剧中的人们阿，你可以哭泣，但不要持续地悲伤，因为你是剧中人。\n感谢死神，感谢他如此耐心。"],"charCount":157},{"id":"xing-zhi-shi-ji-neng-06","desc":"入夜的万物","title":"夜深了","topic":"诗文","kind":"诗歌","part":"形 · 知识技能","groupId":"xing-zhi-shi-ji-neng","paragraphs":["入夜的万物\n齐齐地坐下\n偷听着\n灯火里的耳语"],"charCount":22},{"id":"xing-zhi-shi-ji-neng-07","desc":"切勿","title":"伊卡洛斯","topic":"诗文","kind":"诗歌","part":"形 · 知识技能","groupId":"xing-zhi-shi-ji-neng","paragraphs":["切勿\n以你的仅有去否定\n未曾看见的普遍存在\n塑料制的翅膀\n无法接近太阳\n狂妄自大是熔化的开始\n请诚"],"charCount":49},{"id":"xing-zhi-shi-ji-neng-08","desc":"我盘腿于山洞","title":"雪漠玲珑心","topic":"诗文","kind":"诗歌","part":"形 · 知识技能","groupId":"xing-zhi-shi-ji-neng","paragraphs":["我盘腿于山洞\n于喜马拉雅的大漠中\n看雪\n我在一片圣洁之中\n看到花\n在花中\n见到你"],"charCount":40},{"id":"xing-zhi-shi-ji-neng-09","desc":"宁选择荒缪的乐观","title":"途上光芒","topic":"诗文","kind":"诗歌","part":"形 · 知识技能","groupId":"xing-zhi-shi-ji-neng","paragraphs":["宁选择荒缪的乐观\n不择合理的悲观\n旅程\n已包含生命全部的寓意"],"charCount":30},{"id":"jin-ye-wo-men-shen-qing-xiang-yi","desc":"真正的深情，不只是靠近某个人，而是在关系里看见自己、理解他人，并从旧情绪的轮回里松开。","title":"今晚，我们深情相依：在关系里练习自他相换","topic":"社会关系","kind":"文章","paragraphs":["人这一生，真正能够和另一个人深情相依的时刻，并没有我们想象中那么多。它可能发生在父母、手足、伴侣、孩子、朋友之间，也可能发生在一次短暂的相聚里。大家围坐在一起，有欢笑，有摩擦，有不满，也有纯粹的喜悦。看似只是寻常相处，深处却是一种难得的缘分。"],"charCount":1730},{"id":"wei-le-gao-bie-de-ju-hui","desc":"我们一直在告别。真正成熟的关系，不是不让别离发生，而是勇于让它发生，也坦然让它结束。","title":"为了告别的聚会：让相遇完整，也让结束完整","topic":"社会关系","kind":"文章","paragraphs":["人的一生，其实一直在参加为了告别的聚会。只是有些告别很明显，有些告别藏得很深。一次见面结束，是告别；一段关系转身，是告别；一个阶段过去，也是告别。我们以为自己是在不断拥有，其实很多时候，我们只是在不断学习如何让相遇完整，也让结束完整。"],"charCount":1235}];

;
window.HHQALBUMS = [
  {
    "id": "shixu",
    "title": "时序",
    "tagline": "把一年的光阴，慢慢听完。",
    "story": "春破、夏盛、秋舍、冬藏。四季是一口连续的呼吸。《大寒》留下尚未解决的一音，回到下一次《立春》。可以从头听完整张，也可以从你喜欢的一个节气开始。",
    "credits": "何华清 · 创作与编曲，AI辅助声音实现。",
    "year": "2026",
    "kind": "专辑",
    "category": "四季 · 器乐",
    "desc": "从立春到大寒，二十四个时间刻度，写一场从初生到归藏的生命循环。南音的骨、气与留白，与西方古典的和声、弦乐和空间相遇。",
    "cover": "/edition-31/media/images/shixu.jpg",
    "url": "https://www.hehuaqing.com/#music/shixu",
    "duration": "80:52",
    "tracks": [
      {
        "id": "shixu-01",
        "title": "立春",
        "src": "/music/shixu/01.mp3",
        "duration": "03:48",
        "url": "https://www.hehuaqing.com/music/shixu/01.mp3",
        "desc": "土还冷着，先行者已经推开门。一个人的第一声，被后来进入的生命接住。",
        "group": "春",
        "number": 1,
        "seconds": 228.101
      },
      {
        "id": "shixu-02",
        "title": "雨水",
        "src": "/music/shixu/02.mp3",
        "duration": "03:37",
        "url": "https://www.hehuaqing.com/music/shixu/02.mp3",
        "desc": "冰不是被击碎，而是在一盏灯回应另一盏灯时开始松动。",
        "group": "春",
        "number": 2,
        "seconds": 216.503
      },
      {
        "id": "shixu-03",
        "title": "惊蛰",
        "src": "/music/shixu/03.mp3",
        "duration": "03:31",
        "url": "https://www.hehuaqing.com/music/shixu/03.mp3",
        "desc": "外部的雷只响一次，真正的唤醒发生在身体决定抬头的那一刻。",
        "group": "春",
        "number": 3,
        "seconds": 210.521
      },
      {
        "id": "shixu-04",
        "title": "春分",
        "src": "/music/shixu/04.mp3",
        "duration": "03:14",
        "url": "https://www.hehuaqing.com/music/shixu/04.mp3",
        "desc": "两边不是互相抵消，而是在一次偏离之后学会共同承担。",
        "group": "春",
        "number": 4,
        "seconds": 193.776
      },
      {
        "id": "shixu-05",
        "title": "清明",
        "src": "/music/shixu/05.mp3",
        "duration": "03:38",
        "url": "https://www.hehuaqing.com/music/shixu/05.mp3",
        "desc": "追思没有被写成终点；记得一个人，是为了校正今天怎样活。",
        "group": "春",
        "number": 5,
        "seconds": 217.6
      },
      {
        "id": "shixu-06",
        "title": "谷雨",
        "src": "/music/shixu/06.mp3",
        "duration": "03:32",
        "url": "https://www.hehuaqing.com/music/shixu/06.mp3",
        "desc": "一颗种子由个人落下，却由共同体接住；春天最终成为对未来的照料。",
        "group": "春",
        "number": 6,
        "seconds": 211.54
      },
      {
        "id": "shixu-07",
        "title": "立夏",
        "src": "/music/shixu/07.mp3",
        "duration": "03:03",
        "url": "https://www.hehuaqing.com/music/shixu/07.mp3",
        "desc": "门被打开，声音由存在转向使用，并把新抵达的生命分享出去。",
        "group": "夏",
        "number": 7,
        "seconds": 183.38
      },
      {
        "id": "shixu-08",
        "title": "小满",
        "src": "/music/shixu/08.mp3",
        "duration": "03:17",
        "url": "https://www.hehuaqing.com/music/shixu/08.mp3",
        "desc": "每当音乐即将填满，主动撤去一层；克制因此成为持续生长的能力。",
        "group": "夏",
        "number": 8,
        "seconds": 197.381
      },
      {
        "id": "shixu-09",
        "title": "芒种",
        "src": "/music/shixu/09.mp3",
        "duration": "03:10",
        "url": "https://www.hehuaqing.com/music/shixu/09.mp3",
        "desc": "不同的人不必完全一致，却必须在关键一拍共同落桨。",
        "group": "夏",
        "number": 9,
        "seconds": 189.623
      },
      {
        "id": "shixu-10",
        "title": "夏至",
        "src": "/music/shixu/10.mp3",
        "duration": "03:12",
        "url": "https://www.hehuaqing.com/music/shixu/10.mp3",
        "desc": "音乐抵达全年最亮处，也第一次听见盛极之后必然出现的回落。",
        "group": "夏",
        "number": 10,
        "seconds": 191.791
      },
      {
        "id": "shixu-11",
        "title": "小暑",
        "src": "/music/shixu/11.mp3",
        "duration": "03:40",
        "url": "https://www.hehuaqing.com/music/shixu/11.mp3",
        "desc": "真正的坚强不是拒绝休息，而是让自己和同行者都能继续走。",
        "group": "夏",
        "number": 11,
        "seconds": 219.638
      },
      {
        "id": "shixu-12",
        "title": "大暑",
        "src": "/music/shixu/12.mp3",
        "duration": "02:58",
        "url": "https://www.hehuaqing.com/music/shixu/12.mp3",
        "desc": "力量到达最高温度之后，第一动作不是燃烧，而是撤层、通风和留下生路。",
        "group": "夏",
        "number": 12,
        "seconds": 178.39
      },
      {
        "id": "shixu-13",
        "title": "立秋",
        "src": "/music/shixu/13.mp3",
        "duration": "02:28",
        "url": "https://www.hehuaqing.com/music/shixu/13.mp3",
        "desc": "回答迟了一段时间才到来；距离从阻隔变成承诺的一部分。",
        "group": "秋",
        "number": 13,
        "seconds": 147.696
      },
      {
        "id": "shixu-14",
        "title": "处暑",
        "src": "/music/shixu/14.mp3",
        "duration": "03:17",
        "url": "https://www.hehuaqing.com/music/shixu/14.mp3",
        "desc": "每一次下降都少一个声部，收回力量是为了允许另一个存在安静离开。",
        "group": "秋",
        "number": 14,
        "seconds": 196.937
      },
      {
        "id": "shixu-15",
        "title": "白露",
        "src": "/music/shixu/15.mp3",
        "duration": "03:24",
        "url": "https://www.hehuaqing.com/music/shixu/15.mp3",
        "desc": "高处与低处短暂相遇后再次分离，思念由模糊情绪凝成一个具体的人。",
        "group": "秋",
        "number": 15,
        "seconds": 204.016
      },
      {
        "id": "shixu-16",
        "title": "秋分",
        "src": "/music/shixu/16.mp3",
        "duration": "03:35",
        "url": "https://www.hehuaqing.com/music/shixu/16.mp3",
        "desc": "圆形乐句第二次出现时留下一个空位；团圆不再抹掉缺席。",
        "group": "秋",
        "number": 16,
        "seconds": 215.301
      },
      {
        "id": "shixu-17",
        "title": "寒露",
        "src": "/music/shixu/17.mp3",
        "duration": "03:38",
        "url": "https://www.hehuaqing.com/music/shixu/17.mp3",
        "desc": "上行只发生一次，随后主动收窄；保护边界是对变化与衰老的尊重。",
        "group": "秋",
        "number": 17,
        "seconds": 217.522
      },
      {
        "id": "shixu-18",
        "title": "霜降",
        "src": "/music/shixu/18.mp3",
        "duration": "03:22",
        "url": "https://www.hehuaqing.com/music/shixu/18.mp3",
        "desc": "一个中间音被删去且不再回来；告别不是遗忘，而是改变携带方式。",
        "group": "秋",
        "number": 18,
        "seconds": 201.953
      },
      {
        "id": "shixu-19",
        "title": "立冬",
        "src": "/music/shixu/19.mp3",
        "duration": "03:37",
        "url": "https://www.hehuaqing.com/music/shixu/19.mp3",
        "desc": "门窗向内收拢，但屋内仍为不在场的人保留一处温度。",
        "group": "冬",
        "number": 19,
        "seconds": 217.469
      },
      {
        "id": "shixu-20",
        "title": "小雪",
        "src": "/music/shixu/20.mp3",
        "duration": "03:34",
        "url": "https://www.hehuaqing.com/music/shixu/20.mp3",
        "desc": "尖锐的边缘被逐次软化；安静不再是逃避，而是让关系可以继续。",
        "group": "冬",
        "number": 20,
        "seconds": 214.256
      },
      {
        "id": "shixu-21",
        "title": "大雪",
        "src": "/music/shixu/21.mp3",
        "duration": "03:29",
        "url": "https://www.hehuaqing.com/music/shixu/21.mp3",
        "desc": "道路被覆盖以后，一盏远灯和等待的人替代地图成为方向。",
        "group": "冬",
        "number": 21,
        "seconds": 209.319
      },
      {
        "id": "shixu-22",
        "title": "冬至",
        "src": "/music/shixu/22.mp3",
        "duration": "03:17",
        "url": "https://www.hehuaqing.com/music/shixu/22.mp3",
        "desc": "光尚未回来，人已经围坐并先成为彼此的光源。",
        "group": "冬",
        "number": 22,
        "seconds": 197.12
      },
      {
        "id": "shixu-23",
        "title": "小寒",
        "src": "/music/shixu/23.mp3",
        "duration": "03:12",
        "url": "https://www.hehuaqing.com/music/shixu/23.mp3",
        "desc": "每件乐器只贡献一点，共同的持续比个人的炫耀更有力量。",
        "group": "冬",
        "number": 23,
        "seconds": 191.556
      },
      {
        "id": "shixu-24",
        "title": "大寒",
        "src": "/music/shixu/24.mp3",
        "duration": "03:21",
        "url": "https://www.hehuaqing.com/music/shixu/24.mp3",
        "desc": "旧年最后的声音不解决，而把火种和未完成的一音交给下一轮立春。",
        "group": "冬",
        "number": 24,
        "seconds": 200.62
      }
    ]
  },
  {
    "id": "xiangsheng",
    "title": "向生",
    "tagline": "背负重量，依然向上生长。",
    "story": "献给所有背负重量、仍然选择向上生长的人：愿你在黑暗中找到火种，在连接中获得力量，并把温暖传给另一个人。",
    "credits": "何华清 · 专辑概念与创作策划，AI辅助音乐制作。",
    "year": "2026",
    "kind": "专辑",
    "category": "生长 · 器乐",
    "desc": "从混沌、初醒，到莲花、相拥与归水。八首器乐，循着觉醒、生长与连接，慢慢走回生活。",
    "cover": "/edition-31/media/images/xiangsheng.jpg",
    "url": "https://www.hehuaqing.com/#music/xiangsheng",
    "duration": "24:05",
    "tracks": [
      {
        "id": "xiangsheng-01",
        "title": "混沌",
        "src": "/music/xiangsheng/01.mp3",
        "duration": "02:47",
        "url": "https://www.hehuaqing.com/music/xiangsheng/01.mp3",
        "desc": "世界尚未形成，但生命正在孕育。",
        "group": "",
        "number": 1,
        "seconds": 166.944
      },
      {
        "id": "xiangsheng-02",
        "title": "初醒",
        "src": "/music/xiangsheng/02.mp3",
        "duration": "02:53",
        "url": "https://www.hehuaqing.com/music/xiangsheng/02.mp3",
        "desc": "一个生命在黑暗中确认：我存在。",
        "group": "",
        "number": 2,
        "seconds": 172.896
      },
      {
        "id": "xiangsheng-03",
        "title": "云根",
        "src": "/music/xiangsheng/03.mp3",
        "duration": "03:05",
        "url": "https://www.hehuaqing.com/music/xiangsheng/03.mp3",
        "desc": "现实的重量与向上的精神，同时存在。",
        "group": "",
        "number": 3,
        "seconds": 184.896
      },
      {
        "id": "xiangsheng-04",
        "title": "种子",
        "src": "/music/xiangsheng/04.mp3",
        "duration": "03:19",
        "url": "https://www.hehuaqing.com/music/xiangsheng/04.mp3",
        "desc": "微小而持续的生长。",
        "group": "",
        "number": 4,
        "seconds": 198.912
      },
      {
        "id": "xiangsheng-05",
        "title": "众灯",
        "src": "/music/xiangsheng/05.mp3",
        "duration": "03:39",
        "url": "https://www.hehuaqing.com/music/xiangsheng/05.mp3",
        "desc": "一盏灯，点燃另一盏灯。",
        "group": "",
        "number": 5,
        "seconds": 218.904
      },
      {
        "id": "xiangsheng-06",
        "title": "莲花",
        "src": "/music/xiangsheng/06.mp3",
        "duration": "02:48",
        "url": "https://www.hehuaqing.com/music/xiangsheng/06.mp3",
        "desc": "从承担，到有重量的温柔。",
        "group": "",
        "number": 6,
        "seconds": 168.264
      },
      {
        "id": "xiangsheng-07",
        "title": "相拥",
        "src": "/music/xiangsheng/07.mp3",
        "duration": "03:09",
        "url": "https://www.hehuaqing.com/music/xiangsheng/07.mp3",
        "desc": "所有宏大叙事，回到一个具体的拥抱。",
        "group": "",
        "number": 7,
        "seconds": 189.312
      },
      {
        "id": "xiangsheng-08",
        "title": "归水",
        "src": "/music/xiangsheng/08.mp3",
        "duration": "02:25",
        "url": "https://www.hehuaqing.com/music/xiangsheng/08.mp3",
        "desc": "回到更大的生命循环。",
        "group": "",
        "number": 8,
        "seconds": 144.576
      }
    ]
  },
  {
    "id": "shenti",
    "title": "身体，谢谢你一直没有放弃我",
    "tagline": "留一点时间，好好陪伴身体。",
    "story": "我们常常在不满意身体的时候才看见它，却很少问一句：这些年，它究竟替我承受了多少？暂时放下责备，听见身体还在呼吸，还在支撑。五分钟与三分钟版本分别节选自完整版的开端与结尾。",
    "credits": "何华清 · 冥想音乐 EP。3个版本选自同一作品。",
    "year": "2026",
    "kind": "EP",
    "category": "身体 · 冥想",
    "desc": "一封写给身体的感谢信。十五分钟完整版，以及五分钟进入版、三分钟收束版，给不同长度的片刻。",
    "cover": "/edition-31/media/images/shenti.jpg",
    "url": "https://www.hehuaqing.com/#music/shenti",
    "duration": "23:00",
    "tracks": [
      {
        "id": "shenti-01",
        "title": "身体，谢谢你一直没有放弃我",
        "src": "/music/shenti/01.m4a",
        "duration": "15:00",
        "url": "https://www.hehuaqing.com/music/shenti/01.m4a",
        "desc": "15分钟完整版 · 完整的进入、延展与收束",
        "group": "",
        "number": 1,
        "seconds": 900.0
      },
      {
        "id": "shenti-02",
        "title": "回到身体",
        "src": "/music/shenti/02.mp3",
        "duration": "05:00",
        "url": "https://www.hehuaqing.com/music/shenti/02.mp3",
        "desc": "5分钟进入版 · 原作的前五分钟",
        "group": "",
        "number": 2,
        "seconds": 300.024
      },
      {
        "id": "shenti-03",
        "title": "安住",
        "src": "/music/shenti/03.mp3",
        "duration": "03:00",
        "url": "https://www.hehuaqing.com/music/shenti/03.mp3",
        "desc": "3分钟收束版 · 原作的最后三分钟",
        "group": "",
        "number": 3,
        "seconds": 180.024
      }
    ]
  }
];
window.HHQNEWS = [
  {
    "id": "2026-12-13",
    "date": "2026-12-13",
    "title": "中东部雨雪预计持续至 15 日，局地有冻雨或冰粒",
    "desc": "据 13 日早间预报，14 至 15 日雨雪增强，河南中南部、湖北西部等地局地有大暴雪。周一走长途，除了出发地和目的地，还要看途中路段。",
    "url": "https://www.hehuaqing.com/morning/2026-12-13/",
    "time": "15:30",
    "number": 1,
    "edition": "晨读",
    "topics": [
      "雨雪",
      "人工智能",
      "健康",
      "跨境支付",
      "石油库存",
      "存量与流量",
      "汽车零售"
    ],
    "sections": [
      {
        "title": "中东部雨雪预计持续至 15 日，局地有冻雨或冰粒",
        "paragraphs": [
          "据 13 日早间预报，14 至 15 日雨雪增强，河南中南部、湖北西部等地局地有大暴雪。周一走长途，除了出发地和目的地，还要看途中路段。"
        ],
        "group": "头版 · 天气",
        "url": "https://www.mem.gov.cn/xw/yjglbgzdt/202612/t20261212_742443.shtml",
        "refs": [
          {
            "title": "应急管理部",
            "url": "https://www.mem.gov.cn/xw/yjglbgzdt/202612/t20261212_742443.shtml"
          },
          {
            "title": "中国天气网预报",
            "url": "https://www.news.cn/politics/20261213/9c78b607fd3f407d9a03f8f896b8d19e/c.html"
          }
        ]
      },
      {
        "title": "月之暗面披露用 128 张昇腾卡完成一次模型微调验证",
        "paragraphs": [
          "12 日大会上，团队介绍 Kimi K3.1 Pro 的适配进展。微调是在已有模型上改进特定能力，128 张卡这个数字本身，回答不了从头训练要花多少钱。"
        ],
        "group": "头版 · 科技",
        "url": "https://www.cctime.com/html/2026-12-12/1748324.htm",
        "refs": [
          {
            "title": "飞象网现场",
            "url": "https://www.cctime.com/html/2026-12-12/1748324.htm"
          },
          {
            "title": "模型应用日报",
            "url": "https://appliedmodels.cn/days/2026-12-13/"
          }
        ]
      },
      {
        "title": "十国公布卫生改革承诺，塞内加尔瞄准自付比例",
        "paragraphs": [
          "世界银行 12 日披露，塞内加尔计划把个人自付占卫生支出的比重降低 5 个百分点。要知道家庭一年能省多少钱，还得知道看病的总费用。"
        ],
        "group": "头版 · 健康",
        "url": "https://www.worldbank.org/en/news/press-release/2026/12/12/ten-countries-announce-new-compacts-to-strengthen-health-systems",
        "refs": [
          {
            "title": "世界银行 · 卫生筹资资料",
            "url": "https://www.worldbank.org/en/news/press-release/2026/12/12/ten-countries-announce-new-compacts-to-strengthen-health-systems"
          }
        ]
      },
      {
        "title": "天津研究团队披露神经重症脑机接口研究进度",
        "paragraphs": [
          "多中心试验已于 2025 年启动。判断患者能否从中受益，还需要看对照组，以及几个月后能否恢复日常活动。"
        ],
        "group": "头版 · 医学",
        "url": "https://www1.xinhuanet.com/20261212/703e3a7830574bd7af7a963d1a6720f6/c.html",
        "refs": [
          {
            "title": "新华社成果报道",
            "url": "https://www1.xinhuanet.com/20261212/703e3a7830574bd7af7a963d1a6720f6/c.html"
          },
          {
            "title": "天津广播电视台·会议核对",
            "url": "https://news.enorth.com.cn/system/2026/12/12/060093543.shtml"
          }
        ]
      },
      {
        "title": "内地与澳门跨境支付通拟于 14 日上线",
        "paragraphs": [
          "按 11 日公告，首批有内地 10 家和澳门 12 家银行参加。服务支持人民币、澳门元双向即时转账，个人对个人转账免手续费。"
        ],
        "group": "头版 · 预告",
        "url": "https://www.gov.mo/zh-hant/news/1288451/",
        "refs": [
          {
            "title": "澳门金融管理局",
            "url": "https://www.gov.mo/zh-hant/news/1288451/"
          },
          {
            "title": "新华社",
            "url": "https://www.news.cn/20261211/0792f4895854465db2e0399f7e390a56/c.html"
          }
        ]
      },
      {
        "title": "全球石油库存减少，陆上却多了油　｜　一桶油可能有两个地址",
        "paragraphs": [
          "国际能源署 12 月 11 日公布的月报显示，11 月全球可观测石油库存较 10 月减少 3,800 万桶。与此同时，陆上库存四个月来第一次增加。分开看，海上库存减少了 9,500 万桶。由这两项变化可以倒推出，陆上多了约 5,700 万桶。"
        ],
        "group": "今日深读",
        "url": "https://www.iea.org/reports/oil-market-report-december-2026",
        "refs": [
          {
            "title": "国际能源署 · 12 月石油市场报告",
            "url": "https://www.iea.org/reports/oil-market-report-december-2026"
          }
        ]
      },
      {
        "title": "一艘船靠岸时",
        "paragraphs": [
          "假设一艘油轮在港口卸下 100 万桶油，全部进入岸上的油库。只看这一步，海上的油少了 100 万桶，陆上多了 100 万桶。两项合在一起，变化为零。"
        ],
        "group": "今日深读"
      },
      {
        "title": "少了的油都上岸了吗？",
        "paragraphs": [
          "月报比较两个时点的存量。在这一个月里，有的船刚装油出港，有的油库已经向炼厂发货。哪一批油到了哪座港口，得看装卸记录。要了解当地是否方便提货，还得看当地油库里有多少可用的油。"
        ],
        "group": "今日深读",
        "url": "https://www.iea.org/reports/oil-market-report-december-2026",
        "refs": [
          {
            "title": "国际能源署 · 12 月石油市场报告",
            "url": "https://www.iea.org/reports/oil-market-report-december-2026"
          }
        ]
      },
      {
        "title": "给两张照片，能算出多少人进过书店吗？",
        "paragraphs": [
          "上午十点，书店里有 20 位读者。十一点再数，有 30 位。这一小时可能进来了 10 人、没人离开，也可能进来了 50 人、走了 40 人。两张照片能告诉你净增了 10 人。要估算客流，得去看门口的记录。"
        ],
        "group": "每日思维 · 存量与流量"
      },
      {
        "title": "明天能转给谁",
        "paragraphs": [
          "跨境支付通首批银行名单已列出。14 日再看实际开通的银行、币种和收款场景。"
        ],
        "group": "接下来，看什么？",
        "url": "https://www.gov.mo/zh-hant/news/1288451/",
        "refs": [
          {
            "title": "澳门金融管理局",
            "url": "https://www.gov.mo/zh-hant/news/1288451/"
          },
          {
            "title": "新华社",
            "url": "https://www.news.cn/20261211/0792f4895854465db2e0399f7e390a56/c.html"
          }
        ]
      },
      {
        "title": "自付比例下降，家庭实付金额呢？",
        "paragraphs": [
          "举个假设的例子。总费用从 1,000 元涨到 1,500 元，自付比例从 30% 降到 25%，实付却从 300 元升到 375 元。下次读卫生支出数据时，找找报告有没有列出家庭实付金额。"
        ],
        "group": "接下来，看什么？",
        "url": "https://www.worldbank.org/en/news/press-release/2026/12/12/ten-countries-announce-new-compacts-to-strengthen-health-systems",
        "refs": [
          {
            "title": "世界银行 · 卫生筹资资料",
            "url": "https://www.worldbank.org/en/news/press-release/2026/12/12/ten-countries-announce-new-compacts-to-strengthen-health-systems"
          }
        ]
      },
      {
        "title": "微调完成后，再看同一道题",
        "paragraphs": [
          "若两套设备在同一个模型、同一批任务上达到相近的结果，再比较耗时、耗电和使用成本，才有助于判断哪一种更适合实际部署。"
        ],
        "group": "接下来，看什么？",
        "url": "https://www.cctime.com/html/2026-12-12/1748324.htm",
        "refs": [
          {
            "title": "飞象网现场",
            "url": "https://www.cctime.com/html/2026-12-12/1748324.htm"
          },
          {
            "title": "模型应用日报",
            "url": "https://appliedmodels.cn/days/2026-12-13/"
          }
        ]
      },
      {
        "title": "创刊日，先留住原来的问题",
        "paragraphs": [
          "本周只有今天一期。初版提出的 11 月社会消费品零售额问题继续保留。汽车卖了多少辆和卖了多少钱可能向不同方向变化。等 15 日数据公布后，再用首次发布的单月同比核对，20 日回看。"
        ],
        "group": "星期日复盘",
        "url": "https://www.stats.gov.cn/sj/fbrc/bnxxfb/",
        "refs": [
          {
            "title": "国家统计局 · 发布日程",
            "url": "https://www.stats.gov.cn/sj/fbrc/bnxxfb/"
          },
          {
            "title": "乘联分会 · 11 月车市",
            "url": "https://cada.cn/Trends/info_91_10605.html"
          }
        ]
      },
      {
        "title": "剔除汽车后，中国 2026 年 11 月社会消费品零售额的同比增速，还会比整体高出至少 1 个百分点吗？",
        "paragraphs": [
          "支持这一判断的理由",
          "9 月整体同比增长 1.1%，剔除汽车后增长 3.9%，相差 2.8 个百分点。10 月两项分别为 0.4% 和 2.5%，相差 2.1 个百分点。11 月乘用车零售量仍明显下滑。",
          "相反的理由",
          "乘联分会数的是乘用车卖了多少辆，社零统计看的是卖了多少钱。若高价车型占比上升，或其他商品销售走弱，这个差距可能继续收窄。",
          "本期判断与核验方法",
          "创刊号的判断是会，主观把握七成。国家统计局计划于 12 月 15 日 10 时发布数据。取首次公布的 11 月单月同比，用剔除汽车后的增速减去整体增速。差值达到 1 个百分点就判为会，低于 1 就判为不会。若没有可比数据，暂缓判定。12 月 20 日回看。"
        ],
        "group": "今日判断",
        "url": "https://www.stats.gov.cn/sj/zxfb/202610/t20261019_1965614.html",
        "refs": [
          {
            "title": "国家统计局 · 9 月社零",
            "url": "https://www.stats.gov.cn/sj/zxfb/202610/t20261019_1965614.html"
          },
          {
            "title": "国家统计局 · 10 月社零",
            "url": "https://www.stats.gov.cn/sj/zxfb/202611/t20261116_1965839.html"
          },
          {
            "title": "国家统计局 · 发布日程",
            "url": "https://www.stats.gov.cn/sj/fbrc/bnxxfb/"
          },
          {
            "title": "乘联分会 · 11 月车市",
            "url": "https://cada.cn/Trends/info_91_10605.html"
          }
        ],
        "due": "2026-12-15"
      },
      {
        "title": "留一问",
        "paragraphs": [
          "今天看到的哪个数字，换一个时间点，或者换一个统计范围，就会讲出另一个故事？"
        ],
        "group": "收尾"
      }
    ]
  }
];

;
window.ASSETS=[{"id":"001-person","label":"人物","anchor":"#s2","method":"1901 — 1966　沃尔特·迪士尼","items":[{"title":"贴在别处的拍卖告示","brief":"离开小镇的那个孩子，后来成了坐在长椅上的父亲。","anchor":"#s2"},{"title":"从一卷样片到一座城","brief":"从画师、制片人到乐园的建造者，他亲手做的工作怎样变了？","anchor":"#s5"}]},{"id":"001-firm","label":"企业与交易","anchor":"#s6","method":"从下一部短片的归属，看到一座乐园的合作者。","items":[{"title":"留下来拍下一集的人","brief":"合同将要到期，角色归谁，画师还在吗？","anchor":"#s6"},{"title":"门还没开，节目先播了","brief":"电视台要每周的节目，乐园要在开门前见到观众。","anchor":"#s9"}]},{"id":"001-account","label":"经营数据","anchor":"#s10","method":"股本、垫款与银行贷款的风险不同，不能加总为投资收益。","items":[{"title":"五十万美元以外","brief":"ABC 在什么情况下要买下未偿票据？","anchor":"#s10"},{"title":"七百五十万美元怎样收回","brief":"股权售价和初始股本相除，漏掉了哪些现金流？","anchor":"#s10"}]},{"id":"001-cases","label":"经营案例","anchor":"#s1","method":"先选一个人去见，再看历史上发生了什么。","items":[{"title":"周一，你想先见谁？","brief":"工程师、电视网，还是制片人？","anchor":"#vote"},{"title":"多坐上去一个大人","brief":"改变同乘比例、座次和轮次，观察等待时间。教学模拟。","anchor":"#park"},{"title":"纽约的星期六，少了五分之一","brief":"另一座乐园遇到了意料之外的周末。","anchor":"#s13"}]},{"id":"001-talk","label":"访谈对读","anchor":"#s7","method":"根据公开访谈材料中文转述，可回到原始材料核对。","items":[{"title":"星期六的长椅","brief":"1963 年，迪士尼回忆陪两个女儿去游乐场的情景。","anchor":"#s7"},{"title":"电影交片以后，树还在长","brief":"约 1956 年，他谈到电影和乐园的不同。","anchor":"#s7"}]},{"id":"001-senra","label":"森拉读书","anchor":"#s8","method":"对读节目说明及部分第三方转写，未完整核听。","items":[{"title":"Founders 第 2 期","brief":"怎样理解失去角色权利的那次教训？","anchor":"#s8"},{"title":"Founders 第 158 期","brief":"乐园开张之前，谁在摸索怎样把人留下来？","anchor":"#s8"},{"title":"Founders 第 346 期","brief":"重读同一本传记，森拉把问题往前追到了车库。","anchor":"#s8"}]},{"id":"001-ideas","label":"经营思想","anchor":"#s15","method":"将创始人的愿望与具体的人、产品和劳动条件放在一起读。","items":[{"title":"把一秒钟交给另一个人","brief":"如何让画师看见重量？","anchor":"#s11"},{"title":"银幕背后的十二个小时","brief":"署名、工时和报酬，谁在承担好作品的代价？","anchor":"#s12"},{"title":"那张长椅，留不留？","brief":"先问问父亲，他想怎样过这个下午。","anchor":"#s15"}]},{"id":"001-field","label":"实践与复盘","anchor":"#s15","method":"用十五分钟观察一次。只记录现象，避免写入他人的身份信息。","steps":[{"when":"前五分钟","action":"看一次完整的服务。谁在参与，谁在旁边等？"},{"when":"再五分钟","action":"问等候的人，他想加入，还是想留一点自己的时间？"},{"when":"最后五分钟","action":"写下一个能试的小改动，以及什么结果会让你收回它。"}]},{"id":"001-sources","label":"出处与证据","anchor":"#s25","method":"资料编号沿用公开读本，点击各条可查阅原始出处。","items":[{"id":"01","name":"ABC 母公司 · 1955 年报","url":"https://westmb.org/L_Networks/ABC%20Annual%20Report%201955.pdf#page=22","brief":"印刷页 15、21，节目、投资及垫款。PDF 第 22 页"},{"id":"02","name":"ABC 母公司 · 1956 年报","url":"https://www.worldradiohistory.com/Archive-Station-Albums/Networks/ABC/ABC-American-Broadcasting-1956-Annual-Report.pdf#page=29","brief":"报表附注 A，贷款余额、质押范围及违约购入义务"},{"id":"03","name":"ABC 母公司 · 1960 年报","url":"https://www.worldradiohistory.com/Archive-Station-Albums/Networks/ABC/ABC-American-Broadcasting-1960-Annual-Report.pdf#page=29","brief":"经营回顾及附注，股权售价、现金与票据结清日"},{"id":"04","name":"迪士尼投资者资料 · 2004 年史表","url":"https://adisney.go.com/adownload/investorrelations/disney_fb04.pdf#page=69","brief":"1960 年 7 月 6 日回购记录，余股 34.5%"},{"id":"05","name":"迪士尼档案 · 票本的五个故事","url":"https://d23.com/e-ticket-memories-five-favorite-facts-about-ticket-books/","brief":"第 1 节，入场票、八项游乐券与开售日期"},{"id":"07","name":"《时代》 · 自由乐园告急","url":"https://time.com/archive/6832638/entertainment-trouble-in-freedomland/","brief":"1960 年同期报道，建设超支、周末客流和相邻旅馆"},{"id":"08","name":"纽约州交通厅 · 区域历史","url":"https://www.dot.ny.gov/portal/page/portal/content/delivery/region11/projects/X73127-Home/X73127-Repository/Bruckner-Hutch%20Project%20DDR-EA-D4f%20Appendix%20B.11%20-%20Contaminated%20Materials%20and%20Hazardous%20Substances.pdf#page=22","brief":"第 4 节，布朗克斯用地沿革及 1964 年关园记录"},{"id":"09","name":"好时社区档案 · 乐园的起源","url":"https://hersheyarchives.org/encyclopedia/hersheypark/","brief":"家庭野餐、小镇乐队与五美分电车"},{"id":"10","name":"迪士尼档案馆 · 沃尔特小传","url":"https://d23.com/about-walt-disney/","brief":"家庭与红十字会经历，长片首映日期及制作成本。"},{"id":"11","name":"家族博物馆 · 我一直爱火车","url":"https://www.waltdisney.org/blog/i-have-always-loved-trains","brief":"1965 年《铁路杂志》署名文开篇。注意馆方的代笔说明。"},{"id":"12","name":"PBS 美国经历 · 沃尔特·迪士尼","url":"https://www.pbs.org/wgbh/americanexperience/films/walt-disney/","brief":"文字稿检索 auction、Oswald、Ruthie Tompson、Sorrell、Bob Gurr。"},{"id":"13","name":"企鹅兰登 · 传记作者加布勒访谈","url":"https://www.penguinrandomhouse.com/books/57290/walt-disney-by-neal-gabler/9780679757474/","brief":"作者问答中的马塞林、童年与罗伊的财务角色。"},{"id":"14","name":"迪士尼档案 · 四页合同","url":"https://thewaltdisneycompany.com/news/disney100-anniversary-disney-contract/","brief":"1923 年 10 月 16 日爱丽丝系列签约记录及首尾页。"},{"id":"15","name":"迪士尼幻想工程 · 建园编年","url":"https://sites.disney.com/waltdisneyimagineering/our-story/","brief":"1953 年选址与赖曼画稿，1954 年电视首播，1955 年开园。"},{"id":"17","name":"家族博物馆 · 艺术的礼物","url":"https://www.waltdisney.org/blog/walt-disney-and-gift-art","brief":"格雷厄姆的动作分析课与工作室教学。"},{"id":"18","name":"家族博物馆 · 制片厂的转型期","url":"https://www.waltdisney.org/blog/ye-olden-days-no-more-walt-disney-studios-transition","brief":"1932 年厂内设课与短片技术实验。"},{"id":"19","name":"家族博物馆 · 比尔·贾斯蒂斯口述","url":"https://www.waltdisney.org/blog/thanks-and-appreciation-swell-job-remembering-bill-justice","brief":"1937 年入班、录用、学习补画与参加长片制作。"},{"id":"20","name":"美国动画工会 · 1941 年的罢工","url":"https://animationguild.org/about-the-guild/disney-strike-1941/","brief":"汤姆·西托编写，涉及巴比特、利润分享和罢工五周的说法。"},{"id":"21","name":"美国国家公园管理局 · 美国劳工史","url":"https://www.nps.gov/articles/000/upload/Labor_History_in_US-Theme_Study-Final-revised.pdf#page=294","brief":"第 294 页，薪级、署名、巨龙道具与九周纠察。"},{"id":"22","name":"家族博物馆 · 发行商与选择权","url":"https://www.waltdisney.org/blog/mickeys-follies-walts-distribution-deals-defeats-and-decisions","brief":"六部短片款项、戴维斯一家、幸运兔、电视权及博伟发行。"},{"id":"24","name":"家族博物馆 · 沃尔特生平年表","url":"https://www.waltdisney.org/sites/default/files/Walt_Disney_Timeline.pdf_2014.pdf","brief":"1901 至 1966 年，早年美术工作、转型、二战、世博会与晚年。"},{"id":"25","name":"迪士尼百科 · 沃尔特·伊莱亚斯·迪士尼","url":"https://d23.com/a-to-z/disney-walter-elias/","brief":"逝世前的未来社区计划及家庭资料。"},{"id":"26","name":"加州迪士尼乐园 · 美国小镇大街","url":"https://disneyland.disney.go.com/destinations/disneyland/parks/main-street-usa/","brief":"对照入口街道的铁路与百货商店。"},{"id":"27","name":"好时社区档案 · 五美分的旅程","url":"https://hersheyarchives.org/encyclopedia/the-nickel-ride-hersheys-trolley-system/","brief":"牛奶、通勤、观光与车费补贴"},{"id":"30","name":"CBC《望远镜》访谈影像索引","url":"https://www.dix-project.net/document/misc-broadcast_1963-09-25_walt-s-world","brief":"1963 年 9 月 25 日，弗莱彻·马克尔访迪士尼。DIX 索引附影像入口"},{"id":"31","name":"迪士尼谈父女出游和入园比例","url":"https://disneyandmore.blogspot.com/2019/07/its-disneyland-64th-anniversary.html","brief":"吉姆·科基斯提供的 CBC 访谈节录，前两问。本文据文字转述"},{"id":"32","name":"迪士尼谈一件永远做不完的作品","url":"https://www.waltdisney.org/blog/walts-own-words-plussing-disneyland","brief":"迪士尼家族博物馆，约 1956 年皮特·马丁访谈，交片和树木两段"},{"id":"35","name":"Founders 第 2 期 · 沃尔特·迪士尼","url":"https://www.founderspodcast.com/episodes/2-walt-disney","brief":"2016 年 10 月 10 日，官网节目和尼尔·加布勒传记书目"},{"id":"36","name":"第 2 期 · 第三方转写","url":"https://podscripts.co/podcasts/founders/2-walt-disney","brief":"Podscripts 约 01:10、17:23 至 18:58、50:00，留意口述中的犹疑"},{"id":"38","name":"Founders 第 158 期 · 迪士尼乐园","url":"https://www.founderspodcast.com/episodes/158-walt-disney-disneyland","brief":"2020 年 12 月 14 日，官方提要 38:48、47:32，流程与组织"},{"id":"40","name":"Founders 第 346 期 · 迪士尼如何成就自己","url":"https://www.founderspodcast.com/episodes/346-how-walt-disney-built-himself","brief":"2024 年 4 月 22 日，官网说明重读加布勒的迪士尼传"},{"id":"41","name":"第 346 期 · 第三方转写","url":"https://podscripts.co/podcasts/founders/346-how-walt-disney-built-himself","brief":"Podscripts 约 01:26 至 02:46、25:19 至 26:34，重读与车库里的动画"},{"id":"42","name":"Founders 第 347 期 · 怎样建成乐园","url":"https://www.founderspodcast.com/episodes/347-how-walt-disney-built-his-greatest-creation-disneyland","brief":"2024 年 4 月 29 日，官方提要 13:00、54:00，斯诺的乐园史"},{"id":"43","name":"第 347 期 · 第三方转写","url":"https://podscripts.co/podcasts/founders/347-how-walt-disney-built-his-greatest-creation-disneyland","brief":"Podscripts 约 06:38、13:21 至 14:46、52:04 至 55:40，重读、电视与培训"}]}];
;


































































































































































































;
/* Thumbnail URLs for shelves and list views. Detail views retain the originals. */
;(()=>{
 const map={
  "/assets/covers/edition-20261213/geming-de-zuzhi-luoji-v2-640.webp": "/assets/covers/edition-20261213/geming-de-zuzhi-luoji-v2-320.webp",
  "/assets/covers/edition-20261213/guangyao-xinkangmei-640.webp": "/assets/covers/edition-20261213/guangyao-xinkangmei-320.webp",
  "/assets/covers/edition-20261213/jing-mi-de-kuang-chao-640.webp": "/assets/covers/edition-20261213/jing-mi-de-kuang-chao-320.webp",
  "/books/meng-zhong-deng/assets/cover.jpg": "/edition-31/art/thumb/book-meng-zhong-deng.webp",
  "/assets/covers/edition-20261213/renjian-huayan-640.webp": "/assets/covers/edition-20261213/renjian-huayan-320.webp",
  "/assets/covers/edition-20261213/renjian-tanjing-640.webp": "/assets/covers/edition-20261213/renjian-tanjing-320.webp",
  "/assets/covers/edition-20261213/shenti-shiheng-640.webp": "/assets/covers/edition-20261213/shenti-shiheng-320.webp",
  "/assets/covers/edition-20261213/yizhou-yihui-640.webp": "/assets/covers/edition-20261213/yizhou-yihui-320.webp",

  "/edition-31/media/images/shenti.jpg": "/edition-31/art/thumb/album-shenti.webp",
  "/edition-31/media/images/shixu.jpg": "/edition-31/art/thumb/album-shixu.webp",
  "/edition-31/media/images/xiangsheng.jpg": "/edition-31/art/thumb/album-xiangsheng.webp",
  "/founders/assets/001-walt-disney/cover.jpg": "/founders/assets/001-walt-disney/cover.jpg"
}
 window.thumb31=function thumb31(src){
  if(typeof src!=="string")return src
  const key=src.replace(/^\.\//,"")
  return Object.prototype.hasOwnProperty.call(map,key)?map[key]:src
 }
})();

;

'use strict'
const $=(sel,root=document)=>root.querySelector(sel), $$=(sel,root=document)=>Array.from(root.querySelectorAll(sel))
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icon=(k,size=20)=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6">${ICONS[k]||''}</svg>`
let owner=false, books=HHQBOOKS,articles=HHQESSAYS.filter(x=>x.kind==='文章'),poems=HHQESSAYS.filter(x=>x.kind==='诗歌'), news=HHQNEWS[0], albums=HHQALBUMS, tracks=albums.flatMap(a=>a.tracks.map(t=>({...t,a})))
const pad=i=>String(i).padStart(2,'0'), dateOf=(date=new Date())=>date.toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'}),today=dateOf()
const pub='/founders/001-walt-disney.html', mine=()=>'/account/founders/', site='https://www.hehuaqing.com'
const pub002='/founders/002-thomas-edison.html', f3key002='hhq.founders.v3.002-thomas-edison.public.'
const edisonAssets=[{"id":"002-person","label":"人物","anchor":"#s2","method":"1847 — 1931　托马斯·爱迪生","items":[{"title":"两位妻子，两种笔迹","brief":"把实验笔记和家书并排读。创业者的时间，谁替他腾了出来？"},{"title":"一页笔记的限度","brief":"哪一句有当事人的笔迹？哪一句是后人对这段婚姻的解释？"}]},{"id":"002-firm","label":"商业模式","anchor":"#s9","method":"从卖一盏灯，到给一条街供电。","items":[{"title":"谁愿意接线？","brief":"顾客已经有煤气灯。换成电灯，他要先承担哪些成本？"},{"title":"下一张账单","brief":"电站、线路和电表各解决什么问题？漏掉哪一步，生意就收不到钱？"}]},{"id":"002-account","label":"经营数据","anchor":"#s10","method":"爱迪生筹到了钱，电站挣到了钱吗？","items":[{"title":"两家公司，三笔钱","brief":"研究经费、建站融资、工程支出，哪两笔钱不能放在一起算？"},{"title":"一张收据能证明什么","brief":"第一笔电费已经到账。要算出整座电站何时回本，手里还缺哪些数字？"}]},{"id":"002-cases","label":"经营案例","anchor":"#s6","method":"电线铺到门口，房客还在犹豫。","items":[{"title":"门口那几小时，谁付钱","brief":"把房客点头以前的工时和材料单列出来，看看谁在承担试错成本。"},{"title":"留一道反悔的门","brief":"如果房客最后说不，前面的投入还能用到下一户吗？"}]},{"id":"002-talk","label":"访谈对读","anchor":"#s7","method":"1878 年 10 月，门洛帕克的一场采访。","items":[{"title":"爱迪生把灯收了起来","brief":"记者看过了电灯，屋里又点起煤气灯。他们接着聊到了什么？"},{"title":"从记者的笔下回到现场","brief":"哪些细节是记者所见？哪些话由记者转述？给后来的解释留一条界线。"}]},{"id":"002-senra","label":"森拉读书","anchor":"#s8","method":"主读 Founders #3　／　并读 #83、#267","items":[{"title":"倒着读一生","brief":"先看工场里的年轻人，再从晚年回望。森拉重读时，问题变了吗？"},{"title":"替故事找一份旁证","brief":"把节目选取的情节，放回采访、账目和当事人的记录里再读一次。"}]},{"id":"002-ideas","label":"经营原则","anchor":"#s14","method":"一张有争议的账单，能让谁改主意？","items":[{"title":"白天的记录，夜里的灯","brief":"白天的人都问过了。等他们下班，谁还会走进这间办公室？"},{"title":"给判断留个例外","brief":"如果两套记录仍然对不上，凭什么认定是其中一方出错？"}]},{"id":"002-field","label":"实践与复盘","anchor":"#s19","method":"十五分钟，算一次交接和返工的总时间。","steps":[{"when":"今天","action":"用模拟数字各算一遍。多花一分钟复述，能省下几次返工？"},{"when":"第 7 天","action":"请同伴换一组数字，找出改过的流程反而更慢的条件。"},{"when":"第 30 天","action":"再给出一条明确的拒绝。交接后，接手人还能准确复述吗？"}]},{"id":"002-sources","label":"出处与证据","anchor":"#s25","method":"沿着引文，回到当时的人和纸。","items":[{"title":"追到出处","brief":"挑一个数字，找到它对应的年份、单位和原始记载。"},{"title":"换一个证人","brief":"采访里的承诺，后来有账目或档案印证吗？记下仍然缺的一页。"}]}]
const pub003='/founders/003-joseph-kennedy.html', f3key003='hhq.founders.v3.003-joseph-kennedy.public.'
const kennedyAssets=[{"id":"003-person","label":"人物","anchor":"#s2","method":"1888 — 1969　约瑟夫·肯尼迪","items":[{"title":"东波士顿的门铃","brief":"街坊遇到难处会去敲谁家的门？后来，肯尼迪自己又在哪扇门前吃了闭门羹？"},{"title":"球场外多了一道围栏","brief":"从给球队募捐到向观众卖票，少年肯尼迪改变了什么？"}]},{"id":"003-firm","label":"商业模式","anchor":"#s9","method":"一栋大楼，应该租给出价最高的人吗？","items":[{"title":"一个展厅能带来多少买家","brief":"把办公租户和家具展商放在一起比。谁会给同一层楼的邻居带来订单？"},{"title":"经理的眼光","brief":"回到芝加哥的商品市场大楼。哪些主意出自经理，哪些决定得由业主来做？"}]},{"id":"003-account","label":"经营数据","anchor":"#s10","method":"同一场交易，谁拿到报酬，谁还在亏损？","items":[{"title":"分开列账","brief":"把卖股所得、股票增值和撮合交易的报酬分列出来，哪一项还缺成本？"},{"title":"看清起止日期","brief":"八个月的合计亏损，能说明整个集团成立后的经营结果吗？"}]},{"id":"003-cases","label":"经营案例","anchor":"#s6","method":"剧场换了头牌，也换了说了算的人。","items":[{"title":"一次报价，两笔交易","brief":"把股票期权的转让和财团的报价放到一张纸上，表决权落在谁手里？"},{"title":"再给阿尔比一页纸","brief":"如果签字前先看到交易后的投票结果，他还会接受同样的价钱吗？"}]},{"id":"003-talk","label":"访谈对读","anchor":"#s7","method":"从一九三四年的两份讲稿，读到六年后的一次采访。","items":[{"title":"他欢迎怎样的批评","brief":"在华盛顿和波士顿，肯尼迪请外界怎样检验他的工作？"},{"title":"苹果派旁边的反例","brief":"两位记者面对同一个人，谁提出了另一种解释？他怎样回答？"}]},{"id":"003-senra","label":"森拉读书","anchor":"#s8","method":"主读 Founders #4　／　并读 #298","items":[{"title":"一句话为何讲了两次开头","brief":"读节目公开文字稿，找出森拉停下来提醒听众的那一处。"},{"title":"父亲为孩子选的路","brief":"把传记里的家庭理想和森拉的取舍分开读。哪些地方还缺原始材料？"}]},{"id":"003-ideas","label":"经营原则","anchor":"#s14","method":"朋友被查时，谁坐在主席的位子上？","items":[{"title":"先写清两个日期","brief":"把肯尼迪离职和委员会发布命令的日期放在一起，再给句子填上主语。"},{"title":"另找一个接手人","brief":"你愿意让熟悉行业的人主管什么？遇到哪一种关系，他就应该让出决定权？"}]},{"id":"003-field","label":"实践与复盘","anchor":"#s19","method":"十五分钟，为第二个人的复核留出时间。","steps":[{"when":"今天","action":"先算二十份材料的初审和五份抽查共要多久，再试着多查两份。"},{"when":"第 7 天","action":"请同伴把总分钟数分到每个人手上，检查最后一份能否完整做完。"},{"when":"第 30 天","action":"回看一次真实的异议。谁听了进去？哪一个决定因此改变了？"}]},{"id":"003-sources","label":"出处与证据","anchor":"#s25","method":"回到那两份公文，再看自己的第二张票。","items":[{"title":"谁作出了决定","brief":"顺着文后的出处找回日期和签发机构。哪些事能归到一个人名下？"},{"title":"什么证据让你改票","brief":"把两次判断并排读。标出影响你选择的那条记录，也写下还想查的一件事。"}]}]
const f3Daily=[{"number":4,"slug":"004-steve-jobs","date":"2026-12-17","person":"史蒂夫·乔布斯","title":"项目停了，谁管明天？","question":"如果你决定停掉一个项目，已经靠它工作的人，明天怎么办？","image":"assets/004-steve-jobs/cover.jpg","topic":"产品取舍与用户迁移","short":"乔布斯","sections":[{"id":"004-person","label":"人物","anchor":"#s2","method":"1955 — 2011　史蒂夫·乔布斯","items":[{"title":"车库里的一小块地方","brief":"保罗把小号工具交给了儿子。回想一下，你第一次被允许独自摆弄的东西是什么？"},{"title":"父子俩走到邻居家","brief":"他们争了一场，决定一起去看。乔布斯讲到哪里就停了？哪一句是后来读者的理解？"}]},{"id":"004-firm","label":"商业模式","anchor":"#s9","method":"换一台电脑，桌上还有哪些东西要换？","items":[{"title":"桌面上少了什么","brief":"对照第一代 iMac 的配置，看看手边哪些设备已经找不到插口了。"},{"title":"电脑以外的账单","brief":"旧设备还能用吗？把买电脑的钱和让手头的工作重新运转的钱分开算。"}]},{"id":"004-account","label":"经营数据","anchor":"#s10","method":"苹果转亏为盈的那一年，哪一行值得再读？","items":[{"title":"把两年的报表并排放","brief":"收入和利润朝着同一个方向走了吗？给两列数字都标上财年。"},{"title":"新产品能领多少功劳","brief":"从 iMac 上市到财年结束，中间还剩几周？读完年报，再给新机记功。"}]},{"id":"004-cases","label":"经营案例","anchor":"#s6","method":"把乔布斯写给皮克斯的信，放在两家公司的年表之间。","items":[{"title":"NeXT 留下了什么","brief":"不再生产电脑以后，工程师的工作怎样继续？换一台机器，谁省下了钱？"},{"title":"日历上的九个月","brief":"写信那天，他打算把更多时间留给谁？九个月以后，又接了什么差事？"}]},{"id":"004-talk","label":"访谈对读","anchor":"#s7","method":"1997 年的开发者大会上，有两次提问都谈到了 OpenDoc。","items":[{"title":"台下的两次追问","brief":"第一次，提问者只提到 OpenDoc。后来，Java 和过去七年也被问到了。乔布斯从哪里开始谈顾客？"},{"title":"1985 年的乔布斯","brief":"再读一遍他离开苹果时的访谈。那时的他，和台下的人有没有一点相像？"}]},{"id":"004-senra","label":"森拉读书","anchor":"#s8","method":"主读 Founders #5　／　并读 #281、#390","items":[{"title":"同一个人，三种读法","brief":"在传记开场、工程师的回忆和访谈介绍里，森拉各挑出什么细节？"},{"title":"谁在说话","brief":"把乔布斯说过的话与森拉挑出来讲的内容分开。你的判断又多走了哪一步？"}]},{"id":"004-ideas","label":"经营原则","anchor":"#s14","method":"停下一个项目以后，什么责任还留在团队手里？","items":[{"title":"两件要收尾的事","brief":"把员工的休假安排和开发者的处境放在一起。旧安排还能延续多久？哪一份材料给得出日期？"},{"title":"留到哪一天","brief":"如果你赞成停止开发，写下一个能让支持人员放心离开的条件。"}]},{"id":"004-field","label":"实践与复盘","anchor":"#s19","method":"用十五分钟，算一算帮用户搬家要花的工夫。","steps":[{"when":"今天","action":"用刊内的假设试算。四十位用户中有十位要额外帮忙。工时只剩十六小时，你从哪里借来差的那一小时？"},{"when":"第 7 天","action":"找一件比预计更费工夫的事。时间花在搬资料、重学操作，还是等人回复？"},{"when":"第 30 天","action":"请使用者独立完成原来那件工作，再决定哪些旧支持可以结束。"}]},{"id":"004-sources","label":"出处与证据","anchor":"#s25","method":"沿着资料索引，再给自己一次改票的机会。","items":[{"title":"先查日期","brief":"先把台上答问、新机上市和财年结束放到一条时间线上。哪份材料能证明旧文件还能用？"},{"title":"再打开一次","brief":"让没用过新工具的人改两个字，保存，再打开。看完这一次操作，你还会投同一票吗？"}]}]},{"number":5,"slug":"005-sam-walton","date":"2026-12-18","person":"山姆·沃尔顿","title":"下一家店，开在哪儿？","question":"远处的镇子更大，近处的店能顺路补货。你先去哪儿？","image":"assets/005-sam-walton/cover.jpg","topic":"门店选址与配送","short":"沃尔顿","sections":[{"id":"005-person","label":"人物","anchor":"#s2","method":"1918 — 1992　山姆·沃尔顿","items":[{"title":"跟父亲出门","brief":"去收回农场的那一路，父亲最为难的是什么？"},{"title":"十来户人家的牛奶","brief":"谁挤奶，谁装瓶，谁送到门口？这个小买卖，山姆还记得一种甜味。"}]},{"id":"005-firm","label":"商业模式","anchor":"#s9","method":"沿着一辆货车的路，找一找低价的来处。","items":[{"title":"先画回程","brief":"车从哪里出发，沿路多卸一站，最后一家店几点才能补到货？"},{"title":"再画住家","brief":"顾客把同一袋东西从甲店换到乙店买。两家店合起来多卖了多少？"}]},{"id":"005-account","label":"经营数据","anchor":"#s10","method":"把沃尔玛的两个财年放在同一页上读。","items":[{"title":"先认财年","brief":"在 1991 年报上找到两个财年的截止日。净销售额和净利润，哪一个涨得更快？"},{"title":"多卖了，留下多少","brief":"每卖出一百美元，沃尔玛能留下多少净利润？这两年里，哪一年多一些？"}]},{"id":"005-cases","label":"经营案例","anchor":"#s6","method":"一家生意很好的店，还能开多久？","items":[{"title":"每一美元里的五美分","brief":"如果只能谈成一件事，你会争取每卖一美元少付一美分房租，还是争取五年后有权续租？"},{"title":"店里搬不走的东西","brief":"店里的货能搬走。搬去另一个镇子，店员、顾客和一家人的生活会怎样？"}]},{"id":"005-talk","label":"访谈对读","anchor":"#s7","method":"跟一匹布，走到第二家店。","items":[{"title":"那匹布后来怎样了","brief":"沃尔顿答应把叠布的办法讲给别家店。要知道第二家店学会了没有，该去问谁？"},{"title":"再听一位记者","brief":"沃尔顿说他走了许多家店。奥尔特加讲起小镇和用工。两个人各自看见了什么？"}]},{"id":"005-senra","label":"森拉读书","anchor":"#s8","method":"主读 Founders #6　／　并读 #234、#354","items":[{"title":"再读一次","brief":"森拉重读沃尔顿的自传，为什么把说到开支的那句话又念了一遍？"},{"title":"换一本传记","brief":"特林布尔笔下的好胜心，和沃尔顿自己说的节省，哪一样能让一家店从错误中缓过来？"}]},{"id":"005-ideas","label":"经营原则","anchor":"#s14","method":"把租约放在桌上，听听三个人的意见。","items":[{"title":"替老店关门的人","brief":"老店经理去帮新店开张，晚上谁替他关门？"},{"title":"签字以前","brief":"如果账上有盈余，老顾客却等得更久，什么情形会让你先把笔放下？"}]},{"id":"005-field","label":"实践与复盘","anchor":"#s19","method":"用十五分钟，替两家店算一笔共同的账。","steps":[{"when":"今天","action":"试算近店日销一万元，其中两千元来自老店。如果改成三千元，哪一家更划算？"},{"when":"第 7 天","action":"找一位愿意聊两句的顾客，问问如果没有这家店，他会去哪里买。只记去向。"},{"when":"第 30 天","action":"把新老两家店的账合起来看。多赚的毛利，够不够付新增的运费和房租？"}]},{"id":"005-sources","label":"出处与证据","anchor":"#s25","method":"重读《财富》记者写下的那个星期五。","items":[{"title":"十万套锅","brief":"五十万套和六十万套，哪个数是报表里的存货，哪个数是格拉斯的估计？"},{"title":"星期一的电话","brief":"消息到了，锅也到了吗？找谁能核对最后一家店的实收件数？"}]}]},{"number":6,"slug":"006-ray-kroc","date":"2026-12-19","person":"雷·克罗克","title":"星期五，卖什么？","question":"加盟商想卖鱼堡，总部看好菠萝堡。谁能改动菜单？","image":"assets/006-ray-kroc/cover.jpg","topic":"加盟与菜单创新","short":"克罗克","sections":[{"id":"006-person","label":"人物","anchor":"#s2","method":"1902 — 1984　雷·克罗克","items":[{"title":"一双弹琴的手","brief":"小时候，母亲叫他离开球场去练琴。后来，钢琴给这个家带来了什么？"},{"title":"四台，还是八台","brief":"推销员和店主回忆同一间厨房。两个人数的是同一件事吗？"}]},{"id":"006-firm","label":"商业模式","anchor":"#s9","method":"从门店出发，沿着租约读下去。","items":[{"title":"先看铺面","brief":"谁找地，谁承租，谁在柜台后面做生意？"},{"title":"再看小票","brief":"午市多卖一份鱼堡，店主和公司的账上分别多了什么？"}]},{"id":"006-account","label":"经营数据","anchor":"#s10","method":"翻到年报里的加盟收入。","items":[{"title":"三笔钱","brief":"租金、特许权使用费、初始费，哪些会随销售额变动？"},{"title":"两本账","brief":"看到加盟收入增长，能断定一家加盟店也多赚了钱吗？"}]},{"id":"006-cases","label":"经营案例","anchor":"#s6","method":"一张支票能买走什么？","items":[{"title":"两个开业日","brief":"把 1940 年和 1955 年写在一起。两个年份，各该记住谁？"},{"title":"一个姓氏","brief":"假如那笔买卖只转让经营方法，招牌却得换一个名字，你还出原价吗？"}]},{"id":"006-talk","label":"访谈对读","anchor":"#s7","method":"把克罗克的话跟法庭记录放在一起。","items":[{"title":"连孩子也放心来","brief":"什么样的店，能让父母放心让孩子来吃饭、来工作？"},{"title":"店主眼里的星期五","brief":"菜单、招牌、清洁一样都没变，客人为什么去了别处？"}]},{"id":"006-senra","label":"森拉读书","anchor":"#s8","method":"主读 Founders #7　／　并读 #293","items":[{"title":"重读同一本书","brief":"两次读到克罗克，森拉各挑中了哪些细节？"},{"title":"再添一道菜","brief":"一份鱼堡要给厨房添多少道工序？想把它做好，哪件事得先放下？"}]},{"id":"006-ideas","label":"经营原则","anchor":"#s14","method":"新菜单由谁来定？","items":[{"title":"谁能试","brief":"每天看见客人转身离去的人，有权试一份新午餐吗？"},{"title":"谁能叫停","brief":"假如一道新菜让老顾客久等，谁有权把它撤下来？"}]},{"id":"006-field","label":"实践与复盘","anchor":"#s19","method":"在沙盘里，把同一个午市过两遍。","steps":[{"when":"今天","action":"卖出一百份，把剩下的鱼堡从十份调到二十九份。店里的账和新品费用各变了多少？"},{"when":"第 7 天","action":"再找一家店。它也在星期五少了一批客人吗？"},{"when":"第 30 天","action":"选一个没有促销的星期五对照。哪些改变至今还值得留在菜单上？"}]},{"id":"006-sources","label":"出处与证据","anchor":"#s25","method":"把账本和后来的回忆分开读。","items":[{"title":"哪一天","brief":"账本里第一天卖鱼堡是星期几？两种汉堡比销量，又是在哪一天？"},{"title":"赢了一天之后","brief":"三百五十份与六份说明了什么？再看哪一笔账，你才肯让别家店也试试？"}]}]},{"number":7,"slug":"007-robert-noyce","date":"2026-12-20","person":"罗伯特·诺伊斯","title":"降价，换什么？","question":"客户要求降价。换来外售的机会，这笔账划算吗？","image":"assets/007-robert-noyce/cover.jpg","topic":"芯片外售权","short":"诺伊斯","sections":[{"id":"007-person","label":"人物","anchor":"#s2","method":"1927 — 1990　罗伯特·诺伊斯","items":[{"title":"拆开一辆福特车","brief":"家里四个男孩，三个后来做了科学或技术工作。采访者问起缘由，诺伊斯怎么答？"},{"title":"装得回去吗","brief":"小镇上的孩子把车拆开又装回去。哪些本领，坐在课堂里反倒不容易学？"}]},{"id":"007-firm","label":"商业模式","anchor":"#s9","method":"追一追芯片出厂以后的事。","items":[{"title":"客户买的是什么","brief":"一家计算器厂商拿到四种芯片，离一台能交货的机器还差什么？"},{"title":"谁教下一家用","brief":"换一家买主，哪些东西可以沿用，哪些工夫得再花一次？"}]},{"id":"007-account","label":"经营数据","anchor":"#s10","method":"翻开英特尔早期的年报。","items":[{"title":"盈利从哪来","brief":"一九七一年，净利润已经转正。把出售制造技术的收益单列，再看一遍。"},{"title":"少了一行数","brief":"只凭全公司的销售额，能算出这笔让价赚回来多少吗？"}]},{"id":"007-cases","label":"经营案例","anchor":"#s6","method":"一层原本用来保护晶体管的薄膜。","items":[{"title":"再问一次用途","brief":"专利律师提了一个问题。这层膜除了挡住碎屑，还能帮工程师解决什么麻烦？"},{"title":"翻到硅片背面","brief":"有了接线的办法，怎样把不该接通的地方隔开？这回是谁动了手？"}]},{"id":"007-talk","label":"访谈对读","anchor":"#s7","method":"把两类客户的名字分开写。","items":[{"title":"让出去的大单","brief":"军方项目看起来很有吸引力。诺伊斯和同事看见了哪道过不去的坎？"},{"title":"腾出的时间","brief":"亲历者谈自己放弃的机会，也谈竞争者接单的代价。哪一件更容易核实？"}]},{"id":"007-senra","label":"森拉读书","anchor":"#s8","method":"主读 Founders #8　／　并读 #356","items":[{"title":"三个人的公司","brief":"把诺伊斯的名字放回合伙人中间，谁能补上他的短处？"},{"title":"一次停顿","brief":"讲到盖尔教授，森拉为什么停下来，读了一段保罗·格雷厄姆的文字？"}]},{"id":"007-ideas","label":"经营原则","anchor":"#s14","method":"能卖给别人以后，谁真的会买？","items":[{"title":"一项权利","brief":"把合同摊开，划出可以卖的东西、可以买的人，以及仍然不能碰的范围。"},{"title":"一张订单","brief":"第二位客户肯做哪件事，才值得今天给第一位客户让价？"}]},{"id":"007-field","label":"实践与复盘","anchor":"#s19","method":"给第二笔生意换一个数字。","steps":[{"when":"今天","action":"先按五十套试算。把成交机会从十成改为九成，再回头看，你还愿意让价吗？"},{"when":"第 7 天","action":"向第二位客户求证一次。对方愿意投入什么？"},{"when":"第 30 天","action":"用实际支出和已经兑现的订单重算。最早漏掉了哪一笔？"}]},{"id":"007-sources","label":"出处与证据","anchor":"#s25","method":"把协议、口述与公司回顾摊在一起。","items":[{"title":"两笔六万","brief":"其中一笔按套算，另一笔按美元算。翻回协议，找出各自的条件。"},{"title":"多出的五千美元","brief":"再听听摩尔的说法。要解开这道题，还缺哪一张单据？"}]}]},{"number":8,"slug":"008-henry-ford","date":"2026-12-21","person":"亨利·福特","title":"五美元，管到哪儿？","question":"工人留下来了。老板能管到他们家里吗？","image":"assets/008-henry-ford/cover.jpg","topic":"五美元日薪","short":"福特","sections":[{"id":"008-person","label":"人物","anchor":"#s2","method":"1863 — 1947　亨利·福特","items":[{"title":"农场上的少年","brief":"家里日子还算宽裕，福特为什么总觉得地里那笔账不划算？"},{"title":"同学的怀表","brief":"同学家人捐给博物馆的那只表，就是当年福特修过的那只吗？馆方给这段故事留了一点余地。"}]},{"id":"008-firm","label":"商业模式","anchor":"#s9","method":"一辆车卖出去，生意还没做完。","items":[{"title":"停工以后","brief":"底特律的工厂停了，为什么外地还能装出新车？"},{"title":"旧车主的下一笔钱","brief":"多一辆车上路，谁来修，谁备零件？修车这笔收入，在账上该怎样看？"}]},{"id":"008-account","label":"经营数据","anchor":"#s10","method":"多卖了八万辆，算两次除法。","items":[{"title":"销量与利润","brief":"卖出的车多了近一半，公司利润跟上了吗？"},{"title":"每辆车赚多少","brief":"把利润除以售车数，就能算出一辆车的毛利吗？别忘了回头修车的人。"}]},{"id":"008-cases","label":"经营案例","anchor":"#s6","method":"一只飞轮，沿着工作台往前走。","items":[{"title":"手推的飞轮","brief":"那张摄于 1913 年的照片里，工人为什么只装了几样东西，就把飞轮推给身边的人？"},{"title":"换上链条","brief":"零件能自己来到手边了。省下了脚步，工人还握着原来的主动权吗？"}]},{"id":"008-talk","label":"访谈对读","anchor":"#s7","method":"1926 年，福特再谈工时。","items":[{"title":"白班以后的夜班","brief":"工厂缩短了工时，有人却换一家工厂接着干。福特怎么看这件事？"},{"title":"少了谁的声音","brief":"这篇访谈还有一个人没有回答。假如能见到他，你会先问哪一句？"}]},{"id":"008-senra","label":"森拉读书","anchor":"#s8","method":"主读 Founders #9　／　并读 #26、#118、#266","items":[{"title":"隔了四年的重读","brief":"同一本自述，从能不能花钱解决问题，读到效率、价格与服务。还有哪一步没做？"},{"title":"单独谈一谈","brief":"一对一的交谈，什么时候能让人放心开口，什么时候又让人躲不开？"}]},{"id":"008-ideas","label":"经营原则","anchor":"#s14","method":"把求助和领薪分开。","items":[{"title":"报告末尾的一车煤","brief":"罚款基金的账上，为什么又有了煤、房租和食品？"},{"title":"谁来敲门","brief":"不让发薪的人过问家事，还有什么办法让需要帮助的人找到门？"}]},{"id":"008-field","label":"实践与复盘","anchor":"#s19","method":"试着把加薪和家访分开。","steps":[{"when":"今天","action":"先算加薪的成本。若少离职的人数只有预计的一半，你会改票吗？"},{"when":"第 7 天","action":"拿一张空白表，遮住一项家事。照样能核准工资吗？"},{"when":"第 30 天","action":"再查离职人数和补招成本。若附近工厂也停招了，该怎样解释人数的变化？"}]},{"id":"008-sources","label":"出处与证据","anchor":"#s25","method":"沿着剪报，找一找更早的信。","items":[{"title":"三封信","brief":"五美元日薪公布前，谁已经收到了发奖金的来信？"},{"title":"目录能告诉我们什么","brief":"没有读到信件正文，旧奖金与后来的分成，哪些地方还不能画等号？"}]}]},{"number":9,"slug":"009-phil-knight","date":"2026-12-22","person":"菲尔·奈特","title":"鞋卖光了，钱呢？","question":"上一批鞋的钱还没到。下一批要多订一倍吗？","image":"assets/009-phil-knight/cover.jpg","topic":"现金周转","short":"奈特","sections":[{"id":"009-person","label":"人物","anchor":"#s2","method":"菲尔·奈特　／　夜班的比分","items":[{"title":"两家报纸","brief":"父亲的报社没给他一份暑期工。奈特去哪儿找到了夜班？"},{"title":"回家的七英里","brief":"替体育版汇总完比分，他怎么回家？"}]},{"id":"009-firm","label":"商业模式","anchor":"#s9","method":"订货日和付款日，隔着两张合同。","items":[{"title":"先订鞋","brief":"商店提前几个月说要哪款鞋，工厂能少猜几次？"},{"title":"一百一十五天","brief":"这笔账从哪一天算起？商店早订鞋，进口商就能早拿到钱吗？"}]},{"id":"009-account","label":"经营数据","anchor":"#s10","method":"把利润和现金放在两行看。","items":[{"title":"卖出去以后","brief":"应收款的增量小了，能说欠款已经变少了吗？"},{"title":"还在仓库的鞋","brief":"净利润翻了一倍多，现金为何还会减少？把存货那一行也抄下来。"}]},{"id":"009-cases","label":"经营案例","anchor":"#s6","method":"一张 35 美元的设计账单。","items":[{"title":"鞋侧的弧线","brief":"一双墨西哥工厂做的足球鞋，为什么要缝上自己的标记？"},{"title":"下一张账单","brief":"有人把鞋退回来时，谁该站到柜台前？"}]},{"id":"009-talk","label":"访谈对读","anchor":"#s7","method":"从鞋后跟说到银行大厅。","items":[{"title":"鞋跟上的第六维","brief":"奈特原先喜欢的名字，缝到后跟上会怎样？"},{"title":"堆在银行大厅的鞋","brief":"同一批货，在借钱的人和出借人眼里有什么不同？"}]},{"id":"009-senra","label":"森拉读书","anchor":"#s8","method":"主读 Founders #10　／　并读 #153、#186、#418","items":[{"title":"教练的时间表","brief":"鲍尔曼给训练排好日期，还得给什么事留出时间？"},{"title":"两种纸","brief":"一张索引卡和一本没写的日记，各能替人留住什么？"}]},{"id":"009-ideas","label":"经营原则","anchor":"#s14","method":"订货以前，先看日期。","items":[{"title":"能等多久","brief":"假如货款迟几天才到，哪一笔支出最先付不出来？"},{"title":"分两次交货","brief":"拆单多付一笔运费，换回来的时间值多少？谁来多上夜班？"}]},{"id":"009-field","label":"实践与复盘","anchor":"#s19","method":"同一批鞋，改一项条件再投票。","steps":[{"when":"今天","action":"到账比例固定在一半。要卖出多少双，期末才不缺钱？"},{"when":"第 7 天","action":"对一笔订单，分别记下约定付款日和实际到账日。"},{"when":"第 30 天","action":"回看追加订货前的判断。期末还有钱，订货当天也一定够用吗？"}]},{"id":"009-sources","label":"出处与证据","anchor":"#s25","method":"把回忆和账本放在一起看。","items":[{"title":"九楼的来访","brief":"后来写进年报的一百一十五天，第一次去谈就有了吗？"},{"title":"哪个数字","brief":"一笔钱当年增加多少，和到年末还有多少，是同一个数吗？"}]}]},{"number":10,"slug":"010-elon-musk","date":"2026-12-23","person":"埃隆·马斯克","title":"这一件，自己做吗？","question":"电芯可以买到，电池包也交给别人做吗？","image":"assets/010-elon-musk/cover.jpg","topic":"自制与外购","short":"马斯克","sections":[{"id":"010-person","label":"人物","anchor":"#s2","method":"埃隆·马斯克　／　走一遍火箭厂","items":[{"title":"霍桑的车间","brief":"赫德问马斯克，走进工厂时还会觉得自己站在未来吗？"},{"title":"再走一遍","brief":"天天从发动机旁走过，他先看见的是什么？"}]},{"id":"010-firm","label":"商业模式","anchor":"#s9","method":"车底下，谁做了哪一件？","items":[{"title":"一份采购约定","brief":"跟松下约定采购的，是电芯还是装进车里的整包？"},{"title":"实验室里","brief":"另一家车厂也能买到电芯，还得用什么记录来挑？"}]},{"id":"010-account","label":"经营数据","anchor":"#s10","method":"在损益表和现金流量表之间翻一页。","items":[{"title":"两种正负号","brief":"经营活动已经带来现金，怎么还会有净亏损？"},{"title":"整车和零件","brief":"公司增加的毛利，能都算在自制电池包头上吗？"}]},{"id":"010-cases","label":"经营案例","anchor":"#s6","method":"两位做电子书阅读器的人，算起了造车的账。","items":[{"title":"几千个小电芯","brief":"把这么多电芯装在一起很麻烦，值得为此盖一座新厂吗？"},{"title":"先去找谁","brief":"这场关于造车的讨论，怎么转到了火箭公司的办公室？"}]},{"id":"010-talk","label":"访谈对读","anchor":"#s7","method":"凯文·罗斯请马斯克解释他怎么想。","items":[{"title":"两个价钱","brief":"每千瓦时六百美元和八十美元，买到的东西一样吗？"},{"title":"少算的那一步","brief":"从一堆材料到交付一件合格品，还欠谁的工时？"}]},{"id":"010-senra","label":"森拉读书","anchor":"#s8","method":"主读 Founders #11　／　并读 #1、#369、#399","items":[{"title":"厨房里的比喻","brief":"照食谱做菜的人和主厨，这个比喻出自谁的文章？"},{"title":"重读的方法","brief":"森拉从四十页传记读书笔记里，删掉了什么？"}]},{"id":"010-ideas","label":"经营原则","anchor":"#s14","method":"交货时，多要一页纸。","items":[{"title":"换一家供货商","brief":"换了工厂，凭手里留下的资料，你还知道这批货能不能收吗？"},{"title":"临界样品","brief":"遮住两份报告上的厂名，接班人能独自决定收不收货吗？"}]},{"id":"010-field","label":"实践与复盘","anchor":"#s19","method":"同一批合格品，交付数量改变时再投一票。","steps":[{"when":"今天","action":"把需求从一百件调到八十五件，再减一件。哪种做法更省钱？"},{"when":"第 7 天","action":"拿一张真实报价单，想想有没有漏掉试废和验收的开支？"},{"when":"第 30 天","action":"对照交货后的总账。原先哪一个假设最值得重算？"}]},{"id":"010-sources","label":"出处与证据","anchor":"#s25","method":"合同上写的，和仓库里收到的。","items":[{"title":"合同和验收","brief":"签下四年的采购量，能替谁省掉哪一次验收？"},{"title":"回到原文","brief":"这期的四集节目，哪些地方有公开文字可查？"}]}]},{"number":11,"slug":"011-elon-musk","date":"2026-12-24","person":"埃隆·马斯克","title":"等车来，还是先建站？","question":"最后一段路没电，谁肯先买车？","image":"assets/011-elon-musk/cover.jpg","topic":"充电网络","short":"马斯克","sections":[{"id":"011-person","label":"人物","anchor":"#s2","method":"埃隆·马斯克　／　从一张街道图说起。","items":[{"title":"楼板上的洞","brief":"马斯克租下一间办公室，为什么从楼下接来一根线？"},{"title":"黄页之外","brief":"黄页能告诉我商店开在哪里。从家门口过去，还缺什么？"}]},{"id":"011-firm","label":"商业模式","anchor":"#s9","method":"平时少有人来的一座站，也可能改写购车决定。","items":[{"title":"补上最后一段","brief":"四座城排成一线。第二座城多一根桩，跟第三座城有了第一根桩，差在哪儿？"},{"title":"算给谁听","brief":"站里每天来多少车，店里每月多卖多少车，怎样分开查证？"}]},{"id":"011-account","label":"经营数据","anchor":"#s10","method":"翻开特斯拉两年的合并报表。","items":[{"title":"站点的账","brief":"超充网络的账面净值，能当作当年新投进去的钱吗？"},{"title":"整家公司的账","brief":"公司收入上升，经营活动的现金净额转正了吗？"}]},{"id":"011-cases","label":"经营案例","anchor":"#s6","method":"父女俩开车横穿美国，为什么要绕远？","items":[{"title":"纽约到洛杉矶","brief":"父女俩沿途用了二十八座站。按《连线》的估算，绕路得多开多久？"},{"title":"那些没来的人","brief":"排队的人容易数。嫌路远改坐飞机的人，该去哪里找？"}]},{"id":"011-talk","label":"访谈对读","anchor":"#s7","method":"把马斯克的回答放回一顿午饭里。","items":[{"title":"吃完就走吗","brief":"开三小时，停二三十分钟。如果你前面还有两辆车呢？"},{"title":"替谁做承诺","brief":"听见台上说可以免费用，签字前还得检查购车合同的哪一条？"}]},{"id":"011-senra","label":"森拉读书","anchor":"#s8","method":"主读 Founders #12　／　并读 #11、#369、#399","items":[{"title":"一年有五天","brief":"厄本举例说，一年只有五天开长途。一家人会为哪一天选车？"},{"title":"同一个人，两道选择","brief":"上期问电池包谁来做，这期追问谁先出钱把路接上。"}]},{"id":"011-ideas","label":"经营原则","anchor":"#s14","method":"一座站开张之前，先写下什么会让你改主意。","items":[{"title":"两处空地","brief":"一边车多，一边能接通整条路。你会先去哪里看？"},{"title":"再问一句","brief":"假如一张准确的开放时间表就够了，钱可以花在哪里？"}]},{"id":"011-field","label":"实践与复盘","anchor":"#s19","method":"把每天接待的车与每月多卖的车分开试算。","steps":[{"when":"今天","action":"把每日需求调到十七辆，再减一辆。合计结余怎样变化？"},{"when":"第 7 天","action":"找一条常走的路。哪一段只要停掉一座站，就得绕行？"},{"when":"第 30 天","action":"回看建站前的估计。哪一笔新增贡献真正能归给这座站？"}]},{"id":"011-sources","label":"出处与证据","anchor":"#s25","method":"从当年的发布稿读到后来的年报。","items":[{"title":"首批六处站址","brief":"回看特斯拉当年的说明，哪些站址已经公布，哪些线路还在计划里？"},{"title":"三种声音","brief":"读到的判断来自马斯克、厄本，还是本期编者的推演？"}]}]},{"number":12,"slug":"012-elon-musk","date":"2026-12-25","person":"埃隆·马斯克","title":"第四次，还飞吗？","question":"第三次落进海里，凭什么再投一笔？","image":"assets/012-elon-musk/cover.jpg","topic":"太空创业","short":"马斯克","sections":[{"id":"012-person","label":"人物","anchor":"#s2","method":"马斯克从何时开始办太空探索技术公司？","items":[{"title":"初到宾大","brief":"离开南非的年轻人，后来在宾大读了什么？"},{"title":"五月和十月","brief":"他出任新公司的首席执行官时，原来的支付公司卖掉了吗？"}]},{"id":"012-firm","label":"商业模式","anchor":"#s9","method":"把开发一项能力与购买一次服务分开看。","items":[{"title":"验收什么","brief":"给一笔开发经费，怎样知道团队真能往下走？"},{"title":"买一趟运输","brief":"从验证飞船到按约运货，客户手里要多一份什么凭据？"}]},{"id":"012-account","label":"经营数据","anchor":"#s10","method":"翻到 2011 年 12 月，看看双方当时各收到了多少。","items":[{"title":"还差多少","brief":"把已经收到的款项从资助上限里扣掉，差额能不能动用？"},{"title":"同一把尺","brief":"完成了九成节点，收到的款项也恰好是九成吗？"}]},{"id":"012-cases","label":"经营案例","anchor":"#s6","method":"一夜之间，团队推翻了最早的解释。","items":[{"title":"这是谁的错","brief":"一名资深同事先开了口。哪一份记录让他不得不回头看自己的工作？"},{"title":"第四次带上了什么","brief":"模拟载荷入轨之后，客户的卫星是哪一次才送上去的？"}]},{"id":"012-talk","label":"访谈对读","anchor":"#s7","method":"把出事时的信放在多年后的访谈旁边。","items":[{"title":"写给团队的信","brief":"当时写给同事的话，哪些是在说钱，哪些是在稳住人心？"},{"title":"回忆里的余地","brief":"多年后谈起当年还能飞几次，哪些细节要拿同期材料复核？"}]},{"id":"012-senra","label":"森拉读书","anchor":"#s8","method":"主读 Founders #13　／　并读 #11、#12、#369、#399","items":[{"title":"先问运费","brief":"从一次发射到人去火星，厄本为什么把运输单独拿出来谈？"},{"title":"一路读来","brief":"森拉选了厄本的三篇文章。从电芯读到充电站，再读到火箭，哪一次改变了你的判断？"}]},{"id":"012-ideas","label":"经营原则","anchor":"#s14","method":"下一张支票，先写明它能买回什么。","items":[{"title":"还差一条证据","brief":"若今天只能再查一件事，哪一件最可能改变你的决定？"},{"title":"给犹豫留个位置","brief":"把暂停的条件提前写好。结果出来后，你愿意照着做吗？"}]},{"id":"012-field","label":"实践与复盘","anchor":"#s19","method":"沿着日历往后推一周，看验收之前还剩多少钱。","steps":[{"when":"今天","action":"把等待期从六周调到七周。验收前还能留足保留资金吗？"},{"when":"第 7 天","action":"找一笔等着验收的款项，写下客户认定交付完成的条件。"},{"when":"第 30 天","action":"比一比原定和实际到账的日子。这段时间的开支由谁承担？"}]},{"id":"012-sources","label":"出处与证据","anchor":"#s25","method":"沿着时间线，对照信件、访谈与机构文件。","items":[{"title":"两家公司的进度","brief":"查阅商业运输开发示范的记录，哪些数字有明确的截止日期？"},{"title":"谁在说话","brief":"哪一句是马斯克当时写的，哪一句来自后人的解释？"}]}]},{"number":13,"slug":"013-mark-zuckerberg","date":"2026-12-26","person":"马克·扎克伯格","title":"谁有最后一票？","question":"公司要上市，创始人该留下多少决定权？","image":"assets/013-mark-zuckerberg/cover.jpg","topic":"企业治理","short":"扎克伯格","sections":[{"id":"013-person","label":"人物","anchor":"#s2","method":"从柯克兰宿舍出发，先听一名学生怎么说。","items":[{"title":"课表上的名字","brief":"罗伯托想找的是哪些同学？找到他们以后，能帮他解决什么问题？"},{"title":"六百五十人之外","brief":"知道已经有多少人注册，还缺哪条证据才能知道学生为什么来？"}]},{"id":"013-firm","label":"商业模式","anchor":"#s9","method":"看广告收入，也看看是谁把人带到了广告旁边。","items":[{"title":"两种增长","brief":"投放量和单价一起上升，怎样估算广告收入的增长？"},{"title":"谁带来了客户","brief":"同一家游戏商，为什么在两种口径下会占到约一成和近两成的收入？"}]},{"id":"013-account","label":"经营数据","anchor":"#s10","method":"翻三次招股书，每次记下封面的数字和日期。","items":[{"title":"谁拿走了股款","brief":"每股三十八美元，哪些钱要交给卖出旧股的人？"},{"title":"拿掉委托","brief":"去掉其他股东交给他的票，扎克伯格还能独自过半吗？"}]},{"id":"013-cases","label":"经营案例","anchor":"#s6","method":"回到雅虎提出收购的那一年，先替想卖的人想一想。","items":[{"title":"十亿美元的选择","brief":"拿到一张有价格的支票，和继续做一家自己的公司，团队愿意等多久？"},{"title":"招人之前","brief":"如果事先讲明五年内不卖，当年那拨人还会来吗？"}]},{"id":"013-talk","label":"访谈对读","anchor":"#s7","method":"读两段访谈，分清创始人的回忆和主持人的解释。","items":[{"title":"隔壁学校进来了","brief":"原有学生的抱怨和后来使用价值的变化，分别是谁说的？"},{"title":"估值以外的回答","brief":"采访者谈到十亿美元时，扎克伯格更希望自己当年讲清楚什么？"}]},{"id":"013-senra","label":"森拉读书","anchor":"#s8","method":"主读 Founders #14　／　并读 #435","items":[{"title":"贝勒大学的邻居","brief":"先把网络铺到周围的学校，谁会来敲门？"},{"title":"能听见谁","brief":"从森拉的校园故事读到多年后的人物长文，反对意见现在要走多远？"}]},{"id":"013-ideas","label":"经营原则","anchor":"#s14","method":"在授予决定权的那天，就想清楚如何收回它。","items":[{"title":"把期限写清楚","brief":"一股十票如果有期限，谁来判断到期以后是否延长？"},{"title":"不等到期","brief":"哪些决定需要先请独立的人复核？谁可以让决定暂缓执行？"}]},{"id":"013-field","label":"实践与复盘","anchor":"#s19","method":"让委托票数归零，看看赞成票还够不够。","steps":[{"when":"今天","action":"把同向委托从六百万票降到零。恰好拿到一半票，议案通过了吗？"},{"when":"第 7 天","action":"找一件要共同拍板的事，分清谁有自己的票，谁在代别人投票。"},{"when":"第 30 天","action":"回看那次表决。委托到期后，原来的多数还能维持吗？"}]},{"id":"013-sources","label":"出处与证据","anchor":"#s25","method":"把人物叙事放回同时期的公司文件里。","items":[{"title":"查原始条款","brief":"招股书中的哪一段写明了两类股票各有几票？"},{"title":"提议与结局","brief":"无投票权股票的方案获准后，哪份文件记录了董事会放弃实施的决定？"}]}]},{"number":14,"slug":"014-leonardo-da-vinci","date":"2026-12-30","person":"列奥纳多·达·芬奇","title":"画到哪一天？","question":"客户在等，下一笔还值得画吗？","image":"assets/014-leonardo-da-vinci/cover.jpg","topic":"交付与探索","short":"达·芬奇","sections":[{"id":"014-person","label":"人物","anchor":"#s2","method":"把目光移到中央画板两边，去找另外两位签字人。","items":[{"title":"两千五百幅素描","brief":"同一张纸，在研究者和订画人手里，为什么会有两种分量？"},{"title":"三个人的名字","brief":"和达·芬奇一起署名的两位画师，接的是怎样一份差事？"}]},{"id":"014-firm","label":"商业模式","anchor":"#s9","method":"同一件作品有几种报价，先问哪一笔真的到账。","items":[{"title":"请愿里的买主","brief":"有人愿出一百杜卡特买画，离画师收到钱还隔着哪些事？"},{"title":"临摹的条件","brief":"若另做一幅画，谁承担开销，文书里又是怎样约定售价分配的？"}]},{"id":"014-account","label":"经营数据","anchor":"#s10","method":"沿着约定、实收和追加款，把这笔生意拆成三栏。","items":[{"title":"七十里拉的差额","brief":"当一张收据的金额小于约定的基础款，凭什么判断谁违约了？"},{"title":"不能再加一次","brief":"在两张一百里拉的凭据之外，还能把原先约定的二百里拉算成另一笔进账吗？"}]},{"id":"014-cases","label":"经营案例","anchor":"#s6","method":"翻看颜料底下的眼睛和手，认一认哪部分是确定的。","items":[{"title":"藏在岩石里的安排","brief":"红外图像与含锌材料的信号，分别让人看见了什么？"},{"title":"最后添的一层群青","brief":"找到最初的委托书，再看天空的颜色。它是额外尝试，还是履约的一部分？"}]},{"id":"014-talk","label":"手稿与访谈","anchor":"#s7","method":"隔着五百年，辨认手稿、馆方释读和传记作者的声音。","items":[{"title":"水里为什么放种子","brief":"种子把看不见的水流显出来。换成你要做的试验，该放进什么？"},{"title":"少画几只鸟","brief":"如果能省下解剖和数学的时间，艾萨克森担心画家会失去什么？"}]},{"id":"014-senra","label":"森拉读书","anchor":"#s8","method":"主读 Founders #15　／　并读 #5","items":[{"title":"开场的声音","brief":"谈到艺术与科学有什么联系，这番话属于节目主持人还是传记作者？"},{"title":"机箱与墙壁","brief":"机箱里的电路板和修院里的墙画，哪一件还能等到下一版再改？"}]},{"id":"014-ideas","label":"经营原则","anchor":"#s14","method":"把答应交付的作品和允许失败的小样并排放好。","items":[{"title":"谁能收下这件作品","brief":"如果观众看不清画面主体，已经说好交付的版本还能按时送去吗？"},{"title":"小样背面的三个问题","brief":"这次想弄清什么，哪一天停手，谁愿意承担需要的花费？"}]},{"id":"014-field","label":"实践与复盘","anchor":"#s19","method":"让试验多占几天，比较剩下的时间和手头的钱。","steps":[{"when":"今天","action":"把试验从三天调到八天。交付还来得及，手头的钱还够吗？"},{"when":"第 7 天","action":"拿出一件答应交付的作品，找接手的人说出他必须拿到的部分。"},{"when":"第 30 天","action":"回看上次多花的那几天，哪一笔改动真的帮到了使用者？"}]},{"id":"014-sources","label":"出处与证据","anchor":"#s25","method":"把画上的线索和纸上的凭据分别核一遍。","items":[{"title":"先看第十三件","brief":"一张收讫文书和一份请愿书，哪一份可以核对已经收到的金额？"},{"title":"两份收据一起读","brief":"米兰档案里，第二十七和第三十件文书为什么要放在一起看？"}]}]},{"number":15,"slug":"015-john-d-rockefeller","date":"2026-12-31","person":"约翰·洛克菲勒","title":"一桶油，两本账","question":"别人的货上了车，你该收钱吗？","image":"assets/015-john-d-rockefeller/cover.jpg","topic":"规模与竞争","short":"洛克菲勒","sections":[{"id":"015-person","label":"人物","anchor":"#s2","method":"翻过年表，再读一封答应捐款的信。","items":[{"title":"十五年的差距","brief":"哪一年不再主持日常工作，哪一年才卸下总裁头衔？这段时间里的决定该算在谁头上？"},{"title":"九十天从哪天算","brief":"认捐和付款是两件事。捐赠信和档案简史的记载有出入，你会相信哪一份？"}]},{"id":"015-firm","label":"商业模式","anchor":"#s9","method":"把油从厂门送到买家手里，沿路找出谁承担了哪些事。","items":[{"title":"桶比油贵","brief":"管线接通，储罐建好，油源却枯了。节省包装费的代价是什么？"},{"title":"三家小厂一起送","brief":"货量和设施都跟大厂一样，铁路会给合用设施的小厂同样的价钱吗？"}]},{"id":"015-account","label":"经营数据","anchor":"#s10","method":"拿到一个百分数，先找它的分母。","items":[{"title":"四成股息","brief":"能不能据此推算每卖出一美元的油，标准石油净赚了多少钱？"},{"title":"一桶摊多少","brief":"装卸设备卖不掉，货量却只剩一半，每桶油要多分摊多少固定费用？"}]},{"id":"015-cases","label":"经营案例","anchor":"#s6","method":"回到 1872 年。把纸上约定与实际运货分开。","items":[{"title":"同行也发一桶","brief":"同样一列车，换了发货人，谁仍可能从这趟车里分到钱？"},{"title":"三月以后","brief":"一份后来撤销的合同，能不能拿来证明某笔钱已经入账？"}]},{"id":"015-talk","label":"报纸上的问答","anchor":"#s7","method":"把两张报纸放在一起，分别找出他在替谁说话。","items":[{"title":"车里的人","brief":"1907 年，他在报纸上谈到等着领工钱的人。还有谁坐在那辆车上？"},{"title":"律师追问的年份","brief":"1908 年报纸所载的问答谈到一成佣金，能否证明 1872 年的合同实际付过钱？"}]},{"id":"015-senra","label":"森拉读书","anchor":"#s8","method":"主读 Founders #16，核对节目提要和传记的关系。","items":[{"title":"三分钟里的变化","brief":"从批评他货返款，到赞赏谈判本领，这两段话各自在替谁算账？"},{"title":"分销商去哪了","brief":"省去中间费用之前，先查一下中间商的股权。为什么值得跟第 254 期对读？"}]},{"id":"015-ideas","label":"经营原则","anchor":"#s14","method":"先把同行那张单子拿走，再算自己这笔生意。","items":[{"title":"凭什么便宜","brief":"若同行也能按同样条件发货，还愿意把这条优惠写在明处吗？"},{"title":"把账退回去","brief":"有哪一项新证据，足以让你撤回对这笔折让的批评？"}]},{"id":"015-field","label":"实践与复盘","anchor":"#s19","method":"拿掉一部分自己的生意，看哪份报价仍有盈余。","steps":[{"when":"今天","action":"固定费三百元不动，把自己的货从一百箱减到六十箱。哪份报价仍能多赚一百元？"},{"when":"第 7 天","action":"找一张最近的报价单，圈出合作方为你少跑的那一趟。"},{"when":"第 30 天","action":"把省下的成本和收到的折让对一遍，谁能解释差额？"}]},{"id":"015-sources","label":"出处与证据","anchor":"#s25","method":"一份合同能回答什么，一篇回忆又不能回答什么？","items":[{"title":"看条文","brief":"找出货主以外可能取得返款的一方。再核对合同的时间和适用路线。"},{"title":"找实付记录","brief":"想把应付写成已付，账本里还缺哪一项记录？"}]}]},{"number":16,"slug":"016-jeff-bezos","date":"2027-01-01","person":"杰夫·贝索斯","title":"新书旁的旧书","question":"旧书能不能摆在自营新书旁？","image":"assets/016-jeff-bezos/cover.jpg","topic":"自营与平台","short":"贝索斯","sections":[{"id":"016-person","label":"人物","anchor":"#s2","method":"从一张门板做的桌子，走到另一位卖家的柜台前。","items":[{"title":"谁借了谁的柜台","brief":"帮别人卖书之后，书店同时扮演哪三种角色？"},{"title":"从华尔街到西雅图","brief":"从替公司判断机会到自己开店，他得怎样帮助陌生人找到一本书？"}]},{"id":"016-firm","label":"商业模式","anchor":"#s9","method":"跟着九美元的瑜伽录像带，去找顾客的第二笔订单。","items":[{"title":"买来试试看","brief":"顾客后来又买了几盘录像带、几本书？一个人的经历能说明什么？"},{"title":"卖货还是代卖","brief":"同样卖出一本书，库存归谁，谁安排发货，平台能把多少钱记作收入？"}]},{"id":"016-account","label":"经营数据","anchor":"#s10","method":"找出股东信里两个看似相同的百分数。","items":[{"title":"两处相同的 28%","brief":"两封信写到 2005 年，数字相同。一封数件数，另一封数什么？"},{"title":"一张欧元借据","brief":"债券用欧元计价，报表却用美元。把名义票息直接填进利息支出，会漏掉什么？"}]},{"id":"016-cases","label":"经营案例","anchor":"#s6","method":"假设明天有十个人要买同一本书。先替采购员算一回。","items":[{"title":"十个人，几册书","brief":"旧书卖家随时可能出现，你敢照上周的销量补货吗？"},{"title":"装订松了","brief":"如果便宜的旧书近在眼前，申请退货却得跑好几处，这笔交易还值得吗？"}]},{"id":"016-talk","label":"本人访谈","anchor":"#s7","method":"读贝索斯与弗里德曼谈话的两个片段。留意会议里谁先承担风险。","items":[{"title":"老板的最后一句","brief":"贝索斯把发言留到最后。为什么一位立场坚定的同事也会受他影响？"},{"title":"写第一稿的人","brief":"谁先拿出备忘录，谁最先接受质疑？调整发言顺序能改变多少？"}]},{"id":"016-senra","label":"森拉读书","anchor":"#s8","method":"从元旦的一份简短书目读起，看看森拉重读时挑出了什么。","items":[{"title":"一本书，读两次","brief":"对照第 17 期和第 179 期。关于顾客的哪些线索，在第二次才看得见？"},{"title":"给陌生人看一张纸","brief":"沿着第 321 期的样稿问题试一遍。只看购买页，对方能指出谁收钱、谁负责吗？"}]},{"id":"016-ideas","label":"经营原则","anchor":"#s14","method":"翻到扉页。那行褪色的赠言，可能正是读者想留下的东西。","items":[{"title":"送礼与寻书","brief":"换成一本绝版译本，同一行旧字还会让人放下这本书吗？"},{"title":"什么时候分开摆","brief":"如果买错版本的人仍然很多，你会先改哪一项说明，何时撤回同页试验？"}]},{"id":"016-field","label":"实践与复盘","anchor":"#s19","method":"只改一个数。把旧书放在同一页，少卖几册新书会改写结论？","steps":[{"when":"今天","action":"在沙盘里把挤掉的新书从十八册调到十二册。是哪六册改变了结果？"},{"when":"第 7 天","action":"把替代量调到十五册。与只卖新书打平时，和另开一页还差多少钱？"},{"when":"第 30 天","action":"回看第一票。另找一条能说明旧书买家原本不会买新书的证据。"}]},{"id":"016-sources","label":"出处与证据","anchor":"#s25","method":"把股东信和一篇论文放在同一页读。","items":[{"title":"两封信的读法","brief":"翻到论文开头，两封公开信各替谁说话？摘录之外还有什么没核实？"},{"title":"三个人的账本","brief":"采购员、作者和买书人分别担心什么？用哪份材料才能回答各自的问题？"}]}]},{"number":17,"slug":"017-yvon-chouinard","date":"2027-01-02","person":"伊冯·乔伊纳德","title":"岩缝里的铁钉","question":"最畅销的铁钉，还要继续卖吗？","image":"assets/017-yvon-chouinard/cover.jpg","topic":"产品转型","short":"乔伊纳德","sections":[{"id":"017-person","label":"人物","anchor":"#s2","method":"看一眼工棚门口的合影。认出乔伊纳德以后，再把目光移到最左边。","items":[{"title":"工棚门口的两个人","brief":"工程师汤姆站在最左边。站在他身边的多琳，在这家器材公司担任什么角色？"},{"title":"两家公司的生日","brief":"1972 年，谁给登山人寄出了目录？到第二年，伊冯和梅琳达创办的是哪家公司？"}]},{"id":"017-firm","label":"商业模式","anchor":"#s9","method":"顾客合上邮购目录，还有谁能教他用手里的新工具？","items":[{"title":"退不回的一趟路","brief":"读完十四页纸，顾客仍想把岩塞放回去。若目录里只留一格给他写字，你会问什么？"},{"title":"隔壁店的生意","brief":"要是隔壁的岩塞更合适，你还愿意花时间教会一个去别家买的人吗？"}]},{"id":"017-account","label":"经营数据","anchor":"#s10","method":"把股东的两种权利分开算。一种能决定谁来管公司，另一种关乎钱分给谁。","items":[{"title":"手里只有 2%","brief":"同一家信托，按总股数算只占百分之二。换成有表决权的股份，它占多少？"},{"title":"分红之前","brief":"董事会要先留下哪几笔钱？拿营业额乘以百分之九十八，会把什么也分出去？"}]},{"id":"017-cases","label":"经营案例","anchor":"#s6","method":"读到合伙人劝大家放下锤子，别急着合上目录。下一句，他们留了一个例外。","items":[{"title":"推销员要多问一句","brief":"顾客说明天就出发。推荐新工具之前，店员得先弄清哪件事？"},{"title":"翻到第四十八页","brief":"目录里，岩塞排在前面，岩钉仍在后面。单凭页码，能知道最后一枚钉子何时售出吗？"}]},{"id":"017-talk","label":"本人访谈","anchor":"#s7","method":"读铁匠在访谈里算的一笔账。顺着主持人的追问，再看公司缺钱的那一年。","items":[{"title":"煤和钢还没扣","brief":"一小时打两枚，一枚卖一美元五十美分。要把三美元算成工钱，还欠哪几笔账？"},{"title":"店越开越多","brief":"客户和门店都在增加，为什么还得向朋友借钱？他回忆里，筹钱和追问开店的缘由，哪件在先？"}]},{"id":"017-senra","label":"森拉读书","anchor":"#s8","method":"五年里，森拉两次翻开同一本自传。夹在中间的第 60 期，多了一位作者。","items":[{"title":"从自传读到员工手册","brief":"比较第 18 期和第 297 期的选段。一个学到八成就容易转头的人，靠什么让同伴接着做？"},{"title":"谁来写那十四页","brief":"第 60 期提到工作的意义。借这个问题想一想，劝老顾客放下锤子的文章，应该请谁执笔？"}]},{"id":"017-ideas","label":"经营原则","anchor":"#s14","method":"铁匠能看见顾客带回来的旧钉子。钉子拔走之后，谁回去看那面岩壁？","items":[{"title":"能教，也能供货","brief":"哪些用途已适合推荐新工具？还有哪些例外，需要在顾客掏钱之前说清楚？"},{"title":"下一回到岩壁的人","brief":"买下却没用的人、转身离开的人、重新走这条路的人，各能告诉你哪件事？"}]},{"id":"017-field","label":"实践与复盘","anchor":"#s19","method":"把一个月的顾客排成一百人的队伍。有人改用岩塞，有人走出店门。两笔账要分开算。","steps":[{"when":"今天","action":"在沙盘里保留十人离开，让其余九十人全买岩塞。离两种并列的月贡献还差多少？"},{"when":"第 7 天","action":"回到九十人买岩塞的那一局。让原本要走的五个人也买岩塞，月贡献为什么加了六十元？"},{"when":"第 30 天","action":"回看你当时投的两票。找一件这张月账上没有的事，想想它会不会改变推荐顺序。"}]},{"id":"017-sources","label":"出处与证据","anchor":"#s25","method":"沿着一枚钉子，读三类不同的记录。每一份都能帮你划掉一个过于简单的答案。","items":[{"title":"翻到那句例外","brief":"对照目录的卷首文和《Adam’s Rib》。有了攀登者的亲历，哪些限制才看得分明？"},{"title":"谁有决定权","brief":"把公开信放在进展报告旁。想查谁能作决定、谁收到了钱和公司卖了多少，各该翻到哪里？"}]}]}]
const f3All=[
 {...{"number":1,"slug":"001-walt-disney","date":"2026-12-14","person":"沃尔特·迪士尼","title":"长椅上的父亲","question":"女儿们在转，父亲在等。能不能有个地方，让一家人一起玩？","image":"assets/001-walt-disney/cover.jpg","topic":"家庭体验与经营选择","short":"迪士尼"},sections:ASSETS},
 {...{"number":2,"slug":"002-thomas-edison","date":"2026-12-15","person":"托马斯·爱迪生","title":"灯亮之后，谁来收账？","question":"电表和手写的卡片，连续两个月对不上。第三个月，你会请谁来核账？","image":"assets/002-thomas-edison/cover.jpg","topic":"计量、信任与服务交接","short":"爱迪生"},sections:edisonAssets},
 {...{"number":3,"slug":"003-joseph-kennedy","date":"2026-12-16","person":"约瑟夫·肯尼迪","title":"谁来查主席的账？","question":"五位委员推选第一任主席。你会把最后一票交给最熟悉华尔街的人吗？","image":"assets/003-joseph-kennedy/cover.jpg","topic":"关联交易、独立判断与复核成本","short":"肯尼迪"},sections:kennedyAssets},
 ...f3Daily
].map(x=>({...x,num:String(x.number).padStart(3,'0'),url:'/founders/'+x.slug+'.html',cover:'/founders/'+x.image,prefix:'hhq.founders.v3.'+x.slug+'.public.'}))
const f3Index=f3All.slice().reverse(),f3Latest=f3Index[0],f3Tail=f3All.slice(2)
const f3Card=x=>cardRow(x.url,x.title,x.num+' · '+x.person+' / '+x.topic)
const f3Switch=(x,idx)=>f3Index.map(y=>`<a href="#research/${y.sections[idx].id}" aria-current="${y===x}" aria-label="${y.num} · ${esc(y.person)}">${y.num} · ${esc(y.short)}</a>`).join('')
const f3Doors=()=>f3Index.map(y=>`<a href="${y.url}" aria-label="${y.num} · ${esc(y.person)}" style="display:inline-flex;align-items:center;min-height:44px;color:var(--jade)">${y.num} · ${esc(y.short)}</a>`).join('')
const sectionNames={home:'首页',calendar:'每日一页',books:'著作',essays:'文章',poems:'诗歌',music:'音乐',morning:'创始人晨读',world:'世界晨报',research:'经营研究',courses:'课程',health:'健康服务',vision:'愿景',about:'关于我',contact:'联系',account:'账号',team:'团队',study:'我的书房',private:'私人晨读',design:'首页风格'}
const main=$('#main'),box=$('#box'),audio=$('#audio'),head=$('#mast'),end=$('#end')
const keyPrefix=owner?'hq31ed.owner.':'hq31ed.guest.'
const read=(k,init,raw=false)=>{try{return JSON.parse(localStorage.getItem((raw?'':keyPrefix)+k))??init}catch{return init}}
function save(k,x){try{localStorage.setItem(keyPrefix+k,JSON.stringify(x));return true}catch{toast('浏览器没有保存成功，请先导出记录');return false}}
let toastId
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toastId);toastId=setTimeout(()=>$('#toast').classList.remove('show'),2200)}
const logo=`<a class="logo" href="#home"><img src="/edition-31/art/seal.svg" alt=""><span>何华清</span></a>`
const link=(href,title,ic='arrow-narrow-right',cls='more')=>`<a class="${cls}" href="${esc(href)}"${href.startsWith('https:')?' target="_blank" rel="noopener"':''}>${esc(title)}${icon(ic)}</a>`
const act=(action,txt='',ic='',cls='bare',title='')=>`<button class="${cls}" data-do="${esc(action)}" ${title?`title="${esc(title)}" aria-label="${esc(title)}"`:''}>${ic?icon(ic):''}${txt?`<span>${esc(txt)}</span>`:''}</button>`
const kicker=t=>`<div class="eyebrow">${esc(t)}</div>`
const intro=(k,t,d='')=>`<div class="intro">${kicker(k)}<h1>${esc(t)}</h1>${d?`<p class="lead">${esc(d)}</p>`:''}</div>`
const titleRow=(t,h,l='查看全部')=>`<div class="sectionhead"><h2>${esc(t)}</h2>${h?link(h,l):''}</div>`
const page=(k,t,d,html)=>`<div class="wrap page">${intro(k,t,d)}${html}</div>`
const cardRow=(h,t,tag='',desc='',suffix='chevron-right')=>`<a class="row" href="${esc(h)}"${h.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':''}><div>${tag?`<small>${esc(tag)}</small>`:''}<h3>${esc(t)}</h3>${desc?`<p>${esc(desc)}</p>`:''}</div>${icon(suffix)}</a>`
const nav=(a,k)=>a.map(x=>`<a ${k===x?'aria-current="page"':''} href="${x==='private'?mine():'#'+x}">${sectionNames[x]}</a>`).join('')
function mast(k){
 head.innerHTML=`<div class="wrap mastin">${logo}<nav aria-label="主导航">${nav(['world','morning','books','essays','music'],k)}${act('menu','更多','chevron-down','bare rev')}</nav><div class="tools">${act('find','','search','bare','全站搜索 /')}<button class="bare daynight" data-do="theme" aria-label="${document.documentElement.classList.contains('dark')?'日间阅读':'夜间阅读'}">${icon(document.documentElement.classList.contains('dark')?'sun':'moon',19)}</button><a class="prv" href="${mine()}">私人晨读</a><a class="studybtn" href="#study">${icon('book',19)}我的书房</a>${act('menu','','menu-2','bare mobile','全站目录')}</div></div>`
 end.innerHTML=`<div class="wrap"><div class="footnav"><div>${logo}<p>医生与作者</p></div>${[['books','essays','poems','music'],['morning','world','research','study'],['courses','health','team','vision'],['about','contact','account','design']].map(g=>`<nav>${nav(g,k)}</nav>`).join('')}</div><div class="statusline"><a href="/classic.html#home">经典版</a><a href="/account/">账号与服务</a><span>何华清　·　医生与作者　</span>${act('theme',document.documentElement.classList.contains('dark')?'日间阅读':'夜间阅读','contrast')}${act('up','回顶部','arrow-up')}</div></div>`
}
function popup(title,html,cls=''){
 box.className=cls
 box.innerHTML=`<div class="dialogtop"><h2 id="popup-title">${esc(title)}</h2>${act('close','','x','bare','关闭')}</div><div class="dialogbody">${html}</div>`
 box.setAttribute('aria-labelledby','popup-title')
 if(!box.open)box.showModal()
 box.scrollTop=0
}
function menu(){
 popup('全站目录',`<div class="actions">${link('#world','世界晨报','world','btn')}${link('#morning','创始人晨读','sunrise','btn line')}</div>${[['我的书房','study','private','account'],['阅读与聆听','home','books','essays','poems','music'],['每个清晨','calendar','morning','world','research'],['课程与服务','courses','health','team','vision'],['认识何华清','about','contact','design']].map(([t,...a])=>`<h4>${t}</h4><nav class="menulinks">${nav(a,'')}</nav>`).join('')}<hr>${act('theme',document.documentElement.classList.contains('dark')?'日间阅读':'夜间阅读','contrast')}`,'drawer')
}
function home(version){
 let d=version||read('view31','boat'), date=new Date().toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'long',day:'numeric',weekday:'long'}).replace('星期','　星期')
 let actions=`<div class="actions">${link('#world','世界晨报','world','btn')}${link('#morning','创始人晨读','sunrise','btn line')}</div>`
 let listen=`<button class="hear" data-play="shixu-01"><i>${icon('player-play',16)}</i><span>听一曲《立春》</span></button>`
 let hero=`<div class="land"><div class="wrap"><div class="greet"><div class="timemark">${icon('sunrise',21)}${date}</div><h1>来坐一会儿<span>。</span></h1><p>读一篇文字，听一段音乐。<br>把这一刻，留给自己。</p>${actions}</div>${listen}</div></div>`
 if(d==='journal')hero=`<div class="wrap journal"><div>${kicker('何华清的创始人晨读　／　第 '+f3Latest.num+' 期')}<h1>${esc(f3Latest.title)}</h1><p style="text-wrap:balance">${esc(f3Latest.person)} · ${esc(f3Latest.topic)}</p>${actions}${link('/founders/','读最新一期')}</div><img style="aspect-ratio:4 / 3;height:auto;object-fit:contain" src="${f3Latest.cover}" alt="${esc(f3Latest.person)} · 创始人晨读"></div>`
 if(d==='night')hero=`<div class="nocturne"><div class="wrap"><img src="${albums[0].cover}" alt="《时序》专辑封面"><div>${kicker('声音里的二十四节气')}<h1>时序</h1><p>${albums[0].tracks[0].desc}</p>${listen}${actions}</div></div></div>`
 const cont=read('recent',[])[0]
 return `${d==='boat'?boatHero31():hero}${three31()}<div class="wrap">${current31()}<section class="firstread"><div>${titleRow('创始人晨读','/founders/','读最新一期')}<div class="story"><a href="${f3Latest.url}" class="portrait"><img style="aspect-ratio:4 / 3;height:auto;object-fit:contain" src="${thumb31(f3Latest.cover)}" alt="${esc(f3Latest.person)} · 创始人晨读"></a><div>${kicker('第 '+f3Latest.num+' 期　／　'+f3Latest.person)}<a href="${f3Latest.url}"><h2>${esc(f3Latest.title)}</h2></a><p>${esc(f3Latest.question)}</p><div class="actions">${owner?link(mine(),'读私人版'):''}${link('#morning','进入晨读')}</div></div></div></div><div>${titleRow('世界晨报','/morning/','读最新一期')}<div class="topnews">${kicker(news.date.replaceAll('-',' . ')+'　／　'+news.sections[0].group)}<a href="${W31.href(news,0)}"><h3>${esc(news.title)}</h3></a>${link(W31.href(news,1),news.sections[1].title)}</div></div></section>${dailyPromo31()}
 <section class="block">${calendar31.shelf()}<div class="shelf featured-six">${[yiwen31,villageV5,books[9],books[5],books[2],books[1]].map(cover).join('')}</div></section>
 <section class="block two"><div>${titleRow('写给日常','#essays','文章')}${[0,14,35].map(i=>essayCard(articles[i])).join('')}</div><div>${titleRow('留一段声音','#music','全部专辑')}${albums.map(a=>albumCard(a)).join('')}</div></section>
 <div class="crosslinks">${[['poems','读一首诗'],['courses','走进课堂'],['health','健康服务'],['about','认识何华清']].map(([k,t])=>link('#'+k,t)).join('')}</div></div>`
}
function directions(){
 return page('首页风格','四种相遇','同一间书房，四个开始。选择后会记住这台设备的首页。',`<div class="designs themes31">${[['boat','一叶，一页','/edition-31/art/boat31.jpg','点一下水面，随机遇见著作、文章或诗歌。'],['ink','湖上书房','/edition-31/art/lake.jpg','先坐下，再决定今天读什么。'],['journal','人物特写',f3Latest.cover,'从一个有悬念的问题，走进创始人的选择。'],['night','一曲开场',albums[0].cover,'把封面交给音乐，适合在晚间打开。']].map(([k,t,img,desc])=>`<a href="#home/${k}"><img src="${img}" alt=""><h2>${t}${read('view31','boat')===k?'　✓':''}</h2><p>${desc}</p>${icon('arrow-narrow-right',30)}</a>`).join('')}</div>`)
}


;
/* Reading and library. Keep canonical content links independent of the collection
   that led to them. The latter lives in the current history entry. */
const byId=(xs,id)=>xs?.find(x=>x.id===id)
let context=null,reading=null,restoreTimer,holdScroll=false
const shelf31={page:null,origin:null,pending:null,snapshot:null,last:null,turn:0,selection:null,restore:null}
const news31=b=>Boolean(b&&(window.W31?.is?.(b)||b===news||b.sections&&b.date))
const readingHref=(b,i=0)=>news31(b)?(window.W31?.href?.(b,i)||'#news/'+i):b.chapters?'#read/'+b.id+'/'+(b.chapters[i]?.id||i):'#essay/'+b.id
const book31=id=>byId(books,id),esc31=s=>esc(String(s??''))
// 3.0 used zero-based chapter positions. Resolve an old address in memory,
// leaving the imported backup and original records untouched.
function legacyUnitYh31(id,n){
 if(id==='geming-de-zuzhi-luoji'&&/^\d+$/.test(String(n))&&+n<34)return +n+1
 if(id!=='yizhou-yihui'||!/^\d+$/.test(String(n))||+n>=76)return Number(n||0)
 return +n+(+n<27?2:+n<62?3:4)
}
function originalLink31(href){
 if(typeof href!=='string')return ''
 if(href.startsWith('#news/'))return window.W31?.canonical?.(href)||href
 const match=href.match(/^#read\/([\w-]+)\/(\d+)(\/\d+)?$/)
 if(!match)return href
 const b=book31(match[1])
 const i=legacyUnitYh31(match[1],match[2])
 return b?.chapters?.[i]?.id?readingHref(b,i)+(match[3]||''):href
}
window.sameReading31=(left,right)=>!!left&&!!right&&(left===right||originalLink31(left)===originalLink31(right))
function savedPos31(r){
 const pos=read('at.'+r.href,null)
 if(pos)return pos
 if(r.b===villageV5){const p=villageLast31();if(p?.href===r.href)return p.pos}
 if(isGm31(r.b))return r.i>0?read('at.#read/'+r.b.id+'/'+(r.i-1),null):null
 if(r.b.id==='yizhou-yihui')return r.c.id.startsWith('ch-')?read('at.#read/'+r.b.id+'/'+(Number(r.c.id.slice(3))-1),null):null
 if(r.b.chapters)return read('at.#read/'+r.b.id+'/'+r.i,null)
 if(news31(r.b)){
  for(let j=0;j<r.b.sections.length;j++){
   if(window.W31?.canonical?.('#news/'+j)===r.href)return read('at.#news/'+j,null)
  }
 }
 return null
}
const publicEssay31=b=>b?.kind==='文章'&&Array.isArray(window.HHQESSAYS)&&byId(HHQESSAYS,b.id)===b
const uid31=(s='')=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)}
const anchor31=(c,j)=>'p-'+uid31(c.paragraphs[j]||'')
const edition31=c=>uid31((c.id||c.title)+'\n'+c.paragraphs.join('\n'))
function identity31(r,j){
 const {b,c,version}=r
 return {source:news31(b)?'world':b.chapters?'book':b.kind==='诗歌'?'poem':'essay',issue:news31(b)?b.date:b.id,unit:c.id||uid31(c.title),version,anchor:anchor31(c,j),quote:c.paragraphs[j]||'',paragraph:j}
}
const heading31=n=>n?.part||n?.group||n?.topic||''
function rememberShelf31(){
 const p=shelf31.page
 if(!p)return
 const focus=document.activeElement?.closest('a[href]')
 const x={width:innerWidth,y:Math.round(scrollY),focus:p.focus||focus?.getAttribute('href')||'',part:p.part||'',order:p.order||'natural',query:p.query||'',left:$('.b31-vols')?.scrollLeft||0,top:$('.b31-vols')?.scrollTop||0}
 // A local chapter query may contain private words. Keep it only in this session.
 try{sessionStorage.setItem(keyPrefix+'return31.'+p.key,JSON.stringify(x))}catch{}
}
function return31(key){
 try{return JSON.parse(sessionStorage.getItem(keyPrefix+'return31.'+key))||{}}catch{return {}}
}
function keepOrigin31(){
 try{history.replaceState({...history.state,return31:shelf31.origin||null},'',location.href)}catch{}
}
function onBooksLeave(){
 rememberShelf31()
 shelf31.turn++;shelf31.last=shelf31.page;shelf31.page=null
 shelf31.origin=shelf31.pending?.origin||history.state?.return31||null
 shelf31.snapshot=shelf31.pending?.record||null;shelf31.pending=null
 shelf31.selection=null;shelf31.feedbackDraft=null;shelf31.restore=null
 clearTimeout(b31undoTimer)
}
function onBooksReady(){
 const state=shelf31.page,id=shelf31.turn
 if(location.hash.startsWith('#music/'))pairMusic31(location.hash.split('/')[1])
 if(state||reading)keepOrigin31()
 if(!state)return
 const old=return31(state.key)
 const restore=()=>{
  if(shelf31.turn!==id||shelf31.page!==state)return
  const v=$('.b31-vols')
  if(v){v.scrollLeft=+old.left||0;v.scrollTop=+old.top||0}
  if(old.focus&&old.focus.startsWith('#')){
   const el=$$('a[href]',main).find(x=>x.getAttribute('href')===old.focus)
   el?.focus({preventScroll:true})
   if(Math.abs(innerWidth-(old.width||innerWidth))>=65)el?.scrollIntoView({block:'center'})
  }
  if(+old.y>0&&Math.abs(innerWidth-(old.width||innerWidth))<65)scrollTo(0,+old.y)
 }
 if(old.y||old.left||old.top||old.focus){restore();const initial=scrollY;document.fonts.ready.then(()=>requestAnimationFrame(()=>{if(Math.abs(scrollY-initial)<3)restore()}))}
}
Object.assign(window,{onBooksLeave,onBooksReady})
addEventListener('pagehide',rememberShelf31)
const yiwen31={id:'yiri-yiwen',title:'一日一问',kind:'著作',contents:'五十辑精修本',chapters:{length:983},restricted:false,cover:'/yiri-yiwen/art/cover.jpg',url:'/yiri-yiwen/',pdf:'/yiri-yiwen/book/yiri-yiwen.pdf',epub:'/yiri-yiwen/book/yiri-yiwen.epub'}
function yiwenPlace31(){
 const a=read('yiwen-place2',null,true)
 return Array.isArray(a)&&a.length===2&&a.every(Number.isInteger)&&a[0]>0&&a[0]<=50&&a[1]>0&&a[1]<=25?{title:'第'+a[0]+'辑 · 第'+a[1]+'篇'}:null
}
const villageV5={"id":"yuan-shang-ji-mo-de-cun-zhuang-v5","title":"原上寂寞的村庄","contents":"2012—2016 年日记选　·　六辑与按日补遗","cover":"/assets/covers/edition-20261213/yuan-shang-ji-mo-de-cun-zhuang-320.webp","kind":"著作","chapters":{"length":284},"restricted":false,"url":"/books/yuan-shang-ji-mo-de-cun-zhuang-v5/","desc":"“这本来是自己的日子，为什么非要写得跟文章一样优美，我要的是真实的感觉。”","pdf":"/books/yuan-shang-ji-mo-de-cun-zhuang-v5/downloads/village-v5-20261213.pdf","epub":"/books/yuan-shang-ji-mo-de-cun-zhuang-v5/downloads/village-v5-20261213.epub","jacket":"/assets/covers/edition-20261213/yuan-shang-ji-mo-de-cun-zhuang-640.webp"}
// The public diary has its own dated contents. The normal book renderer owns
// navigation, settings, favourites and annotations. Fetch only the part being read.
const villageRoot31='/books/yuan-shang-ji-mo-de-cun-zhuang-v5/'
const villageTOC31='village5-toc-402393c1ea5e'
async function villageReady31(){
 if(Array.isArray(villageV5.chapters))return
 const data=await leaf31(villageTOC31)
 if(Array.isArray(villageV5.chapters))return
 const chapters=data.rows.map(([id,title,date,part,cut,note,basis,daily,group],i)=>({
  id,title,date,part:data.parts[part],cut,titlenote:note,basis:basis||'笔记创建日',daily,leaf:data.chunks[group],
  label:[date,date.replaceAll('-','.'),date.replaceAll('-','/'),date.replaceAll('-',''),villageDate31(date)].join(' '),
  sample31:i===0?data.sample:'',
  url:villageRoot31+'reader.html#read/'+id+'/date'
 }))
 if(chapters.length!==284||chapters[0]?.id!=='D0097'||new Set(chapters.map(c=>c.id)).size!==284)throw Error('日记目录没有载入完整')
 villageV5.chapters=chapters
 villageV5.draw=data.draw
}
function villageDate31(day){
 const [y,m,d]=day.split('-').map(Number)
 return y+'年'+m+'月'+d+'日'
}
function villageLast31(){
 const p=read('hhq.diary.rc3.v5',null,true)?.pos
 if(!p||!Array.isArray(villageV5.chapters)||!Number.isInteger(p.k)||p.k<0)return null
 const i=villageV5.chapters.findIndex(c=>c.id===p.id)
 if(i<0)return null
 return {title:villageV5.chapters[i].title,href:readingHref(villageV5,i),pos:{p:p.k,dy:Number.isFinite(p.ratio)?p.ratio:0,top:!p.k&&p.y<7}}
}
function villageNav31(){
 const marked=read('hhq.diary.rc3.v5',{},true)?.marks
 const count=Array.isArray(marked)?villageV5.chapters.filter(c=>marked.includes(c.id)).length:0
 return '<details class="v5-more"><summary>按日读与连读</summary><div class="actions">'+
 [['calendar','按日期读'],['paths','连着读'],['night','隔了一夜'],['find',count?'原有书签 · '+count:'查找与书签'],['about','编选说明']].map(([key,name])=>link(villageRoot31+'reader.html#'+key,name)).join('')+'</div></details>'
}
function villageByline31(c){
 const day=villageDate31(c.date)
 return '<time datetime="'+esc(c.date)+'">'+day+'</time>　'+esc(c.basis)+(c.cut?'　·　节选':'')+(c.titlenote?'　·　'+esc(c.titlenote):'')
}
function villagePara31(c,s,j){
 const post=c.tailAt>0 && j===c.tailAt?'<div class="v5-post">同篇诗后</div>':''
 return post+'<p'+(s==='〔中略〕'?' class="v5-cut"':'')+'>'+bindingText(s)+'</p>'
}
function villageRandom31(){
 const b=villageV5,prev=read('last.'+b.id,null)
 const ids=b.draw.filter(id=>!prev?.href?.endsWith('/'+id))
 if(!ids.length)return
 const id=ids[Math.floor(Math.random()*ids.length)]
 shelf31.pending={origin:shelf31.origin}
 location.hash='#read/'+b.id+'/'+id
}

function cover(b){
 if(!b)return ''
 const resume=b===yiwen31?yiwenPlace31():read('last.'+b.id,null)
 return `<a class="cover" href="${b===yiwen31?b.url:b===villageV5?'#book/'+b.id:b.id==='chuan-yue-shi-kong-de-ai'?'/books/chuan-yue-shi-kong-de-ai/':b.id==='lun-hui-zhi-yan-1'?'/books/lun-hui-zhi-yan-1/':'#book/'+esc(b.id)}" aria-label="查看《${esc(b.title)}》目录${b.restricted?'，需登录授权':''}"><span><img width="1024" height="1536" loading="lazy" src="${esc(thumb31(b.cover))}"${b===villageV5?' fetchpriority="high"':b.cover?.startsWith('/assets/covers/edition-20261213/')?' srcset="'+esc(thumb31(b.cover))+' 1x, '+esc(b.cover)+' 2x"':''} alt="《${esc(b.title)}》封面"></span><h3>${esc(b.title)}</h3><p>${b.restricted?'需登录授权':resume?'上次读到 · '+esc(resume.title):esc(b.contents||b.chapters.length+' 节')}</p></a>`
}
const essayCard=e=>cardRow('#essay/'+e.id,e.title,e.part||e.topic,e.desc||e.lead31||e.paragraphs?.[0]||'')
const filterNav=(k,list,sel='')=>`<nav class="filters" aria-label="筛选作品">${['',...new Set(list)].map(s=>`<a href="#${k}/${esc(s)}" ${sel===s?'aria-current="true"':''}>${esc(s||'全部')}</a>`).join('')}</nav>`
const b31kind=e=>e.kind==='诗歌'?e.part:e.topic
function order31(list,key){
 const a=[...list]
 if(key==='az')a.sort((x,y)=>x.title.localeCompare(y.title,'zh-Hans-CN'))
 if(key==='short')a.sort((x,y)=>length31(x)-length31(y))
 if(key==='back')a.reverse()
 return a
}
function length31(x){return x.chapters?x.chapters.length||Infinity:x.charCount||x.paragraphs?.join('').length||0}
function essaySet31(k,sel,order){return order31((k==='poems'?poems:articles).filter(e=>!sel||b31kind(e)===sel),order)}
function orderBox31(order,book=false){
 return '<label class="b31-order">排序 <select aria-label="作品排序" data-b31-order>'+[['natural',book?'书架原序':'原序'],['az','标题音序'],['short',book?'篇目少到多':'短篇优先'],['back','倒序']].map(([k,t])=>'<option value="'+k+'"'+(order===k?' selected':'')+'>'+t+'</option>').join('')+'</select></label>'
}
function selectRandom31(seq,omit,label){
 const choices=seq.filter(x=>x.id!==omit)
 if(!choices.length)return ''
 const c=choices[Math.floor(Math.random()*choices.length)]
 return link(readingHref(c),label,'arrow-narrow-right','btn line')
}
function collection(k,sel=''){
 let id;try{id=decodeURIComponent(location.hash.slice(1).split('/')[1]||'')}catch{id=''}
 const bookshelf=k==='books',poem=k==='poems',all=bookshelf?books:poem?poems:articles
 const groups=bookshelf?['可直接阅读','诗集','读过']:[...new Set(all.map(b31kind))]
 const last=read('list31.'+k,{})||{}
 if(!sel)sel=id||(!location.hash.includes('/')?last.sel:'')||''
 if(!groups.includes(sel))sel=''
 const order=['az','back','short'].includes(last.order)?last.order:'natural'
 const key=k+'/'+sel+'/'+order
 shelf31.page={k,key,sel,order};shelf31.origin=null
 if(last.sel!==sel||last.order!==order)save('list31.'+k,{sel,order})
 const rows=bookshelf?order31([yiwen31,villageV5,books[9],books[5],books[2],books[1],books[8],books[4],books[6],books[0],books[7],books[3]].filter(Boolean).filter(b=>!sel||(sel==='诗集'?b.kind==='诗集':sel==='可直接阅读'?!b.restricted:sel==='需授权'?b.restricted:Boolean(b===yiwen31?yiwenPlace31():read('last.'+b.id,null)))),order):essaySet31(k,sel,order)
 shelf31.page.ids=rows.map(x=>x.id)
 const panel=`<div class="b31-controls">${filterNav(k,groups,sel)}${orderBox31(order,bookshelf)}</div>
 <div class="b31-results"><small role="status">${esc(sel||'全部')}　·　${rows.length} ${bookshelf?'本':poem?'首':'篇'}</small>${bookshelf?link('#calendar','每日一页','calendar'):''}${poem?selectRandom31(rows,'',sel?'在本卷抽一首':'随机读一首'):''}</div>`
 const body=rows.length?`<div class="${bookshelf?'shelf':'columns'}">${rows.map(bookshelf?cover:essayCard).join('')}</div>`:`<div class="b31-empty"><p>这里等你翻开第一本书。</p>${link('#books/','浏览全部著作')}</div>`
 return page(bookshelf?'何华清的作品':poem?'六卷　／　八十二首':'四十篇文章与导读',bookshelf?'著作':poem?'诗歌':'文章','',panel+body)
}
function favorite(item){
 return act('fav',read('fav',[]).some(x=>window.sameReading31(x.href,item.href))?'已收藏':'收藏','bookmark','bare fav')
}

const isGm31=b=>b?.id==='geming-de-zuzhi-luoji'
function gmStyle31(){
 if(document.getElementById('gm-reading-styles'))return
 const st=document.createElement('style')
 st.id='gm-reading-styles'
 const gmArt=document.createElement('link')
 gmArt.rel='stylesheet'
 gmArt.href='/books/geming-de-zuzhi-luoji/woodcuts.css'
 document.head.appendChild(gmArt)
 st.textContent="#main .gm-book .booklead h1{font-weight:560;letter-spacing:.035em;line-height:1.42;margin:0}#main .gm-subtitle{font:510 clamp(20px,1.95vw,27px)/1.6 var(--edition-song);letter-spacing:.045em;color:var(--ink);margin:.32em 0 .48em}#main .gm-author{font:470 17px/1.8 var(--edition-song);letter-spacing:.1em;color:var(--muted);margin:0 0 1.4em}#main .gm-book .booklead .lead{max-width:33em;margin:0;text-wrap:pretty;font-size:clamp(16px,1.35vw,19px);line-height:1.95}#main .gm-book .booklead .b31-edition{margin-top:1.1em;letter-spacing:.06em;color:var(--muted)}#main .gm-article .par:has(.gm-section){margin-top:2.1em;margin-bottom:.82em}#main .gm-article .prose p.gm-section{font:575 1.17em/1.6 var(--edition-song);letter-spacing:.055em;color:var(--ink);padding:0;word-break:normal}#main .gm-article h1{text-wrap:balance}#main .gm-article .gm-cite{display:inline-block;vertical-align:.48em;font:500 .67em/1.1 var(--sans);letter-spacing:-.02em;padding:.44em .04em;margin:-.44em 0;color:var(--red);white-space:nowrap;min-height:0}#main .gm-article .gm-cite:is(:focus-visible,:hover),.gm-return:is(:focus-visible,:hover){text-decoration:underline;text-underline-offset:.24em}#main .gm-notes{margin-block:3.25em 1.15em;padding:.8rem 0;border-block:1px solid var(--rule);font:450 clamp(16px,calc(var(--body) * .84),23px)/1.87 var(--song)}#main .gm-notes summary{font:16px/2 var(--sans);letter-spacing:.05em;color:var(--muted);cursor:pointer;padding:.3em 0}#main .gm-notes ol{list-style:none;padding:0;margin:.9em 0}#main .gm-notes li{position:relative;padding-inline-start:3.1em;margin:.8em 0 1.2em;line-break:strict;word-break:normal;overflow-wrap:anywhere;text-wrap:pretty}#main .gm-return{position:absolute;top:0;left:0;padding:0;font:inherit;color:var(--red);letter-spacing:0}#main .gm-notes .more{white-space:nowrap;font:14px/1.8 var(--sans);color:var(--jade)}#box.gm-dialog .gm-reference{font:450 clamp(17px,var(--body),23px)/1.9 var(--song);line-break:strict;text-wrap:pretty;overflow-wrap:anywhere;margin:0}#box.gm-dialog .actions{justify-content:space-between}#box.gm-dialog .gm-resume{font:16px/1.6 var(--sans);color:var(--muted)}@media(max-width:640px){#main .gm-book .booklead{padding-top:6px}#main .gm-book .b31-jacket{width:40%;margin-bottom:24px}#main .gm-book .booklead h1{font-size:clamp(25px,7.9vw,32px)}#main .gm-book .gm-author{font-size:16px;margin-bottom:1.1em}#main .gm-book .gm-subtitle{font-size:clamp(17px,5.18vw,22px)}}@media print{#main .gm-article .gm-notes>ol{display:block!important}}"
 st.textContent+="#main .gm-book .booklead{display:grid;grid-template-columns:30% minmax(0,1fr);gap:0 9%;max-width:948px;align-items:start;padding-block:clamp(32px,4vw,62px) clamp(48px,6vw,78px)}#main .gm-book .booklead .b31-jacket{width:100%;margin:0;max-width:none}#main .gm-book .booklead .b31-jacket img{width:100%;margin:0;display:block;box-shadow:1px 2px 4px #15291d12,8px 17px 30px #172f271f;outline:1px solid #77684a14;border-radius:0 2px 2px 0}#main .gm-book .booklead h1{font-size:clamp(34px,4.3vw,55px);line-height:1.25}#main .gm-book .gm-subtitle{margin:.65em 0 .44em;line-height:1.55}#main .gm-book .gm-author{margin:0}#main .gm-book .booklead .lead{font-family:var(--edition-song);color:var(--ink);max-width:34em;letter-spacing:.015em;margin-top:1.55em}#main .gm-book .lead .gm-question{display:block;margin-bottom:.47em;text-wrap:balance}#main .gm-book .gm-secondary{display:flex;align-items:baseline;gap:12px 20px;justify-content:space-between;flex-wrap:wrap;margin-top:1.6rem;border-top:1px solid var(--rule);padding-top:.9rem}#main .gm-book .gm-secondary .actions{margin:0;font-size:14px}#main .gm-book .gm-secondary .b31-sample{margin:0;border:none;padding:0}#main .gm-book .gm-secondary .b31-sample summary{font-size:15px;gap:.7rem;line-height:1.6;min-height:40px}#main .gm-book .gm-secondary .b31-sample[open]{width:100%}#main .gm-book .gm-secondary .b31-sample p{white-space:pre-line;font:400 17px/2.1 var(--edition-song);text-wrap:pretty}#main .gm-book .toc{width:min(100%,930px);margin:auto;position:relative}#main .gm-book .toc .sectionhead{display:flex;align-items:center;justify-content:flex-start;column-gap:1.35rem;border-top:1px solid var(--jade);margin:0;padding:1.35rem 0 .85rem;position:relative}#main .gm-book .toc .sectionhead h2{letter-spacing:.13em;font-family:var(--edition-song);font-size:clamp(24px,2.3vw,31px)}#main .gm-book .toc .gm-ed{font:14px/1.75 var(--sans);color:var(--muted);letter-spacing:.055em}.gm-view .chapterlist a span{font:500 clamp(17px,1.6vw,20px)/1.65 var(--edition-song);letter-spacing:.02em;color:var(--ink);text-wrap:pretty}.gm-view .chapterlist a:hover span,.gm-view .chapterlist a[aria-current=true] span{color:var(--red)}.gm-view .chapterlist a small{font:400 14px/1.55 var(--sans);color:var(--muted);width:5.1em}.gm-view .chapterlist h4{font:600 clamp(21px,2vw,26px)/1.56 var(--edition-song);padding:2.1em 0 .5em;color:var(--ink)}.gm-view .chapterlist h4 span{font:500 14px/1.6 var(--sans);letter-spacing:.12em;color:var(--red);margin-right:1.35rem;vertical-align:.15em}.gm-view .chapterlist a{gap:1rem;align-items:baseline;padding:14px 0;border-color:color-mix(in srgb,var(--rule) 70%,transparent)}.gm-view .chapterlist a svg{opacity:.52;align-self:center}.gm-view .gm-filters summary{font:14px/1.8 var(--sans);padding:.5rem 0 .6rem;min-height:44px;color:var(--jade);cursor:pointer}#main .gm-article .par .annotate{opacity:.35;transition:opacity .15s}@media (hover:hover){#main .gm-article .par .annotate{opacity:0}}#main .gm-article .par:is(.marked,:hover,:focus-within) .annotate{opacity:1}#main .gm-article .par p{line-break:strict;text-wrap:pretty}#main .gm-article .par .gm-cite{border:0;box-shadow:none;text-decoration:none;vertical-align:.48em;letter-spacing:-.08em;line-height:1.15;font-size:.63em;margin-left:-.32em}#main .gm-article .par .gm-cite:is(:hover,:focus-visible){text-decoration:underline;text-underline-offset:.22em}#main .gm-article .par .gm-section{letter-spacing:.07em;line-height:1.65}#main .gm-end .prose .par:last-child{margin-top:1.75em;margin-bottom:clamp(6rem,13vh,11rem)}#main .gm-end .prose .par:nth-last-child(3){margin-top:2em}@media(max-width:780px){ #main .gm-book .booklead{width:100%;grid-template-columns:29% minmax(0,1fr);gap:0 6%;align-items:center;padding-block:18px 38px} #main .gm-book .booklead>div{display:contents} #main .gm-book .booklead>div>:not(.gm-name){grid-column:1/-1} #main .gm-book .booklead h1{font-size:clamp(21px,6vw,36px);letter-spacing:.03em} #main .gm-book .booklead .gm-subtitle{font-size:clamp(15px,4.13vw,24px);letter-spacing:.025em;margin:.78em 0 .36em} #main .gm-book .gm-author{font-size:clamp(14px,3.78vw,17px)} #main .gm-book .booklead .lead{font-size:clamp(17px,3.75vw,19px);margin-top:1.75em;line-height:1.93;max-width:none} #main .gm-book .lead .gm-question{text-wrap:pretty;margin-bottom:.42em} #main .gm-book .gm-secondary{gap:.3rem .55rem;margin-top:1.35rem;padding-top:.7rem} #main .gm-book .gm-secondary .b31-sample summary{font-size:14px;gap:5px} #main .gm-book .gm-secondary .actions a{font-size:14px} #main .gm-book .toc .sectionhead{column-gap:1rem;padding:1.1em 0 .2rem} #main .gm-book .toc .gm-ed{font-size:13px;letter-spacing:.025em} .gm-view .chapterlist a{gap:10px;padding-block:13px} .gm-view .chapterlist a small{font-size:13px;width:4.9em} .gm-view .chapterlist h4{padding-top:1.55em} .gm-view .chapterlist h4 span{font-size:13px;margin-right:1rem} #main .gm-article .prose .par:not(:has(.gm-section),:last-child){margin-bottom:1em}}@media(max-width:370px){#main .gm-book .booklead{grid-template-columns:25% minmax(0,1fr);column-gap:5%}#main .gm-book .gm-secondary .b31-sample summary,#main .gm-book .gm-secondary .actions a{font-size:13px}.gm-view .chapterlist a small{font-size:12px;width:4.6em}.gm-view .chapterlist a span{font-size:16px}}#main .gm-book .toc{border-top:0;padding-top:0;max-width:948px}#main .gm-book .toc .sectionhead h2,#main .gm-book .toc .gm-ed{flex:none;white-space:nowrap}#main .gm-book .toc .gm-ed{min-width:max-content}#main .gm-book .booklead .gm-secondary summary::after{margin-left:.5em}#main .gm-book .toc .sectionhead .gm-woodcut{min-width:0}@media(max-width:500px){ #main .gm-book .toc .sectionhead{display:grid;grid-template-columns:auto minmax(0,1fr);row-gap:.25rem;column-gap:.5rem;padding:1.15rem 0 .6rem} #main .gm-book .toc .sectionhead .gm-woodcut{grid-area:1/2/3/3;width:min(100%,39vw)!important} #main .gm-book .toc .sectionhead h2,#main .gm-book .toc .gm-ed{grid-column:1;line-height:1.5} #main .gm-book .toc .gm-ed{font-size:13px} #main .gm-book .gm-question{text-wrap:balance!important}}@media(max-width:348px){#main .gm-book .toc .gm-ed{font-size:12px;letter-spacing:0}}.gm-woodcut{display:block!important;flex:none;margin-left:auto;height:auto!important;width:clamp(140px,15vw,183px)!important;color:var(--red);fill:currentColor;stroke:none!important;pointer-events:none}@media(max-width:650px){.gm-woodcut{width:clamp(103px,32vw,150px)!important}}@media(max-width:360px){.gm-woodcut{width:96px!important}}"
 document.head.appendChild(st)
}
function gmIntro31(b){
 gmStyle31()
 return '<p class="gm-subtitle">'+esc(b.subtitle)+'</p><p class="gm-author">何华清　著</p>'
}
function gmTitle31(c){
 const pos={3:4,4:6,5:5,6:6,8:3,9:5,12:6,13:7,14:4,15:5,16:6,17:4,20:5,21:6,22:5,23:4,24:3,25:6,26:5,27:5,29:6,30:4,31:5,33:6,34:4}[Number(c.id.slice(-2))]
 return pos?[c.title.slice(0,pos),c.title.slice(pos)].map(s=>'<span style="display:inline-block;max-width:100%">'+esc(s)+'</span>').join(''):esc(c.title)
}
function gmParagraph31(c,s,j){
 if(c.gmHeadings.includes(j))return '<p class="gm-section" role="heading" aria-level="2">'+bindingText(s)+'</p>'
 let start=0,row=''
 for(const m of s.matchAll(/([^\s。？”]?[。？”]{1,2})(〔(\d+)〕)/gu)){
  const [whole,end,mark,n]=m
  row+=bindingText(s.slice(start,m.index))+'<span class="kinsoku">'+esc(end)+'<button type="button" class="gm-cite" aria-haspopup="dialog" aria-label="查看注释 '+n+'" data-gm-note="'+n+'">'+mark+'</button></span>'
  start=m.index+whole.length
 }
 return '<p>'+row+bindingText(s.slice(start))+'</p>'
}
function gmNotes31(c){
 gmStyle31()
 if(!c.gmNotes?.length)return ''
 return '<details class="gm-notes"><summary>本章注释　'+c.gmNotes.length+' 则</summary><ol>'+c.gmNotes.map(([n,txt,url])=>'<li><button type="button" class="gm-return" data-gm-return="'+n+'" aria-label="回到正文注号 '+n+'">〔'+n+'〕</button>'+esc(txt)+' '+link(url,'查阅出处','arrow-up-right')+'</li>').join('')+'</ol></details>'
}
function gmShow31(t,r){
 const note=t.closest('[data-gm-note]'),back=t.closest('[data-gm-return]')
 if(note){
  const found=r.c.gmNotes.find(x=>x[0]===Number(note.dataset.gmNote))
  if(!found)return
  const [n,txt,url]=found
  popup(r.c.gmUnit+'　·　注 '+n,'<p class="gm-reference">'+esc(txt)+'</p><div class="actions">'+link(url,'查阅出处','arrow-up-right')+'<button type="button" class="bare gm-resume" data-do="close">返回正文</button></div>','gm-dialog')
 }else if(back){
  const q=$('[data-gm-note="'+Number(back.dataset.gmReturn)+'"]',main)
  q?.focus({preventScroll:true})
  q?.scrollIntoView({block:'center'})
 }
}


function listCh(b,q='',here=-1,part=''){
 let prev='',s='';const rows=b.chapters||b.sections||[]
 rows.forEach((c,i)=>{
  const group=heading31(c)
  if(part&&group!==part||q&&!(c.title+' '+group+' '+(c.label||'')).toLowerCase().includes(q.toLowerCase()))return
  if(group!==prev){s+='<h4>'+(isGm31(b)?'<span>'+esc(group.split('　')[0])+'</span>'+esc(group.split('　').slice(1).join('　')):esc(group))+'</h4>';prev=group}
  s+=`<a href="${esc(readingHref(b,i))}" ${here===i?'aria-current="true"':''}><small>${isGm31(b)?esc(c.gmUnit):pad(i+1)}</small><span>${esc(c.title)}</span>${b===villageV5?'<time class="v5-date" datetime="'+esc(c.date)+'">'+esc(c.date.replaceAll('-','.'))+'</time>':''}${icon('chevron-right',17)}</a>`
 })
 return s||'<p class="b31-empty">没找到匹配的篇目。可以换一个词，或清除筛选。</p>'
}
function toc31(b,here=-1,part='',q=''){
 const parts=[...new Set((b.chapters||b.sections||[]).map(heading31).filter(Boolean))]
 const filters=parts.length>1?`<div class="b31-vols" aria-label="分卷目录">${['',...parts].map((p,i)=>`<button type="button" data-b31-part="${esc(p)}" aria-pressed="${p===part}">${b===villageV5&&p?esc(p.split('　')[0])+'<span class="v5-part-name">'+esc(p.slice(p.indexOf('　')))+'</span>':esc(p||'全部')}</button>`).join('')}</div>`:''
 return `<div class="b31-toc${b===villageV5?' v5-toc':isGm31(b)?' gm-view':''}" data-book-id="${esc(b.id||'')}">${isGm31(b)&&here<0?'<details class="gm-filters"'+(part||q?' open':'')+'><summary>查找章节 · 按编筛选</summary>':''}<label class="b31-query"><input type="search" autocomplete="off" aria-label="查找章节" placeholder="${b===villageV5?'查找篇名或日期':'在目录里查找'}" value="${esc(q)}" data-b31-search><button data-b31-reset type="button">重置</button></label>${filters}${isGm31(b)&&here<0?'</details>':''}<div class="chapterlist">${listCh(b,q,here,part)}</div></div>`
}
function updateToc31(el,reset=false){
 const pane=el.closest('.b31-toc'),isBox=box.contains(el),b=isBox?reading?.b:book31(pane.dataset.bookId)
 if(!b)return
 const input=$('input',pane)
 if(reset)input.value=''
 const q=input.value.trim(),part=reset?'':(el.dataset.b31Part??$('[data-b31-part][aria-pressed=true]',pane)?.dataset.b31Part??'')
 for(const t of $$('[data-b31-part]',pane))t.setAttribute('aria-pressed',String(t.dataset.b31Part===part))
 $('.chapterlist',pane).innerHTML=listCh(b,q,isBox?reading?.i:-1,part)
 if(!isBox&&shelf31.page)Object.assign(shelf31.page,{part,query:q})
 if(reset)input.focus({preventScroll:true})
}
function detail(b){
 if(!b)return missing()
 const key='book/'+b.id,old=return31(key),part=typeof old.part==='string'&&b.chapters.some(x=>x.part===old.part)?old.part:'',q=typeof old.query==='string'?old.query:''
 const last=read('last.'+b.id,null)||(b===villageV5?villageLast31():null),back=shelf31.origin?.shelf
 const allowed=last&&typeof last.href==='string'&&last.href.startsWith('#read/'+b.id+'/')
 shelf31.page={k:'book',id:b.id,key,part,query:q}
 context={title:b.title,href:'#book/'+b.id,desc:b.kind,unit:b.id,source:'book',issue:b.id,version:uid31(b.title+b.contents)}
 const dream=b.id==='meng-zhong-deng'
 const first=b.chapters.findIndex(c=>c.id!=='cover')
 const go=allowed?last.href:readingHref(b,Math.max(0,first))
 const excerpt=b.chapters[Math.max(0,first)]
 const sample=excerpt?`<details class="b31-sample"><summary>试读 · ${esc(excerpt.title)}</summary><p>${esc(excerpt.sample31||'')}</p>${link(readingHref(b,first),'进入正文')}</details>`:''
 const hero=b.restricted?link(b.url,'去账号验证','external-link','btn'):link(go,allowed?'接着读':'开始阅读','arrow-narrow-right','btn')
 const count=b.chapters.length
 return `<section class="wrap page b31-book${b===villageV5?" v5-book":""}${isGm31(b)?" gm-book":""}"><div class="b31-path">${link(back||'#books','回到书架','chevron-left')}${shelf31.origin?.search?searchBack31():''}</div>
 <div class="booklead"><button class="b31-jacket" aria-label="${b.restricted?'放大查看封面':'查看本书目录'}" data-b31-jacket><img width="1024" height="1536" src="${esc(b===villageV5?b.jacket:b.cover)}" alt="《${esc(b.title)}》封面"></button><div>${isGm31(b)?'<div class="gm-name">':kicker('何华清　／　'+b.kind)}<h1>${esc(b.title)}</h1>${isGm31(b)?gmIntro31(b)+'</div>':''}<p class="lead">${b===villageV5?esc(b.desc).split('，').map((v,i,a)=>'<span>'+v+(i<a.length-1?'，':'')+'</span>').join(''):isGm31(b)?'<span class="gm-question">'+esc(b.desc.split('？')[0])+'？</span>'+esc(b.desc.split('？').slice(1).join('？').replace(/全书五编三十四章。$/,'')):esc(b.desc||'请先验证账号的阅读权限。')}</p>
 ${b.contents&&!isGm31(b)?'<p class="b31-edition">'+esc(b.contents)+'</p>':''}
 <div class="actions">${hero}${b===villageV5?'<button type="button" class="btn line" data-v5-draw>随手翻一天</button>':''}${dream?'<button class="btn line b31-lamp" data-b31-light><i aria-hidden="true"></i>点灯，读一梦</button>':''}${favorite(context)}</div>
 ${allowed?'<p>上次读到　'+esc(last.title)+'</p>':''}${isGm31(b)?'<div class="gm-secondary">':''}${sample}
 <div class="actions">${['pdf','epub'].map(k=>!b.restricted&&b[k]?link(b[k],'下载 '+k.toUpperCase(),'download'):'').join('')}${b.restricted?'':link(b===villageV5?b.url+'?view=diary':isGm31(b)?b.url+'?offline=1':b.url,'独立书页','external-link')}</div>${isGm31(b)?'</div>':''}${b===villageV5?villageNav31():''}</div></div>
 ${b.restricted?'':`<div class="toc" tabindex="-1">${isGm31(b)?'<div class="sectionhead"><h2>目录</h2><span class="gm-ed">第二版　·　五编三十四章</span><svg class="gm-woodcut" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 112" fill="currentColor" aria-hidden="true"><g opacity=".56"><path d="M7 42l21-8 11 1 26-12 10 3 14-4 20 10 19-8 8 1 29-12 10 3 13-3 26 13-26-11-15 3-8-3-28 12-7-1-20 8-22-10-14 4-10-3-24 12-11-1z"/><path d="M131 47l32-16 17 1 51-21 8 1 13-7 32 16-31-13-12 7-11-1-51 20-15-1zM202 31l22-10 10-1-10 3zM246 19l8-7 12 5-12-2zM283 27l22-9 11 5-11-3z"/></g><path d="M102 46l27-9 10 2 31-15-29 17-11-2zM151 50l48-15 19-3 35-8 23 2 31-12 14 5 14-1-14 3-14-4-29 12-21-2-37 8-19 2z"/><path d="M12 59l32-8 14 1-16 2zM64 58l-3-22-3 12 2-1-6 7 8-1zM49 53l2-19 3 11-2-1 4 7zM42 50l2-10 4 12zM113 56l5-23 3 13-2-1 5 9zM124 52l2-14 4 12z"/><path fill-rule="evenodd" d="M65 39l8-7 18 1 5 6h-3v5l-2 1v-6l-4-4-4 6-14-1v8l-2-1v-7zM74 42h3v3h-3zM79 42h2v3h-2zM56 49l6-6 15 2 6 6-4-1v8H61v-8zm7 1v7h14v-7l-4-4-3 5zM65 52h2v3h-2zM72 52h3v6h-3zM79 47l8-6 20 1 7 6-4-1v10H83v-9zm6 1v8h22v-9l-4-4-5 6zM88 50h3v3h-3zM93 50h2v3h-2zM101 50h3v7h-3z"/><path d="M25 64q41-8 94-9 30-1 43-6-12 7-37 8-56 0-100 7zM6 70q64-10 95-10-31 2-49 6zM125 62c29-8 57-4 87-12s51-14 88-15c-28 3-48 8-74 16s-72 5-101 11zM242 53c36-7 52-23 114-24-53 4-62 18-114 24zM257 57q40-13 76-17-49 11-76 17z"/><path d="M16 103C56 77 88 78 115 69Q129 64 82 67C127 60 156 65 112 74 74 79 43 89 16 103zM36 83q27-11 66-14-40 7-66 14zM17 81q27-7 71-8-48 5-71 8z"/><path d="M85 109c63-26 121-23 175-40 26-9 44-14 78-15-25 3-44 5-68 15-64 24-104 14-185 40zM145 103q42-12 78-12-49 7-78 12zM210 96c44-8 78-27 101-29-36 11-54 24-101 29zM259 90l56-19-32 13z"/><g id="geming-porter"><path d="M104 77l4-2 5 3-2-.1-1 3-4-.4-.2-2zM104 81l7 .4 4 7-4-2 1 5-2 .3 4 6-2 1-5-7-3 8-3-.3 4-10-1-4-5 3z"/><path d="M95 85q11-7 25-4l-12 .5zM90 93l8-.8-.8 4-5 .6zM116 90l8-.5-1 4-6 .5z"/><path d="M91 93l4-8 3 8m18-3 4-9 3 9" fill="none" stroke="currentColor" stroke-width="1"/></g><use href="#geming-porter" transform="translate(68 7) scale(.79)"/><use href="#geming-porter" transform="translate(125 18) scale(.6)"/><use href="#geming-porter" transform="translate(172 28) scale(.45)"/><path d="M87 103l42-8-19 5zM131 90l37-8-20 6zM172 80l25-4-11 3z"/></svg></div>':titleRow(b===villageV5?'目录 · '+count+' 篇':b.id==='yizhou-yihui'?'目录 · 76 篇与四篇序文':'目录 · '+count+' 节')}${toc31(b,-1,part,q)}</div>`}</section>`
}
function openContents(){
 if(!reading)return
 const {b,i,seq,origin}=reading
 if(b.chapters||b.sections){
  const scope=origin?.toc?.book===b.id&&b.chapters?origin.toc:null
  popup('篇目',toc31(b,i,scope?.part||'',scope?.filtered?return31('book/'+b.id).query||'':''),'drawer')
  if(scope?.ids){
   const selected=new Set(seq.map(c=>readingHref(b,b.chapters.indexOf(c))))
   for(const a of $$('.chapterlist a',box))if(!selected.has(a.getAttribute('href')))a.remove()
   for(const h of $$('.chapterlist h4',box))if(!h.nextElementSibling?.matches('a'))h.remove()
  }
 }
 else popup((origin?.sel||b.kind)+' · '+seq.length+(b.kind==='诗歌'?' 首':' 篇'),`<div class="chapterlist">${seq.map(x=>`<a href="${esc(readingHref(x))}" ${b.id===x.id?'aria-current="true"':''}>${esc(x.title)}</a>`).join('')}</div>`,'drawer')
 $('.chapterlist [aria-current]',box)?.scrollIntoView({block:'center'})
}
function searchBack31(){return '<button class="bare b31-search-return" type="button" data-b31-return>回到搜索结果</button>'}
function getPos(){
 const ps=$$('.par',main),threshold=head.offsetHeight+($('.readtools',main)?.offsetHeight||0)+13
 const p=ps.find(x=>x.getBoundingClientRect().bottom>threshold)||ps.at(-1)
 if(!p||scrollY<20)return {p:0,dy:0,top:true}
 const r=p.getBoundingClientRect()
 return {p:Number(p.dataset.n),dy:(threshold-r.top)/Math.max(1,r.height),top:false}
}
function remember(){
 if(!reading||holdScroll||!$('.reading',main)||reading.uncertain)return
 const {b,href,c,origin}=reading,pos=getPos(),meta=identity31(reading,pos.p)
 Object.assign(pos,meta)
 const rec={...meta,title:c.title,desc:news31(b)?'世界晨报 · '+b.date:b.chapters?b.title:b.kind,href,pos,origin,time:Date.now(),percent:reading.percent||0}
 if(!save('at.'+href,pos))return
 if(news31(b)){save('last.news.'+b.date,rec);save('last.news',rec)}
 else if(b.chapters)save('last.'+b.id,rec)
 save('recent',[rec,...read('recent',[]).filter(x=>!window.sameReading31(x.href,href))].slice(0,50))
}
function restore(pos){
 if(!reading)return
 if(!pos||pos.top)return scrollTo(0,0)
 const p=$('.par[data-n="'+Number(pos.p)+'"]',main)
 if(p){const r=p.getBoundingClientRect();scrollBy(0,r.top+(Number(pos.dy)||0)*r.height-head.offsetHeight-$('.readtools',main).offsetHeight-13)}
}
function match31(c,record){
 if(!record)return null
 const ps=c.paragraphs,idx=Number(record.paragraph??record.p)
 if(record.version===edition31(c)&&ps[idx]!==undefined&&(!record.anchor||anchor31(c,idx)===record.anchor))return idx
 const ref=record.quote||record.text
 if(!ref&&!record.anchor)return ps[idx]!==undefined?idx:null
 let found=ps.map((p,i)=>record.anchor?anchor31(c,i)===record.anchor&&(!ref||ref===p):p===ref?true:false)
 if(found.filter(Boolean).length===1)return found.indexOf(true)
 const clip=record.text||ref
 if(clip&&clip.trim().length>=5){
  found=ps.map(p=>p.includes(clip))
  if(found.filter(Boolean).length===1)return found.indexOf(true)
 }
 return null
}
function revision31(message,old){
 const el=$('.b31-revision',main)
 if(!el)return
 el.hidden=false
 el.innerHTML='<b>'+esc(message)+'</b>'+(old?'<details><summary>查看原先保存的文字</summary><p>'+esc(old)+'</p></details>':'')
}
function afterRead(){
 holdScroll=true
 const r=reading
 if(!r)return
 const {c,href,n}=r,requested=n!==undefined&&/^\d+$/.test(String(n))
 const target=r.snapshot||(!requested?savedPos31(r):null)
 let pos=requested?{p:+n}:null
 const expected=target?.pos||target
 let changed=false,unmatched=false
 if(expected&&(expected.quote||expected.text||expected.anchor||expected.p!==undefined||expected.paragraph!==undefined)){
  const i=match31(c,expected)
  changed=Boolean(expected.version&&expected.version!==r.version)
  if(i===null){unmatched=true;r.uncertain=true;pos=null}
  else pos={p:i,dy:changed||requested?0:expected.dy,top:!changed&&!requested&&expected.top}
 }
 if(pos&&!(pos.p>=0&&pos.p<c.paragraphs.length)){pos=null;unmatched=true}
 if(unmatched)revision31('正文有变动，无法确认原段。原记录已保留，请对照原句阅读。',target?.text||expected?.quote)
 else if(changed)revision31('正文已修订，已按保存的原句找到现在的位置。',target?.text||expected?.quote)
 const notice=$('.b31-revision',main)
 if(unmatched&&isGm31(r.b)&&r.uncertain&&notice){
  const resume=document.createElement('button')
  resume.type='button';resume.className='more';resume.textContent='从本章重新记录进度'
  resume.addEventListener('click',()=>{
   if(reading!==r)return
   const previous=read('at.'+href,null)
   if(previous&&!save('prior.'+href+'.'+uid31(JSON.stringify(previous)),previous))return
   r.uncertain=false;notice.hidden=true;remember();toast('已启用第二版阅读进度')
  })
  notice.appendChild(resume)
 }
 if(!unmatched&&changed&&pos) $('.par[data-n="'+pos.p+'"]',main)?.before(notice)
 if(pos&&(requested||changed||r.snapshot?.text))$('.par[data-n="'+pos.p+'"]',main)?.classList.add('attention')
 const jump=()=>{
  if(reading!==r)return
  if(changed&&!unmatched&&pos)scrollBy(0,notice.getBoundingClientRect().top-head.offsetHeight-$('.readtools',main).offsetHeight-12)
  else restore(pos)
  progress();holdScroll=false;remember()
 }
 const pic=$('.reading img.pagepic',main)
 const wait=Promise.all([document.fonts.ready,pic?.decode?.().catch(()=>{})])
 requestAnimationFrame(()=>{
  if(reading!==r)return
  const y=scrollY
  let touched=false
  const prevent=()=>{touched=true}
  for(const k of ['wheel','pointerdown','keydown','touchstart'])window.addEventListener(k,prevent,{once:true,passive:true})
  const go=()=>{
   for(const k of ['wheel','pointerdown','keydown','touchstart'])window.removeEventListener(k,prevent)
   if(reading!==r)return
   if(!touched&&(Math.abs(scrollY-y)<4||pos&&scrollY===0))jump()
   else {holdScroll=false;progress()}
  }
  Promise.race([wait,new Promise(resolve=>setTimeout(resolve,850))]).then(go)
 })
 // Remove transient paragraph coordinates without dropping the scope of the history entry.
 if(location.hash!==href&&(requested||originalLink31(location.hash)===href))try{history.replaceState({...history.state,paragraph31:n},'',href)}catch{}
}
function progress(){
 if(!reading)return
 const a=$('.prose',main)
 if(!a)return
 const r=a.getBoundingClientRect(),n=Math.min(100,Math.max(0,Math.round((innerHeight-r.top)/Math.max(1,r.height)*100)))
 $('#percent',main).textContent=n+'%';$('.gauge',main).style.width=n+'%';reading.percent=n
}
function pairMusic31(id){
 const wrap=$('.musicfeature',main)?.parentElement
 if(!wrap||$('.b31-next',wrap))return
 const rows={
  shixu:[
   ['shi-jian-zhi-wai','沿二十四节气听过一年，再读何华清笔下的一个刹那。'],
   ['chuan-yue-shi-kong-de-ai','听过一年的节气，读一封走了十三年的信。']
  ],
  xiangsheng:[
   ['xiang-xu-de-li-liang','听完开篇的《混沌》，再看看一件事如何继续下去。'],
   ['chuan-yue-shi-kong-de-ai','听罢《相续》，读《一本关于自己》。']
  ],
  shenti:[
   ['shui-mian-bu-shi-ke-yi-xi-sheng-de-cheng-ben','听完写给身体的这首歌，从今晚的睡眠读起。'],
   ['shenti-shiheng','换一种方式听身体，读一读书里的日常观察。']
  ]
 }
 const links=(rows[id]||[]).map(([key,why])=>{
  const e=byId(articles,key),b=e||book31(key)
  return b&&!b.restricted?cardRow(key==='chuan-yue-shi-kong-de-ai'?'/books/chuan-yue-shi-kong-de-ai/':(e?'#essay/':'#book/')+key,b.title,b.kind,why):''
 }).join('')
 if(links)wrap.insertAdjacentHTML('beforeend','<section class="b31-next"><h2>听着读</h2>'+links+'</section>')
}
function next31(b,c,seq){
 if(b===villageV5)return ''
 if(news31(b)||isGm31(b))return ''
 const lines=[]
 const add=(href,label,description,tag)=>{if(href&&href!==readingHref(b,0))lines.push(cardRow(href,label,tag,description))}
 const book=(id,why)=>{const t=book31(id);if(t)add(id==='chuan-yue-shi-kong-de-ai'?'/books/chuan-yue-shi-kong-de-ai/':'#book/'+id,'《'+t.title+'》',why,'著作')}
 const song=(id,why)=>{const a=byId(albums,id);if(a)add('#music/'+id,'《'+a.title+'》',why,'音乐')}
 const essay=(id,why)=>{const a=byId(articles,id);if(a)add(readingHref(a),a.title,why,'文章')}
 const poem=(group,why)=>{
  const list=poems.filter(x=>x.groupId===group)
  const i=list.findIndex(x=>x.id===b.id),p=list[(i+1)%list.length]
  if(p&&p.id!==b.id)add(readingHref(p),p.title,why,p.part)
 }
 const family=b.topic==='家庭'||b.groupId==='yuan-jia-ting'
 const health=b.id==='shenti-shiheng'||b.topic==='健康'||b.groupId==='xing-jian-kang'
 const career=b.topic==='事业'||b.id==='guangyao-xinkangmei'||b.groupId==='he-shi-ye'
 if(b.kind==='诗歌'){
  poem(b.groupId,'沿着同一卷的主题，再读一首。')
  book('jing-mi-de-kuang-chao','从分行的诗句走进图画，看看亮子怎样回应何华清的文字。')
 }else if(family){
  poem('yuan-jia-ting','从亲子之间的对话，读到父亲写给女儿的诗。')
  book('meng-zhong-deng','想从家人的故事读起，可以先翻开第二梦《那把椅子》。')
 }else if(health){
  poem('xing-jian-kang','换一种节奏，用诗读一读身体与感受。')
  if(b.chapters)essay('shui-mian-bu-shi-ke-yi-xi-sheng-de-cheng-ben','从日常起居中，单独看睡眠这一件事。')
  else book('shenti-shiheng','想继续了解日常观察，可读第八章《镜子前的十秒钟》。')
 }else if(career){
  poem('he-shi-ye','换一首关于事业的诗，听听行动背后的愿心。')
  essay('xiang-xu-de-li-liang','沿着事业这个主题，再读一篇谈坚持的文字。')
 }else if(b.chapters){
  if(b.id==='meng-zhong-deng')book('chuan-yue-shi-kong-de-ai','合上梦的最后一页，去收一封写给未来的信。')
  else essay('shi-jian-zhi-wai','若想在长篇之间歇一歇，可以读这篇关于时间的短文。')
  poem('yuan-xin-ling','合上这一节，留一首诗的时间给自己。')
 }else{
  const related=articles.find(x=>x.id!==b.id&&x.topic===b.topic)
  if(related)essay(related.id,'仍在「'+b.topic+'」里，换一个问题来读。')
  poem(b.topic==='社会关系'?'he-she-hui-guan-xi':b.topic==='知识建构'?'xing-zhi-shi-ji-neng':'yuan-xin-ling','把同一主题放进诗句里，再听一次。')
 }
 song(health?'shenti':career?'xiangsheng':'shixu',health?'把刚读到的身体主题，换成一段可以听的音乐。':career?'把思考留给片刻安静，从第一曲《混沌》听起。':'读到这里，可以从《立春》起，听二十四节气的流转。')
 return lines.length?'<section class="b31-next"><h2>还想读下去</h2>'+lines.slice(0,3).join('')+'</section>':''
}
function article(b,i=0,n){
 const world=news31(b),c=b?.chapters?b.chapters[i]:world?b.sections[i]:b
 if(!c||!Array.isArray(c.paragraphs)||b.restricted)return missing()
 const href=readingHref(b,i),isPoem=b.kind==='诗歌'||b.kind==='诗集',kind=world?'世界晨报':b.chapters?b.title:b.kind
 let origin=shelf31.origin||null
 const k=b.kind==='诗歌'?'poems':'essays'
 if(!world&&!b.chapters&&origin?.k&&origin.k!==k)origin=null
 if(!world&&!b.chapters&&origin?.sel&&origin.sel!==b31kind(b))origin=null
 let seq=b.chapters||b.sections||essaySet31(k,origin?.sel||'',origin?.order||'natural')
 if(b.chapters&&origin?.toc?.book===b.id){
   const {part,ids}=origin.toc
   const filtered=ids?ids.map(id=>byId(b.chapters,id)).filter(Boolean):b.chapters.filter(x=>heading31(x)===part)
   if(filtered.includes(c))seq=filtered
   else origin={...origin,toc:null}
 }
 if(!world&&!b.chapters&&origin?.ids){
  const filtered=origin.ids.map(id=>byId(seq,id)).filter(Boolean)
  if(filtered.includes(c))seq=filtered
 }
 const idx=seq.indexOf(c),jump=j=>b.chapters?readingHref(b,b.chapters.indexOf(seq[j])):world?readingHref(b,j):readingHref(seq[j])
 const returnH=world?(window.W31?.back?.(b,i)||'#world'):b.chapters?'#book/'+b.id:'#'+k+'/'+(origin?.sel||'')
 const title=world?'世界晨报':b.chapters?b.title:origin?.sel||kind
 const snap=shelf31.snapshot
 const snapshot=snap&&(window.sameReading31(snap.href,href)||window.sameReading31(snap.href,href+'/'+n)||snap.unit===c.id&&snap.issue===(world?b.date:b.id))?snap:null
 reading={b,c,i,n,href,origin,seq,version:edition31(c),snapshot};shelf31.origin=origin
 context={href,title:c.title,desc:kind,...identity31(reading,0),origin}
 const pic=c.volumeArt?`<div class="vol" role="img" aria-label="${esc(c.volumeAlt)}" style="background-image:url(${esc(c.volumeArt)});background-position:${esc(c.volumePosition)}"></div>`:c.image?`<figure class="b31-picture"><button data-b31-zoom type="button" aria-label="查看插图大图"><img src="${esc(c.image)}" class="pagepic" alt="${esc(c.imageAlt||c.title+'插图')}"></button>${c.imageAlt?'<figcaption>'+esc(c.imageAlt)+'</figcaption>':''}</figure>`:''
 const notes=read('notes',[]).filter(x=>originalLink31(x.href).startsWith(href+'/'))
 const marks=new Set(notes.map(x=>match31(c,{...x,p:Number(x.href.split('/').pop())})).filter(i=>i!==null))
 const cal=false
 const count=isGm31(b)?'<span class="b31-index">'+esc(c.gmUnit)+'</span>':seq.length>1?'<span class="b31-index">'+pad(idx+1)+' / '+pad(seq.length)+'</span>':''
 const headlinks=''
 const side=`<div class="b31-bookmark">${origin?.search?searchBack31():''}${headlinks}</div>`
 const refs=isGm31(b)?gmNotes31(c):c.refs?.length?'<div class="references">'+c.refs.map(x=>link(x.url,x.title,'arrow-up-right')).join('')+'</div>':''
 const orig=isGm31(b)?c.url+'?offline=1':c.url||b.url
 return `<div class="readtools"><div class="wrap"><a class="crumb" href="${esc(returnH)}" aria-label="返回${esc(title)}">${icon('chevron-left')}<span>${esc(title)}</span></a><div class="readops">${act('contents','目录','list')}${act('typeset','排版','typography')}${act('speak','朗读','headphones')}${favorite(context)}${act('note','摘录','pencil')}</div><small id="percent"></small></div><div class="gauge"></div></div>
 <article ${isGm31(b)?'data-gm-id="'+esc(c.id)+'"':''} class="reading b31-reading ${b===villageV5?'v5-reading'+(c.v5Poem?' poem':''):isGm31(b)?(c.id==='chapter-34'?'gm-article gm-end':'gm-article'):isPoem?'poem':''}"><div class="b31-context">${kicker((world?b.date+'　':'')+(heading31(c)||kind))}${count}</div><h1>${isGm31(b)?gmTitle31(c):esc(c.title)}</h1>
 <div class="b31-meta"><p class="byline">${b===villageV5?villageByline31(c):world?'世界晨报':`何华清　·　约 ${Math.max(1,Math.round(c.paragraphs.join('').length/400))} 分钟`}</p>${side}</div>
 <aside class="b31-revision" role="status" hidden></aside>${pic}
 <div class="prose">${c.paragraphs.map((s,j)=>`<div class="par ${marks.has(j)?'marked':''}" data-n="${j}" data-anchor="${anchor31(c,j)}">${b===villageV5?villagePara31(c,s,j):isGm31(b)?gmParagraph31(c,s,j):'<p>'+bindingText(s)+'</p>'}${act('note/'+j,'','pencil','bare annotate','摘录第 '+(j+1)+' 段')}</div>`).join('')}</div>
 ${refs}
 <div class="actions readend">${act('note','摘录与手记','pencil')}${cal?headlinks:''}${link('#study/notes','去书房看摘录')}${orig?link(orig,b===villageV5?'按日读这一篇':'查看出处','external-link'):''}</div>
 <div class="two adjacent">${idx>0?cardRow(jump(idx-1),seq[idx-1].title,isGm31(b)?seq[idx-1].gmUnit:'上一篇'):'<div></div>'}${idx<seq.length-1?cardRow(jump(idx+1),seq[idx+1].title,isGm31(b)?seq[idx+1].gmUnit:'下一篇'):cardRow(returnH,'返回'+title,'读到这里')}</div>
 ${next31(b,c,seq)}</article>`
}
let b31undoTimer=0
function announce31(s,callback,cta='撤销',more=''){
 clearTimeout(b31undoTimer)
 let el=$('#b31-feedback')
 if(!el){el=document.createElement('aside');el.id='b31-feedback';el.setAttribute('role','status');main.append(el)}
 el.innerHTML='<span>'+esc(s)+'</span>'+more+(callback?'<button type="button">'+esc(cta)+'</button>':'')
 const undo=$('button',el)
 if(undo)undo.onclick=callback
 b31undoTimer=setTimeout(()=>el.remove(),9000)
}
function selected31(){
 if(!reading)return
 const sel=getSelection(),start=sel?.anchorNode?.parentElement?.closest('.par'),end=sel?.focusNode?.parentElement?.closest('.par')
 const text=sel?.toString().trim()
 if(!start||start!==end||!text||!reading.c.paragraphs[+start.dataset.n]?.includes(text))return
 return {j:+start.dataset.n,text}
}
function annotate(n){
 if(!reading)return
 const r=reading,{c,href,b}=r,sel=selected31()||shelf31.selection
 shelf31.selection=null
 const j=n!==undefined?Number(n):sel?.j??getPos().p
 if(!c.paragraphs[j])return
 const loc=href+'/'+j,prev=read('notes',[]).find(x=>originalLink31(x.href).startsWith(href+'/')&&match31(c,{...x,p:+x.href.split('/').pop()})===j)
 const txt=sel?.j===j?sel.text:prev?.text||c.paragraphs[j]
 const cal=''
 const focus=$('.par[data-n="'+j+'"] .annotate',main)
 popup('摘录到我的书房',`<p class="excerpt">${esc(txt)}</p><label class="b31-note">我的想法<textarea placeholder="可留空，只保存摘录" id="notetext">${esc(prev?.note||'')}</textarea></label><div class="actions">${act('keep','保存摘录','check','btn')}${prev?act('erase','删除这条摘录','trash'):''}${cal}</div><p class="b31-save-error" role="status"></p>`)
 const feedback=(s)=>{$('.b31-save-error',box).textContent=s}
 const writeNote=(next,undo=false)=>{
  // A revision can put a new paragraph at a previous note's coordinate.
  // Remove only this saved record, never an unrelated quote at the same index.
  const all=read('notes',[]),remaining=all.filter(x=>undo?!(x.href===loc&&x.anchor===anchor31(c,j)&&x.text===txt):!(prev&&x.href===prev.href&&x.time===prev.time&&x.text===prev.text))
  if(!save('notes',next?[next,...remaining]:remaining)){
    if(box.open)feedback('保存未成功，请检查浏览器存储后重试。');else announce31('没有保存成功，请检查设备存储。')
    return
  }
  if(box.open)box.close()
  focus?.closest('.par')?.classList.toggle('marked',!!next)
  if(undo){announce31('已撤销这次操作');return}
  shelf31.feedbackDraft=next?{j,text:txt}:null
  const message=next?'已保存摘录':'已删除摘录'
  announce31(message,()=>writeNote(prev,true),'撤销',next?cal:'')
 }
 $('[data-do=keep]',box).onclick=()=>writeNote({...context,...identity31(r,j),href:loc,text:txt,note:$('#notetext').value.trim(),time:Date.now()})
 const erase=$('[data-do=erase]',box)
 if(erase)erase.onclick=()=>writeNote(null)
}
function renderState31(){
 shelf31.pending={origin:shelf31.origin}
 dispatchEvent(new Event('hashchange'))
}
function visit31(a){
 const h=a.getAttribute('href')||'',state=shelf31.page,r=reading
 if(!h.startsWith('#'))return
 if(a.hasAttribute('data-b31-calendar')&&r&&publicEssay31(r.b)){
  const s=selected31()||shelf31.selection
  let i=+a.dataset.b31Calendar,text=''
  if(a.closest('dialog'))text=$('.excerpt',box)?.textContent?.trim()||''
  else if(a.closest('#b31-feedback'))text=shelf31.feedbackDraft?.text||''
  else if(s){i=s.j;text=s.text}
  else if(a.closest('.readend'))i=getPos().p
  const p=r.c.paragraphs[i]
  if(p&&text&&p.includes(text))window.calendarDraft?.(r.b.id,i,text)
  a.setAttribute('href','#calendar/'+r.b.id+'/'+i)
 }
 if(state&&a.closest('.shelf,.columns,.chapterlist,.booklead'))state.focus=h
 const type=h.slice(1).split('/')[0]
 let origin=null,record=null
 if(a.closest('#matches')){
  origin={search:true}
  if(type==='essay'){
   const id=h.split('/')[1],e=byId(HHQESSAYS,id)
   const ids=$$('#matches a[href^="#essay/"]').map(x=>x.getAttribute('href').split('/')[1]).filter(id=>byId(HHQESSAYS,id)?.kind===e?.kind)
   origin={search:true,k:e?.kind==='诗歌'?'poems':'essays',ids}
  }else if(type==='read'){
   const book=h.split('/')[1],ids=$$('#matches a[href^="#read/"]').map(x=>x.getAttribute('href').split('/')).filter(x=>x[1]===book).map(x=>x[2])
   origin={search:true,toc:{book,ids}}
  }
 }
 else if(a.closest('.adjacent,.chapterlist,.crumb,.b31-path,.booklead')&&['essay','book','read'].includes(type))origin=r?.origin||shelf31.origin
 if(state&&state.k==='books'&&a.closest('.shelf'))origin={shelf:'#books/'+state.sel}
 if(state&&['essays','poems'].includes(state.k)&&type==='essay'&&!a.closest('#matches'))origin={k:state.k,sel:state.sel,order:state.order}
 if(type==='read'&&a.closest('.b31-toc')){
  const pane=a.closest('.b31-toc'),book=pane.dataset.bookId,part=$('[data-b31-part][aria-pressed="true"]',pane)?.dataset.b31Part||''
  const filtered=!!$('input',pane).value.trim()
  const ids=filtered||origin?.search?$$('.chapterlist a',pane).map(x=>x.getAttribute('href').split('/')[2]):null
  origin={...origin,toc:part||ids?{book,part,ids,filtered}:null}
 }
 if(!a.closest('#matches')&&(a.closest('.clip,.deskgrid,.firstread,.deskhero,.myNow,.back31')||a.classList.contains('row')&&!state&&!r)){
  const key=a.closest('.clip')?'notes':$('.filters [aria-current=true][href="#study/fav"]')?'fav':'recent'
  record=read(key,[]).find(x=>x.href===h)
  if(record?.origin)origin=record.origin
 }
 if(state&&state.k==='book'&&a.closest('.booklead')&&a.classList.contains('btn')){
  const last=read('last.'+state.id,null)
  if(last?.href===h)record=last
 }
 shelf31.pending={origin,record}
 if(h===location.hash)shelf31.pending=null
}
document.addEventListener('pointerdown',e=>{
 if(!reading)return
 if(e.target.closest('[data-do^="note"],[data-b31-calendar]'))shelf31.selection=selected31()
 else if(!e.target.closest('dialog'))shelf31.selection=null
},true)
document.addEventListener('click',e=>{
 const t=e.target,a=t.closest('a[href]'),r=reading
 if(isGm31(r?.b))gmShow31(t,r)
 if(r&&t.closest('[data-play]'))stopVoice()
 if(t.closest('[data-do=fav]')&&r){
  const pos=getPos();Object.assign(context,identity31(r,pos.p),{pos:{...pos,...identity31(r,pos.p)}})
 }
 if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)visit31(a)
 const part=t.closest('[data-b31-part],[data-b31-reset]')
 if(part)updateToc31(part,part.hasAttribute('data-b31-reset'))
 if(t.closest('[data-b31-return]')){if(window.reopen31Search)window.reopen31Search();else searchPanel()}
 if(t.closest('[data-b31-jacket]')){
   const toc=$('.b31-book .toc')
   if(toc){toc.scrollIntoView({block:'start'});toc.focus({preventScroll:true})}
   else {const cover=$('.b31-jacket img');popup(cover.alt,cover.outerHTML)}
 }
 if(t.closest('[data-b31-zoom]')){
   const img=t.closest('[data-b31-zoom]').querySelector('img')
   popup(img.alt,'<div class="b31-zoom"><img src="'+esc(img.getAttribute('src'))+'" alt="'+esc(img.alt)+'"></div>')
 }
 if(t.closest('[data-v5-draw]')){villageRandom31();return}
 if(t.closest('[data-b31-light]')){
  const b=book31('meng-zhong-deng')
  if(!b?.chapters?.length)return
  const last=read('last.'+b.id,null),rows=b.chapters.map((x,i)=>i).filter(x=>readingHref(b,x)!==last?.href)
  const i=rows[Math.floor(Math.random()*rows.length)]
  shelf31.pending={origin:shelf31.origin};location.hash=readingHref(b,i)
 }
},true)
document.addEventListener('input',e=>{if(e.target.hasAttribute('data-b31-search'))updateToc31(e.target)})
document.addEventListener('change',e=>{
 const p=shelf31.page
 if(!p||!e.target.matches('[data-b31-order]'))return
 const oldY=scrollY
 if(save('list31.'+p.k,{sel:p.sel,order:e.target.value})){
  renderState31()
  requestAnimationFrame(()=>{$('[data-b31-order]')?.focus({preventScroll:true});scrollTo(0,oldY)})
 }
})
document.addEventListener('error',e=>{
 const img=e.target
 if(img.tagName!=='IMG'||!img.closest('.cover,.b31-jacket,.b31-picture'))return
 img.hidden=true
 if(!img.nextElementSibling){const s=document.createElement('span');s.className='b31-fallback';s.textContent=img.alt+' · 图片暂不可用';img.after(s)}
},true)
const b31TypeGroups=[[17,19,21,24,28],[1.65,1.85,2,2.2],[560,710,850],[0,1]]
function safeType31(){
 const a=read('type',[21,2,710,0])
 return b31TypeGroups.map((opts,i)=>opts.includes(a?.[i])?a[i]:[21,2,710,0][i])
}
function setType(){
 const [size,lh,w,f]=safeType31()
 for(const [k,v] of Object.entries({body:size+'px',leading:lh,measure:w+'px',face:f?'var(--sans)':'var(--song)'}))document.documentElement.style.setProperty('--'+k,v)
}
function typeset(){
 const a=safeType31(),focus=box.contains(document.activeElement)?document.activeElement.dataset.do:'',y=box.scrollTop
 popup('阅读排版','<div class="b31-specimen">读一篇文字，<br>把这一刻留给自己。</div>'+b31TypeGroups.map((opts,i)=>'<h4>'+['字号','行距','行宽','字体'][i]+'</h4><div class="filters">'+opts.map(v=>`<button data-do="type/${i}/${v}" aria-current="${a[i]===v}">${i===3?['宋体','黑体'][v]:i===2?['窄','适中','宽'][opts.indexOf(v)]:v}</button>`).join('')+'</div>').join('')+'<hr><div class="actions">'+act('theme','切换明暗','contrast')+act('close','读下去','arrow-right')+'</div>','drawer')
 if(focus?.startsWith('type/')){$$('[data-do]',box).find(x=>x.dataset.do===focus)?.focus({preventScroll:true});box.scrollTop=y}
}
let voice=0
function stopVoice(){
 voice++;if('speechSynthesis'in window&&speechSynthesis.speaking)speechSynthesis.cancel()
 $$('.speaking').forEach(p=>p.classList.remove('speaking'))
 const s=$('[data-do=speak] span');if(s)s.textContent='朗读'
}
function speak(){
 if(!reading||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return toast('此浏览器暂不支持朗读')
 if(speechSynthesis.speaking||$('.speaking'))return stopVoice()
 audio.pause()
 let i=getPos().p,id=++voice
 const next=()=>{
 if(voice!==id)return
 const p=$$('.par',main)[i++];if(!p)return stopVoice()
 const text=$('p',p).textContent
 const u=new SpeechSynthesisUtterance(isGm31(reading.b)?text.replace(/〔\d+〕/g,''):text)
 u.lang='zh-CN';u.rate=.96
 u.onstart=()=>{if(voice!==id)return;$$('.speaking').forEach(el=>el.classList.remove('speaking'));p.classList.add('speaking');p.scrollIntoView({block:'center'});const s=$('[data-do=speak] span');if(s)s.textContent='停止'}
 u.onend=next;u.onerror=()=>{if(voice===id){stopVoice();toast('当前设备没有可用的中文语音')}}
 speechSynthesis.speak(u)
 };next()
}

;

const modes=[['brief','晨读精华','时间短，先读三节'],['full','完整读本','从开篇读到研究档案'],['partner','假如他是我的合伙人','从合伙人的追问开始'],['team','团队带教','带一道题去现场']]
const gates=()=>owner?`<div class="modes">${modes.map(([k,t,d],i)=>`<a href="${mine(k)}"><small>0${i+1}　${icon('arrow-narrow-right',18)}</small><h3>${t}</h3><p>${d}</p></a>`).join('')}</div>`:''
const gate=()=>`<div class="gate">${kicker('仅限本人或获授权的账号')}<h2>私人晨读</h2><p>登录并验证账号权限后，方可阅读私人内容。</p><div class="actions">${link(site+'/account/founders/','到官网登录','external-link','btn')}${link(f3Latest.url,'读公开版')+link('#study','返回我的书房')}</div></div>`
function morning(){
 return page('每个清晨','创始人晨读','',`<div class="feature"><img src="${f3Latest.cover}" alt="${esc(f3Latest.person)}"><div>${kicker('创始人晨读　／　'+f3Latest.num+'　　'+f3Latest.date.replaceAll('-','.'))}<h2>${esc(f3Latest.person)}</h2><p class="lead" style="text-wrap:balance">${esc(f3Latest.question)}</p><div class="actions">${owner?link(mine(),'私人晨读','arrow-narrow-right','btn')+link(f3Latest.url,'读公开版','book','btn line'):link(f3Latest.url,'读公开版','book','btn')+link(mine(),'私人晨读','lock','btn line')}</div>${link('#research','查访谈、账本与出处')}</div></div>${gates()}<section class="block two"><div>${titleRow('公开晨读','#research','研究索引')}${f3Index.map(f3Card).join('')}${cardRow('#world',news.title,'世界晨报　／　'+news.date)}</div><div>${titleRow('回到自己的问题','#study','我的书房')}${cardRow('#study/week','本周专题','周复盘','从这一周的摘录里找一句值得再想的话。')}${cardRow('#study/month','本月经营手记','月沉淀','把经得起检验的判断留下，也记下反例。')}</div></section>`)
}
function world(){
 const last=read('last.news',null)
 return page('世界晨报　／　'+news.date,'世界晨报','',`<div class="newslead">${kicker(news.sections[0].group)}<h2>${esc(news.title)}</h2><p class="lead">${esc(news.sections[0].paragraphs[0])}</p><div class="actions">${link('#news/0','从头读','arrow-narrow-right','btn')}${last?link(last.href,'接着读'):''}${link(news.url,'本期原报','external-link')}${link(site+'/morning/','往期晨报','external-link')}</div></div><div class="chapterlist toc">${listCh(news)}</div>`)
}
const assetItems=a=>a.items||a.threads||a.entities||a.steps||[]
const issueSteps=day=>f3All.find(v=>v.date===day)?.sections[7]?.steps||[]
function research(which){
 const item=f3All.find(x=>x.sections.some(c=>c.id===which))||f3Latest
 const list=item.sections,src=item.url,day=item.date
 let idx=list.findIndex(x=>x.id===which)
 if(idx<0)idx=0
 const a=list[idx]
 return page('第 '+item.num+' 期　／　'+item.person,'经营研究','',`<div class="research"><nav>${list.map((x,i)=>`<a href="#research/${x.id}" aria-current="${idx===i}"><small>${pad(i+1)}</small>${esc(x.label)}</a>`).join('')}</nav><div><div class="filters" role="navigation" aria-label="切换研究期刊" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,max(7.2em,23%)),1fr));column-gap:8px;font-variant-numeric:tabular-nums">${f3Switch(item,idx)}</div>${titleRow(a.label,src+a.anchor,'读完整章节')}${a.method?`<p class="lead">${esc(a.method)}</p>`:''}
 ${assetItems(a).map(x=>cardRow(x.url||src+(x.anchor||a.anchor),x.title||x.name||x.when,x.refs?.join('　')||x.id||'',(x.brief||x.scope||x.action||x.evidence?.join(' · ')||'')+(x.reconsider?'　'+x.reconsider:''),x.url?'external-link':'chevron-right')).join('')}${idx===7?link('#study/action','记下我的试行','pencil','btn')+link('#study/action/'+day,'回看 '+Number(day.slice(5,7))+' 月 '+Number(day.slice(8))+' 日实践'):''}</div></div>`)
}
const snap=()=>null
const f3key='hhq.founders.v3.001-walt-disney.public.'
function f3value(key,prefix=f3key){try{return localStorage.getItem(prefix+key)||''}catch{return ''}}
function f3resume(issue=1){
 const current=f3All[issue-1]
 if(!current)return ''
 const place=f3value('place',current.prefix)
 if(issue>1)return /^s(?:[1-9]|1[0-4]|19|25)$/.test(place)?current.url+'#'+place:''
 return /^s(?:1|2|[5-9]|1[0-3]|15|25)$/.test(place)?pub+'#'+place:''
}
function f3decisions(prefix=f3key){
 const d=read(prefix+'decisions',[],true)
 return Array.isArray(d)?d.filter(n=>n&&typeof n.choice==='string'&&typeof n.why==='string'&&Number.isFinite(n.time)):[]
}
const pubClips=()=>read('hhq31ed.guest.founders.clips.001-walt-disney',[],true)
function clipList(){
 const own=(snap()?.notes||[]).map(x=>({...x,href:mine(typeof x.href==='string'&&/^#?[\w-]+$/.test(x.href)?x.href.replace(/^#/,''):'resume'),title:'私人晨读 · 长椅上的父亲'}))
 const open=pubClips().map((x,i)=>({...x,href:pub+'#clipping-'+i}))
 const decisions=f3decisions()
 if(Array.isArray(decisions))decisions.forEach((x,i)=>open.push({title:'长椅上的父亲 · 第 '+(i+1)+' 次判断',text:x.choice,note:x.why,time:x.time,href:pub+'#vote'}))
 f3decisions(f3key002).forEach((x,i)=>open.push({title:'灯亮之后，谁来收账？ · 第 '+(i+1)+' 次判断',text:x.choice,note:x.why,time:x.time,href:pub002+(i===0?'#vote':'#revote')}))
 for(const v of f3Tail)f3decisions(v.prefix).forEach((x,i)=>open.push({title:v.title+' · 第 '+(i+1)+' 次判断',text:x.choice,note:x.why,time:x.time,href:v.url+(i===0?'#vote':'#revote')}))
 const thoughts=read('hhq31ed.guest.founders.note.001-walt-disney',[],true)
 if(Array.isArray(thoughts)&&thoughts.some(Boolean))open.push({title:'公开晨读 · 本期手记',note:thoughts.filter(Boolean).join('\n'),href:pub+'#mine'})
 return [...read('notes',[]),...own,...open].sort((a,b)=>(b.time||0)-(a.time||0))
}
function allNotes(ns){
 return ns.map(x=>`<a class="clip" href="${esc(x.href)}"><small>${esc(x.title)}　${icon('arrow-narrow-right')}</small><blockquote>${esc(x.text)}</blockquote><p>${esc(x.note)}</p></a>`).join('')
}
function personal(what){
 const last=unifiedRecent(),fav=read('fav',[]),notes=clipList(),s=snap(),listen=byId(tracks,read('sound',{}).id)
 const tabNames={recent:'接着读',fav:'我的收藏',notes:'摘录',action:'实践记录',week:'周复盘',month:'月沉淀'}
 const view=Object.hasOwn(tabNames,what)?what:'recent',arr=view==='fav'?fav:last
 const empty=`<p class="caption">${view==='fav'?'还没有收藏。':view==='notes'?'还没有摘录。':'还没有阅读记录。'}可以从这篇开始。</p>`+cardRow('#read/meng-zhong-deng/dream-001','菩萨的眼泪','梦中灯 · 试读','在正文旁点铅笔做摘录，点「收藏」留下整篇。')
 let html=''
 if(view==='recent'||view==='fav'){
 
 if(view==='recent'&&listen)html+=`<div class="actions">${act('replay','续听《'+listen.title+'》','player-play','btn line')}</div>`
 const starred=f3value('bookmark')==='yes'
 if(view==='fav')for(const v of f3Index)if(v.number>2&&f3value('bookmark',v.prefix)==='yes')html+=cardRow(f3resume(v.number)||v.url,v.title,'公开晨读 · '+v.num)
 if(view==='fav'&&f3value('bookmark',f3key002)==='yes')html+=cardRow(f3resume(2)||pub002,'灯亮之后，谁来收账？','公开晨读 · 002')
 if(view==='fav'&&starred)html+=cardRow(f3resume()||pub,'长椅上的父亲','公开晨读 · 001')
 html+=arr.map(x=>cardRow(x.href,x.title,x.desc)).join('')||(!html?empty:'')
 }else if(view==='notes')html=notes.length?allNotes(notes):empty
 else html=journal(view)
 const hero=owner?`<div class="deskhero"><div>${kicker('私人晨读　／　第 '+f3Latest.num+' 期')}<h2>${esc(f3Latest.title)}</h2><p>${esc(f3Latest.person)}　·　${esc(f3Latest.topic)}</p>${s?`<p class="resume">${esc(s.title)}　${Math.min(100,Math.round(s.percent||0))}%</p>`:''}<div class="actions">${link(mine(),s?'继续私人晨读':'打开私人晨读','arrow-narrow-right','btn')}${link(f3Latest.url,'读公开版')}</div></div></div>${gates()}`:''
 return `<div class="wrap page"><div class="desktitle"><h1>我的书房</h1><small>${icon('lock',16)} 本机记录　<a href="/account/" style="text-decoration:underline;text-underline-offset:.25em">登录与账号</a></small></div>${deskhead31(last)}${hero}<div class="deskgrid"><div><nav class="filters" id="deskbar">${Object.entries(tabNames).map(([key,t])=>`<a href="#study/${key}" aria-current="${key===view}">${t}${key==='notes'?' '+notes.length:''}</a>`).join('')}</nav>${html}</div><aside><h3>书房目录</h3>${link(W31.mine,'我的晨报','external-link')}${act('catalog','作品总目','books')}${link('#research','经营研究 · 九类资料')}${link('#world','世界晨报')}${link('#books','我的书架')}${link('#account','官网账号','user')}<hr>${act('dump','导出本地记录','download')}${act('import','恢复本地备份','refresh')}<p class="caption">记录随当前浏览器保存。更换设备或清理缓存前，请先导出并妥善保管。</p></aside></div></div>`
}
function periodKey(v){
 let d=new Date(today+'T00:00:00+08:00')
 if(v==='month')return today.slice(0,7)
 if(v==='week')d.setTime(+d-((new Date(today).getUTCDay()+6)%7)*86400000)
 return dateOf(d)
}
function journal(v){
 const periods=read('journal',{}),label=periodKey(v),id=v+'_'+label,notes=clipList().filter(x=>x.time&&dateOf(new Date(x.time))>=label&&dateOf(new Date(x.time))<=today),prev=Object.entries(periods).filter(([k])=>k!==id).sort((a,b)=>b[1].time-a[1].time)
 const t={action:'这次，我想试什么？',week:'本周，我改过哪一次判断？',month:'这个月，什么值得写成原则？'}[v]
 const hints={action:'当时发生了什么？我先问了哪一句？对方怎样回答？',week:'哪件事实让我改了主意？下周换一个场合再试。',month:'留下一个判断、一个反例，以及何时停止使用它。'}
 const saved=periods[id]
 return `<section class="journalform">${kicker(label+(v==='week'?' 起':''))}<h2>${t}</h2>${v==='action'?issueSteps(label).map(x=>`<p><b>${x.when}</b>　${esc(x.action)}</p>`).join(''):notes.length?`<details><summary>回看本期摘录与手记 · ${notes.length}</summary>${allNotes(notes)}</details>`:''}<label for="review">自己的记录 · 请勿填写他人身份或健康资料</label><textarea id="review" data-id="${id}" placeholder="${hints[v]}">${esc(saved?.text)}</textarea><div class="actions">${act('log','保存记录','check','btn')}<small>${saved?'已保存 · '+dateOf(new Date(saved.time)):''}</small></div>${prev.length?'<hr><h3>过往记录</h3>'+prev.map(([,x])=>`<details><summary>${esc(x.label)}</summary><p>${esc(x.text)}</p></details>`).join(''):''}</section>`
}


function ledger(){
 const rows=[],put=(id,kind,name,href,url='',scope='公开',part='')=>rows.push({id,kind,name,part,scope,href,url})
 put('book/'+yiwen31.id,'著作',yiwen31.title,yiwen31.url,yiwen31.url)
 for(const b of books){put('book/'+b.id,'著作',b.title,b.id==='chuan-yue-shi-kong-de-ai'?'/books/chuan-yue-shi-kong-de-ai/':'#book/'+b.id,b.url,b.restricted?'账号验证':'公开')
 if(b===villageV5)continue
 b.chapters.forEach((c,i)=>put(b.id+'/'+c.id,'章节',c.title,b.id==='chuan-yue-shi-kong-de-ai'?'/books/chuan-yue-shi-kong-de-ai/'+c.id+'.html':readingHref(b,i),c.url||b.url,'公开',b.title))}
 for(const e of HHQESSAYS)put('essay/'+e.id,e.kind,e.title,'#essay/'+e.id,e.url,'公开',e.part||e.topic)
 for(const a of albums)for(const t of a.tracks)put('track/'+t.id,'音乐',t.title,'#music/'+a.id,t.url,'公开',a.title)
 HHQNEWS.forEach(issue=>issue.sections.forEach((s,i)=>put('world/'+issue.date+'/'+W31.href(issue,i).split('/').at(-1),'世界晨报',s.title,W31.href(issue,i),issue.url,'公开',issue.date)))
 put('founders/001','创始人晨读','长椅上的父亲',pub,site+pub)
 put('founders/002','创始人晨读','灯亮之后，谁来收账？',pub002,site+pub002)
 for(const v of f3Tail)put('founders/'+v.num,'创始人晨读',v.title,v.url,site+v.url)
 for(const a of ASSETS)put('research/'+a.id,'研究',a.label,'#research/'+a.id,site+pub+a.anchor,'公开','沃尔特·迪士尼')
 for(const a of edisonAssets)put('research/'+a.id,'研究',a.label,'#research/'+a.id,site+pub002+a.anchor,'公开','托马斯·爱迪生')
 for(const v of f3Tail)for(const a of v.sections)put('research/'+a.id,'研究',a.label,'#research/'+a.id,site+v.url+a.anchor,'公开',v.person)
 
 return rows
}
function catalogView(){
 const rows=ledger()
 popup('作品总目',`<p>共 ${rows.length} 项。保留作品编号、所属书卷、阅读权限和原文网址。导出的目录不含正文与个人笔记。</p><div class="actions">${act('catalogfile','导出总目','download','btn line')}</div><hr><input id="filterassets" type="search" aria-label="筛选作品" placeholder="搜书名、章节、专辑或编号"><div id="inventory"></div>`)
 const update=()=>{const q=$('#filterassets').value.trim().toLowerCase(),set=rows.filter(r=>(r.name+r.id+r.kind+r.part).toLowerCase().includes(q));$('#inventory').innerHTML=`<p>${set.length} 项</p>`+set.map(r=>cardRow(r.href,r.name,[r.kind,r.part,r.scope].filter(Boolean).join(' · '))).join('')}
 $('#filterassets').oninput=update
 $('[data-do=catalogfile]').onclick=()=>{const exportLink=document.createElement('a');exportLink.href=URL.createObjectURL(new Blob([JSON.stringify({edition:3,snapshot:dateOf(),items:rows},null,2)],{type:'application/json'}));exportLink.download='何华清作品总目-'+today+'.json';exportLink.click();setTimeout(()=>URL.revokeObjectURL(exportLink.href),4000)}
 update()
}


;

const player=$('#player')
let now=null,loop=read('loop',false)
const mm=t=>Math.floor((t||0)/60)+':'+pad(Math.floor((t||0)%60))
const albumCard=a=>`<div class="albumrow"><a href="#music/${a.id}"><img loading="lazy" src="${thumb31(a.cover)}" alt="${esc(a.title)}封面"><div><h3>${esc(a.title)}</h3><p>${a.tracks.length} 首　／　${esc(a.duration||a.tagline||'')}</p></div></a><button class="disc" data-play="${a.tracks[0].id}" aria-label="播放${esc(a.title)}">${icon('player-play')}</button></div>`
function music(id){
 const a=byId(albums,id)
 if(!a)return page('三张专辑　／　三十五段声音','音乐','',`<div class="designs albums">${albums.map(x=>`<div><a href="#music/${x.id}"><img src="${thumb31(x.cover)}" alt="专辑封面"><h2>${esc(x.title)}</h2></a><p>${esc(x.desc)}</p><div class="actions"><button class="disc" data-play="${x.tracks[0].id}" aria-label="播放${esc(x.title)}">${icon('player-play')}</button>${link('#music/'+x.id,'查看 '+x.tracks.length+' 首')}</div></div>`).join('')}</div>`)
 context={title:a.title,href:'#music/'+a.id,desc:'音乐'}
 return `<section class="wrap page">${filterNavMusic(id)}<div class="feature musicfeature"><img src="${a.cover}" alt="${esc(a.title)}"><div>${kicker('何华清　／　'+a.tracks.length+' 首')}<h1>${esc(a.title)}</h1><p class="lead">${esc(a.desc)}</p><div class="actions"><button class="btn" data-play="${a.tracks[0].id}">${icon('player-play')}从头听</button>${favorite(context)}</div></div></div>${a.tracks.map((t,i)=>`<div class="track"><small>${pad(i+1)}</small><button data-play="${t.id}"><i>${icon('player-play')}</i><div><h3>${esc(t.title)}</h3><p>${esc(t.desc)}</p></div></button><small>${esc(t.duration)}</small><a target="_blank" rel="noopener" href="${t.url}" download title="下载原音" aria-label="下载原音 ${esc(t.title)}">${icon('download')}</a></div>`).join('')}</section>`
}
function filterNavMusic(id){return `<nav class="filters musicnav">${link('#music','全部专辑','music')}${albums.map(a=>`<a aria-current="${a.id===id}" href="#music/${a.id}">${esc(a.title)}</a>`).join('')}</nav>`}
function syncMusic(){
 $$('[data-play]').forEach(e=>{const on=now?.id===e.dataset.play&&!audio.paused;e.classList.toggle('live',on);const i=$('i',e)||($('.disc',e)?null:e.classList.contains('disc')?e:null);if(i)i.innerHTML=icon(on?'player-pause':'player-play',18);if(e.classList.contains('hear'))$('span',e).textContent=on?'暂停《立春》':'听一曲《立春》'})
 if(!now)return
 $('[data-do="pause"]',player).innerHTML=icon(audio.paused?'player-play':'player-pause')
 $('[data-do="pause"]',player).setAttribute('aria-label',audio.paused?'播放':'暂停')
}
function persistMusic(){if(now)save('sound',{id:now.id,at:audio.currentTime})}
async function play(id,at=0){
 window.W31?.stop?.()
 stopVoice()
 const song=byId(tracks,id)
 if(!song)return
 if(now===song&&!audio.paused){audio.pause();return}
 if(now!==song){
 now=song;audio.preload='auto';audio.src=song.src;if(at)audio.currentTime=at
 player.innerHTML=`<div class="wrap"><a href="#music/${song.a.id}" class="playing"><img src="${thumb31(song.a.cover)}" alt=""><span>${esc(song.title)}</span></a><div class="transport">${act('prev','','player-skip-back','bare','上一首')}${act('pause','','player-play','disc','播放或暂停')}${act('next','','player-skip-forward','bare','下一首')}</div><div class="slider"><small id="elapsed">0:00</small><input type="range" aria-label="播放进度" min="0" value="0" max="${song.seconds}" step="0.1"><small>${song.duration}</small></div>${act('loop','','repeat',loop?'bare active':'bare','单曲循环')}${act('playlist','','playlist','bare','播放列表')}${act('silence','','x','bare','收起并停止')}</div>`
 $('input',player).oninput=e=>audio.currentTime=+e.target.value
 player.hidden=false;document.body.classList.add('has-audio')
 }
 try{await audio.play();syncMusic()}catch(e){if(e.name!=='AbortError')toast('此曲未能播放，请检查音频文件')}
}
function skipSong(delta){let list=now.a.tracks;play(list[(list.findIndex(t=>t.id===now.id)+list.length+delta)%list.length].id)}
audio.ontimeupdate=()=>{if(!now)return;$('#elapsed').textContent=mm(audio.currentTime);$('input',player).value=audio.currentTime;if(Math.floor(audio.currentTime)%3===0)persistMusic()}
audio.onplay=syncMusic;audio.onpause=()=>{persistMusic();syncMusic()}
audio.onended=()=>{if(loop){audio.currentTime=0;play(now.id)}else skipSong(1)}


;


let full31=false, allText31=false
const partLoads31=new Map()
const partPath31='/edition-31/library/leaf-2/'
// 只为打开中的公开书章响应触控，不中断后台预取、目录或已有的直达链接保护。
function publicLeafInView31(key,hash){
 if(!/^[1-9][0-9]*$/.test(String(key))||!full31)return false
 const [section,id]=hash.slice(1).split('/'),item=leafItem31(hash)
 const open=x=>x&&!x.restricted&&x.access!=='password'
 if(!open(item)||item.leaf!==key)return false
 if(section!=='read')return false
 const book=byId(books,id)
 return book?.restricted===false&&book.access!=='password'
}
async function interactiveLeaf31(key,url,hash){
 for(let pass=0;pass<2;pass++){
  const ctrl=new AbortController(),limit=setTimeout(()=>ctrl.abort(),60000)
  let idle,last,clicked=false
  const pulse=()=>{last=performance.now();clearTimeout(idle);idle=setTimeout(()=>ctrl.abort(),6500)}
  const retry=e=>{
   if(!e.isTrusted||document.hidden||!navigator.onLine||hash!==location.hash||ctrl.signal.aborted||performance.now()-last<800)return
   if(!e.target?.closest?.('#main .preparing [data-do="retry31"]')||!publicLeafInView31(key,hash))return
   clicked=true;ctrl.abort()
  }
  pulse()
  if(pass===0)document.addEventListener('click',retry,true)
  try{
   const r=await fetch(url,{credentials:'omit',mode:'same-origin',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal,priority:'high',cache:pass?'reload':'default'})
   if(!r.ok)throw Error('无法打开章节')
   pulse()
   if(!r.body?.getReader||typeof TextDecoder==='undefined')return await r.json()
   const reader=r.body.getReader(),decoder=new TextDecoder()
   try{
    let text=''
    for(;;){
     const {value,done}=await reader.read()
     if(done)return JSON.parse(text+decoder.decode())
     if(value?.length){pulse();text+=decoder.decode(value,{stream:true})}
    }
   }finally{reader.releaseLock()}
  }catch(error){
   if(pass||!clicked||hash!==location.hash||document.hidden||!navigator.onLine||!publicLeafInView31(key,hash))throw error
  }finally{
   clearTimeout(idle);clearTimeout(limit)
   if(pass===0)document.removeEventListener('click',retry,true)
  }
 }
}
const leaf31=async (key,low=false)=>{
 if(seenLeaf31.has(key))return seenLeaf31.get(key)
 if(partLoads31.has(key))return partLoads31.get(key)
 const url=partPath31+key+'.json'+((key==='index'||(+key>=23&&+key<=35))?'?v=geming-20261216-r1':/^4[0-4]$/.test(String(key))?'?v=yihui-20261213-r1':/^[4-8]$/.test(String(key))?'?v=letters-20261213':'')
 let job
 if(!low&&!window.firstLeaves31?.has(String(key))&&publicLeafInView31(key,location.hash)){
  job=interactiveLeaf31(key,url,location.hash)
 }else{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),60000)
  job=leafFetch31(key,()=>fetch(url,{credentials:'omit',signal:controller.signal,priority:low?'low':'high'})).then(r=>{if(!r.ok)throw Error('无法打开章节');return r.json()}).finally(()=>clearTimeout(timer))
 }
 const op=job.finally(()=>partLoads31.delete(key))
 partLoads31.set(key,op)
 return op
}
async function booksReady31(){
 if(full31)return
 const lib=await leaf31('index')
 if(full31)return
 books=window.HHQBOOKS=lib.books.concat([villageV5]);window.HHQESSAYS=lib.essays
 articles=lib.essays.filter(x=>x.kind==='文章');poems=lib.essays.filter(x=>x.kind==='诗歌')
 full31=true
}
function leafItem31(hash){
 if(!full31)return
 let path
 try{path=decodeURIComponent(hash.replace(/^#/,'')).split('/').map(k=>k.split('?')[0])}catch{return}
 const [k,id,u]=path
 if(k==='essay'||k==='article')return byId(HHQESSAYS,id)
 if(k!=='read')return
 const chapters=byId(books,id)?.chapters
 if(Array.isArray(chapters))return !u||/^\d+$/.test(u)?chapters[u?legacyUnitYh31(id,u):0]:byId(chapters,u)
}
async function chapterReady31(hash){
 if((hash.split('/')[1]||'').split('?')[0]===villageV5.id)await Promise.all([booksReady31(),villageReady31()])
 else await booksReady31()
 const item=leafItem31(hash)
 if(!item||Array.isArray(item.paragraphs))return
 const section=await leaf31(item.leaf)
 for(const [id,ix,ps,notes] of section){
  const obj=id==='v5'?villageV5.chapters[ix]:id===-1?HHQESSAYS[ix]:books[id].chapters[ix]
  if(id==='v5'&&obj?.leaf===item.leaf){obj.refs=notes.refs;obj.tailAt=notes.tailAt;obj.v5Poem=notes.v5Poem}
  if(obj.leaf!==item.leaf||!Array.isArray(ps))throw Error('篇目不匹配')
  if(obj.gmUnit){if(!Array.isArray(notes))throw Error();obj.gmNotes=notes}
  obj.paragraphs=ps
 }
 if(!Array.isArray(item.paragraphs))throw Error('正文未就绪')
}
let loadingAll31=null
async function entireText31(){
 if(allText31||loadingAll31)return loadingAll31
 const button=document.getElementById('more-text31')
 if(button){button.disabled=true;button.textContent='正在检索全部正文…'}
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),180000)
 loadingAll31=(async()=>{
  try{
   const r=await fetch('/edition-31/library/data.js?v=geming-20261216-r1',{credentials:'omit',signal:ctrl.signal,priority:'low'})
   if(!r.ok)throw Error()
   const [bookText,essayText]=(await r.text()).trim().split(';\nwindow.HHQESSAYS=')
   const complete=JSON.parse(bookText.slice('window.HHQBOOKS='.length)),pieces=JSON.parse(essayText.slice(0,-1))
   const fill=(to,from)=>{if(to.id!==from.id||!Array.isArray(from.paragraphs))throw Error();if(to.gmUnit){if(!Array.isArray(from.gmNotes))throw Error();to.gmNotes=from.gmNotes}to.paragraphs=from.paragraphs}
   complete.forEach((book,b)=>{if(book.id!==books[b].id)throw Error();book.chapters.forEach((ch,i)=>fill(books[b].chapters[i],ch))})
   pieces.forEach((e,i)=>fill(HHQESSAYS[i],e))
   allText31=true;searchData=indexSite()
   if(box.open&&$('#matches'))results()
  }catch{
   const current=document.getElementById('more-text31')
   if(current){current.disabled=false;current.textContent='网络较慢，重试全文检索'}
  }finally{clearTimeout(timer);loadingAll31=null}
 })()
 return loadingAll31
}

function current31(){
 const rec=unifiedRecent()[0],sound=read('sound',null),song=sound&&byId(tracks,sound.id)
 return rec||song?`<div class="back31">${rec?link(rec.href,'接着读　'+rec.title):''}${song?act('replay','续听《'+song.title+'》','player-play'):''}</div>`:''
}
let busy31=0
function fix31(){
 if(!window.W31?.canonical||read('upgraded31',false))return
 const names=['notes','fav','recent'],before={}
 let valid=true
 for(let k of names){
 const old=read(k,[])
 if(!Array.isArray(old))continue
 const next=old.map(x=>{if(!x?.href?.startsWith('#news/'))return x;let h=W31.canonical(x.href);return h?{...x,href:h}:x})
 if(JSON.stringify(old)!==JSON.stringify(next)){before[k]=old;if(!save('prior31.'+k,old)||!save(k,next))valid=false}
 }
 if(valid)save('upgraded31',true)
}


;
window.driftLibrary=[{"kind":"文章","id":"a-ren-bu-shi-canque","title":"人不是残缺，而是被遮蔽的圆满","from":"知识建构","text":"一个人可以承认自己的未完成，但不再用未完成来否定自己的根。","href":"#essay/ren-bu-shi-canque/8"},{"kind":"文章","id":"a-yuan-shengming-de-ben-gen","title":"元：生命的本根","from":"知识建构","text":"元是归位之处，提醒我们混乱、焦虑、空耗的时候，不只是继续往外追，还可以往内回。","href":"#essay/yuan-shengming-de-ben-gen/11"},{"kind":"文章","id":"a-si-xia-ni-de-hei-jiao-dai","title":"撕下你的黑胶带","from":"知识建构","text":"判断一旦太快，事物就失去了靠近你的机会；标签一旦太厚，新的理解便进不来。","href":"#essay/si-xia-ni-de-hei-jiao-dai/11"},{"kind":"文章","id":"a-zhu-zhao-shi-wu","title":"烛照事物","from":"知识建构","text":"真正的烛照，不只是照见世界，也是让内在的光重新回来。","href":"#essay/zhu-zhao-shi-wu/14"},{"kind":"文章","id":"a-yuan-shang-ji-mo-de-cun-zhuang","title":"原上寂寞的村庄：在寂寞中回到自己","from":"精神","text":"原上的村庄依旧寂静。旅人来了又去，风一年一年吹过，砖瓦上落下灰，也落下月光。","href":"#essay/yuan-shang-ji-mo-de-cun-zhuang/12"},{"kind":"文章","id":"a-guang-yu-yin","title":"光与阴：与自己的暗面共处","from":"精神","text":"没有阴影，光有时反而会显得单薄；没有低处，向上的意义也容易变得悬空。","href":"#essay/guang-yu-yin/7"},{"kind":"文章","id":"a-po-jiu","title":"破旧：回到此刻，重新开始","from":"精神","text":"旧东西最难放下的地方，不在于它重，而在于它熟。熟悉会让人误以为，它原本就属于自己。","href":"#essay/po-jiu/3"},{"kind":"文章","id":"a-he-fang-xiang-cong-ben-ti-zhong-sheng-zhang","title":"核：方向如何从本体中生长","from":"知识建构","text":"真正的核不会只让人兴奋，也会让人愿意学习、等待、打磨和坚持。","href":"#essay/he-fang-xiang-cong-ben-ti-zhong-sheng-zhang/9"},{"kind":"文章","id":"a-yuan-xin-bu-ken-xi-mie-de-huo","title":"愿心：生命深处不肯熄灭的火","from":"知识建构","text":"愿心不是想象出来的口号，它更像一个人灵魂内部的持续回响。","href":"#essay/yuan-xin-bu-ken-xi-mie-de-huo/3"},{"kind":"文章","id":"a-shi-jian-zhi-wai","title":"时间之外","from":"精神","text":"人常常以为自己被漫长的人生困住，其实很多真正的转变，都发生在刹那之间。","href":"#essay/shi-jian-zhi-wai/0"},{"kind":"文章","id":"a-weilai-buke-de-rengyao-zuo-jihua","title":"未来不可得，为什么我们仍要做计划","from":"精神","text":"你不必急着提前拥有未来，你只需要把此刻活成通往它的一步。","href":"#essay/weilai-buke-de-rengyao-zuo-jihua/19"},{"kind":"文章","id":"a-huan-quan-zi-gai-bu-liao-ming","title":"换圈子改不了命，真正要更新的是自己","from":"社会关系","text":"真正的人脉，是当你身上有值得信任的东西，有能被世界需要的东西，关系才会慢慢有了生命。","href":"#essay/huan-quan-zi-gai-bu-liao-ming/7"},{"kind":"文章","id":"a-hai-zi-bu-ting-hua-xian-bie-shuo-shou-shang","title":"孩子不听话时，先别急着说自己受伤","from":"家庭","text":"你可以有边界，可以说不，可以纠正他的行为，但不必立刻把自己放进受害者的位置。","href":"#essay/hai-zi-bu-ting-hua-xian-bie-shuo-shou-shang/21"},{"kind":"文章","id":"a-zhang-da-zhi-hou-bu-bi-fan-shi-shun-cong-fu-mu","title":"长大之后，不必凡事顺从父母","from":"家庭","text":"你可以尊重他们的经验，也要尊重自己内心慢慢长出来的方向。","href":"#essay/zhang-da-zhi-hou-bu-bi-fan-shi-shun-cong-fu-mu/21"},{"kind":"文章","id":"a-qing-ting-sheng-ming-de-dan-yin","title":"倾听生命的单音","from":"精神","text":"喧闹之下，还有一些更轻的声音，它们不响，却更真。","href":"#essay/qing-ting-sheng-ming-de-dan-yin/9"},{"kind":"文章","id":"a-xin-zhong-bu-diao-ling-de-lan-lian-hua","title":"心中不凋零的蓝莲花","from":"精神","text":"蓝莲花之所以动人，也许正因为它不是开在太平无事的日子里。它开在幽暗里。","href":"#essay/xin-zhong-bu-diao-ling-de-lan-lian-hua/4"},{"kind":"文章","id":"a-lv-xing-de-yi-yi","title":"旅行的意义","from":"精神","text":"走在路上的时候，你以为自己是在往外走，走到后来才发现，许多路，其实是往里走的。","href":"#essay/lv-xing-de-yi-yi/8"},{"kind":"文章","id":"a-xing-yuan-jing-jin-ru-shi-jie-de-shen-ti","title":"形：愿景进入世界的身体","from":"知识建构","text":"愿景思维所说的“形”，就是愿景进入世界之后的现实显影。","href":"#essay/xing-yuan-jing-jin-ru-shi-jie-de-shen-ti/3"},{"kind":"文章","id":"a-jia-ting-sheng-ming-wen-du-de-lu-huo","title":"家庭：生命温度的炉火","from":"家庭","text":"家庭不是吞没彼此的地方，而应成为彼此显化本真之光的土壤。","href":"#essay/jia-ting-sheng-ming-wen-du-de-lu-huo/6"},{"kind":"文章","id":"a-he-yi-wei-fu-xian-huo-cheng-bang-yang","title":"何以为父：先把自己活成榜样","from":"家庭","text":"真正好的父职，可能更接近一种安静的力量。它不喧哗，也不总摆出姿态。","href":"#essay/he-yi-wei-fu-xian-huo-cheng-bang-yang/18"},{"kind":"文章","id":"a-jian-kang-yuan-jing-de-zhou-yu-zai-ti","title":"健康：愿景的舟与载体","from":"健康","text":"作息、饮食、动静、休息和工作方式，其实都是一个人如何对待生命资源的方式。","href":"#essay/jian-kang-yuan-jing-de-zhou-yu-zai-ti/5"},{"kind":"文章","id":"a-rang-sheng-ming-bao-chi-bo-dong","title":"让生命保持搏动","from":"健康","text":"去走路，去爬山，去晒太阳，去让呼吸深一点，让四肢真正活动开一点。","href":"#essay/rang-sheng-ming-bao-chi-bo-dong/10"},{"kind":"文章","id":"a-dong-tai-feng-bao","title":"东台风暴：慢下来，才能一起抵达","from":"社会关系","text":"真正的快，是所有人都还在，方向还在，心也还在。","href":"#essay/dong-tai-feng-bao/13"},{"kind":"文章","id":"a-hai-zi-tou-tou-zao-lian","title":"孩子偷偷早恋了，我该怎么办？","from":"家庭","text":"与其只会禁止，不如帮助孩子建立更成熟的判断力。","href":"#essay/hai-zi-tou-tou-zao-lian/6"},{"kind":"文章","id":"a-hai-zi-zui-xu-yao-de-shi-bei-xiang-xin","title":"孩子最需要的支持，是被相信","from":"家庭","text":"在亲子问题上，成年人最容易做的一件事，就是用自己的焦虑、环境和标准去提前定义孩子。","href":"#essay/hai-zi-zui-xu-yao-de-shi-bei-xiang-xin/0"},{"kind":"文章","id":"a-wei-shen-me-yi-zhi-zai-nu-li","title":"为什么我一直在努力，但还是不快乐？","from":"事业","text":"你现在正在做的这件事情，是因为热爱，还是因为恐惧？","href":"#essay/wei-shen-me-yi-zhi-zai-nu-li/9"},{"kind":"文章","id":"a-zhe-ge-shi-dai-zen-me-gao-qian","title":"这个时代，怎么搞钱？","from":"事业","text":"真正被需要的，不只是标准化执行，而是创意、表达、理解和人与人的真实连接。","href":"#essay/zhe-ge-shi-dai-zen-me-gao-qian/4"},{"kind":"文章","id":"a-gong-si-cong-miao-xiao-zou-xiang-wei-da","title":"一个公司如何从渺小走向伟大？","from":"事业","text":"你做的事情，究竟想让这个世界多一点什么？","href":"#essay/gong-si-cong-miao-xiao-zou-xiang-wei-da/2"},{"kind":"文章","id":"a-xiang-xu-de-li-liang","title":"相续的力量","from":"事业","text":"你今天怎样走，久了之后，路就会怎样在你脚下成形。","href":"#essay/xiang-xu-de-li-liang/15"},{"kind":"文章","id":"a-yuan-shang-ji-mo-de-cun-zhuang-topic","title":"《原上寂寞的村庄》","from":"精神","text":"偏离、停留、相遇、沉默、夜里的雨、水边的风，这些经过会慢慢把一个人带回自己。","href":"#essay/yuan-shang-ji-mo-de-cun-zhuang-topic/44"},{"kind":"文章","id":"a-wo-zong-jue-de-bu-gou-hao","title":"我总觉得我不够好，是不是我有问题？","from":"精神","text":"一个人越是否定自己，越容易把人生过成一场没有尽头的修补工程。","href":"#essay/wo-zong-jue-de-bu-gou-hao/6"},{"kind":"文章","id":"a-zi-ji-bian-shi-zi-ji-de-hao-you","title":"自己便是自己的好友","from":"精神","text":"和回忆做朋友，和孤独做朋友，和文字做朋友，也和那个始终在场的自己做朋友。","href":"#essay/zi-ji-bian-shi-zi-ji-de-hao-you/13"},{"kind":"文章","id":"a-zhen-zheng-de-an-quan-gan","title":"真正的安全感，从哪里来？","from":"精神","text":"停电、没信号、手机没电，这些小小的无常，往往就能让人立刻产生不安全感。","href":"#essay/zhen-zheng-de-an-quan-gan/4"},{"kind":"文章","id":"a-cong-ku-nan-zhi-zhong-zhan-fang","title":"从苦难之中绽放","from":"精神","text":"青涩的小麦，并不知道明年是旱是涝，还是会不会有蝗虫。","href":"#essay/cong-ku-nan-zhi-zhong-zhan-fang/2"},{"kind":"文章","id":"a-yuan-jing-bu-shi-di-da","title":"愿景不是抵达","from":"精神","text":"你如何感知，你如何选择，你就正在成为什么。","href":"#essay/yuan-jing-bu-shi-di-da/9"},{"kind":"文章","id":"a-wo-dao-di-shi-shei","title":"我到底是谁？","from":"知识建构","text":"如果没有任何人评价我，我会选择什么样的生活？","href":"#essay/wo-dao-di-shi-shei/9"},{"kind":"文章","id":"a-bie-ji-zhe-gai-bian-dui-fang","title":"别急着改变对方","from":"社会关系","text":"关系当然可以彼此影响，也可以彼此成全，但那不等于时时要把手伸进对方的内部。","href":"#essay/bie-ji-zhe-gai-bian-dui-fang/10"},{"kind":"文章","id":"a-shui-mian-bu-shi-ke-yi-xi-sheng-de-cheng-ben","title":"睡眠不是可以牺牲的成本","from":"健康","text":"睡眠不是可有可无的附属品，也不是可以长期挪用的时间成本。","href":"#essay/shui-mian-bu-shi-ke-yi-xi-sheng-de-cheng-ben/0"},{"kind":"文章","id":"a-jin-ye-wo-men-shen-qing-xiang-yi","title":"今晚，我们深情相依：在关系里练习自他相换","from":"社会关系","text":"我们依然可以有边界，可以表达不满，可以保护自己，但不必再让旧情绪替我们活着。","href":"#essay/jin-ye-wo-men-shen-qing-xiang-yi/19"},{"kind":"文章","id":"a-wei-le-gao-bie-de-ju-hui","title":"为了告别的聚会：让相遇完整，也让结束完整","from":"社会关系","text":"关系里最难的地方，是既不逃避开始，也不强行延长结束。","href":"#essay/wei-le-gao-bie-de-ju-hui/9"},{"kind":"诗歌","id":"p-yuan-xin-ling-06","title":"净观","from":"诗歌","text":"时间之外我是谁\n时间之内谁是我","href":"#essay/yuan-xin-ling-06/0"},{"kind":"诗歌","id":"p-yuan-xin-ling-07","title":"合十","from":"诗歌","text":"举起手来\n凝视内心\n那最热望的希求","href":"#essay/yuan-xin-ling-07/0"},{"kind":"诗歌","id":"p-yuan-xin-ling-12","title":"空音不二","from":"诗歌","text":"如果说时间是空白的\n那么音乐便是时间的调味","href":"#essay/yuan-xin-ling-12/0"},{"kind":"诗歌","id":"p-yuan-xin-ling-13","title":"观众","from":"诗歌","text":"你不动如山\n我静默无言","href":"#essay/yuan-xin-ling-13/0"},{"kind":"诗歌","id":"p-yuan-xin-ling-19","title":"福","from":"诗歌","text":"虚度是清欢\n清者，无华也\n心之内恬淡虚无","href":"#essay/yuan-xin-ling-19/0"},{"kind":"诗歌","id":"p-yuan-xin-ling-26","title":"光明心髓","from":"诗歌","text":"无常说\n没有一帧是可以被重复的","href":"#essay/yuan-xin-ling-26/0"},{"kind":"诗歌","id":"p-yuan-xin-ling-27","title":"得大自在","from":"诗歌","text":"不必追光，\n只需抬头时，\n正好照我。","href":"#essay/yuan-xin-ling-27/0"},{"kind":"诗歌","id":"p-yuan-xin-ling-28","title":"愿景不是抵达","from":"诗歌","text":"愿景不是抵达，\n它是所有意义熄灭后，仍未熄灭的某种光。","href":"#essay/yuan-xin-ling-28/0"},{"kind":"诗歌","id":"p-yuan-jia-ting-01","title":"致女儿诗","from":"诗歌","text":"愿你目光所及\n皆星河的浪漫","href":"#essay/yuan-jia-ting-01/0"},{"kind":"诗歌","id":"p-yuan-jia-ting-04","title":"脐带","from":"诗歌","text":"迎接生命的第一缕阳光\n始于一条温暖的线","href":"#essay/yuan-jia-ting-04/0"},{"kind":"诗歌","id":"p-he-she-hui-guan-xi-01","title":"没有人比我们更接近","from":"诗歌","text":"让彼此再靠近一些\n像空气一样","href":"#essay/he-she-hui-guan-xi-01/0"},{"kind":"诗歌","id":"p-he-she-hui-guan-xi-02","title":"不能说的秘密","from":"诗歌","text":"我把秘密倾倒进云海\n溅起漫天的啤酒花","href":"#essay/he-she-hui-guan-xi-02/0"},{"kind":"诗歌","id":"p-he-she-hui-guan-xi-04","title":"告白","from":"诗歌","text":"我想撑着长杆乘着船\n带你穿越这河流","href":"#essay/he-she-hui-guan-xi-04/0"},{"kind":"诗歌","id":"p-he-shi-ye-04","title":"行路","from":"诗歌","text":"我已圆满于当下\n无惧行路上的风雨","href":"#essay/he-shi-ye-04/0"},{"kind":"诗歌","id":"p-he-shi-ye-07","title":"首都机场","from":"诗歌","text":"夜间的首都机场，人还多\n北京很大\n大到一切都显得不足挂齿","href":"#essay/he-shi-ye-07/0"},{"kind":"诗歌","id":"p-xing-jian-kang-02","title":"灶","from":"诗歌","text":"厨门里散落的光\n烟缭绕\n气腾跃","href":"#essay/xing-jian-kang-02/0"},{"kind":"诗歌","id":"p-xing-jian-kang-03","title":"一杯茶里","from":"诗歌","text":"茶里的雾气升腾\n飘向我\n奔向你","href":"#essay/xing-jian-kang-03/0"},{"kind":"诗歌","id":"p-xing-jian-kang-04","title":"春","from":"诗歌","text":"我在液体黄金之中\n看到了梦\n在梦境中看到了你","href":"#essay/xing-jian-kang-04/0"},{"kind":"诗歌","id":"p-xing-jian-kang-08","title":"永生花","from":"诗歌","text":"我曾从绝崖走过\n摘下遗世而独立的花","href":"#essay/xing-jian-kang-08/0"},{"kind":"诗歌","id":"p-yuan-xin-ling-23","title":"看见","from":"诗歌","text":"不为破镜愁\n破镜之时\n心镜显","href":"#essay/yuan-xin-ling-23/0"},{"kind":"诗歌","id":"p-yuan-xin-ling-25","title":"交响的沉思","from":"诗歌","text":"呼吸说\n所有的伊始与消亡都得来我这里报道","href":"#essay/yuan-xin-ling-25/0"},{"kind":"著作","id":"meng-zhong-deng-dream-066","title":"没有许愿的人","from":"梦中灯","text":"梦里，山寺开饭前，大家围坐在一棵银杏树下，挨个儿说自己的心愿。","href":"#read/meng-zhong-deng/dream-066/0"},{"kind":"著作","id":"meng-zhong-deng-dream-051","title":"海棠花开了","from":"梦中灯","text":"窗外那棵海棠开花了，风一吹，一两片花瓣飘上窗台。","href":"#read/meng-zhong-deng/dream-051/44"},{"kind":"著作","id":"chuan-yue-shi-kong-de-ai-letter-00","title":"收信人","from":"穿越时空的爱","text":"信的最后一个字，是个“致”字。","href":"#read/chuan-yue-shi-kong-de-ai/letter-00/0"},{"kind":"著作","id":"chuan-yue-shi-kong-de-ai-letter-01","title":"你先跑","from":"穿越时空的爱","text":"——你是想晓得我同谁跑，还是想晓得后来谁赢了？","href":"#read/chuan-yue-shi-kong-de-ai/letter-01/16"},{"kind":"著作","id":"renjian-huayan-ch11","title":"第十一章 把一整天过成愿行","from":"在人间读华严","text":"水流过手指，路从脚下延伸，饭在桌上渐凉，夜色慢慢落下。","href":"#read/renjian-huayan/ch11/55"},{"kind":"著作","id":"renjian-tanjing-intro","title":"引子　那句话，为什么还在心里","from":"在人间读六祖坛经","text":"有些话，白天已经说完，晚上还在心里继续。","href":"#read/renjian-tanjing/intro/0"},{"kind":"著作","id":"renjian-tanjing-s25","title":"认得文字，还要读懂什么","from":"在人间读六祖坛经","text":"把书合上，再把人家的话听完，原来的句子才有机会显出新的意思。","href":"#read/renjian-tanjing/s25/6"},{"kind":"著作","id":"jing-mi-de-kuang-chao-poem-005","title":"自慈","from":"静谧的狂潮","text":"对众生当然要慈悲\n但是先对自己慈悲\n你自己也是众生","href":"#read/jing-mi-de-kuang-chao/poem-005/0"},{"kind":"著作","id":"jing-mi-de-kuang-chao-poem-011","title":"为了告别的聚会","from":"静谧的狂潮","text":"我们一直在告别，\n无时无刻都在与人事物告别。","href":"#read/jing-mi-de-kuang-chao/poem-011/0"},{"kind":"著作","id":"jing-mi-de-kuang-chao-poem-031","title":"伊卡洛斯","from":"静谧的狂潮","text":"塑料制的翅膀\n无法接近太阳\n狂妄自大是熔化的开始","href":"#read/jing-mi-de-kuang-chao/poem-031/1"},{"kind":"著作","id":"jing-mi-de-kuang-chao-poem-037","title":"空音不二","from":"静谧的狂潮","text":"音乐为时间加入烟火味\n自此时间不再空洞无华\n音乐是人间值得的证据","href":"#read/jing-mi-de-kuang-chao/poem-037/1"},{"kind":"著作","id":"jing-mi-de-kuang-chao-poem-042","title":"旅行的意义","from":"静谧的狂潮","text":"你穷尽生命之河灌溉此时\n此时也尽数溶于生命之流","href":"#read/jing-mi-de-kuang-chao/poem-042/2"},{"kind":"著作","id":"jing-mi-de-kuang-chao-poem-058","title":"合十","from":"静谧的狂潮","text":"那最热望的希求\n当你以诚相见时\n希求也会凝视你","href":"#read/jing-mi-de-kuang-chao/poem-058/1"},{"kind":"著作","id":"jing-mi-de-kuang-chao-poem-061","title":"不能说的秘密","from":"静谧的狂潮","text":"在星光市集上\n风将你的身影\n隐入夜的迷离","href":"#read/jing-mi-de-kuang-chao/poem-061/1"},{"kind":"著作","id":"jing-mi-de-kuang-chao-poem-074","title":"苦海有边","from":"静谧的狂潮","text":"我愿意伸出最诚恳的双手\n在河边以及隧道的光明里","href":"#read/jing-mi-de-kuang-chao/poem-074/3"},{"kind":"著作","id":"chuan-yue-shi-kong-de-ai-letter-04","title":"一扇门的轻重","from":"穿越时空的爱","text":"——不加肉的汉堡，后来吃到了没有？","href":"#read/chuan-yue-shi-kong-de-ai/letter-04/4"},{"kind":"著作","id":"chuan-yue-shi-kong-de-ai-letter-06","title":"全进","from":"穿越时空的爱","text":"请允许我把最后四个感叹号当作四次投篮。","href":"#read/chuan-yue-shi-kong-de-ai/letter-06/1"},{"kind":"著作","id":"chuan-yue-shi-kong-de-ai-letter-08","title":"一本关于自己","from":"穿越时空的爱","text":"——你今天把中间的事情讲一讲。","href":"#read/chuan-yue-shi-kong-de-ai/letter-08/9"},{"kind":"著作","id":"chuan-yue-shi-kong-de-ai-letter-10","title":"古厝的火","from":"穿越时空的爱","text":"我在想，假使再过一次那一年的除夕，我发这么一条短信给你，你肯不肯出来。","href":"#read/chuan-yue-shi-kong-de-ai/letter-10/1"},{"kind":"著作","id":"chuan-yue-shi-kong-de-ai-letter-11","title":"孤独的王","from":"穿越时空的爱","text":"写一棵树的成长，写着写着，幼苗旁边跑来一只幼猫。","href":"#read/chuan-yue-shi-kong-de-ai/letter-11/10"},{"kind":"著作","id":"chuan-yue-shi-kong-de-ai-letter-22","title":"独白的好友","from":"穿越时空的爱","text":"有几句话，不用你开头，我已经接了一回。","href":"#read/chuan-yue-shi-kong-de-ai/letter-22/11"},{"kind":"著作","id":"chuan-yue-shi-kong-de-ai-letter-24","title":"今儿晚，明聊","from":"穿越时空的爱","text":"我对了对两篇的创建时间。第二晚，你还早来了五十五秒。","href":"#read/chuan-yue-shi-kong-de-ai/letter-24/6"},{"kind":"著作","id":"chuan-yue-shi-kong-de-ai-letter-28","title":"给若干年后的你","from":"穿越时空的爱","text":"我试着叫了你一声，自己先回过头来。害得我这一封信才写了个开头，又当起收信人来了。","href":"#read/chuan-yue-shi-kong-de-ai/letter-28/6"},{"kind":"著作","id":"meng-zhong-deng-dream-001","title":"菩萨的眼泪","from":"梦中灯","text":"有天我去倒水，看见她站在走廊尽头，冲着玻璃窗练习怎么笑。","href":"#read/meng-zhong-deng/dream-001/23"},{"kind":"著作","id":"meng-zhong-deng-chapter-01","title":"那把椅子","from":"梦中灯","text":"昨天下雨，椅子上有道竹篾翘了起来，他拿废纸裹了几层，怕扎着人。","href":"#read/meng-zhong-deng/chapter-01/29"},{"kind":"著作","id":"meng-zhong-deng-dream-004","title":"等我把话说完","from":"梦中灯","text":"如今他跟人说话，最怕人家低头看表。只要别人手腕一抬，他就说不下去了。","href":"#read/meng-zhong-deng/dream-004/4"},{"kind":"著作","id":"meng-zhong-deng-dream-005","title":"请进","from":"梦中灯","text":"她没想到，门外的人真会站在那儿，等她答应。","href":"#read/meng-zhong-deng/dream-005/5"},{"kind":"著作","id":"meng-zhong-deng-dream-006","title":"辫子","from":"梦中灯","text":"老头儿凑得太近，屏幕上只有一只眼睛。大家忙了半天，才让他把手机拿远了些。","href":"#read/meng-zhong-deng/dream-006/17"},{"kind":"著作","id":"meng-zhong-deng-dream-007","title":"借我一只耳朵","from":"梦中灯","text":"我俩从前做了三年同桌。上课我爱讲话，每回老师走近了，他就拿鞋尖碰碰我的脚。","href":"#read/meng-zhong-deng/dream-007/9"},{"kind":"著作","id":"meng-zhong-deng-dream-008","title":"下雨了","from":"梦中灯","text":"妈妈把手指放在儿子的头顶，很轻很轻地动了几下。","href":"#read/meng-zhong-deng/dream-008/10"},{"kind":"著作","id":"meng-zhong-deng-dream-009","title":"今天不拍照","from":"梦中灯","text":"一个嚎啕大哭的孩子，瞧见镜头上方伸出一只布兔子，嘴还张得老大，眼睛先笑了。","href":"#read/meng-zhong-deng/dream-009/33"},{"kind":"著作","id":"renjian-huayan-preface","title":"前言 在日常生活中打开一部大经","from":"在人间读华严","text":"书中若有一句话触动了你，可以多留一会儿。","href":"#read/renjian-huayan/preface/21"},{"kind":"著作","id":"renjian-huayan-ch01","title":"第一章 给所有生命留一个位置","from":"在人间读华严","text":"一个人长期只留意缺点，世界就会越来越像一张等待挑错的清单。","href":"#read/renjian-huayan/ch01/34"},{"kind":"著作","id":"renjian-huayan-ch03","title":"第三章 安住之后 向众生展开","from":"在人间读华严","text":"一个人的进步有自己的努力，也有许多可见与不可见的条件。","href":"#read/renjian-huayan/ch03/33"},{"kind":"著作","id":"renjian-huayan-ch04","title":"第四章 我们共同造成的世界","from":"在人间读华严","text":"愿若只负责开端，往往会在时间中失去支撑。","href":"#read/renjian-huayan/ch04/39"},{"kind":"著作","id":"renjian-huayan-ch06","title":"第六章 从仰望光明 到学习发光","from":"在人间读华严","text":"一个人获得信仰上的安顿，可以分享，但不必要求所有家人立即具有同样体验。","href":"#read/renjian-huayan/ch06/36"},{"kind":"著作","id":"renjian-huayan-ch08","title":"第八章 正视苦 才有离苦的路","from":"在人间读华严","text":"不能因眼前一步简单便轻视它，也不能因能够做到这一步就认为道路已经完成。","href":"#read/renjian-huayan/ch08/34"},{"kind":"著作","id":"renjian-huayan-ch09","title":"第九章 让看见的范围慢慢扩大","from":"在人间读华严","text":"一个人能够承认自己既有善意也有私心，便不必把所有精力用在证明纯洁上。","href":"#read/renjian-huayan/ch09/35"},{"kind":"著作","id":"renjian-huayan-ch12","title":"第十二章 信心怎样长成可靠的行动","from":"在人间读华严","text":"若我们只追问自己什么时候能够被看见，便容易忘记光的作用在于使别人看清道路。","href":"#read/renjian-huayan/ch12/46"},{"kind":"著作","id":"renjian-huayan-ch13","title":"第十三章 走向新的地方 不失原来的关怀","from":"在人间读华严","text":"若愿意保留定期倾听与核实的机会，成长才不只是离旧位置越来越远。","href":"#read/renjian-huayan/ch13/9"},{"kind":"著作","id":"renjian-tanjing-preface","title":"前言　在日常生活中打开《坛经》","from":"在人间读六祖坛经","text":"有些话读过一遍便记住了，有些要隔一段日子，遇见一件事，再回来读。","href":"#read/renjian-tanjing/preface/11"},{"kind":"著作","id":"renjian-tanjing-s01","title":"卖柴的人，也能成佛吗","from":"在人间读六祖坛经","text":"我们的目光急着跟随一个人去开悟，留下的人却仍然需要衣食。","href":"#read/renjian-tanjing/s01/2"},{"kind":"著作","id":"renjian-tanjing-s03","title":"听到“应无所住”的那一夜","from":"在人间读六祖坛经","text":"担负一件事，仍有具体的行动要作，有他人的处境要照顾。","href":"#read/renjian-tanjing/s03/4"},{"kind":"著作","id":"renjian-tanjing-s04","title":"师父送到河边","from":"在人间读六祖坛经","text":"明白与感恩能够并存，承担自己的修学，也没有使来路消失。","href":"#read/renjian-tanjing/s04/6"},{"kind":"著作","id":"renjian-tanjing-s07","title":"善知识能帮我们走到哪里","from":"在人间读六祖坛经","text":"书没有因为听过一遍讲解便合上，他也不再急着把页边的问号全都擦掉。","href":"#read/renjian-tanjing/s07/10"},{"kind":"著作","id":"renjian-tanjing-s08","title":"心如虚空，怎样容得下眼前的人","from":"在人间读六祖坛经","text":"一天的劳作没有让我懂得所有人的辛苦，却让那句顺口的放下不再那么轻。","href":"#read/renjian-tanjing/s08/10"},{"kind":"著作","id":"renjian-tanjing-s09","title":"佛法就在这一日之间","from":"在人间读六祖坛经","text":"我们有时在维护自己权益的同时，也顺手给整个人下了判决。","href":"#read/renjian-tanjing/s09/8"},{"kind":"著作","id":"renjian-tanjing-s10","title":"做了好事，心里还记着一笔账","from":"在人间读六祖坛经","text":"我们想知道，付出有没有被看见，也想知道自己积累到了哪里。","href":"#read/renjian-tanjing/s10/1"}]
;
function makeBoat31(lake,off){
const $=id=>lake.querySelector('#'+id),ground=off?document.createElement('canvas'):$('hills'),water=off?document.createElement('canvas'):$('water'),ctx=water.getContext('2d'),bg=ground.getContext('2d')
let W,H,line,R,seed,frame=0,now=0,anim=null,trails=[],quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
let boatX=.41,boatY=.805,select=-1,last=0,wings=0,drag=null,pulse=0
const rnd=()=>((seed=seed*16807%2147483647)-1)/2147483646
const pi=Math.PI,tau=pi*2
function grad(c,y,y2,top,bottom){const g=c.createLinearGradient(0,y,0,y2);g.addColorStop(0,top);g.addColorStop(1,bottom);return g}
function pen(c,x,y,x1,y1,color,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function dot(c,x,y,r,color,k=1){c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,r*k,0,0,tau);c.fill()}
function poly(c,points,fill){c.fillStyle=fill;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function pine(c,x,y,h,col){
 pen(c,x,y,x-1,y-h,col,Math.max(1,h*.023))
 for(let n=0;n<18;n++){const z=.14+.8*rnd(),dir=n%2?-1:1,l=(1-z*.79)*h*.3*rnd()
 const bx=x+l*dir,by=y-z*h
 pen(c,x,by,bx,by-h*.068,col,h*.012)
 for(let m=0;m<8;m++)dot(c,bx+(rnd()-.5)*h*.15,by-h*(.04+rnd()*.07),h*(.025+rnd()*.049),col,.52)
 }
}
function paint(){
 seed=173;W=off?810:lake.clientWidth;H=off?536:lake.clientHeight;R=off?2:Math.min(2,devicePixelRatio||1);if(!W||!H)return;line=.625*H
 for(const c of [bg,ctx]){c.canvas.width=W*R;c.canvas.height=H*R;c.setTransform(R,0,0,R,0,0)}
 const sx=W*(W>660?.795:.847),sy=H*(W>660?.292:.366),sr=Math.min(44,W*.053,H*.058)
 const sun=bg.createRadialGradient(sx,sy,0,sx,sy,sr*2.9);sun.addColorStop(0,'#efbb849e');sun.addColorStop(1,'#f3d89900')
 dot(bg,sx,sy,sr*2.9,sun);dot(bg,sx,sy,sr,grad(bg,sy-sr,sy+sr,'#d76f47','#efb37e'))
 for(let i=0;i<650;i++){let k=rnd()*2-1;pen(bg,sx+k*sr,sy+rnd()*sr*.82,sx+k*sr+4,sy+rnd()*sr*.82,'#fff5d810',.35)}
 const bands=['#b7bfad','#a7b9a9','#8da999','#5f8d80','#3d7167','#22574c']
 const maxH=Math.min(H*.57,W*.58)
 bands.forEach((color,j)=>{
 const baseline=line-(5-j)*H*.012
 const yAt=x=>{let a=x/W, v=a*16+j*3.1,edge=Math.pow(Math.abs(a*2-1),1.5+j*.54)
 return baseline-(.8+.19*Math.cos(v+1.2)+.13*Math.sin(v*2.6)+.058*Math.cos(v*6)+.021*Math.cos(v*19))*maxH*((.42+Math.cos(j*1.4)*.12)*edge+(5-j)*.023+.01*(6-j)*Math.cos(12*a+j*.7))}
 let pts=[];for(let i=-2;i<W+3;i+=1.6)pts.push([i,yAt(i)+rnd()*2.6])
 const g=grad(bg,baseline-maxH*.27,baseline+1,color,j===5?'#587d6b':'#e3e6d7')
 poly(bg,[[0,baseline],...pts,[W,baseline]],g)
 for(let [x,y] of pts)if(y<baseline-1){
 if(rnd()<.8)pen(bg,x,y,x+3+rnd()*10,y+(baseline-y)*rnd(),color+'4a',rnd()*1.6)
 if(j>1&&rnd()<.4)dot(bg,x,y,(j-1)*rnd()*.9,color+'af',1.4)
 if(j>=4&&rnd()<.05&&Math.abs(x/W-.5)>.34)pine(bg,x,y+3,(.25+rnd()*.9)*(j-3)*13,color+'9c')
 }
 if(j<5){bg.fillStyle=grad(bg,baseline-H*.057,baseline+6,'#fcfaee00','#f9f8eacb');bg.fillRect(0,baseline-H*.057,W,H*.057+6)}
 })
 const bx=.86*W,by=line-2,hs=Math.min(1.15,W/690)
 bg.save();bg.translate(bx,by);bg.scale(hs,hs)
 dot(bg,0,0,85,'#244d41',.059)
 for(let x=-72;x<76;x+=3)dot(bg,x,rnd()*3-2,3+rnd()*7,rnd()<.38?'#556043':'#264e3f',rnd())
 pine(bg,37,-1,69,'#254e43cf');pine(bg,61,-1,45,'#2f6152ed');pine(bg,-29,-1,23,'#37594de5')
 poly(bg,[[-18,0],[-18,-16],[28,-16],[28,0]],'#efe0c3')
 poly(bg,[[-31,-13],[-15,-19],[-7,-26],[14,-26],[22,-19],[39,-14],[23,-12],[-18,-12]],'#2b4c41')
 for(let i=0;i<5;i++){bg.fillStyle=i===2?'#534b36':'#c18146';bg.fillRect(-15+i*9,-10,6,9)}
 pen(bg,-18,-1,28,-1,'#1a453a',2)
 bg.restore()
 bg.save();bg.globalAlpha=.18;bg.translate(0,line*2);bg.scale(1,-1);bg.drawImage(ground,0,0,W,H);bg.restore()
 bg.fillStyle=grad(bg,line,H,'#dfe6db1c','#f4f4ed');bg.fillRect(0,line,W,H-line)
 for(let i=0;i<W*1.5;i++){let t=rnd(),x=rnd()*W,y=line+t*(H-line);pen(bg,x,y,x+4+rnd()*26,y,rnd()<.5?'#fdf8db92':'#50756121',.4+rnd()*.8)}
 for(let i=0;i<215;i++){let t=rnd(),x=sx+(rnd()-.5)*sr*(.95+t*3),y=line+t*t*H*.245;pen(bg,x,y,x+3+rnd()*12,y,'#d6996065',rnd()*1.7)}
 for(let i=0;i<14000;i++)dot(bg,rnd()*W,rnd()*H,rnd()*.65,'#4f533111',.75)

if(document.documentElement.classList.contains('dark')){
 // Map the painted ink densities into a cool, continuous moonlit palette.
 const scaled=bg.getImageData(0,0,ground.width,ground.height),rgb=scaled.data
 for(let i=0;i<rgb.length;i+=4){
  const y=Math.floor(i/4/ground.width)/ground.height
  const density=rgb[i+3]/255
  const l=(rgb[i]*.26+rgb[i+1]*.60+rgb[i+2]*.14)/255*density+1-density
  const air=Math.pow(Math.min(1,y/.63),1.75)
  const lakeInk=y>.624?Math.max(0,1-(y-.624)*2.5):1
  const t=Math.pow(l,2.45)
  rgb[i]=4+t*(7+31*air*lakeInk)
  rgb[i+1]=14+t*(14+60*air*lakeInk)
  rgb[i+2]=19+t*(26+52*air*lakeInk)
  rgb[i+3]=255
 }
 bg.putImageData(scaled,0,0)
 for(let i=0;i<W*.14;i++)dot(bg,rnd()*W,rnd()*line*.7,.2+rnd()*.86,'rgba(255,237,184,'+(.2+rnd()*.54)+')')
 const moon=bg.createRadialGradient(sx,sy,0,sx,sy,sr*2.9);moon.addColorStop(0,'#ffeaac85');moon.addColorStop(.4,'#ffedbb34');moon.addColorStop(1,'#ebfadd00')
 dot(bg,sx,sy,sr*2.9,moon);dot(bg,sx,sy,sr*.91,'#ffedc7')
 for(let i=0;i<5;i++)if(i!==2){bg.fillStyle='#ffa85f';bg.fillRect(bx+(-15+i*9)*hs,by-10*hs,5*hs,8*hs)}
 const lamp=bg.createRadialGradient(bx,by,0,bx,by,hs*69);lamp.addColorStop(0,'#ffb85366');lamp.addColorStop(1,'#fdb35500')
 dot(bg,bx,by,hs*69,lamp,.7)
 for(let i=0;i<W;i++){const x=rnd()*W,y=line+rnd()*(H-line);pen(bg,x,y,x+3+rnd()*23,y,rnd()<.4?'#81cfcb20':'#35738234',rnd()*1.26)}
 for(let i=0;i<235;i++){const u=rnd(),k=i%4===0,x=(k?bx:sx)+(rnd()-.5)*(k?hs*42:sr*(1+u*3)),y=line+(k?.014:0)*H+u*u*H*(k?.12:.29);pen(bg,x,y,x+3+rnd()*12,y,k?'#fbb66b74':'#fee4b943',rnd()*1.55)}
}


 draw(performance.now())
}
function ripple(x,y){trails.push([x,y,performance.now()]);if(trails.length>16)trails.shift()}
function draw(t){
 const c=ctx,v=quiet?0:t*.001;now=t
 c.clearRect(0,0,W,H)
 for(let i=0;i<(W>660?5:4);i++){
 let x=W*(W>660?.13+i*.031:.052+i*.025)+Math.sin(v*.32+i*2)*8,y=H*((W>660?.364:.284)+Math.cos(1+i*1.54)*.026)+Math.sin(v*1.8+i)*3
 const a=5.8-i*.6,b=1.6+Math.sin(v*3.2+i*1.3)*2.4
 c.beginPath();c.moveTo(x-a,y-b);c.quadraticCurveTo(x-2,y-b,x,y);c.quadraticCurveTo(x+2,y-b,x+a,y-b*.6);c.strokeStyle='#244535bb';c.lineWidth=1.35;c.stroke()
 }
 for(let i=0;i<35;i++){
 let x=W*(.794+.038*Math.sin(i*143.3+v*.54)),y=line+H*.0019*i
 pen(c,x,y,x+Math.sin(i*7+v*1.7)*17,y,'#fff5cbd9',1.5)
 }
 if(anim){
 const f=quiet?1:Math.min(1,(t-anim.start)/anim.dur),ease=f*f*(3-2*f)
 boatX=anim.x+(anim.tx-anim.x)*ease;boatY=anim.y+(anim.ty-anim.y)*ease-.018*Math.sin(f*pi)
 if(f>=1){anim=null;arrive()}
 }
 trails=trails.filter(([x,y,born])=>t-born<1800)
 if(!quiet)for(let [x,y,born] of trails){
 let u=Math.max(0,(t-born)/1800)
 for(let n=0;n<3;n++){
 let r=(.2+Math.sqrt(u))*Math.min(W*.22,132)-n*17
 if(r<=0)continue
 c.beginPath();c.ellipse(x*W,y*H,r,r*.218,0,0,tau);c.lineWidth=1.25;c.strokeStyle=(document.documentElement.classList.contains('dark')?'rgba(242,210,160,':'rgba(55,105,89,')+.5*(1-u)+')';c.stroke()
 }}
 let x=boatX*W,y=boatY*H+Math.sin(v*2)*1.4
 const scale=Math.min(1.22,W/490,H/376)
 c.save();c.translate(x,y);c.scale(scale,scale)
 dot(c,0,1,53,'#44655028',.08)
 for(let k=0;k<3;k++){
 let r=49+k*10+4*Math.cos(v*2-k*.6)
 c.beginPath();c.ellipse(0,1,r,r*.12,0,0,tau);c.strokeStyle='#54786562';c.lineWidth=.8;c.stroke()
 }
 c.rotate(.021*Math.sin(v*1.3))
 poly(c,[[-49,-23],[-18,-16],[-2,-39],[16,-17],[50,-23],[28,-1],[-27,-1]],'#ab8358')
 poly(c,[[-47,-22],[-17,-15],[-6,-4],[-27,-2]],'#c4a27b')
 poly(c,[[-17,-15],[-2,-38],[1,-9]],'#fffbea')
 poly(c,[[1,-9],[-2,-38],[19,-14]],'#d7bc89')
 poly(c,[[-48,-22],[-6,-8],[28,-2],[-27,-2]],'#f9eacc')
 poly(c,[[-27,-2],[49,-22],[28,-2]],'#fffdf1')
 pen(c,1,-9,49,-22,'#d3b78f',.7)
 c.fillStyle='#a04429';c.fillRect(21,-11,4,5);c.restore()
}
function tick(t){if(!lake.isConnected||quiet||document.hidden||!active)return;if(t-now>32)draw(t);frame=requestAnimationFrame(tick)}
function motion(){
 lake.dataset.quiet=String(quiet);cancelAnimationFrame(frame);$('motion').textContent=quiet?'开启动态':'减少动态'
 draw(performance.now());if(!quiet&&!document.hidden&&active)frame=requestAnimationFrame(tick)
}

if(off){
 quiet=true;boatX=.56;boatY=.797;paint()
 const g=off.createLinearGradient(0,0,0,715);g.addColorStop(0,'#faf8ef');g.addColorStop(.65,'#ecece1');g.addColorStop(1,'#faf8ee');off.fillStyle=g;off.fillRect(0,0,1080,720)
 off.drawImage(ground,0,0,1080,715);off.drawImage(water,0,0,1080,715);return
}
let active=true
const arrive=harborController(lake,sail)
function sail(x,y){
 arrive.start()
 const tx=Math.max(.16,Math.min(.84,x)),ty=Math.max(.715,Math.min(.89,1-62/Math.max(1,H),y))
 ripple(x,y);anim={x:boatX,y:boatY,tx,ty,start:performance.now(),dur:420+350*Math.abs(tx-boatX)}
 $('msg').textContent='小船正渡过来…'
 if(quiet||!active)draw(performance.now()+1000)
}
$('another').onclick=()=>sail(boatX<.5?.69:.31,.79)
$('play').onclick=e=>{if(!e.detail){$('another').click();return}const rect=lake.getBoundingClientRect();sail((e.clientX-rect.left)/W,(e.clientY-rect.top)/H)}
$('play').onpointermove=e=>{if(!quiet&&e.buttons===1&&performance.now()-last>75){let r=lake.getBoundingClientRect();ripple((e.clientX-r.left)/W,(e.clientY-r.top)/H);last=performance.now()}}
$('motion').onclick=()=>{quiet=!quiet;save('gentle',quiet);motion()}
quiet=read('gentle',quiet)
const observer=new IntersectionObserver(es=>{active=es[0].isIntersecting;motion()})
observer.observe(lake)
const resize=()=>{if(lake.isConnected)paint()}
window.addEventListener('resize',resize);document.addEventListener('visibilitychange',motion)
paint();motion()
window.harborRepaint=paint;window.leaveHarbor=()=>{arrive.destroy();window.harborRepaint=null;active=false;observer.disconnect();window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',motion);cancelAnimationFrame(frame)}
}
window.paintPaper31=c=>makeBoat31(null,c)

;
/* 世界晨报 · 3.1. Only the two published versions of 13 Dec are packaged.
   The original release uses the same official public route with ?edition=original.
   No credentials, account records or downloaded private documents are used. */
;(()=>{
'use strict';
const published=[{"id":"snow","title":"中东部雨雪预计持续至 15 日，局地有冻雨或冰粒","ref":"https://www.mem.gov.cn/xw/yjglbgzdt/202612/t20261212_742443.shtml"},{"id":"model-training","title":"月之暗面披露用 128 张昇腾卡完成一次模型微调验证","ref":"https://www.cctime.com/html/2026-12-12/1748324.htm"},{"id":"health-cost","title":"十国公布卫生改革承诺，塞内加尔瞄准自付比例","ref":"https://www.worldbank.org/en/news/press-release/2026/12/12/ten-countries-announce-new-compacts-to-strengthen-health-systems"},{"id":"brain-interface","title":"天津研究团队披露神经重症脑机接口研究进度","ref":"https://www1.xinhuanet.com/20261212/703e3a7830574bd7af7a963d1a6720f6/c.html"},{"id":"macau-pay","title":"内地与澳门跨境支付通拟于 14 日上线","ref":"https://www.gov.mo/zh-hant/news/1288451/"},{"id":"oil-stocks","title":"全球石油库存减少，陆上却多了油　｜　一桶油可能有两个地址","ref":"https://www.iea.org/reports/oil-market-report-december-2026"},{"id":"oil-port","title":"一艘船靠岸时","ref":""},{"id":"oil-balance","title":"少了的油都上岸了吗？","ref":"https://www.iea.org/reports/oil-market-report-december-2026"},{"id":"bookshop","title":"给两张照片，能算出多少人进过书店吗？","ref":""},{"id":"payments-watch","title":"明天能转给谁","ref":"https://www.gov.mo/zh-hant/news/1288451/"},{"id":"outlay-watch","title":"自付比例下降，家庭实付金额呢？","ref":"https://www.worldbank.org/en/news/press-release/2026/12/12/ten-countries-announce-new-compacts-to-strengthen-health-systems"},{"id":"test-watch","title":"微调完成后，再看同一道题","ref":"https://www.cctime.com/html/2026-12-12/1748324.htm"},{"id":"week-review","title":"创刊日，先留住原来的问题","ref":"https://www.stats.gov.cn/sj/fbrc/bnxxfb/"},{"id":"retail-vote","title":"剔除汽车后，中国 2026 年 11 月社会消费品零售额的同比增速，还会比整体高出至少 1 个百分点吗？","ref":"https://www.stats.gov.cn/sj/zxfb/202610/t20261019_1965614.html"},{"id":"closing","title":"留一问","ref":""}];
const original={"date":"2026-12-13","time":"14:37","no":1,"title":"份额涨了，车怎么卖少了？","lead":"11 月，国内每卖出一百辆乘用车，新能源车就占了近七十三辆。可比起去年同期，新能源车竟少卖了约八万辆。分母变了多少？","facts":["乘用车零售 171.7 万辆，同比下降 22.9%","新能源乘用车零售 124.6 万辆，同比下降 5.8%","新能源零售份额 72.6%，同比上升 13.2 个百分点"],"topics":["分母效应","汽车零售","长期照护","人工智能"],"briefs":[{"title":"多卖了，还是少卖了？","tag":"车市","text":"按乘联分会 12 月 8 日公布的数据，11 月国内乘用车零售量比 10 月多了 4.2%，比去年 11 月少了 22.9%。读到“回暖”两个字，先在旁边补上作者选的比较月份。","refs":[["乘联分会 · 11 月月报","https://cada.cn/Trends/info_91_10605.html"],["中新社 · 12 月 8 日","https://www.chinanews.com/cj/2026/12-08/10744969.shtml"]]},{"title":"石油库存减少，岸上的油却多了","tag":"能源","text":"国际能源署 12 月 11 日发布的月报里，11 月全球可观测石油库存减少 3800 万桶。把账拆开看，海上少了 9500 万桶，陆上多了 5700 万桶。要问某个港口提货方不方便，还得找到当地那一栏。","refs":[["国际能源署 · 12 月石油市场报告","https://www.iea.org/reports/oil-market-report-december-2026"]]},{"title":"谁在每天用 AI 工作？","tag":"调查","text":"经合组织 12 月 11 日发布的调查覆盖 62 个国家。在多数受调查的成员国，60% 至 75% 的成人表示使用生成式 AI。把问题改成“每天用于工作”，成员国平均约为 6%。这个比例的分母包括没有工作的人。","refs":[["经合组织 · 调查与图表","https://www.oecd.org/en/topics/policy-issues/productivity-and-long-term-growth/the-global-survey-on-ai-understanding-ai-adoption-and-use.html"],["经合组织 · 研究原文","https://www.oecd.org/en/publications/ai-adoption-is-widespread-but-still-shallow_ab2795bf-en.html"]]},{"title":"程序验算通过，谁来核对题目？","tag":"数学","text":"OpenAI 在 12 月 12 日的更新中列出 12 篇数学手稿。数学家安德鲁·萨瑟兰复核了其中与扩展黎曼猜想有关的一组形式化证明。多项程序检查通过后，他仍留了一道问题，写进程序的命题与论文声称证明的内容，是否完全一致？","refs":[["OpenAI · 手稿目录","https://github.com/openai/math/blob/main/history.md#december-12-2026"],["萨瑟兰 · 独立核查记录","https://math.mit.edu/~drew/erh/"]]},{"title":"一份新资料，里面的数字是哪一年？","tag":"健康","text":"世卫组织西太平洋区域办事处在 12 月 12 日全民健康覆盖日的资料里，提到全球有超过 21 亿人因自付医疗费用面临经济困难。这个估计对应 2022 年。摘录数字时，把年份和它写在同一行。","refs":[["世卫组织 · 全民健康覆盖日资料","https://www.who.int/westernpacific/newsroom/events/overview/item/2026/12/12/western-pacific-events/universal-health-coverage-day-2026"]]}],"feature":{"title":"出院的第二天，谁来接手？","sections":[{"title":"同一栋楼里的两种床位","text":"南京莲花社区卫生服务中心三楼，30 张床供住院治疗，35 张床供养老。新华网江苏频道 12 月 12 日记录了这里的一个细节。符合条件的老人住院时，机构暂停养老收费和长护险服务，按住院医保结算。出院后，长护险待遇从次日恢复。老人可以留在熟悉的楼里，家属少了一件难事，四处打电话找下一张床。","refs":[["新华网江苏 · 一张床的“转身”","https://js.news.cn/20261212/7beea1b444a34c3da12f28bf1d526233/c.html"]]},{"title":"三天的空档，记在谁的账上？","text":"想象一个星期五。医院通知老人可以出院，下一家照护机构说周一才有床。医院记下一次出院，照护机构记下一次入住。两张表中间隔着三天。家里谁去请假，谁来值夜，谁去借轮椅？如果只看两家机构各自完成了多少工作，这三天很容易消失。","refs":[]},{"title":"把还在等床的人也算进来","text":"报道说，南京已有 10 家社区卫生服务中心兼具基本医保和长护险定点资格，累计 184 人享受长护险待遇。这个人数能说明有人用上了服务。要知道家庭等得是否更短，还得从所有申请者算起。否则，等得最久、到统计日还没住进来的人，恰好进不了表。","refs":[["新华网江苏 · 南京社区照护案例","https://js.news.cn/20261212/7beea1b444a34c3da12f28bf1d526233/c.html"]]},{"title":"只多问两个时间","text":"如果能做一次回访，我会先问，老人哪天出院，哪天第一次有人来接手照护？再把需求相近的家庭放在一起，分别看原先就在院内的老人和从家里申请的老人。倘若前一组接得快了，后一组却等得更久，平均数就可能把一次排队顺序的变化写成全体家庭的改善。","refs":[]}]},"model":{"name":"分母效应","title":"先把百分号换回一辆辆车","text":"把 124.6 万辆新能源乘用车除以 171.7 万辆乘用车，得到约 72.6%。再倒推去年同期，124.6 除以 0.942，约为 132.3 万辆。总量用 171.7 除以 0.771，约为 222.7 万辆。这样算出的去年份额约为 59.4%。新能源车少卖了约 7.7 万辆，整个市场却少卖了约 51 万辆。分母缩得更快，份额就会上升。上年数按本期已取整的同比数据估算，与去年首次发布的数值略有出入。","refs":[["中新社 · 11 月零售量与份额","https://www.chinanews.com/cj/2026/12-08/10744969.shtml"],["证券时报 · 乘联分会数据","https://www.stcn.com/article/detail/4371473.html"],["人民网 · 2025 年同期首发数据","https://finance.people.com.cn/n1/2025/1209/c1004-40620500.html"]]},"signals":[{"title":"车行的库存能卖多久？","text":"中国汽车流通协会 12 月 10 日公布的 11 月经销商综合库存系数是 1.59。算法是月末库存量除以当月销量。假如一家店库存没变，销量下降两成，这个系数也会升高四分之一。下个月再看，最好同时找出库存和销量。","refs":[["中国汽车流通协会 · 经销商库存调查","https://cada.cn/Data/info_85_10608.html"]]},{"title":"自付比例降了，账单会更便宜吗？","text":"世界银行 12 月 12 日的资料提到，塞内加尔希望把个人自付占卫生支出的比例降低 5 个百分点。试算一笔假设的家庭账。总费用从 1000 元涨到 1500 元，自付比例从 30% 降到 25%，自己付的钱却从 300 元升到 375 元。判断负担还要看实际支出和收入。","refs":[["世界银行 · 卫生筹资资料","https://www.worldbank.org/en/news/press-release/2026/12/12/ten-countries-announce-new-compacts-to-strengthen-health-systems"]]},{"title":"哪一次课教得更好？","text":"拿一道假设的课堂题试试。上期 100 人听课，60 人答对。这期 50 人听课，40 人答对。正确率从 60% 升到 80%，答对的人少了 20 个。要比较教学效果，开课前也测一遍，再看每班原先不会的人中有多少学会了。","refs":[]}],"quiz":{"question":"剔除汽车后，中国 2026 年 11 月社会消费品零售额的同比增速，还会比整体高出至少 1 个百分点吗？","due":"2026-12-15","yes":"9 月整体同比增长 1.1%，剔除汽车后增长 3.9%，相差 2.8 个百分点。10 月两项分别为 0.4% 和 2.5%，相差 2.1 个百分点。11 月乘用车零售量仍明显下滑。","no":"乘联分会数的是乘用车卖了多少辆，社零统计看的是卖了多少钱。若高价车型占比上升，或其他商品销售走弱，这个差距可能继续收窄。","verdict":"创刊号的判断是会，主观把握七成。国家统计局计划于 12 月 15 日 10 时发布数据。取首次公布的 11 月单月同比，用剔除汽车后的增速减去整体增速。差值达到 1 个百分点就判为会，低于 1 就判为不会。若没有可比数据，暂缓判定。12 月 20 日回看。","refs":[["国家统计局 · 9 月社零","https://www.stats.gov.cn/sj/zxfb/202610/t20261019_1965614.html"],["国家统计局 · 10 月社零","https://www.stats.gov.cn/sj/zxfb/202611/t20261116_1965839.html"],["国家统计局 · 发布日程","https://www.stats.gov.cn/sj/fbrc/bnxxfb/"],["乘联分会 · 11 月车市","https://cada.cn/Trends/info_91_10605.html"]]},"closing":"如果报表上只能留一个数字，你会选哪一个？它又会让你看不见谁？","reviews":[],"month":[]};
const FIRST='2026-12-13', HOST='https://www.hehuaqing.com/morning/', mine=HOST+'mine/';
const routes={front:'头版',read:'深读',model:'思维',watch:'追踪',question:'判断',studio:'手记',library:'往期'};
const choices=['会','不会','还看不清'];
const tag=d=>/^20\d\d-\d\d-\d\d$/.test(d);
const is=b=>!!(b&&tag(b.date)&&Array.isArray(b.sections));
const issueList=()=>HHQNEWS.filter(is).sort((a,b)=>b.date.localeCompare(a.date));
const lookup=d=>issueList().find(b=>b.date===d);
const digest=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.codePointAt(0),16777619);return (h>>>0).toString(36)};
const refKey=s=>s.refs?.[0]?.url||s.url||'';
const keyOK=v=>typeof v==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,90}$/.test(v);
function sid(b,i){
 const s=b.sections[i];if(!s)return '';
 if(keyOK(s.id))return s.id;
 const row=b.date===FIRST&&published.find(p=>p.title===s.title);
 if(row)return row.id;
 const ref=refKey(s),same=ref&&published.filter(p=>p.ref===ref);
 if(b.date===FIRST&&same?.length===1&&b.sections.filter(t=>refKey(t)===ref).length===1)return same[0].id;
 return 'item-'+digest([s.group,ref,s.title].join('|'));
}
const identify=b=>b.sections.forEach((s,i)=>{if(!keyOK(s.id)&&Object.isExtensible(s))s.id=sid(b,i)});
for(const b of issueList())identify(b);
const issueURL=b=>HOST+b.date+'/';
const href=(b,i=0)=>is(b)&&b.sections[i]?'#news/'+b.date+'/'+sid(b,i):'#world/library';
function zone(s){
 const g=s?.group||'';
 return /^今日深读|^深读/.test(g)?'read':/^每日思维|^思维/.test(g)?'model':/接下来|追踪|复盘|回望|更正|核验/.test(g)?'watch':/判断/.test(g)?'question':/收尾/.test(g)?'studio':'front';
}
const byGroup=(b,k)=>b.sections.map((s,i)=>({s,i,id:sid(b,i)})).filter(({s})=>zone(s)===k);
const path=(b,k='front')=>'#world/'+k+'/'+b.date;
const back=(b,i)=>path(b,zone(b.sections[i]));
const num=b=>String(b.number??b.no??'').padStart(3,'0');
const fullDate=d=>d.replace('-',' 年 ').replace('-',' 月 ')+' 日';
const dayNow=()=>new Date(Date.now()+28800000).toISOString().slice(0,10);
const version=b=>String(b.rev||digest(JSON.stringify(b.sections.map(s=>[s.title,s.paragraphs]))));
const stamp=()=>new Date().toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false});
const follow=d=>'world31.'+d;
const group=(t,c)=>'<div class="w-group"><h2>'+esc(t)+'</h2>'+c+'</div>';
const ext=(url,text)=>'<a target="_blank" rel="noreferrer noopener" href="'+esc(url)+'">'+esc(text)+icon('arrow-up-right',14)+'</a>';
const jump=(url,text)=>'<a href="'+esc(url)+'">'+esc(text)+icon('arrow-narrow-right',17)+'</a>';
const button=(doIt,t,ic='',attrs='')=>'<button type="button" data-w="'+esc(doIt)+'" '+attrs+'>'+(ic?icon(ic,17):'')+'<span>'+esc(t)+'</span></button>';
const msg='<span class="w-msg" aria-live="polite" role="status"></span>';
const diagnostic=(text)=>'<section class="wrap w31 w-failure"><h1>世界晨报</h1><p>'+esc(text)+'</p>'+jump('#world/library','查找日期与期号')+jump('/morning/','读最新一期')+'</section>';
const status=(el,text)=>{const notice=el?.querySelector('.w-msg');if(notice)notice.textContent=text;else toast(text)};
function locate(a,b,c){
 const old=/^\d+$/.test(a??'');
 const day=old?FIRST:a,id=old?published[Number(a)]?.id:b,n=old?b:c;
 const book=lookup(day);
 if(!book||!keyOK(id)||old&&c!=null)return null;identify(book);
 const ids=book.sections.map((_,i)=>sid(book,i));
 const i=ids.indexOf(id);
 if(i<0||ids.lastIndexOf(id)!==i)return null;
 return {book,i,n};
}
function canonical(h){
 if(typeof h!=='string'||!/^#news\//.test(h))return null;
 const parts=h.split('/').slice(1);if(parts.length>3)return null;
 const found=locate(...parts);if(!found)return null;
 const {book,i,n}=found;
 if(n!=null&&!/^[0-9]+$/.test(n))return null;
 return href(book,i)+(n!=null?'/'+n:'');
}
let currentIssue=null,controller=null,articleNow=null;
function resolve(a,b,c){
 const loc=locate(a,b,c);articleNow=null;
 if(!loc)return diagnostic('没有找到这篇原稿。原链接保留在地址栏，换期后不会跳到同一序号的另一篇。');
 const {book,i,n}=loc;
 if(n!=null&&(!/^[0-9]+$/.test(n)||Number(n)>=book.sections[i].paragraphs.length))return diagnostic('段落地址不完整，请在原期目录查找。');
 articleNow={book,i};
 return article(book,i,n);
}
function record(b){
 const data=read(follow(b.date),{});
 const valid=data&&typeof data==='object'&&(!data.date||data.date===b.date);
 const state=valid?data:{};
 return {date:b.date,number:b.number,edition:version(b),title:b.title,answers:[],watch:[],checks:[],note:'',review:'',...state,
  answers:Array.isArray(state.answers)?state.answers.filter(x=>x&&choices.includes(x.choice)):[],
  watch:Array.isArray(state.watch)?state.watch.filter(keyOK):[],
  checks:Array.isArray(state.checks)?state.checks.filter(x=>x&&keyOK(x.id)&&typeof x.text==='string'):[]};
}
const paused=()=>read('world31.paused',false)===true;
function change(b,fn,at){
 if(paused()){status(at,'本机保存已暂停。可在手记页重新开启。');return false}
 const r=record(b);
 fn(r);r.date=b.date;r.edition=version(b);r.time=Date.now();
 if(!save(follow(b.date),r)||read(follow(b.date),null)?.time!==r.time){status(at,'没有写入本机，请检查浏览器权限。');return false}
 return true;
}
function refs(s){
 const links=(s.refs||[]).filter(t=>typeof t.url==='string'&&/^https:\/\//.test(t.url));
 if(!links.length)return '';
 return '<div class="w-ref"><span>出处</span>'+links.map(t=>ext(t.url,t.title)).join('')+'</div>';
}
const paragraphs=s=>s.paragraphs.map((p,n)=>'<p class="w-copy" data-wn="'+n+'">'+esc(p)+'</p>').join('');
const quoted=(b,{i,s,id},body=paragraphs(s))=>'<div data-wid="'+esc(id)+'">'+body+refs(s)+'<div class="w-line">'+jump(href(b,i),'读原文与摘录')+button('take/'+i,'摘到手记','pencil')+'</div></div>';
const mark=()=>'<svg class="w-sun" role="presentation" viewBox="0 0 72 58"><path fill="var(--red)" d="M17 28a19 19 0 1 1 38 0q-11 0-19 4-9-4-19-4"/><g stroke="currentColor" stroke-width="1.25" fill="none">'+Array.from({length:8},(_,i)=>'<path d="M'+(3+i*1.8)+' '+(31+i*2.8)+'q'+(17-i)+' -5 '+(33-i*1.8)+' 2q'+(16-i)+' -7 '+(33-i*1.8)+' -2"/>').join('')+'</g></svg>';
const splitTitle=s=>String(s.title).split('　｜　').at(-1);
function top(b,k){
 const stampDay='星期'+'日一二三四五六'[new Date(b.date+'T00:00Z').getUTCDay()];
 const initial=k==='original',isLatest=b.date===issueList()[0].date;
 const edition=initial?'创刊初版':b.date===FIRST?'创刊号':b.edition||'晨读';
 const stale=(b.date!==dayNow()||!isLatest||initial)?'<div class="w-note">'+(initial?'创刊初版留档':isLatest?'最近一期':'往期')+' · '+esc(b.date)+'　'+(initial||!isLatest?jump('/morning/','读最新一期'):'')+'</div>':'';
 return '<header class="w-head"><div class="w-paper"><div><strong>'+fullDate(b.date)+'</strong><small>'+stampDay+'</small></div><a href="'+path(b)+'" aria-label="世界晨报头版">'+mark()+'<div><small>何华清的</small>世界晨报</div></a><div><strong>第 '+esc(num(b))+' 期　'+esc(edition)+'</strong><small>北京时间 '+esc(initial?original.time:b.time)+' 截稿</small></div></div>'+
 '<div class="w-editions"><a href="'+path(b)+'" '+(k!=='mine'?'aria-current="page"':'')+'>公开晨报</a><a href="'+path(b,'mine')+'" '+(k==='mine'?'aria-current="page"':'')+'>'+icon('lock',15)+'我的晨报</a></div></header>'+
 '<nav class="w-nav" aria-label="晨报栏目">'+Object.entries(routes).map(([key,label])=>'<a href="'+path(b,key)+'" '+(key===k?'aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>'+stale;
}
function bar(b,k){
 return '<div class="w-tools"><div>'+button('listen','听晨报','headphones')+button('stop','停止','','hidden')+button('directory','目录','list')+'</div><div>'+button('scale','字号','text-size')+button('share','分享','share')+'</div></div><div class="w-audio" aria-live="polite"></div>';
}
function footer(b,k){
 const seq=Object.keys(routes),n=seq.indexOf(k),to=seq[n+1]||'front',issues=issueList(),i=issues.findIndex(x=>x.date===b.date);
 return '<footer class="w-finish"><div>'+jump(path(b,to),'接着读 · '+routes[to])+'<a href="'+path(b)+'">回头版 ↑</a></div><p>本期文字由 AI 辅助生成。资料见各篇出处，外部网页需联网。</p><div>'+(issues[i+1]?jump(path(issues[i+1]),'上一期'):'')+ext(issueURL(b)+(k==='original'?'?edition=original':''),'官网本期')+(issues[i-1]?jump(path(issues[i-1]),'下一期'):'')+'</div></footer>';
}
function issueFavorite(b){
 const stored=read('fav',[]);
 return button('keep',Array.isArray(stored)&&stored.some(x=>x.href===path(b))?'已收藏本期':'收藏本期','bookmark');
}
function front(b){
 const rows=byGroup(b,'front'),first=rows[0];if(!first)return '<p>本期没有头版稿件。</p>';
 const last=read('last.news.'+b.date,null);
 const cont=last?.href&&canonical(last.href)?.startsWith('#news/'+b.date+'/')?jump(canonical(last.href),'接着读 · '+last.title):'';
 const tag=s=>String(s.group).replace(/^头版\s*·?\s*/,'');
 const lead=first.s;
 return '<div class="w-intro"><h2>'+(rows.length===5?(b.date===dayNow()?'今日五件事':'本期五件事'):'本期速读')+'<small>一分钟速读</small></h2>'+button('all','展开全部','plus','aria-expanded="false"')+'</div>'+
 '<div class="w-front"><article class="w-lead"><div class="w-index"><i>01</i>'+esc(tag(lead))+'</div><h1><a href="'+href(b,first.i)+'">'+esc(lead.title).replace(/(\d+) 日/g,'$1&nbsp;日')+'</a></h1>'+button('head-more','展开头条','plus','aria-expanded="false" aria-controls="w-brief"')+'<div id="w-brief">'+quoted(b,first)+'</div></article><div class="w-bites">'+
 rows.slice(1).map(({s,i,id},j)=>'<details><summary><span class="w-index"><i>'+pad(j+2)+'</i>'+esc(tag(s))+'</span><span>'+esc(s.title)+'</span><b></b></summary>'+quoted(b,{s,i,id})+'</details>').join('')+'</div><div class="w-reading">'+issueFavorite(b)+cont+msg+'</div></div>'+
 '<div class="w-extra">'+['read','model','question'].map(g=>{const s=byGroup(b,g)[0]?.s;return s?'<a href="'+path(b,g)+'"><small>'+routes[g]+'　↗</small>'+esc(s.title.split('　｜　')[0])+'</a>':''}).join('')+'</div>';
}
function oil(b){
 if(b.date!==FIRST||!b.sections.some(s=>sid(b,b.sections.indexOf(s))==='oil-stocks'))return '';
 return '<figure class="w-oil"><figcaption>11 月，油去了哪里？</figcaption><small>与 10 月相比　／　万桶</small><div class="w-steps">'+[['海上','−9,500'],['陆上','约 +5,700'],['合计','−3,800']].map(([s,n],i)=>'<div><label>'+s+'</label><span><i style="width:'+([58,34.8,23.2][i])+'%"></i></span><b>'+n+'</b></div>').join('')+'</div><p>陆上增量由总库存变化减去海上库存变化推算。</p></figure>';
}
function model(b){
 if(b.date!==FIRST||!b.sections.some((s,i)=>sid(b,i)==='bookshop'))return '';
 return '<section class="w-calc"><h3>替书店数一数</h3><p>从 20 人到 30 人。假设这一小时离店的人数不同，会有多少人进店？</p><label>离店　<output id="w-out">40</output> 人<input id="w-flow" type="range" min="0" max="90" step="1" value="40"></label><strong aria-live="polite">进店 <output id="w-in">50</output> 人　净增 10 人</strong>'+button('reset-flow','恢复原值')+'</section>';
}
function feature(b,k){
 const rows=byGroup(b,k);if(!rows.length)return '<p>本期没有这一栏。</p>';
 const title=k==='read'?rows[0].s.title.split('　｜　')[0]:rows[0].s.group;
 return '<div class="w-col"><small class="w-over">'+(k==='read'?'今日深读':'每日思维')+'</small><h1>'+esc(title)+'</h1>'+rows.map((x,m)=>'<article>'+(title!==splitTitle(x.s)?'<h2>'+esc(splitTitle(x.s))+'</h2>':'')+quoted(b,x)+(!m?(k==='read'?oil(b):model(b)):'')+'</article>').join('')+'</div>';
}
const logRows=(rows,render)=>rows.map((r,i)=>'<div class="w-log"><small>'+esc(r.at)+'</small>'+render(r,i)+'</div>').join('');
function tracking(b){
 const r=record(b),rows=byGroup(b,'watch');
 return '<div class="w-col"><small class="w-over">换一个角度</small><h1>接下来，看什么？</h1>'+rows.map(x=>{
  const {s,id}=x,active=r.watch.includes(id),updates=r.checks.filter(c=>c.id===id);
  return '<article><small>'+esc(s.group)+'</small><h2>'+esc(s.title)+'</h2>'+quoted(b,x)+'<div class="w-card" data-track="'+esc(id)+'">'+button('track/'+id,active?'已追踪 · 取消':'追踪这件事','bookmark','aria-pressed="'+active+'"')+
  '<div class="w-follows">'+logRows(updates,u=>'<p>'+esc(u.text)+'</p>')+'</div><div class="w-add" '+(active?'':'hidden')+'><label>新证据或进展<textarea rows="2" maxlength="1200" placeholder="记录消息日期、出处和变化"></textarea></label>'+button('evidence/'+id,'记下进展','plus')+'</div>'+msg+'</div></article>'
 }).join('')+jump(path(b,'question'),'去写本期判断')+'</div>';
}
const closed=q=>!!q.result||!tag(q.due)||dayNow()>=q.due;
const analysis=(b,x)=>'<div class="w-analysis" tabindex="-1"><h2>编辑判断</h2>'+quoted(b,x,x.s.paragraphs.map((p,i)=>i%2?'<p class="w-copy" data-wn="'+i+'">'+esc(p)+'</p>':'<h3>'+esc(p)+'</h3>').join(''))+'</div>';
const revealed=new Set();
function decisions(b){
 const x=byGroup(b,'question')[0];
 if(!x)return '<p>本期暂无判断题。</p>';
 const q=x.s,r=record(b),done=closed(q),seen=done||revealed.has(b.date)||!!r.answers.length||!!r.revealed;
 const old=r.answers.at(-1);
 return '<div class="w-col w-judge"><small class="w-over">'+(done?'回到当初的判断':'先想三十秒')+'</small><h1>'+esc(q.title)+'</h1>'+
 '<p class="w-fine">'+(done?'本题已截止，不能补写初判。':'北京时间 '+esc(q.due)+' 零时截止。答案和理由仅在本机保存。')+'</p>'+
 '<div class="w-old">'+logRows(r.answers,(a,i)=>'<h3>'+(i===0?'初判':'修订 '+i)+'　'+esc(a.choice)+(a.confidence==null?'':' · '+esc(a.confidence)+'%')+'</h3>'+(a.question&&a.question!==q.title?'<small>当时的问题　'+esc(a.question)+'</small>':'')+(a.afterReading?'<small>读过分析后作答</small>':'')+'<p>'+esc(a.reason)+'</p>')+'</div>'+
 (done?'<section class="w-card"><h3>核验结果</h3><p>'+esc(q.result?.text||'这期尚未收录可核实的结果。请先核对出处，再写下复盘。')+'</p>'+refs(q.result||{})+'</section>':
 '<section class="w-card" id="w-answer"><div role="group" aria-label="我的判断" class="w-pick">'+choices.map((t,i)=>button('pick/'+i,t,'','aria-pressed="'+(old?.choice===t)+'"')).join('')+'</div><label>把握程度　<input id="w-confidence" type="number" min="0" max="100" step="1" inputmode="numeric" placeholder="选填" value="'+esc(old?.confidence??'')+'"> %</label>'+
 '<label>'+(old?'修订理由':'一句理由或一条反证')+'<textarea id="w-reason" maxlength="500" rows="3" placeholder="'+(old?'哪里改变了你的看法？':'写下此刻的想法（选填）')+'"></textarea></label><div class="w-line">'+button('vote',old?'保存更新':'提交判断','check','class="w-solid"')+(seen?'':button('reveal','跳过，先读分析'))+'</div>'+msg+'</section>')+
 '<div id="w-analysis" '+(seen?'':'hidden')+'>'+analysis(b,x)+'</div><div class="w-tail">'+jump(path(b,'studio'),'本期手记与复盘')+'</div></div>';
}
const categories=['未分类','摘录','反方证据','思维方法','复盘与修正','行动灵感'];
const drafts=new Map();
function studio(b){
 const r=record(b),ask=byGroup(b,'studio')[0],draft=drafts.get(b.date),first=r.answers[0],last=r.answers.at(-1);
 const notes=issueList().map(book=>({book,data:record(book)})).filter(({data:r})=>r.answers.length||r.note||r.review||r.watch.length||r.checks.length);
 return '<div class="w-col"><small class="w-over">'+esc(b.date)+'　／　本期手记</small><h1>留下今天的一问</h1>'+
 (ask?'<blockquote>'+esc(ask.s.paragraphs.join(''))+'</blockquote>':'')+
 '<section class="w-card" id="w-notes">'+(draft?'<p>'+(draft.href?'摘录已放入草稿':'草稿还未保存')+'，保存后再离开。</p>':'')+
 '<label>手记分类<select id="w-category">'+categories.map(k=>'<option '+(k===(draft?.category||(draft?.href?'摘录':r.category))?'selected':'')+'>'+k+'</option>').join('')+'</select></label><label>我的手记<textarea id="w-note" maxlength="12000" rows="6" placeholder="哪件事值得留到明天再看？">'+esc(draft?.text??r.note)+'</textarea></label>'+
 (draft?.href||r.quote?.href?jump(canonical(draft?.href||r.quote?.href)||path(b),'回到原文'):'')+
 '<div class="w-line">'+button('save-note','保存手记','device-floppy','class="w-solid"')+button('clear-note','清除本期手记')+'</div>'+msg+'</section>'+
 '<section class="w-card" id="w-review"><h2>把原判断放回桌上</h2>'+
 (first?'<p>初判　'+esc(first.choice)+'　'+esc(first.reason)+'</p>'+(last!==first?'<p>最近一次　'+esc(last.choice)+'　'+esc(last.reason)+'</p>':''):'<p>本机还没有这期的判断。</p>')+
 '<div class="w-line">'+jump(path(b,'question'),'对照完整判断')+jump(path(b,'watch'),'查看追踪 · '+r.watch.length)+'</div><label>本期复盘<textarea id="w-review-text" rows="5" maxlength="6000" placeholder="新证据支持了什么？哪一步需要修正？">'+esc(r.review)+'</textarea></label>'+button('save-review','保存复盘','check','class="w-solid"')+msg+'</section>'+
 group('按期回看',notes.map(({book,data})=>'<div class="w-log">'+jump(path(book,'studio'),book.date+' · '+book.title)+'<p>判断 '+data.answers.length+' 次　追踪 '+data.watch.length+' 项　'+(data.review?'已有复盘':'尚未复盘')+'</p></div>').join('')||'<p>写下第一条记录后，可以在这里按期查阅。</p>')+
 '<section class="w-card"><h3>本机记录</h3><p>手记、判断和追踪只保存在当前浏览器。请在共用设备上留意隐私。</p><div class="w-line">'+button('export','导出晨报记录','download')+button('pause',paused()?'恢复本机保存':'暂停本机保存')+button('delete','删除本期记录')+'</div>'+msg+'</section></div>';
}
const filters={q:'',date:'',sort:'desc'};
function catalogRows(){
 const terms=filters.q.toLowerCase().trim().split(/\s+/);
 const list=issueList().filter(b=>(!filters.date||b.date===filters.date)&&terms.every(q=>[b.date,b.title,num(b),...(b.topics||[]),...b.sections.flatMap(s=>[s.title,s.group,...s.paragraphs])].join(' ').toLowerCase().includes(q)));
 if(filters.sort==='asc')list.reverse();
 return list.map(b=>'<div class="w-hit"><a href="'+path(b)+'"><small>'+b.date+'　／　第 '+esc(num(b))+' 期</small><h3>'+esc(b.title)+'</h3></a><div class="w-line">'+jump(path(b,'question'),'回看判断')+jump(path(b,'studio'),'本期手记')+'</div></div>').join('')||'<p>没有找到这一期，试试另一个日期或关键词。</p>';
}
function library(b){
 return '<div class="w-col"><small class="w-over">日期 · 主题 · 思维模型</small><h1>翻阅往期</h1>'+
 '<div class="w-search"><input id="w-q" type="search" aria-label="搜索日期、期号或正文" placeholder="搜索日期、期号或正文" value="'+esc(filters.q)+'"><input id="w-date" type="date" aria-label="按日期查找" value="'+esc(filters.date)+'"></div><div class="w-line w-tags">'+button('reset','全部')+(b.topics||[]).map((x,i)=>button('tag/'+i,x)).join('')+button('sort',filters.sort==='desc'?'从新到旧 ↓':'从旧到新 ↑')+'</div><div id="w-hits" aria-live="polite">'+catalogRows()+'</div>'+
 (lookup(FIRST)?'<div class="w-hit"><small>同一期的另一版</small>'+jump('#world/original/'+FIRST,'创刊初版 · '+original.title)+'</div>':'')+'</div>';
}
const originalText=s=>'<article><h3>'+esc(s.title)+'</h3><p class="w-copy">'+esc(s.text)+'</p>'+refs({refs:(s.refs||[]).map(([title,url])=>({title,url}))})+'</article>';
function chart(totals=false){
 return [[2025,59.4,132.3,222.7],[2026,72.6,124.6,171.7]].map(([y,p,n,total])=>'<div class="w-market"><span>'+y+' 年 11 月</span><strong>'+(totals?n+' / '+total+' 万辆':p+'%')+'</strong><div style="width:'+(totals?100*total/222.7:100)+'%"><i style="width:'+p+'%"></i></div></div>').join('');
}
function firstEdition(b){
 if(b.date!==FIRST)return diagnostic('该日期没有创刊初版。');
 const j=original;
 return '<div class="w-col"><small class="w-over">创刊初版 · 汽车零售</small><h1>'+esc(j.title)+'</h1><p class="w-copy">'+esc(j.lead)+'</p><div class="w-card">'+j.facts.map(f=>'<p>'+esc(f)+'</p>').join('')+
 '<div class="w-line">'+button('ratio','看份额','','aria-pressed="true"')+button('total','看销量','','aria-pressed="false"')+'</div><div id="w-chart" aria-live="polite">'+chart()+'</div><small>深色为新能源，浅色为其他乘用车。上年数据由同比倒推，取近似值。</small></div>'+
 group('世界短札',j.briefs.map(originalText).join(''))+group(j.feature.title,j.feature.sections.map(originalText).join(''))+group(j.model.name,originalText(j.model))+
 '<section class="w-calc"><h3>如果你是店长</h3><p>固定新能源销量 124.6 万辆，只改变总量。</p><label>乘用车总量　<output id="w-den-out">171.7</output> 万辆<input type="range" min="124.6" max="300" step="0.1" value="171.7" id="w-den"></label><strong aria-live="polite">新能源份额　<output id="w-ratio">72.6%</output></strong>'+button('reset-den','恢复原值')+'</section>'+
 group('接下来，看什么？',j.signals.map(originalText).join(''))+group('当日判断','<p>'+esc(j.quiz.question)+'</p>'+'<details class="w-past"><summary>查看初版编辑判断</summary>'+[j.quiz.yes,j.quiz.no,j.quiz.verdict].map(t=>'<p class="w-copy">'+esc(t)+'</p>').join('')+refs({refs:(j.quiz.refs||[]).map(([title,url])=>({title,url}))})+'</details>'+jump(path(b,'question'),'对照同日判断与核验方法'))+'<blockquote>'+esc(j.closing)+'</blockquote></div>';
}
function gate(b){
 return '<div class="w-col"><small class="w-over">独立账号权限</small><h1>我的晨报</h1><p class="w-copy">请到官网登录并验证晨报权限。私人晨读的阅读资格不能代替晨报授权。</p><p>请在官网选择 '+b.date+' 这一期。若没有权限或登录已过期，可在这里继续阅读公开版。</p><div class="w-line">'+ext(mine,'去官网验证')+jump(path(b),'继续读公开晨报')+'</div></div>';
}
function page(a='front',d){
 articleNow=null;
 if(tag(a)){const day=a;a=d||'front';d=day}
 const b=d?lookup(d):issueList()[0];
 if(!b)return diagnostic('暂未收录这一天的公开晨报。');
 identify(b);
 const k=({archive:'library',tracking:'watch',judge:'question',judgment:'question',notes:'studio',deep:'read',thinking:'model'})[a]||a||'front';
 const build={front,read:feature,model:feature,watch:tracking,question:decisions,studio,library,mine:gate,original:firstEdition};
 if(!Object.hasOwn(build,k))return diagnostic('没有找到这一栏。');
 currentIssue={b,k};
 return '<section class="w31 wrap" data-day="'+b.date+'" data-zone="'+k+'" style="--w-size:'+([0,1,2].includes(read('world31.size',0))?read('world31.size',0):0)+'">'+top(b,k)+bar(b,k)+'<div class="w-body">'+build[k](b,k)+'</div>'+footer(b,k)+'</section>';
}
let sound=null;
function stop(){
 if(!sound)return;
 const {node}=sound;sound=null;clearTimeout(node._wTimer);
 window.speechSynthesis?.cancel();
 const btn=node.querySelector('[data-w=listen] span');
 if(btn)btn.textContent='听晨报';
 const end=node.querySelector('[data-w=stop]');if(end)end.hidden=true;
 const d=node.querySelector('.w-audio');if(d)d.textContent='';
}
function listen(node,b,k){
 const msg=node.querySelector('.w-audio'),btn=node.querySelector('[data-w=listen] span');
 const synth=window.speechSynthesis;
 if(!synth||!window.SpeechSynthesisUtterance){msg.textContent='此浏览器没有可用的朗读功能。';return}
 if(sound){
  if(sound.paused){synth.resume();sound.paused=false;btn.textContent='暂停'}
  else{synth.pause();sound.paused=true;btn.textContent='继续听'}
  return;
 }
 const words=k==='original'?[original.title,original.lead,...Array.from(node.querySelectorAll('.w-body article h3,.w-body article p'),el=>el.textContent),original.closing]:
 ['何华清的世界晨报。'+fullDate(b.date)+'。',...b.sections.flatMap(s=>zone(s)==='question'?[s.title]:[s.title,...s.paragraphs])];
 audio?.pause();
 const run=sound={node,paused:false,i:0};
 const error=()=>{if(sound===run){stop();msg.textContent='设备朗读暂不可用，请检查本机中文语音。'}};
 const next=()=>{
  if(run!==sound)return;
  if(run.i>=words.length){stop();msg.textContent='本期朗读结束。';return}
  const u=run.voice=new SpeechSynthesisUtterance(words[run.i++]);
  u.lang='zh-CN';u.rate=.96;
  u.onerror=error;u.onend=next;
  u.onstart=()=>{if(sound===run){clearTimeout(node._wTimer);msg.textContent='正在朗读　'+run.i+' / '+words.length}};
  clearTimeout(node._wTimer);
  node._wTimer=setTimeout(()=>{if(sound===run&&!run.paused)error()},6500);
  try{synth.speak(u)}catch{error()}
 };
 btn.textContent='暂停';msg.textContent='正在准备朗读…';node.querySelector('[data-w=stop]').hidden=false;next();
}
function share(b,k){
 const url=issueURL(b)+(k==='original'?'?edition=original':''),title='何华清的世界晨报 · '+b.date;
 popup('分享公开晨报','<div class="w-share"><p>'+esc(title)+'</p><h3>'+esc(k==='original'?original.title:b.title)+'</h3><p>只分享官网本期公开链接，不包含你的记录。</p><input readonly aria-label="官网链接" value="'+esc(url)+'"><div class="w-line">'+button('copy','复制链接','share')+(navigator.share?button('send','系统分享'):'')+'</div>'+msg+'</div>');
 const panel=box.querySelector('.w-share');
 panel.querySelector('[data-w=copy]').onclick=async()=>{
  try{await navigator.clipboard.writeText(url);status(panel,'已复制本期公开链接。')}
  catch{const f=panel.querySelector('input');f.focus();f.select();status(panel,'未能自动复制，请复制选中的链接。')}
 };
 const send=panel.querySelector('[data-w=send]');
 if(send)send.onclick=async()=>{try{await navigator.share({url,title})}catch(e){if(e.name!=='AbortError')status(panel,'未能打开系统分享，请复制链接。')}};
}
function directory(b,k){
 if(k==='original'){
  const targets=Array.from(document.querySelectorAll('.w-col :is(h1,h2,h3,blockquote)'));
  popup('创刊初版 · 目录','<div class="chapterlist" id="w-orig-dir">'+targets.map((el,i)=>button('jump/'+i,el.textContent,'chevron-right')).join('')+'</div>','drawer');
  box.querySelector('#w-orig-dir').onclick=e=>{
   const item=e.target.closest('button');if(!item)return;
   const target=targets[+item.dataset.w.split('/')[1]];
   if(!target)return;
   box.close();target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'});
  };return;
 }
 popup('本期目录 · '+num(b),'<input type="search" id="w-find" aria-label="在本期目录查找" placeholder="找标题、关键词或栏目"><div class="chapterlist" id="w-directory"></div>','drawer');
 const f=box.querySelector('#w-find'),list=box.querySelector('#w-directory');
 function show(){
  const q=f.value.trim().toLowerCase();
  list.innerHTML=b.sections.map((s,i)=>[s.title,s.group,...s.paragraphs].join(' ').toLowerCase().includes(q)?
   '<a href="'+(zone(s)==='question'?path(b,'question'):href(b,i))+'"><small>'+pad(i+1)+'</small><span>'+esc(s.title)+'</span>'+icon('chevron-right',16)+'</a>':'').join('')||'<p>本期没有匹配文字。</p>';
 }
 f.oninput=show;show();f.focus();
}
function setup(node,b,k,signal){
 const one=s=>node.querySelector(s),all=s=>Array.from(node.querySelectorAll(s)),body=one('.w-body');
 function redraw(anchor,notice){
  body.innerHTML=({watch:tracking,question:decisions,studio})[k](b);
  const target=one(anchor);
  if(!target)return;
  if(notice)status(target,notice);
  target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});
 }
 function syncAll(){
  const rs=all('.w-bites details'),v=rs.every(t=>t.open)&&(!one('[data-w=head-more]').offsetWidth||one('[data-w=head-more]').getAttribute('aria-expanded')==='true');
  const el=one('[data-w=all]');if(el){el.setAttribute('aria-expanded',String(v));el.innerHTML=icon(v?'minus':'plus',17)+'<span>'+(v?'收起详情':'展开全部')+'</span>'}
 }
 for(const detail of all('.w-bites details'))detail.addEventListener('toggle',syncAll,{signal});
 function search(){one('#w-hits').innerHTML=catalogRows()}
 node.addEventListener('input',e=>{
  const f=e.target;
  if(f.id==='w-flow'){one('#w-out').value=f.value;one('#w-in').value=String(+f.value+10)}
  if(f.id==='w-den'){one('#w-den-out').value=(+f.value).toFixed(1);one('#w-ratio').value=(124.6/+f.value*100).toFixed(1)+'%'}
  if(f.id==='w-q'){filters.q=f.value;search()}
  if(f.id==='w-date'){filters.date=f.value;search()}
  if(f.id==='w-note')drafts.set(b.date,{...drafts.get(b.date),text:f.value,edited:true,category:one('#w-category').value});
  if(f.closest('.w-card'))status(f.closest('.w-card'),'尚未保存。');
 },{signal});
 node.addEventListener('pointerdown',e=>{if(e.target.closest('[data-w^="take/"]'))e.preventDefault()},{signal});
 node.addEventListener('click',e=>{
  const a=e.target.closest('[data-w]');if(!a)return;
  const [op,key]=a.dataset.w.split('/'),card=a.closest('.w-card')||a.closest('.w-reading')||body;
  const label=t=>a.querySelector('span').textContent=t;
  if(op==='directory')directory(b,k);
  if(op==='listen')listen(node,b,k);
  if(op==='stop')stop();
  if(op==='share')share(b,k);
  if(op==='scale'){
   const s=(Number(node.style.getPropertyValue('--w-size'))+1)%3;
   node.style.setProperty('--w-size',s);save('world31.size',s);label(['标准字','大字','特大字'][s])
  }
  if(op==='keep'){
   const saved=read('fav',[]),u=path(b);
   if(!Array.isArray(saved))return status(card,'请在书房核查原有收藏。');
   const had=saved.some(r=>r.href===u);
   const record={source:'world',issue:b.date,unit:b.date,version:version(b),title:b.title,href:u,desc:'世界晨报 · '+b.date,time:Date.now()};
   if(save('fav',had?saved.filter(r=>r.href!==u):[record,...saved])){
    label(had?'收藏本期':'已收藏本期');status(card,had?'已取消收藏。':'已保存到我的书房。')
   }
  }
  function leadState(expand){
   const btn=one('[data-w=head-more]');
   btn.setAttribute('aria-expanded',String(expand));
   btn.innerHTML=icon(expand?'minus':'plus',17)+'<span>'+(expand?'收起头条':'展开头条')+'</span>';
  }
  if(op==='head-more'){leadState(a.getAttribute('aria-expanded')!=='true');syncAll()}
  if(op==='all'){
   const expand=a.getAttribute('aria-expanded')!=='true';
   leadState(expand);for(const d of all('.w-bites details'))d.open=expand;syncAll()
  }
  if(op==='take'){
   const s=b.sections[+key],sel=getSelection();
   const near=sel?.anchorNode?.parentElement?.closest('[data-wn]');
   const right=near&&near.closest('[data-wid]')===a.closest('[data-wid]')&&sel.toString().trim()&&near.contains(sel.focusNode);
   const n=right?+near.dataset.wn:0,t=right?sel.toString().trim():s.paragraphs[n];
   const old=drafts.get(b.date)?.text??record(b).note;
   const text=[old,'「'+t+'」\n—— '+s.title].filter(Boolean).join('\n\n');
   if(text.length>12000)return toast('超过手记容量，请先整理已有手记。');
   drafts.set(b.date,{text,href:href(b,+key)+'/'+n,quote:t,unit:sid(b,+key),version:version(b),p:n});
   location.hash=path(b,'studio')
  }
  if(op==='track'){
   const v=!record(b).watch.includes(key);
   if(change(b,r=>{r.watch=v?[...r.watch,key]:r.watch.filter(id=>id!==key)},card)){
    a.setAttribute('aria-pressed',String(v));label(v?'已追踪 · 取消':'追踪这件事');
    card.querySelector('.w-add').hidden=!v;status(card,v?'已加入本期追踪。':'已取消追踪，保留历史记录。')
   }
  }
  if(op==='evidence'){
   const f=card.querySelector('textarea'),text=f.value.trim();if(!text)return status(card,'请先写下新证据。');
   const x={id:key,text,at:stamp(),href:href(b,b.sections.findIndex((_,i)=>sid(b,i)===key))};
   if(change(b,r=>r.checks.push(x),card)){
    f.value='';card.querySelector('.w-follows').insertAdjacentHTML('beforeend',logRows([x],u=>'<p>'+esc(u.text)+'</p>'));status(card,'已记下这次进展。')
   }
  }
  if(op==='pick')all('.w-pick button').forEach(t=>t.setAttribute('aria-pressed',String(t===a)));
  if(op==='reveal'||op==='vote'){
   const x=byGroup(b,'question')[0],s=x.s;
   if(closed(s))return redraw('.w-judge','本题已截止，请回看。');
   const prev=record(b),seen=revealed.has(b.date)||prev.revealed||prev.answers.length>0;
   if(op==='vote'){
    const selected=one('.w-pick [aria-pressed=true]');
    if(!selected)return status(card,'请先选一项。');
    const f=one('#w-confidence');if(!f.checkValidity()){f.focus();return status(card,'把握程度请填 0 到 100 之间的整数。')}
    const choice=selected.textContent.trim(),reason=one('#w-reason').value.trim(),confidence=f.value===''?null:+f.value;
    const last=prev.answers.at(-1);
    if(last&&!reason)return status(card,'修订时，请留下一句理由。');
    if(last&&last.reason===reason&&last.confidence===confidence&&last.choice===choice)return status(card,'与上次相同，无需重复提交。');
    const entry={choice,reason,confidence,at:stamp(),question:s.title,due:s.due,unit:x.id,version:version(b),afterReading:!!seen,href:href(b,x.i)};
    if(paused()){revealed.add(b.date);one('#w-analysis').hidden=false;return status(card,'已暂停保存。本次为临时练习。')}
    if(!change(b,r=>{r.answers.push(entry);r.revealed=true},card))return;
    revealed.add(b.date);redraw('#w-answer','判断已存到本机，下方可对照分析。')
   }else{
    revealed.add(b.date);if(!paused())change(b,r=>{r.revealed=true},card);
    a.hidden=true;one('#w-analysis').hidden=false;status(card,'已展开分析，之后作答会保留说明。')
   }
   one('.w-analysis').focus({preventScroll:true});one('.w-analysis').scrollIntoView({block:'start'})
  }
  if(op==='save-note'||op==='save-review'){
   const note=op==='save-note',value=one(note?'#w-note':'#w-review-text').value.trim();
   if(!value)return status(card,'请先写下一句话。');
   const draft=drafts.get(b.date);
   if(change(b,r=>{
    if(note){r.noteAt=Date.now();r.note=value;r.category=one('#w-category').value;if(draft?.href)r.quote={href:draft.href,unit:draft.unit,quote:draft.quote,p:draft.p,version:draft.version}}
    else{r.review=value;r.reviewedAt=stamp()}
   },card)){
    if(note)drafts.delete(b.date);
    status(card,note?'手记已存到本机。':'复盘已存到本机。');
    const intro=card.querySelector(':scope > p:first-child');if(note&&intro)intro.remove()
   }
  }
  if(op==='pause'){
   if(save('world31.paused',!paused())){label(paused()?'恢复本机保存':'暂停本机保存');status(card,paused()?'晨报判断、手记与追踪已暂停保存。':'已恢复记录。')}
  }
  if(op==='clear-note'||op==='delete'){
   const full=op==='delete';
   if(!a.dataset.confirm){a.dataset.confirm='1';label('再次点击确认');status(card,full?'将清除这期的判断、追踪、手记和复盘。':'仅清除这期手记。');return}
   if(change(b,r=>{r.note='';delete r.noteAt;delete r.quote;if(full){r.review='';r.answers=[];r.watch=[];r.checks=[];r.revealed=false}},card)){
    drafts.delete(b.date);if(full)revealed.delete(b.date);
    redraw('#w-notes',full?'本期记录已清除。':'本期手记已清除。')
   }
  }
  if(op==='export'){
   const rows=issueList().map(book=>record(book)).filter(x=>x.time);
   const blob=new Blob([JSON.stringify({version:1,section:'世界晨报',records:rows},null,2)],{type:'application/json'});
   const dl=document.createElement('a');dl.href=URL.createObjectURL(blob);dl.download='晨报记录-'+dayNow()+'.json';dl.click();setTimeout(()=>URL.revokeObjectURL(dl.href),30000);
   status(card,'已为 '+rows.length+' 期记录生成本机下载文件。')
  }
  if(op==='reset'||op==='tag'){
   filters.date=one('#w-date').value='';filters.q=one('#w-q').value=op==='reset'?'':b.topics[key];search()
  }
  if(op==='sort'){filters.sort=filters.sort==='desc'?'asc':'desc';label(filters.sort==='desc'?'从新到旧 ↓':'从旧到新 ↑');search()}
  if(op==='ratio'||op==='total'){
   one('#w-chart').innerHTML=chart(op==='total');
   for(const t of all('[data-w=ratio],[data-w=total]'))t.setAttribute('aria-pressed',String(a===t))
  }
  if(op==='reset-den'||op==='reset-flow'){
   const field=one(op==='reset-den'?'#w-den':'#w-flow');field.value=field.defaultValue;field.dispatchEvent(new Event('input',{bubbles:true}))
  }
 },{signal});
}
function mount(){
 controller?.abort();controller=new AbortController();
 const {signal}=controller;
 const root=document.querySelector('.w31[data-day]');
 if(root&&currentIssue)setup(root,currentIssue.b,currentIssue.k,signal);
 if(articleNow){
  const {book:b,i}=articleNow;
  if(zone(b.sections[i])==='question'){revealed.add(b.date);if(!paused()&&!record(b).revealed)change(b,r=>{r.revealed=true},null)}
  const end=document.querySelector('.reading .readend');
  if(end&&!document.querySelector('.w-original')){
   end.insertAdjacentHTML('afterend','<nav class="w-line w-original" aria-label="返回本期晨报">'+jump(path(b),'本期头版')+jump(path(b,'watch'),'追踪')+jump(path(b,'question'),'判断')+jump(path(b,'studio'),'手记')+button('share','分享本期','share')+'</nav>');
   document.querySelector('.w-original button').addEventListener('click',()=>share(b,'front'),{signal});
  }
 }
}
function leave(){stop();controller?.abort();controller=null;articleNow=null;currentIssue=null}
window.addEventListener('pagehide',stop);
document.querySelector('#audio')?.addEventListener('play',stop);
window.W31={is,href,back,page,mount,leave,resolve,canonical,mine,stop};
})();

;
window.mountStudio31=(k,a)=>{
 if(k==='music'&&a==='shixu'){
 const album=byId(albums,a),songs=album.tracks
 const wheel=document.createElement('section')
 wheel.className='seasons31';wheel.setAttribute('aria-label','节气点唱盘')
 const cur=songs.findIndex(x=>x.id===now?.id)
 let index=cur>=0?cur:Math.floor(((new Date().getMonth()+11)%12)*2+(new Date().getDate()>17?1:0))
 wheel.innerHTML=`<div class="ring31">${songs.map((t,i)=>`<button style="--x:${50+43*Math.sin(i*Math.PI/12)}%;--y:${50-43*Math.cos(i*Math.PI/12)}%" aria-label="播放${esc(t.title)}" data-season="${i}" data-play="${t.id}"><span>${esc(t.title)}</span></button>`).join('')}<div><small>一岁 · 四时</small><strong></strong><span>点节气听一曲</span></div></div><div class="listen31"><div class="eyebrow">何华清　／　节气点唱盘</div><h2>从哪一季听起？</h2><p>${esc(album.story)}</p><div class="actions">${[0,6,12,18].map((i,j)=>`<button data-play="${songs[i].id}" data-season="${i}">${['春','夏','秋','冬'][j]}　${icon('player-play',13)}</button>`).join('')}</div></div>`
 $('.musicfeature')?.after(wheel)
 const paint=()=>{const i=songs.findIndex(x=>x.id===now?.id);if(i>=0)index=i;$('.ring31 strong',wheel).textContent=songs[index].title;$$('[data-season]',wheel).forEach(el=>el.setAttribute('aria-pressed',+el.dataset.season===index))}
 paint();audio.addEventListener('play',paint);window.exitStudio31=()=>{audio.removeEventListener('play',paint);window.exitStudio31=null}
 }
 const parts=$$('.extra .x-part')
 if(parts.length>1){
 let nav=document.createElement('nav');nav.className='guide31';nav.setAttribute('aria-label','页内导览')
 parts.forEach(p=>{let b=document.createElement('button');b.textContent=$('.x-side h2',p)?.textContent?.replace(/[。？]$/,'');b.onclick=()=>{p.tabIndex=-1;p.focus({preventScroll:true});p.scrollIntoView({block:'start'});let d=$('details',p);if(d&&!d.open)d.open=true};nav.append(b)})
 $('.x-start>div')?.append(nav)
 }
 const folds=$$('.extra details')
 if(folds.length>=4){
 let form=document.createElement('div');form.className='fold31'
 form.innerHTML='<label>快速查找　<input type="search" placeholder="'+(k==='account'?'搜索账号与阅读':k==='courses'?'输入课程或主题':'输入关键词')+'"></label> <small role="status"></small>'
 folds[0].before(form)
 $('input',form).oninput=e=>{const q=e.target.value.trim().toLowerCase();let n=0;folds.forEach(f=>{f.hidden=!!q&&!f.textContent.toLowerCase().includes(q);if(!f.hidden)n++});$('small',form).textContent=q?`找到 ${n} 项`:""}
 }
}


;

;(()=>{
 const name=()=>owner?'owner':'guest'
 const backupKey=()=>'undo31ed.'+name()
 const oldKey=k=>{
 const old='hq'+'3.'+name()+'.',oPub='hh'+'q.'+(owner?'':'guest.')+'founders.',oRead='hhq'+'3.reader.'
 if(k.startsWith(old))return keyPrefix+k.slice(old.length)
 if(k.startsWith(oPub))return 'hhq31ed.'+(owner?'':'guest.')+'founders.'+k.slice(oPub.length)
 if(owner&&k.startsWith(oRead))return 'hhq31ed.'+'reader.'+k.slice(oRead.length)
 return k
 }
 function write(pairs,backup){
 const before=pairs.map(([k])=>[k,localStorage.getItem(k)])
 if(backup)localStorage.setItem(backupKey(),JSON.stringify(before))
 try{for(const [k,v] of pairs)if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}
 catch(e){for(const [k,v] of before)if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);throw e}
 }
 window.import31=()=>{
 let undo=false
 try{undo=!!localStorage.getItem(backupKey())}catch{}
 popup('恢复书房备份',`<p>选择自己从同一身份导出的 3.0 或 3.1 书房文件。不同身份的本机记录彼此独立。恢复前保留一份原记录，可撤销上一次恢复。</p><input type="file" accept=".json" id="restore"><div id="confirm" role="status"></div>${undo?'<hr><button id="undo31" class="more">撤销上一次恢复</button>':''}`)
 const result=$('#confirm')
 if(undo)$('#undo31').onclick=()=>{result.innerHTML='<p>会将上次涉及的记录还原到导入之前，之后对这些记录的修改也将撤销。请先导出备份。</p><div class="actions">'+act('dump','先导出','download')+'<button class="btn" id="sure31">确认撤销</button></div>'
 $('#sure31').onclick=()=>{try{const list=JSON.parse(localStorage.getItem(backupKey()))
 if(!list.every(([k])=>allowed(k)))throw Error()
 write(list,false);localStorage.removeItem(backupKey());location.reload()}catch{result.textContent='无法撤销，请保留备份。'}}}
 $('#restore').onchange=async e=>{result.innerHTML='';try{
 const file=e.target.files[0];if(!file)return;if(file.size>10000000)throw Error()
 const data=JSON.parse(await file.text())
 if(![3,3.1].includes(data.version)||data.scope!==name()||!data.records||typeof data.records!=='object'||Array.isArray(data.records))throw Error()
 let pairs=Object.entries(data.records).map(([k,v])=>[data.version===3?oldKey(k):k.replace(/^([h]{1,2}q31)(?:p)?\./,'$1ed.'),v])
 if(!pairs.every(([k,v])=>allowed(k)&&typeof v==='string'&&validRecord(k,v))||new Set(pairs.map(x=>x[0])).size!==pairs.length)throw Error()
 const count=pairs.length
 pairs=pairs.filter(([k])=>k!==keyPrefix+'upgraded31')
 pairs.push([keyPrefix+'upgraded31','false'])
 result.innerHTML=`<p>备份日期为 ${esc(data.date)}，共 ${count} 条记录。恢复后替换同名记录，其他记录不变。</p><div class="actions">${act('dump','先导出','download')}${act('apply','确认恢复','check','btn')}</div>`
 $('[data-do=apply]').onclick=()=>{try{write(pairs,true);box.close();location.reload()}catch{result.textContent='未能完整保存，请检查可用空间。'}}
 }catch{result.textContent='这份文件与当前书房不匹配。'}}}
})()


;

'use strict'
const plusOrigin='hq31ed.owner.originPlus'
function unifiedRecent(){
 const list=read('recent',[]).slice(),p=f3resume(),s=snap()
 if(p)list.push({href:p,title:'长椅上的父亲',desc:'公开晨读 · 001',time:Number(f3value('time'))||0})
 const nextPlace=f3resume(2)
 if(nextPlace)list.push({href:nextPlace,title:'灯亮之后，谁来收账？',desc:'公开晨读 · 002',time:Number(f3value('time',f3key002))||0})
 for(const v of f3Tail){const href=f3resume(v.number)
  if(href)list.push({href,title:v.title,desc:'公开晨读 · '+v.num,time:Number(f3value('time',v.prefix))||0})}
 if(owner&&s)list.push({href:mine(),title:'长椅上的父亲',desc:['私人晨读',s.title,Math.min(100,Math.round(s.percent||0))+'%'].filter(Boolean).join(' · '),time:s.time||0})
 return list.sort((a,b)=>(b.time||0)-(a.time||0))
}
function three31(){
 const list=[['#world','世界晨报','world',W31.mine,'我的晨报','external-link'],['#morning','创始人晨读','sunrise',mine(),'私人晨读',owner?'arrow-narrow-right':'lock'],['#study','我的书房','book','#study/notes','我的摘录','arrow-narrow-right'],['/zhongyi/aform/','上医服务表','heart','#health','健康服务','arrow-narrow-right']]
 return `<nav aria-label="常用入口" class="doorways wrap">${list.map(([h,t,i,a,b,c])=>`<div><a href="${h}">${icon(i,25)}<b>${t}</b></a>${link(a,b,c,'underLink')}</div>`).join('')}</nav>`
}
function deskhead31(last){
 const rec=last[0]
 return `<section class="doorDesk" aria-label="书房常用入口"><div><small>世界晨报</small>${link(W31.mine,'我的晨报','external-link')}${link('/morning/','读最新一期')}<p>官网验证权限</p></div><div><small style="grid-column:1/-1">创始人晨读</small>${link(mine(),'私人晨读',owner?'arrow-narrow-right':'lock')}${link('/founders/','读最新一期')}<nav aria-label="公开晨读分期" style="display:grid;grid-column:1/-1;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 8px;font-variant-numeric:tabular-nums;font-size:14px">${f3Doors()}</nav></div><div><small>${rec?'接着上次读':'把想法留下来'}</small>${link(rec?.href||'#study/action',rec?.title||'记一次实践')}${link('#study/week','本周复盘')}<p>${rec?esc(rec.desc):'本机保存'}</p></div></section>`
}
function boatHero31(){
 return `<section class="harbor" id="lake" aria-label="湖上书页"><canvas id="hills" aria-hidden="true"></canvas><canvas id="water" aria-hidden="true"></canvas>
 <button id="play" aria-label="点湖面，唤来纸船"></button>
 <div class="boat-type">
 <div id="intro"><div class="line">何华清　·　医生与作者</div><h1>一叶，一页。</h1><p>轻点湖面，等一只纸船送来文字。</p></div>
 <div id="landing" hidden aria-live="polite"><div id="quote"></div><div id="credit"></div></div>
 <div id="actions"><a class="btn" hidden id="article">读原文 ${icon('arrow-narrow-right',17)}</a><button class="btn" id="another">唤来纸船 ${icon('arrow-narrow-right',18)}</button><button id="pickClip" class="sub" hidden>摘录</button></div>
 </div>
 <div id="msg" role="status">轻划水面，泛起涟漪</div>
 <div class="boat-settings"><button id="chooseSlip" aria-label="选择纸船内容"></button><button id="motion">减少动态</button></div>
 <button class="hear" data-play="shixu-01"><i>${icon('player-play',16)}</i><span>听一曲《立春》</span></button></section>`
}
// 首页不渲染额外版块。只在纸船出发或查看历史时取本站已公开清单。
const calendarBoat31 = (() => {
  const bookPath = /^#read\/([a-z0-9-]+)\/[a-z0-9-]+\/\d+$/
  // 独立阅读器各自有既定锚点。村庄 V5 的书架项独立于 books，按日页只提供日编号。
  const dedicated = new Map([
    ['lun-hui-zhi-yan-1', /^(?:prologue|chapter-(?:0[1-9]|10))\.html#source-b-(?!000)\d{3}$/],
    ['chuan-yue-shi-kong-de-ai', /^letter-(?:[01]\d|2[0-8])\.html#b-(?!000)\d{3}$/],
    ['yuan-shang-ji-mo-de-cun-zhuang-v5', /^days\.html#D(?!0000)\d{4}$/]
  ])
  const slipKey = d => 'calendar-' + d
  let sentHere = ''
  const delivered = d => sentHere === d || read('calendarDelivered', '') === d
  const eligible = d => d === dateOf() && Date.now() >= Date.parse(d+'T06:00:00+08:00')
  function slip(entry, today) {
    if (!entry || !/^\d{4}-\d\d-\d\d$/.test(entry.date) || entry.date > today ||
       (entry.date === today && !eligible(today)) ||
       !['book','bookId','chapter','quote','link'].every(k=>typeof entry[k]==='string' && entry[k].trim())) return
    const book = entry.bookId===villageV5.id ? villageV5 : books.find(b=>b.id===entry.bookId)
    if (!book || book.restricted!==false || book.title!==entry.book) return
    let u
    try { u = new URL(entry.link) } catch { return }
    if (u.origin!==site || u.username || u.password || u.search) return
    const pattern=dedicated.get(book.id), folder='/books/'+book.id+'/'
    if (pattern) {
      if (!u.pathname.startsWith(folder) || !pattern.test(u.pathname.slice(folder.length)+u.hash)) return
    } else if (u.pathname!=='/' || u.hash.match(bookPath)?.[1]!==book.id) return
    return {kind:'著作',id:slipKey(entry.date),title:entry.chapter,from:entry.book,
      href:pattern?u.href:u.hash,text:entry.quote,calendarDate:entry.date,independent:!!pattern,
      bookURL:pattern?site+folder:'#book/'+book.id}
  }
  function attach(lake) {
    let manifest = new Map(), request, controller, serial=0
    const link = document.createElement('a')
    link.className='hhq-cal-slip'
    link.hidden=true
    link.href='#calendar'
    lake.querySelector('#article').after(link)
    // 文本来自和读者栏目相同的公开清单。不把整段原文另存进浏览器或加入随缘抽取池。
    function prepare() {
      if(request) return request
      const ac=new AbortController()
      controller=ac
      const timer=setTimeout(()=>ac.abort(),1250)
      request=fetch('/calendar/public.json',{credentials:'omit',mode:'same-origin',cache:'no-store',
        signal:ac.signal,redirect:'error'}).then(r=>r.ok?r.json():null).then(data=>{
          const now=dateOf()
          const items=new Map()
          if(typeof data?.today==='string' && Array.isArray(data.entries)) for(const entry of data.entries) {
            if(entry?.date>data.today) continue
            const s=slip(entry,now)
            if(s)items.set(s.id,s)
          }
          manifest=items
        }).catch(()=>{manifest=new Map()}).finally(()=>{clearTimeout(timer);request=null})
      return request
    }
    function start(){
      ++serial
      // 从划水到靠岸，利用这段动画时间读取目录。已读当日后沿用原来的即时随机逻辑。
      if(!manifest.has(slipKey(dateOf())) || !delivered(dateOf())) prepare()
    }
    function resolve(id){ return manifest.get(id) || driftLibrary.find(s=>s.id===id) }
    async function draw(type, random, present){
      const run=serial, date=dateOf()
      if(type==='随缘' && !delivered(date) && eligible(date)){
        if(request)await request
        if(run!==serial || !lake.isConnected) return
        const x=manifest.get(slipKey(date))
        if(x && eligible(date) && !delivered(date)){
          const history=read('driftHistory',[])
          const twins=driftLibrary.filter(other=>other.href===x.href || other.text===x.text)
          if(twins.length)save('driftSeen',[...new Set([...read('driftSeen',[]),...twins.map(item=>item.id)])])
          save('driftHistory',[x.id,...history.filter(id=>id!==x.id)].slice(0,24))
          sentHere=date
          try{localStorage.setItem(keyPrefix+'calendarDelivered',JSON.stringify(date))}catch{}
          present(x)
          return
        }
      }
      if(run===serial && lake.isConnected)random()
    }
    function presented(x) {
      ++serial
      // 短句在句号、问号或叹号后换行，避免拆开「七十八」。诗歌保留原始分行。
      const quote=lake.querySelector('#quote')
      if(x.calendarDate && !x.text.includes('\n')){
        const parts=x.text.match(/[^。！？]+[。！？]+[”’」』]?|[^。！？]+$/gu)
        if(parts && parts.join('')===x.text && parts.length>=2 && parts.length<=3 &&
           parts.every(t=>Array.from(t).length<=17)){
          quote.replaceChildren(...parts.map(t=>{
            const node=document.createElement('span')
            node.className='hhq-cal-sentence'
            node.textContent=t
            edPhrase(node)
            return node
          }))
        }
      }
      // 没有当日成品时不把往期作品称作「今日」。
      const update=()=>{
        const current=eligible(dateOf())&&manifest.has(slipKey(dateOf()))
        const day=x.calendarDate || (current?dateOf():'')
        link.href=day?'#calendar/'+day:'#calendar'
        link.textContent=day && day===dateOf()?'看今日台历':day?'看这期台历':'每日一页'
        link.hidden=false
      }
      update()
      const token=serial
      if(request) request.then(()=>{if(lake.isConnected && serial===token)update()})
      lake.querySelector('#pickClip').hidden=!!x.independent
      const article=lake.querySelector('#article')
      // 复用现有署名，不增加湖面按钮或变更书摘目标。
      const credit=lake.querySelector('#credit span:first-child')
      if(x.calendarDate && x.bookURL && credit){
        const title=document.createElement('a')
        title.textContent=credit.textContent
        title.href=x.bookURL
        if(x.independent){title.target='_blank';title.rel='noopener noreferrer'}
        credit.replaceChildren(title)
      }
      if(x.independent){article.target='_blank';article.rel='noopener noreferrer'}
      else {article.removeAttribute('target');article.removeAttribute('rel')}
    }
    async function restore(id,present) {
      const run=serial
      if(id.startsWith('calendar-'))await prepare()
      if(run===serial && lake.isConnected)present(resolve(id))
    }
    async function history(open) {
      const run=++serial
      if(read('driftHistory',[]).some(id=>String(id).startsWith('calendar-')))await prepare()
      if(lake.isConnected && run===serial)open()
    }
    const refreshLabel=()=>{
      if(link.hidden)return
      if(link.textContent==='看今日台历' && link.hash!=='#calendar/'+dateOf())link.textContent='看这期台历'
    }
    document.addEventListener('visibilitychange',refreshLabel)
    let timer
    const midnight=()=>{
      refreshLabel()
      timer=setTimeout(midnight,86400000-(Date.now()+28800000)%86400000+100)
    }
    midnight()
    function destroy(){
      ++serial
      clearTimeout(timer)
      controller?.abort()
      document.removeEventListener('visibilitychange',refreshLabel)
    }
    return {start,draw,presented,resolve,history,restore,destroy}
  }
  return {attach}
})()

function harborController(lake,sail){
 const paper=calendarBoat31.attach(lake)
 const el=id=>lake.querySelector('#'+id)
 const types=['随缘','著作','文章','诗歌']
 let type=types.includes(read('driftType',''))?read('driftType',''):'随缘',active=null
 const label=()=>{el('chooseSlip').innerHTML=icon('leaf',17)+type+icon('chevron-down',14);el('chooseSlip').setAttribute('aria-label','选择纸船内容，当前为'+type)}
 label()
 function present(x){
  if(!lake.isConnected||!x)return
  active=x;save("viewingSlip",x.id)
  el('intro').hidden=true;el('landing').hidden=false
  el('quote').textContent=x.text;edPhrase(el('quote'))
  el('quote').className=x.text.length>31||x.text.includes('\n')?'long':x.text.length>21?'medium':''
  const book=x.kind==='著作'
  el('credit').innerHTML=book?`<span>《${esc(x.from)}》</span><span> ${esc(x.title)}</span>`:esc(x.kind+'　'+(/^《/.test(x.title)?x.title:'《'+x.title+'》'))
  el('article').href=x.href;el('article').hidden=false
  paper.presented(x)
  el('another').textContent='再渡一页';el('another').className='sub'
  el('msg').textContent='可从「'+type+'」找回纸船送过的文字'
  lake.classList.add('unfolded')
  update()
  if(lake.dataset.quiet!=='true')el('landing').animate([{opacity:.15,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:330})
 }
 function update(){
  const yes=read('notes',[]).some(n=>n.href===active?.href)
  el('pickClip').textContent=yes?'看摘录':'摘录'
 }
 function draw(){
  const history=read('driftHistory',[]),valid=driftLibrary.filter(x=>type==='随缘'||x.kind===type)
  let seen=read('driftSeen',[]),pool=valid.filter(x=>!seen.includes(x.id))
  if(!pool.length){const ids=new Set(valid.map(x=>x.id));seen=seen.filter(id=>!ids.has(id));pool=valid.filter(x=>x.id!==history[0])}
  const item=pool[Math.floor(Math.random()*pool.length)]||valid[0]
  save('driftSeen',seen.concat(item.id));save('driftHistory',[item.id,...history.filter(v=>v!==item.id)].slice(0,24));present(item)
 }
 el('chooseSlip').onclick=()=>paper.history(()=>{
  const history=read('driftHistory',[]).map(paper.resolve).filter(Boolean)
  popup('想读点什么？',`<div class="driftMenu">${types.map(t=>`<button data-drift="${t}" aria-pressed="${t===type}">${t}</button>`).join('')}</div><p class="caption">选好后，纸船就会出发。</p><h3>最近送来的书页</h3>${history.map(x=>`<button class="driftItem" data-slip="${x.id}"><small>${esc(x.from)}　·　${esc(x.title)}</small>${esc(x.text)}</button>`).join('')||'<p>轻点湖面，第一张书页会留在这里。</p>'}`)
  $$('[data-drift]',box).forEach(b=>b.onclick=()=>{type=b.dataset.drift;save('driftType',type);label();box.close();sail(.62,.81)})
  $$('[data-slip]',box).forEach(b=>b.onclick=()=>{box.close();present(paper.resolve(b.dataset.slip))})
 })
 el('pickClip').onclick=async()=>{
  if(!active)return
  const x=active
  if(read('notes',[]).some(n=>n.href===x.href)){location.hash='#study/notes';return}
  try{
   el('pickClip').disabled=true
   await chapterReady31(x.href)
   if(!lake.isConnected||x!==active)return
   const [k,id,u,n]=x.href.slice(1).split('/'),b=k==='read'?byId(books,id):byId(HHQESSAYS,id),c=k==='read'?byId(b.chapters,u):b,j=+(n??u)
   if(!c.paragraphs[j].includes(x.text))throw Error()
   const entry={...identity31({b,c,version:edition31(c)},j),title:x.title,href:x.href,text:x.text,note:'',time:Date.now()}
   if(read('notes',[]).some(t=>t.href===x.href)){update();return}
   if(save('notes',[entry,...read('notes',[])])){
    update()
    announce31('摘录已存入我的书房',()=>{if(save('notes',read('notes',[]).filter(t=>t.href!==entry.href||t.time!==entry.time||t.note!==entry.note)))update()},'撤销',link('#study/notes','看摘录'))
   }
  }catch{if(lake.isConnected)toast('暂时无法核对原文，请稍后重试。')}finally{el('pickClip').disabled=false}
 }
 const latest=read('viewingSlip','')||read('driftHistory',[])[0]
 if(location.hash==='#home/last'&&latest)paper.restore(latest,present)
 return Object.assign(()=>paper.draw(type,draw,present),{start:paper.start,destroy:paper.destroy})
}
function dailyPromo31(){
 return `<section class="dailyPromo walk"><img loading="lazy" src="/edition-31/art/winter31.jpg" alt="雪山寒江，船头亮着一盏灯"><div>${kicker('读过之后　／　我的书房')}<h2>这一周，哪句话留了下来？</h2><p>翻一翻读过的书页，把改变你想法的那一句，和后来发生的事写在一起。</p><div class="actions">${link('#study/week','打开周复盘','arrow-narrow-right','btn')}${link('#study/month','看月沉淀')}</div></div></section>`
}
function plusMount(k,a){
 if(k==='world'||k==='news')window.enhanceDispatch?.()
 if(k==='study'){
  const column=$('.deskgrid aside')
  column?.insertAdjacentHTML('afterbegin',`<div class="deskRecall"><h3>晨报回看</h3><button data-dispatch-recall="question">${icon('pencil',17)}我的判断</button><button data-dispatch-recall="watch">${icon('bookmark',17)}我的追踪</button></div>`)
  window.enhanceReview?.()
 }
 if(k==='courses')$('.x-start>div')?.insertAdjacentHTML('beforeend',`<div class="actions">${link('#study/action','记下这次练习','pencil')}${link('#study/week','回看本周实践')}</div>`)
 if(k==='home'&&a==='last'&&!$('#lake'))location.hash='#home/boat'
 const key='origin.'+keyPrefix
 let rec
 try{rec=JSON.parse(sessionStorage.getItem(owner?plusOrigin:key))}catch{}
 const route=location.hash||'#home'
 if(rec&&rec.hash===route&&Date.now()-rec.at<43200000){
  try{sessionStorage.removeItem(owner?plusOrigin:key)}catch{}
  requestAnimationFrame(()=>{if((location.hash||'#home')===route)scrollTo(0,Math.max(0,+rec.y||0))})
 }
 if(reading){
  const r=reading
  let from
  try{from=JSON.parse(sessionStorage.getItem(keyPrefix+'returnRoute')||'null')}catch{}
  if(from&&(from.target===route||from.target===route+'/'+r.n)&&/^#(study|home|research|morning|courses)(\/|$)/.test(from.path)){
   const dest=from.path.split('/')[0]
   const label={'#study':'返回书房','#home':from.path==='#home/last'?'回到纸船':'返回首页','#research':'返回研究','#morning':'返回晨读','#courses':'回到课程'}[dest]
   const crumb=$('.readtools .crumb')
   if(crumb){
    $('.b31-bookmark')?.insertAdjacentHTML('afterbegin',link(crumb.getAttribute('href'),crumb.textContent.trim(),'book','more'))
    crumb.href=from.path;crumb.classList.add('goBackPlus');crumb.setAttribute('aria-label',label)
    $('span',crumb).textContent=label
   }
  }
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a'),href=a?.getAttribute('href')||''
 if(!href||e.ctrlKey||e.shiftKey||e.metaKey||a.target==='_blank')return
 const hash=location.hash||'#home'
 if(/^#(study|home|research|morning|courses)(\/|$)/.test(hash)){
  if(href.startsWith('reader/index.html')||href.startsWith(pub)||href.startsWith(pub002)||f3Tail.some(v=>href===v.url||href.startsWith(v.url+'#'))||/^#(read|essay|news)\//.test(href)){
   const path=a.id==='article'?'#home/last':hash
   try{
    sessionStorage.setItem(owner?plusOrigin:'origin.'+keyPrefix,JSON.stringify({hash:path,y:scrollY,at:Date.now()}))
    sessionStorage.setItem(keyPrefix+'returnRoute',JSON.stringify({path,target:href}))
   }catch{}
  }
 }
},true)


function waitStage31(){
 const region=$('#main');window.onBooksLeave?.();window.leaveHarbor?.();window.W31?.leave?.();window.exitStudio31?.()
 const pool=driftLibrary.filter(x=>x.kind==='诗歌')
 region.innerHTML=`<div class="wrap preparing soft-wait"><div role="status">正在打开作品…</div>
 <div class="smallPond"><button class="one-ripple" aria-label="点水面，读两行诗">
 <svg viewBox="0 0 240 108" aria-hidden="true"><g fill="none" stroke="currentColor"><ellipse cx="120" cy="78" rx="68" ry="9" opacity=".38"/><ellipse cx="120" cy="78" rx="52" ry="6" opacity=".52"/><ellipse cx="120" cy="78" rx="86" ry="13" opacity=".2"/></g><g class="smallShip"><path fill="#af7041" d="M76 56l50 13 32-12-14 20h-48Z"/><path fill="#d5aa73" d="m102 65 18-26 15 26Z"/><path fill="#fff8dd" d="m102 65 18-26 1 31Z"/><path fill="#f9e3b6" d="m76 56 61 17-39 3Z"/><path fill="#fffaf0" d="m98 76 60-19-14 19Z"/></g></svg>
 <span>轻点纸船，读两行诗</span></button><div class="waitVerse" aria-live="polite"></div></div>
 ${three31()}<p class="caption">可以先去其他栏目。</p><div class="actions">${link('#home','回首页')}${act('retry31','重试','refresh')}</div></div>`
 $('.one-ripple',main).onclick=()=>{
  const history=read('driftHistory',[]),other=pool.filter(x=>x.id!==history[0])
  const x=other[Math.floor(Math.random()*other.length)]
  $('.one-ripple span',main).textContent='再读一首'
  $('.waitVerse',main).innerHTML=`${esc(x.text)}<small>《${esc(x.title)}》</small>`
  save('driftHistory',[x.id,...history.filter(v=>v!==x.id)].slice(0,24))
 }
}


;



































































































































































































;

























































































































































































































































































;

'use strict'
function bindingText(text){
 const punctuation=/[^\s][ \u3000\t]+[，、。；：！？）》〉】」』〕〗’”％］,;:!?)]|[《〈（［【「『〔〖“‘(][ \u3000\t]+\S|[\u3400-\u9fff]·[\u3400-\u9fff]|[^—\s]——[”’」』]|[《“「『（][\u3400-\u9fff][》”」』）]/gu
 let out='',i=0
 for(const m of String(text).matchAll(punctuation)){
  if(m[0].length>4)continue
  out+=esc(text.slice(i,m.index))+'<span class="kinsoku">'+esc(m[0])+'</span>';i=m.index+m[0].length
 }
 return out+esc(text.slice(i))
}
function editionBegin(route){
 document.body.classList.remove('still');document.body.dataset.route=route
}
function editionMount(route){
 edPolish(route)
 if(reading){
  const toolbar=$('.readtools .wrap')
  const where=reading.c.url||reading.b.url
  if(where&&/^https:\/\/www\.hehuaqing\.com\//.test(where)){
    const footer=$('.readend')
    if(footer){
      const act=document.createElement('button')
      act.className='more';act.type='button';act.dataset.releaseLink=where;act.textContent='复制原文链接';footer.appendChild(act)
    }
  }
  const meta=$('.b31-bookmark')
  if(meta&&toolbar){
   meta.insertAdjacentHTML('beforeend',`<button type="button" class="ed-focus" data-ed-focus title="收起导航和阅读工具">${icon('book-2',17)}静读</button>`)
   toolbar.querySelector('#percent')?.insertAdjacentHTML('beforebegin',`<button type="button" data-ed-focus>${icon('layout-list',17)}退出静读</button>`)
  }
 }
 if(route==='morning'){
  const feature=$('.feature')
  if(!feature)return
  feature.classList.add('founderSpread')
  const top=$('.intro',main)
  top.classList.add('issue-strip')
  const tag=$('.eyebrow',feature)
  const [num,day]=(tag.textContent.split('／')[1]||'').trim().split(/\s+/)
  tag.innerHTML=`<span>第 ${esc(num)} 期</span><span aria-hidden="true"></span><time class="issue-date">${esc(day)}</time>`
  const im=$('img',feature)
  const front=document.createElement('a')
  front.href=owner?mine():f3Latest.url;front.className='founderImage'
  if(f3Latest.number>=4)Object.assign(front.style,{aspectRatio:'4 / 3',width:'100%',maxHeight:'none',alignSelf:'center'})
  front.setAttribute('aria-label',owner?'打开私人晨读':'打开公开晨读')
  im.replaceWith(front);front.append(im)
  const heading=$('h2',feature)
  const title=document.createElement('a');title.href=front.getAttribute('href');title.textContent=heading.textContent
  heading.replaceChildren(title)
  top.querySelector('.eyebrow').innerText='人物与企业'
  top.insertAdjacentHTML('beforeend',link('#study','我的书房','book','more deskJump'))
  const modes=$('.modes',main)
  if(modes)modes.insertAdjacentHTML('beforebegin',`<div class="readingPaths">${kicker('私人读本')}<span>四种读法，各自续读</span></div>`)
 }
 if(route==='home'){
  const anchors=$$('.firstread .story h2, .topnews h3')
  anchors.forEach(n=>{if(n.children.length===0)n.innerHTML=bindingText(n.textContent)})
 }
}
function edFocus(force){
 if(!reading||!$('.readtools')||box.open)return
 const pos=getPos()
 document.body.classList.toggle('still',force)
 const enabled=document.body.classList.contains('still')
 const target=$(enabled?'.readtools [data-ed-focus]':'.b31-bookmark [data-ed-focus]')
 target?.focus({preventScroll:true})
 restore(pos);progress()
}
document.addEventListener('click',e=>{if(e.target.closest('[data-ed-focus]'))edFocus(!document.body.classList.contains('still'))})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.open&&document.body.classList.contains('still'))edFocus(false)})


let edWords
function edPhrase(n){
 if(!n||n.childElementCount||!n.textContent.trim()||innerWidth<250)return
 const phrases=n.textContent.split(/(跨境支付|昇腾卡|而是|触动了你|头顶|[\u3400-\u9fff]{1,2}·[\u3400-\u9fff]{1,2}|\d{1,4}[\u0020\u00a0]?(?:日|月|年|辆|倍|张|家|件|吨|人|期|天|元|亿元))/gu)
 const fragment=document.createDocumentFragment()
 const join=(s,lock)=>{
  if(!lock){fragment.append(s);return}
  const part=document.createElement('span');part.className='ed-phrase';part.textContent=s;fragment.append(part)
 }
 for(const [i,s] of phrases.entries()){
  if(i%2){join(s,true);continue}
  if(!globalThis.Intl?.Segmenter){join(s,false);continue}
  edWords ||=new Intl.Segmenter('zh-Hans',{granularity:'word'})
  for(const {segment, isWordLike} of edWords.segment(s))join(segment,isWordLike&&segment.length>=2&&segment.length<=4&&/^\p{Script=Han}+$/u.test(segment))
 }
 if(fragment.textContent===n.textContent)n.replaceChildren(fragment)
}
function edPolish(k){
 const h=main.querySelector('h1')
 if(h&&['音乐','诗歌','我的书房','著作','文章'].includes(h.textContent.trim()))h.classList.add('ed-heading')
 if(k==='study'){
  $$('.doorDesk small').slice(0,2).forEach(n=>{
   let [name,num]=n.textContent.split('／')
   if(num)n.innerHTML=esc(name.trim())+'<span class="ed-slash">／</span><span class="ed-no">'+esc(num.trim())+'</span>'
  })
  if(owner&&$('.deskhero')) {
   const title=$('.deskhero .eyebrow')
   if(title)title.textContent=(snap()?'接着读':'本期读本')+'　／　第 '+f3Latest.num+' 期'
  }
 }
 if(['essays','poems','world','news','home'].includes(k))$$('.row h2,.row h3,.w-bites summary>span:nth-child(2),.topnews h3,.b31-results :is(strong,b),.row b').forEach(edPhrase)
 if(k==='morning'||k==='home')$$('.founderSpread .lead,.feature .lead,.firstread .story p,.wrap.journal p').forEach(edPhrase)
}


;
/* 晨报分享用折行地址，复制失败仍由原生只读输入框接管。 */
(() => {
  'use strict'
  const start = () => {
    const box = document.getElementById('box')
    if (!box) return
    function refresh() {
      const title = box.querySelector('.w-share h3')
      if (title && !title.childElementCount) {
        const parts = title.textContent.split(/(\d{1,4}[ \u00a0]+(?:年|月|日|天|期|张|辆|家|件|吨|人|倍))/u)
        if (parts.length > 1) title.replaceChildren(...parts.map((text, index) => {
          if (index % 2 === 0) return text
          const unit = document.createElement('span')
          unit.className = 'w-quantity'
          unit.textContent = text
          return unit
        }))
      }
      const url = box.querySelector('.w-share > input[readonly]')
      if (!url) return
      const line = document.createElement('span')
      line.className = 'w-address'
      const cut = url.value.indexOf('/', url.value.indexOf('://') + 3)
      if (cut > 0) line.append(url.value.slice(0, cut), document.createElement('wbr'), url.value.slice(cut))
      else line.textContent = url.value
      line.setAttribute('aria-hidden', 'true')
      const group = document.createElement('span')
      group.className = 'w-public-address'
      url.before(group)
      group.append(line, url)
    }
    // 只监听弹窗外壳的直接子项。插入网址行不会再次触发。
    new MutationObserver(refresh).observe(box, {childList:true})
    refresh()
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true})
  else start()
})()

;

let searchData=null,searchMode='',qterm='',cap=50,current='',prevPage=''
const actionsMap={
 retry31:()=>render(),menu,catalog:()=>booksReady31().then(catalogView).catch(()=>toast('目录加载失败，请重试')),find:()=>searchPanel(),close:()=>box.close(),up:()=>scrollTo(0,0),
 theme(){document.documentElement.classList.toggle('dark');save('dark',document.documentElement.classList.contains('dark'));box.close();mast(current);window.harborRepaint?.()},
 fav(){if(!context)return;let a=read('fav',[]),has=a.find(x=>x.href===context.href||window.sameReading31?.(x.href,context.href));if(save('fav',has?a.filter(x=>x.href!==context.href&&!window.sameReading31?.(x.href,context.href)):[context,...a])){$('.fav').outerHTML=favorite(context);toast(has?'已取消收藏':'已存入我的书房')}},
 contents:openContents,typeset,note:annotate,speak,
 type(i,v){let p=getPos(),a=read('type',[21,2,710,0]);a[i]=+v;save('type',a);setType();restore(p);typeset()},
 pause(){audio.paused?play(now.id):audio.pause()},prev:()=>skipSong(-1),next:()=>skipSong(1),loop(){loop=!loop;save('loop',loop);$('[data-do=loop]').classList.toggle('active',loop);toast(loop?'单曲循环':'专辑循环')},
 playlist(){popup(now.a.title,now.a.tracks.map(t=>`<button class="row" style="width:100%;text-align:left" data-play="${t.id}">${esc(t.title)}<i></i></button>`).join(''),'drawer');syncMusic()},
 silence(){persistMusic();audio.pause();now=null;player.hidden=true;document.body.classList.remove('has-audio');syncMusic()},
 replay(){const r=read('sound',{});play(r.id,r.at)},
 log(){const f=$('#review'),text=f.value.trim();if(!text)return toast('请写下自己的观察');const [k,label]=f.dataset.id.split('_'),journals=read('journal',{});journals[f.dataset.id]={text,label:({action:'实践记录',week:'周复盘',month:'月沉淀'})[k]+' · '+label,time:Date.now()};if(save('journal',journals)){toast('已保存在这台设备');$('.journalform .actions small').textContent='已保存 · '+today}},
 dump(){const data={version:3.1,scope:owner?'owner':'guest',date:today,records:{}}
 for(const k of Object.keys(localStorage))if(allowed(k))data.records[k]=localStorage.getItem(k)
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='我的书房-'+today+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},
 import:window.import31,
 scope(s){searchMode=s;cap=50;results()},
 moreResults(){cap+=80;results()}
}
function allowed(k){return k.startsWith(keyPrefix)||/^hhq31ed\.guest\.founders\.[a-z]+\.\d{3,}-[a-z0-9-]+$/.test(k)||f3Tail.some(v=>k.startsWith(v.prefix)&&['place','time','bookmark','decisions'].includes(k.slice(v.prefix.length)))||k.startsWith(f3key002)&&['place','time','bookmark','decisions'].includes(k.slice(f3key002.length))||k.startsWith(f3key)&&['place','time','bookmark','decisions','size','color'].includes(k.slice(f3key.length))}
function validRecord(k,v){
 const prefix=f3All.find(v=>k.startsWith(v.prefix))?.prefix
 if(prefix){
  const type=k.slice(prefix.length)
  if(type==='decisions')return Array.isArray(JSON.parse(v))
  return ({place:/^s\d+$/,time:/^\d{1,15}$/,bookmark:/^(yes|no)$/,size:/^\d{1,2}$/,color:/^(day|night)$/})[type]?.test(v)===true
 }
 if(k.startsWith('hhq31ed.guest.founders.'))return true
 const x=JSON.parse(v)
 if(['recent','fav','notes'].includes(k.slice(keyPrefix.length)))return Array.isArray(x)&&x.every(y=>y&&typeof y.href==='string'&&/^#[a-z]/.test(y.href))
 if(k===keyPrefix+'type')return Array.isArray(x)&&x.length===4&&x.every(Number.isFinite)
 if(k===keyPrefix+'view')return ['ink','night','journal'].includes(x)
 return true
}
function indexSite(){
 const out=[],push=(group,href,title,tag='',body='')=>out.push({group,href,title,tag,body,search:(title+' '+tag).toLowerCase()})
 push('书籍',yiwen31.url,yiwen31.title,'著作 何华清 五十辑精修本')
 push('书籍','#book/'+villageV5.id,villageV5.title,'著作 何华清 2012—2016 年日记选');push('著作','/books/lun-hui-zhi-yan-1/','轮回之眼I · 远古篇','过河歌　引子与十节正文');push('站内',W31.mine,'我的晨报','私人晨报 官网验证');push('站内','#study/week','本周复盘','周复盘');push('站内','#study/month','月沉淀');push('站内','#study/notes','我的摘录','批注');push('站内','#study/action','实践记录');for(const [k,t] of Object.entries(sectionNames))push('站内','#'+k,t)
 for(const [t,h] of [['上医健康管理服务表 · 古中医','#health'],['数字性格',site+'/zhongyi/aform/numbers/'],['学员列表',site+'/zhongyi/aform/#/students'],['我的客户',site+'/zhongyi/aform/#/clients'],['我的账号','#account'],['团队工作台','#team']])push('站内',h,t,'服务与账号')
 for(const b of books){
 if(b===villageV5)continue
 push('书籍',b.id==='chuan-yue-shi-kong-de-ai'?'/books/chuan-yue-shi-kong-de-ai/':'#book/'+b.id,b.title,isGm31(b)?b.kind+' · '+b.subtitle:b.kind,b.desc)
 b.chapters.forEach((c,i)=>push('书籍',b.id==='chuan-yue-shi-kong-de-ai'?'/books/chuan-yue-shi-kong-de-ai/'+c.id+'.html':readingHref(b,i),c.title,b.title+' '+(c.part||''),c.paragraphs))
 }
 for(const x of HHQESSAYS)push(x.kind,'#essay/'+x.id,x.title,x.part||x.topic,x.paragraphs)
 HHQNEWS.forEach(issue=>issue.sections.forEach((c,i)=>push('晨读',W31.href(issue,i),c.title,'世界晨报 '+issue.date+' '+c.group,c.paragraphs)))
 window.editionDaily31.index(push)
 push("晨读","/founders/month-2026-12.html","账本外的那个人","创始人晨读 · 月度选读 · 2026-12-31","纽约一家银行商号下了班。等到夜里，打扫的人来了，灯又亮了。十二月的最后一天，带着那叠漏记了夜间用电的卡片，去游乐场、商店、芯片厂、画室和火车站，看看还有谁没被算进去。")
 push("晨读","/founders/week-2026-12-27.html","谁能叫停下一笔？","创始人晨读 · 一周对读 · 2026-12-27","十二月二十一日至二十七日，六篇晨读，四位创始人。把一张工资条、一笔鞋款、三次工程选择和一张选票摊在同一张桌上。谁想把事情再往前推一点？坐到桌子另一边，听谁有理由说，等一等。")
 push("晨读","/founders/week-2026-12-20.html","谁替下一次买单？","创始人晨读 · 一周对读 · 2026-12-20","坐在长椅上的父亲，等女儿再转一圈。站在测试机前的工程师，想让芯片再做一件事。七天里，我们一次次把目光从第一笔收入挪开。请沿着这七篇，再走一遍回程。")
 if(owner)push('晨读',mine(),f3Latest.title,'私人晨读 '+f3Latest.person+' 合伙人 团队带教')
 for(const a of ASSETS){push('晨读','#research/'+a.id,a.label,'沃尔特·迪士尼');for(const x of assetItems(a))push('晨读',x.url||pub+(x.anchor||a.anchor),x.title||x.name||x.when,a.label,x.brief||x.scope||x.action||'')}
 for(const a of edisonAssets){push('晨读','#research/'+a.id,a.label,'托马斯·爱迪生');for(const x of assetItems(a))push('晨读',x.url||pub002+(x.anchor||a.anchor),x.title||x.name||x.when,a.label,x.brief||x.scope||x.action||'')}
 for(const v of f3Tail)for(const a of v.sections){push('晨读','#research/'+a.id,a.label,v.person);for(const x of assetItems(a))push('晨读',x.url||v.url+(x.anchor||a.anchor),x.title||x.name||x.when,a.label,x.brief||x.scope||x.action||'')}
 for(const t of tracks)push('音乐','#music/'+t.a.id,t.title,t.a.title,t.desc)
 return out
}
let searchTop31=0
 window.reopen31Search=()=>{const cap0=cap;searchPanel();cap=cap0;results();box.scrollTop=searchTop31}
 document.addEventListener('click',e=>{if(e.target.closest('#matches a'))searchTop31=box.scrollTop},true)
 function searchPanel(){
 if(!full31){const turn=busy31;popup('全站搜索','<div role="status" class="getting">正在打开作品索引…</div>');booksReady31().then(()=>{if(turn===busy31&&box.open&&$('.getting',box))searchPanel()}).catch(()=>{if(turn===busy31&&$('.getting',box))popup('全站搜索',act('find','重新打开作品索引','refresh'))});return}
 window.editionDaily31.lookup();if(!searchData)searchData=indexSite()
 cap=50
 popup('全站搜索',`<input id="query" type="search" aria-label="搜索全站" placeholder="搜书名、篇目、创始人、曲名…" value="${esc(qterm)}"><div id="scopes"></div><div id="matches"></div>`)
 const f=$('#query');f.focus();f.select()
 let timer
 f.oninput=()=>{qterm=f.value;cap=50;clearTimeout(timer);timer=setTimeout(()=>{if($('#matches'))results()},100)}
 results()
}
function results(){
 const q=qterm.trim().toLowerCase()
 $('#scopes').innerHTML=`<nav class="filters">${['','书籍','文章','诗歌','晨读','音乐','站内'].map(s=>`<button data-do="scope/${s}" aria-current="${s===searchMode}">${s||'全部'}</button>`).join('')}</nav>`
 const set=searchData.filter(t=>!searchMode||t.group===searchMode)
 const found=set.filter(t=>t.search.includes(q)).sort((a,b)=>Number(b.title.toLowerCase().includes(q))-Number(a.title.toLowerCase().includes(q)))
 if(q)for(const t of set){
 if(t.search.includes(q))continue
 const ps=Array.isArray(t.body)?t.body:[t.body],i=ps.findIndex(s=>String(s||'').toLowerCase().includes(q))
 if(i<0)continue
 const pos=ps[i].toLowerCase().indexOf(q)
 found.push({...t,href:t.href+(Array.isArray(t.body)?(t.href.startsWith('/books/chuan-yue-shi-kong-de-ai/')?'#b-'+String(i+1).padStart(3,'0'):'/'+i):''),snippet:ps[i].slice(Math.max(0,pos-19),pos+65)})
 }
 $('#matches').innerHTML=`<small>${q?found.length+' 条匹配':'浏览目录'}</small>`+(found.slice(0,cap).map(t=>cardRow(t.href,t.title,t.tag||t.group,t.snippet)).join('')||'<p>没有找到，可以试试「迪士尼」「立春」或「梦中灯」。</p>')+(found.length>cap?act('moreResults','显示更多','plus'):'' )
 if(q&&!allText31&&['','书籍','文章','诗歌'].includes(searchMode)){
  const d=document.createElement('div')
  d.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:.6rem 0'
  const btn=document.createElement('button');btn.type='button';btn.id='more-text31';btn.className='btn line'
  btn.disabled=!!loadingAll31;btn.textContent=loadingAll31?'正在检索全部正文…':'继续搜全部正文'
  btn.onclick=entireText31
  d.append(btn);$('#matches').firstElementChild.after(d)
 }
}
function missing(){return page('何华清','这一页暂时找不到','',link('#home','回首页'))}
// 读者组件仅在访问栏目时加载。首页沿用原有「案头的书」标题行。
const calendar31 = (() => {
  let generation=0, mounted=false, stylesheet, script
  function shelf() {
    return `<div class="sectionhead hhq-bookhead"><h2>案头的书</h2><div class="hhq-booklinks"><a class="hhq-cal-shelf" href="#calendar">每日一页</a>${link('#books','浏览全部著作')}</div></div>`
  }
  function page(id,paragraph) {
    const legacy = id && /^[a-z0-9-]+$/.test(id) && /^\d{1,6}$/.test(paragraph || '')
    if (legacy) {
      // 早期读者可能保存了指向公开文章段落的预留地址。勿将段序解读成日期。
      const article = window.HHQESSAYS?.find(x=>x.id===id && x.kind==='文章' && !x.restricted)
      const book = window.HHQBOOKS?.find(x=>x.id===id && !x.restricted)
      const target = article ? '#essay/'+id+'/'+paragraph : book ? '#book/'+id : ''
      return `<section class="wrap page"><h1>每日一页</h1>
        <p>${target?'这条旧书签指向《'+esc((article||book).title)+'》。':'这条旧书签暂时找不到对应的原文。'}</p>
        <div class="actions">${target?link(target,article?'回到原文':'打开著作','book','btn'):''}
        ${link('#calendar','看每日一页')}${link('#books','翻阅著作')}</div></section>`
    }
    return '<div id="hhq-calendar"><p class="wrap preparing" role="status">正在翻开每日一页…</p></div>'
  }
  function load(tag,properties) {
    return new Promise((resolve,reject)=>{
      const node = Object.assign(document.createElement(tag), properties)
      node.onload = () => resolve(node)
      node.onerror = () => { node.remove(); reject(new Error(tag)) }
      document.head.append(node)
    })
  }
  async function enter(k) {
    const token = generation
    if (k !== 'calendar') return
    const el = main.querySelector('#hhq-calendar')
    if (!el) return
    try {
      stylesheet ||= load('link',{rel:'stylesheet',href:'/calendar/reader.css'}).catch(e=>{stylesheet=null;throw e})
      script ||= load('script',{src:'/calendar/reader.js'}).catch(e=>{script=null;throw e})
      await Promise.all([stylesheet,script])
      if (token !== generation || !el.isConnected) return
      mounted = true
      await window.HHQCalendar.mount(el)
    } catch {
      if (token !== generation || !el.isConnected) return
      el.innerHTML = '<div class="wrap preparing"><p role="alert">暂时没能打开每日一页。</p><div class="actions"><button class="btn" type="button">重新打开</button><a href="#books">先去书架</a></div></div>'
      el.querySelector('button').onclick = () => location.reload()
    }
  }
  function leave() {
    ++generation
    if (mounted) {
      mounted = false
      window.HHQCalendar?.unmount?.()
    }
  }
  return {shelf,page,leave,enter}
})()


const chunks31=new Map()
function need31(name,url){
 if(chunks31.has(url))return chunks31.get(url)
 let job=new Promise((done,fail)=>{
  const el=document.createElement('script')
  el.src=url;el.async=true
  el.onload=()=>typeof window[name]==='function'?done():fail(Error(name))
  el.onerror=()=>fail(Error(name))
  document.head.append(el)
 }).catch(e=>{chunks31.delete(url);throw e})
 chunks31.set(url,job);return job
}
function modules31(target,tasks){
 for(const [routes,name,url] of [[["vision","courses","about","health","zhongyi","team","contact","account"],"extraPage","/edition-31/js/columns-9a1c25b16eb2.js"],[["study","my"],"enhanceReview","/edition-31/js/review-554fd6cc0954.js"],[["news","world"],"enhanceDispatch","/edition-31/js/dispatch-d9569ecf2ba2.js"]]){
  if(routes.includes(target.slice(1))&&typeof window[name]!=='function')tasks.push(need31(name,url))
 }
}
const seenLeaf31=new Map()
function leafFetch31(key,request){
 const first=window.firstLeaves31?.get(String(key))
 if(!first)return request()
 window.firstLeaves31.delete(String(key))
 return first.then(response=>response?.ok?response:request())
}
function nearby31(r){
 const b=r.b
 if(!b||b.restricted||!["geming-de-zuzhi-luoji","guangyao-xinkangmei","meng-zhong-deng","shenti-shiheng","renjian-huayan","jing-mi-de-kuang-chao","renjian-tanjing","yizhou-yihui"].includes(b.id)||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return
 const next=b.chapters?.[Number(r.i)+1]
 if(!next||next.leaf===r.c.leaf||!next.leaf||next.paragraphs)return
 const key=next.leaf
 setTimeout(()=>{
  if(reading!==r||seenLeaf31.has(key)||partLoads31.has(key)||document.hidden||next.paragraphs)return
  leaf31(key,true).then(x=>{
   if(next.paragraphs)return
   seenLeaf31.clear();seenLeaf31.set(key,x)
  }).catch(()=>{})
 },750)
}
// Replacing a daily edition must also invalidate its responsive sources.
function liveArt31(pic,src){
 if((pic.dataset.fastSrc||pic.getAttribute('src'))===src)return
 pic.removeAttribute('srcset');pic.removeAttribute('sizes')
 pic.dataset.fastSrc=src;pic.style.removeProperty('visibility');pic.src=src
}
let nearImages31
function mountFast31(html,k){
 nearImages31?.disconnect()
 if(!['home','books','design','music','morning','research','courses','health','about','vision'].includes(k)||!html.includes('<img')){
  main.innerHTML=html;return
 }
 const previews={"/founders/assets/002-thomas-edison/cover.jpg":{"width":1600,"small":[[360,"/edition-31/art/preview/cover360-368c5b4da5c9.webp"],[720,"/edition-31/art/preview/cover720-8ace940e0a29.webp"]]},"/books/chuan-yue-shi-kong-de-ai/assets/cover.webp":{"width":918,"small":[[336,"/edition-31/art/preview/cover336-953bd0ae7779.webp"]]},"/edition-31/art/winter31.jpg":{"width":480,"small":[[384,"/edition-31/art/preview/winter31384-3017b43de5db.webp"]]},"/edition-31/media/images/shixu.jpg":{"width":3000,"small":[[540,"/edition-31/art/preview/shixu540-2af7d8be60af.webp"]]},"/edition-31/media/images/xiangsheng.jpg":{"width":3000,"small":[[540,"/edition-31/art/preview/xiangsheng540-c6aaa000bcf6.webp"]]}},temp=document.createElement('template')
 temp.innerHTML=html
 const after=new Map()
 let covers=0
 for(const x of temp.content.querySelectorAll('img')){
  const url=x.getAttribute('src')
  if(!url||!url.startsWith('/'))continue
  const book=!!x.closest('.shelf .cover')
  let set=x.getAttribute('srcset'),sizes=x.getAttribute('sizes')
  let priority=false,src=url
  if(url.startsWith('/founders/')){
   x.addEventListener('error',()=>{
    if(x.dataset.fastSrc!==url||!x.hasAttribute('srcset'))return
    x.removeAttribute('srcset');x.removeAttribute('sizes');x.src=url
   },{once:true})
  }
  if(book){
   covers++
   if(url.includes('/edition-20261213/')&&url.endsWith('-320.webp')&&set){
    set=url+' 320w, '+url.replace('-320.webp','-640.webp')+' 640w'
   }
   if(url.endsWith('lun-hui-zhi-yan-1-640-9c5e330ac79e.webp')){
    src='/assets/covers/lun-hui-zhi-yan-1-320-8ed45a059cf2.webp'
    set=src+' 320w, '+url+' 640w'
   }
   if(set)sizes='(max-width: 740px) 41vw, (max-width: 1000px) 27vw, 215px'
   priority=k==='books'&&covers<=3
  }
  const alt=previews[url]
  if(alt){
   set=alt.small.map(([w,u])=>u+' '+w+'w').concat(url+' '+alt.width+'w').join(', ')
   sizes=book?'(max-width: 740px) 42vw, 230px':url.includes('/founders/')?(x.closest('.firstread')?'(max-width: 740px) 30vw, 340px':'(max-width: 740px) 85vw, 540px'):url.includes('winter31')?'(max-width: 740px) 32vw, 300px':'(max-width: 740px) 46vw, 430px'
  }
  if(k==='music'&&x.closest('.albums'))x.setAttribute('fetchpriority','low')
  x.decoding='async'
  x.dataset.fastSrc=url
  const reveal=()=>{
   if(x.dataset.fastSrc!==url)return
   if(sizes)x.sizes=sizes
   if(set)x.srcset=set
   if(x.getAttribute('src')!==src)x.src=src
  }
  if(priority){
   x.loading='eager';x.setAttribute('fetchpriority','high');reveal()
  }else if('IntersectionObserver' in window&&(book||x.loading==='lazy'||x.closest('.firstread,.albums,.block,.designs'))){
   x.removeAttribute('srcset');x.removeAttribute('src');x.loading='eager'
   x.style.visibility='hidden'
   after.set(x,()=>{reveal();x.style.removeProperty('visibility')})
  }else reveal()
 }
 main.replaceChildren(temp.content)
 if(!after.size)return
 const io=nearImages31=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue
   const el=entry.target
   after.get(el)?.();after.delete(el);io.unobserve(el)
  }
  if(!after.size)io.disconnect()
 },{rootMargin:'160px 0px'})
 for(const el of after.keys())io.observe(el)
}


function render(){
 calendar31.leave()
 const legacy=location.hash.match(/^#(?:books?|read)\/([a-z0-9-]+)(?:\/([^/?]+))?/)
 if(legacy?.[1]===yiwen31.id){location.replace(yiwen31.url);return}
 const enteringVillage=legacy?.[1]===villageV5.id
 if(legacy&&legacy[1]==='yuan-shang-ji-mo-de-cun-zhuang'){
  location.replace('/books/yuan-shang-ji-mo-de-cun-zhuang/');return
 }
 if(legacy&&legacy[1]==='chuan-yue-shi-kong-de-ai'){
  const slug=legacy[2]||''
  const number=/^(?:letter-)?(?:[0-9]|[01][0-9]|2[0-8])$/.test(slug)?Number(slug.replace('letter-','')):-1
  const path=number>=0?'letter-'+String(number).padStart(2,'0')+'.html':''
  const n=location.hash.split('/')[3]
  const anchor=path&&/^\d{1,3}$/.test(n||'')?'#b-'+String(Number(n)+1).padStart(3,'0'):''
  location.replace('/books/chuan-yue-shi-kong-de-ai/'+path+anchor);return
 }
 if(legacy&&legacy[1]==='lun-hui-zhi-yan-1'){
  const chapter=legacy[2]&&/^(?:prologue|chapter-(?:0[1-9]|10))$/.test(legacy[2])?legacy[2]+'.html':''
  location.replace('/books/lun-hui-zhi-yan-1/'+chapter);return
 }

 if(legacy&&legacy[1]==='denghuo-yu-shanlu'){location.replace('#books');return}
 if(location.hash==='#private'){location.replace('/account/founders/');return}
 const turn=++busy31
 const target=location.hash.split('/')[0]
 const requiresData=['#read','#book','#essay','#article','#courses','#vision','#health','#zhongyi','#about','#contact','#team','#search'].includes(target)||/^#(books)\/.+/.test(location.hash)
 const tasks=[]
 modules31(target,tasks)
 if(requiresData){
  const entry=leafItem31(location.hash)
  if(!full31||(enteringVillage&&!Array.isArray(villageV5.chapters))||(entry&&!Array.isArray(entry.paragraphs)))tasks.push(chapterReady31(location.hash))
 }
 window.editionDaily31.prepare(target,tasks)
 if(tasks.length){
 let timer=setTimeout(()=>{if(busy31===turn){if(reading){remember();reading=null}document.body.classList.remove('still');stopVoice();waitStage31(target.slice(1))}},300)
 Promise.all(tasks).then(()=>{clearTimeout(timer);if(turn===busy31)render()}).catch(()=>{clearTimeout(timer);if(turn===busy31){if(reading)remember();reading=null;document.body.classList.remove('still');stopVoice();waitStage31(target.slice(1));$('.preparing [role=status]').textContent='这一页没能载入。可以重试，也可以先读已打开的内容。'}})
 return
 }
 window.onBooksLeave?.();window.leaveHarbor?.();window.W31?.leave?.();window.exitStudio31?.()
 
 if(box.open)box.close()
 remember();clearTimeout(restoreTimer);stopVoice();reading=null;context=null;holdScroll=false
 let split;try{split=decodeURIComponent(location.hash.slice(1)).split('/')}catch{split=[]}
 let [k,a,b,c]=split.map(s=>s.split('?')[0]);k=k||'home'
 const wasSearch=k==='search'
 k=({articles:'essays',article:'essay',zhongyi:'health',entrance:'home',search:'home',poetry:'poems',my:'study'})[k]||k
 if(k==='books'&&byId(books,a))k='book'
 if(k==='read'&&b)b=/^\d+$/.test(b)?legacyUnitYh31(a,b):byId(books,a)?.chapters.findIndex(ch=>ch.id===b)
 if(k==='essay'&&!byId(HHQESSAYS,a)&&poems.some(x=>x.groupId===a)){k='poems';a=poems.find(x=>x.groupId===a).part}
 if(k==='poems'&&a&&poems.some(x=>x.groupId===a))a=poems.find(x=>x.groupId===a).part
 if(k==='private'&&owner){location.replace(mine());return}
 if(k==='home'&&['ink','journal','night','boat'].includes(a))save('view31',a)
 const navKey=({book:'books',read:'books',essay:byId(HHQESSAYS,a)?.kind==='诗歌'?'poems':'essays',news:'world',research:'morning',world:'world'})[k]||k
 prevPage=current;current=navKey
 mast(navKey)
 const routes={
 calendar:()=>calendar31.page(a,b),home:()=>home(read('view31','boat')),design:directions,books:()=>collection(k),poems:()=>collection(k,a),essays:()=>collection(k,a),book:()=>detail(byId(books,a)),read:()=>article(byId(books,a),Number(b||0),c),essay:()=>article(byId(HHQESSAYS,a),0,b),news:()=>W31.resolve(a,b,c),music:()=>music(a),study:()=>personal(a),morning,world:()=>W31.page(a,b),research:()=>research(a),private:()=>page('私人书房','账号与阅读权限','',gate())}
 let html=Object.hasOwn(routes,k)?routes[k]():['vision','courses','about','health','team','contact','account'].includes(k)?window.extraPage(k):missing()
 editionBegin(k);mountFast31(html,k);window.firstRelease31?.();main.focus({preventScroll:true});document.title=(reading?.c.title||context?.title||sectionNames[k]||'来坐一会儿')+' · 何华清'
 scrollTo(0,0);window.onBooksReady?.();editionMount(k);if(reading){afterRead();nearby31(reading)}
 if($('#lake'))makeBoat31($('#lake'))

 if(k==='world'||k==='news')window.W31?.mount?.()
 window.mountStudio31?.(k,a,b);plusMount(k,a);window.editionDaily31.mount(k)
 calendar31.enter(k)
 if(k==='study'&&a)$('#deskbar').scrollIntoView({block:'start'})
 if(k==='research'&&f3All.some(v=>v.sections.some(x=>x.id===a))&&innerWidth<750)$('.research>div').scrollIntoView({block:'start'})
 syncMusic();if(wasSearch){qterm=a||'';searchPanel()}
}
document.onclick=e=>{
 const a=e.target.closest('a'),button=e.target.closest('[data-do]'),song=e.target.closest('[data-play]')
 if(a){
 if(box.open)box.close()
 const h=a.getAttribute('href')
 if(h==='#main'){e.preventDefault();main.focus();scrollTo(0,0)}
 else if(h===location.hash){e.preventDefault();scrollTo(0,0)}
 else if(h?.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}
 else if(!h?.startsWith('#'))remember()
 }else if(button){
 const [k,...args]=button.dataset.do.split('/');if(Object.hasOwn(actionsMap,k))actionsMap[k](...args)
 }else if(song)play(song.dataset.play)
 else if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()}
}
document.addEventListener('input',e=>{const k=e.target.dataset.findbook;if(k){const root=e.target.parentElement;$('.chapterlist',root).innerHTML=listCh(k==='world'?news:byId(books,k),e.target.value.trim(),reading?.i)}})
document.addEventListener('keydown',e=>{if(!box.open&&!e.metaKey&&!e.ctrlKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){if(e.key==='/'){e.preventDefault();searchPanel()}if(e.key==='Escape'&&reading)stopVoice()}})
window.addEventListener('scroll',()=>{if(!reading||holdScroll)return;progress();clearTimeout(restoreTimer);restoreTimer=setTimeout(remember,160)},{passive:true})
window.addEventListener('pagehide',()=>{remember();persistMusic()})
window.addEventListener('pageshow',e=>{if(e.persisted&&current==='study')render()})
if('scrollRestoration'in history)history.scrollRestoration='manual'
document.documentElement.classList.toggle('dark',read('dark',false));setType();fix31()
window.addEventListener('hashchange',render)
/* 站内日刊。只读取两份公开目录和读者打开的公开晨报，不向服务器提交阅读记录。 */
;(() => {
 'use strict'
 const web=/^https?:$/.test(location.protocol)
 const day=x=>typeof x==='string'&&/^20\d\d-[01]\d-[0-3]\d$/.test(x)
 const beijing=()=>new Date(Date.now()+28800000).toISOString()
 const first='2026-12-13', rows=new Map(),requests=new Map()
 const text=x=>typeof x==='string'&&x.trim()&&!/[<>\u0000-\u0008]/.test(x)
 const root=(s,n=main)=>n?.querySelector(s)
 const revision=new Map([[first,'036215f30b3166b4']])
 const nowKey=()=>Math.floor(Date.now()/60000)
 const validDay=x=>day(x)&&x<=beijing().slice(0,10)&&(x!==beijing().slice(0,10)||beijing().slice(11,13)>='07')
 let archive=[], editions=[], founder=null, page=''
 async function json(path){
  const early=window.startNews31
  if(early?.path===path){
   window.startNews31=null
   const val=await early.data
   if(Array.isArray(val))return val
  }
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),3400)
  try{
   const res=await fetch(path,{method:'GET',mode:'same-origin',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal:abort.signal})
   if(!res.ok)throw Error('index')
   return await res.json()
  } finally {clearTimeout(timer)}
 }
 function once(key,op){
  const minute=nowKey()
  if(rows.get(key)===minute)return null
  if(requests.has(key))return requests.get(key)
  const request=Promise.resolve().then(op).catch(()=>{}).finally(()=>{rows.set(key,minute);requests.delete(key)})
  requests.set(key,request)
  return request
 }
 function publicRows(){
  return once('archive',async()=>{
   const data=await json('/morning/archive.json?at='+nowKey())
   if(!Array.isArray(data))return
   archive=data.filter(e=>e&&validDay(e.date)&&text(e.title)&&e.public!==false)
    .sort((a,b)=>b.date.localeCompare(a.date)).filter((e,i,a)=>!i||e.date!==a[i-1].date)
  })
 }
 function publicFounder(){
  return once('founders',async()=>{
   const data=await json('/founders/catalog.json?at='+nowKey())
   if(!Array.isArray(data))return
   editions=data.filter(f=>f?.public===true&&validDay(f.date)&&
    (f.number>f3Latest.number?f.date>f3Latest.date:f3All.some(x=>f.number===x.number&&f.slug===x.slug&&f.date===x.date))&&Number.isInteger(f.number)&&f.number>0&&text(f.slug)&&
    /^\d{3,}-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(f.slug)&&f.slug.split('-')[0]===String(f.number).padStart(3,'0')&&
    [f.title,f.person,f.question,f.image].every(text)&&/^assets\/(?:[\w-]+\/)*[\w.-]+\.(?:webp|png|jpe?g|avif|svg)$/i.test(f.image))
    .sort((a,b)=>b.date.localeCompare(a.date))
   founder=editions.find(f=>f.number>=f3Latest.number)||null
   if(searchData){
    searchData=null
    if(box.open&&box.querySelector('#query')&&box.querySelector('#matches')){
     searchData=indexSite();results()
    }
   }
  })
 }
 function lookup(){if(web)publicFounder()}
 function index(push){
  push('晨读','/founders/','创始人晨读 · 最新一期','创始人晨读')
  push('晨读','/founders/archive.html','创始人晨读 · 往期与专题','创始人晨读')
  for(const f of editions){
   const tag=['创始人晨读','第 '+String(f.number).padStart(3,'0')+' 期',f.person,f.date,f.topic].filter(text).join('　')
   push('晨读','/founders/'+f.slug+'.html',f.title,tag,[f.question,f.description].filter(text).join(' '))
  }
  for(const v of f3Index)if(v.number>2&&!editions.some(f=>f.slug===v.slug))push('晨读',v.url,v.title,v.person+'　创始人晨读')
  if(!editions.some(f=>f.number===2))push('晨读',pub002,'灯亮之后，谁来收账？','托马斯·爱迪生　创始人晨读')
  if(!editions.some(f=>f.number===1))push('晨读',pub,'长椅上的父亲','沃尔特·迪士尼　创始人晨读')
 }
 function requireValue(x){if(!x)throw Error('format')}
 function refsOf(r){
  requireValue(Array.isArray(r))
  return r.map(t=>{
   requireValue(Array.isArray(t)&&t.length===2&&t.every(text)&&/^https:\/\//.test(t[1]))
   const u=new URL(t[1]);requireValue(!u.username&&!u.password)
   return {title:t[0],url:t[1]}
  })
 }
 function toBook(e,j){
  requireValue(j.layout==='digest-v2'&&e.date===j.date&&e.title===j.title&&j.title===j.briefs[0].title&&
   j.briefs.length===5&&j.feature.sections.length&&text(j.feature.title)&&text(j.model.name)&&
   j.signals.length&&j.topics.every(text)&&Number.isInteger(j.no)&&text(j.time)&&text(j.closing)&&text(j.lead))
  const sections=[]
  function add(row,group,title=row.title){
   requireValue(text(row.text)&&text(group)&&text(title))
   const refs=refsOf(row.refs)
   const item={title,group,paragraphs:[row.text],refs,url:refs[0]?.url||''}
   sections.push(item);return item
  }
  for(const v of j.briefs){requireValue(text(v.tag));add(v,'头版 · '+v.tag)}
  j.feature.sections.forEach((v,i)=>add(v,'今日深读',i?v.title:j.feature.title+'　｜　'+v.title))
  add(j.model,'每日思维 · '+j.model.name)
  for(const v of j.signals)add(v,'接下来，看什么？')
  for(const [k,group] of [['week','星期日复盘'],['month','月度复盘'],['fixes','更正']])for(const v of j[k]||[])add(v,group)
  for(const v of j.reviews||[]){requireValue(day(v.date));add(v,'往期核验',v.date+' 的判断')}
  if(j.chart){
   const v=j.chart
   requireValue(text(v.title)&&text(v.unit)&&v.labels.every(text)&&v.values.every(Number.isFinite)&&v.labels.length===v.values.length)
   add({title:v.title,text:v.labels.map((l,i)=>l+'　'+v.values[i]+' '+v.unit).join('\n'),refs:v.refs},'今日深读')
  }
  const q=j.quiz
  requireValue(day(q.due)&&[q.question,q.yes,q.no,q.verdict].every(text))
  const quiz=add({text:q.yes,refs:q.refs},'今日判断',q.question)
  quiz.paragraphs=['支持这一判断的理由',q.yes,'相反的理由',q.no,'本期判断与核验方法',q.verdict]
  quiz.due=q.due
  if(q.result&&q.due<=beijing().slice(0,10)&&text(q.result.text))quiz.result={text:q.result.text,refs:refsOf(q.result.refs)}
  sections.push({title:'留一问',paragraphs:[j.closing],group:'收尾'})
  const b={id:j.date,date:j.date,url:'https://www.hehuaqing.com/morning/'+j.date+'/',title:j.title,desc:j.lead,
   number:j.no,time:j.time,rev:String(e.rev||''),topics:j.topics,edition:text(j.edition)?j.edition:'晨读',sections}
  const ids=sections.map((_,i)=>W31.href(b,i))
  requireValue(new Set(ids).size===ids.length)
  return b
 }
 function fill(e){
  if(!e||revision.get(e.date)===String(e.rev||'1'))return null
  const rev=String(e.rev||'1')
  return once(e.date+'-'+rev,async()=>{
   const j=await json('/morning/'+e.date+'/issue.json?v='+encodeURIComponent(rev))
   const b=toBook(e,j)
   const i=HHQNEWS.findIndex(old=>old.date===b.date)
   if(i>=0)HHQNEWS[i]=b;else HHQNEWS.push(b)
   HHQNEWS.sort((x,y)=>y.date.localeCompare(x.date));news=HHQNEWS[0]
   revision.set(e.date,rev)
  })
 }
 // 共用原路由的异步等候逻辑。切换栏目不会覆盖正在填写的判断、追踪或手记。
 function prepare(target,tasks){
  if(!web||!['#world','#news'].includes(target))return
  const requested=location.hash.split('/').slice(1,3).find(day)
  const pending=publicRows()
  if(pending){tasks.push(pending);return}
  const next=fill(requested?archive.find(e=>e.date===requested):archive[0])
  if(next)tasks.push(next)
 }
 function anchor(h,t,cls='more'){
  const a=document.createElement('a');a.className=cls;a.href=h;a.textContent=t;return a
 }
 function setLink(node,h){if(node)node.setAttribute('href',h)}
 function founderFeature(){
  const f=founder, lead=root('.founderSpread'),home=root('.firstread .story')
  if(lead&&!root('[data-ed-archive]',lead)){
   const a=anchor('/founders/archive.html','全部期刊')
   a.dataset.edArchive='1';a.style.marginInlineEnd='1.4em'
   root('.actions',lead)?.after(a)
  }
  if(lead&&f){
   const open=root('.actions [href="/founders/"]',lead)
   if(open){open.title='读创始人晨读最新一期';open.setAttribute('aria-label','读公开版 · 最新一期')}
  }
  if(!f)return
  const dest='/founders/'+f.slug+'.html',hero=root('.wrap.journal')
  if(hero&&hero.dataset.edIssue!==f.slug){
   hero.dataset.edIssue=f.slug
   root('.eyebrow',hero).textContent='何华清的创始人晨读　／　第 '+String(f.number).padStart(3,'0')+' 期'
   root('h1',hero).textContent=f.title
   root('p',hero).textContent=[f.person,f.topic].filter(text).join(' · ');edPhrase(root('p',hero))
   const img=root('img',hero);liveArt31(img,'/founders/'+f.image);img.alt=f.person+' · 创始人晨读'
  }
  const idx=String(f.number).padStart(3,'0'),src='/founders/'+f.image
  for(const box of [lead,home]){
   if(!box||box.dataset.edIssue===f.slug)continue
   box.dataset.edIssue=f.slug
   const pic=root('img',box)
   if(pic){
    const previous=pic.getAttribute('src')
    pic.addEventListener('error',()=>{if(pic.getAttribute('src')===src&&!pic.currentSrc.includes('/edition-31/art/preview/')){pic.hidden=true;pic.removeAttribute('src')}},{once:true})
    pic.alt=f.person+' · 创始人晨读';pic.hidden=false;pic.style.objectPosition=f.slug==='001-walt-disney'?'50% 68%':''
    if(src!==previous)liveArt31(pic,src)
   }
   if(box===lead){
    root('.eyebrow span',box).textContent='第 '+idx+' 期'
    const date=root('.issue-date',box);date.dateTime=f.date;date.textContent=f.date.replaceAll('-','.')
    root('h2 a',box).textContent=f.person
    root('.lead',box).textContent=f.question;edPhrase(root('.lead',box))
    for(const a of box.querySelectorAll('.founderImage,h2 a,.actions a'))if(a.getAttribute('href')?.startsWith('/founders/'))setLink(a,dest)
    const old=root('a[href="#research"]',box);if(old)old.textContent=f.number===f3Latest.number?'查访谈、账本与出处':'第 '+f3Latest.num+' 期研究索引'
   }else{
    root('.eyebrow',box).textContent='第 '+idx+' 期　／　'+f.person
    setLink(root('a.portrait',box),dest)
    setLink(root('h2',box)?.closest('a'),dest)
    root('h2',box).textContent=f.title
    root('p',box).textContent=f.question;edPhrase(root('p',box))
   }
  }
 }
 function updateCards(){
  founderFeature()
  const current=archive[0],top=root('.topnews')
  if(!current)return
  const h='#world/front/'+current.date
  if(top&&current.date!==first){
   root('.eyebrow',top).textContent=current.date.replaceAll('-',' . ')+'　／　头版'
   root('h3',top).textContent=current.title
   const links=top.querySelectorAll('a')
   setLink(links[0],h)
   if(links[1]){links[1].textContent='读本期七栏　→';setLink(links[1],h)}
  }
  if(page==='morning'){
   const row=root('.row[href="#world"]')
   if(row){root('small',row).textContent='世界晨报　／　'+current.date;root('h3',row).textContent=current.title}
  }
 }
 function world(){
  const panel=root('.w31[data-day]')
  if(!panel)return
  const zone=panel.dataset.zone
  const latest=root('.w-editions>a:first-child',panel)
  if(latest&&zone!=='mine'){
   latest.textContent='最新一期';latest.href='/morning/';latest.removeAttribute('aria-current')
   latest.setAttribute('aria-label','读世界晨报最新一期')
   latest.style.color='var(--red)';latest.style.boxShadow='inset 0 -2px currentColor'
  }
  if(zone==='library'){
   const col=root('.w-col h1',panel)
   if(col)col.after(anchor('/morning/#library','按日期查找全部晨报　→'))
  }
  if(zone==='front'&&archive.length&&panel.dataset.day!==archive[0].date&&!root('.w-note:not([hidden])',panel)){
   const item=anchor('/morning/','已刊登 '+archive[0].date+' 的晨报　→','w-note')
   root('.w-nav',panel)?.after(item)
  }
 }
 function refresh(){
  if(!web||document.hidden||!['home','morning','world'].includes(page))return
  const pending=[publicRows()]
  if(page!=='world')pending.push(publicFounder())
  Promise.all(pending).then(()=>{if(['home','morning'].includes(page))updateCards()})
 }
 function mount(k){
  page=k
  if(k==='world')world()
  if(k==='home'||k==='morning'){updateCards();refresh()}
 }
 document.addEventListener('visibilitychange',refresh)
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
 setInterval(refresh,180000)
 window.editionDaily31 = {prepare,mount,index,lookup}
})()

render()



;(()=>{
 const chars=new Set("一丁七万丈三上下不与丐丑专且世丘丙业丛东丝丞丢两严丧个丫中丰串临丸丹为主丽举乃久么义之乌乍乎乏乐乔乖乘乙九乞也习乡书买乱乳乾了予争事二于亏云互五井亘亚些亡亢交亥亦产亩享京亭亮亲亵人亿什仁仅仇今介仍从仑仓仔他仗付仙代令以仨仪们仰仲件价任份仿企伊伍伎伏伐休众优伙会伞伟传伤伦伪伫伯估伴伸伺似伽佃但位低住佑体何余佛作你佣佩佬佳佼使侃侄侈例侍供依侣侥侧侮侯侵便促俄俗俘保信俨俩俭修俯俱倍倒倘候倚借倡倦倩倪债值倾假偈偌偎偏偕做停健偶偷偿傅傍储催傲傻像僚僧僵僻儒儿兀允元兄充兆先光克免兑兔党兜入全八公六兮兰共关兴兵其具典养兼兽冀内冈册再冒冕冗写军农冠冤冥冬冯冰冲决况冶冷冻净凄准凉凋凌减凑凝几凡凤凭凯凰凳凶凸凹出击函凿刀刃分切刊刍刑划列刘则刚创初删判刨利别刮到制刷券刹刺刻剂剃削前剑剔剖剥剧剩剪副割剽剿劈力劝办功加务劣动助努劫励劲劳势勃勇勉勋勒勘募勤勺勾勿匀包匆匈化北匙匝匠匣匪匮匹区医匾匿十千升午半华协卐卑卒卓单卖南博卜占卡卢卦卧卫印危即却卵卷卸卿厂厄厅历厉压厌厕厘厚厝原厢厥厦厨去县参又叉及友双反发叔取受变叙叛叠口古句另叨叩只叫召叭叮可台叱史右叶号司叹叽吁吃各合吉吊同名后吏吐向吓吗吙君吝吞吟否吧吨含听吭启吱吴吵吸吹吻吼吽吾呀呆呈告呐呕呗员呢周味呵呼命咀咂咆和咎咏咐咒咔咕咖咙咚咣咦咧咨咪咫咬咯咱咳咸咽哀品哄哆哇哈哉响哎哑哒哗哟哥哦哧哨哩哪哭哮哲哼哽唇唐唠唤唧唬售唯唱唵唾啃啄商啊啕啡啤啥啦啪啬啰啷喂喃善喇喉喊喔喘喜喝喧喷喻喽嗅嗑嗒嗓嗔嗜嗝嗡嗤嗦嗨嗯嗽嘈嘉嘘嘛嘱嘲嘴嘶嘿噗噜器噩噪噬噶噼嚎嚏嚓嚣嚷嚼囊囚四回因团园困围固国图圆圈土圣在圭地圳场圾址均坊坍坎坏坐坑块坚坛坟坡坤坦坯坷垂垃垄型垒垛垠垢垫垮埂埃埋城埔域埭埵執培基堂堆堕堡堪堵塌塑塔塘塞填境墓墙增墨壁壤士壮声壳壶处备复夏夕外多夜够大天太夫央失头夷夸夹夺奇奈奉奋奏契奔奖套奘奠奢奥女奴奶奸她好如妃妄妆妇妈妒妖妙妥妨妮妯妲妹妻姆始姐姑姓委姜姣姥姨姻姿威娃娇娌娑娘娜娱娴娶婆婉婚婪婴婶婷婿媒媚媳嫁嫂嫉嫌嫣嫩子孔孕字存孙孝孟孢季孤学孩宁它宅宇守安宋完宏宗官宙定宛宜宝实宠审客宣室宪宫宰害宴宵家容宽宾宿寂寄密寇富寐寒寓寝寞察寡寤寥寨寮寰寸对寺寻导寿封射将尊小少尔尖尘尚尝尤尧尬就尴尸尺尼尽尾尿局屁层居屈屉届屋屎屏屑展属屠屡履山岁岂岔岖岗岚岛岩岭岳岸峡峨峰峻崇崎崖崛崩崭崽嵌嵩巅巍川州巡巢工左巧巨差己已巴巷巾币市布帅帆师希帐帕帖帘帚帜帝带帧席帮帷常帽幂幅幕幡幢干平年并幸幻幼幽广庄庆庇床序庐库应底店庙府庞废度座庭庵康庸庾廉廊廓廪延廷建开异弃弄弈弊式弓引弗弘弛弟张弥弦弩弯弱弹强弼归当录形彩彪彭彰影彷役彻彼往征径待很徉徊律徒得徘徜御徨循微德徽心必忆忌忍忏志忘忙忠忧快念忽忿怀态怅怎怒怔怕怖怙怜思怠怡急性怨怪怯总怼恁恋恍恐恒恕恚恢恤恨恩恪恬恭息恰恳恶恻恼悄悉悔悕悖悟悠患悦您悬悭悯悲悸悼情惆惊惑惕惘惚惜惟惠惦惧惨惩惫惬惭惮惯惰想惹惺愁愆愈愉愍意愚感愣愤愧愿慈慌慎慑慕慢慧慨慰慵慷憋憍憎憧憨憬憾懂懈懊懒懦戈戏成我戒或战戚戛截戳戴户房所扁扇扈扉手才扎扑扒打扔托扛扣扥执扩扪扫扬扭扮扯扰扳扶批扼找承技抄抉把抑抒抓投抖抗折抚抛抠抡抢护报披抬抱抵抹押抽抿拂拄担拆拇拈拉拌拍拎拐拒拓拔拖拘拙招拜拟拢拣拥拦拧拨择括拭拯拳拴拷拼拽拾拿持挂指按挎挑挖挚挟挠挡挣挤挥挨挪挫振挺挽捂捅捆捉捋捍捎捏捐捕捞损捡换捣捧据捱捶捷捺捻掀掂授掉掌掏掐排掘掠探接控推掩措掬掰掸掺揉描提插握揣揪揭援揽搀搁搂搅搏搐搓搜搞搡搪搬搭携摁摄摆摇摈摊摒摔摘摞摧摩摸撇撑撒撕撞撤撩播撮撵撼擅操擤擦攀攒攘攥攫支收改攻放政故效敌敏救教敛敞敢散敦敬数敲整敷文斋斌斑斓斗料斜斟斤斥斧斩断斯新方施旁旅旋族旗无既日旦旧旨早旬旭旱时旷旺昂昇昌明昏易昔星映春昧昨是昵昼显晃晋晌晒晓晕晚晦晨普景晰晴晶智晾暂暄暇暑暖暗暮暴曙曝曦曰曲更曹曼曾替最月有朋服朔朗望朝期朦木未末本札术朱朴朵机朽杀杂权杆杈杉李杏材村杖杜杞束杠条来杨杭杯杰杵松板极构枉析枕林枚果枝枢枪枯架枷枸柏某染柔柜柠查柯柱柳柴栀标栈栋栏树栓栗校株样核根格栽桂桃框案桌桎桐桑桓档桥桨桩桶梁梅梏梢梦梧梨梭梯械梳梵检棉棋棍棒棕棘棚棠森棱棵棺椅植椒楚楞楣楫楷楼概榕榜榨榻槃槌槐槛槽樟模横樱橘橙橡橱橹檐檬欠次欢欣欧欲欺款歇歉歌止正此步武歧歪歹死殆殉殊残殖殴段殷殿毁毅毋母每毒比毕毗毛毫毯氏民气氛氢氧氮水永汁求汇汉汗汝江池污汤汪汰汲汹決汽沁沉沌沐沓沙沛沟没沦沧沫沮河油治沾沿泄泉泊泌法泛泞泡波泣泥注泪泰泳泼泽洁洇洋洒洗洛洞津洪洲活洼洽派流浅浆浇浊测济浏浑浓浙浦浩浪浮浴海浸涂涅消涉涌涕涛涝涟涡涤润涨涩涪涯液涵涸淀淆淇淋淌淘淡淤淫淮深淳混淹添清渊渍渎渐渔渗渠渡渥温港渲渴游渺湃湖湘湾湿溃溅溉溏源溜溢溪溯溶溺滋滑滔滚滞满滤滥滨滩滴漂漆漉漏演漕漠漩漪漫漱漾潇潘潜潦潭潮潺澄澈澎澜澡澳激濒濛濡濯瀑瀚灌火灭灯灰灵灶灼灾灿炉炎炒炖炙炜炫炬炭炮炷炸点炼炽烁烂烈烊烘烙烛烟烤烦烧烫烬热烹烽焉焕焙焚焦焰然煌煎煤煦照煮煽熄熏熔熙熟熬熵燃燎燕燥燧爆爬爰爱爵父爷爸爹爽片版牌牖牙牛牟牢牧物牲牵特牺犊犟犬犯状犷犹狂狈狐狗狞狠狡狩独狭狮狰狱狼猎猛猜猝猥猩猪猫献猴玄率玉王玛玩玫玮环现玲玷玻珊珍珑珞珠班球理琐琢琦琳琴瑕瑜瑞瑟瑰璀璃璋璎璞璨瓜瓢瓣瓤瓦瓶瓷甘甚甜生甥用甩田由甲申电男甸画畅界畏畔留畜略番畴疆疏疑疗疙疚疡疤疫疮疯疲疵疹疼疾病症痊痒痕痘痛痞痤痪痰痴痹瘀瘠瘤瘥瘦瘩瘪瘫瘴瘸瘾癌癖登白百皂的皆皇皈皮皱皿盅盆盈益盎盏盐监盒盔盖盗盘盛盟目盯盲直相盹盼盾省眉看真眠眨眩眯眶眷眺眼着睁睛睡督睦睫睬睹睺瞄瞅瞋瞎瞒瞥瞧瞪瞬瞻瞿矛矣知矩矫短矮石矶矿码砂砌研砖破砸砺砾础硌硕硬确碌碍碎碑碓碗碜碟碧碰碳碾磁磅磕磨磷礴示礼社祇祈祉祐祖祝神祟祠祥票祭祯祷祸禀禁禄禅福离秀私秃秉秋种科秒秘租秤秦秩积称移秽稀程稍税稚稠稣稳稻稼稽稿穆穑穗穴究穷穹空穿突窃窄窍窒窗窘窝窟窣窥窦窸窿立竖站竞竟章童竭端竹竺竿笃笑笔符笨第笼等筋筏筐筑筒答策筛筝筷筹签简箍算管箭箱篇篓篙篝篮篱篷篾簇簧籍米类籽粉粒粗粘粝粟粤粥粮粹精糊糕糖糗糙糟糠系紊素索紧紫累絮縻繁纠红纤约级纪纯纱纲纳纵纷纸纹纽线练组绅细织终绉绊绍绎经绑绒结绕绘给绚络绝绞统绢绣继绩绪续绮绰绳维绵绷绸绺综绽绿缄缅缈缎缓缔缕编缘缚缝缠缢缤缥缩缪缭缮缴缸缺罐网罕罗罚罢罩罪置署羁羊美羔羞羡群羽翁翅翌翔翘翠翩翱翻翼耀老考者耆而耍耐耕耗耘耦耨耳耶耸耻耽耿聂聆聊职联聘聚聪肃肆肉肋肌肖肘肚肝肠股肢肤肥肩肮肯育肴肺肾肿胀胁胃胄胆背胎胖胜胝胞胡胧胱胳胶胸胺能脂脆脉脊脏脐脑脖脘脚脯脱脸脾腆腊腌腐腑腔腕腮腰腹腺腻腼腾腿膀膊膏膛膜膝膨膳膻臂臃臆臣自至致臻舀舂舅舆舌舍舒舔舞舟航般船艘良艰色艳艺艾节芒芜芝芥芦芬芯花芳芹芽苇苍苏苑苒苔苗苛苞苟若苦英苹茂范茄茅茎茧茫茴茵茶荆草荏荐荒荡荣荤荫药荷莉莎莓莫莱莲获莽菊菌菜菩華菲萄萌萍萎萝营萨落著葡董葩葫葬葱蒂蒋蒙蒜蒲蒸蓄蓉蓝蓬蔑蔓蔚蔽蕃蕊蕴蕾薄薛薪薯藉藏藐藕藤藩蘸虎虐虑虔虚虫虹虽虾蚀蚁蚂蚊蚕蚝蛇蛊蛋蛙蛛蛮蛰蛾蜀蜓蜘蜜蜡蜷蜻蝉蝗蝴蝶螂螃融螺蟑蟹蠢血衅行衍衔街衙衡衢衣补表衫衬衰衲衷袁袄袅袈袋袍袒袖袜袤被袭袱裁裂装裕裘裙裟裤裳裸裹褂褒褪褶襟西要覆见观规觅视览觉角解触言誉誓警譬讚计订认讥讨让训议讯记讲讳讶许论讽设访诀证诃评诅识诈诉诊诋词诏译试诗诘诚话诞诠诡询诣诤该详诧诫语误诱诲诳说诵请诸诺读课谀谁调谄谅谈谊谋谎谏谐谓谕谛谜谢谣谤谦谧谨谬谱谴谷豁豆象豪豫豹豺貌贝负贡财责贤败账货质贪贫贬购贯贱贴贵贸费贺贾贿赂资赈赋赌赎赏赐赔赖赚赛赞赠赡赢赤赫走赴赵赶起趁超越趋趟趣足趴趺趾跃跄跋跌跏跑距跟跨跪路跳践跷跺跻踉踊踏踢踩踪踮踹蹈蹑蹦蹬蹭蹲蹼蹿躁身躬躲躺车轨转轮软轰轴轻载轿较辄辅辆辈辉辍辑输辛辜辞辟辣辨辩辫辰辱边辽达迁迂迅过迈迎运近返还这进远违连迟迥迦迪迫迭述迷迹追退送适逃逅逆选逊透逐递途逗通逛逝逞速造逢逮逸逻逼遂遇遍遏遐道遗遛遣遥遭遮遵避邀邂邃邈邑邓那邦邪邮邵邻郁郊郎郑郡部都鄙酌配酒酥酪酬酱酵酶酷酸酿醇醉醋醒醴采释里重野量金鉴针钉钝钟钠钢钥钦钩钮钱钳钵钻钾铁铃铅铛铜铝铭铰铲银铸铺链销锁锄锅锈锉锋锐错锚锡锣锤锥键锯锵锻镇镊镌镚镜镯长闇门闩闪闭问闯闲间闷闹闺闻闽阀阁阂阅阈阎阐阔队阱防阳阴阵阶阻阿陀附际陆陈陋陌降限陕陛陡院除险陪陵陶陷隅隆隋隍随隐隔隘隙障隧隶难雀雁雄雅集雇雏雕雨雪雯零雷雾需霄霆震霉霍霜霞霭露霸霾青静非靠靡面革靶鞋鞞鞭韦韧韩韭音韵页顶顷项顺须顽顾顿颁颂预颅领颇颈颐频颓颖颗题颜额颠颤风飘飙飞食餐饥饨饪饭饮饰饱饲饶饷饺饼饿馁馄馅馆馈馑馒首香馨马驭驮驯驰驱驳驴驶驻驼驾驿骂骄骋验骑骗骚骤骨骸骼髓高髭髻鬼魁魂魅魏魔鱼鲁鲍鲜鳞鸟鸠鸡鸣鸭鸯鸳鸿鹅鹊鹤鹰鹿麓麦麻黄黎黏黑默黛鼓鼠鼻齐齿龄龈龙龟")
 const safe=n=>{
   if(!n)return
   let unknown=Array.from(n.textContent).some(x=>/\p{Script=Han}/u.test(x)&&!chars.has(x))
   n.classList.toggle('whole-font',unknown)
 }
 const run=()=>{
  for(const n of document.querySelectorAll('.wrap.journal h1,.wrap.journal p,.founderSpread h2,.founderSpread .lead,.story h2,.story .eyebrow,.topnews h3,.w-front h1, .w-bites summary>span:nth-child(2),.w-copy,.w31 article h2'))safe(n)
 }
 let raf
 new MutationObserver(()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;run()})}).observe(document.querySelector('#main'),{subtree:true,childList:true,characterData:true})
 document.addEventListener('click',async e=>{
  if(!e.target.closest('[data-release-link]'))return
  const text=e.target.closest('[data-release-link]').dataset.releaseLink
  try{await navigator.clipboard.writeText(text);toast('已复制原文链接')}
  catch{popup('分享原文','<p>只含公开原文地址。</p><textarea id="publish-url" readonly rows="3" style="width:100%;font:16px/1.6 sans-serif;overflow-wrap:anywhere">'+esc(text)+'</textarea>');document.getElementById('publish-url')?.select()}
 })
})()

