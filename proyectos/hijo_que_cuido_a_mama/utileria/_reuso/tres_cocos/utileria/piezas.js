// Piezas comunes de tres_cocos (nacen de muestras/coco): coco, mitades, martillo, aceite, leche, galletas y palmas.
// Todo devuelve texto SVG y es determinista (azar por semilla). Luz: arriba a la izquierda.
export const az = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** Azar sin rachas (mezcla de enteros), para repartir muchos detalles pequeños. */
export const azar = (n) => { let x = (Math.round(n * 1000) + 0x6d2b79f5) | 0; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
export const f = (n) => Number(n).toFixed(1);
export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (t, a, b) => { const p = lim((t - a) / (b - a)); return p * p * (3 - 2 * p); };
export const sale = (t, a, b) => 1 - Math.pow(1 - lim((t - a) / (b - a)), 3);
export const en = (svg, x = 0, y = 0, e = 1, r = 0, o = 1, ey = e) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${e.toFixed(3)} ${ey.toFixed(3)})" opacity="${o.toFixed(3)}">${svg}</g>`;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const tinte = (a, b, p) => { const x = hex(a), y = hex(b), q = lim(p); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * q)).join(',')})`; };

/** Curva cerrada suave por puntos. */
export function cerrada(pts) {
  const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const i0 = m(pts[n - 1], pts[0]);
  return `M${f(i0[0])} ${f(i0[1])}` + pts.map((p, i) => { const q = m(p, pts[(i + 1) % n]); return `Q${f(p[0])} ${f(p[1])} ${f(q[0])} ${f(q[1])}`; }).join('') + 'Z';
}
export function mancha(rx, ry, irregular, semilla, n = 28, cx = 0, cy = 0) {
  return cerrada(Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = 1 + (az(semilla * 97 + i) - 0.5) * 2 * irregular; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; }));
}

export const DEFS_COCO = `<defs>
<radialGradient id="tcCoco" cx="34%" cy="26%" r="80%"><stop offset="0" stop-color="#A8713D"/><stop offset=".45" stop-color="#6F4322"/><stop offset="1" stop-color="#251208"/></radialGradient>
<linearGradient id="tcPulpa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#FBF6E9"/><stop offset="1" stop-color="#DDD2BB"/></linearGradient>
<radialGradient id="tcHueco" cx="62%" cy="74%" r="82%"><stop offset="0" stop-color="#FFFBF0"/><stop offset=".45" stop-color="#E8DEC9"/><stop offset="1" stop-color="#8F826C"/></radialGradient>
<linearGradient id="tcAceite" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#8E5405"/><stop offset=".13" stop-color="#DB9418"/><stop offset=".36" stop-color="#FFDF7E"/><stop offset=".6" stop-color="#FAC23F"/><stop offset=".88" stop-color="#CE8412"/><stop offset="1" stop-color="#8A5005"/></linearGradient>
<linearGradient id="tcLeche" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#B9AE9B"/><stop offset=".2" stop-color="#F3ECDD"/><stop offset=".42" stop-color="#FFFFFF"/><stop offset=".72" stop-color="#F4EDDF"/><stop offset="1" stop-color="#A89C88"/></linearGradient>
<radialGradient id="tcGalleta" cx="42%" cy="36%" r="66%"><stop offset="0" stop-color="#F8D48A"/><stop offset=".5" stop-color="#EBB058"/><stop offset=".8" stop-color="#CC8230"/><stop offset="1" stop-color="#95500F"/></radialGradient>
<linearGradient id="tcAcero" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#EDF2F5"/><stop offset=".35" stop-color="#8E9BA5"/><stop offset=".7" stop-color="#55616B"/><stop offset="1" stop-color="#A9B5BD"/></linearGradient>
<linearGradient id="tcMango" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F0B56A"/><stop offset=".5" stop-color="#C67F38"/><stop offset="1" stop-color="#7A4517"/></linearGradient>
<radialGradient id="tcLuz"><stop offset="0" stop-color="#FFC861" stop-opacity=".75"/><stop offset=".5" stop-color="#F09A34" stop-opacity=".25"/><stop offset="1" stop-color="#F09A34" stop-opacity="0"/></radialGradient>
<radialGradient id="tcLuzClara"><stop offset="0" stop-color="#FFF9E8" stop-opacity=".7"/><stop offset="1" stop-color="#FFF9E8" stop-opacity="0"/></radialGradient>
<radialGradient id="tcSombra"><stop offset="0" stop-color="#020605" stop-opacity=".85"/><stop offset=".6" stop-color="#020605" stop-opacity=".5"/><stop offset="1" stop-color="#020605" stop-opacity="0"/></radialGradient>
<linearGradient id="tcMesa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1F5145"/><stop offset=".25" stop-color="#16392F"/><stop offset="1" stop-color="#081310"/></linearGradient>
<radialGradient id="tcNoche" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#14352D"/><stop offset=".6" stop-color="#0B1B18"/><stop offset="1" stop-color="#070D0D"/></radialGradient>
</defs>`;
export const sombra = (rx, ry = rx * 0.2, y = 0) => `<ellipse data-vc-apoyo="1" cx="0" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#tcSombra)"/>`;

