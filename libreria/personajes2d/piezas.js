// Objetos de dinero y banco para escenas con personajes (@libreria/personajes2d/piezas.js). Origen al centro salvo que se diga.
import { K, g, rect, elipse, txt, txtDecorado, centro, lin } from './trazos.js';
const fila = (id, c) => `<g data-vc-fila="${id}">${c}</g>`;

export const billete = (x = 0, y = 0, s = 1, r = 0, valor = '20') => g(x, y, s, `<rect x="-90" y="-42" width="180" height="84" rx="8" fill="${K.verde}" ${lin}/><rect x="-78" y="-31" width="156" height="62" rx="5" fill="none" stroke="${K.verdeOsc}" stroke-width="4"/><circle r="21" fill="${K.verdeOsc}"/>` + txtDecorado(valor, 0, 9, 25, '#D9FFE9', centro), r);
export const fajo = (alto, x = 0, y = 0, s = 1) => g(x, y, s, Array.from({ length: alto }, (_, i) => rect(-92 + (i % 3) * 3, -i * 13, 184, 15, i % 2 ? '#35B878' : K.verde, `rx="3" stroke="${K.tinta}" stroke-width="3"`)).join('') + g(0, -alto * 13 - 14, 1, `<path d="M -92 14 L -66 -22 H 118 L 98 14 Z" fill="#59DDA0" ${lin}/>` + elipse(14, -4, 26, 10, K.verdeOsc)));

/**
 * Cajero automático de 420 × 720, origen arriba al centro. Empotrado en un muro; para la calle usa `cajeroDePie`.
 * `etiqueta`/`saldo`/`aviso` son la pantalla; `resalta` 0..1 ilumina la ranura; `lejos` trata toda su letra como decorado.
 */
