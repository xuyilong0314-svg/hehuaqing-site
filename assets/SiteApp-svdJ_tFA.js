// All pre-existing shells load this public entry. No change to the music player.
const sheet = document.createElement('link');
sheet.rel='stylesheet';
sheet.href='/assets/volume-20261213.css';
document.head.append(sheet);
const riverSheet=document.createElement('link');
riverSheet.rel='stylesheet';
riverSheet.href='/assets/river-50014be45d9c.css';
if (!Array.from(document.styleSheets).some(item=>item.href===riverSheet.href)) document.head.append(riverSheet);
export {App} from "./SiteApp-river-28d7d08e1901.js";

// Independent optional newspaper entrance for other reader routes.
import("/morning/gate.js").catch(()=>{});

// Optional endpaper music. The recording only loads on a reader's tap.
import('/assets/river-song-1698a32034e5.js').catch(()=>{});
