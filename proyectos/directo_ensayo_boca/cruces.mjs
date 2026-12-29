// Mide sin navegador, en cada silueta y gesto, si los dientes quedan detrás de los labios y de la piel: node cruces.mjs
const ctx = new Proxy({}, { get: (t, k) => k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : t[k] ?? (() => {}), set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ getContext: () => ctx, width: 0, height: 0 }), createElementNS: () => ({}) };
const { crearCabezaCine, FORMAS_CINE } = await import('../../libreria/piezas3d/cabeza_cine.js');
const GESTOS = { risa: { boca: 1, ancho: .115, abreBoca: .065, dientes: 1 }, susto: { ancho: .055, abreBoca: .06, dientes: .3 }, habla: { ancho: .085, abreBoca: .03, dientes: .7 }, ah: { boca: .1, ancho: .095, abreBoca: .13, arriba: .4, dientes: 1 }, encias: { boca: 1, ancho: .115, abreBoca: .05, dientes: 1, encias: 1 }, enojo: { boca: -.75, ancho: .09, abreBoca: .05, dientes: 1, enojo: 1 }, ladeada: { boca: .85, ladeo: 1, ancho: .095, abreBoca: .04, dientes: 1 } };
let mal = 0;
for (const forma of Object.keys(FORMAS_CINE)) { const c = crearCabezaCine({ forma, peinado: null });
  for (const [n, e] of Object.entries(GESTOS)) { c.expresar(e); const G = c.g.children.find((o) => o.isGroup && o.children[0]?.isGroup && o.children[0].children.length === 5).children[0]; const r = [];
    for (const i of [0, 2]) { const p = G.children[i].geometry.attributes.position; let peor = -9; let zf = -9; let nan = 0; for (let k = 0; k < p.count; k += 1) { const x = p.getX(k); const y = p.getY(k); const z = p.getZ(k); if (Number.isNaN(z)) { nan += 1; continue; } zf = Math.max(zf, z); if (Math.abs(x) < 0.15) peor = Math.max(peor, z - c.zCara(x, y)); } r.push(`frente ${zf.toFixed(3)} asoma ${peor.toFixed(3)}${nan ? ` NaN ${nan}` : ''}`); if (nan || peor > 0 || zf < c.zCara(0, c.C.boca) - 0.09) mal += 1; }
    console.log(forma.padEnd(9), n.padEnd(8), 'arriba', r[0], '· abajo', r[1], '· piel', c.zCara(0, c.C.boca).toFixed(3)); } }
console.log(mal ? `${mal} fila(s) mal` : 'todo dentro'); process.exitCode = mal ? 1 : 0;
