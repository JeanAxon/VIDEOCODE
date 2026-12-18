// beat_12 — «VÁLVULA DE SEGURIDAD» · Papel 2D Cinético (Plano Secuencia Stupy Doo)
// GUION: "Entonces abres un segundo agujero en la tapa y lo sellas con un botón de goma suave que se bota antes de que ceda el acero. Esa es la válvula de seguridad."
import {
  ease,
  tramo,
  mezcla,
  lim,
  objeto,
  crearAnillo,
  crearRayas,
  componerBeatPapel2D,
} from '@libreria/papel2d/index.js';
import { aplicarEntrada2D } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  titularStupy,
  poblarFondoTecnico,
  poblarMedioTecnico,
  crearOllaCorte2D,
  crearLupaDetalle,
  crearFrenteVapor,
} from '../utileria/ollaExpress.js';
import {
  camaraOlla,
  ponerOlla,
  PIEZAS,
} from '../utileria/camaraContinua.js';

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('VÁLVULA DE SEGURIDAD', { palabraAcento: 'SEGURIDAD', colorAcento: PALETA.cobre }),
  bomba: false,
  subtitulos: false,
  camara: false,
  transicion: false,
  construir({ capas }) {
    const fondoTec = poblarFondoTecnico(capas.fondo, 'pizarra', 122);
    const medioTec = poblarMedioTecnico(capas.medio, {
      color: PALETA.cobre,
      alerta: false,
    });

    // Conector técnico punteado dinámico entre el botón rojo (mundo) y la lupa (abajo derecha)
    const svgConector = `
      <svg viewBox="0 0 720 1280" width="720" height="1280">
        <path class="linea-con" d="M340 570 L420 855 L452 855" fill="none" stroke="${PALETA.cobre}" stroke-width="2.4" stroke-dasharray="7 6" stroke-linecap="round"/>
        <circle class="nodo-con" cx="340" cy="570" r="5" fill="${PALETA.cobre}"/>
      </svg>`;
    const conector = objeto(capas.medio, svgConector, 720, 1280, { sombra: 0 });
    const lineaCon = conector.el.querySelector('.linea-con');
    const nodoCon = conector.el.querySelector('.nodo-con');

    const olla = crearOllaCorte2D(capas.heroe, { semilla: 122 });
    const lupa = crearLupaDetalle(capas.heroe, {
      modo: 'boton_seguridad',
      colorAro: PALETA.cobre,
    });

    const frenteVapor = crearFrenteVapor(capas.frente, {
      color: PALETA.crema,
      cantidad: 14,
      semilla: 122,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.cobre, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.laton, grosor: 5 });

    return {
      fondoTec,
      medioTec,
      conector,
      lineaCon,
      nodoCon,
      olla,
      lupa,
      frenteVapor,
      anillo,
      rayas,
    };
  },
  render(o, t, { ctx, tBomba, duracion, progreso }) {
    const tGolpe = Number.isFinite(tBomba) ? tBomba : duracion * 0.48;
    const pLupa = tramo(t, 0.2, 0.72, ease.back);
    const pDisparo = tramo(t, tGolpe, tGolpe + 0.36, ease.back);
    const pAlivio = tramo(t, tGolpe, tGolpe + 0.55, ease.out);
    const disparado = t >= tGolpe;
    const dtPost = Math.max(0, t - tGolpe);

    // Cámara continua viajando al botón rojo con sacudida breve en el disparo
    const sacudida = disparado ? Math.exp(-dtPost * 5.5) * 0.65 : 0;
    const cam = camaraOlla(12, t, duracion, { tBomba: tGolpe, sacudida });
    const pBtn = cam.aPantalla(PIEZAS.valvulaSeg[0], PIEZAS.valvulaSeg[1]);

    // Fondo con parallax y medio
    o.fondoTec.actualizar(t, { intensidad: disparado ? 1.35 : 0.9, cam });
    o.medioTec.actualizar(t, { op: 1 });

    // Conector punteado que une la posición proyectada del botón rojo con la lupa abajo derecha
    const lupaY = 855 + Math.sin(t * 3.1) * 4;
    o.conector.poner({ x: 360, y: 640, op: pLupa });
    if (o.lineaCon) {
      const codoX = mezcla(pBtn.x, 452, 0.55);
      o.lineaCon.setAttribute(
        'd',
        `M${pBtn.x.toFixed(1)} ${pBtn.y.toFixed(1)} L${codoX.toFixed(1)} ${lupaY.toFixed(1)} L452 ${lupaY.toFixed(1)}`
      );
      o.lineaCon.setAttribute('stroke-dashoffset', (-(t * 36) % 32).toFixed(1));
    }
    if (o.nodoCon) {
      o.nodoCon.setAttribute('cx', pBtn.x.toFixed(1));
      o.nodoCon.setAttribute('cy', pBtn.y.toFixed(1));
    }

    // Olla en el mundo (sin pop)
    const botonBotado = lim(pDisparo) + (disparado ? 0.04 * Math.sin(t * 10) : 0);
    const abombar = mezcla(0.9, 0.1, pAlivio);
    const vibTapa = mezcla(0.75, 0.18, pAlivio);
    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 1.0,
      nivelAgua: 0.56,
      hervor: 0.95,
      empaque: 1,
      pestanas: 1,
      vaporInterno: mezcla(1.0, 0.45, pAlivio),
      valvulaReg: 1,
      pesoBaila: 0,
      obstruccion: 1,
      valvulaSeg: 1,
      botonBotado: lim(botonBotado),
      abombar,
      vibrarTapa: vibTapa,
    });

    // Lupa circular pura a la derecha abajo (x: 545, y: 855) sincronizada con el disparo del botón
    const respLupa = 1 + 0.025 * Math.sin(t * 4.2);
    aplicarEntrada2D(o.lupa.obj, pLupa, {
      tipo: 'pop',
      x: 545,
      y: lupaY,
      s: respLupa,
    });
    o.lupa.actualizar(t, lim(pDisparo));

    // Frente: vapor subiendo + anillo sobre el botón proyectado y rayas en lupa
    o.frenteVapor.actualizar(t, { intensidad: disparado ? 1.5 : 0.75 });
    o.anillo.poner(t, tGolpe, { x: pBtn.x, y: pBtn.y, r0: 36, r1: 210, dur: 0.36, col: PALETA.cobre });
    o.rayas.poner(t, tGolpe, { x: 545, y: lupaY, r0: 56, r1: 185, largo: 32, dur: 0.3, col: PALETA.laton });

    // FX de pantalla: flash + líneas de impacto sobre el botón rojo en tBomba
    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();
    const pBomba = duracion > 0 ? tGolpe / duracion : 0.48;
    fx.flash(progreso, { inicio: pBomba, duracion: 0.08, intensidad: 0.36, color: PALETA.crema });
    fx.lineasImpacto(progreso, {
      inicio: pBomba,
      duracion: 0.22,
      cantidad: 12,
      color: 'rgba(232, 93, 63, 0.32)',
      centro: [pBtn.x, pBtn.y],
      intensidad: 0.9,
    });
  },
});
