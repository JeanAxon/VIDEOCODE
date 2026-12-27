// Planos de panza_25 (modo pesado · Personajes 2D · 46 planos).
// Tanda 1 completa: Beats 01–05 (planos 01–26) con escenarios diurnos limpios y piezas nuevas.
// Beats 06–09 se mantienen con el bloque de compatibilidad legado al final para Tanda 2.
import {
  crear, caminar, sentar, mezclar, llevar, cam, g, mz, sv, golpe, parpadea, temblor,
  actor, cuerpo, primerPlano, dedo, brillo, calido, borroso, caido, fondoFijo,
  poseSubirEscalera, poseAbdominal, poseSentadilla, poseLagartija, poseAcostado, poseEstirar,
  mancuernaMano, cintaMetrica, botonCamisaTenso, bocaVoz,
  celular, calendario, chispa, rect, txt, centro,
} from '@libreria/personajes2d/index.js';
import { escenario, objeto } from '@libreria/escenarios2d/index.js';
import { ANCLAS } from './anclasPalabras.js';

// === HELPERS COMPARTIDOS (exportados para Tanda 2) ===
export const PALETA = {
  tinta: '#1E2738',
  sombra: '#283449',
  crema: '#EDE6D8',
  verdePared: '#BDD9CE',
  madera: '#C99664',
  cielo: '#8CCDF5',
  follaje: '#4EA868',
  amanecerLuz: '#F7E2AC',
  amanecerCal: '#F0BC70',
  nocheBase: '#A2B9E4',
  nocheAlta: '#B4C6EA',
  cianFrio: '#7AD7F0',
  alerta: '#F59E0B',
  rojo: '#E05252',
  verde: '#22C58B',
  azul: '#38BDF8',
  blanco: '#F1F3F6',
  placaBg: '#1E2738',
  protaRopa: '#25C28E',
  protaRopaOsc: '#16956B',
  protaPuno: '#1DAD7E',
  protaPantalon: '#3B4D6B',
  protaPantalonOsc: '#27344A',
  amigoRopa: '#F2764F',
  amigoRopaOsc: '#C8512E',
  amigoPuno: '#DE633D',
  amigoPantalon: '#364152',
  amigoPantalonOsc: '#222A36',
  piel: '#E8B896',
};

// Protagonista (copete, sin lentes, camiseta turquesa #25C28E, panza dinámica 0..1).
const _cacheProta = new Map();
export function conPanza(panza = 0.12, encorva = 0) {
  const b = Math.round(Math.max(0, Math.min(1, panza)) * 20) / 20;
  const e = Math.round(encorva / 2) * 2;
  const k = `${b}_${e}`;
  if (!_cacheProta.has(k)) {
    _cacheProta.set(k, crear({
      base: 'hombre',
      nombre: 'prota',
      peinado: 'copete',
      prenda: 'camiseta',
      lentes: false,
      barriga: 0,
      panza: b,
      cintura: 1.0 + b * 0.06,
      encorva: e,
      colores: {
        ropa: PALETA.protaRopa,
        ropaOsc: PALETA.protaRopaOsc,
        puno: PALETA.protaPuno,
        pelo: '#1E1D27',
        peloLuz: '#3B3950',
        ceja: '#1E1D27',
        pantalon: PALETA.protaPantalon,
        pantalonOsc: PALETA.protaPantalonOsc,
        zapato: '#2E3646',
        zapatoOsc: '#1B202B',
        suela: '#F2EDE2',
      },
    }));
  }
  return _cacheProta.get(k);
}
export const PROTA = conPanza(0.12, 0);

// Amigo (Beat 09): hombre, rizado, lentes, camiseta coral #F2764F, panza 0.78.
export const AMIGO = crear({
  base: 'hombre',
  nombre: 'amigo',
  peinado: 'rizado',
  prenda: 'camiseta',
  lentes: true,
  barriga: 0,
  panza: 0.78,
  cintura: 1.05,
  encorva: 14,
  colores: {
    ropa: PALETA.amigoRopa,
    ropaOsc: PALETA.amigoRopaOsc,
    puno: PALETA.amigoPuno,
    pelo: '#2D211B',
    peloLuz: '#543F34',
    ceja: '#2D211B',
    pantalon: PALETA.amigoPantalon,
    pantalonOsc: PALETA.amigoPantalonOsc,
    zapato: '#2B313D',
    zapatoOsc: '#181C24',
    suela: '#E9E5DB',
  },
});

// Placa única corta (1–3 palabras, >= 28 px reales). Default y=92 despeja cabezas y subtítulos.
export function placa(texto, x = 360, y = 92, {
  fs = 48, fondo = PALETA.placaBg, borde = PALETA.verde, color = PALETA.blanco, rot = 0, escala = 1,
} = {}) {
  const ancho = Math.max(182, String(texto).length * fs * 0.62 + 56);
  const alto = fs + 28;
  return g(x, y, escala,
    rect(-ancho / 2 + 4, -alto / 2 + 6, ancho, alto, 'rgba(30,39,56,0.28)', 'rx="18"') +
    rect(-ancho / 2, -alto / 2, ancho, alto, fondo, `rx="18" stroke="${borde}" stroke-width="5"`) +
    txt(texto, 0, Math.round(fs * 0.34), fs, color, `${centro} letter-spacing="1"`),
    rot);
}

export function tacha(x, y, radio = 68, p = 1, color = PALETA.rojo) {
  if (p <= 0.01) return '';
  const l = radio * Math.min(1, p);
  const sw = Math.max(11, Math.round(radio * 0.21));
  const d1 = `M ${(-l).toFixed(1)} ${(-l).toFixed(1)} L ${l.toFixed(1)} ${l.toFixed(1)}`;
  const d2 = `M ${l.toFixed(1)} ${(-l).toFixed(1)} L ${(-l).toFixed(1)} ${l.toFixed(1)}`;
  return g(x, y, 1,
    `<path d="${d1}" stroke="${PALETA.tinta}" stroke-width="${sw + 7}" stroke-linecap="round"/>` +
    `<path d="${d2}" stroke="${PALETA.tinta}" stroke-width="${sw + 7}" stroke-linecap="round"/>` +
    `<path d="${d1}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>` +
    `<path d="${d2}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`);
}

// === ESCENARIOS LIMPIOS Y LUMINOSOS (sin velo oscuro, sin colgante en oficina/sala) ===
export const CAM_DIA = { alto: 1.45, horizonte: 580, foco: 900 };
export const Y_ESC_DIA = 744;
export const Y_MESA_DIA = 748;

export const escDormitorio = (hora = 'dia', extra = [], sueloOpt = null) => fondoFijo({
  lugar: 'dormitorio',
  hora,
  cielo: hora === 'dia' ? { nubes: 0.20 } : undefined,
  suelo: sueloOpt || (hora === 'dia'
    ? { tipo: 'cuarto', pared: '#CFC5E2', piso: '#F4ECE0', alfombra: '#E4EEF7', zocalo: '#D8D0E6', ventana: { x: 0.75, cortina: '#C0B0DC' } }
    : undefined),
  camara: CAM_DIA,
  cosas: [
    { tipo: 'cama', x: 1.05, z: 4.35 },
    { tipo: 'lampara', x: -1.15, z: 4.4 },
    { tipo: 'cuadro', x: -0.35, z: 4.55, alto: 205 },
    { tipo: 'estante', x: -1.6, z: 4.5, semilla: 4 },
    ...extra,
  ],
}, 0);

export const escOficina = (hora = 'dia', { horaReloj = 10, minReloj = 15, extra = [] } = {}) => fondoFijo({
  lugar: 'oficina',
  hora,
  cielo: hora === 'dia' ? { nubes: 0.18 } : hora === 'atardecer' ? { sol: { x: 0.68, y: 0.28, r: 42 }, nubes: 0.30 } : { estrellas: 0.65 },
  suelo: hora === 'dia'
    ? { tipo: 'cuarto', pared: '#BFD0E5', piso: '#E9EFF5', zocalo: '#CBD8E8', ventana: { x: 0.55, w: 1.7, cortina: null } }
    : hora === 'atardecer'
      ? { tipo: 'cuarto', pared: '#EFDEC6', piso: '#F1E2CA', zocalo: '#E6D4BC', ventana: { x: 0.55, w: 1.7, cortina: null } }
      : { tipo: 'cuarto', pared: '#B4C6EA', piso: '#B2C6EC', zocalo: '#C2D2EE', ventana: { x: 0.55, w: 1.7, cortina: null } },
  camara: CAM_DIA,
  cosas: [
    { tipo: 'estante', x: -1.48, z: 4.5, semilla: 7 },
    { tipo: 'maceta', x: 1.42, z: 4.3 },
    { tipo: 'cuadro', x: 0.92, z: 4.55, alto: 195 },
    ...extra,
  ],
}, 0);

export const escParque = (t = 0, avanceX = 0) => escenario({
  lugar: 'parque',
  hora: 'dia',
  cielo: { sol: { x: 0.80, y: 0.14, r: 46 }, nubes: 0.24 },
  camara: { alto: 1.52, horizonte: 600, x: avanceX, foco: 900 },
  mas: [
    { tipo: 'banca', x: 1.6, z: 5.4 },
    { tipo: 'arbol', especie: 'frondoso', x: 3.1, z: 6.0, alto: 430, semilla: 3 },
    { tipo: 'bicicleta', x: 4.4, z: 6.2 },
  ],
}, t);

export const escCocina = (hora = 'dia', extra = []) => fondoFijo({
  lugar: 'cocina',
  hora,
  cielo: { nubes: 0.18 },
  suelo: hora === 'dia'
    ? { tipo: 'cuarto', pared: '#B8D5CA', piso: '#F5EDE0', zocalo: '#C6DDD4', ventana: { x: -0.1, cortina: '#F2CA6E' } }
    : undefined,
  camara: CAM_DIA,
  cosas: [
    { tipo: 'nevera', x: 1.38, z: 4.45 },
    { tipo: 'estante', x: -0.55, z: 4.55, semilla: 2 },
    ...extra,
  ],
}, 0);

export const escSala = (hora = 'dia', extra = []) => fondoFijo({
  lugar: 'sala',
  hora,
  cielo: { nubes: 0.18 },
  suelo: hora === 'dia'
    ? { tipo: 'cuarto', pared: '#D6CAB9', piso: '#F4EBDC', zocalo: '#DDD4C6', alfombra: '#F0D2C8' }
    : undefined,
  camara: CAM_DIA,
  cosas: [
    { tipo: 'sofa', x: 1.05, z: 4.45 },
    { tipo: 'televisor', x: -1.15, z: 4.35 },
    { tipo: 'maceta', x: 1.58, z: 4.25 },
    { tipo: 'cuadro', x: -1.15, z: 4.55, alto: 245 },
    ...extra,
  ],
}, 0);

// Auxiliares gráficos limpios locales para escritorio/piso/efectos pequeños.
function escritorioFrente(yTop = 748, colorTab = '#F2E5CF', colorOsc = '#DAC5A6', colorFrente = '#EFE0C7') {
  return rect(-20, yTop, 760, 26, colorTab, `stroke="${PALETA.tinta}" stroke-width="3"`) +
    rect(-20, yTop + 26, 760, 520, colorFrente, 'opacity="0.98"') +
    rect(-20, yTop + 26, 760, 14, colorOsc) +
    `<path d="M 40 ${yTop + 26} L 40 1280 M 680 ${yTop + 26} L 680 1280" stroke="${PALETA.tinta}" stroke-width="3.5" opacity="0.18"/>`;
}

function pisoSala(yPiso = 805) {
  return `<g data-vc-superficie="suelo">` +
    rect(-40, yPiso, 800, 500, '#F5ECE0', `stroke="${PALETA.tinta}" stroke-width="2" opacity="0.99"`) +
    `<path d="M -40 ${yPiso + 72} L 760 ${yPiso + 72} M -40 ${yPiso + 150} L 760 ${yPiso + 150} M -40 ${yPiso + 240} L 760 ${yPiso + 240}" stroke="#D6C5AA" stroke-width="2" opacity="0.48"/>` +
    `<ellipse cx="360" cy="${yPiso + 100}" rx="310" ry="74" fill="#EAE3D7" stroke="#CEC6B6" stroke-width="3" opacity="0.96"/>` +
    `</g>`;
}

// Etiqueta compacta >= 28 px para acompañar actores barra/etiqueta sin micro-texto.
function chipActor(texto, x, y, { fs = 30, borde = PALETA.verde, color = PALETA.blanco, fondo = PALETA.placaBg } = {}) {
  const ancho = Math.max(120, String(texto).length * fs * 0.64 + 36);
  const alto = fs + 20;
  return g(x, y, 1,
    rect(-ancho / 2, -alto / 2, ancho, alto, fondo, `rx="14" stroke="${borde}" stroke-width="4"`) +
    txt(texto, 0, Math.round(fs * 0.34), fs, color, `${centro} font-weight="800"`));
}

