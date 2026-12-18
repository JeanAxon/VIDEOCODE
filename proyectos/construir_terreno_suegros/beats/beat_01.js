// beat_01 — «TERRENO DE TUS SUEGROS» ★ ESTRELLA · LOS LADRILLOS SIN NOMBRE
// GUION: "El día que construyes en el terreno de tus suegros, aunque pagues cada ladrillo, la ley dice: no es tuya."
// Fase A: la casa ya está terminada en el fotograma 0; la grúa se yergue desde el suelo, las luces se encienden
// con las palabras y las monedas saltan en «pagues cada ladrillo». Fase B (TUYA): el gancho izaje la casa entera
// y cae la etiqueta PROPIEDAD DEL TERRENO. Fase C: la casa queda colgada, balanceándose.
import {
  C,
  T_BOMBA,
  beatLadrillo,
  poblarFondoObra,
  crearFlash,
  crearImpacto,
  crearMotas,
  crearParticulas,
  linea,
  svgObj,
  clamp01,
  ease,
  tramo,
  mezcla,
  temblor,
  tiemposDe,
} from '../utileria/ladrillos_base.js';
import { crearCasaLadrillos, crearGruaEscritura, crearEtiqueta } from '../utileria/ladrillos_props.js';

const Y_SUELO = 806;
const S_CASA = 0.82;
const Y_CASA = Y_SUELO - 177 * S_CASA; // el césped propio de la casa coincide con el suelo de la escena
const Y_CIMA = Y_CASA - 219 * S_CASA; // punta del techo
const Y_ALERO = Y_CASA - 105 * S_CASA; // borde inferior del techo
const X_ALERO = 208 * S_CASA;
const Y_PLUMA = 322; // centro de la pluma (ocupa 306–338, justo debajo de la etiqueta bomba)
const S_GANCHO = 0.7;
const GANCHO_SUP = 86 * S_GANCHO; // del centro del gancho al borde superior de la escritura
const GANCHO_INF = 39 * S_GANCHO; // del centro a la punta del gancho
const Y_REPOSO = Y_PLUMA + 16 + GANCHO_SUP + 4; // gancho recogido bajo la pluma
const Y_ENGA = Y_CIMA + 3 - GANCHO_INF; // punta del gancho en la punta del techo
const IZAJE = 50; // deja la escritura a 9 px de la pluma

const setLinea = (nodo, x1, y1, x2, y2) => {
  nodo.setAttribute('x1', x1.toFixed(1));
  nodo.setAttribute('y1', y1.toFixed(1));
  nodo.setAttribute('x2', x2.toFixed(1));
  nodo.setAttribute('y2', y2.toFixed(1));
};