/* ------------------------------------------------------------------ coco */
export const norma = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const LUZ = norma([-0.5, -0.62, 0.6]);
/** Fibras que corren de polo a polo sobre una esfera de radio R. */
export function fibras(R, polo, cuantas, semilla, desde = 0.16) {
  const P = norma(polo), U = norma(cruz(P, [0.2, 1, 0.1])), V = cruz(P, U);
  const punto = (th, fi) => P.map((p, i) => Math.cos(th) * p + Math.sin(th) * (Math.cos(fi) * U[i] + Math.sin(fi) * V[i]));
  let s = '';
  for (let i = 0; i < cuantas; i += 1) {
    const k = semilla * 1000 + i * 8;
    const th0 = desde + Math.acos(1 - 2 * az(k) * 0.93) * 0.95, fi = az(k + 1) * Math.PI * 2, largo = 0.2 + az(k + 2) * 0.42, giro = (az(k + 3) - 0.5) * 0.22;
    const medio = punto(th0 + largo / 2, fi);
    if (medio[2] < -0.08) continue;
    const suelta = az(k + 4) > 0.8 ? 0.06 : 0.012;
    let d = '';
    for (let j = 0; j <= 4; j += 1) { const q = punto(Math.min(3.05, th0 + (largo * j) / 4), fi + (giro * j) / 4), r = R * (1 + suelta * (j / 4) * (j / 4)); d += `${j ? 'L' : 'M'}${f(q[0] * r)} ${f(q[1] * r)}`; }
    const l = Math.max(0, medio[0] * LUZ[0] + medio[1] * LUZ[1] + medio[2] * LUZ[2]);
    s += `<path d="${d}" stroke="${tinte('#2A1408', '#DDA868', l * 0.72 + (az(k + 6) - 0.5) * 0.5)}" stroke-width="${f((1.2 + az(k + 7) * 2.4) * (R / 215))}"/>`;
  }
  return { svg: `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</g>`, punto };
}
export const R_COCO = 215;
export const COCO = (() => {
  const R = R_COCO, h = fibras(R, [0.36, -0.3, 0.88], 1150, 3, 0.1);
  const ojos = [0.5, 2.6, 4.7].map((a, i) => { const q = h.punto(0.27, a), x = q[0] * R, y = q[1] * R; return en(`<path d="${mancha(29, 27, 0.07, i + 4, 14)}" fill="#C99257" opacity=".75"/><path d="${mancha(23, 21, 0.06, i + 8, 14)}" fill="#1B0B04"/><ellipse cx="3" cy="5" rx="12" ry="9" fill="#4B2A14"/><path d="M-15 -8Q-6 -19 9 -15" stroke="#0A0301" stroke-width="5" fill="none" stroke-linecap="round"/>`, x, y, 1, 0, 1); }).join('');
  return `<circle r="${R}" fill="url(#tcCoco)"/>${h.svg}${ojos}<path d="M${f(R * 0.5)} ${f(-R * 0.84)}A${R} ${R} 0 0 1 ${f(R * 0.8)} ${f(R * 0.58)}" stroke="#FFC46B" stroke-width="7" fill="none" opacity=".45" stroke-linecap="round"/>`;
})();
export const zigzag = (R, semilla, ancho, n = 9) => Array.from({ length: n + 1 }, (_, i) => [i === 0 || i === n ? 0 : (az(semilla * 31 + i) - 0.5) * 2 * ancho + (i % 2 ? ancho * 0.5 : -ancho * 0.5), -R * 1.08 + (2.16 * R * i) / n]);
export const GRIETA = zigzag(R_COCO, 5, 20, 11);
export function grieta(p) {
  const n = GRIETA.length, k = p * (n - 1), pts = GRIETA.slice(0, Math.floor(k) + 1).map((q) => [q[0], q[1] * 0.92]);
  if (pts.length < 2) return '';
  const linea = (s) => pts.map((q, i) => `${i ? 'L' : 'M'}${f(q[0] + s)} ${f(q[1])}`).join('');
  const ramas = pts.map((q, i) => (i > 5 && i % 3 === 0 ? `M${f(q[0])} ${f(q[1])}l${i % 2 ? 44 : -40} 20l${i % 2 ? 22 : -24} -8` : '')).join('');
  return `<path d="${linea(0)}${ramas}" fill="none" stroke="#120602" stroke-width="15" stroke-linejoin="miter"/><path d="${linea(2)}" fill="none" stroke="#FFF8E6" stroke-width="6"/>`;
}
/** Parte un dibujo redondo por un zigzag. `carne` es el color del borde roto. */
export function partido(id, dibujo, pts, R, { sep, giro, carne, grosor, canto: radioCanto = R * 0.985 }) {
  const borde = pts.map((q) => `${f(q[0])} ${f(q[1])}`).join('L');
  const lado = (s) => {
    const canto = borde + 'L' + [...pts].reverse().map((q, i) => `${f(q[0] - s * grosor * (0.75 + az(i + 3) * 0.5))} ${f(q[1] * 0.95)}`).join('L');
    return en(`<g clip-path="url(#${id}C)"><path d="M${canto}Z" fill="${carne}" stroke="#B9782C" stroke-width="2"/></g><g clip-path="url(#${id}${s > 0 ? 'D' : 'I'})">${dibujo}</g><path d="M${borde}" fill="none" stroke="#FFF3D2" stroke-width="3" opacity=".7" clip-path="url(#${id}C)"/>`, s * sep, Math.abs(giro) * 0.6, 1, s * giro);
  };
  const c = (n, s) => `<clipPath id="${id}${n}"><path d="M${borde}L${f(s * R * 1.4)} ${f(R * 1.2)}L${f(s * R * 1.4)} ${f(-R * 1.2)}Z"/></clipPath>`;
  return `<clipPath id="${id}C"><circle r="${f(radioCanto)}"/></clipPath>${c('I', -1)}${c('D', 1)}${lado(-1)}${lado(1)}`;
}
/** Una sola mitad de un dibujo redondo roto por el zigzag (s = -1 izquierda, 1 derecha), centrada en el entero. Para que cada mano lleve la suya. */
export function mediaPieza(id, s, dibujo, pts, R, { carne, grosor, canto: radio = R * 0.985 }) {
  const borde = pts.map((q) => `${f(q[0])} ${f(q[1])}`).join('L');
  const canto = borde + 'L' + [...pts].reverse().map((q, i) => `${f(q[0] - s * grosor * (0.75 + az(i + 3) * 0.5))} ${f(q[1] * 0.95)}`).join('L');
  return `<clipPath id="${id}C"><circle r="${f(radio)}"/></clipPath><clipPath id="${id}L"><path d="M${borde}L${f(s * R * 1.4)} ${f(R * 1.2)}L${f(s * R * 1.4)} ${f(-R * 1.2)}Z"/></clipPath><g clip-path="url(#${id}C)"><path d="M${canto}Z" fill="${carne}" stroke="#B9782C" stroke-width="2"/></g><g clip-path="url(#${id}L)">${dibujo}</g><path d="M${borde}" fill="none" stroke="#FFF3D2" stroke-width="3" opacity=".7" clip-path="url(#${id}C)"/>`;
}
/**
 * Mitad del coco que gira hacia la cámara como la tapa de un libro, con el MISMO zigzag de la grieta en todo momento.
 * `abre` en grados: 0 = de canto (es el coco entero con grieta), 90 = de frente. s = -1 izquierda, 1 derecha.
 */
