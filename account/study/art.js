// Ink illustrations for the reading room.
const stillLife = `<svg class="still" viewBox="0 0 380 168" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs><clipPath id="round"><circle cx="226" cy="84" r="76"/></clipPath><linearGradient id="sunwash" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ece8d6"/><stop offset="1" stop-color="#f2eedf"/></linearGradient></defs>
<g clip-path="url(#round)">
 <path fill="url(#sunwash)" d="M145 0h160v152H145Z"/>
 <circle cx="257" cy="48" r="14" fill="#bb603a"/>
 <path fill="#d1d8c8" d="M143 88L186 53l12 8 10-6 39 26 17-9 35 19 24 33H142"/>
 <path fill="#a6b9ab" d="M135 90l22-15 35 20 16-4 26 8 40-26 42-8v62H134Z"/>
 <path fill="#658b7d" d="M139 81q34 3 55 20l11 1 12 6 12-1 36 7 45-26v63H140Z"/>
 <path stroke="#f1e9d5" stroke-width="2" d="M155 111h144m-158 5h84m26 0h50m-142 6h133"/>
 <g stroke="#435d4e" fill="none" stroke-width="1.4"><path d="M186 36q5-1 7 2 1-5 5-6m8 11q4-1 6 2 2-5 6-5"/></g>
</g>
<path fill="#f9f7f0" d="M90 133h232v35H90z"/>
<path d="M12 134h351m-329 7h246m7 0h49m-292 4h92" stroke="#87978a" fill="none"/>
<g fill="#173f35"><path d="M76 64h81l-19-30H95z"/><path d="M113 62h5v65h-5zm-22 66q22-10 47 0v5H91z"/><circle cx="116" cy="32" r="4"/></g>
<path stroke="#c8a978" stroke-width="2" d="M80 60h73"/><path d="M96 65v13" stroke="#573b2f"/><circle cx="96" cy="79" r="2.4" fill="#aa562c"/>
<g fill="#fbf4dd" stroke-width="2.2"><path d="M255 133h83q7-5 0-12h-83z" stroke="#264d42"/><path d="M247 120h86v-11h-86q-5 5 0 11z" stroke="#995233"/><path d="M266 108h69v-9h-69z" stroke="#526d5d"/></g>
<path stroke="#596c5e" d="M265 126h70m-84-11h61m-42-12h60m-52 1v4"/>
<path fill="#f8f0db" stroke="#274b3e" stroke-width="2" d="M133 132l15-17q26-4 49 9 17-13 43-9l14 17-49 1-7 4-9-4z"/>
<path fill="none" stroke="#94a491" d="M140 129q27-5 53 2l5-5v9m3-5q26-8 44-3m-101-2q25-5 48 3"/>
<path fill="#ac552c" d="M173 124l-11 16 7-2 3 4 7-16z"/>
<path d="M294 99q-18-11-13-24l5-12v-7h12v7l7 13q2 13-11 23" fill="#25483c"/>
<g stroke="#3b604e" fill="none" stroke-width="1.5"><path d="M292 58q9-31 46-40m-46 39q-3-30-19-44m20 42q16-18 59-12"/></g>
<g fill="#486e56"><path d="M313 29q-1-18 12-25-2 15-12 25m8-5q20-1 23-13-16 1-23 13m-41 1q-13 1-21-14 15 2 21 14m7 12q-4-13 3-22 5 10-3 22m23 7q8-15 21-13-5 9-21 13m16-2q8 13 21 12-8-10-21-12m12 0q11-13 24-10-8 11-24 10"/></g>
</svg>`;
const stroke=(body)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const icon={
 write:stroke('<path d="M4 15 16 3l5 5L9 20l-6 1zM13 6l5 5M4 15l5 5M14 21h7"/>'),
 add:stroke('<path d="M3 5h7l2 3h9v12H3zM9 14h6m-3-3v6"/>'),
 key:stroke('<path d="M14 11a5 5 0 1 0-2-2L3 18v3h4v-3h3v-3z"/><circle cx="17" cy="7" r=".65"/>'),
 morning:stroke('<path d="M2 15h20M5 18h14m-10 3h6M6 15a6 6 0 0 1 12 0M12 3v3M3 7l2 2m14 0 2-2"/>'),
 founders:stroke('<path d="M3 21h18M5 18V8h6v10m0-13h7v13M8 8V3m6 6h1m-1 4h1m-7 0h.1"/>'),
 notes:stroke('<path d="M5 3h14v18H5zM8 3v18m3-14h5m-5 4h4"/>'),
 leaf:stroke('<path d="M4 20C5 7 13 10 20 3c0 12-6 14-13 14m-3 4 11-11"/>')
};
export {stillLife,icon};
