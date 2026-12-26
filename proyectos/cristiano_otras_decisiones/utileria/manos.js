// Mano común del video. Se dibuja en su propio plano: (0,0) = muñeca, +v = hacia los dedos, +u = lado del pulgar; mide unas 390 de largo.
// `marco(u, v)` la lleva al cuadro sin estirarla. Cada dedo tiene contorno, largo y nudillos propios; la sombra cae abajo a la izquierda.
import { LUZ, MED, SOM, T, relleno as F, borde, pincel as B } from './trazo.js';

const c = 1, RAD = Math.PI / 180;
/** Dedo por falanges: raíz [u, v], ángulo desde +v hacia +u, largos, anchos (uno más que largos) y giro en cada articulación. */
function dedo({ de, a, l, w, g = [] }) {
  let [u, v] = de, ang = a; const eje = [[u, v, w[0], ang]];
  l.forEach((largo, i) => { if (i) ang += g[i - 1] || 0; u += Math.sin(ang * RAD) * largo; v += Math.cos(ang * RAD) * largo; eje.push([u, v, w[i + 1], ang]); });
  const lado = (s, k = 1) => eje.map(([x, y, an, g0], i) => { const sig = eje[i + 1]?.[3] ?? g0, m = ((g0 + sig) / 2) * RAD; return [x + s * Math.cos(m) * (an / 2) * k, y - s * Math.sin(m) * (an / 2) * k]; });
  const [x, y, an, gf] = eje.at(-1), punta = [-62, -24, 24, 62].map((t) => { const q = (gf + t) * RAD; return [x + Math.sin(q) * an * 0.5, y + Math.cos(q) * an * 0.56]; });
  return { eje, lado, punta, forma: [[...lado(-1)[0], c], ...lado(-1).slice(1), ...punta, ...lado(1).slice(1).reverse(), [...lado(1)[0], c]] };
}
/* Dorso a la vista salvo en `agarra`. `dedos` va del meñique al índice: cada uno monta sobre el anterior. */
const TIPOS = {
  // Suelta, con los dedos algo separados.
  abierta: {
    palma: [[-38, -14, c], [-42, 12], [-48, 40], [-64, 104], [-76, 160], [-70, 198], [-36, 220], [10, 230], [54, 220], [76, 190], [76, 140], [62, 90], [46, 40], [42, 12], [38, -14, c]],
    membrana: [[40, 50, c], [70, 100], [88, 136], [82, 158], [73, 196, c], [40, 180, c]],
    pulgar: { de: [8, 56], a: 38, l: [112, 62, 40], w: [58, 50, 44, 34], g: [-10, -12] },
    dedos: [{ de: [-55, 180], a: -17, l: [62, 42, 28], w: [40, 35, 32, 27], g: [6, 5] }, { de: [-21, 196], a: -7, l: [82, 54, 34], w: [44, 40, 36, 30], g: [4, 4] }, { de: [17, 202], a: 0, l: [90, 58, 36], w: [45, 41, 37, 31], g: [2, 2] }, { de: [53, 192], a: 8, l: [78, 50, 34], w: [44, 39, 36, 30], g: [-3, -3] }],
  },
  // Apoyada sobre una superficie (cadera, brazo, mesa): pulgar bien separado y dedos que se doblan sobre ella.
  apoyada: {
    palma: [[-38, -14, c], [-42, 12], [-52, 40], [-68, 100], [-78, 152], [-72, 190], [-38, 212], [10, 222], [54, 212], [76, 182], [76, 132], [62, 86], [46, 38], [42, 12], [38, -14, c]],
    membrana: [[38, 50, c], [74, 96], [92, 128], [84, 146], [75, 188, c], [40, 170, c]],
    pulgar: { de: [2, 58], a: 46, l: [118, 64, 40], w: [58, 50, 44, 34], g: [-12, -14] },
    dedos: [{ de: [-56, 172], a: -20, l: [52, 38, 24], w: [41, 37, 34, 28], g: [-8, -8] }, { de: [-22, 188], a: -10, l: [72, 50, 30], w: [45, 41, 38, 31], g: [-8, -9] }, { de: [16, 194], a: -3, l: [80, 54, 32], w: [46, 42, 38, 32], g: [-8, -9] }, { de: [53, 184], a: 5, l: [70, 48, 30], w: [45, 40, 37, 31], g: [-8, -9] }],
  },
  // Colgando junto al cuerpo, vista casi de canto: dedos juntos y algo doblados.
  suelta: {
    estrecha: 0.76,
    palma: [[-50, -14, c], [-55, 12], [-62, 40], [-72, 104], [-78, 160], [-68, 196], [-36, 214], [10, 222], [52, 212], [74, 184], [74, 136], [64, 90], [58, 40], [55, 12], [50, -14, c]],
    membrana: [[40, 50, c], [80, 100], [104, 136], [92, 156], [73, 194, c], [36, 170, c]],
    pulgar: { de: [18, 50], a: 42, l: [112, 62, 40], w: [58, 54, 48, 36], g: [-26, -18] },
    dedos: [{ de: [-54, 172], a: -3, l: [54, 38, 24], w: [42, 38, 35, 28], g: [8, 10] }, { de: [-20, 188], a: 0, l: [72, 48, 28], w: [46, 42, 39, 31], g: [7, 9] }, { de: [16, 194], a: 3, l: [78, 50, 30], w: [47, 43, 39, 32], g: [6, 8] }, { de: [50, 184], a: 5, l: [68, 44, 28], w: [46, 41, 38, 31], g: [4, 7] }],
  },
  // Cierra los dedos por delante de un borde que queda hacia +u; el pulgar asoma por encima.
  agarra: {
    palma: [[-38, -14, c], [-42, 12], [-58, 40], [-70, 100], [-68, 160], [-46, 208], [-6, 222], [34, 206], [44, 150], [46, 80], [42, 12], [38, -14, c]],
    pulgar: { de: [-26, 150], a: -4, l: [66, 44, 28], w: [54, 48, 43, 34], g: [10, 12] },
    dedos: [{ de: [-30, 58], a: 92, l: [54, 38, 22], w: [40, 38, 35, 29], g: [-3, -3] }, { de: [-36, 97], a: 91, l: [70, 48, 26], w: [44, 42, 38, 31], g: [-2, -2] }, { de: [-36, 139], a: 90, l: [76, 52, 28], w: [45, 43, 39, 32], g: [0, 1] }, { de: [-30, 181], a: 88, l: [66, 46, 26], w: [44, 41, 38, 31], g: [2, 3] }],
    cerrada: true,
  },
};
// Posada sobre el otro brazo: como `apoyada`, con los dedos más juntos y el pulgar recogido.
TIPOS.posada = { ...TIPOS.apoyada, membrana: TIPOS.abierta.membrana, pulgar: { de: [8, 56], a: 33, l: [110, 60, 38], w: [58, 50, 44, 34], g: [-16, -14] },
  dedos: TIPOS.apoyada.dedos.map((d, i) => ({ ...d, a: [-12, -7, -3, 1][i], g: [[-3, -4], [-5, -6], [-7, -8], [-8, -10]][i] })) };