export function mitadLibro(s, abre, dibujo = COCO) {
  const R = R_COCO, sen = Math.sin((abre * Math.PI) / 180), cos = Math.cos((abre * Math.PI) / 180), n = 40, id = `tcL${s > 0 ? 'D' : 'I'}`;
  const zig = (y) => { let i = 0; while (i < GRIETA.length - 2 && y > GRIETA[i + 1][1]) i += 1; const a = GRIETA[i], b = GRIETA[i + 1]; return a[0] + (b[0] - a[0]) * lim((y - a[1]) / (b[1] - a[1])); };
  const aro = (k, dx = 0) => { const A = [], B = []; for (let i = 0; i <= n; i += 1) { const a = (i / n) * Math.PI, y = -R * k * Math.cos(a), z = zig(y) * (1 - 0.8 * sen) * Math.min(1, Math.sin(a) * 3), w = R * k * sen * Math.sin(a); A.push(`${f(z + w + dx)} ${f(y)}`); B.unshift(`${f(z - w + dx)} ${f(y)}`); } return `M${A.join('L')}L${B.join('L')}Z`; };
  const corte = Array.from({ length: n + 1 }, (_, i) => { const y = -R * 1.05 + (2.1 * R * i) / n; return `${f(zig(y))} ${f(y)}`; }).join('L');
  const vetas = Array.from({ length: 30 }, (_, i) => { const a = az(i * 3 + 5) * 6.28, k = 0.76 + az(i * 5 + 2) * 0.13; return `M${f(Math.cos(a) * R * k * sen)} ${f(Math.sin(a) * R * k)}l${f((az(i) - 0.5) * 12 * sen)} ${f((az(i + 9) - 0.5) * 12)}`; }).join('');
  const hondo = s * R * 0.2 * cos;
  return `<clipPath id="${id}"><path d="M${corte}L${f(s * R * 1.5)} ${f(R * 1.1)}L${f(s * R * 1.5)} ${f(-R * 1.1)}Z"/></clipPath><g clip-path="url(#${id})">${dibujo}</g>
<path d="${aro(1)}" fill="#4A2A14" stroke="#A8733F" stroke-width="${f(1 + 3 * sen)}" stroke-linejoin="round"/><clipPath id="${id}P"><path d="${aro(0.945)}"/></clipPath><path d="${aro(0.945)}" fill="url(#tcPulpa)"/>
<path d="${vetas}" stroke="#D9CDB4" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="${lim(sen * 2).toFixed(2)}"/>
<g clip-path="url(#${id}P)"><path d="${aro(0.7, hondo)}" fill="url(#tcHueco)" stroke="#CFC2A8" stroke-width="3"/><path d="${aro(0.52, hondo * 1.35)}" fill="#8F826C" opacity=".16"/></g>`;
}
export const R_MITAD = 170;
/** Mitad abierta: cuenco con cáscara, pulpa gruesa y hueco. */
export const MITADES = [11, 23].map((s) => {
  const R = R_MITAD, h = fibras(R, [0.1, 0.92, 0.36], 620, s, 0);
  const vetas = Array.from({ length: 26 }, (_, i) => { const a = az(s * 7 + i) * 6.28, k = 0.79 + az(s * 9 + i) * 0.12; return `<path d="M${f(Math.cos(a) * R * k)} ${f(Math.sin(a) * R * 0.74 * k)}l${f((az(i + s) - 0.5) * 14)} ${f((az(i * 3 + s) - 0.5) * 8)}" stroke="#D9CDB4" stroke-width="2.4" stroke-linecap="round"/>`; }).join('');
  return `<clipPath id="tcM${s}"><path d="M${f(-R * 1.06)} -2A${f(R * 1.06)} ${f(R * 1.04)} 0 0 0 ${f(R * 1.06)} -2Z"/></clipPath><g clip-path="url(#tcM${s})"><circle r="${R}" fill="url(#tcCoco)"/>${h.svg}</g>
<path d="${mancha(R * 1.005, R * 0.745, 0.012, s, 46)}" fill="#4A2A14" stroke="#A8733F" stroke-width="4"/>
<path d="${mancha(R * 0.945, R * 0.69, 0.008, s + 1, 40)}" fill="url(#tcPulpa)"/>${vetas}
<path d="${mancha(R * 0.72, R * 0.5, 0.014, s + 2, 34, 0, 4)}" fill="url(#tcHueco)" stroke="#CFC2A8" stroke-width="3"/>
<path d="M${f(-R * 0.6)} ${f(R * 0.13)}Q${f(-R * 0.5)} ${f(-R * 0.36)} ${f(R * 0.05)} ${f(-R * 0.43)}" fill="none" stroke="#6E624E" stroke-width="13" opacity=".3" stroke-linecap="round"/>
<path d="M${f(R * 0.2)} ${f(R * 0.42)}Q${f(R * 0.52)} ${f(R * 0.32)} ${f(R * 0.58)} ${f(R * 0.06)}" fill="none" stroke="#FFFFFF" stroke-width="9" opacity=".9" stroke-linecap="round"/>
<path d="M${f(-R * 0.78)} ${f(-R * 0.3)}Q${f(-R * 0.5)} ${f(-R * 0.6)} ${f(-R * 0.1)} ${f(-R * 0.63)}" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>`;
});

