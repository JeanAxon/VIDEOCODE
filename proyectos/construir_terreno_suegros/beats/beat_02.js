// beat_02 — «LO QUE DICE LA LEY» · LOS LADRILLOS SIN NOMBRE
// GUION: "Te dicen con cariño: construye aquí arriba, esto es tuyo. Pero en el registro público, todo lo pegado al suelo es del dueño del terreno."
// Fase A: los suegros señalan el 2º piso entre corazones y llaves; el 2º piso se tiñe de verde y recibe la etiqueta TUYO.
// «Pero»: cae la etiqueta, llega el libro del REGISTRO PÚBLICO con su sello y suben raíces rojas del subsuelo.
// Fase B (TERRENO): las raíces envuelven el 2º piso y lo tiñen de gris. Fase C: una lupa recorre el registro.
import {
  C,
  T_BOMBA,
  beatLadrillo,
  poblarFondoObra,
  crearFlash,
  crearImpacto,
  crearMotas,
  crearParticulas,
  crearVelo,
  linea,
  path,
  poligono,
  rect,
  circ,
  svgObj,
  clamp01,
  ease,
  tramo,
  mezcla,
  mezclaColor,
  tiemposDe,
} from '../utileria/ladrillos_base.js';
import { crearCasaLadrillos, crearPersonajeObra, crearLlave, crearEtiqueta, crearMoneda } from '../utileria/ladrillos_props.js';

const Y_SUELO = 760;
const S_CASA = 0.82;
const Y_CASA = Y_SUELO - 177 * S_CASA;
const Y_PISO2 = Y_CASA - 46 * S_CASA; // centro del 2º piso
const Y_PERSONAJE = Y_SUELO - 134 * 0.6; // pies de los suegros sobre el suelo
const Y_LIBRO = 806;

// Raíces de tinta roja que suben del subsuelo y envuelven el 2º piso (coordenadas de pantalla).
const RAICES = [
  'M118 870 C104 780 152 712 136 634 C124 574 160 528 206 500',
  'M196 878 C208 812 172 748 206 684 C228 640 232 596 254 566',
  'M528 878 C516 812 552 748 518 684 C496 640 492 596 470 566',
  'M606 870 C620 780 572 712 588 634 C600 574 564 528 518 500',
  'M300 886 C290 838 330 812 318 776',
  'M424 886 C434 838 394 812 406 776',
];

