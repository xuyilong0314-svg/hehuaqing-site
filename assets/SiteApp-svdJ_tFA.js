// All pre-existing shells load this public entry. No change to the music player.
const sheet = document.createElement('link');
sheet.rel='stylesheet';
sheet.href='/assets/volume-20261213.css';
document.head.append(sheet);
export {App} from "./SiteApp-books-6a4663914574.js";

// Independent optional newspaper entrance for other reader routes.
import("/morning/gate.js").catch(()=>{});