export function cajero({ etiqueta = 'Tu saldo', saldo = '$380', aviso = '', resalta = 0, lejos = false } = {}) {
  const T = lejos ? txtDecorado : txt;
  return `<rect x="-210" y="0" width="420" height="720" rx="18" fill="${K.metal}" ${lin}/><rect x="-210" y="0" width="46" height="720" rx="18" fill="${K.metalOsc}"/>`
    + `<rect x="-210" y="0" width="420" height="92" rx="18" fill="${K.azul}" ${lin}/>` + txtDecorado('CAJERO', 0, 65, 54, K.blanco, centro)
    + fila('pantalla', `<rect x="-168" y="122" width="336" height="236" rx="12" fill="url(#p2Panel)" stroke="${K.tinta}" stroke-width="10"/>` + T(etiqueta, -138, 180, 34, '#B9C4FF') + T(saldo, -138, 262, 84, K.blanco) + (aviso ? T(aviso, -138, 324, 46, '#FF7A55') : ''))
    + fila('teclado', Array.from({ length: 9 }, (_, i) => `<rect x="${-150 + (i % 3) * 52}" y="${396 + Math.floor(i / 3) * 40}" width="42" height="30" rx="6" fill="#C7D0EE" stroke="${K.tinta}" stroke-width="3"/>`).join(''))
    + `<rect x="34" y="400" width="126" height="26" rx="8" fill="${K.tinta}"/><rect x="34" y="400" width="126" height="6" fill="${K.verde}"/>`
    + fila('ranura', `<rect x="-170" y="556" width="340" height="86" rx="14" fill="url(#p2Metal)" ${lin}/><rect x="-140" y="582" width="280" height="30" rx="8" fill="#05060D"/>` + (resalta > 0 ? `<rect x="-170" y="556" width="340" height="86" rx="14" fill="none" stroke="${K.lima}" stroke-width="7" opacity="${Number(resalta).toFixed(2)}"/>` : ''));
}
/** Cajero apoyado en el suelo en (x, y): zócalo y sombra de contacto, así no flota. */
export const cajeroDePie = (x, y, e = 1, op = {}) => elipse(x, y, 262 * e, 24 * e, '#05060D', 'opacity=".6" data-vc-apoyo="cajero"') + g(x, y - 742 * e, e, cajero(op) + rect(-226, 706, 452, 36, K.metalOsc, `rx="8" ${lin}`));
/** Panel del cajero en primer plano, con la ranura de billetes; `dentro` se dibuja encima y `nombre` marca la ranura como ese actor de escenas.json. */
export const panelRanura = (dentro = '', { rotulo = 'BILLETES', nombre = '' } = {}) => rect(-60, -60, 840, 1400, K.metal) + rect(-60, -60, 840, 180, K.metalOsc) + txt(rotulo, 360, 210, 66, K.blanco, `${centro} letter-spacing="5"`) + `<g${nombre ? ` data-vc-actor="${nombre}"` : ''}><rect x="50" y="260" width="620" height="270" rx="34" fill="url(#p2Metal)" ${lin}/><rect x="105" y="320" width="510" height="130" rx="22" fill="#04050B" stroke="${K.tinta}" stroke-width="8"/></g>` + dentro;
/** Recorta `c` para que desaparezca dentro de la ranura de `panelRanura` (dedos, billetes que salen). */
export const enRanura = (c) => `<clipPath id="p2BajoRanura"><rect x="-60" y="326" width="840" height="1100"/></clipPath><g clip-path="url(#p2BajoRanura)">${c}</g><rect x="110" y="325" width="500" height="100" fill="url(#p2Ranura)"/>`;
/** Tapa falsa; `levanta` 0..1 despega la esquina derecha. */
export const tapa = (levanta = 0, w = 340, h = 86) => { const a = w / 2, b = h / 2, c = levanta * h * 0.75; return `<path d="M ${-a} ${-b} H ${a - c * 1.2} L ${a} ${-b + c} V ${b} H ${-a} Z" fill="#707CAB" ${lin}/><path d="M ${-a + 12} ${-b + 11} H ${a - c * 1.2 - 14}" stroke="#A9B4DC" stroke-width="5" stroke-linecap="round"/><path d="M ${-a * 0.72} ${b * 0.1} H ${a * 0.6}" stroke="#2A3156" stroke-width="${h * 0.13}" stroke-linecap="round"/>` + (levanta > 0.02 ? `<path d="M ${a - c * 1.2} ${-b} L ${a - c * 1.5} ${-b + c * 1.25} L ${a} ${-b + c} Z" fill="#D9DFF5" ${lin}/>` : ''); };
/** Tarjeta de 460 × 290. `giro` 0 = frente, 1 = reverso, con el teléfono del banco. */
export const tarjeta = (giro = 1, { telefono = '800 555 0142', numero = '•••• 6411' } = {}) => { const k = Math.cos((1 - giro) * Math.PI), rev = k > 0, e = Math.max(0.03, Math.abs(k)); return `<g transform="scale(${e.toFixed(3)} 1)">` + rect(-230, -145, 460, 290, rev ? '#2A39C4' : K.azul, `rx="24" ${lin}`) + (rev ? rect(-230, -108, 460, 54, K.tinta) + rect(-200, -34, 230, 40, K.papel, 'rx="4"') + txt('•••', 48, -4, 30, '#fff') + txt('¿Problemas? Llama:', -200, 52, 30, '#C9D1FF') + rect(-206, 66, 340, 58, K.lima, 'rx="10"') + txt(telefono, -192, 110, 46, K.tinta) : rect(-190, -60, 70, 54, K.ambar, 'rx="8"') + txt(numero, -190, 80, 44, '#fff')) + '</g>'; };
/** Celular de 300 × 600 con el contenido que se le pase. */
export const celular = (dentro = '', fondo = '#141A3C') => rect(-150, -300, 300, 600, K.tinta, 'rx="38" stroke="#5B678F" stroke-width="6"') + rect(-134, -284, 268, 568, fondo, 'rx="26"') + dentro + rect(-40, -274, 80, 16, K.tinta, 'rx="8"');
/** Celular pequeño para la mano de un personaje (38 × 80). */
export const movil = (rot = 0, luz = false) => `<g transform="rotate(${rot})">${rect(-19, -40, 38, 80, '#12162E', `rx="7" stroke="${K.tinta}" stroke-width="4"`)}${rect(-14, -34, 28, 66, luz ? '#8FD3FF' : '#2B3570', 'rx="3"')}</g>`;
/** Hoja escrita. filas: [{ t, c (color), p (0..1 escrito), tacha (0..1), y, fs }] */
export const hoja = (titulo, filas = [], w = 560, h = 640) => rect(-w / 2, -h / 2, w, h, K.papel, `rx="6" ${lin}`) + txt(titulo, -w / 2 + 40, -h / 2 + 78, 50, K.renglon) + rect(-w / 2 + 40, -h / 2 + 98, w - 80, 5, K.naranja) + filas.map((f, i) => { const y = -h / 2 + (f.y ?? 175 + i * 88), x = -w / 2 + 40; return txt(f.t.slice(0, Math.ceil(f.t.length * (f.p ?? 1))), x, y, f.fs || 37, f.c || K.renglon) + (f.tacha ? `<path d="M ${x - 8} ${y - 10} L ${(x - 8 + Math.min(w - 70, f.t.length * (f.fs || 37) * 0.54 + 20) * f.tacha).toFixed(1)} ${y - 16}" stroke="${K.naranja}" stroke-width="9" stroke-linecap="round"/>` : ''); }).join('');
/** Calendario de 500 × 560; `pasa` 0..1 levanta la hoja. */
export const calendario = (numero, titulo, color = K.naranja, pasa = 0, pie = '') => rect(-250, -270, 500, 560, K.papel, `rx="24" ${lin}`) + `<path d="M -250 -246 Q -250 -270 -226 -270 H 226 Q 250 -270 250 -246 V -140 H -250 Z" fill="${color}" ${lin}/>` + txt(titulo, 0, -182, titulo.length > 9 ? 50 : 66, '#fff', centro) + [-140, 140].map((x) => rect(x - 12, -306, 24, 70, '#AEB7D8', `rx="12" ${lin}`)).join('') + txt(numero, 0, 122, 280, '#14182F', centro) + (pie ? txt(pie, 0, 232, 78, color, centro) : '') + (pasa > 0 && pasa < 1 ? `<path d="M -250 -138 H 250 L ${250 - 60 * pasa} ${288 - pasa * 380} Q 0 ${330 - pasa * 300} ${-250 + 30 * pasa} ${288 - pasa * 330} Z" fill="#E2DCC8" ${lin}/>` : '');
/** Tira de papel impresa. filas: [[concepto, valor]…]; `subraya` 0..1 marca la última. */
export const registro = (titulo, filas, subraya = 0, w = 460) => { const alto = -114 + filas.length * 76 + 90; return `<path d="M ${-w / 2} -900 V ${alto} ${Array.from({ length: 12 }, () => `l ${w / 24} 22 l ${w / 24} -22`).join(' ')} V -900 Z" fill="${K.papel}" ${lin}/>` + (subraya ? rect(-w / 2 + 16, -114 + filas.length * 76 - 56, (w - 32) * subraya, 70, K.lima, 'rx="8"') : '') + txt(titulo, -w / 2 + 30, -120, 40, K.renglon) + `<path d="M ${-w / 2 + 30} -96 H ${w / 2 - 30}" stroke="#6B7290" stroke-width="4" stroke-dasharray="10 9"/>` + filas.map(([t, v], i) => txt(t, -w / 2 + 30, -44 + i * 76, 36, K.renglon) + txt(v, w / 2 - 30, -44 + i * 76, 36, K.renglon, 'text-anchor="end"')).join(''); };
export const reloj = (h, m) => `<circle r="92" fill="${K.papel}" stroke="${K.tinta}" stroke-width="10"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M 0 -80 V -66" stroke="${K.tinta}" stroke-width="6" transform="rotate(${i * 30})"/>`).join('') + `<path d="M 0 0 V -44" stroke="${K.tinta}" stroke-width="11" stroke-linecap="round" transform="rotate(${h * 30 + m / 2})"/><path d="M 0 0 V -66" stroke="${K.naranja}" stroke-width="8" stroke-linecap="round" transform="rotate(${m * 6})"/>`;
/** Rodillo del interior del cajero, girado `a` grados. */
export const rodillo = (x, y, a = 0, s = 1) => g(x, y, s, `<circle r="46" fill="${K.metal}" ${lin}/><circle r="17" fill="${K.tinta}"/><path d="M 0 -40 V -22 M 35 20 L 19 11 M -35 20 L -19 11" stroke="${K.tinta}" stroke-width="7" stroke-linecap="round"/>`, a);
export const chispa = (x, y, s = 1, r = 0) => g(x, y, s, `<path d="M 0 -30 L 7 -8 L 30 0 L 7 8 L 0 30 L -7 8 L -30 0 L -7 -8 Z" fill="${K.ambar}" stroke="${K.tinta}" stroke-width="3"/>`, r);
/** Etiqueta de color con texto, para una cifra o una palabra clave. */
export const sello = (texto, color = K.lima, fs = 66) => { const w = String(texto).length * fs * 0.62 + 56; return rect(-w / 2, -fs * 0.77, w, fs * 1.54, color, `rx="22" ${lin}`) + txt(texto, 0, fs * 0.35, fs, K.tinta, centro); };
/** Bolígrafo para el agarre `pluma`: la punta está en (0,0) y el cuerpo va hacia −X. */
export const boligrafo = `<path d="M -103 -5.5 H -16 L -2 -1.4 Q 0 0 -2 1.4 L -16 5.5 H -103 Q -107 0 -103 -5.5 Z" fill="${K.azul}" stroke="${K.tinta}" stroke-width="3" stroke-linejoin="round"/><path d="M -16 -5.5 L -2 -1.4 Q 0 0 -2 1.4 L -16 5.5 Z" fill="#E9ECFF"/><path d="M -98 -2 H -24" stroke="#7C8BFF" stroke-width="2" stroke-linecap="round"/><path d="M -92 -6 H -62" stroke="${K.lima}" stroke-width="3" stroke-linecap="round"/>`;
/** Mancuerna hexagonal compacta para agarre `puno` (origen en el centro del mango). */
export const mancuernaMano = (s = 1, r = 0) => g(0, 0, s,
  rect(-34, -5.5, 68, 11, '#CBD5E1', `rx="4" stroke="${K.tinta}" stroke-width="3.5"`)
  + [-1, 1].map((l) => `<path d="M ${l * 24} -21 L ${l * 43} -19 L ${l * 48} 0 L ${l * 43} 19 L ${l * 24} 21 L ${l * 21} 0 Z" fill="#3B4659" stroke="${K.tinta}" stroke-width="4" stroke-linejoin="round"/><path d="M ${l * 26} -17 L ${l * 41} -15 L ${l * 44} -2 L ${l * 25} -2 Z" fill="#52617A"/>`).join(''),
  r);
