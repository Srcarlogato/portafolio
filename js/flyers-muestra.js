/* Flyers de MUESTRA: se dibujan solos (SVG) mientras pones tus flyers reales en config.js.
   Puedes borrar este archivo cuando todos tus flyers tengan imagen o video. */

(() => {
  const PALETAS = [
    ['#ff2e88', '#5b0fff', '#0b0014'],
    ['#c6ff00', '#00b4d8', '#020a0a'],
    ['#ff7b00', '#e00034', '#140300'],
    ['#9d4dff', '#ff3dd2', '#0d0221'],
    ['#00f5d4', '#3a5bff', '#02021c'],
    ['#ffe14d', '#ff4fa3', '#1a0010'],
    ['#4cc9f0', '#ff2e63', '#05071e'],
  ];

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

  // Parte el título en 1-3 líneas cortas para que se vea grande
  function lineas(texto, max) {
    const palabras = texto.toUpperCase().split(' ');
    const out = [];
    let actual = '';
    palabras.forEach((p) => {
      if ((actual + ' ' + p).trim().length > max && actual) { out.push(actual); actual = p; }
      else actual = (actual + ' ' + p).trim();
    });
    if (actual) out.push(actual);
    return out.slice(0, 3);
  }

  function vertical({ titulo, cliente, fecha }, i) {
    const [a, b, bg] = PALETAS[i % PALETAS.length];
    const L = lineas(titulo, 9);
    const size = L.length > 2 ? 104 : 128;
    const startY = 470 - (L.length - 1) * size * 0.5;
    const rays = Array.from({ length: 14 }, (_, k) => {
      const ang = (k / 14) * Math.PI * 2 + i;
      return `<line x1="300" y1="330" x2="${300 + Math.cos(ang) * 900}" y2="${330 + Math.sin(ang) * 900}" stroke="${k % 2 ? a : b}" stroke-opacity=".10" stroke-width="40"/>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 850" width="600" height="850">
<defs>
 <radialGradient id="g" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="${a}" stop-opacity=".95"/><stop offset=".45" stop-color="${b}" stop-opacity=".55"/><stop offset="1" stop-color="${bg}"/></radialGradient>
 <filter id="bl"><feGaussianBlur stdDeviation="40"/></filter>
 <linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${a}"/></linearGradient>
</defs>
<rect width="600" height="850" fill="${bg}"/>
<rect width="600" height="850" fill="url(#g)"/>
${rays}
<circle cx="${120 + (i * 70) % 360}" cy="210" r="140" fill="${b}" filter="url(#bl)" opacity=".8"/>
<circle cx="${480 - (i * 50) % 300}" cy="640" r="160" fill="${a}" filter="url(#bl)" opacity=".55"/>
<circle cx="300" cy="300" r="150" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>
<circle cx="300" cy="300" r="190" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1" stroke-dasharray="6 10"/>
<text x="300" y="120" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="22" letter-spacing="8" fill="#fff" opacity=".85">${esc(cliente.toUpperCase())}</text>
${L.map((l, k) => `<text x="300" y="${startY + k * size * 0.92}" text-anchor="middle" font-family="Impact, 'Arial Black', sans-serif" font-size="${size}" fill="url(#t)" stroke="${bg}" stroke-width="3" paint-order="stroke">${esc(l)}</text>`).join('')}
<rect x="170" y="680" width="260" height="56" rx="28" fill="${a}"/>
<text x="300" y="717" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="26" fill="${bg}">${esc(fecha)}</text>
<text x="300" y="790" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" letter-spacing="4" fill="#fff" opacity=".7">RESERVAS · +57 300 000 0000</text>
<rect x="14" y="14" width="572" height="822" fill="none" stroke="#fff" stroke-opacity=".25"/>
</svg>`;
  }

  function horizontal({ titulo, cliente, fecha }, i) {
    const [a, b, bg] = PALETAS[(i + 3) % PALETAS.length];
    const L = lineas(titulo, 12);
    const size = L.length > 1 ? 96 : 120;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
<defs>
 <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset=".55" stop-color="${b}" stop-opacity=".7"/><stop offset="1" stop-color="${a}"/></linearGradient>
 <filter id="bl"><feGaussianBlur stdDeviation="60"/></filter>
 <pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#fff" stroke-opacity=".07"/></pattern>
</defs>
<rect width="1280" height="720" fill="url(#g)"/>
<rect width="1280" height="720" fill="url(#p)"/>
<circle cx="1000" cy="300" r="260" fill="${a}" filter="url(#bl)" opacity=".7"/>
<polygon points="760,720 1280,180 1280,720" fill="${bg}" opacity=".35"/>
<rect x="80" y="80" width="190" height="54" rx="10" fill="#ff1f3d"/>
<circle cx="110" cy="107" r="9" fill="#fff"/>
<text x="130" y="118" font-family="Arial, sans-serif" font-weight="900" font-size="28" fill="#fff">EN VIVO</text>
<text x="300" y="118" font-family="Arial, sans-serif" font-weight="700" font-size="26" letter-spacing="6" fill="#fff" opacity=".8">${esc(cliente.toUpperCase())}</text>
${L.map((l, k) => `<text x="80" y="${300 + k * size * 0.95}" font-family="Impact, 'Arial Black', sans-serif" font-size="${size}" fill="#fff">${esc(l)}</text>`).join('')}
<rect x="80" y="560" width="${fecha.length * 22 + 60}" height="64" rx="32" fill="${a}"/>
<text x="110" y="604" font-family="Arial, sans-serif" font-weight="900" font-size="32" fill="${bg}">${esc(fecha)}</text>
<rect x="20" y="20" width="1240" height="680" fill="none" stroke="#fff" stroke-opacity=".2"/>
</svg>`;
  }

  const url = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  window.flyerMuestra = {
    vertical: (d, i) => url(vertical(d, i)),
    horizontal: (d, i) => url(horizontal(d, i)),
  };
})();