/* ------------------------------------------------------------------ martillo: la cara que golpea está en (0,0) */
export const MARTILLO = `<path d="M20 -96L900 -112L900 -52L20 -66Z" fill="url(#tcMango)" stroke="#4A2708" stroke-width="3"/>
<path d="M120 -86L880 -98M200 -74L860 -76" stroke="#8D5320" stroke-width="3" opacity=".6"/>
<path d="M-40 0L40 0L40 -26L30 -36L30 -128Q34 -160 62 -186L30 -196Q-26 -178 -30 -128L-30 -36L-40 -26Z" fill="#5E6A74" stroke="#1D252B" stroke-width="4" stroke-linejoin="round"/>
<path d="M-28 -36L-28 -128Q-24 -170 26 -188L36 -184Q-4 -164 -4 -128L-4 -36Z" fill="#DCE5EA"/><path d="M-37 -25L37 -25L37 -3L-37 -3Z" fill="url(#tcAcero)"/><path d="M-30 -58L30 -58M-30 -104L30 -104" stroke="#38434B" stroke-width="4"/>`;

/* ------------------------------------------------------------------ aceite: base en (0,0), alto 430 */
const VIDRIO_BOTELLA = 'M-74 0Q-90 0 -90 -16L-90 -232C-90 -300 -34 -300 -31 -350L-31 -412L31 -412L31 -350C34 -300 90 -300 90 -232L90 -16Q90 0 74 0Z';
const DENTRO_BOTELLA = 'M-70 -10Q-81 -10 -81 -22L-81 -232C-81 -292 -26 -296 -23 -350L-23 -412L23 -412L23 -350C26 -296 81 -292 81 -232L81 -22Q81 -10 70 -10Z';
export function aceite({ nivel = 0.6, t = 0, agita = 0 }) {
  const y = -20 - 300 * nivel, m = y > -240 ? 81 : Math.max(23, 81 - (-240 - y) * 0.75), o = Math.sin(t * 13) * 9 * agita;
  const burbujas = Array.from({ length: 11 }, (_, i) => { const v = (az(i) + t * (0.16 + az(i + 9) * 0.2)) % 1; return `<circle cx="${f((az(i * 3) - 0.5) * 120 + Math.sin(t * 2 + i) * 4)}" cy="${f(-22 + (y + 30) * v)}" r="${f(2.5 + az(i * 7) * 4.5)}" fill="#FFF5C4" fill-opacity=".35" stroke="#FFFBE2" stroke-width="1.6" stroke-opacity=".8"/>`; }).join('');
  return `<clipPath id="tcB"><path d="${DENTRO_BOTELLA}"/></clipPath>${en('<ellipse rx="170" ry="34" fill="url(#tcLuz)"/>', 40, 6)}
<path d="${VIDRIO_BOTELLA}" fill="#BFE8DA" fill-opacity=".13"/>
<g clip-path="url(#tcB)"><path d="M-95 ${f(y + o)}Q0 ${f(y - o)} 95 ${f(y - o)}L95 0L-95 0Z" fill="url(#tcAceite)" fill-opacity=".82"/><ellipse cx="14" cy="-66" rx="54" ry="50" fill="url(#tcLuzClara)"/><ellipse cx="-4" cy="${f(y / 2)}" rx="26" ry="${f(Math.abs(y) * 0.42)}" fill="#FFF0A8" opacity=".3"/>${burbujas}<ellipse cx="0" cy="${f(y)}" rx="${f(m)}" ry="${f(Math.max(5, m * 0.13))}" fill="#FFEFA6" stroke="#FFFBE0" stroke-width="2.5" transform="rotate(${f(-o * 0.6)} 0 ${f(y)})"/></g>
<path d="${VIDRIO_BOTELLA}" fill="none" stroke="#E6FFF6" stroke-opacity=".72" stroke-width="4.5"/><path d="M-70 -9L70 -9" stroke="#FFF3B4" stroke-width="5" opacity=".75" stroke-linecap="round"/>
<path d="M-68 -34L-68 -226Q-66 -262 -42 -290" fill="none" stroke="#FFFFFF" stroke-width="11" opacity=".72" stroke-linecap="round"/><path d="M70 -60L70 -190" stroke="#FFFFFF" stroke-width="5" opacity=".5" stroke-linecap="round"/><path d="M-17 -352L-17 -396" stroke="#FFFFFF" stroke-width="6" opacity=".7" stroke-linecap="round"/>
<rect x="-41" y="-430" width="82" height="24" rx="11" fill="#CFEFE3" fill-opacity=".5" stroke="#F2FFFA" stroke-width="4"/>`;
}
/** Chorro que cae en la boca de la botella. */
export function chorro(y0, y1, ancho, t, claro, oscuro) {
  const n = 12, izq = [], der = [];
  for (let i = 0; i <= n; i += 1) { const q = i / n, y = y0 + (y1 - y0) * q, a = ancho * (1.25 - q * 0.5) + Math.sin(q * 11 - t * 20) * ancho * 0.12, x = Math.sin(q * 5 - t * 9) * 2.5; izq.push(`${f(x - a)} ${f(y)}`); der.unshift(`${f(x + a)} ${f(y)}`); }
  return `<path d="M${izq.join('L')}L${der.join('L')}Z" fill="${claro}" stroke="${oscuro}" stroke-width="3"/><path d="M${f(-ancho * 0.4)} ${f(y0)}L${f(-ancho * 0.3)} ${f(y1)}" stroke="#FFFFFF" stroke-width="${f(ancho * 0.35)}" opacity=".75"/>`;
}