function gotasSudor(x, y, t, n = 2) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const f = ((t * 1.9 + i * 0.48) % 1);
    const dx = (i % 2 === 0 ? -1 : 1) * (18 + f * 30);
    const dy = -12 - f * 22 + f * f * 48;
    const op = Math.max(0, 1 - f * 1.15);
    s += `<path d="M ${(x + dx).toFixed(1)} ${(y + dy - 10).toFixed(1)} Q ${(x + dx + 8).toFixed(1)} ${(y + dy + 4).toFixed(1)} ${(x + dx).toFixed(1)} ${(y + dy + 9).toFixed(1)} Q ${(x + dx - 8).toFixed(1)} ${(y + dy + 4).toFixed(1)} ${(x + dx).toFixed(1)} ${(y + dy - 10).toFixed(1)} Z" fill="${PALETA.azul}" stroke="${PALETA.tinta}" stroke-width="1.8" opacity="${op.toFixed(2)}"/>`;
  }
  return s;
}

function ondasHambre(x, y, t) {
  let s = '';
  for (let i = 0; i < 3; i++) {
    const f = (t * 2.2 + i * 0.33) % 1;
    const r = 24 + f * 46;
    const op = (1 - f) * 0.72;
    s += `<path d="M ${(x - r).toFixed(1)} ${(y - 16).toFixed(1)} Q ${(x - r - 12).toFixed(1)} ${y.toFixed(1)} ${(x - r).toFixed(1)} ${(y + 16).toFixed(1)}" fill="none" stroke="${PALETA.alerta}" stroke-width="4" stroke-linecap="round" opacity="${op.toFixed(2)}"/>`;
    s += `<path d="M ${(x + r).toFixed(1)} ${(y - 16).toFixed(1)} Q ${(x + r + 12).toFixed(1)} ${y.toFixed(1)} ${(x + r).toFixed(1)} ${(y + 16).toFixed(1)}" fill="none" stroke="${PALETA.alerta}" stroke-width="4" stroke-linecap="round" opacity="${op.toFixed(2)}"/>`;
  }
  return s;
}

function barraMusculoCompacta(nivel, x = 148, y = 285) {
  const n = Math.max(0.08, Math.min(1, nivel));
  const alto = 188;
  const lleno = Math.round(alto * n);
  const col = n > 0.45 ? PALETA.verde : PALETA.alerta;
  return g(x, y, 1,
    rect(-88, -28, 176, alto + 88, PALETA.placaBg, `rx="18" stroke="${col}" stroke-width="4.5" opacity="0.96"`) +
    rect(-26, 22, 52, alto, '#334155', 'rx="10"') +
    rect(-26, 22 + (alto - lleno), 52, lleno, col, 'rx="10"') +
    txt('MÚSCULO', 0, 8, 30, PALETA.blanco, `${centro} font-weight="800"`) +
    txt(`${Math.round(n * 100)}%`, 0, alto + 48, 30, col, `${centro} font-weight="800"`));
}

function relojParedPequeno(x, y, r, h, m) {
  const aH = ((h % 12) + m / 60) * 30 - 90;
  const aM = (m % 60) * 6 - 90;
  const rad = (d) => d * Math.PI / 180;
  return g(x, y, 1,
    `<circle cx="0" cy="0" r="${r}" fill="#F8F5EE" stroke="${PALETA.tinta}" stroke-width="3.5"/>` +
    `<circle cx="0" cy="0" r="${(r - 4).toFixed(1)}" fill="none" stroke="#CBD5E1" stroke-width="1.5"/>` +
    `<line x1="0" y1="0" x2="${(Math.cos(rad(aH)) * r * 0.52).toFixed(1)}" y2="${(Math.sin(rad(aH)) * r * 0.52).toFixed(1)}" stroke="${PALETA.tinta}" stroke-width="3.8" stroke-linecap="round"/>` +
    `<line x1="0" y1="0" x2="${(Math.cos(rad(aM)) * r * 0.76).toFixed(1)}" y2="${(Math.sin(rad(aM)) * r * 0.76).toFixed(1)}" stroke="${PALETA.rojo}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<circle cx="0" cy="0" r="3.2" fill="${PALETA.tinta}"/>`);
}

function siluetaInterrogacion(x, y, op = 0.25, escala = 1) {
  return g(x, y, escala,
    `<circle cx="0" cy="0" r="54" fill="${PALETA.tinta}" opacity="${(op * 0.55).toFixed(2)}"/>` +
    txt('?', 0, 24, 72, PALETA.alerta, `${centro} opacity="${op.toFixed(2)}"`));
}

// Recorta el reflejo fantasma al interior exacto del cristal de espejo_cuerpo.
function reflejoEspejo(clipId, xEsp, yEsp, escEsp, svgCuerpo, op = 0.26) {
  const gx = (xEsp - 24 * escEsp).toFixed(1);
  const gy = (yEsp - 166 * escEsp).toFixed(1);
  const gw = (46 * escEsp).toFixed(1);
  const gh = (146 * escEsp).toFixed(1);
  const gr = (11 * escEsp).toFixed(1);
  const cx = (xEsp - escEsp).toFixed(1);
  const by = (yEsp - 22 * escEsp).toFixed(1);
  return `<defs><clipPath id="${clipId}"><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="${gr}"/></clipPath></defs>` +
    `<g clip-path="url(#${clipId})">${g(Number(cx), Number(by), 0.50, `<g opacity="${op}">${svgCuerpo}</g>`)}</g>`;
}

