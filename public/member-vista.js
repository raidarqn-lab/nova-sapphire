// An ornamental SVG. Colours follow the Passport palette, including live theme changes.
export function memberVista(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 920 180');
 svg.setAttribute('aria-hidden','true');svg.setAttribute('class','md-vista');
 svg.innerHTML=`
 <defs>
  <linearGradient id="md-sky" x2="0" y2="1">
   <stop stop-color="var(--sky-top)"/><stop offset=".68" stop-color="var(--sky)"/><stop offset="1" stop-color="var(--sun)"/>
  </linearGradient>
  <pattern id="md-hatch" patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(36)">
   <path stroke="var(--near)" stroke-width="1.2" d="M1 0v4"/>
  </pattern>
  <g id="md-pine" fill="currentColor"><path d="M0 0l-5 17 3-1-7 13 5-1-8 13 8-2-10 15 12-2v10h4V52l12 2L4 39l8 2-8-13 5 1-7-13 3 1z"/></g>
  <path id="md-glint" d="M0-6Q0 0 5 0 0 0 0 6 0 0-5 0 0 0 0-6Z"/>
  <g id="md-arch" stroke-width="2" stroke="var(--near)" fill="none">
   <path d="M0 0v72M3 0v72M0 0l36 48V0L0 48V24h36M3 48l33 24M36 48 3 72"/>
  </g>
  <g id="md-car" fill="var(--near)">
   <path d="M0-17h44v3h-2v12h2v2H0v-2h2v-12H0z"/>
   <path d="M5-10h34" stroke="var(--sun)" stroke-width="4" stroke-dasharray="4 2"/>
   <path d="M3-4h38" stroke="var(--sky)" stroke-width="1"/>
   <circle cx="6" r="3"/><circle cx="38" r="3"/>
  </g>
 </defs>
 <path fill="url(#md-sky)" d="M0 0h920v180H0z"/>
 <g fill="none" stroke="var(--sun)" opacity=".6">
  <circle cx="567" cy="87" r="62"/><circle cx="567" cy="87" r="67" stroke-dasharray="1 3"/>
  <circle cx="567" cy="87" r="74" stroke-dasharray="1 7"/>
 </g>
 <g fill="var(--sun)">
  <circle cx="567" cy="87" r="55"/>
  <use href="#md-glint" x="408" y="43"/><use href="#md-glint" x="722" y="22"/><use href="#md-glint" x="855" y="17"/>
  <use href="#md-glint" x="634" y="34"/><use href="#md-glint" x="292" y="19"/>
  <path opacity=".55" d="M242 65l143-7 48 4 52 1-78 4zm393-9 74-6 46 2 75 7-98-3zm-80 15 92-5-18 5 58 2H520zM342 30l81-1 28 2 72-1-109 5z"/>
 </g>
 <path fill="var(--distant)" d="M0 105 150 35l100 48 48-11 21 7 59-32 45 27 42-7 39 28 41-17 23 6 25-19 26 12 16-3 42-34 15 11 17-10 39 31 40-10 36 8 49-67 47 5v172H0z"/>
 <path fill="url(#md-hatch)" d="m615 90 62-50-12 26 14-4-36 34zm94-49 39 31-35-8-6 2-14-11zm-366 27 35-21-15 19 8 1-18 11z"/>
 <path fill="var(--mid)" d="M0 30 216 0l116 65 28 10 48 2 22 15 16 2 58 30 39-4 28-21 48-10 37 6 42-22 27-9 6-14 9-5 2-13 22 1 2 19 9 5 17 17 26-4 28-40 17 2 10-19L920 0v180H0Z"/>
 <path fill="var(--sky)" opacity=".7" d="M742 32h6l-1 19-6 7 2 3-39 11 27-17zm18 3 1 13-4 4 2-17zM335 67l75 10 24 18-49-16z"/>
 <path fill="var(--distant)" d="m418 122 143 31 123-29-50 23 40-3-92 36H321z"/>
 <path fill="var(--sun)" d="M500 180q14-9 65-14t20-7l-31-5 62-11-39 11q79 4 32 12l-54 14z"/>
 <g transform="translate(442 112)">
  <use href="#md-arch"/><use href="#md-arch" x="36"/><use href="#md-arch" x="72"/><use href="#md-arch" x="108"/><use href="#md-arch" x="144"/><use href="#md-arch" x="180"/><use href="#md-arch" x="216"/>
  <path d="M-25-3h301v6H-25z" fill="var(--near)"/>
  <path d="M-25-1h301" stroke="var(--sun)" stroke-opacity=".65"/>
 </g>
 <g transform="translate(482 105)">
  <use href="#md-car"/><use href="#md-car" x="47"/><use href="#md-car" x="94"/>
  <g fill="var(--near)" transform="translate(142)">
   <path d="M0-24h22v3h-2v5h22v-4l-3-7h12l-3 7v5h4v10l7 5H0z"/>
   <path d="M5-19h5v7H5zm8 0h4v7h-4z" fill="var(--sun)"/>
   <path d="M22-13h26M0-4h52" stroke="var(--sky)"/>
   <circle cx="7" r="5"/><circle cx="20" r="5"/><circle cx="33" r="5"/><circle cx="47" r="5"/>
  </g>
 </g>
 <path fill="var(--sun)" opacity=".9" d="M669 76q-15-4-12-10-42-3-31-12-61-5-101-35 45 20 99 18 24-1 21 10 26-1 20 12 13 2 4 17"/>
 <path fill="var(--near)" d="M0 0h181l78 31 30 33 53 16 56 2 49 20 31 40 59 38H0zm584 180 46-17 33-36 23-24 48-10 62-5 36-19 27 1 61-21v131z"/>
 <g color="var(--near)">
  <use href="#md-pine" transform="translate(393 41) scale(.8)"/><use href="#md-pine" transform="translate(413 29) scale(1.2)"/>
  <use href="#md-pine" x="435" y="52"/><use href="#md-pine" x="717" y="49"/><use href="#md-pine" x="738" y="59"/>
  <use href="#md-pine" transform="translate(796 13) scale(1.6)"/><use href="#md-pine" x="814" y="38"/>
  <use href="#md-pine" transform="translate(841 16) scale(1.2)"/><use href="#md-pine" x="870" y="9"/>
 </g>
 <g fill="none" stroke="var(--mid)" stroke-linecap="round">
  <path d="m660 151 30-33 51-12m-43 11 20-4m7-3 44-4m-100 49 36-24 52-7m-24 12 55-9m-79 27 46-12M384 98l45 14 17 25m-32-21 52 41"/>
 </g>
 <path stroke="var(--near)" fill="none" stroke-width="2" d="M450 38q8-1 10 5 4-7 12-7m3-10q5 0 7 4 2-5 8-5m200-4q6 0 8 4 3-6 8-5"/>
 `;
 return svg;
}