/* ------------------------------------------------------------------ leche: base en (0,0), alto 320 */
const VIDRIO_JARRA = 'M-70 0Q-88 0 -92 -16C-116 -96 -112 -172 -82 -234C-74 -256 -76 -282 -112 -322Q-40 -308 88 -316C76 -282 74 -256 82 -234C112 -172 116 -96 92 -16Q88 0 70 0Z';
const DENTRO_JARRA = 'M-66 -10Q-80 -10 -84 -22C-106 -98 -102 -170 -73 -232C-65 -256 -68 -282 -98 -314L78 -308C68 -282 65 -256 73 -232C102 -170 106 -98 84 -22Q80 -10 66 -10Z';
/** Medio ancho interior de la jarra a la altura y (negativa hacia arriba). */
const PERFIL_JARRA = [[-10, 78], [-60, 94], [-110, 100], [-160, 95], [-200, 83], [-232, 73], [-256, 68], [-300, 88]];
export function anchoJarra(y) { let i = 0; while (i < PERFIL_JARRA.length - 2 && y < PERFIL_JARRA[i + 1][0]) i += 1; const [a, b] = [PERFIL_JARRA[i], PERFIL_JARRA[i + 1]], q = lim((y - a[0]) / (b[0] - a[0])); return a[1] + (b[1] - a[1]) * q; }
/** Chorro espeso de leche: cilindro con lado en sombra, brillo y ondas que bajan. De (x, y0) a (x, y1). */
export function chorroLeche(y0, y1, ancho, t) {
  const n = 14, izq = [], der = [], som = [], luz = [];
  for (let i = 0; i <= n; i += 1) {
    const q = i / n, y = y0 + (y1 - y0) * q, a = ancho * (1.2 - 0.42 * q + 0.35 * Math.pow(q, 9)) * (1 + 0.1 * Math.sin(q * 13 - t * 22)), x = Math.sin(q * 4 - t * 8) * ancho * 0.13;
    izq.push(`${f(x - a)} ${f(y)}`); der.unshift(`${f(x + a)} ${f(y)}`); som.push(`${f(x + a * 0.42)} ${f(y)}`); luz.push(`${f(x - a * 0.45)} ${f(y)}`);
  }
  return `<path d="M${izq.join('L')}L${der.join('L')}Z" fill="#FFFDF6" stroke="#CFC3AD" stroke-width="2.5" stroke-linejoin="round"/><path d="M${som.join('L')}L${der.join('L')}Z" fill="#D9CDB6" opacity=".75"/><path d="M${luz.join('L')}" fill="none" stroke="#FFFFFF" stroke-width="${f(ancho * 0.3)}" stroke-linecap="round"/>`;
}
/** Corona donde cae el chorro: pared interior en sombra, hueco, labio grueso con brillo y gotas de tres tamaños. `c` = 0..1 fuerza. */
export function anilloLeche(r, c, t) {
  const h = r * 0.62 * c, ry = r * 0.27, n = 26, labio = (k, extra = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832, pico = 0.72 + 0.5 * Math.pow(Math.abs(Math.sin(a * 2.5 + 0.6 + t * 1.7)), 2); return [Math.cos(a) * r * k * (1 + 0.12 * c), Math.sin(a) * ry * k - h * pico + extra]; });
  const L = labio(1), D = labio(0.8, 3), base = Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832; return [Math.cos(a) * r * 0.86, Math.sin(a) * ry * 0.9 + 3]; });
  const frente = L.slice(0, n / 2 + 1), pie = base.slice(0, n / 2 + 1).reverse(), u = (q) => q.map((p) => `${f(p[0])} ${f(p[1])}`).join('L');
  let gotas = '';
  for (let i = 0; i < 13; i += 1) { const v = (t * (1.5 + az(i + 4) * 0.7) + az(i + 21)) % 1, a = az(i + 2) * 6.28, d = r * (0.8 + 1.0 * v), yy = Math.sin(a) * ry - (r * (2.1 + az(i + 8) * 1.4) * v - r * 3.1 * v * v) * c - h * 0.5, g = [r * 0.045, r * 0.08, r * 0.135][i % 3] * (0.6 + 0.4 * c); gotas += `<g opacity="${(lim(v * 8) * lim((1 - v) * 5) * lim(c * 2)).toFixed(2)}"><ellipse cx="${f(Math.cos(a) * d)}" cy="${f(yy)}" rx="${f(g)}" ry="${f(g * 1.18)}" fill="#FFFDF6" stroke="#CBBFA9" stroke-width="1.6"/><circle cx="${f(Math.cos(a) * d - g * 0.3)}" cy="${f(yy - g * 0.4)}" r="${f(g * 0.28)}" fill="#FFFFFF"/></g>`; }
  return `<ellipse cx="0" cy="4" rx="${f(r * 1.35)}" ry="${f(ry * 1.45)}" fill="none" stroke="#D3C7B2" stroke-width="3" opacity=".8"/><path d="${cerrada(L)}" fill="#CDBFA6"/><path d="${cerrada(D)}" fill="#A99A80"/><path d="M${u(frente)}L${u(pie)}Z" fill="#FBF5E8" stroke="#D3C7B2" stroke-width="2" stroke-linejoin="round"/><path d="${cerrada(L)}" fill="none" stroke="#FFFFFF" stroke-width="${f(Math.max(3, r * 0.1))}" stroke-linejoin="round"/><path d="M${u(frente.slice(2, 8).map((p) => [p[0], p[1] + r * 0.13]))}" fill="none" stroke="#D8CCB6" stroke-width="${f(r * 0.05)}" stroke-linecap="round"/>${gotas}`;
}
/** Jarra. `nivel` 0..1 · `vierte` 0..1 = chorro que entra desde arriba con su corona. */
export function leche({ t = 0, agita = 0, nivel = 0.9, vierte = 0, desde = -900 }) {
  const y = -20 - 206 * nivel, m = anchoJarra(y), o = Math.sin(t * 12) * 8 * agita;
  return `<clipPath id="tcJ"><path d="${DENTRO_JARRA}"/></clipPath>${en('<ellipse rx="160" ry="30" fill="url(#tcLuzClara)" opacity=".45"/>', 0, 6)}
<path d="M84 -262C168 -282 184 -190 150 -132Q130 -98 102 -88" fill="none" stroke="#E6FFF6" stroke-width="25" stroke-opacity=".34" stroke-linecap="round"/><path d="M84 -272C180 -294 196 -186 160 -126Q138 -90 104 -78M86 -250C154 -266 166 -194 139 -142Q124 -112 102 -101" fill="none" stroke="#F2FFFA" stroke-width="4" stroke-opacity=".8" stroke-linecap="round"/>
<path d="${VIDRIO_JARRA}" fill="#BFE8DA" fill-opacity=".14"/>
<g clip-path="url(#tcJ)"><path d="M-120 ${f(y + o)}Q0 ${f(y)} 120 ${f(y - o)}L120 0L-120 0Z" fill="url(#tcLeche)"/><path d="M-120 -40Q0 0 120 -40L120 0L-120 0Z" fill="#A79A84" opacity=".35"/><ellipse cx="0" cy="${f(y)}" rx="${f(m)}" ry="${f(m * 0.18)}" fill="#FFFFFF" stroke="#DDD3C0" stroke-width="3" transform="rotate(${f(-o * 0.7)} 0 ${f(y)})"/></g>
${vierte > 0.01 ? en(anilloLeche(44, vierte, t), 0, y) + en(chorroLeche(desde, y + 2, 13, t), 0, 0, 1, 0, lim(vierte * 5)) : ''}
<path d="${VIDRIO_JARRA}" fill="none" stroke="#F0FFFA" stroke-opacity=".82" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M-82 -52C-92 -112 -86 -166 -62 -220" fill="none" stroke="#FFFFFF" stroke-width="12" opacity=".95" stroke-linecap="round"/><path d="M80 -60C88 -104 84 -146 72 -180" fill="none" stroke="#FFFFFF" stroke-width="5" opacity=".6" stroke-linecap="round"/>`;
}