// === PLANOS ===
export const PLANOS = {
  // BEAT 01 (4 planos · dormitorio día soleado · espejo 3/4 + cinta métrica + primerPlano)
  beat_01: [
    // Plano 01 — inicio: cuerpo entero 3/4 frente a espejo_cuerpo, 20 -> 25
    {
      en: 'inicio',
      svg: (t, v) => {
        const t25 = Math.max(0.55, v.s('veinticinco'));
        const p25 = sv(t, t25 - 0.12, t25 + 0.22);
        const panza = mz(0.12, 0.26, p25);
        const prota = conPanza(panza, 0);
        const edad = p25 > 0.35 ? '20 → 25' : '20';
        const pose = {
          guinada: -34,
          incl: 2 * p25,
          brazos: [
            mezclar(caido(-1), { flex: 38, abd: 18, dobla: 58, mano: { cierre: 0.5 } }, p25),
            caido(1),
          ],
          cabeza: {
            gira: mz(-12, -8, p25),
            cabecea: mz(0, 6, p25),
            ojo: mz(1.0, 1.18, p25) * parpadea(t, 1.1),
            ceja: mz(0, 0.55, p25),
            boca: ['calma', 'abierta', p25 * 0.85],
          },
        };
        return escDormitorio('dia') +
          actor('espejo_cuerpo', g(188, 962, 2.86, objeto('espejo_cuerpo', { capa: 'fondo' }, t, { hora: 'dia' }))) +
          reflejoEspejo('clipEspejo_b1p1', 188, 962, 2.86, cuerpo(prota, { ...pose, guinada: 34 }, { x: 0, y: 0, e: 0.88, t, sombra: false }), 0.26) +
          actor('prota', cuerpo(prota, pose, { x: 432, y: 958, e: 0.88, t })) +
          actor('cinta_metrica', cintaMetrica(panza, { x: 424, y: 612, ancho: 112, alerta: false })) +
          g(188, 962, 2.86, objeto('espejo_cuerpo', { capa: 'frente' }, t, { hora: 'dia' })) +
          placa(edad, 360, 92, { fs: 50, borde: PALETA.alerta, color: PALETA.alerta, escala: 0.90 + 0.10 * golpe(t, Math.max(0.15, t25 - 0.1), 0.35) });
      },
    },
    // Plano 02 — cambia: macro zoom lateral a perfil de cintura, panza 0.12 -> 0.72, sin placa
    {
      en: 'cambia',
      svg: (t, v) => {
        const tPanza = Math.max(0.45, v.s('panza'));
        const infla = sv(t, Math.max(0.08, tPanza - 0.55), tPanza + 0.25);
        const panza = mz(0.12, 0.72, infla);
        const prota = conPanza(panza, 4 * infla);
        const sac = t > tPanza - 0.1 ? temblor(t, 3.0) * (1 - sv(t, tPanza + 0.15, tPanza + 0.55)) : 0;
        const pose = {
          guinada: 82,
          incl: 4 * infla,
          brazos: [
            { flex: 30, abd: 14, dobla: 66, mano: { cierre: 0.75 } },
            { flex: 26, abd: 16, dobla: 72, mano: { cierre: 0.8 } },
          ],
          cabeza: { cabecea: 18, ojo: 1.25 * parpadea(t, 1.0), ceja: 0.85, boca: 'abierta', sudor: infla },
        };
        return cam(
          escDormitorio('dia') +
          g(0, sac, 1,
            actor('prota', cuerpo(prota, pose, { x: 328, y: 958, e: 0.92, t })) +
            actor('cinta_metrica',
              cintaMetrica(panza, { x: 356, y: 612, ancho: 138, alerta: infla > 0.45 }) +
              chipActor('CINTURA', 356, 682, { fs: 32, borde: infla > 0.45 ? PALETA.alerta : PALETA.verde })) +
            botonCamisaTenso(panza, { x: 408, y: 616, escala: 1.18, colorBoton: PALETA.blanco, colorPiel: PALETA.piel }) +
            (infla > 0.35 ? gotasSudor(318, 255, t, 2) : '')),
          1.35, 360, 575);
      },
    },
    // Plano 03 — Pero: contrapicado suave cuerpo entero, hombros firmes, 3 HÁBITOS
    {
      en: 'Pero',
      svg: (t) => {
        const firme = sv(t, 0.05, 0.55);
        const panza = mz(0.72, 0.65, firme);
        const prota = conPanza(panza, mz(6, 0, firme));
        const pose = {
          guinada: 22,
          incl: mz(4, -2, firme),
          brazos: [
            caido(-1),
            mezclar(caido(1), { flex: 44, abd: 26, dobla: 64, mano: { abre: 0.85, cierre: 0.15 } }, firme),
          ],
          cabeza: {
            cabecea: mz(8, -3, firme),
            ojo: parpadea(t, 0.9),
            ceja: mz(0.4, -0.25, firme),
            boca: ['seria', 'sonrisa', firme],
          },
        };
        return cam(
          escDormitorio('dia') +
          actor('espejo_cuerpo', g(150, 960, 2.75, objeto('espejo_cuerpo', { capa: 'todo' }, t, { hora: 'dia' }))) +
          actor('prota', cuerpo(prota, pose, { x: 430, y: 956, e: 0.92, t })) +
          (firme > 0.55 ? chispa(540, 535, 0.85, t * 28) : ''),
          1.08, 355, 535) +
          placa('3 HÁBITOS', 360, 92, { fs: 48, borde: PALETA.verde, color: PALETA.blanco, escala: 0.92 + 0.08 * golpe(t, 0.12, 0.35) });
      },
    },
    // Plano 04 — eliminarla: primerPlano cercano con bocaVoz, sin placa
    {
      en: 'eliminarla',
      svg: (t) => {
        const prota = conPanza(0.65, 0);
        const s = sv(t, 0.05, 0.5);
        return borroso(escDormitorio('dia'), 6) +
          primerPlano(prota, {
            cabecea: mz(3, -1, s),
            ojo: parpadea(t, 0.6),
            ceja: -0.22,
            boca: bocaVoz(ANCLAS, 'beat_01', t, { base: 'sonrisa' }),
          }, { x: 360, y: 525, e: 2.68, giro: mz(-3, 2, s), nombre: 'prota' });
      },
    },
  ],

  // BEAT 02 (5 planos · oficina dia->atardecer->noche -> parque dia -> escalera_elevador dia)
  beat_02: [
    // Plano 05 — inicio: oficina día soleado, se desploma en silla_oficina, sin placa
    {
      en: 'inicio',
      svg: (t, v) => {
        const tSen = Math.max(0.55, v.s('sentar'));
        const s = sv(t, Math.max(0.1, tSen - 0.35), tSen + 0.35);
        const prota = conPanza(0.55, 10 * s);
        const pose = mezclar(
          { guinada: 44, incl: 4, brazos: [caido(-1), { flex: 32, abd: 14, dobla: 66, mano: { cierre: 0.6 } }], cabeza: { cabecea: 6, ojo: parpadea(t, 1.0), boca: 'calma' } },
          { ...sentar({ guinada: 46, brazos: 'mesa' }), cabeza: { cabecea: 8, ojo: parpadea(t, 1.0), ceja: 0.2, boca: 'calma' } },
          s,
        );
        return escOficina('dia', { horaReloj: 13, minReloj: 10 }) +
          actor('silla_oficina', g(228, 956, 2.95, objeto('silla_oficina', { reclinada: 0.14 * s, lado: 1, color: '#7B8FA6' }, t, { hora: 'dia' }))) +
          actor('prota', cuerpo(prota, pose, { x: 258, y: 948 + 38 * s, e: 0.88, t })) +
          escritorioFrente(758);
      },
    },
    // Plano 06 — moverte: ventana dia -> atardecer -> noche, reloj pequeño pared girando, sin placa
    {
      en: 'moverte',
      svg: (t) => {
        const pAtar = sv(t, 0.25, 1.15);
        const pNoche = sv(t, 1.15, 2.15);
        const tecleo = Math.sin(t * 14) * 3;
        const prota = conPanza(0.58, mz(10, 20, pNoche));
        const pose = {
          ...sentar({ guinada: 52, brazos: 'mesa' }),
          brazos: [
            { flex: 36, abd: 12, dobla: 72 + tecleo, mano: { cierre: 0.45 } },
            { flex: 36, abd: 12, dobla: 72 - tecleo, mano: { cierre: 0.45 } },
          ],
          cabeza: { cabecea: mz(10, 16, pNoche), ojo: (1 - 0.25 * pNoche) * parpadea(t, 1.1), ceja: mz(0.25, 0.72, pNoche), boca: 'seria' },
        };
        const hReloj = 13 + pAtar * 5 + pNoche * 4;
        return cam(
          escOficina('dia', { horaReloj: 13, minReloj: 15 }) +
          `<g opacity="${pAtar.toFixed(2)}">${escOficina('atardecer', { horaReloj: 18, minReloj: 30 })}</g>` +
          `<g opacity="${pNoche.toFixed(2)}">${escOficina('noche', { horaReloj: 22, minReloj: 0 })}</g>` +
          relojParedPequeno(580, 290, 36, hReloj, (t * 240) % 60) +
          (pNoche > 0.35 ? brillo(495, 720, 130, 0.16 * pNoche) : '') +
          actor('silla_oficina', g(228, 956, 2.9, objeto('silla_oficina', { reclinada: 0.24, lado: 1, color: '#7B8FA6' }, t, { hora: pNoche > 0.5 ? 'noche' : 'dia' }))) +
          actor('prota', cuerpo(prota, pose, { x: 262, y: 984, e: 0.86, t })) +
          escritorioFrente(758, pNoche > 0.5 ? '#C2AA90' : '#F2E5CF', pNoche > 0.5 ? '#A28B72' : '#DAC5A6', pNoche > 0.5 ? '#B69E85' : '#EFE0C7'),
          0.95, 360, 560);
      },
    },
    // Plano 07 — quemas: plano medio torso/panza, bateria_metabolica baja, MENOS GASTO
    {
      en: 'quemas',
      svg: (t, v) => {
        const tBaja = Math.max(0.25, v.s('energético') - 0.55);
        const nivel = mz(0.84, 0.15, sv(t, 0.15, tBaja + 0.9));
        const prota = conPanza(mz(0.58, 0.62, 1 - nivel), 18);
        const pose = {
          ...sentar({ guinada: 36, brazos: 'mesa' }),
          cabeza: { cabecea: 12, parpado: 0.4, ojo: 0.82 * parpadea(t, 1.0), ceja: 0.78, boca: 'seria', sudor: 0.65 },
        };
        return cam(
          escOficina('atardecer', { horaReloj: 19, minReloj: 40 }) +
          actor('silla_oficina', g(210, 956, 3.0, objeto('silla_oficina', { reclinada: 0.28, lado: 1, color: '#7B8FA6' }, t, { hora: 'atardecer' }))) +
          actor('prota', cuerpo(prota, pose, { x: 256, y: 978, e: 0.90, t })) +
          escritorioFrente(760, '#EFE0CA', '#D3B898', '#E8D3B7') +
          actor('bateria_metabolica',
            g(540, 594, 2.5, objeto('bateria_metabolica', { nivel, encendida: nivel > 0.28, etiqueta: '' }, t, { hora: 'atardecer' })) +
            chipActor('GASTO', 540, 506, { fs: 28, borde: nivel > 0.28 ? PALETA.verde : PALETA.alerta, color: nivel > 0.28 ? PALETA.verde : PALETA.alerta })),
          1.22, 365, 595) +
          placa('MENOS GASTO', 360, 92, { fs: 46, borde: PALETA.alerta, color: PALETA.alerta });
      },
    },
    // Plano 08 — Camina: parque pleno sol con paralaje real y caminata vigorosa, 20–30 MIN
    {
      en: 'Camina',
      svg: (t) => {
        const panza = 0.52;
        const prota = conPanza(panza, 0);
        const pose = {
          ...caminar(t * 2.7, { guinada: 82 }),
          cabeza: { gira: -6, cabecea: -3, ojo: parpadea(t, 1.1), ceja: -0.2, boca: 'sonrisa' },
        };
        return escParque(t, t * 1.45) +
          actor('prota', cuerpo(prota, pose, { x: 318 + Math.sin(t * 1.2) * 18, y: 958, e: 0.90, t })) +
          chispa(175, 515, 0.72, t * 22) +
          placa('20–30 MIN', 360, 92, { fs: 48, borde: PALETA.verde, color: PALETA.blanco });
      },
    },
    // Plano 09 — escaleras: diagonal contrapicado escalera_elevador, poseSubirEscalera, ESCALERAS
    {
      en: 'escaleras',
      svg: (t) => {
        const abierto = 1 - sv(t, 0.08, 0.85);
        const sube = Math.min(1, t * 0.72);
        const prota = conPanza(0.50, -2);
        const pose = {
          ...poseSubirEscalera(t * 2.6, { guinada: 78 }),
          cabeza: { gira: -6, cabecea: -6, ojo: parpadea(t, 1.0), ceja: -0.25, boca: 'sonrisa' },
        };
        const fondoPared = rect(-40, -40, 800, 1360, '#D5CEC2') +
          rect(-40, 960, 800, 360, '#F2ECE2') +
          rect(-40, 180, 800, 18, '#C9C1B3');
        const xProta = 152 + sube * 120;
        const yProta = 944 - sube * 144;
        return cam(
          fondoPared +
          `<g data-vc-superficie="escalones">` +
          rect(-40, 956, 800, 360, '#F2ECE2') +
          actor('escalera_elevador', g(360, 965, 3.05, objeto('escalera_elevador', { abierto, piso: 2, colorPared: '#D7D0C4', colorEscalon: '#DDD4C6' }, t, { hora: 'dia' }))) +
          `</g>` +
          actor('prota', cuerpo(prota, pose, { x: xProta, y: yProta, e: 0.86, t })) +
          chispa(xProta - 18, yProta - 24, 0.85, t * 34),
          1.06, 360, 565) +
          placa('ESCALERAS', 360, 92, { fs: 48, borde: PALETA.verde, color: PALETA.blanco });
      },
    },
  ],

  // BEAT 03 (6 planos · oficina día luminoso · café dulce/botana -> agua/café negro)
  beat_03: [
    // Plano 10 — inicio: plano medio 3/4 sentado, estira mano hacia vaso_cafe_dulce y bolsa_botana, sin placa
    {
      en: 'inicio',
      svg: (t) => {
        const alcanza = sv(t, 0.25, 1.45);
        const prota = conPanza(0.55, 8);
        const pose = {
          ...sentar({ guinada: 38, brazos: 'mesa' }),
          brazos: [
            { flex: 32, abd: 14, dobla: 64, mano: { cierre: 0.4 } },
            mezclar({ flex: 32, abd: 14, dobla: 64, mano: { cierre: 0.3 } }, { flex: 56, abd: 22, dobla: 34, mano: { abre: 0.8 } }, alcanza),
          ],
          cabeza: { gira: mz(0, 14, alcanza), cabecea: 6, ojo: parpadea(t, 1.0), ceja: 0.15, boca: 'calma' },
        };
        return escOficina('dia', { horaReloj: 15, minReloj: 5 }) +
          actor('silla_oficina', g(188, 956, 2.95, objeto('silla_oficina', { reclinada: 0.16, lado: 1, color: '#7B8FA6' }, t, { hora: 'dia' }))) +
          actor('prota', cuerpo(prota, pose, { x: 225, y: 978, e: 0.88, t })) +
          escritorioFrente(746) +
          actor('vaso_cafe_dulce', g(446, 752, 8.9, objeto('vaso_cafe_dulce', { variante: 'cafe', popote: '#E05252' }, t, { hora: 'dia' }))) +
          actor('bolsa_botana', g(578, 750, 3.8, objeto('bolsa_botana', { migas: true }, t, { hora: 'dia' })));
      },
    },
    // Plano 11 — refresco: macro mano y escritorio con vaso_cafe_dulce + bolsa_botana, sin placa
    {
      en: 'refresco',
      svg: (t, v) => {
        const tBot = Math.max(0.4, v.s('botana'));
        const tomaVaso = golpe(t, 0.1, 0.4);
        const miga = sv(t, tBot - 0.15, tBot + 0.35);
        const prota = conPanza(0.55, 6);
        const pose = {
          guinada: 34,
          brazos: [
            { flex: 52, abd: 22, dobla: 48, mano: { cierre: 0.65 }, objeto: { svg: g(0, 0, 5.4, objeto('vaso_cafe_dulce', { variante: 'cafe', popote: '#E05252', centrada: true }, t, { hora: 'dia' })), agarre: 'pinza', plano: 'camara' } },
            { flex: 44, abd: 18, dobla: 58, mano: { cierre: 0.5 } },
          ],
          cabeza: { cabecea: 10, ojo: parpadea(t, 1.0), boca: 'calma' },
        };
        return borroso(escOficina('dia', { horaReloj: 15, minReloj: 20 }), 6) +
          cam(
            actor('prota', cuerpo(prota, pose, { x: 245, y: 958, e: 0.88, t })) +
            escritorioFrente(738) +
            actor('vaso_cafe_dulce', g(448, 746 - 18 * tomaVaso, 8.0, objeto('vaso_cafe_dulce', { variante: 'refresco', popote: '#E05252' }, t, { hora: 'dia' }))) +
            actor('bolsa_botana', g(568, 744, 5.4, objeto('bolsa_botana', { migas: true }, t, { hora: 'dia' }))) +
            (miga > 0.1 ? chispa(518, 650, 0.85, t * 40) : ''),
            1.08, 390, 585);
      },
    },
    // Plano 12 — suma: cenital 3/4 acelerado apilando vasos vacíos y botanas, +KCAL
    {
      en: 'suma',
      svg: (t) => {
        const g1 = golpe(t, 0.05, 0.28);
        const g2 = golpe(t, 0.42, 0.28);
        const g3 = golpe(t, 0.82, 0.28);
        const g4 = golpe(t, 1.18, 0.28);
        const kcal = t > 1.15 ? '+500 KCAL' : t > 0.55 ? '+250 KCAL' : '+100 KCAL';
        const escritorioCenital = rect(-40, -40, 800, 440, '#C2D6CF') +
          rect(-40, 386, 800, 14, '#B0C6BE') +
          `<polygon points="-40,400 760,400 780,1040 -60,1040" fill="#E8D3B6" stroke="${PALETA.tinta}" stroke-width="3"/>` +
          `<path d="M -20 510 L 740 510 M -30 660 L 750 660 M -42 820 L 762 820 M -54 960 L 774 960" stroke="#CBB08C" stroke-width="2.5" opacity="0.45"/>` +
          `<polygon points="105,540 625,540 658,915 72,915" fill="#B4C2D2" stroke="${PALETA.tinta}" stroke-width="3.5" opacity="0.94"/>` +
          `<polygon points="118,554 612,554 642,901 88,901" fill="none" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="8 7" opacity="0.8"/>` +
          rect(-60, 1040, 840, 34, '#D6BA96', `stroke="${PALETA.tinta}" stroke-width="3"`) +
          rect(-60, 1074, 840, 240, '#CBAE8A') +
          rect(24, 1074, 42, 240, '#B99C78') +
          rect(654, 1074, 42, 240, '#B99C78');
        const sombraMesa = (sx, sy, rx, ry, k = 1) => k > 0.05
          ? `<ellipse cx="${sx}" cy="${sy}" rx="${(rx * k).toFixed(1)}" ry="${(ry * k).toFixed(1)}" fill="rgba(30,39,56,0.22)"/>`
          : '';
        return escritorioCenital +
          sombraMesa(185, 686, 44, 12, g1) +
          (t > 0.35 ? sombraMesa(355, 631, 46, 13, g2) : '') +
          (t > 0.78 ? sombraMesa(525, 696, 44, 12, g3) : '') +
          (t > 1.14 ? sombraMesa(310, 851, 44, 12, g4) : '') +
          sombraMesa(470, 862, 58, 14, Math.max(0.2, g2)) +
          actor('vaso_cafe_dulce',
            g(185, 680, 4.9 * g1, objeto('vaso_cafe_dulce', { variante: 'cafe', popote: '#E05252' }, t, { hora: 'dia' })) +
            (t > 0.35 ? g(355, 625, 5.2 * g2, objeto('vaso_cafe_dulce', { variante: 'refresco', popote: '#E05252' }, t, { hora: 'dia' })) : '') +
            (t > 0.78 ? g(525, 690, 4.8 * g3, objeto('vaso_cafe_dulce', { variante: 'cafe', popote: '#E05252' }, t, { hora: 'dia' })) : '') +
            (t > 1.14 ? g(310, 845, 4.7 * g4, objeto('vaso_cafe_dulce', { variante: 'refresco', popote: '#E05252' }, t, { hora: 'dia' })) : '')) +
          actor('bolsa_botana',
            g(470, 855, 4.5 * Math.max(0.2, g2), objeto('bolsa_botana', { migas: true }, t, { hora: 'dia' }))) +
          placa(kcal, 360, 92, { fs: 48, borde: PALETA.alerta, color: PALETA.alerta, escala: 0.90 + 0.10 * golpe(t, t > 1.15 ? 1.15 : t > 0.55 ? 0.55 : 0.05, 0.25) });
      },
    },
    // Plano 13 — convierte: zoom lateral panza inflándose 0.55 -> 0.85 con esferas ámbar, sin placa
    {
      en: 'convierte',
      svg: (t, v) => {
        const tGrasa = Math.max(0.4, v.s('grasa'));
        const infla = sv(t, 0.05, tGrasa + 0.35);
        const panza = mz(0.55, 0.85, infla);
        const prota = conPanza(panza, 6 * infla);
        const pose = {
          guinada: 78,
          incl: 4 * infla,
          brazos: [caido(-1), { flex: 30, abd: 14, dobla: 66, mano: { cierre: 0.6 } }],
          cabeza: { cabecea: mz(6, 18, infla), ojo: 1.24 * parpadea(t, 0.9), ceja: 0.72, boca: ['calma', 'abierta', infla] },
        };
        // Esferas ámbar viajando desde el vaso hacia la panza
        let esferas = '';
        for (let i = 0; i < 4; i++) {
          const f = (t * 1.65 + i * 0.25) % 1;
          const ex = mz(540, 345, f);
          const ey = mz(595, 706, f) - Math.sin(f * Math.PI) * 58;
          esferas += `<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${(11 + (1 - f) * 5).toFixed(1)}" fill="${PALETA.alerta}" stroke="${PALETA.tinta}" stroke-width="2" opacity="${(Math.sin(f * Math.PI) * 0.92).toFixed(2)}"/>`;
        }
        return cam(
          escOficina('dia', { horaReloj: 16, minReloj: 10 }) +
          actor('vaso_cafe_dulce', g(558, 760, 4.4, objeto('vaso_cafe_dulce', { variante: 'cafe', popote: '#E05252' }, t, { hora: 'dia' }))) +
          escritorioFrente(758) +
          actor('prota', cuerpo(prota, pose, { x: 292, y: 956, e: 0.92, t })) +
          botonCamisaTenso(panza, { x: 348, y: 696, escala: 1.15, colorBoton: PALETA.blanco, colorPiel: PALETA.piel }) +
          esferas +
          (infla > 0.3 ? brillo(340, 704, 88 * infla, 0.20 * infla) : ''),
          1.46, 360, 655);
      },
    },
    // Plano 14 — Cámbialo: manotazo barre dulce/botana fuera y entra vaso_agua_hielo, AGUA
    {
      en: 'Cámbialo',
      svg: (t, v) => {
        const barre = sv(t, 0.05, 0.48);
        const tAgua = Math.max(0.28, v.s('agua'));
        const entra = golpe(t, tAgua - 0.14, 0.32);
        const prota = conPanza(0.82, 0);
        const pose = {
          guinada: 16,
          brazos: [
            mezclar(caido(-1), { flex: 56, abd: 48, dobla: 28, mano: { abre: 0.95 } }, sv(t, 0.02, 0.35)),
            caido(1),
          ],
          cabeza: { ojo: parpadea(t, 0.9), ceja: -0.22, boca: ['seria', 'sonrisa', entra] },
        };
        return cam(
          escOficina('dia', { horaReloj: 16, minReloj: 30 }) +
          actor('prota', cuerpo(prota, pose, { x: 318, y: 958, e: 0.88, t })) +
          escritorioFrente(756) +
          actor('vaso_cafe_dulce', g(210 - barre * 420, 756 - barre * 25, 4.0, objeto('vaso_cafe_dulce', { variante: 'cafe', popote: '#E05252' }, t, { hora: 'dia' }), -barre * 42)) +
          actor('bolsa_botana', g(100 - barre * 420, 756, 3.6, objeto('bolsa_botana', { migas: true }, t, { hora: 'dia' }), -barre * 35)) +
          actor('vaso_agua_hielo', g(560 - entra * 62, 766, 12.8, objeto('vaso_agua_hielo', { nivel: 0.92 }, t, { hora: 'dia' }))) +
          (entra > 0.55 ? chispa(495, 535, 0.95, t * 32) : ''),
          1.06, 360, 600) +
          placa('AGUA', 360, 92, { fs: 50, borde: PALETA.azul, color: PALETA.blanco });
      },
    },
    // Plano 15 — café#2: sostiene taza_cafe_negro humeante junto a vaso_agua_hielo, SIN AZÚCAR
    {
      en: 'café#2',
      svg: (t) => {
        const prota = conPanza(0.78, 0);
        const pose = {
          guinada: 24,
          brazos: [
            caido(-1),
            { flex: 44, abd: 22, dobla: 58, mano: { abre: 0.78 } },
          ],
          cabeza: { ojo: parpadea(t, 0.8), ceja: -0.15, boca: 'sonrisa' },
        };
        return cam(
          escOficina('dia', { horaReloj: 16, minReloj: 35 }) +
          actor('prota', cuerpo(prota, pose, { x: 240, y: 958, e: 0.88, t })) +
          escritorioFrente(756) +
          actor('vaso_agua_hielo', g(385, 756, 7.6, objeto('vaso_agua_hielo', { nivel: 0.92 }, t, { hora: 'dia' }))) +
          actor('taza_cafe_negro', g(518, 762, 10.6, objeto('taza_cafe_negro', { vapor: true }, t, { hora: 'dia' }))),
          1.22, 378, 610) +
          placa('SIN AZÚCAR', 360, 92, { fs: 48, borde: PALETA.verde, color: PALETA.blanco });
      },
    },
  ],

  // BEAT 04 (5 planos · cocina día -> sala día · plato_vacio -> abdominales -> barra_musculo -> primerPlano)
  beat_04: [
    // Plano 16 — inicio: cocina brillante, hambre ante plato_vacio, sin placa
    {
      en: 'inicio',
      svg: (t) => {
        const prota = conPanza(0.85, 16);
        const pose = {
          ...sentar({ guinada: 34, brazos: 'mesa' }),
          cabeza: { cabecea: 14, ojo: 0.82 * parpadea(t, 1.0), ceja: 0.95, boca: 'seria', sudor: 0.7 },
        };
        return cam(
          escCocina('dia') +
          actor('prota', cuerpo(prota, pose, { x: 220, y: 968, e: 0.88, t })) +
          ondasHambre(262, 706, t) +
          escritorioFrente(752, '#F3E7D4', '#DFCFB8', '#EEE2CE') +
          actor('plato_vacio', g(486, 762, 9.2, objeto('plato_vacio', { diametro: 26 }, t, { hora: 'dia' }))),
          1.12, 360, 620);
      },
    },
    // Plano 17 — hacer: sala soleada, cámara baja ras de suelo, poseAbdominal rápido, 100 ABS
    {
      en: 'hacer',
      svg: (t) => {
        const fase = 0.5 - 0.5 * Math.cos(t * 7.2);
        const prota = conPanza(0.85, 0);
        const pose = {
          ...poseAbdominal(fase, { agotado: false, guinada: 82 }),
          cabeza: { cabecea: mz(-6, 20, fase), ojo: parpadea(t, 0.9), ceja: -0.45, boca: 'dientes', sudor: 1 },
        };
        return escSala('dia') +
          pisoSala(802) +
          actor('colchoneta_ejercicio', g(362, 816, 2.95, objeto('colchoneta_ejercicio', { enrollada: 0, largo: 185 }, t, { hora: 'dia' }))) +
          g(0, temblor(t, 1.8) * fase, 1, actor('prota', cuerpo(prota, pose, { x: 460, y: 806, e: 0.80, t, sombra: false }))) +
          gotasSudor(175, 575, t, 3) +
          placa('100 ABS', 360, 92, { fs: 50, borde: PALETA.alerta, color: PALETA.alerta });
      },
    },
    // Plano 18 — atacas: desplomado boca arriba exhausto (agotado: true), AL REVÉS
    {
      en: 'atacas',
      svg: (t) => {
        const tach = sv(t, 0.12, 0.48);
        const prota = conPanza(0.85, 0);
        const pose = {
          ...poseAbdominal(0, { agotado: true, guinada: 78 }),
          cabeza: { cabecea: 0, parpado: 0.65, ojo: 0.65, ceja: 1, boca: 'abierta', sudor: 1 },
        };
        return cam(
          escSala('dia') +
          pisoSala(796) +
          actor('colchoneta_ejercicio', g(365, 816, 2.95, objeto('colchoneta_ejercicio', { enrollada: 0, largo: 185 }, t, { hora: 'dia' }))) +
          actor('prota', cuerpo(prota, pose, { x: 462, y: 804, e: 0.78, t, sombra: false })) +
          (tach > 0.05 ? tacha(360, 560, 74, tach, PALETA.rojo) : ''),
          1.06, 360, 625) +
          placa('AL REVÉS', 360, 92, { fs: 50, fondo: '#7A2020', borde: PALETA.rojo, color: PALETA.blanco, rot: -2 });
      },
    },
    // Plano 19 — pierdes: sentado en colchoneta incrédulo, barra_musculo cae mientras panza 0.85, sin placa
    {
      en: 'pierdes',
      svg: (t, v) => {
        const tGrasa = Math.max(0.35, v.s('grasa'));
        const cae = sv(t, 0.1, tGrasa + 0.5);
        const nivelMusc = mz(0.84, 0.22, cae);
        const prota = conPanza(0.85, 16);
        const pose = {
          ...sentar({ guinada: 28, brazos: 'libre' }),
          brazos: [
            { flex: 38, abd: 22, dobla: 74, mano: { cierre: 0.4 } },
            { flex: 28, abd: 18, dobla: 66, mano: { cierre: 0.5, senala: 1 } },
          ],
          cabeza: { cabecea: 14, ojo: 0.9 * parpadea(t, 1.0), ceja: 0.92, boca: 'seria', sudor: 0.6 },
        };
        return escSala('dia') +
          pisoSala(820) +
          actor('colchoneta_ejercicio', g(400, 845, 2.75, objeto('colchoneta_ejercicio', { enrollada: 0, largo: 185 }, t, { hora: 'dia' }))) +
          actor('prota', cuerpo(prota, pose, { x: 392, y: 838, e: 0.86, t, sombra: false })) +
          brillo(418, 650, 84, 0.20) +
          actor('barra_musculo', barraMusculoCompacta(nivelMusc, 148, 285));
      },
    },
    // Plano 20 — Falta: primerPlano tenso levantando 2 dedos, ? sutiles en "siempre", FALTAN 2
    {
      en: 'Falta',
      svg: (t, v) => {
        const tSiemp = Math.max(0.8, v.s('siempre'));
        const q = sv(t, tSiemp - 0.15, tSiemp + 0.35);
        const prota = conPanza(0.85, 2);
        const subeMano = sv(t, 0.08, 0.45);
        return borroso(escSala('dia'), 14) +
          (q > 0.02 ? siluetaInterrogacion(138, 390, 0.42 * q, 0.92 + 0.08 * Math.sin(t * 5)) + siluetaInterrogacion(586, 405, 0.42 * q, 0.92 + 0.08 * Math.cos(t * 5)) : '') +
          primerPlano(prota, {
            cabecea: -2,
            ojo: parpadea(t, 0.8),
            ceja: -0.35,
            boca: bocaVoz(ANCLAS, 'beat_04', t, { base: 'seria' }),
          }, { x: 350, y: 582, e: 2.08, giro: 2, nombre: 'prota' }) +
          g(0, 62 * (1 - subeMano), 1, dedo(prota, 584, 718, { e: 1.85, l: 1 })) +
          placa('FALTAN 2', 360, 92, { fs: 52, borde: PALETA.alerta, color: PALETA.alerta, escala: 0.92 + 0.08 * golpe(t, 0.12, 0.35) });
      },
    },
  ],

  // BEAT 05 (6 planos · cocina día -> oficina día -> barra_cocina día radiante)
  beat_05: [
    // Plano 21 — inicio: macro/medio mano sostiene ticket_caro $$$$ sobre barra_cocina, sin placa
    {
      en: 'inicio',
      svg: (t) => {
        const prota = conPanza(0.85, 4);
        const drop = Math.min(1, t * 2.2);
        const yMon = 610 + drop * drop * 116;
        const pose = {
          guinada: 18,
          brazos: [
            caido(-1),
            {
              flex: 48, abd: 20, dobla: 66, mano: { cierre: 0.7 },
              objeto: { svg: actor('ticket_caro', g(0, 10, 7.6, objeto('ticket_caro', { total: '$$$$', arrugado: 0.1 }, t, { hora: 'dia' }))), agarre: 'pinza', plano: 'camara' },
            },
          ],
          cabeza: { gira: 10, ojo: parpadea(t, 0.9), ceja: -0.35, boca: 'seria' },
        };
        return escCocina('dia') +
          actor('prota', cuerpo(prota, pose, { x: 255, y: 958, e: 0.90, t })) +
          actor('barra_cocina', g(360, 980, 2.95, objeto('barra_cocina', { conEstufa: false, colorTablero: '#E7CEA8', colorAzulejo: '#BAD0CC' }, t, { hora: 'dia' }))) +
          `<circle cx="565" cy="${yMon.toFixed(1)}" r="15" fill="${PALETA.alerta}" stroke="${PALETA.tinta}" stroke-width="3"/>`;
      },
    },
    // Plano 22 — proteína: tacha y arroja ticket_caro volando fuera de cuadro, BARATO
    {
      en: 'proteína',
      svg: (t) => {
        const vuela = sv(t, 0.62, 1.38);
        const tach = sv(t, 0.05, 0.28);
        const prota = conPanza(0.82, 0);
        const pose = {
          guinada: 20,
          brazos: [
            caido(-1),
            mezclar({ flex: 44, abd: 22, dobla: 64, mano: { cierre: 0.6 } }, { flex: 64, abd: 44, dobla: 20, mano: { abre: 0.9 } }, vuela),
          ],
          cabeza: { ojo: parpadea(t, 0.8), ceja: -0.2, boca: ['seria', 'sonrisa', vuela] },
        };
        return escCocina('dia') +
          actor('prota', cuerpo(prota, pose, { x: 270, y: 958, e: 0.88, t })) +
          actor('barra_cocina', g(360, 980, 2.95, objeto('barra_cocina', { conEstufa: false, colorTablero: '#E7CEA8', colorAzulejo: '#BAD0CC' }, t, { hora: 'dia' }))) +
          actor('ticket_caro', g(482 + vuela * 340, 668 - vuela * 250, 7.8 * (1 - 0.14 * vuela), objeto('ticket_caro', { total: '$$$$', tacha: tach > 0.12, arrugado: 0.55 }, t, { hora: 'dia' }), vuela * 46)) +
          placa('BARATO', 360, 92, { fs: 50, borde: PALETA.verde, color: PALETA.blanco, escala: 0.90 + 0.10 * golpe(t, 0.1, 0.35) });
      },
    },
    // Plano 23 — Esa: oficina soleada, trabajando con bateria_metabolica encendida, sin placa
    {
      en: 'Esa',
      svg: (t) => {
        const pulso = 0.5 + 0.5 * Math.sin(t * 6.5);
        const prota = conPanza(0.76, 2);
        const pose = {
          ...sentar({ guinada: 36, brazos: 'mesa' }),
          cabeza: { ojo: parpadea(t, 0.9), ceja: -0.15, boca: 'sonrisa' },
        };
        return escOficina('dia', { horaReloj: 11, minReloj: 20 }) +
          actor('silla_oficina', g(210, 956, 2.95, objeto('silla_oficina', { reclinada: 0.08, lado: 1, color: '#7B8FA6' }, t, { hora: 'dia' }))) +
          actor('prota', cuerpo(prota, pose, { x: 252, y: 978, e: 0.88, t })) +
          calido(268, 560, 86 + 18 * pulso, 0.20) +
          escritorioFrente(756) +
          actor('bateria_metabolica',
            g(540, 594, 2.5, objeto('bateria_metabolica', { nivel: 0.82 + 0.08 * pulso, encendida: true, etiqueta: '' }, t, { hora: 'dia' })) +
            chipActor('GASTO ON', 540, 504, { fs: 30, borde: PALETA.verde, color: PALETA.verde }));
      },
    },
    // Plano 24 — día: zoom suave torso/brazo, bateria_metabolica ON, QUEMA ON
    {
      en: 'día',
      svg: (t) => {
        const prota = conPanza(0.72, 0);
        const pose = {
          ...sentar({ guinada: 28, brazos: 'mesa' }),
          cabeza: { ojo: parpadea(t, 0.8), ceja: -0.15, boca: 'sonrisa' },
        };
        return cam(
          escOficina('dia', { horaReloj: 14, minReloj: 0 }) +
          actor('silla_oficina', g(228, 956, 2.95, objeto('silla_oficina', { reclinada: 0.08, lado: 1, color: '#7B8FA6' }, t, { hora: 'dia' }))) +
          actor('prota', cuerpo(prota, pose, { x: 272, y: 978, e: 0.92, t })) +
          chispa(196, 540, 0.78, t * 28) +
          escritorioFrente(760) +
          actor('bateria_metabolica',
            g(518, 588, 2.6, objeto('bateria_metabolica', { nivel: 0.92, encendida: true, etiqueta: '' }, t, { hora: 'dia' })) +
            chipActor('ON', 518, 500, { fs: 28, borde: PALETA.verde, color: PALETA.verde })),
          1.34, 365, 590) +
          placa('QUEMA ON', 360, 92, { fs: 50, borde: PALETA.verde, color: PALETA.verde });
      },
    },
    // Plano 25 — Huevos: barra_cocina radiante, cenital diagonal 3/4 huevos + lata_atun, sin placa
    {
      en: 'Huevos',
      svg: (t, v) => {
        const tAtun = Math.max(0.35, v.s('atún'));
        const rebH = golpe(t, 0.05, 0.32);
        const rebA = golpe(t, Math.max(0.18, tAtun - 0.1), 0.32);
        const prota = conPanza(0.68, 0);
        const pose = {
          guinada: 14,
          brazos: [
            { flex: 38, abd: 18, dobla: 58, mano: { abre: 0.7 } },
            { flex: 44, abd: 20, dobla: 52, mano: { abre: 0.7 } },
          ],
          cabeza: { cabecea: 10, ojo: parpadea(t, 0.9), ceja: -0.15, boca: 'sonrisa' },
        };
        return cam(
          escCocina('dia') +
          actor('prota', cuerpo(prota, pose, { x: 360, y: 848, e: 0.76, t, sombra: false })) +
          actor('barra_cocina', g(360, 986, 3.05, objeto('barra_cocina', { conEstufa: true, colorTablero: '#E7CEA8', colorAzulejo: '#BAD0CC' }, t, { hora: 'dia' }))) +
          actor('plato_huevos', g(236, 712 - (1 - rebH) * 90, 8.6 * Math.max(0.25, rebH), objeto('plato_huevos', { diametro: 26 }, t, { hora: 'dia' }))) +
          actor('lata_atun', g(498, 720 - (1 - rebA) * 90, 10.6 * Math.max(0.25, rebA), objeto('lata_atun', { tenedor: true }, t, { hora: 'dia' }))) +
          (t > tAtun ? chispa(532, 600, 0.85, t * 34) : ''),
          1.16, 360, 625);
      },
    },
    // Plano 26 — pollo: barra_cocina radiante, plato_pollo_legumbres, panza 0.85 -> 0.50, sin placa
    {
      en: 'pollo',
      svg: (t) => {
        const k = sv(t, 0.05, 1.35);
        const panza = mz(0.85, 0.50, k);
        const prota = conPanza(panza, 0);
        const rebP = golpe(t, 0.06, 0.34);
        const pose = {
          guinada: 16,
          brazos: [
            { flex: 38, abd: 18, dobla: 64, mano: { cierre: 0.65 } },
            { flex: 40, abd: 20, dobla: 60, mano: { cierre: 0.65 } },
          ],
          cabeza: { cabecea: 2, ojo: parpadea(t, 0.8), ceja: -0.2, boca: 'sonrisa' },
        };
        return cam(
          escCocina('dia') +
          actor('prota', cuerpo(prota, pose, { x: 224, y: 952, e: 0.88, t })) +
          actor('barra_cocina', g(360, 988, 3.05, objeto('barra_cocina', { conEstufa: true, colorTablero: '#E7CEA8', colorAzulejo: '#BAD0CC' }, t, { hora: 'dia' }))) +
          g(588, 708, 4.6, objeto('plato_huevos', { diametro: 26 }, t, { hora: 'dia' })) +
          actor('plato_pollo_legumbres', g(426, 712 - (1 - rebP) * 70, 9.0 * Math.max(0.25, rebP), objeto('plato_pollo_legumbres', { diametro: 26 }, t, { hora: 'dia' }))) +
          chispa(425, 608, 0.9, t * 30),
          1.14, 360, 610);
      },
    },
  ],

  // BEAT 06 (6 planos · sala día muy soleada · tarjeta_gym/ENERO a papelera -> fuerza real en casa)
  beat_06: [
    // Plano 27 — inicio: macro/medio sostiene tarjeta_gym delante de hoja ENERO arrugada, sin placa
    {
      en: 'inicio',
      svg: (t, v) => {
        const tGym = Math.max(0.25, v.s('gimnasio'));
        const gira = sv(t, Math.max(0.05, tGym - 0.15), tGym + 0.35);
        const prota = conPanza(0.50, 2);
        const pose = {
          guinada: 18,
          brazos: [
            caido(-1),
            {
              flex: 50, abd: 22, dobla: 66, mano: { cierre: 0.72 },
              objeto: { svg: actor('tarjeta_gym', g(0, -10, 6.2, objeto('tarjeta_gym', { texto: 'GYM VIP', precio: '$$$', centrada: true }, t, { hora: 'dia' }))), agarre: 'pinza', plano: 'camara', rot: mz(-6, 4, gira) },
            },
          ],
          cabeza: { gira: 10, cabecea: 4, ojo: parpadea(t, 0.9), ceja: -0.32, boca: 'media' },
        };
        return cam(
          escSala('dia') +
          pisoSala(836) +
          g(508, 492, 0.44, calendario('1', 'ENERO', PALETA.rojo, 0.25, 'GYM'), 8) +
          actor('prota', cuerpo(prota, pose, { x: 245, y: 956, e: 0.90, t })) +
          chispa(525, 535, 0.75 * gira, t * 26),
          1.22, 368, 565);
      },
    },
    // Plano 28 — solo: rompe/dobla hoja ENERO y bota tarjeta_gym directo a papelera_interior, NO GYM
    {
      en: 'solo',
      svg: (t, v) => {
        const tEne = Math.max(0.18, v.s('enero'));
        const arroja = sv(t, Math.max(0.32, tEne + 0.08), tEne + 0.72);
        const hojaX = mz(385, 532, arroja);
        const hojaY = mz(495, 818, arroja) - Math.sin(arroja * Math.PI) * 95;
        const tarX = mz(365, 526, arroja);
        const tarY = mz(568, 828, arroja) - Math.sin(arroja * Math.PI) * 105;
        const prota = conPanza(0.48, 0);
        const pose = {
          guinada: 34,
          brazos: [
            caido(-1),
            mezclar({ flex: 52, abd: 26, dobla: 54, mano: { cierre: 0.7 } }, { flex: 64, abd: 40, dobla: 18, mano: { abre: 0.9 } }, arroja),
          ],
          cabeza: { gira: 14, cabecea: mz(2, 10, arroja), ojo: parpadea(t, 0.9), ceja: -0.25, boca: ['media', 'sonrisa', arroja] },
        };
        return escSala('dia') +
          pisoSala(828) +
          actor('prota', cuerpo(prota, pose, { x: 235, y: 956, e: 0.88, t })) +
          `<g data-vc-ambiente="calendario">${g(hojaX, hojaY, 0.34 * (1 - 0.24 * arroja), calendario('1', 'ENERO', PALETA.rojo, 0.65, 'GYM'), 12 + arroja * 54)}</g>` +
          actor('tarjeta_gym', g(tarX, tarY, 7.6 * (1 - 0.08 * arroja), objeto('tarjeta_gym', { tacha: arroja > 0.08 || t > tEne - 0.1, texto: 'GYM', precio: '$$$', centrada: true }, t, { hora: 'dia' }), -8 + arroja * 52)) +
          actor('papelera_interior', g(534, 958, 4.6, objeto('papelera_interior', { papeles: arroja > 0.6 ? 2 : 1 }, t, { hora: 'dia' }))) +
          placa('NO GYM', 360, 92, { fs: 50, fondo: '#7A2020', borde: PALETA.rojo, color: PALETA.blanco, escala: 0.92 + 0.08 * golpe(t, 0.08, 0.32) });
      },
    },
    // Plano 29 — Protege: plano general muy soleado, extiende colchoneta_ejercicio, 2 DÍAS
    {
      en: 'Protege',
      svg: (t, v) => {
        const despliega = sv(t, 0.12, 1.05);
        const tFuerza = Math.max(0.6, v.s('fuerza'));
        const listo = sv(t, tFuerza - 0.1, tFuerza + 0.4);
        const prota = conPanza(mz(0.48, 0.44, listo), 0);
        const pose = mezclar(
          { guinada: 22, incl: 18, brazos: [{ flex: 52, abd: 16, dobla: 28, mano: { cierre: 0.6 } }, { flex: 52, abd: 16, dobla: 28, mano: { cierre: 0.6 } }], cabeza: { cabecea: 14, ojo: parpadea(t, 0.9), ceja: -0.2, boca: 'sonrisa' } },
          { guinada: 14, incl: 0, brazos: [{ flex: 28, abd: 22, dobla: 74, mano: { cierre: 0.85 } }, { flex: 28, abd: 22, dobla: 74, mano: { cierre: 0.85 } }], cabeza: { cabecea: -2, ojo: parpadea(t, 0.8), ceja: -0.25, boca: 'sonrisa' } },
          sv(t, 0.9, 1.45),
        );
        return cam(
          escSala('dia') +
          pisoSala(808) +
          luzRayosAmanecer(0.12, '#F7E3AE') +
          actor('colchoneta_ejercicio', g(360, 948, 2.85, objeto('colchoneta_ejercicio', { enrollada: 1 - despliega, largo: 185 }, t, { hora: 'dia' }))) +
          actor('prota', cuerpo(prota, pose, { x: 355, y: 942, e: 0.84, t })) +
          (listo > 0.2 ? chispa(215, 515, 0.85 * listo, t * 28) + chispa(505, 515, 0.85 * listo, -t * 26) : ''),
          0.98, 360, 560) +
          placa('2 DÍAS', 360, 92, { fs: 50, borde: PALETA.verde, color: PALETA.blanco, escala: 0.92 + 0.08 * golpe(t, 0.1, 0.35) });
      },
    },
    // Plano 30 — Veinte: 3/4 sentadillas profundas reales (poseSentadilla), chispas suaves, 20 MIN
    {
      en: 'Veinte',
      svg: (t) => {
        const fase = 0.5 - 0.5 * Math.cos(t * 4.9);
        const panza = mz(0.44, 0.38, sv(t, 0, 1.5));
        const prota = conPanza(panza, 0);
        const pose = {
          ...poseSentadilla(fase, { mancuernas: false, guinada: 34 }),
          cabeza: { cabecea: mz(0, -10, fase), ojo: parpadea(t, 1.0), ceja: -0.35, boca: fase > 0.65 ? 'dientes' : 'sonrisa' },
        };
        return cam(
          escSala('dia') +
          pisoSala(810) +
          luzRayosAmanecer(0.10, '#F7E3AE') +
          actor('colchoneta_ejercicio', g(360, 954, 2.85, objeto('colchoneta_ejercicio', { enrollada: 0, largo: 185 }, t, { hora: 'dia' }))) +
          actor('prota', cuerpo(prota, pose, { x: 355, y: 944, e: 0.88, t })) +
          (fase > 0.62 ? chispa(216, 675, 0.85, t * 34) + chispa(498, 665, 0.8, -t * 32) : ''),
          1.08, 360, 565) +
          placa('20 MIN', 360, 92, { fs: 50, borde: PALETA.verde, color: PALETA.blanco });
      },
    },
    // Plano 31 — lagartijas: ras de colchoneta en perfil recto (poseLagartija), sin placa
    {
      en: 'lagartijas',
      svg: (t) => {
        const fase = 0.5 - 0.5 * Math.cos(t * 6.8);
        const prota = conPanza(0.35, 0);
        const pose = {
          ...poseLagartija(fase, { guinada: 90 }),
          cabeza: { cabecea: mz(-16, -24, fase), ojo: parpadea(t, 0.9), ceja: -0.55, boca: fase > 0.55 ? 'dientes' : 'seria', sudor: 0.65 },
        };
        return cam(
          escSala('dia') +
          pisoSala(796) +
          luzRayosAmanecer(0.10, '#F7E3AE') +
          actor('colchoneta_ejercicio', g(345, 836, 3.0, objeto('colchoneta_ejercicio', { enrollada: 0, largo: 185 }, t, { hora: 'dia' }))) +
          actor('prota', cuerpo(prota, pose, { x: 290, y: 816, e: 0.64, t, sombra: false })) +
          gotasSudor(580, 625, t, 2),
          1.04, 360, 650);
      },
    },
    // Plano 32 — mancuernas: contrapicado heroico, curl con mancuernaMano, panza 0.50 -> 0.30, sin placa
    {
      en: 'mancuernas',
      svg: (t) => {
        const k = sv(t, 0.05, 1.35);
        const panza = mz(0.36, 0.30, k);
        const prota = conPanza(panza, 0);
        const curlI = 0.5 - 0.5 * Math.cos(t * 5.6);
        const curlD = 0.5 - 0.5 * Math.cos(t * 5.6 + Math.PI);
        const pose = {
          guinada: 14,
          incl: -2,
          brazos: [
            { flex: mz(12, 26, curlI), abd: 22, dobla: mz(22, 108, curlI), mano: { cierre: 0.95 }, objeto: { svg: mancuernaMano(1.42, mz(8, -12, curlI)), agarre: 'puno', plano: 'camara' } },
            { flex: mz(12, 26, curlD), abd: 22, dobla: mz(22, 108, curlD), mano: { cierre: 0.95 }, objeto: { svg: mancuernaMano(1.42, mz(-8, 12, curlD)), agarre: 'puno', plano: 'camara' } },
          ],
          cabeza: { cabecea: -4, ojo: parpadea(t, 0.8), ceja: -0.22, boca: 'sonrisa' },
        };
        return cam(
          escSala('dia') +
          pisoSala(812) +
          luzRayosAmanecer(0.12, '#F7E3AE') +
          actor('colchoneta_ejercicio', g(360, 956, 2.85, objeto('colchoneta_ejercicio', { enrollada: 0, largo: 185 }, t, { hora: 'dia' }))) +
          actor('prota', cuerpo(prota, pose, { x: 325, y: 944, e: 0.90, t })) +
          actor('mancuerna', g(522, 924, 6.4, objeto('mancuerna', { color: '#6D7D94' }, t, { hora: 'dia' }))) +
          chispa(175, 485, 0.9, t * 30) +
          chispa(490, 495, 0.9, -t * 28),
          1.14, 360, 520);
      },
    },
  ],

  // BEAT 07 (4 planos · ÚNICO bloque nocturno oscuro #18243F-#25365B · cama_lateral + 3:15 AM + senales_grasa)
  beat_07: [
    // Plano 33 — inicio: corte dramático a noche azul profunda, cama_lateral + celular_noche cian, sin placa
    {
      en: 'inicio',
      svg: (t) => {
        const prota = conPanza(0.30, 0);
        const celSvg = actor('celular_noche', g(0, -8, 0.34, celular(pantallaCelular315(t, { notificaciones: false, ambiente: true }), '#2B416C')));
        const pose = {
          ...poseAcostado({ dormido: false, celular: true, inquieto: 0.12, t, objetoCelular: celSvg }),
          cabeza: { gira: 6, cabecea: 20, ojo: 1.18 * parpadea(t, 1.3), ceja: 0.45, boca: 'seria', luz: 0.85 },
        };
        return escDormitorioLat('noche') +
          pisoDorm(936, PALETA.nocheBase, '#7B95CA', '#B5C8EA') +
          actor('mesita_noche', g(104, 955, 2.75, objeto('mesita_noche', { luz: 0, conLampara: true, color: '#C8A37D', colorPantalla: '#E0E8F4' }, t, { hora: 'noche' }))) +
          actor('cama_lateral', g(472, 955, 2.75, objeto('cama_lateral', { capa: 'fondo', colorManta: '#7DA4D6', colorMadera: '#BB9C7E', colorSabana: '#DCE6F4' }, t, { hora: 'noche' }))) +
          actor('prota', cuerpo(prota, pose, { x: 496, y: 818, e: 0.62, t, sombra: false })) +
          brillo(318, 636, 155, 0.24) +
          g(472, 955, 2.75, objeto('cama_lateral', { capa: 'manta', colorManta: '#7DA4D6', bulto: 0.38 }, t, { hora: 'noche' }));
      },
    },
    // Plano 34 — trampa: macro pantalla 3:15 AM legible >= 28 px + rostro cansado en brillo cian, placa 3:15 AM
    {
      en: 'trampa',
      svg: (t) => {
        const pulso = 0.5 + 0.5 * Math.sin(t * 7.5);
        const prota = conPanza(0.30, 0);
        return borroso(escDormitorioLat('noche'), 6) +
          brillo(545, 535, 235 + 18 * pulso, 0.26) +
          brillo(186, 535, 165, 0.16) +
          primerPlano(prota, {
            cabecea: 6,
            mx: 0.65,
            my: 0.25,
            parpado: 0.45,
            ojo: 0.92 * parpadea(t, 1.1),
            ceja: 0.72,
            boca: 'seria',
            sudor: 0.35,
          }, { x: 175, y: 550, e: 1.94, giro: 26, nombre: 'prota' }) +
          actor('celular_noche', g(562, 540, 0.78, celular(pantallaCelular315(t, { notificaciones: true }), '#2B416C'), -7)) +
          placa('3:15 AM', 360, 92, { fs: 50, fondo: '#2B4270', borde: PALETA.cianFrio, color: PALETA.cianFrio, escala: 0.92 + 0.08 * golpe(t, 0.06, 0.32) });
      },
    },
    // Plano 35 — Dormir: plano cercano almohada, inquieto 0.85, ondas coral-ámbar estrés, SUEÑO CORTO
    {
      en: 'Dormir',
      svg: (t) => {
        const prota = conPanza(0.30, 0);
        const sac = temblor(t, 1.4);
        const pose = {
          ...poseAcostado({ dormido: false, celular: false, inquieto: 0.85, t }),
          cabeza: { gira: Math.sin(t * 6.5) * 14, cabecea: 12, parpado: 0.32, ojo: 1.05 * parpadea(t, 0.9), ceja: 0.95, boca: 'seria', sudor: 0.75 },
        };
        return cam(
          escDormitorioLat('noche') +
          pisoDorm(936, PALETA.nocheBase, '#7B95CA', '#B5C8EA') +
          actor('mesita_noche', g(104, 955, 2.75, objeto('mesita_noche', { luz: 0, conLampara: true, color: '#C8A37D', colorPantalla: '#E0E8F4' }, t, { hora: 'noche' }))) +
          actor('celular_noche', g(142, 742, 0.27, celular(pantallaCelular315(t, { notificaciones: false, ambiente: true }), '#2B416C'), -12)) +
          actor('cama_lateral', g(472, 955, 2.75, objeto('cama_lateral', { capa: 'fondo', colorManta: '#7DA4D6', colorMadera: '#BB9C7E', colorSabana: '#DCE6F4' }, t, { hora: 'noche' }))) +
          g(0, sac, 1, actor('prota', cuerpo(prota, pose, { x: 496, y: 818, e: 0.62, t, sombra: false }))) +
          ondasEstres(288, 690, t, 0.95) +
          g(472, 955, 2.75, objeto('cama_lateral', { capa: 'manta', colorManta: '#7DA4D6', bulto: 0.42 }, t, { hora: 'noche' })),
          1.34, 330, 680) +
          placa('SUEÑO CORTO', 360, 92, { fs: 46, fondo: '#4A212C', borde: '#FF7A59', color: PALETA.blanco });
      },
    },
    // Plano 36 — guardar: zoom lateral a abdomen bajo sábana, senales_grasa ámbar hacia panza, sin placa
    {
      en: 'guardar',
      svg: (t, v) => {
        const tPanza = Math.max(0.45, v.s('panza'));
        const marca = sv(t, Math.max(0.1, tPanza - 0.35), tPanza + 0.35);
        const pulso = 0.5 + 0.5 * Math.sin(t * 7.2);
        const prota = conPanza(0.30, 0);
        const pose = {
          ...poseAcostado({ dormido: false, celular: false, inquieto: 0.45, t }),
          cabeza: { gira: 4, cabecea: 18, ojo: 0.95 * parpadea(t, 1.0), ceja: 0.9, boca: 'seria', sudor: 0.5 },
        };
        return cam(
          escDormitorioLat('noche') +
          pisoDorm(936, PALETA.nocheBase, '#7B95CA', '#B5C8EA') +
          actor('cama_lateral', g(472, 955, 2.75, objeto('cama_lateral', { capa: 'fondo', colorManta: '#7DA4D6', colorMadera: '#BB9C7E', colorSabana: '#DCE6F4' }, t, { hora: 'noche' }))) +
          actor('prota', cuerpo(prota, pose, { x: 496, y: 818, e: 0.62, t, sombra: false })) +
          g(472, 955, 2.75, objeto('cama_lateral', { capa: 'manta', colorManta: '#7DA4D6', bulto: 0.45 + 0.12 * marca }, t, { hora: 'noche' })) +
          ondasEstres(288, 690, t, 0.72) +
          actor('senales_grasa',
            senalesGrasa(298, 668, 430, 766, t, { modo: 'alerta', op: 0.92 }) +
            chipActor('SEÑAL GRASA', 345, 592, { fs: 24, borde: PALETA.alerta, color: PALETA.alerta })) +
          `<circle cx="430" cy="772" r="${(84 + 22 * pulso).toFixed(1)}" fill="#FFB020" opacity="${(0.18 + 0.14 * marca).toFixed(2)}"/>` +
          `<circle cx="430" cy="772" r="${(48 + 12 * pulso).toFixed(1)}" fill="#FF7A59" opacity="${(0.22 + 0.14 * marca).toFixed(2)}"/>`,
          1.44, 385, 725);
      },
    },
  ],

  // BEAT 08 (4 planos · penumbra cálida lámpara -> amanecer dorado radiante -> poseEstirar panza 0.12)
  beat_08: [
    // Plano 37 — inicio: deja celular_noche boca abajo sobre mesita_noche y apaga lámpara, sin placa
    {
      en: 'inicio',
      svg: (t, v) => {
        const tCel = Math.max(0.25, v.s('celular'));
        const deja = sv(t, Math.max(0.08, tCel - 0.15), tCel + 0.85);
        const apaga = sv(t, 2.1, 2.55);
        const luz = 1 - apaga;
        const vibra = deja < 0.75 ? temblor(t, 3.0) * (1 - deja) : 0;
        const celX = mz(148, 108, deja);
        const celY = mz(724, 796, deja) - Math.sin(deja * Math.PI) * 32;
        const celRot = mz(-14, -90, deja);
        const celEsc = mz(0.36, 0.34, deja);
        const prota = conPanza(0.28, 0);
        const pose = {
          ...poseAcostado({ dormido: false, celular: false, inquieto: 0.15 * (1 - deja), t }),
          brazos: [
            mezclar({ meta: [-165, -185, 65], polo: [-0.85, 0.65, -0.2], mano: { cierre: 0.45 } }, { flex: 14, abd: 14, dobla: 42, mano: { cierre: 0.25 } }, sv(t, tCel + 0.6, tCel + 1.2)),
            { flex: 10, abd: 12, dobla: 32, mano: { cierre: 0.2 } },
          ],
          cabeza: { gira: mz(-18, 0, deja), cabecea: mz(10, 4, deja), ojo: mz(0.95, 0.35, apaga), ceja: mz(0.3, 0, deja), boca: ['calma', 'sonrisa', deja] },
        };
        return escDormitorioLat('noche') +
          pisoDorm(936, '#93AAD8', '#728CBE', '#ACC0E5') +
          (luz > 0.04 ? calido(104, 716, 265, 0.30 * luz) : '') +
          actor('mesita_noche', g(104, 955, 2.75, objeto('mesita_noche', { luz, conLampara: true, color: '#C8A37D', colorPantalla: '#F4E4B8' }, t, { hora: luz > 0.3 ? 'atardecer' : 'noche' }))) +
          actor('cama_lateral', g(472, 955, 2.75, objeto('cama_lateral', { capa: 'fondo', colorManta: '#7FA2CE', colorMadera: '#B29273', colorSabana: '#E2E7F0' }, t, { hora: luz > 0.3 ? 'atardecer' : 'noche' }))) +
          actor('prota', cuerpo(prota, pose, { x: 496, y: 818, e: 0.62, t, sombra: false })) +
          g(472, 955, 2.75, objeto('cama_lateral', { capa: 'manta', colorManta: '#7FA2CE', bulto: 0.34 }, t, { hora: luz > 0.3 ? 'atardecer' : 'noche' })) +
          actor('celular_noche', g(celX + vibra, celY, celEsc, celular('', '#23335A'), celRot)) +
          (deja > 0.1 && deja < 0.78 ? ondasEstres(celX, celY, t, 0.55 * (1 - deja)) : '');
      },
    },
    // Plano 38 — Dormir: transición a amanecer dorado radiante, poseAcostado dormido, 7–8 H
    {
      en: 'Dormir',
      svg: (t) => {
        const resp = sv(t, 0.08, 0.9);
        const prota = conPanza(mz(0.26, 0.18, resp), 0);
        const pose = {
          ...poseAcostado({ dormido: true, t }),
          cabeza: { cabecea: 4, ojo: 0, ceja: 0, boca: 'sonrisa' },
        };
        return escDormitorioLat('amanecer') +
          pisoDorm(936, '#F2DEC0', '#D8BF9B', '#E8E9E0') +
          luzRayosAmanecer(0.18, PALETA.amanecerLuz) +
          actor('mesita_noche', g(104, 955, 2.75, objeto('mesita_noche', { luz: 0, conLampara: true }, t, { hora: 'amanecer' }))) +
          actor('celular_noche', g(64, 784, 0.095, celular('', '#34415A'), -90)) +
          actor('cama_lateral', g(472, 955, 2.75, objeto('cama_lateral', { capa: 'fondo', colorManta: '#89B9A6', colorMadera: '#C79B6C', colorSabana: '#EAE4DA' }, t, { hora: 'amanecer' }))) +
          actor('prota', cuerpo(prota, pose, { x: 496, y: 818, e: 0.62, t, sombra: false })) +
          g(472, 955, 2.75, objeto('cama_lateral', { capa: 'manta', colorManta: '#89B9A6', bulto: 0.22 + 0.04 * Math.sin(t * 2.2) }, t, { hora: 'amanecer' })) +
          chispa(288, 632, 0.72 * resp, t * 20) +
          chispa(388, 608, 0.58 * resp, -t * 18) +
          placa('7–8 H', 360, 92, { fs: 52, borde: PALETA.verde, color: PALETA.blanco, escala: 0.92 + 0.08 * golpe(t, 0.14, 0.4) });
      },
    },
    // Plano 39 — Entonces: detalle abdomen amanecer, senales_grasa se frenan y apagan en verde, sin placa
    {
      en: 'Entonces',
      svg: (t) => {
        const freno = sv(t, 0.12, 0.95);
        const prota = conPanza(mz(0.18, 0.12, freno), 0);
        const pose = {
          ...poseAcostado({ dormido: true, t }),
          cabeza: { cabecea: 4, ojo: 0, ceja: 0, boca: 'sonrisa' },
        };
        return cam(
          escDormitorioLat('amanecer') +
          pisoDorm(936, '#F2DEC0', '#D8BF9B', '#E8E9E0') +
          luzRayosAmanecer(0.16, PALETA.amanecerLuz) +
          actor('cama_lateral', g(472, 955, 2.75, objeto('cama_lateral', { capa: 'fondo', colorManta: '#89B9A6', colorMadera: '#C79B6C', colorSabana: '#EAE4DA' }, t, { hora: 'amanecer' }))) +
          actor('prota', cuerpo(prota, pose, { x: 496, y: 818, e: 0.62, t, sombra: false })) +
          g(472, 955, 2.75, objeto('cama_lateral', { capa: 'manta', colorManta: '#89B9A6', bulto: 0.18 }, t, { hora: 'amanecer' })) +
          actor('senales_grasa',
            senalesGrasa(298, 668, 430, 766, t, { modo: freno > 0.3 ? 'freno' : 'alerta', op: 1 - freno * 0.35 }) +
            chipActor('GRASA FRENADA', 352, 588, { fs: 23, borde: PALETA.verde, color: PALETA.verde })) +
          (freno > 0.45 ? chispa(430, 760, 0.92 * freno, t * 28) : ''),
          1.42, 388, 725);
      },
    },
    // Plano 40 — grasa: de pie en amanecer radiante con poseEstirar y panza 0.12, sin placa
    {
      en: 'grasa',
      svg: (t) => {
        const est = sv(t, 0.05, 0.72);
        const apaga = 1 - sv(t, 0.0, 0.65);
        const prota = conPanza(0.12, 0);
        const pose = {
          ...poseEstirar(est, { guinada: 8 }),
          cabeza: { cabecea: mz(0, -10, est), ojo: parpadea(t, 0.9), ceja: -0.1, boca: 'sonrisa' },
        };
        return escDormitorioLat('amanecer') +
          pisoDorm(936, '#F2DEC0', '#D8BF9B', '#E8E9E0') +
          luzRayosAmanecer(0.20, PALETA.amanecerLuz) +
          actor('cama_lateral', g(502, 955, 2.55, objeto('cama_lateral', { capa: 'todo', colorManta: '#89B9A6', colorMadera: '#C79B6C', colorSabana: '#EAE4DA' }, t, { hora: 'amanecer' }))) +
          actor('prota', cuerpo(prota, pose, { x: 252, y: 954, e: 0.84, t })) +
          (apaga > 0.02 ? actor('senales_grasa', senalesGrasa(252, 650, 252, 718, t, { modo: 'freno', op: apaga })) : '') +
          chispa(138, 395, 0.9 * est, t * 26) +
          chispa(372, 395, 0.9 * est, -t * 24);
      },
    },
  ],

  // BEAT 09 (6 planos · dormitorio amanecer/día cálido callback invertido -> lista -> primerPlano -> ropa -> oficina día amigo)
  beat_09: [
    // Plano 41 — inicio: callback invertido y luminoso de mañana frente a espejo_cuerpo a la derecha + cintaMetrica holgada
    {
      en: 'inicio',
      svg: (t) => {
        const prota = conPanza(0.12, 0);
        const pose = {
          guinada: 32,
          incl: -1,
          brazos: [
            caido(-1),
            { flex: 32, abd: 18, dobla: 58, mano: { cierre: 0.35 } },
          ],
          cabeza: { gira: 10, cabecea: 0, ojo: parpadea(t, 1.0), ceja: -0.15, boca: 'sonrisa' },
        };
        const fondoManana = fondoFijo({
          lugar: 'dormitorio',
          hora: 'dia',
          cielo: { sol: { x: 0.24, y: 0.22, r: 44 }, nubes: 0.16 },
          suelo: { tipo: 'cuarto', pared: '#E0CFB2', piso: '#F5EAD7', alfombra: '#D6ECE0', zocalo: '#E6DAC4', ventana: { x: -0.68, cortina: '#EFC16B' } },
          camara: { ...CAM_DIA, x: -0.55 },
          cosas: [
            { tipo: 'cuadro', x: 0.28, z: 4.55, alto: 205 },
            { tipo: 'maceta', x: -1.32, z: 4.35 },
          ],
        }, 0);
        return cam(
          fondoManana +
          luzRayosAmanecer(0.16, '#F7E3AE') +
          actor('espejo_cuerpo', g(528, 962, 2.86, objeto('espejo_cuerpo', { capa: 'fondo' }, t, { hora: 'dia' }))) +
          reflejoEspejo('clipEspejo_b9p1', 528, 962, 2.86, cuerpo(prota, { ...pose, guinada: -32 }, { x: 0, y: 0, e: 0.88, t, sombra: false }), 0.28) +
          actor('prota', cuerpo(prota, pose, { x: 262, y: 958, e: 0.88, t })) +
          actor('cinta_metrica',
            cintaMetrica(0.12, { holgada: true, x: 266, y: 608, ancho: 126, alerta: false }) +
            chipActor('HOLGADA', 266, 686, { fs: 38, borde: PALETA.verde, color: PALETA.verde })) +
          g(528, 962, 2.86, objeto('espejo_cuerpo', { capa: 'frente' }, t, { hora: 'dia' })) +
          chispa(156, 495, 0.88, t * 26) +
          chispa(412, 430, 0.72, -t * 24),
          1.16, 368, 560);
      },
    },
    // Plano 42 — hábitos: plano medio lateral limpio en pared menta luminosa con lista_habitos (sin espejo)
    {
      en: 'hábitos',
      svg: (t) => {
        const p = sv(t, 0.05, 0.95);
        const prota = conPanza(0.12, 0);
        const pose = {
          guinada: 22,
          brazos: [
            caido(-1),
            mezclar(caido(1), { flex: 44, abd: 22, dobla: 66, mano: { abre: 0.8, senala: 1 } }, sv(t, 0.1, 0.5)),
          ],
          cabeza: { gira: 6, cabecea: mz(0, 3, Math.sin(t * 4) * 0.5 + 0.5), ojo: parpadea(t, 0.9), ceja: -0.15, boca: 'sonrisa' },
        };
        const fondoLista = fondoFijo({
          lugar: 'dormitorio',
          hora: 'dia',
          cielo: { nubes: 0.18 },
          suelo: { tipo: 'cuarto', pared: '#BFD9CB', piso: '#F4EAD9', alfombra: '#D5E8DF', zocalo: '#CCE1D6' },
          camara: { ...CAM_DIA, x: 1.55 },
          cosas: [
            { tipo: 'lampara', x: -0.95, z: 4.4 },
            { tipo: 'cuadro', x: -0.15, z: 4.55, alto: 205 },
            { tipo: 'estante', x: -1.35, z: 4.5, semilla: 4 },
          ],
        }, 0);
        return fondoLista +
          actor('prota', cuerpo(prota, pose, { x: 215, y: 958, e: 0.94, t })) +
          actor('lista_habitos', panelListaHabitos(518, 378, p));
      },
    },
    // Plano 43 — Dinos: primerPlano cercano con bocaVoz señalando amable, ¿CUÁL?
    {
      en: 'Dinos',
      svg: (t) => {
        const prota = conPanza(0.12, 0);
        const s = sv(t, 0.05, 0.45);
        return borroso(escDormitorio('dia', [], { tipo: 'cuarto', pared: '#E0CFB2', piso: '#F5EAD7', alfombra: '#D6ECE0', zocalo: '#E6DAC4', ventana: { x: -0.68, cortina: '#EFC16B' } }), 6) +
          primerPlano(prota, {
            cabecea: mz(3, -1, s),
            ojo: parpadea(t, 0.7),
            ceja: -0.2,
            boca: bocaVoz(ANCLAS, 'beat_09', t, { base: 'sonrisa' }),
          }, { x: 348, y: 586, e: 2.08, giro: 2, nombre: 'prota' }) +
          g(0, 48 * (1 - s), 1, dedo(prota, 580, 712, { e: 1.85, l: 1 })) +
          placa('¿CUÁL?', 360, 92, { fs: 52, borde: PALETA.verde, color: PALETA.blanco, escala: 0.92 + 0.08 * golpe(t, 0.08, 0.32) });
      },
    },
    // Plano 44 — recuperas: plano más cercano cálido, ropa_favorita holgada con espejo invertido a la derecha
    {
      en: 'recuperas',
      svg: (t) => {
        const jala = 0.5 + 0.5 * Math.sin(t * 4.5);
        const prota = conPanza(0.12, 0);
        const pose = {
          guinada: 22,
          brazos: [
            { flex: 28, abd: 18 + 8 * jala, dobla: 66, mano: { cierre: 0.72 } },
            { flex: 28, abd: 18 + 8 * jala, dobla: 66, mano: { cierre: 0.72 } },
          ],
          cabeza: { gira: 8, cabecea: 4, ojo: parpadea(t, 0.9), ceja: -0.18, boca: 'sonrisa' },
        };
        const fondoRopa = fondoFijo({
          lugar: 'dormitorio',
          hora: 'dia',
          cielo: { sol: { x: 0.24, y: 0.22, r: 44 }, nubes: 0.16 },
          suelo: { tipo: 'cuarto', pared: '#DFCEB0', piso: '#F5EAD7', alfombra: '#D6ECE0', zocalo: '#E6DAC4', ventana: { x: -0.68, cortina: '#EFC16B' } },
          camara: { ...CAM_DIA, x: -0.45 },
          cosas: [
            { tipo: 'cuadro', x: 0.22, z: 4.55, alto: 205 },
          ],
        }, 0);
        return cam(
          fondoRopa +
          luzRayosAmanecer(0.15, '#F7E3AE') +
          actor('espejo_cuerpo', g(562, 962, 2.86, objeto('espejo_cuerpo', { capa: 'fondo' }, t, { hora: 'dia' }))) +
          reflejoEspejo('clipEspejo_b9p4', 562, 962, 2.86, cuerpo(prota, { ...pose, guinada: -22 }, { x: 0, y: 0, e: 0.88, t, sombra: false }), 0.26) +
          actor('prota', cuerpo(prota, pose, { x: 292, y: 958, e: 0.88, t })) +
          actor('ropa_favorita',
            indicadorRopaHolgada(292, 686, t, 0.92 + 0.08 * jala) +
            chipActor('ROPA HOLGADA', 292, 766, { fs: 32, borde: PALETA.verde, color: PALETA.blanco })) +
          g(562, 962, 2.86, objeto('espejo_cuerpo', { capa: 'frente' }, t, { hora: 'dia' })) +
          chispa(176, 560, 0.82, t * 24),
          1.34, 345, 590);
      },
    },
    // Plano 45 — mándaselo: corte cómico a oficina día, AMIGO repanchingado en silla_oficina (reclinada: 0.8), sin placa
    {
      en: 'mándaselo',
      svg: (t) => {
        const encoge = 0.5 + 0.5 * Math.sin(t * 4.2);
        const pose = {
          ...sentar({ guinada: 34, brazos: 'libre' }),
          incl: -10,
          brazos: [
            { flex: 26, abd: 30 + 10 * encoge, dobla: 74, mano: { abre: 0.85 } },
            { flex: 26, abd: 30 + 10 * encoge, dobla: 74, mano: { abre: 0.85 } },
          ],
          cabeza: { gira: -6, cabecea: -4, ojo: parpadea(t, 1.0), ceja: 0.42, boca: 'sonrisa' },
        };
        return escOficina('dia', { horaReloj: 15, minReloj: 40 }) +
          actor('silla_oficina', g(214, 956, 2.95, objeto('silla_oficina', { reclinada: 0.8, lado: 1, color: '#7B8FA6' }, t, { hora: 'dia' }))) +
          actor('amigo', cuerpo(AMIGO, pose, { x: 252, y: 980, e: 0.88, t })) +
          escritorioFrente(758) +
          actor('vaso_cafe_dulce', g(458, 758, 6.2, objeto('vaso_cafe_dulce', { variante: 'cafe', popote: '#E05252' }, t, { hora: 'dia' }))) +
          actor('bolsa_botana', g(582, 758, 5.4, objeto('bolsa_botana', { migas: true }, t, { hora: 'dia' })));
      },
    },
    // Plano 46 — café: zoom cómico AMIGO sorbiendo vaso_cafe_dulce con popote + bolsa_botana, MÁNDASELO
    {
      en: 'café',
      svg: (t) => {
        const sorbe = sv(t, 0.05, 0.55);
        const palmada = 0.5 + 0.5 * Math.sin(t * 7.0);
        const pose = {
          ...sentar({ guinada: 28, brazos: 'libre' }),
          incl: -8,
          brazos: [
            { flex: 24, abd: 16 + 4 * palmada, dobla: 74, mano: { cierre: 0.2, abre: 0.65 } },
            {
              flex: mz(52, 68, sorbe), abd: 24, dobla: mz(66, 86, sorbe), mano: { cierre: 0.72 },
              objeto: { svg: actor('vaso_cafe_dulce', g(0, -4, 7.2, objeto('vaso_cafe_dulce', { variante: 'cafe', popote: '#E05252', centrada: true }, t, { hora: 'dia' }))), agarre: 'pinza', plano: 'camara', rot: -10 * sorbe },
            },
          ],
          cabeza: { gira: -4, cabecea: mz(0, 6, sorbe), ojo: parpadea(t, 0.9), ceja: -0.18, boca: 'sonrisa' },
        };
        return cam(
          escOficina('dia', { horaReloj: 15, minReloj: 42 }) +
          actor('silla_oficina', g(214, 956, 2.95, objeto('silla_oficina', { reclinada: 0.8, lado: 1, color: '#7B8FA6' }, t, { hora: 'dia' }))) +
          actor('amigo', cuerpo(AMIGO, pose, { x: 256, y: 978, e: 0.90, t })) +
          escritorioFrente(758) +
          actor('bolsa_botana', g(574, 758, 4.9, objeto('bolsa_botana', { migas: true }, t, { hora: 'dia' }))) +
          chispa(452, 608, 0.78, t * 28),
          1.26, 368, 608) +
          placa('MÁNDASELO', 360, 92, { fs: 50, borde: PALETA.alerta, color: PALETA.alerta, rot: -1.5, escala: 0.92 + 0.08 * golpe(t, 0.08, 0.35) });
      },
    },
  ],
};

