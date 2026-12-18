// Beat 04 — «POR QUÉ QUEDARON MESES SIN NADA» · Acto 1 (Puente hacia las 3 trampas).
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebraV2.js';
import { crearTarjetaDato, crearParticulasAlerta } from '../utileria/componentesUsa.js';

/** Calendario de meses atrapados con reloj giratorio (260×240). */
function crearCalendarioMeses(padre) {
  const html = `<svg width="260" height="240" viewBox="0 0 260 240" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="12" y="24" width="236" height="202" rx="24" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="7"/>
    <rect x="12" y="24" width="236" height="62" rx="22" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6.5"/>
    <rect x="12" y="64" width="236" height="22" fill="${C.rojo}"/>
    <line x1="12" y1="86" x2="248" y2="86" stroke="${C.tinta}" stroke-width="5"/>
    <!-- Anillas -->
    <rect x="58" y="8" width="18" height="36" rx="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
    <rect x="184" y="8" width="18" height="36" rx="8" fill="${C.oro}" stroke="${C.tinta}" stroke-width="4.5"/>
    <text x="130" y="66" text-anchor="middle" font-weight="900" font-size="25" fill="${C.blanco}">SIN RETIRO</text>
    <text class="cal-mes" x="130" y="158" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="50" fill="${C.tinta}">MES 1</text>
    <rect x="26" y="176" width="208" height="36" rx="10" fill="${C.rojoClaro}" stroke="${C.rojo}" stroke-width="3.5"/>
    <text x="130" y="200" text-anchor="middle" font-weight="900" font-size="18" fill="${C.rojo}">$0 DISPONIBLE</text>
  </svg>`;
  const obj = objeto(padre, html, 260, 240, { sombra: 9 });
  const mesEl = obj.el.querySelector('.cal-mes');
  obj.ponerMes = (n) => { if (mesEl) mesEl.textContent = `MES ${n}`; };
  return obj;
}

/** Carpeta numerada de trampa (188×205). */
function crearCarpetaTrampa(padre, { num = '1', titulo = 'APPS', sub = 'NO SON BANCO', color = C.rojo } = {}) {
  const html = `<svg width="188" height="205" viewBox="0 0 188 205" style="display:block;overflow:visible;font-family:${FUENTE}">
    <path d="M12 36 H74 L92 16 H176 V192 H12 Z" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5" stroke-linejoin="round"/>
    <circle cx="94" cy="76" r="30" fill="${color}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="94" y="88" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="34" fill="${C.blanco}">${num}</text>
    <text x="94" y="136" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">${titulo}</text>
    <text x="94" y="168" text-anchor="middle" font-weight="900" font-size="18" fill="${color}">${sub}</text>
  </svg>`;
  return objeto(padre, html, 188, 205, { sombra: 8 });
}

export const beat04 = armarBeat(4, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tMeses = palabra('meses', 0, 3.96);
    const closeup = t < tBomba - 0.15
      ? { tIni: tMeses, tFin: tBomba - 0.18, orig: [360, 560], zoom: 1.15, vuelta: true }
      : { tIni: tBomba, tFin: duracion - 0.28, orig: [360, 575], zoom: 1.12, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tMeses, amp: 0.06 },
        { t: tBomba, amp: 0.08 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 104, acento: C.rojo });
    const lluvia = crearParticulasAlerta(capas.medio, { n: 5, semilla: 41 });
    const rapido = crearTarjetaDato(capas.heroe, { titulo: 'SEGURO FDIC', valor: 'DÍAS HÁBILES', sub: 'SI ES BANCO REAL', color: C.verde, ancho: 310, alto: 162 });
    const cal = crearCalendarioMeses(capas.heroe);
    const c1 = crearCarpetaTrampa(capas.heroe, { num: '1', titulo: 'APPS', sub: 'SIN BANCO', color: C.rojo });
    const c2 = crearCarpetaTrampa(capas.heroe, { num: '2', titulo: 'EXCLUSIÓN', sub: '0% FDIC', color: C.ambar });
    const c3 = crearCarpetaTrampa(capas.heroe, { num: '3', titulo: 'UN TOPE', sub: 'SUMA TODO', color: C.azul });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return { decor, lluvia, rapido, cal, c1, c2, c3, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tMeses = palabra('meses', 0, 3.96);
    const tPorque = palabra('porque', 0, 5.90);

    o.decor.actualizar(t);
    o.lluvia.actualizar(t, { xMin: 100, xMax: 610, yMin: 360, alto: 400, vel: 95, op: 0.45 });

    const qEnt = tramo(t, 0.0, 0.42, ease.out);
    const qMes = tramo(t, tMeses - 0.25, tMeses + 0.30, ease.inOut);
    const qTrampas = tramo(t, tPorque - 0.12, tBomba + 0.28, ease.inOut);

    // Fase 1: tarjeta "DÍAS HÁBILES" arriba, se repliega cuando llega "meses"
    o.rapido.poner({
      x: mezcla(360, 210, qMes),
      y: mezcla(545, 422, qMes) + Math.sin(t * 2.0) * 4,
      s: mezcla(1.04, 0.62, qMes) * (1 - qTrampas * 0.9),
      r: mezcla(0, -5, qMes),
      op: lim(qEnt * (1 - qTrampas * 1.3)),
    });

    // Fase 2: Calendario pasando meses (MES 1 → MES 6)
    const numMes = Math.min(6, 1 + Math.floor(lim((t - tMeses + 0.3) * 1.9, 0, 5.99)));
    o.cal.ponerMes(numMes);
    o.cal.poner({
      x: mezcla(560, 380, qMes),
      y: mezcla(620, 596, qMes) + Math.cos(t * 2.4) * 4,
      s: (0.45 + 0.62 * qMes) * (1 - qTrampas * 0.85),
      r: Math.sin(t * 3.2) * 2.2,
      op: lim(qMes * 1.3 * (1 - qTrampas * 1.35)),
    });

    // Fase 3: Las 3 carpetas de trampas abren en abanico limpio en tBomba
    const q1 = tramo(t, tPorque, tPorque + 0.42, ease.back);
    const q2 = tramo(t, tPorque + 0.24, tPorque + 0.66, ease.back);
    const q3 = tramo(t, tBomba - 0.05, tBomba + 0.38, ease.back);

    o.c1.poner({ x: 158, y: 586 + Math.sin(t * 2.3) * 5, s: 0.4 + 0.56 * lim(q1), r: -4, op: lim(q1 * 1.4) });
    o.c2.poner({ x: 360, y: 562 + Math.cos(t * 2.5) * 5, s: 0.4 + 0.58 * lim(q2), r: 0, op: lim(q2 * 1.4) });
    o.c3.poner({ x: 562, y: 586 + Math.sin(t * 2.4 + 1) * 5, s: 0.4 + 0.56 * lim(q3), r: 4, op: lim(q3 * 1.4) });

    o.anillo.poner(t, tBomba, { x: 360, y: 566, r0: 36, r1: 225, dur: 0.45 });
  },
});