/* ------------------------------------------------------------------ galleta: centro de la cara en (0,0) */
export function galleta(rx, ry, grosor, semilla, { dx = 0, dy = 1 } = {}) {
  const s = semilla, k = ry / rx, dentro = (i, max = 0.86) => { const a = azar(s * 7919 + i * 2) * 6.2832, r = Math.sqrt(azar(s * 7919 + i * 2 + 1)) * max; return [Math.cos(a) * r * rx, Math.sin(a) * r * ry]; };
  let g = '';
  for (let c = 9; c >= 1; c -= 1) { const q = c / 9, e = 1 - 0.035 * Math.abs(q - 0.4); g += `<path d="${mancha(rx * e, ry * e, 0.03, s + (c % 3), 30, dx * grosor * q, dy * grosor * q)}" fill="${tinte('#D28A36', '#6E370B', q * 0.95 + (c % 2) * 0.1)}"/>`; }
  g += `<path d="${mancha(rx, ry, 0.028, s, 30)}" fill="url(#tcGalleta)" stroke="#E9B262" stroke-width="2"/>`;
  const n = Math.round(rx * 2.3);
  for (let i = 0; i < n; i += 1) { const [x, y] = dentro(i, 0.93), r = rx * (0.012 + Math.pow(az(s + i * 5.3), 3) * 0.055), ry2 = r * Math.max(0.55, k); g += `<path d="${mancha(r, ry2, 0.2, s + i, 8, x + r * 0.28, y + r * 0.34)}" fill="#A3601D" opacity=".55"/><path d="${mancha(r, ry2, 0.2, s + i, 8, x, y)}" fill="${tinte('#D8953F', '#FFE3A4', az(s + i * 11))}"/>`; }
  for (let i = 0; i < 6; i += 1) { const [x, y] = dentro(i + 300, 0.6), a = az(s + i * 17) * 6.28, l = rx * 0.2; let d = `M${f(x)} ${f(y)}`; for (let j = 1; j < 4; j += 1) { const b = a + (az(s + i + j) - 0.5) * 1.8; d += `l${f(Math.cos(b) * l)} ${f(Math.sin(b) * l * k)}`; } g += `<path d="${d}" fill="none" stroke="#8A4A10" stroke-width="${f(rx * 0.026)}" stroke-linejoin="round" stroke-linecap="round" opacity=".8"/>`; }
  // Hebras de coco rallado: finas, casi rectas, unas tostadas y otras claras.
  for (let i = 0; i < 40; i += 1) {
    const [x, y] = dentro(i + 600, 0.88), a = azar(s * 104729 + i) * 6.28, l = rx * (0.045 + az(i * 1.7 + s) * 0.095), ex = Math.cos(a) * l, ey = Math.sin(a) * l * Math.max(k, 0.5), c = (az(i * 2.3 + s) - 0.5) * 0.5;
    const d = `M${f(x - ex)} ${f(y - ey)}Q${f(x - ey * c)} ${f(y + ex * c)} ${f(x + ex)} ${f(y + ey)}`, g1 = rx * (0.022 + az(i * 4.1 + s) * 0.018);
    g += `<path d="${d}" transform="translate(1.6 2.6)" fill="none" stroke="#7D420E" stroke-width="${f(g1 * 1.15)}" stroke-linecap="round" opacity=".55"/><path d="${d}" fill="none" stroke="${['#FFF6DC', '#FFEFC4', '#FFF9EA', '#EDBE72', '#C98436'][i % 5]}" stroke-width="${f(g1)}" stroke-linecap="round"/>`;
  }
  return g;
}
export const PILA = [0, 1, 2, 3].map((i) => galleta(124 - i * 2, 46, 27, 21 + i * 4));
export const R_HEROE = 104;
export const HEROE = galleta(R_HEROE, R_HEROE * 0.98, 15, 61, { dx: 0.5, dy: 0.9 });
export const GALLETA_LADO = galleta(76, 66, 17, 83, { dx: 0.75, dy: 0.7 });
export const CORTE_GALLETA = zigzag(R_HEROE, 9, 9, 13);

/* ------------------------------------------------------------------ hoja de palma del fondo */
export function palma(largo, semilla, color, nervio) {
  let s = '';
  for (let i = 2; i < 25; i += 1) { const q = i / 25, x = largo * q, y = largo * 0.32 * q * q, l = largo * 0.42 * Math.sin(Math.PI * (0.14 + q * 0.84)) * (0.9 + az(semilla + i) * 0.2); for (const d of [-1, 1]) { const a = 0.5 * q + d * (1.05 - q * 0.5), ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l; s += `<path d="M${f(x)} ${f(y)}Q${f((x + ex) / 2 + 9)} ${f((y + ey) / 2 - 12)} ${f(ex)} ${f(ey)}Q${f((x + ex) / 2 - 7)} ${f((y + ey) / 2 + 9)} ${f(x + 13)} ${f(y + 4)}Z"/>`; } }
  return `<g fill="${color}">${s}</g><path d="M0 0Q${f(largo * 0.5)} ${f(largo * 0.02)} ${f(largo)} ${f(largo * 0.32)}" fill="none" stroke="${nervio}" stroke-width="7" stroke-linecap="round"/>`;
}