// === HELPERS DE ESCENA TANDA 2 (Beats 06–09) ===
function escDormitorioLat(hora = 'noche') {
  if (hora === 'noche') {
    return fondoFijo({
      lugar: 'dormitorio',
      hora: 'noche',
      cielo: { estrellas: 0.72, luna: { fase: 'creciente', x: 0.74, y: 0.16, r: 30 } },
      suelo: { tipo: 'cuarto', pared: PALETA.nocheAlta, piso: '#B2C6EC', alfombra: '#C2D3F0', zocalo: '#C5D5F2', ventana: { x: 0.75, cortina: '#A7BCE5' } },
      camara: CAM_DIA,
      cosas: [
        { tipo: 'cuadro', x: -0.52, z: 4.55, alto: 205 },
        { tipo: 'estante', x: 1.56, z: 4.5, semilla: 4 },
      ],
    }, 0) + `<polygon points="360,0 740,0 740,980 210,980" fill="#C8DCFC" opacity="0.18"/>`;
  }
  return fondoFijo({
    lugar: 'dormitorio',
    hora: 'amanecer',
    cielo: { sol: { x: 0.74, y: 0.24, r: 44 }, nubes: 0.16 },
    suelo: { tipo: 'cuarto', pared: '#E6D1BA', piso: '#F2DEC0', alfombra: '#E8E9E0', zocalo: '#E0CEB9' },
    camara: CAM_DIA,
    cosas: [
      { tipo: 'cuadro', x: -0.52, z: 4.55, alto: 205 },
      { tipo: 'estante', x: 1.56, z: 4.5, semilla: 4 },
    ],
  }, 0);
}