export const beat01 = beatLadrillo(1, {
  camara: { pullBack: true, zoom: [1.0, 1.05], sacudidas: [[T_BOMBA[1], 0.34, 6]] },
  construir({ capas, sincro }) {
    const fondo = poblarFondoObra(capas, { tono: 'oscuro', ySuelo: Y_SUELO });
    const casa = crearCasaLadrillos(capas.heroe);
    const eslingas = svgObj(
      capas.heroe,
      720,
      1280,
      linea(0, 0, 0, 0, C.tinta, { ancho: 5, p: 'izq' }) + linea(0, 0, 0, 0, C.tinta, { ancho: 5, p: 'der' }),
      { sombra: 0 }
    );
    const grua = crearGruaEscritura(capas.heroe);
    const etiqueta = crearEtiqueta(capas.heroe, 'PROPIEDAD DEL TERRENO', { fs: 24, fondo: C.rojo, color: C.blanco });
    const motas = crearMotas(capas.frente, 9, {
      colores: [C.amarillo, C.blanco], forma: 'cuadro', tam: 7, vel: 22, zona: { x0: 60, x1: 660, y0: 380, y1: 840 }, semilla: 3,
    });
    const monedas = [11, 23, 37].map((semilla) => ({ semilla, p: crearParticulas(capas.frente, 7, 'moneda') }));
    const coloresPolvo = [C.cemento, C.blanco, '#B08C58'];
    const polvo = [
      { a: [Math.PI * 1.02, Math.PI * 1.25], p: crearParticulas(capas.frente, 8, 'cuadro', { colores: coloresPolvo }) },
      { a: [-Math.PI * 0.25, -Math.PI * 0.02], p: crearParticulas(capas.frente, 8, 'cuadro', { colores: coloresPolvo }) },
    ];
    const impacto = crearImpacto(capas.frente, { color: C.amarillo, chispas: [C.amarillo, C.blanco, C.terracota], n: 10 });
    const flash = crearFlash(capas.frente, C.blanco);
    return {
      fondo, casa, eslingas, grua, etiqueta, motas, monedas, polvo, impacto, flash,
      tB: T_BOMBA[1],
      T: tiemposDe(sincro, {
        construyes: ['construyes', 0.53], terreno: ['terreno', 1.35], suegros: ['suegros', 1.87],
        pagues: ['pagues', 2.53], cada: ['cada ladrillo', 2.89], ladrillo: ['ladrillo', 3.03],
      }),
    };
  },
  render(o, t) {
    const { tB, T } = o;
    o.fondo.actualizar(t);
    o.motas.poner(t);

    // Casa completa desde el fotograma 0; las luces se encienden parpadeando con las palabras.
    o.casa.apilarLadrillos(1);
    const luz = (t0) => {
      const q = tramo(t, t0, t0 + 0.1, ease.lineal);
      return q * mezcla(0.55 + 0.45 * Math.sin(t * 41), 1, tramo(t, t0 + 0.25, t0 + 0.5, ease.lineal));
    };
    o.casa.luz('piso2', luz(T.construyes));
    o.casa.luz('izq', luz(T.terreno));
    o.casa.luz('der', luz(T.suegros));

    // Grúa: la torre crece desde el suelo y arrastra la pluma; después el gancho baja hasta el techo.
    const crece = ease.out(tramo(t, 0.3, 1.5, ease.lineal));
    const cimaTorre = mezcla(Y_SUELO, Y_PLUMA - 16, crece);
    const { P } = o.grua;
    P.torre.poner({
      x: 626,
      y: (cimaTorre + Y_SUELO) / 2,
      sx: 0.92,
      sy: Math.max(0.01, (Y_SUELO - cimaTorre) / 300),
      op: clamp01(crece * 4),
    });
    P.pluma.poner({ x: 336, y: cimaTorre + 16, s: 0.92, op: clamp01(crece * 3) });

    const izaje = IZAJE * ease.out(tramo(t, tB, tB + 0.5, ease.lineal));
    const enganche = ease.inOut(tramo(t, 2.3, 3.6, ease.lineal));
    const tensa = tramo(t, 3.9, tB, ease.lineal); // pausa dramática: la grúa cruje cada vez más
    const crujido = Math.sin(t * 31) * tensa;
    const balanceo = tramo(t, tB + 0.2, tB + 0.5, ease.lineal);
    const ang = balanceo * 1.6 * Math.sin((t - tB) * 5.2);
    const dx = ang * 2.6;
    const hy = mezcla(Y_REPOSO, Y_ENGA, enganche) - izaje + crujido;
    const opGancho = clamp01((crece - 0.55) * 3);
    P.gancho.poner({ x: 350 + dx, y: hy, s: S_GANCHO, r: ang, op: opGancho });
    const cable = o.grua.q('[data-p="cable"]');
    cable.setAttribute('x1', '350');
    cable.setAttribute('x2', (350 + dx).toFixed(1));
    cable.setAttribute('y1', (cimaTorre + 31).toFixed(1));
    cable.setAttribute('y2', (hy - GANCHO_SUP).toFixed(1));
    cable.setAttribute('opacity', opGancho.toFixed(3));

    // La casa entera (sin su parcela de césped) se separa del suelo con el izaje.
    const golpe = temblor(t, tB, { dur: 0.34, amp: 3 });
    o.casa.poner({ x: 360, y: Y_CASA, s: S_CASA });
    o.casa.P.entera.poner({
      x: 260 + dx / S_CASA,
      y: 213 - (izaje + golpe.y) / S_CASA + crujido * 0.4,
      r: ang + golpe.r,
    });

    // Eslingas: desde el gancho a ambos aleros, se despliegan al enganchar.
    const qEs = ease.out(tramo(t, 3.6, 3.95, ease.lineal));
    if (qEs <= 0.002) {
      o.eslingas.poner({ op: 0 });
    } else {
      const x0 = 360 + dx;
      const y0 = hy + 10;
      const y1 = mezcla(y0, Y_ALERO - izaje, qEs);
      setLinea(o.eslingas.q('[data-p="izq"]'), x0, y0, mezcla(x0, 360 - X_ALERO, qEs), y1);
      setLinea(o.eslingas.q('[data-p="der"]'), x0, y0, mezcla(x0, 360 + X_ALERO, qEs), y1);
      o.eslingas.poner({ x: 360, y: 640, op: clamp01(qEs * 3) });
    }

    // «aunque pagues cada ladrillo»: las monedas saltan del techo.
    [[T.pagues, 0], [T.cada, 1], [T.ladrillo, 2]].forEach(([t0, i]) => {
      o.monedas[i].p.poner(t, t0, {
        origen: { x: 360, y: Y_ALERO + 24 }, vel: [220, 420], ang: [-Math.PI * 0.85, -Math.PI * 0.15], g: 720, vida: 0.75,
        semilla: o.monedas[i].semilla,
      });
    });

    // Bomba: destello, onda de choque y polvo en la base; cae la etiqueta del dueño del terreno.
    o.flash.poner(t, tB, { dur: 0.22, max: 0.5 });
    o.impacto.golpear(t, tB, { x: 360, y: Y_CIMA - 10, radio: 230 });
    o.polvo.forEach((n) =>
      n.p.poner(t, tB, { origen: { x: 360, y: Y_SUELO - 4 }, vel: [120, 300], ang: n.a, g: 200, vida: 0.7, semilla: 5, escala: 1.3 })
    );
    const qEt = tramo(t, tB + 0.05, tB + 0.6, ease.lineal);
    o.etiqueta.poner({
      x: 360 + dx,
      y: mezcla(-120, Y_ALERO + 40 - izaje, ease.rebote(qEt)),
      r: -4 * qEt + ang,
      op: clamp01(qEt * 5),
    });
  },
});
