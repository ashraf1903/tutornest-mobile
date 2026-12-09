// Original TutorNest artwork (logo + illustrated portraits) as SVG strings.
// Rendered to PNG by scripts/generate-assets.mjs. All artwork is original (CC0 for this project).

export function logoSvg(size = 1024, { background = true } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8B5CF6"/><stop offset="0.55" stop-color="#6D28D9"/><stop offset="1" stop-color="#4C1D95"/>
    </linearGradient>
    <linearGradient id="page" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EDE9FE"/>
    </linearGradient>
  </defs>
  ${background ? '<rect x="16" y="16" width="480" height="480" rx="120" fill="url(#bg)"/>' : ''}
  <!-- house -->
  <path d="M256 118 L410 236 L384 236 L384 392 Q384 404 372 404 L140 404 Q128 404 128 392 L128 236 L102 236 Z"
        fill="none" stroke="#FFFFFF" stroke-width="22" stroke-linejoin="round"/>
  <!-- graduation cap on roof -->
  <path d="M256 70 L346 106 L256 142 L166 106 Z" fill="#FFFFFF"/>
  <path d="M208 124 L208 158 Q256 182 304 158 L304 124 L256 143 Z" fill="#EDE9FE"/>
  <path d="M332 112 L332 160" stroke="#FCD34D" stroke-width="8" stroke-linecap="round"/>
  <circle cx="332" cy="166" r="10" fill="#FCD34D"/>
  <!-- open book -->
  <path d="M256 300 Q214 270 166 276 L166 368 Q214 362 256 390 Z" fill="url(#page)"/>
  <path d="M256 300 Q298 270 346 276 L346 368 Q298 362 256 390 Z" fill="url(#page)"/>
  <path d="M256 300 L256 390" stroke="#6D28D9" stroke-width="6"/>
  <path d="M186 302 Q218 300 240 314 M186 324 Q218 322 240 336 M272 314 Q294 300 326 302 M272 336 Q294 322 326 324"
        stroke="#A78BFA" stroke-width="6" fill="none" stroke-linecap="round"/>
</svg>`;
}

const SKIN = ['#F1C7A1', '#E0AC83', '#C68B63', '#A86F4C', '#8D5A3B'];

export function portraitSvg(p, size = 512) {
  const skin = SKIN[p.skin];
  const hair = p.hair;
  const female = p.gender === 'f';
  const hairBack = female
    ? `<path d="M150 230 Q140 120 256 104 Q372 120 362 230 L370 360 Q330 392 300 360 L300 250 L212 250 L212 360 Q182 392 142 360 Z" fill="${hair}"/>`
    : '';
  const hairFront = female
    ? `<path d="M176 214 Q186 132 256 128 Q330 130 338 214 Q300 166 248 170 Q206 176 176 214 Z" fill="${hair}"/>`
    : p.style === 'short'
    ? `<path d="M172 222 Q166 124 256 116 Q348 122 340 222 Q330 176 300 164 Q250 182 196 166 Q178 186 172 222 Z" fill="${hair}"/>`
    : `<path d="M170 226 Q160 112 262 112 Q352 118 342 226 Q338 168 312 152 Q284 176 232 160 Q190 168 170 226 Z" fill="${hair}"/>`;
  const glasses = p.glasses
    ? `<g fill="none" stroke="#211735" stroke-width="7"><circle cx="218" cy="248" r="26"/><circle cx="294" cy="248" r="26"/><path d="M244 248 L268 248"/></g>`
    : '';
  const bindi = female && p.bindi ? `<circle cx="256" cy="212" r="5" fill="#B91C1C"/>` : '';
  const beard = p.beard ? `<path d="M196 282 Q206 352 256 360 Q306 352 316 282 Q300 320 256 322 Q212 320 196 282 Z" fill="${hair}" opacity="0.85"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.bg[0]}"/><stop offset="1" stop-color="${p.bg[1]}"/></linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <circle cx="420" cy="90" r="70" fill="#FFFFFF" opacity="0.18"/>
  ${hairBack}
  <path d="M96 512 Q104 392 256 380 Q408 392 416 512 Z" fill="${p.shirt}"/>
  <path d="M220 330 L292 330 L298 396 Q256 420 214 396 Z" fill="${skin}"/>
  <path d="M214 392 Q256 432 298 392 L310 404 Q256 452 202 404 Z" fill="#FFFFFF" opacity="0.9"/>
  <ellipse cx="256" cy="250" rx="86" ry="100" fill="${skin}"/>
  <ellipse cx="170" cy="256" rx="14" ry="22" fill="${skin}"/><ellipse cx="342" cy="256" rx="14" ry="22" fill="${skin}"/>
  ${hairFront}
  <ellipse cx="218" cy="250" rx="9" ry="11" fill="#211735"/><ellipse cx="294" cy="250" rx="9" ry="11" fill="#211735"/>
  <path d="M200 222 Q218 212 236 222 M276 222 Q294 212 312 222" stroke="#3B2A1A" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M256 258 Q248 284 258 290" stroke="#00000030" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M226 308 Q256 330 286 308" stroke="#7F1D1D" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="198" cy="292" rx="16" ry="9" fill="#F472B6" opacity="0.25"/><ellipse cx="314" cy="292" rx="16" ry="9" fill="#F472B6" opacity="0.25"/>
  ${beard}${glasses}${bindi}
</svg>`;
}

export const PORTRAITS = {
  'priya-sharma': { gender: 'f', skin: 1, hair: '#1F1410', shirt: '#6D28D9', bg: ['#EDE9FE', '#C4B5FD'], bindi: true },
  'arjun-ravi': { gender: 'm', skin: 2, hair: '#17110D', shirt: '#0F766E', bg: ['#CCFBF1', '#99F6E4'], style: 'short', glasses: true },
  'meena-krishnan': { gender: 'f', skin: 3, hair: '#2A1B12', shirt: '#BE185D', bg: ['#FCE7F3', '#FBCFE8'], glasses: true },
  'rahul-verma': { gender: 'm', skin: 0, hair: '#3B2416', shirt: '#1D4ED8', bg: ['#DBEAFE', '#BFDBFE'], beard: true },
  'divya-natarajan': { gender: 'f', skin: 2, hair: '#120C08', shirt: '#B45309', bg: ['#FEF3C7', '#FDE68A'], bindi: true },
  'karthik-subramanian': { gender: 'm', skin: 4, hair: '#0E0A08', shirt: '#4C1D95', bg: ['#E0E7FF', '#C7D2FE'] },
  'parent-anitha': { gender: 'f', skin: 1, hair: '#2B1A10', shirt: '#7C3AED', bg: ['#F5F3FF', '#DDD6FE'] },
  'student-kavin': { gender: 'm', skin: 2, hair: '#1A120C', shirt: '#059669', bg: ['#D1FAE5', '#A7F3D0'], style: 'short' },
};