// En la cintura: el dorso se acorta porque rodea el costado; dedos juntos que se doblan sobre la cadera. El pulgar va detrás (pulgar: false).
TIPOS.cintura = { suave: true,
  palma: [[-40, -14, c], [-46, 14], [-62, 56], [-76, 96], [-72, 130], [-38, 148], [10, 156], [54, 146], [76, 116], [70, 66], [48, 22], [40, -14, c]],
  pulgar: TIPOS.posada.pulgar,
  dedos: [{ de: [-54, 112], a: -13, l: [50, 38, 24], w: [42, 38, 35, 28], g: [-5, -5] }, { de: [-20, 126], a: -8, l: [68, 48, 28], w: [46, 42, 39, 31], g: [-5, -6] }, { de: [17, 132], a: -4, l: [76, 52, 30], w: [47, 43, 39, 32], g: [-6, -7] }, { de: [53, 122], a: 0, l: [70, 46, 28], w: [46, 41, 38, 31], g: [-7, -9] }] };
// Sostiene un peso: la palma hace de bandeja bajo la base (que descansa en v = 118), los dedos suben por delante y el pulgar por el canto (-u).
TIPOS.sostiene = { bandeja: true,
  palma: [[-38, -14, c], [-46, 14], [-82, 48], [-112, 84], [-104, 118, c], [40, 122], [172, 116, c], [178, 84], [138, 42], [66, 12], [38, -14, c]],
  pulgar: { de: [-66, 66], a: -34, l: [62, 54, 36], w: [58, 52, 46, 36], g: [32, 10] },
  dedos: [{ de: [150, 78], a: 5, l: [46, 34, 24], w: [41, 38, 35, 28], g: [-5, -5] }, { de: [106, 72], a: 2, l: [60, 44, 28], w: [45, 42, 38, 31], g: [-3, -3] }, { de: [59, 70], a: 0, l: [66, 48, 30], w: [46, 43, 39, 32], g: [-1, -1] }, { de: [12, 74], a: -3, l: [58, 44, 28], w: [45, 42, 38, 31], g: [2, 2] }] };
