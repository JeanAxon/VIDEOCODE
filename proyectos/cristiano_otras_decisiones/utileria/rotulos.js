// Rótulos del video. Un solo rótulo grande a la vez, entre y = 64 y 236 (el sello del beat 04 baja hasta 330).
import { K, g, rect, txt, centro } from '@libreria/personajes2d/index.js';

const caja = (w, h, relleno, borde, extra = '') => rect(-w / 2 + 8, -h / 2 + 10, w, h, '#05060D', 'rx="18" opacity=".45"') + rect(-w / 2, -h / 2, w, h, relleno, `rx="18" stroke="${borde}" stroke-width="7" ${extra}`);
/** Señal fija del mundo dorado: borde punteado, como sus trofeos. */
export const quiza = (x, y, e = 1) => g(x, y, e, caja(330, 112, '#4A1E0A', '#FFF3C9', 'stroke-dasharray="26 15"') + txt('QUIZÁ', 0, 30, 88, '#FFE9A8', centro), -2);
/** Señal del mundo real: borde sólido. */
export const paso = (x, y, e = 1) => g(x, y, e, caja(300, 112, '#0B1238', K.blanco) + txt('PASÓ', 0, 30, 88, K.blanco, centro));
export const dato = (t, x, y, e = 1, ancho = 0) => g(x, y, e, caja(ancho || t.length * 50 + 70, 112, '#0B1238', K.ambar) + txt(t, 0, 30, 84, K.ambar, centro));
/** Placa de año, como un cartel de estadio. `oro`: versión del mundo QUIZÁ. */
export const placa = (anio, x, y, e = 1, oro = false, rot = 0) => g(x, y, e, caja(330, 150, oro ? '#4A1E0A' : '#0B1238', oro ? '#FFD36B' : K.ambar) + [-138, 138].map((u) => `<circle cx="${u}" cy="-48" r="7" fill="${oro ? '#FFD36B' : K.ambar}"/>`).join('') + txt(anio, 0, 43, 124, oro ? '#FFF3C9' : K.blanco, centro), rot);
/** Marcador luminoso. `luz` 0 apagado, 1 encendido. */
export const marcador = (x, y, e, luz) => g(x, y, e, rect(-170, -190, 14, 70, '#2A3157', `stroke="${K.tinta}" stroke-width="5"`) + rect(156, -190, 14, 70, '#2A3157', `stroke="${K.tinta}" stroke-width="5"`)
  + rect(-270, -130, 540, 270, '#0B0F2A', `rx="24" stroke="${luz > 0.4 ? K.ambar : '#4A5486'}" stroke-width="10"`) + (luz ? `<ellipse rx="400" ry="230" fill="url(#coBrillo)" opacity="${(0.4 * luz).toFixed(2)}"/>` : '')
  + txt('1000', 0, 52, 200, luz > 0.4 ? '#FFD257' : '#2B3568', centro) + txt('LA META', 0, 116, 52, luz > 0.4 ? K.blanco : '#2B3568', centro));
/** Sello RUMOR. Un solo tamaño y sitio en todo el beat 04; `late` lo agranda un instante. */
export const selloRumor = (late = 0) => g(360, 172, 1 + late, rect(-311, -90, 622, 180, '#FBF3E4', 'rx="20"') + rect(-311, -90, 622, 180, 'none', 'rx="20" stroke="#C21F2B" stroke-width="14"') + txt('RUMOR', 0, 55, 154, '#C21F2B', centro), -3);
export const sinPruebas = (x, y, e = 1) => g(x, y, e, caja(500, 100, '#C21F2B', '#FBF3E4') + txt('SIN PRUEBAS', 0, 24, 66, '#FBF3E4', centro), 2);