function pisoDorm(yPiso = 936, color = PALETA.nocheBase, linea = '#7B95CA', alfombra = '#B5C8EA') {
  return rect(-40, yPiso, 800, 380, color) +
    `<path d="M -40 ${yPiso + 68} L 760 ${yPiso + 68} M -40 ${yPiso + 148} L 760 ${yPiso + 148}" stroke="${linea}" stroke-width="2.5" opacity="0.55"/>` +
    `<ellipse cx="380" cy="${yPiso + 96}" rx="320" ry="62" fill="${alfombra}" stroke="${linea}" stroke-width="2.5" opacity="0.88"/>`;
}

function luzRayosAmanecer(op = 0.24, color = PALETA.amanecerLuz) {
  return `<g opacity="${op.toFixed(2)}">` +
    `<polygon points="440,0 740,0 560,1180 180,1180" fill="${color}"/>` +
    `<polygon points="620,0 740,0 740,1040 420,1040" fill="${PALETA.amanecerCal}" opacity="0.45"/>` +
    `</g>`;
}

function ondasEstres(x, y, t, op = 1) {
  if (op <= 0.02) return '';
  let s = '';
  for (let i = 0; i < 3; i++) {
    const f = (t * 2.1 + i * 0.33) % 1;
    const r = 28 + f * 62;
    const a = (1 - f) * 0.85 * op;
    const col = i % 2 === 0 ? '#FF7A59' : '#FFB020';
    s += `<path d="M ${(x - r).toFixed(1)} ${(y - 26).toFixed(1)} Q ${(x - r - 18).toFixed(1)} ${y.toFixed(1)} ${(x - r).toFixed(1)} ${(y + 26).toFixed(1)}" fill="none" stroke="${col}" stroke-width="4.5" stroke-linecap="round" opacity="${a.toFixed(2)}"/>`;
    s += `<path d="M ${(x + r).toFixed(1)} ${(y - 26).toFixed(1)} Q ${(x + r + 18).toFixed(1)} ${y.toFixed(1)} ${(x + r).toFixed(1)} ${(y + 26).toFixed(1)}" fill="none" stroke="${col}" stroke-width="4.5" stroke-linecap="round" opacity="${a.toFixed(2)}"/>`;
  }
  return s;
}