/**
 * Devuelve { borde, piel, forma }: `borde` va antes que la piel del antebrazo y `piel` después, así comparten contorno y no hay costura.
 * `forma` es la silueta para la sombra proyectada. pulgar: false lo esconde. brazo: lado (+1/-1 en u) por donde llega la sombra del antebrazo (`oscura` si trae también el tono más oscuro); se apaga sobre el dorso.
 */
export function mano(tipo, marco, w, { pulgar = true, unas = true, brazo = 0, oscura = false } = {}) {
  const M = TIPOS[tipo], q = (pts) => pts.map(([u, v, ...r]) => [...marco(u * (M.estrecha || 1), v), ...r]);
  const o = marco(0, 0), u1 = marco(1, 0), oscuro = (dx, dy) => (dx * -0.8 + dy * 0.6 > 0 ? 1 : -1); // lado que mira a la sombra
  const sPalma = oscuro(u1[0] - o[0], u1[1] - o[1]);
  const ladoSombra = (d) => { const [a, b] = [d.lado(-1)[1], d.lado(1)[1]].map((p) => marco(...p)); return oscuro(b[0] - a[0], b[1] - a[1]); };
  const dedos = M.dedos.map(dedo), pul = pulgar ? dedo(M.pulgar) : null;
  const pintaDedo = (d, esPulgar = false) => {
    const s = ladoSombra(d), n = d.eje.length, [x, y, an, g0] = d.eje[n - 1], a = g0 * RAD, en = (du, dv) => [x + Math.cos(a) * du + Math.sin(a) * dv, y - Math.sin(a) * du + Math.cos(a) * dv];
    const franja = [[...d.lado(s, 0.18)[0], c], ...d.lado(s, 0.3).slice(1), en(s * an * 0.12, an * 0.5), ...(s > 0 ? [...d.punta].reverse().slice(0, 2).reverse() : d.punta.slice(0, 2)), ...d.lado(s).slice(1).reverse(), [...d.lado(s)[0], c]];
    const pliegue = (i, k) => { const p = d.lado(-1, k)[i], r = d.lado(1, k)[i], g1 = d.eje[i][3] * RAD, m = [(p[0] + r[0]) / 2 + Math.sin(g1) * 6, (p[1] + r[1]) / 2 + Math.cos(g1) * 6]; return B(q([[...p, 1], [...m, 6], [...r, 1]]), SOM); };
    return borde(q(d.forma), w * 0.86) + F(q(d.forma), LUZ) + F(q(franja), MED) + (M.cerrada && !esPulgar ? pliegue(1, 0.55) : pliegue(1, 0.5) + (esPulgar ? '' : pliegue(2, 0.45)))
      + (unas && !(M.cerrada && esPulgar) ? F(q([en(-an * 0.27, -an * 0.18), en(-an * 0.25, an * 0.22), en(0, an * 0.4), en(an * 0.25, an * 0.22), en(an * 0.27, -an * 0.18), en(0, -an * 0.32)]), SOM) + F(q([en(-an * 0.2, -an * 0.12), en(-an * 0.18, an * 0.2), en(0, an * 0.34), en(an * 0.18, an * 0.2), en(an * 0.2, -an * 0.12), en(0, -an * 0.24)]), '#F7D3B8') : '');
  };
  const membrana = M.membrana && pulgar ? M.membrana : null, piezas = [M.palma, ...(membrana ? [membrana] : []), ...(pul ? [pul.forma] : []), ...dedos.map((d) => d.forma)].map(q);
  const nace = brazo && brazo !== sPalma, sombraPalma = sPalma > 0 ? [...(nace ? [[46, 24, c]] : [[38, -14, c], [16, -14, c]]), [22, 60], [40, 120], [46, 190], [76, 188, c], [76, 132], [62, 88], [46, 38]] : [...(nace ? [[-46, 24, c]] : [[-38, -14, c], [-8, -14, c]]), [-24, 60], [-42, 130], [-40, 212, c], [-72, 194], [-76, 156], [-66, 102], [-50, 40]];
  /** Nudillo: un trazo corto y una sombra suave, sin bulto claro (parecía un guante). */
  const nudillo = (d) => { const [x, y, an] = d.eje[0]; return B(q([[x - an * 0.3, y + 7, 1], [x, y + 14, 11], [x + an * 0.3, y + 6, 1]]), MED, 'opacity=".6"') + B(q([[x - an * 0.17, y + 11, 1], [x, y + 15, 3.4], [x + an * 0.17, y + 10, 1]]), SOM); };
  /** Las sombras del antebrazo terminan en punta dentro de la mano: sin corte recto en la muñeca. */
  const cola = brazo ? (brazo === sPalma ? '' : F(q([[brazo * 42, -16, c], [brazo * 12, -16, c], [brazo * 34, 50], [brazo * 60, 104, c], [brazo * 46, 40]]), MED)) + (!oscura ? '' : F(q([[brazo * 42, -16, c], [brazo * 26, -16, c], [brazo * 38, 20], [brazo * 50, 60, c]]), SOM)) : '';
  const abierta = () => (pul ? pintaDedo(pul, true) : '') + dedos.map((d) => pintaDedo(d)).join('') + F(q(M.palma), LUZ) + (membrana ? F(q(membrana), LUZ) : '') + F(q(sombraPalma), MED) + cola
    + dedos.slice(1).map((d) => { const [x, y] = d.eje[0]; return B(q([[x * 0.45, 60, 1], [x * 0.75, 120, 5], [x, y - 22, 1]]), MED); }).join('') + dedos.map(nudillo).join('')
    + (pul ? B(q([[34, 50, 1], [52, 84, 6], [62, 118, 1]]), SOM) : '');
  const cerrada = () => (pul ? pintaDedo(pul, true) : '') + F(q(M.palma), LUZ) + F(q([[-44, -14, c], [-16, -14, c], [-30, 60], [-38, 150], [-24, 214, c], [-48, 206], [-68, 160], [-70, 100], [-58, 40]]), MED) + cola + dedos.map((d) => pintaDedo(d)).join('')
    // La raíz de cada dedo se funde con el dorso; solo queda la línea entre dedo y dedo.
    + dedos.map((d) => { const [x, y, an] = d.eje[0]; return F(q([[x - 14, y - an * 0.3], [x - 4, y - an * 0.56], [x + 14, y - an * 0.5, c], [x + 14, y + an * 0.5, c], [x - 4, y + an * 0.56], [x - 14, y + an * 0.3], [x - 18, y]]), LUZ) + B(q([[x + 2, y - 15, 1], [x + 8, y, 3.5], [x + 2, y + 12, 1]]), MED); }).join('');
  /** Los dedos salen del canto de la palma: se tapa la raíz de cada uno para que sea una sola mano. */
  const raiz = (d, k) => { const [x, y, an] = d.eje[0]; return F(q([[x - an * 0.4, y - 16], [x, y - 24], [x + an * 0.4, y - 16], [x + an * 0.36, y + k], [x, y + k + 5], [x - an * 0.36, y + k]]), LUZ); };
  const bandeja = () => F(q(M.palma), LUZ) + (pul ? pintaDedo(pul, true) + raiz(pul, 14) : '') + dedos.map((d) => pintaDedo(d)).join('') + dedos.map((d) => raiz(d, 14)).join('')
    + F(q([[-38, -14, c], [-46, 14], [-82, 48], [-112, 84, c], [-60, 52], [10, 34], [90, 42], [178, 84, c], [138, 42], [66, 12], [38, -14, c]]), MED);
  return { borde: piezas.map((p) => borde(p, w)).join(''), piel: M.bandeja ? bandeja() : M.cerrada ? cerrada() : abierta(), forma: piezas };
}
