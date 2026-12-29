// Objetos del beat 04: carpeta PRUEBAS y diario genérico (sin cabecera, sin foto, sin nombres).
import { K, g, rect, elipse, lin, txt, centro } from '@libreria/personajes2d/index.js';

export const mesa = () => rect(-200, -200, 1120, 1700, '#222B60') + [0, 1, 2, 3, 4, 5, 6].map((i) => rect(-200, -100 + i * 210, 1120, 206, i % 2 ? '#27316B' : '#1F2859') + `<path d="M -40 ${-20 + i * 210} Q 260 ${-50 + i * 210} 420 ${-14 + i * 210} T 800 ${-30 + i * 210}" fill="none" stroke="#33407F" stroke-width="5"/>`).join('') + elipse(360, 500, 520, 460, 'url(#luFoco)', 'opacity=".34"');
/** Carpeta centrada en (0,0), 560 × 440. `abre` 0..1: la tapa gira sobre su borde izquierdo y dentro no hay nada. */
export function carpeta(abre = 0) {
  const k = Math.cos(abre * Math.PI * 0.7), an = 540 * k, sube = Math.sin(abre * Math.PI * 0.7) * -46, frente = k > 0;
  const tapa = `<path d="M -270 -190 L ${(-270 + an).toFixed(1)} ${(-190 + sube).toFixed(1)} V ${(220 + sube).toFixed(1)} L -270 220 Z" fill="${frente ? '#E9B44C' : '#C98F2C'}" ${lin} style="stroke-width:8"/>`;
  return rect(-256, -176, 560, 420, '#070A1C', 'rx="14" opacity=".45"') + `<path d="M -270 -190 H 20 L 50 -236 H 210 L 240 -190 H 270 V 220 H -270 Z" fill="#C98F2C" ${lin} style="stroke-width:8"/>`
    + rect(-246, -164, 492, 360, '#F3D48E', `rx="6" stroke="#A8701A" stroke-width="5"`) + `<path d="M -246 90 H 246 V 196 H -246 Z" fill="#E3B65C" stroke="#A8701A" stroke-width="5"/>` + '<path d="M -246 90 L 246 90" stroke="#FFF0C4" stroke-width="5" opacity=".7"/>'
    // El clip que debía sujetar algo: vacío.
    + `<path d="M 130 -186 V -96 C 130 -70 168 -70 168 -96 V -176 C 168 -214 112 -214 112 -176 V -92" fill="none" stroke="${K.tinta}" stroke-width="15" stroke-linecap="round"/><path d="M 130 -186 V -96 C 130 -70 168 -70 168 -96 V -176 C 168 -214 112 -214 112 -176 V -92" fill="none" stroke="#DDE3F5" stroke-width="7" stroke-linecap="round"/>`
    + tapa + (frente && k > 0.25 ? `<g transform="translate(-270 ${(sube / 2).toFixed(1)}) scale(${k.toFixed(3)} 1)">${rect(80, -62, 380, 112, '#FBF3E4', `rx="8" ${lin}`)}${txt('PRUEBAS', 270, 19, 72, '#23264A', centro)}</g>` : '');
}
const linea = (x, y, w) => rect(x, y, w, 11, '#A9A696', 'rx="4"');
/** Diario genérico centrado en (0,0), 600 × 470. `abre` 0..1 despliega la mitad de abajo. */
export function diario(abre = 1) {
  const arriba = rect(-300, -210, 600, 262, '#EFEADB', `${lin} style="stroke-width:7"`) + rect(-272, -186, 544, 10, '#2B2D3A') + txt('UN DIARIO', 0, -118, 44, '#23242E', centro) + txt('ITALIANO ACUSA', 0, -68, 44, '#23242E', centro) + rect(-272, -44, 544, 5, '#2B2D3A')
    + [0, 1, 2].map((c) => [0, 1, 2].map((i) => linea(-272 + c * 188, -20 + i * 24, i === 2 ? 120 : 168)).join('')).join('');
  const abajo = rect(-300, 0, 600, 210, '#E2DCC9', `${lin} style="stroke-width:7"`) + [0, 1, 2].map((c) => [0, 1, 2, 3, 4, 5, 6].map((i) => linea(-272 + c * 188, 18 + i * 25, (i + c) % 4 === 3 ? 104 : 168)).join('')).join('') + rect(-300, 0, 600, 16, '#8E8874', 'opacity=".35"');
  return rect(-284, -190, 600, 262 + 208 * abre, '#05060D', 'opacity=".42"') + `<g transform="translate(0 52) scale(1 ${Math.max(0.02, abre).toFixed(3)})">${abajo}</g>` + arriba;
}
