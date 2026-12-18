// beat_04 — «EL EMPAQUE» · Acto 2 (Plano secuencia continuo · Zoom al borde de goma)
// GUION: "Entonces cambias la tapa por una que traba con pestañas de acero y le metes un aro grueso de goma por toda la orilla. Ese es el empaque."
import { ease, tramo, mezcla, crearAnillo, crearRayas, componerBeatPapel2D } from '@libreria/papel2d/index.js';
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

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('EL EMPAQUE', { palabraAcento: 'EMPAQUE', colorAcento: PALETA.petroleo }),
  bomba: false,
  subtitulos: false,
  camara: false,
  transicion: false,
  semilla: 44,
  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 44);
    const medio = poblarMedioTecnico(capas.medio, {
      etiqueta: 'SELLADO HERMÉTICO · PIEZA #1',
      color: PALETA.petroleo,
      alerta: false,
    });
    const olla = crearOllaCorte2D(capas.heroe, { semilla: 4 });
    const lupa = crearLupaDetalle(capas.heroe, {
      titulo: 'ARO DE GOMA',
      modo: 'empaque',
      colorAro: PALETA.petroleo,
    });
    const vaporFrente = crearFrenteVapor(capas.frente, {
      color: PALETA.aguaClara,
      cantidad: 9,
      semilla: 44,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.petroleo, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 8, color: PALETA.aguaClara, grosor: 5 });
    return { fondo, medio, olla, lupa, vaporFrente, anillo, rayas };
  },
  render(o, t, { ctx, tBomba, progreso, duracion }) {
    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();

    const tSello = Math.max(1.0, Math.min(tBomba, duracion * 0.65));
    const pSello = tSello / Math.max(0.1, duracion);
    const cam = camaraOlla(4, t, duracion, { tBomba: tSello, punch: 0.05 });

    // Fase A: la tapa asienta y aparecen las pestañas de acero trabando
    const qTapa = tramo(t, 0.12, Math.max(0.75, tSello - 0.25), ease.out);
    const qPestanas = tramo(t, 0.35, Math.max(0.95, tSello - 0.12), ease.back);
    const qLupa = tramo(t, 0.22, 0.72, ease.back);

    // Fase B: empaque activo en tBomba, lupa comprime el aro de goma + flash
    const qEmpaque = tramo(t, tSello - 0.08, tSello + 0.24, ease.back);
    const qComprime = tramo(t, tSello, tSello + 0.42, ease.out);

    // Fase C: sello firme, lupa pulsa sutilmente y vapor queda retenido adentro
    const qVaporInt = tramo(t, tSello + 0.12, duracion * 0.94, ease.out);
    const pulsoLupa = t >= tSello ? Math.sin((t - tSello) * 3.8) * 0.032 : 0;

    o.fondo.actualizar(t, { intensidad: 0.95 + qVaporInt * 0.2, cam });
    o.medio.actualizar(t, { op: 1, alerta: false });

    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 0.95 + Math.sin(t * 9) * 0.06,
      nivelAgua: 0.62,
      hervor: 0.72,
      desfaseTapaY: mezcla(-26, 0, qTapa),
      pestanas: qPestanas,
      empaque: qEmpaque,
      vaporInterno: mezcla(0.08, 0.76, qVaporInt),
      fugaLateral: 0,
    });

    // Lupa circular pura en esquina superior derecha limpia (sin texto pequeño)
    aplicarEntrada2D(o.lupa.obj, qLupa, {
      tipo: 'pop',
      x: 560,
      y: 380 + Math.sin(t * 2.7) * 5,
      s: 0.86 + pulsoLupa,
      r: Math.sin(t * 2.1) * 1.4,
    });
    o.lupa.actualizar(t, qComprime);

    const pBorde = cam.aPantalla(PIEZAS.empaqueIzq[0], PIEZAS.empaqueIzq[1]);
    o.vaporFrente.actualizar(t, { intensidad: 0.85 });
    o.anillo.poner(t, tSello, { x: pBorde.x, y: pBorde.y, r0: 44, r1: 190, dur: 0.34, col: PALETA.aguaClara });
    o.rayas.poner(t, tSello, { x: pBorde.x, y: pBorde.y, r0: 72, r1: 196, largo: 28, dur: 0.28, col: PALETA.petroleo });

    fx.flash(progreso, { inicio: pSello, duracion: 0.06, intensidad: 0.2, color: PALETA.aguaClara });
  },
});
