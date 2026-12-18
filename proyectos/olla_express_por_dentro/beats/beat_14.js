// beat_14 — «SALIDA AL TECHO» · Papel 2D Cinético (Plano Secuencia Stupy Doo)
// GUION: "Si la tapa girara en ese instante, la presión la dispararía directo al techo con todo y caldo hirviendo detrás."
import {
  ease,
  tramo,
  mezcla,
  lim,
  hash01,
  objeto,
  crearAnillo,
  crearRayas,
  componerBeatPapel2D,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  titularStupy,
  poblarFondoTecnico,
  poblarMedioTecnico,
  crearOllaCorte2D,
  crearFrenteVapor,
  crearExplosion2D,
} from '../utileria/ollaExpress.js';
import {
  camaraOlla,
  ponerOlla,
  ponerEnMundo,
  localAMundo,
  PIEZAS,
} from '../utileria/camaraContinua.js';

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('SALIDA AL TECHO', { palabraAcento: 'TECHO', colorAcento: PALETA.cobre }),
  bomba: false,
  subtitulos: false,
  camara: false,
  transicion: false,
  construir({ capas }) {
    const fondoTec = poblarFondoTecnico(capas.fondo, 'alerta', 144);
    const medioTec = poblarMedioTecnico(capas.medio, {
      color: PALETA.cobre,
      alerta: true,
    });

    // Trayectoria vertical punteada roja pura anclada al mundo (cero texto pequeño)
    const svgTrayectoria = `
      <svg viewBox="0 0 120 280" width="120" height="280" style="overflow:visible">
        <line class="linea-tray" x1="60" y1="268" x2="60" y2="38" stroke="${PALETA.cobre}" stroke-width="6" stroke-dasharray="12 9" stroke-linecap="round"/>
        <polygon points="60,10 40,46 80,46" fill="${PALETA.cobre}"/>
      </svg>`;
    const trayectoria = objeto(capas.medio, svgTrayectoria, 120, 280, { sombra: 0 });
    const lineaTray = trayectoria.el.querySelector('.linea-tray');

    // Columna eruptiva de vapor y caldo hirviendo detrás de la tapa disparada (anclada al mundo)
    let gotasSvg = '';
    const gotasData = [];
    for (let i = 0; i < 12; i += 1) {
      const gx = 90 + (hash01(144 * 13 + i * 7) - 0.5) * 108;
      const r = 5 + hash01(144 * 19 + i * 5) * 7;
      const fase = hash01(144 * 29 + i * 11);
      const col = i % 3 === 0 ? PALETA.cobre : i % 3 === 1 ? PALETA.aguaClara : PALETA.crema;
      gotasData.push({ gx, r, fase });
      gotasSvg += `<circle class="gota-caldo" cx="${gx.toFixed(1)}" cy="220" r="${r.toFixed(1)}" fill="${col}" stroke="${PALETA.tinta}" stroke-width="2"/>`;
    }
    const svgChorro = `
      <svg viewBox="0 0 180 260" width="180" height="260" style="overflow:visible">
        <path class="col-vapor" d="M52 248 Q46 140 34 24 L146 24 Q134 140 128 248 Z" fill="${PALETA.crema}" opacity="0.28"/>
        <path class="col-caldo" d="M68 248 Q64 150 56 46 L124 46 Q116 150 112 248 Z" fill="${PALETA.petroleo}" opacity="0.72" stroke="${PALETA.tinta}" stroke-width="2.5"/>
        <line class="chorro-ray1" x1="90" y1="244" x2="90" y2="30" stroke="${PALETA.crema}" stroke-width="8" stroke-dasharray="18 12" stroke-linecap="round"/>
        <g class="grupo-gotas">${gotasSvg}</g>
      </svg>`;
    const chorro = objeto(capas.heroe, svgChorro, 180, 260, { sombra: 0 });
    const gotasNodos = Array.from(chorro.el.querySelectorAll('.gota-caldo'));
    const chorroRay1 = chorro.el.querySelector('.chorro-ray1');

    const olla = crearOllaCorte2D(capas.heroe, { semilla: 144 });

    const frenteVapor = crearFrenteVapor(capas.frente, {
      color: PALETA.crema,
      cantidad: 16,
      semilla: 144,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.cobre, grosor: 8 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.cobre, grosor: 6 });
    const explosion = crearExplosion2D(capas.frente, { semilla: 144 });

    return {
      fondoTec,
      medioTec,
      trayectoria,
      lineaTray,
      chorro,
      gotasNodos,
      gotasData,
      chorroRay1,
      olla,
      frenteVapor,
      anillo,
      rayas,
      explosion,
    };
  },
  render(o, t, { ctx, tBomba, duracion, progreso }) {
    const tGolpe = Number.isFinite(tBomba) ? tBomba : duracion * 0.42;
    const pDisparo = tramo(t, tGolpe, tGolpe + 0.32, ease.expoOut);
    const disparado = t >= tGolpe;
    const dtPost = Math.max(0, t - tGolpe);

    // Cámara continua abriéndose para ver la tapa disparada con sacudida fuerte en la explosión
    const sacudida = disparado ? Math.exp(-dtPost * 3.8) * 1.0 + 0.16 : 0.22;
    const cam = camaraOlla(14, t, duracion, { tBomba: tGolpe, punch: 0.07, sacudida });
    const pTapa = cam.aPantalla(PIEZAS.tapa[0], PIEZAS.tapa[1]);

    // Fondo con parallax y medio
    o.fondoTec.actualizar(t, { intensidad: disparado ? 1.65 : 0.95, cam });
    o.medioTec.actualizar(t, { op: 1 });

    // Trayectoria vertical roja anclada en mundo sobre el centro de la tapa
    ponerEnMundo(o.trayectoria, cam, PIEZAS.tapa[0], PIEZAS.tapa[1] - 118, {
      escala: 1,
      op: disparado ? 1 : 0.45,
      seguirZoom: 0.75,
    });
    if (o.lineaTray) {
      o.lineaTray.setAttribute('stroke-dashoffset', ((t * 68) % 48).toFixed(1));
    }

    // Columna eruptiva de vapor y caldo hirviendo anclada en mundo sobre la boca de la olla
    const opChorro = lim(pDisparo);
    const [wxChorro, wyChorro] = localAMundo(240, 72);
    const pChorro = cam.aPantalla(wxChorro, wyChorro);
    const escZ = cam.z;
    o.chorro.poner({
      x: pChorro.x,
      y: pChorro.y,
      sx: (0.7 + 0.35 * opChorro + (disparado ? 0.06 * Math.sin(t * 18) : 0)) * escZ,
      sy: (0.25 + 0.8 * opChorro) * escZ,
      op: opChorro * 0.95,
    });
    if (o.chorroRay1) {
      o.chorroRay1.setAttribute('stroke-dashoffset', ((t * 140) % 60).toFixed(1));
    }
    for (let i = 0; i < o.gotasNodos.length; i += 1) {
      const g = o.gotasData[i];
      const u = (g.fase + t * 2.1) % 1;
      const gy = mezcla(238, 16, u);
      const gx = g.gx + Math.sin(t * 8 + i) * 10;
      o.gotasNodos[i].setAttribute('cx', gx.toFixed(1));
      o.gotasNodos[i].setAttribute('cy', gy.toFixed(1));
      o.gotasNodos[i].setAttribute('opacity', (opChorro * (1 - u * 0.55)).toFixed(2));
    }

    // Olla en el mundo (sin pop): en tBomba la tapa sale disparada (0 -> -155) y oscila arriba en Fase C
    const reboteTapa = disparado ? Math.sin(dtPost * 8.5) * 14 : 0;
    const desfaseTapaY = mezcla(0, -155, pDisparo) + reboteTapa;
    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 1.1,
      nivelAgua: disparado ? 0.48 : 0.62,
      hervor: 1.0,
      empaque: 1,
      pestanas: 0,
      vaporInterno: 1,
      fugaLateral: disparado ? 0.9 : 0.25,
      valvulaReg: 1,
      valvulaSeg: 1,
      abombar: disparado ? 0.15 : 0.85,
      desfaseTapaY,
      vibrarTapa: disparado ? 1.15 : 0.7,
    });

    // Frente: vapor acelerado + anillo cobre y rayas centrados en la tapa proyectada
    o.frenteVapor.actualizar(t, { intensidad: disparado ? 1.85 : 0.9 });
    o.anillo.poner(t, tGolpe, { x: pTapa.x, y: pTapa.y, r0: 46, r1: 245, dur: 0.38, col: PALETA.cobre });
    o.rayas.poner(t, tGolpe, { x: pTapa.x, y: pTapa.y, r0: 60, r1: 230, largo: 38, dur: 0.32, col: PALETA.cobre });
    o.explosion.poner(t, tGolpe, { x: pTapa.x, y: pTapa.y - 10, s: 1.05 });

    // FX de pantalla: flash + líneas de impacto + viñeta roja en tBomba
    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();
    const pBomba = duracion > 0 ? tGolpe / duracion : 0.42;
    fx.flash(progreso, { inicio: pBomba, duracion: 0.08, intensidad: 0.42, color: PALETA.cobre });
    fx.lineasImpacto(progreso, {
      inicio: pBomba,
      duracion: 0.24,
      cantidad: 14,
      color: 'rgba(232, 93, 63, 0.36)',
      centro: [pTapa.x, pTapa.y],
      intensidad: 0.95,
    });
    const vig = disparado ? 0.44 + 0.14 * Math.sin(t * 9) : 0.26;
    fx.vigneta(vig, { color: 'rgba(232, 93, 63, 0.46)', radioInterno: 34 });
  },
});