export const beat02 = beatLadrillo(2, {
  camara: { pan: [[-18, 0], [18, 0]], sacudidas: [[T_BOMBA[2], 0.34, 6]] },
  construir({ capas, sincro }) {
    const fondo = poblarFondoObra(capas, { ySuelo: Y_SUELO, barrio: false });
    const casa = crearCasaLadrillos(capas.medio);
    const libro = svgObj(
      capas.heroe,
      440,
      72,
      rect(8, 16, 424, 50, C.azulLey, { rx: 8 }) +
        rect(26, 6, 388, 20, C.blanco, { rx: 4 }) +
        [0, 1, 2, 3].map((i) => linea(56 + i * 92, 13, 112 + i * 92, 13, '#C3CAD4', { ancho: 3 })).join(''),
      { sombra: 6 }
    );
    const raices = svgObj(
      capas.heroe,
      720,
      1280,
      RAICES.map((d, i) => path(d, 'none', { trazo: 8, stroke: C.rojo, p: `raiz${i}` })).join(''),
      { sombra: 0 }
    );
    const nodosRaiz = raices.qa('[data-p^="raiz"]');
    nodosRaiz.forEach((n) => {
      const largo = Math.ceil(n.getTotalLength());
      n.dataset.largo = String(largo);
      n.setAttribute('stroke-dasharray', String(largo));
    });
    const lupa = svgObj(
      capas.heroe,
      150,
      150,
      circ(58, 58, 44, C.vidrio, { trazo: 7, extra: 'fill-opacity="0.62"' }) +
        linea(92, 92, 134, 134, C.tinta, { ancho: 16 }) +
        path('M34 46 q12 -14 26 -8', 'none', { trazo: 4, stroke: C.blanco }),
      { sombra: 5 }
    );
    const flecha = svgObj(
      capas.heroe,
      720,
      1280,
      path('M236 700 C190 650 190 596 236 546', 'none', {
        trazo: 13, stroke: C.amarillo, p: 'asto', extra: 'stroke-dasharray="260" stroke-dashoffset="260"',
      }) + poligono([[206, 556], [266, 556], [236, 512]], C.amarillo, { p: 'punta', extra: 'opacity="0"' }),
      { sombra: 4 }
    );
    const corazones = [0, 1, 2, 3].map(() =>
      svgObj(
        capas.heroe,
        60,
        56,
        path('M30 50 C6 32 2 12 16 7 C24 4 29 10 30 14 C31 10 36 4 44 7 C58 12 54 32 30 50 Z', C.rojo, { trazo: 4 }),
        { sombra: 3 }
      )
    );
    const etiquetaTuyo = crearEtiqueta(capas.heroe, 'TUYO', { fs: 30, fondo: C.verde, color: C.blanco });
    const selloRegistro = crearEtiqueta(capas.heroe, 'REGISTRO PÚBLICO', { fs: 22, fondo: C.azulLey, color: C.blanco });
    const suegros = [
      crearPersonajeObra(capas.heroe, { casco: false, camisa: C.terracota }),
      crearPersonajeObra(capas.heroe, { casco: false, camisa: C.verde }),
    ];
    const llaves = [0, 1, 2].map(() => crearLlave(capas.heroe));
    const monedas = [0, 1, 2].map(() => crearMoneda(capas.frente));
    const velo = crearVelo(capas.frente, C.tinta);
    const motas = crearMotas(capas.frente, 7, {
      colores: [C.blanco, C.celesteMapa], forma: 'circulo', tam: 8, vel: 14, dir: 1, zona: { x0: 60, x1: 660, y0: 420, y1: 740 }, semilla: 6,
    });
    const polvo = [0, 1].map((i) => ({ i, p: crearParticulas(capas.frente, 7, 'cuadro', { colores: [C.azulLey, C.blanco] }) }));
    const impacto = crearImpacto(capas.frente, { color: C.rojo, chispas: [C.rojo, C.tinta, C.blanco], n: 12 });
    const flash = crearFlash(capas.frente, C.blanco);
    return {
      fondo, casa, libro, raices, nodosRaiz, lupa, flecha, corazones, etiquetaTuyo, selloRegistro, suegros, llaves,
      velo, monedas, motas, polvo, impacto, flash,
      tB: T_BOMBA[2],
      T: tiemposDe(sincro, {
        cariño: ['cariño', 0.49], construye: ['construye', 1.17], arriba: ['arriba', 1.77], esto: ['esto', 2.35],
        tuyo: ['tuyo', 2.71], cada: ['cada', 4.27], mes: ['mes', 4.51], pero: ['Pero', 3.21], registro: ['registro', 3.59],
        todo: ['todo', 4.61],
      }),
    };
  },
  render(o, t, { duracion }) {
    const { tB, T } = o;
    o.fondo.actualizar(t);
    o.motas.poner(t);

    // El 2º piso pasa de terracota a verde («esto es tuyo») y, en la bomba, a gris cemento (TERRENO).
    o.casa.poner({ x: 360, y: Y_CASA, s: S_CASA });
    o.casa.apilarLadrillos(1);
    const verde = tramo(t, T.construye, T.arriba + 0.3, ease.inOut);
    const gris = tramo(t, tB - 0.22, tB + 0.3, ease.inOut);
    o.casa.teñir(gris > 0 ? 1 : verde, mezclaColor(C.verde, C.cemento, gris));

    // Suegros: felices, señalan el 2º piso; desde el «Pero», cara triste.
    [108, 612].forEach((x, i) => {
      const p = o.suegros[i];
      p.gesto(t < T.pero ? (t < T.construye ? 'feliz' : 'senala') : 'triste');
      if (t >= T.construye && t < T.pero) p.brazos(0, -112);
      p.poner({
        x,
        y: Y_PERSONAJE + Math.sin(t * 3.1 + i * 1.7) * 2,
        sx: (i ? -1 : 1) * 0.6,
        sy: 0.6 * (1 + 0.012 * Math.sin(t * 6.2 + i)),
      });
    });

    // «con cariño»: corazones que suben de cada suegro.
    o.corazones.forEach((c, i) => {
      const u = (((t - T.cariño) / 1.1 + i * 0.26) % 1 + 1) % 1;
      const vivo = t > T.cariño && t < T.pero;
      c.poner({
        x: [118, 602][i % 2] + Math.sin(u * 6.28 + i) * 16,
        y: 610 - u * 150,
        s: 0.55 + 0.35 * Math.sin(u * Math.PI),
        r: Math.sin(u * 5 + i) * 14,
        op: vivo ? Math.sin(u * Math.PI) : 0,
      });
    });

    // «construye aquí arriba»: flecha amarilla que se dibuja hacia el 2º piso.
    const qFlecha = tramo(t, T.construye, T.arriba, ease.lineal);
    o.flecha.q('[data-p="asto"]').setAttribute('stroke-dashoffset', (260 * (1 - qFlecha)).toFixed(1));
    o.flecha.q('[data-p="punta"]').setAttribute('opacity', qFlecha > 0.8 ? '1' : '0');
    o.flecha.poner({ x: 360, y: 640, op: clamp01(qFlecha * 3) * (1 - tramo(t, T.pero - 0.1, T.pero + 0.2, ease.lineal)) });

    // «esto es tuyo»: llaves flotando y etiqueta TUYO; con el «Pero» todo cae.
    const qLlave = ease.back(tramo(t, T.esto, T.tuyo + 0.1, ease.lineal));
    const caeLlave = tramo(t, T.pero, T.pero + 0.5, ease.lineal);
    o.llaves.forEach((ll, i) => {
      if (qLlave <= 0.01 || caeLlave >= 1) return ll.poner({ op: 0 });
      ll.poner({
        x: [250, 360, 470][i],
        y: [480, 452, 484][i] + Math.sin(t * 2.6 + i * 2.1) * 9 + caeLlave * 90 * (1 + i * 0.3),
        r: (i - 1) * 14 + Math.sin(t * 1.8 + i) * 6 + caeLlave * 80,
        s: 0.3 * Math.max(0.01, qLlave),
        op: clamp01(qLlave * 1.5) * (1 - caeLlave),
      });
    });
    const qTag = ease.back(tramo(t, T.tuyo, T.tuyo + 0.3, ease.lineal));
    const caeTag = tramo(t, T.pero, T.pero + 0.45, ease.in);
    o.etiquetaTuyo.poner({
      x: 360 + caeTag * 60,
      y: 440 + caeTag * 260,
      r: -5 + caeTag * 50,
      s: Math.max(0.01, qTag) * (1 - caeTag * 0.3),
      op: clamp01(qTag) * (1 - caeTag),
    });
    o.velo.poner({ op: 0.1 * tramo(t, T.pero, T.pero + 0.5, ease.lineal) });

    // «mandas dinero cada mes»: monedas vuelan de los suegros hacia la casa.
    o.monedas.forEach((m, i) => {
      const t0 = T.cada + i * 0.12;
      const u = tramo(t, t0, T.mes + 0.6, ease.lineal);
      const vivo = t >= t0 && t < T.mes + 0.6;
      m.poner({
        x: mezcla(110, 300, u),
        y: mezcla(Y_PERSONAJE - 26, Y_PISO2 + 34, u) + (vivo ? Math.sin(u * Math.PI) * 26 : 0),
        s: vivo ? 0.45 + 0.25 * Math.sin(t * 14 + i * 3) : 0.01,
        op: vivo ? clamp01(u * 2.5) : 0,
      });
    });

    // «en el registro público»: sube el libro del registro y cae el sello encima.
    o.libro.poner({
      x: 360,
      y: mezcla(900, Y_LIBRO, ease.out(tramo(t, T.registro - 0.3, T.registro, ease.lineal))),
      op: clamp01(tramo(t, T.registro - 0.3, T.registro - 0.15, ease.lineal)),
    });
    const qSello = tramo(t, T.registro, T.registro + 0.26, ease.lineal);
    o.selloRegistro.poner({ x: 360, y: mezcla(520, Y_LIBRO - 12, ease.in(qSello)), r: -3, s: mezcla(1.6, 1, ease.out(qSello)), op: clamp01(qSello * 4) });
    o.polvo.forEach((n) =>
      n.p.poner(t, T.registro + 0.24, {
        origen: { x: 360, y: Y_LIBRO - 6 }, vel: [140, 300], ang: n.i ? [-0.3, 0.1] : [Math.PI - 0.1, Math.PI + 0.3], g: 260, vida: 0.5, semilla: 4 + n.i,
      })
    );

    // «todo lo pegado al suelo»: las raíces trepan; en la bomba dan el zarpazo final y laten.
    const qRaiz = Math.max(0.8 * ease.inOut(tramo(t, T.todo - 0.1, tB - 0.2, ease.lineal)), ease.out(tramo(t, tB - 0.2, tB + 0.25, ease.lineal)));
    const grosor = 8 * (1 + 0.22 * Math.sin(t * 6) * tramo(t, tB, tB + 0.4, ease.lineal));
    o.nodosRaiz.forEach((n) => {
      n.setAttribute('stroke-dashoffset', (Number(n.dataset.largo) * (1 - qRaiz)).toFixed(1));
      n.setAttribute('stroke-width', grosor.toFixed(2));
    });
    o.raices.poner({ x: 360, y: 640, op: qRaiz > 0.001 ? 1 : 0 });

    o.flash.poner(t, tB, { dur: 0.2, max: 0.4 });
    o.impacto.golpear(t, tB, { x: 360, y: Y_PISO2, radio: 210 });

    // Fase C: la lupa recorre el registro de izquierda a derecha.
    const qLupa = tramo(t, tB + 0.15, duracion, ease.lineal);
    o.lupa.poner({
      x: mezcla(210, 510, qLupa),
      y: Y_LIBRO - 4 + Math.sin(t * 9) * 2,
      r: -30,
      op: tramo(t, tB + 0.15, tB + 0.3, ease.lineal),
    });
  },
});