/**
 * Cinta métrica amarilla flexible curva alrededor de la panza (0..1).
 * `alerta` pinta el tramo final en rojo de exceso; `holgada: true` la separa dejando hueco visible en la cintura.
 */
export function cintaMetrica(panza = 0.5, { holgada = false, x = 0, y = 0, ancho = 110, alerta = panza > 0.55 } = {}) {
  const p = Math.max(0, Math.min(1, panza));
  const w = holgada ? ancho + 26 : ancho;
  const hw = w / 2, alto = Math.max(15, Math.round(w * 0.16)), sag = holgada ? 22 : 10 + 18 * p;
  const enAlerta = Boolean(alerta) && !holgada;
  const yBorde = (t) => sag * 4 * t * (1 - t);
  const banda = (t0, t1, fill, conBorde = true) => {
    const pasos = 12, sup = [], inf = [];
    for (let i = 0; i <= pasos; i += 1) {
      const t = t0 + (t1 - t0) * (i / pasos), px = -hw + w * t, py = yBorde(t);
      sup.push(`${px.toFixed(1)} ${(py - alto / 2).toFixed(1)}`);
      inf.push(`${px.toFixed(1)} ${(py + alto / 2).toFixed(1)}`);
    }
    return `<path d="M ${sup.join(' L ')} L ${inf.reverse().join(' L ')} Z" fill="${fill}" ${conBorde ? `stroke="${K.tinta}" stroke-width="3.6" stroke-linejoin="round"` : ''}/>`;
  };
  const corteAlerta = enAlerta ? Math.max(0.58, 0.78 - p * 0.18) : 1;
  let marcas = '';
  const nMarcas = 18;
  for (let i = 1; i < nMarcas; i += 1) {
    const t = i / nMarcas, px = -hw + w * t, py = yBorde(t), hM = i % 5 === 0 ? alto * 0.58 : alto * 0.34;
    const colM = enAlerta && t >= corteAlerta ? '#FFF5F5' : K.tinta;
    marcas += `<path d="M ${px.toFixed(1)} ${(py - alto / 2 + 1).toFixed(1)} V ${(py - alto / 2 + 1 + hM).toFixed(1)}" stroke="${colM}" stroke-width="${i % 5 === 0 ? 2.6 : 1.7}" stroke-linecap="round"/>`;
  }
  const sombraHueco = holgada
    ? `<path d="M ${(-hw + 12).toFixed(1)} -12 Q 0 ${(sag - 28).toFixed(1)} ${(hw - 12).toFixed(1)} -12" fill="none" stroke="${K.tinta}" stroke-width="2.5" stroke-dasharray="6 5" opacity=".35"/>`
      + `<path d="M ${(-hw + 2).toFixed(1)} ${(-alto / 2 + 2).toFixed(1)} L ${(-hw - 8).toFixed(1)} ${(alto + 18).toFixed(1)}" stroke="#E0B424" stroke-width="9" stroke-linecap="round"/>`
      + `<path d="M ${(hw - 2).toFixed(1)} ${(-alto / 2 + 2).toFixed(1)} L ${(hw + 8).toFixed(1)} ${(alto + 16).toFixed(1)}" stroke="#E0B424" stroke-width="9" stroke-linecap="round"/>`
    : '';
  const tension = enAlerta && p > 0.62
    ? [-1, 1].map((l) => `<path d="M ${(l * (hw + 5)).toFixed(1)} -8 L ${(l * (hw + 13)).toFixed(1)} -13 M ${(l * (hw + 6)).toFixed(1)} 4 L ${(l * (hw + 14)).toFixed(1)} 8" stroke="#E05252" stroke-width="3" stroke-linecap="round"/>`).join('')
    : '';
  const puntera = rect(hw - 7, -alto / 2 - 1, 8, alto + 2, '#CBD5E1', `rx="2" stroke="${K.tinta}" stroke-width="2.5"`);
  return g(x, y, 1, sombraHueco + banda(0, 1, '#F6D043', false) + (enAlerta ? banda(corteAlerta, 1, '#E05252', false) : '') + `<path d="M ${(-hw).toFixed(1)} ${(alto / 2 - 3).toFixed(1)} Q 0 ${(sag + alto / 2 + 3).toFixed(1)} ${hw.toFixed(1)} ${(alto / 2 - 3).toFixed(1)}" fill="none" stroke="#C99912" stroke-width="3.2" opacity=".45"/>` + banda(0, 1, 'none', true) + marcas + puntera + tension);
}
/** Botón de camisa sometido a tensión horizontal según `panza` (0..1); detalle opcional para macros sin tocar `persona.js`. */
export function botonCamisaTenso(panza = 0.7, { x = 0, y = 0, escala = 1, colorBoton = '#E8EEF5', colorPiel = '#E7AC82' } = {}) {
  const p = Math.max(0, Math.min(1, panza)), abre = Math.max(0, (p - 0.35) / 0.65);
  const hGap = 4 + 14 * abre, ySpan = 26 + 18 * abre;
  const abertura = abre > 0.04
    ? `<path d="M 0 ${(-ySpan).toFixed(1)} Q ${hGap.toFixed(1)} 0 0 ${ySpan.toFixed(1)} Q ${(-hGap).toFixed(1)} 0 0 ${(-ySpan).toFixed(1)} Z" fill="${colorPiel}" stroke="${K.tinta}" stroke-width="3.4" stroke-linejoin="round"/>`
    : '';
  const pliegues = abre > 0.08
    ? [-1, 1].map((l) => `<path d="M ${(l * (hGap + 4)).toFixed(1)} -10 Q ${(l * (hGap + 24)).toFixed(1)} -18 ${(l * (hGap + 40 * abre + 16)).toFixed(1)} -22 M ${(l * (hGap + 6)).toFixed(1)} 2 Q ${(l * (hGap + 26)).toFixed(1)} 2 ${(l * (hGap + 44 * abre + 18)).toFixed(1)} 4 M ${(l * (hGap + 4)).toFixed(1)} 13 Q ${(l * (hGap + 22)).toFixed(1)} 21 ${(l * (hGap + 38 * abre + 14)).toFixed(1)} 24" fill="none" stroke="${K.tinta}" stroke-width="2.6" stroke-linecap="round" opacity="${(0.25 + 0.45 * abre).toFixed(2)}"/>`).join('')
    : '';
  const bx = 2 + 6 * abre;
  const hilo = abre > 0.05 ? `<path d="M ${(-hGap * 0.6).toFixed(1)} 0 L ${(bx - 6).toFixed(1)} 0" stroke="#CBD5E1" stroke-width="3" stroke-linecap="round"/>` : '';
  const boton = `<circle cx="${bx.toFixed(1)}" cy="0" r="10.5" fill="${colorBoton}" stroke="${K.tinta}" stroke-width="3.4"/><path d="M ${(bx - 3.5).toFixed(1)} -3.5 L ${(bx + 3.5).toFixed(1)} 3.5 M ${(bx + 3.5).toFixed(1)} -3.5 L ${(bx - 3.5).toFixed(1)} 3.5" stroke="${K.tinta}" stroke-width="2.3" stroke-linecap="round"/>`;
  return g(x, y, escala, abertura + pliegues + hilo + boton);
}