function senalesGrasa(x1, y1, x2, y2, t, { modo = 'alerta', op = 1 } = {}) {
  if (op <= 0.02) return '';
  const col = modo === 'freno' ? PALETA.verde : '#FFB020';
  const colSec = modo === 'freno' ? PALETA.verde : '#FF7A59';
  const mx = (x1 + x2) / 2 + 26;
  const my = (y1 + y2) / 2 - 42;
  let s = `<g opacity="${op.toFixed(2)}">`;
  s += `<path d="M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 14" stroke-dashoffset="${modo === 'freno' ? 0 : (-t * 72).toFixed(1)}"/>`;
  // Pulsos marchando hacia la panza
  if (modo !== 'freno') {
    for (let i = 0; i < 3; i++) {
      const f = (t * 1.45 + i * 0.33) % 1;
      const u = 1 - f;
      const px = u * u * x1 + 2 * u * f * mx + f * f * x2;
      const py = u * u * y1 + 2 * u * f * my + f * f * y2;
      s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(9 + Math.sin(f * Math.PI) * 5).toFixed(1)}" fill="${colSec}" stroke="${PALETA.tinta}" stroke-width="2"/>`;
    }
    s += `<path d="M ${x2 - 14} ${y2 - 14} L ${x2} ${y2 + 4} L ${x2 + 16} ${y2 - 10}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else {
    // Barra de freno verde limpia
    s += `<rect x="${x2 - 36}" y="${y2 - 8}" width="72" height="14" rx="7" fill="${PALETA.verde}" stroke="${PALETA.tinta}" stroke-width="3"/>`;
    s += `<circle cx="${x2}" cy="${y2 - 22}" r="14" fill="${PALETA.verde}" stroke="${PALETA.tinta}" stroke-width="3"/>`;
    s += `<path d="M ${x2 - 6} ${y2 - 22} L ${x2 - 1} ${y2 - 17} L ${x2 + 8} ${y2 - 27}" fill="none" stroke="${PALETA.blanco}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  s += '</g>';
  return s;
}

