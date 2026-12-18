// beat_15 — «PAZ» · Papel 2D Cinético (beatLadrillo + escena propia + ANCLAS)
// GUION: "Ponerlo por escrito no es desconfiar de tus suegros. Es cuidar la paz de la familia."
// Fase A: escritura verde aparece; suegro y pareja se colocan a cada lado.
// Fase B (PAZ): las manos se estrechan sobre la escritura y brota el corazón verde PAZ.
// Fase C: el corazón late y la casita se ilumina hasta el final.
// Elementos nombrados: escrito, suegros, familia, paz.
import { C, T_BOMBA, beatLadrillo, tiemposDe, tramo, ease, mezcla, clamp01, rect, texto, poligono, svgObj } from '../utileria/ladrillos_base.js';
import { construirEscena, animarEscena } from '../utileria/escenaBeat.js';
import { crearPersonajeObra, crearEscrituraNotarial, crearSello, crearEtiqueta } from '../utileria/ladrillos_props.js';

export const beat15 = beatLadrillo(15, {
  semilla: 15,
  fondo: C.cremaDorado,
  construir({ capas, sincro }) {
    const esc = construirEscena(capas, {
      numero: 15,
      prop: (p) => crearEscrituraNotarial(p, { color: C.verde }),
      etiqueta: 'PAZ',
      semilla: 15,
    });
    const suegro = crearPersonajeObra(capas.heroe, { casco: false, camisa: C.terracota });
    const pareja = crearPersonajeObra(capas.heroe, { casco: false, camisa: C.azulLey });
    const corazon = crearSello(capas.frente, { texto: 'PAZ', color: C.verde, d: 150, check: true });
    const casita = svgObj(
      capas.heroe,
      90,
      110,
      rect(24, 40, 42, 50, C.terracota, { rx: 4 }) +
        poligono([[12, 40], [45, 14], [78, 40]], C.techo) +
        rect(32, 62, 12, 20, C.vidrio, { trazo: 0, p: 'ventana1', extra: 'opacity="0"' }) +
        rect(50, 62, 12, 20, C.vidrio, { trazo: 0, p: 'ventana2', extra: 'opacity="0"' }),
      { sombra: 4 }
    );
    const v1 = casita.svg.querySelector('[data-p="ventana1"]');
    const v2 = casita.svg.querySelector('[data-p="ventana2"]');
    const manoIzq = svgObj(capas.heroe, 1, 1, '<line data-p="manoIzq"/>', { sombra: 0 }).svg.querySelector('line');
    const manoDer = svgObj(capas.heroe, 1, 1, '<line data-p="manoDer"/>', { sombra: 0 }).svg.querySelector('line');
    [manoIzq, manoDer].forEach((l) => {
      l.setAttribute('stroke', C.tinta);
      l.setAttribute('stroke-width', '10');
      l.setAttribute('stroke-linecap', 'round');
      l.setAttribute('fill', 'none');
    });
    return {
      ...esc,
      escritura: esc.elemento,
      suegro,
      pareja,
      corazon,
      casita,
      v1,
      v2,
      manoIzq,
      manoDer,
      tB: T_BOMBA[15],
      T: tiemposDe(sincro, {
        escrito: ['escrito', 0.97], suegros: ['suegros.', 2.71], familia: ['familia.', 4.29],
      }),
    };
  },
  render(o, t, ctx) {
    const tBomba = Number.isFinite(ctx && ctx.tBomba) ? ctx.tBomba : T_BOMBA[15];
    const duracion = Number.isFinite(ctx && ctx.duracion) ? ctx.duracion : 4.8;
    o.fondo.actualizar(t);
    o.motas.poner(t);
    animarEscena(o, t, { tBomba, duracion, x: 360, y: 500 });

    // Los dos personajes se colocan a cada lado de la escritura.
    const entS = clamp01(tramo(t, 0, 0.6, ease.lineal));
    const entP = clamp01(tramo(t, 0.25, 0.85, ease.lineal));
    o.suegro.gesto('calma');
    o.pareja.gesto('calma');
    o.suegro.poner({ x: 250, y: 750 + (1 - entS) * 70, s: 0.6 * Math.max(0.01, entS), r: Math.sin(t * 2) * 1.5 });
    o.pareja.poner({ x: 470, y: 750 + (1 - entP) * 70, sx: -0.6 * Math.max(0.01, entP), sy: 0.6 * Math.max(0.01, entP), r: Math.sin(t * 2 + 1) * 1.5 });

    // Manos que se estrechan sobre la escritura en la bomba.
    const qManos = clamp01(tramo(t, tBomba - 0.1, tBomba + 0.5, ease.lineal));
    const mx = 360;
    const my = 615;
    const L = Math.hypot(mx - 290, my - 650);
    const angIzq = (Math.atan2(my - 650, mx - 290) * 180) / Math.PI;
    const angDer = (Math.atan2(my - 650, mx - 430) * 180) / Math.PI;
    o.manoIzq.setAttribute('x1', '290'); o.manoIzq.setAttribute('y1', '650');
    o.manoIzq.setAttribute('x2', (290 + Math.cos((angIzq * Math.PI) / 180) * L * qManos).toFixed(1));
    o.manoIzq.setAttribute('y2', (650 + Math.sin((angIzq * Math.PI) / 180) * L * qManos).toFixed(1));
    o.manoDer.setAttribute('x1', '430'); o.manoDer.setAttribute('y1', '650');
    o.manoDer.setAttribute('x2', (430 + Math.cos((angDer * Math.PI) / 180) * L * qManos).toFixed(1));
    o.manoDer.setAttribute('y2', (650 + Math.sin((angDer * Math.PI) / 180) * L * qManos).toFixed(1));

    // Fase B: corazón verde PAZ.
    const qCorazon = tramo(t, tBomba, tBomba + 0.6, ease.lineal);
    o.corazon.poner({ x: 360, y: 370, s: clamp01(qCorazon * 2.5), r: -5 * qCorazon, op: clamp01(qCorazon * 3) });

    // Fase C: ventanas de la casita se encienden cálidas.
    const qLuz = tramo(t, tBomba + 0.2, duracion, ease.lineal);
    const brillo = 0.4 + 0.6 * qLuz + 0.2 * Math.sin(t * 6);
    o.v1.setAttribute('opacity', clamp01(brillo).toFixed(3));
    o.v2.setAttribute('opacity', clamp01(brillo).toFixed(3));
    o.casita.poner({ x: 630, y: 810, s: 0.55 + 0.05 * Math.sin(t * 2) });

    o.flash.poner(t, tBomba, { dur: 0.2, max: 0.35 });
    o.impacto.golpear(t, tBomba, { x: 360, y: 500, radio: 240 });
  },
});
