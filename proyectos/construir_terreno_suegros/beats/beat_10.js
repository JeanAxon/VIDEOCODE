// beat_10 — «PRESTADO» · Papel 2D Cinético (beatLadrillo + escena propia + ANCLAS)
// GUION: "Y miles construyen así, por no incomodar a la familia. Dime algo... ¿conoces a alguien construyendo en terreno prestado?"
// Fase A: 3 personajes (pareja, hermano, amigo) entran con un ladrillo cada uno y signos de duda.
// Fase B (PRESTADO): foco dorado sobre el personaje central + cartel «¿TERRENO PRESTADO?».
// Fase C: las dudas flotan y el foco respira hasta el final.
// Elementos nombrados: alguien construyendo, terreno prestado.
import { C, T_BOMBA, beatLadrillo, tiemposDe, tramo, ease, mezcla, clamp01, texto, svgObj } from '../utileria/ladrillos_base.js';
import { construirEscena, animarEscena } from '../utileria/escenaBeat.js';
import { crearPersonajeObra, crearLadrillo, crearFocoTeatro, crearCartelJardin } from '../utileria/ladrillos_props.js';

export const beat10 = beatLadrillo(10, {
  semilla: 10,
  fondo: C.grisCemento,
  construir({ capas, sincro }) {
    const esc = construirEscena(capas, {
      numero: 10,
      prop: (p) => crearPersonajeObra(p, { casco: true, camisa: C.azulLey }),
      etiqueta: 'PRESTADO',
      semilla: 10,
    });
    const hermano = crearPersonajeObra(capas.heroe, { casco: true, camisa: C.terracota });
    const amigo = crearPersonajeObra(capas.heroe, { casco: true, camisa: C.verde });
    const ladrillos = [0, 1, 2].map(() => crearLadrillo(capas.heroe));
    const dudas = [0, 1, 2].map(() => svgObj(capas.heroe, 60, 80, texto(30, 56, '?', { fs: 64, color: C.rojo }), { sombra: 4 }));
    const foco = crearFocoTeatro(capas.frente);
    const cartel = crearCartelJardin(capas.frente, { texto: '¿TERRENO PRESTADO?', color: C.rojo, fs: 24, w: 420, h: 150 });
    return {
      ...esc,
      pareja: esc.elemento,
      hermano,
      amigo,
      ladrillos,
      dudas,
      foco,
      cartel,
      tB: T_BOMBA[10],
      T: tiemposDe(sincro, {
        dime: ['Dime', 3.47], algo: ['algo...', 3.79], conoces: ['¿conoces', 4.83], alguien: ['alguien', 5.35],
        terreno: ['terreno', 6.23], prestado: ['prestado?', 6.49],
      }),
    };
  },
  render(o, t, ctx) {
    const tBomba = Number.isFinite(ctx && ctx.tBomba) ? ctx.tBomba : T_BOMBA[10];
    const duracion = Number.isFinite(ctx && ctx.duracion) ? ctx.duracion : 7.3667;
    const T = o.T;
    o.fondo.actualizar(t);
    o.motas.poner(t);
    animarEscena(o, t, { tBomba, duracion, x: 360, y: 650 });

    // Los dos personajes laterales entran escalonados con su ladrillo y su duda.
    [o.hermano, o.amigo].forEach((p, i) => {
      const idx = i + 1;
      const x = idx === 1 ? 250 : 470;
      const ent = clamp01(tramo(t, 0, 0.5 + idx * 0.18, ease.lineal));
      const dy = (1 - ent) * 55;
      p.gesto('construye');
      p.poner({ x, y: 650 + dy + Math.sin(t * 2.1 + idx) * 3, s: 0.6 * Math.max(0.01, ent), r: Math.sin(t * 1.6 + idx) * 1.5 });
      o.ladrillos[idx].poner({ x, y: 540 + dy + Math.sin(t * 2.1 + idx) * 3, s: 0.55 * Math.max(0.01, ent), r: Math.sin(t * 3 + idx) * 4 });
      o.dudas[idx].poner({
        x, y: 460 + dy + Math.sin(t * 2.7 + idx * 2) * 6,
        s: 0.8 * Math.max(0.01, ent) + 0.2 * Math.sin(t * 4 + idx),
        r: Math.sin(t * 5 + idx) * 8,
        op: (0.6 + 0.4 * Math.sin(t * 3 + idx)) * Math.max(0.01, ent),
      });
    });

    // Ladrillo y duda del personaje central (animado por animarEscena como elemento).
    o.ladrillos[1].poner({ x: 360, y: 540 + Math.sin(t * 2.1) * 3, s: 0.55, r: Math.sin(t * 3) * 4 });
    o.dudas[1].poner({
      x: 360, y: 460 + Math.sin(t * 2.7) * 6,
      s: 0.8 + 0.2 * Math.sin(t * 4),
      r: Math.sin(t * 5) * 8,
      op: 0.6 + 0.4 * Math.sin(t * 3),
    });

    // Fase B: foco dorado sobre el personaje central y el cartel de la duda.
    const qFoco = 0.6 + 0.4 * Math.sin(Math.max(0, t - tBomba) * 10);
    o.foco.poner({ x: 360, y: 380, s: 0.7 + 0.15 * qFoco });
    const qCartel = tramo(t, tBomba, tBomba + 0.6, ease.lineal);
    o.cartel.poner({
      x: 360,
      y: 770,
      s: clamp01(qCartel * 3),
      r: -4 + 4 * qCartel,
      op: clamp01(qCartel * 2.5),
    });
    o.flash.poner(t, tBomba, { dur: 0.2, max: 0.35 });
    o.impacto.golpear(t, tBomba, { x: 360, y: 650, radio: 260 });
  },
});