function pantallaCelular315(t, { notificaciones = true, ambiente = false } = {}) {
  const blink = 0.65 + 0.35 * Math.sin(t * 7.5);
  const textos = txt('3:15', 0, -58, 86, PALETA.cianFrio, `${centro} letter-spacing="1"`) +
    txt('AM', 0, 8, 46, PALETA.blanco, `${centro} opacity="0.92"`);
  return rect(-118, -210, 236, 420, '#253D69', 'rx="18"') +
    (ambiente ? `<g data-vc-ambiente="celular-pantalla">${textos}</g>` : textos) +
    (notificaciones
      ? rect(-90, 56, 180, 44, '#2B4675', `rx="12" stroke="${PALETA.cianFrio}" stroke-width="3" opacity="${blink.toFixed(2)}"`) +
        rect(-74, 72, 118, 12, PALETA.cianFrio, `rx="6" opacity="${blink.toFixed(2)}"`) +
        rect(-90, 116, 180, 44, '#2B4675', `rx="12" stroke="${PALETA.blanco}" stroke-width="2" opacity="${(0.55 + 0.3 * Math.cos(t * 6.2)).toFixed(2)}"`) +
        rect(-74, 132, 92, 12, PALETA.blanco, 'rx="6" opacity="0.72"')
      : '');
}

