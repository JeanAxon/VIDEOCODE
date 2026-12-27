// Muestra B: un solo plano partido. Arriba, el empleado finge; abajo, su vejiga es otra oficina que se llena.
import { cuerpo, primerPlano, sentar, actor, fondoFijo, sv } from '@libreria/personajes2d/index.js';
import anclas from '../anclas.json';
import { empleado, jefe } from '../../comun/elenco.js';
import { DEFS, vineta, bacteria, liquido, escritorio, portatil, papeles, cartel } from '../../comun/piezas.js';

const fondo = fondoFijo({ lugar: 'oficina', hora: 'noche', cosas: [], camara: { horizonte: 380 } }, 0.35);
const LLEGAN = [['Llevas', 80, '#C0392B', 1], ['cuatro', 620, '#2F6FD0', 1], ['aguantando', 350, '#7A3FA0', 0], ['ganas', 215, '#D98A1E', 1], ['orinar', 485, '#C0392B', 0]];

const limpia = (p) => p.replace(/[^\p{L}]/gu, '');
const s = (p) => anclas.beat_01.palabras.find((w) => limpia(w.txt) === p).t0;

// El plano partido completo; t = segundo del beat.
function planoPartido(t) {
    const fin = sv(t, s('vejiga') - 0.1, s('vejiga') + 0.4);
    const horas = [0, 0.2, 0.45, 0.7].filter((d) => t > s('cuatro') + d).length;
    const palmada = [0, 0.45, 0.9].reduce((a, d) => { const q = t - s('orgulloso') - d; return a + (q > 0 && q < 0.4 ? Math.sin((q / 0.4) * Math.PI) : 0); }, 0);
    const entra = sv(t, s('jefe') - 0.15, s('jefe') + 0.25);
    const nivel = 810 - 170 * sv(t, s('Llevas'), s('orinar') + 0.5) - 80 * fin;
    const corte = 440 - 90 * fin;
    const apuro = sv(t, s('aguantando'), s('orinar'));
    const cara = { boca: apuro > 0.35 ? 'dientes' : 'sonrisa', ceja: apuro, sudor: apuro, ojo: 1, mx: entra * 0.7 };
    const arriba = `<g transform="translate(0 ${-90 * fin})">${fondo}
${entra > 0 ? primerPlano(jefe, { boca: 'dientes', cabecea: 6, my: 0.6, mx: -1 }, { x: 590 + (1 - entra) * 340, y: 275, e: 0.92, nombre: 'jefe' }) : ''}
${actor('tu', cuerpo(empleado, { ...sentar({ guinada: 0, brazos: 'mesa' }), cabeza: cara }, { x: 320 + Math.sin(t * 36) * (apuro * 3 + fin * 5), y: 560 + palmada * 12, e: 0.62, sombra: false }))}
${escritorio(392, { x0: -20, x1: 740, alto: 200 })}${papeles(110, 392, 9)}${portatil(320, 392, 0.72)}</g>`;
    const pared = `M-20 ${corte + 34}Q90 ${corte - 6} 200 ${corte + 26}T400 ${corte + 20}T600 ${corte + 26}T740 ${corte + 18}V1300H-20z`;
    const bichos = LLEGAN.map(([p, x, c, m], i) => {
      const k = sv(t, s(p), s(p) + 0.55);
      if (k <= 0) return '';
      const lado = i % 2 ? 860 : -140;
      return bacteria(t, { x: lado + (x - lado) * k, y: nivel - 26 + (i % 3) * 20 - Math.sin(k * Math.PI) * 60 - palmada * 16, e: 0.7 + (i % 2) * 0.06, corbata: c, maletin: !!m, taza: !m, mira: fin > 0.5 ? 0 : (x < 360 ? 1 : -1), semilla: i * 1.7 });
    }).join('');
    // Segundo turno: las que suben del fondo cuando aparece el jefe.
    const turno = [110, 285, 450, 620].map((x, i) => {
      const k = sv(t, s('jefe') + i * 0.18, s('jefe') + 0.7 + i * 0.18);
      return k <= 0 ? '' : bacteria(t, { x, y: 1400 - k * (300 - (i % 2) * 70), e: 0.8, corbata: ['#2F6FD0', '#C0392B', '#D98A1E', '#7A3FA0'][i], maletin: i % 2 === 0, semilla: i * 2.3 + 1 });
    }).join('');
    const lleno = fin > 0.5;
    return DEFS + arriba
      + `<clipPath id="emCorte"><path d="${pared}"/></clipPath><g clip-path="url(#emCorte)"><rect width="720" height="1280" fill="url(#emCarne)"/>
<path d="M40 560q60 -40 90 40M690 610q-70 -30 -90 50M20 700q50 0 70 40M700 760q-40 0 -70 40" stroke="#D9667A" stroke-width="7" fill="none" opacity=".45" stroke-linecap="round"/>
${actor('vejiga', liquido(t, nivel, 8 + palmada * 16 + fin * 8))}${bichos}${turno}<rect width="720" height="1280" fill="#FF2A1E" opacity="${fin * (0.12 + 0.1 * Math.sin(t * 14))}"/></g>`
      + `<path d="${pared}" fill="none" stroke="#0B1020" stroke-width="30"/><path d="${pared}" fill="none" stroke="#E27A88" stroke-width="18"/>`
      + (t > s('cuatro') - 0.2 ? cartel(360, corte + 78, lleno ? 'CUPO LLENO' : `HORAS EXTRA: ${horas}`, { w: 340, fondo: lleno ? '#B3261E' : '#1D2330', giro: Math.sin(t * 3) * 1.5 }) : '')
      + vineta;
}

// Dos tomas del mismo plano, sin corte visible: la jornada y el momento en que la vejiga se llena.
export const PLANOS = { beat_01: [
  { en: 'inicio', svg: (t, v) => planoPartido(t - v.s('Llevas') + s('Llevas')) },
  { en: 'vejiga', svg: (t, v) => planoPartido(t - v.s('vejiga') + s('vejiga')) },
] };
