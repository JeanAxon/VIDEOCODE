// Beat 01 — «SI MUERES DEBIENDO TU CASA» ★ ESTRELLA · Acto 1 gancho.
// Frame 0 descubierto: casita, contador $480,000 EJEMPLO con barra viva y botón rosa polvoso.
import {
  crearBeat, C, crearCasita, crearCajaBoton,
  crearContadorDeuda, crearSiluetaFamilia, crearSello,
} from '../utileria/casita.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearAnillo, crearParticulas, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat01 = crearBeat(1, {
  construir(esc, ctx) {
    const { medio, heroe, frente } = esc.capas;
    const contador = crearContadorDeuda(medio);
    const casita = crearCasita(heroe, { rotulo: 'TU CASA' });
    const familia = crearSiluetaFamilia(frente, { conRecuerdo: true });
    const boton = crearCajaBoton(heroe, { color: C.rosa, rotulo: 'AUTOSEGURO' });
    const sello = crearSello(frente, { texto: 'SE CANCELA', color: C.nopal, ancho: 320 });
    const anillo = crearAnillo(frente, { color: C.nopal, grosor: 7 });
    const confeti = crearParticulas(frente, 12, 'cuadro', { colores: [C.nopal, C.amarillo, C.rosa, C.turquesa] });
    const fx = crearFXPantalla(null, { ctx });
    return { contador, casita, familia, boton, sello, anillo, confeti, fx };
  },
  render(o, t, { A, sfx, tBomba }) {
    const dur = A.duracion || 5.4;
    const tPing = sfx('alerta_ping', Math.min(dur - 0.8, tBomba + 1.2));

    // Fotograma 0 poblado y limpio: casita, contador y botón visibles desde el instante 0
    const respira = 1 + 0.015 * Math.sin(t * 2.8);
    o.casita.poner({ x: 245, y: 605, s: 0.90 * respira, r: Math.sin(t * 1.5) * 0.6 });
    o.casita.animo(t >= tBomba ? 'libre' : 'calma');

    // Familia al frente-abajo (sin quedar tapada por la casita); silueta punteada se desvanece
    o.familia.poner({ x: 230, y: 785, s: 0.66 });
    o.familia.recuerdo(1 - tramo(t, 0.15, 1.4, ease.out));

    // Contador con barra viva baja a $0 en tBomba ("cancela")
    const qBaja = tramo(t, tBomba - 0.15, tBomba + 0.40, ease.out);
    o.contador.poner({ x: 360, y: 405, s: 0.94 });
    o.contador.valor(mezcla(480000, 0, qBaja));

    // Botón rosa polvoso; al final parpadea y se quiebra ligeramente en "alguien la pide"
    const parpadeo = t >= tPing - 0.25 ? 0.5 + 0.5 * Math.sin((t - tPing) * 14) : 0;
    o.boton.poner({ x: 545, y: 615, s: 0.88 + parpadeo * 0.06 });
    o.boton.polvo(0.85 * (1 - parpadeo * 0.7));
    o.boton.luz(parpadeo > 0.6 ? 1 : 0);

    // Sello, anillo, partículas y flash en tBomba
    const qS = tramo(t, tBomba - 0.04, tBomba + 0.22, ease.back);
    o.sello.poner({ x: 360, y: 535, s: mezcla(1.4, 0.95, qS), r: -10, op: qS > 0.02 ? 1 : 0 });
    o.anillo.poner(t, tBomba, { x: 360, y: 535, r0: 50, r1: 230, dur: 0.35, col: C.nopal });
    o.confeti.poner(t, tBomba, { x: 360, y: 535, r: 220, dur: 0.8 });
    o.fx.flash(t / dur, { inicio: Math.max(0, (tBomba - 0.04) / dur), duracion: 0.06 });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.05, 1.0],
    rot: [0.4, -0.4],
    punch: [{ t: tBomba, amp: 0.08 }],
  }),
});