function panelListaHabitos(x, y, p = 1) {
  const items = [
    { num: '1', label: 'CAMINA', col: PALETA.verde },
    { num: '2', label: 'FUERZA', col: PALETA.azul },
    { num: '3', label: '7–8 H', col: PALETA.alerta },
  ];
  let rows = '';
  items.forEach((it, i) => {
    const k = Math.max(0, Math.min(1, (p - i * 0.18) / 0.42));
    const yy = i * 116;
    const dx = (1 - k) * 34;
    rows += g(dx, yy, 0.92 + 0.08 * k,
      rect(-158, -42, 316, 84, PALETA.placaBg, `rx="20" stroke="${it.col}" stroke-width="4.5" opacity="${k.toFixed(2)}"`) +
      `<circle cx="-108" cy="0" r="24" fill="${it.col}" opacity="${k.toFixed(2)}"/>` +
      txt(it.num, -108, 11, 32, PALETA.tinta, `${centro} opacity="${k.toFixed(2)}"`) +
      txt(it.label, -62, 11, 36, PALETA.blanco, `text-anchor="start" font-weight="800" opacity="${k.toFixed(2)}"`));
  });
  return g(x, y, 1, rows);
}

function indicadorRopaHolgada(x, y, t, op = 1) {
  const d = 4 + 4 * Math.sin(t * 4.5);
  return g(x, y, 1,
    `<g opacity="${op.toFixed(2)}">` +
    `<path d="M ${(-68 - d).toFixed(1)} 0 L ${(-92 - d).toFixed(1)} 0 M ${(-82 - d).toFixed(1)} -10 L ${(-92 - d).toFixed(1)} 0 L ${(-82 - d).toFixed(1)} 10" fill="none" stroke="${PALETA.verde}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M ${(68 + d).toFixed(1)} 0 L ${(92 + d).toFixed(1)} 0 M ${(82 + d).toFixed(1)} -10 L ${(92 + d).toFixed(1)} 0 L ${(82 + d).toFixed(1)} 10" fill="none" stroke="${PALETA.verde}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `</g>`);
}
