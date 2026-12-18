// Beat 09 — «LO QUE NO CUBRE» · Inversiones/Mercado -> Fuera del país (globo tachado) -> Exceso sobre $32.000.
import {
  armarBeat, C, FUENTE, FUENTE_MONO, objeto, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebra.js';
import { crearTachon, crearGraficoCaida } from '../utileria/componentesBanco.js';

function crearFichaNoCubre(padre, { texto }) {
  const html = `<svg width="266" height="74" viewBox="0 0 266 74" style="display:block;overflow:visible">
    <rect class="fn-bg" x="4" y="4" width="258" height="66" rx="33" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5.5"/>
    <circle class="fn-dot" cx="38" cy="37" r="21" fill="${C.gris}" stroke="${C.tinta}" stroke-width="4"/>
    <path d="M30 29 L46 45 M46 29 L30 45" fill="none" stroke="${C.blanco}" stroke-width="4.5" stroke-linecap="round"/>
    <text x="74" y="46" text-anchor="start" font-family="${FUENTE}" font-weight="900" font-size="23" fill="${C.tinta}">${texto}</text>
  </svg>`;
  const obj = objeto(padre, html, 266, 74, { sombra: 6 });
  const bg = obj.el.querySelector('.fn-bg');
  const dot = obj.el.querySelector('.fn-dot');
  obj.activar = (on, tachado) => {
    if (bg) bg.setAttribute('stroke', on ? C.rojo : C.tinta);
    if (dot) dot.setAttribute('fill', tachado ? C.rojo : C.gris);
  };
  return obj;
}

export const beat09 = armarBeat(9, {
  camara: (_t, { palabra, duracion }) => {
    const tExceso = palabra('exceso', 0, 6.30);
    return {
      closeup: {
        tIni: tExceso - 0.12,
        tFin: duracion - 0.32,
        orig: [484, 565],
        zoom: 1.14,
        vuelta: true,
      },
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 99, acento: C.rojo });

    // Etiquetas obligatorias del lado izquierdo (SVG limpio con margen real icono-texto)
    const f1 = crearFichaNoCubre(capas.medio, { texto: 'INVERSIONES' });
    const f2 = crearFichaNoCubre(capas.medio, { texto: 'FUERA PAÍS' });
    const f3 = crearFichaNoCubre(capas.medio, { texto: 'EXCESO' });

    const t1 = crearTachon(capas.frente, { tam: 76 });
    const t2 = crearTachon(capas.frente, { tam: 76 });
    const t3 = crearTachon(capas.frente, { tam: 76 });

    // Sub-escena derecha A: Gráfico rojo cayendo "MERCADO"
    const grafico = crearGraficoCaida(capas.heroe, { etiqueta: 'MERCADO' });

    // Sub-escena derecha B: Globo terráqueo + pasaporte tachado con X roja ("FUERA PAÍS")
    const panelFuera = objeto(
      capas.heroe,
      `<svg width="316" height="290" viewBox="0 0 316 290" style="display:block;overflow:visible">
        <rect x="8" y="8" width="300" height="274" rx="24" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="8" y="8" width="300" height="54" rx="20" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="6"/>
        <rect x="8" y="40" width="300" height="22" fill="${C.rojo}"/>
        <line x1="8" y1="62" x2="308" y2="62" stroke="${C.tinta}" stroke-width="5"/>
        <text x="158" y="44" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.blanco}">FUERA DEL PAÍS</text>
        <!-- Globo terráqueo SVG -->
        <g transform="translate(116 172)">
          <circle cx="0" cy="0" r="68" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="6"/>
          <ellipse cx="0" cy="0" rx="34" ry="68" fill="none" stroke="${C.azul}" stroke-width="4.5"/>
          <line x1="-68" y1="0" x2="68" y2="0" stroke="${C.azul}" stroke-width="4.5"/>
          <path d="M-56 -32 Q0 -20 56 -32 M-56 32 Q0 20 56 32" fill="none" stroke="${C.azul}" stroke-width="4"/>
          <path d="M-24 -36 Q-8 -18 -20 6 Q-4 22 -14 40" fill="none" stroke="${C.verde}" stroke-width="14" stroke-linecap="round" opacity="0.8"/>
          <path d="M20 -26 Q34 -4 18 20" fill="none" stroke="${C.verde}" stroke-width="12" stroke-linecap="round" opacity="0.8"/>
        </g>
        <!-- Pasaporte al lado -->
        <g transform="translate(232 186) rotate(8)">
          <rect x="-36" y="-48" width="72" height="96" rx="10" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
          <circle cx="0" cy="-6" r="18" fill="none" stroke="${C.oro}" stroke-width="4"/>
          <line x1="-18" y1="-6" x2="18" y2="-6" stroke="${C.oro}" stroke-width="3"/>
          <line x1="0" y1="-24" x2="0" y2="12" stroke="${C.oro}" stroke-width="3"/>
          <rect x="-22" y="24" width="44" height="8" rx="4" fill="${C.oro}"/>
        </g>
        <!-- X roja animada encima -->
        <g class="fp-x" transform="translate(158 172)">
          <path d="M-66 -66 L66 66 M66 -66 L-66 66" fill="none" stroke="${C.tinta}" stroke-width="22" stroke-linecap="round"/>
          <path d="M-66 -66 L66 66 M66 -66 L-66 66" fill="none" stroke="${C.rojo}" stroke-width="13" stroke-linecap="round"/>
        </g>
      </svg>`,
      316,
      290,
      { sombra: 8 }
    );

    // Sub-escena derecha C: Barra rebasando la línea roja de $32.000 (exceso rojo tachado)
    const panelExceso = objeto(
      capas.heroe,
      `<svg width="316" height="310" viewBox="0 0 316 310" style="display:block;overflow:visible">
        <rect x="8" y="8" width="300" height="294" rx="24" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
        <text x="158" y="44" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="25" fill="${C.rojo}">SOBRE EL TOPE</text>
        <!-- Zona cubierta (debajo de línea $32.000) -->
        <rect x="44" y="168" width="96" height="108" rx="10" fill="${C.azul}" stroke="${C.tinta}" stroke-width="5"/>
        <text x="92" y="232" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.blanco}">OK</text>
        <!-- Barra de EXCESO que crece por encima de $32.000 -->
        <g class="ex-barra">
          <rect class="ex-rect" x="44" y="72" width="96" height="96" rx="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
          <path d="M68 96 L116 144 M116 96 L68 144" fill="none" stroke="${C.blanco}" stroke-width="8" stroke-linecap="round"/>
        </g>
        <!-- Línea roja de tope $32.000 -->
        <line x1="24" y1="168" x2="292" y2="168" stroke="${C.rojo}" stroke-width="6" stroke-dasharray="12 8" stroke-linecap="round"/>
        <!-- Etiquetas derechas bien separadas -->
        <rect x="154" y="142" width="136" height="44" rx="12" fill="${C.azul}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="222" y="172" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.blanco}">$32.000</text>
        <text x="222" y="114" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="24" fill="${C.rojo}">EXCESO</text>
        <text x="222" y="226" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.verde}">CUBIERTO</text>
      </svg>`,
      316,
      310,
      { sombra: 8 }
    );

    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 7 });
    const anilloFase = crearAnillo(capas.frente, { color: C.rojo, grosor: 7 });

    return {
      decor,
      f1, f2, f3,
      t1, t2, t3,
      grafico,
      panelFuera,
      panelExceso,
      anillo,
      anilloFase,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tInv = palabra('inversiones', 0, 2.06);
    const tMercado = palabra('mercado', 0, 3.60);
    const tFuera = palabra('fuera', 0, 5.00);
    const tExceso = palabra('exceso', 0, 6.30);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.12, 0.65, ease.out);
    const fichas = [o.f1, o.f2, o.f3];
    const tachones = [o.t1, o.t2, o.t3];
    const tiempos = [tInv, tFuera, tExceso];
    const faseActiva = t >= tExceso - 0.15 ? 2 : t >= tFuera - 0.15 ? 1 : t >= tInv - 0.15 ? 0 : -1;

    fichas.forEach((f, idx) => {
      const activo = idx === faseActiva;
      const y = 456 + idx * 106 + Math.sin(t * 2.5 + idx) * 4;
      const sChip = (activo ? 0.86 : 0.78) * qEnt;
      f.poner({
        x: mezcla(38, activo ? 182 : 172, qEnt),
        y,
        s: sChip,
        r: idx % 2 ? -1.4 : 1.4,
      });
      f.activar(activo, t >= tiempos[idx] - 0.05);

      const qT = tramo(t, tiempos[idx] - 0.10, tiempos[idx] + 0.24, ease.back);
      const dtT = Math.max(0, t - tiempos[idx]);
      tachones[idx].poner({
        x: activo ? 316 : 306,
        y,
        s: mezcla(1.36, 0.66, qT) * (1 + 0.06 * Math.sin(dtT * 7) * Math.exp(-dtT * 1.8)),
        op: qT,
      });
    });

    // Panel derecho 1: Gráfico rojo cayendo "MERCADO" (0.25s .. tFuera)
    const qGrafEnt = tramo(t, 0.25, 0.80, ease.back);
    const qGrafSal = tramo(t, tFuera - 0.22, tFuera + 0.16, ease.in);
    const opGraf = lim(qGrafEnt - qGrafSal);
    o.grafico.poner({
      x: 492,
      y: mezcla(556, 470, qGrafSal) + Math.sin(t * 2.2) * 5,
      s: 0.70 * qGrafEnt * mezcla(1, 0.72, qGrafSal),
      r: 1.5,
      op: opGraf,
    });
    o.grafico.caer(tramo(t, tInv - 0.15, tMercado + 0.55, ease.out));

    // Panel derecho 2: Globo terráqueo + pasaporte tachado con X roja (tFuera .. tExceso)
    const qFuerEnt = tramo(t, tFuera - 0.18, tFuera + 0.26, ease.back);
    const qFuerSal = tramo(t, tExceso - 0.22, tExceso + 0.16, ease.in);
    const opFuera = lim(qFuerEnt - qFuerSal);
    o.panelFuera.poner({
      x: 492,
      y: mezcla(630, 560, qFuerEnt) - qFuerSal * 72 + Math.sin(t * 2.5) * 4,
      s: 0.96 * qFuerEnt * mezcla(1, 0.75, qFuerSal),
      r: -1.2,
      op: opFuera,
    });
    const fpX = o.panelFuera.el.querySelector('.fp-x');
    if (fpX) {
      const qX = tramo(t, tFuera + 0.08, tFuera + 0.36, ease.back);
      fpX.setAttribute('transform', `translate(158 172) scale(${mezcla(1.5, 1, qX).toFixed(3)})`);
      fpX.style.opacity = String(qX.toFixed(3));
    }

    // Panel derecho 3: Exceso sobre línea roja $32.000 (tExceso .. fin)
    const qExcEnt = tramo(t, tExceso - 0.18, tExceso + 0.28, ease.back);
    const qExcCrece = tramo(t, tExceso + 0.02, tExceso + 0.65, ease.out);
    o.panelExceso.poner({
      x: 492,
      y: mezcla(640, 565, qExcEnt) + Math.sin(t * 2.4) * 4,
      s: 0.96 * qExcEnt,
      r: 1.0,
      op: qExcEnt,
    });
    const exBarra = o.panelExceso.el.querySelector('.ex-barra');
    if (exBarra) {
      const scY = Math.max(0.05, qExcCrece);
      exBarra.setAttribute('transform', `translate(0 ${(168 * (1 - scY)).toFixed(1)}) scale(1 ${scY.toFixed(3)})`);
    }

    o.anillo.poner(t, tBomba, { x: 280, y: 456, r0: 42, r1: 175, dur: 0.34, col: C.rojo });
    if (t >= tExceso - 0.05) {
      o.anilloFase.poner(t, tExceso, { x: 492, y: 565, r0: 55, r1: 205, dur: 0.35, col: C.rojo });
    } else {
      o.anilloFase.poner(t, tFuera, { x: 492, y: 560, r0: 50, r1: 195, dur: 0.35, col: C.rojo });
    }
  },
});
