// Oreja a tinta para los planos de detalle: hélix, antehélix, concha, trago y lóbulo. 100 px por centímetro, oído en (0, 0).
import { P2, lin } from './trazo.js';
const paso = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** `largo` 0..1: cuánto bajó el lóbulo desde los veinte (1 = 0,7 cm). */
export function oreja(C, largo = 1, { arrugas = false } = {}) {
  const b = (v) => v.map(([x, y]) => [x, y > 135 ? y + 70 * largo * paso(0, 150, y - 135) : y]);
  const silueta = b([[-108, -40], [-112, -130], [-88, -238], [-18, -316], [82, -334], [172, -272], [212, -150], [204, -18], [172, 92], [126, 184], [84, 256], [18, 296], [-48, 278], [-84, 216], [-96, 130], [-108, 40]]);
  const concha = [[-62, -66], [-10, -118], [58, -122], [104, -66], [102, 20], [62, 88], [6, 118], [-30, 96], [-50, 44], [-66, 0]];
  return P2(silueta, true, `fill="${C.pielMed}" ${lin(9)}`)
    + P2(b([[-84, 150], [-70, 220], [-36, 262], [18, 272], [66, 240], [104, 176], [60, 176], [0, 158]]), true, `fill="${C.pielLuz}" opacity=".75"`)
    + P2([[-78, -112], [-52, -222], [6, -284], [82, -292], [142, -238], [168, -140], [160, -26], [134, 66], [108, 128], [112, 40], [120, -60], [96, -160], [40, -204], [-24, -178]], true, `fill="${C.pielOsc}" opacity=".5"`)
    + P2(concha, true, `fill="${C.pielOsc}"`) + P2([[-58, -30], [-26, -44], [4, -14], [-2, 34], [-34, 50], [-56, 24]], true, 'fill="#4A2317"')
    + P2([[-10, -4], [-52, -34], [-92, -96], [-84, -200], [-14, -290], [82, -302], [150, -250], [180, -148], [172, -24], [142, 76], [112, 150]], false, `fill="none" ${lin(7)}`)
    + P2([[40, 134], [98, 84], [124, 0], [112, -92], [70, -156], [26, -222]], false, `fill="none" stroke="${C.pielLuz}" stroke-width="13" stroke-linecap="round" opacity=".8"`)
    + P2([[24, 122], [78, 82], [104, 8], [94, -78], [48, -128], [-46, -146]], false, `fill="none" ${lin(6)}`)
    + P2([[-112, -14], [-74, -10], [-46, 26], [-62, 72], [-104, 84]], false, `fill="${C.pielMed}" ${lin(7)}`)
    + (arrugas ? P2(b([[-52, 196], [-22, 226], [2, 262]]), false, `fill="none" stroke="${C.pielOsc}" stroke-width="7" stroke-linecap="round"`) : '')
    + P2(b([[-30, 246], [14, 262], [58, 232]]), false, 'fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".5"');
}
export const fondoOreja = (largo) => 296 + 70 * largo;
