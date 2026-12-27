// Beat 06 · «El novio mide uno sesenta y tres…» · él: orgullo contenido · ella se queda sin frase.
// @modo infografico
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, MESA } from '../utileria/familia.js';
import { GESTO, SUEGRA_QUIETA } from '../utileria/gestos.js';
import { TRIPODE } from '../utileria/agarres.js';
import { camaraNovio } from '../utileria/planos_cuenta.js';
import { tanda2, enFila, yDe, COLOR } from '../utileria/prop_b07.js';
import { crearRanura } from '../utileria/prop_b06_ranura.js';
import { actua, parpadea, sube, mez, pulso, golpe, redacta, manoQueEscribe, camaraEntre } from '../utileria/movimiento.js';

let ranura = null; /* solo se ve mientras sale el hijo */ const montar = (f) => montarEn((...a) => { ranura.visible = false; f(...a); });
const base = (e, ...mas) => { e.solo(...TODOS, 'tanda2', ...mas); e.despejar(); e.tenedor.visible = false; return tanda2(e); };
const N163 = { texto: '163', x: -0.40, y: 0.20, alto: 0.17, an: 0.90 }; const N160 = { texto: '+ 160', x: -0.06, y: 0.20, alto: 0.17, an: 0.86 };
const ESCRIBE = { agarre: TRIPODE, asoma: 0.046, dedos: [0.42, -0.06, 0.85], palma: [0.45, -0.85, -0.25], codo: [-1, -0.5, -0.2], estira: 1.75 };

/* 1 · escribe su número y alza la vista hacia la suegra; su muñeco se para delante de él */
function escribeElSuyo(e, camara, t) {
  const q = base(e, 'hoja', 'pluma'); e.vasos.visible = false; e.ponerHoja(); const punta = redacta(e.hoja, t, [{ ...N163, x: -0.27, de: 0.26, a: 1.06 }]);
  q.muñeco('papa', 'papa', 163, [0.15, MESA, 0.24], -0.12, { sale: [t, 1.08, 0.44] });
  const manoD = manoQueEscribe(e.novio, e, t, punta, ESCRIBE, { antes: [-0.30, 0.24, 0.05], llega: [0.02, 0.24], luego: [0.10, 0.22, 0.004], sale: [1.08, 0.24] });
  const serio = { ...GESTO.digno.cara, boca: 0.35, mira: [-0.22, 0.0] };
  const novio = parpadea(t, actua(t, { giro: -0.04, inclina: 0.06, cabeza: [0.20, -0.08, 0.02], cara: { ...GESTO.digno.cara, boca: 0.1, abre: 0.74, mira: [-0.05, -0.36] } }, [0.62, 0.42, { giro: -0.08, inclina: 0.03, cabeza: [0.02, -0.30, 0.02], cara: serio }], [2.06, 0.34, { inclina: 0.0, cabeza: [-0.06, -0.32, 0.02], cara: { ...serio, boca: 0.55, ceja: 0.32 } }]), 0.66, 2.10);
  const hermano = actua(t, GESTO.cuenta, [1.24, 0.34, GESTO.ayuda]);
  posarFamilia(e, t, { suegra: SUEGRA_QUIETA, novio: { ...novio, manoD }, hermano });
  camara(...camaraEntre(t, 0, 1.7, [[-0.56, 2.06, 2.62], [0.0, 1.60, -0.5], 37], [[-0.50, 2.02, 2.45], [0.05, 1.62, -0.5], 37]));
}

/* 2 · la hija escribe el suyo y su muñeca se para al lado */
function escribeElla(e, camara, t) {
  const q = base(e, 'hoja', 'pluma'); e.suegra.grupo.visible = false; /* fuera de cuadro, junto a la cámara */ e.vasos.visible = false; e.platos.children[0].visible = e.platos.children[3].visible = false; e.ponerHoja({ x: -0.33, z: 0.0 });
  const punta = redacta(e.hoja, t, [{ ...N163, x: -0.30, alto: 0.14 }, { ...N160, x: 0.02, alto: 0.14, de: 2.74, a: 3.22 }]);
  q.muñeco('papa', 'papa', 163, [0.17, MESA, 0.27], 0.20); q.muñeco('mama', 'mama', 160, [-0.06, MESA, 0.27], 0.20, { sale: [t, 3.06, 0.40] });
  const manoD = manoQueEscribe(e.hija, e, t, punta, { ...ESCRIBE, codo: [-0.8, -0.6, -0.2] }, { antes: [-0.05, 0.24, 0.04], llega: [2.62, 0.12], luego: [0.40, 0.21, 0.004], sale: [3.22, 0.16] });
  const suya = { ...GESTO.complice.cara, mira: [0.12, -0.20] };
  const hija = actua(t, { lado: 0, giro: 0.08, inclina: 0.09, cabeza: [0.20, 0.10, 0.04], cara: { ...suya, boca: 0.4, abre: 0.70, mira: [0.02, -0.36] } }, [3.14, 0.36, { giro: 0.12, inclina: 0.06, cabeza: [0.08, 0.28, 0.08], cara: suya }]);
  const novio = actua(t, { giro: -0.08, inclina: 0.02, cabeza: [0.0, -0.10, 0.02], cara: GESTO.digno.cara }, [2.76, 0.40, { giro: -0.12, ...GESTO.calma }]);
  posarFamilia(e, t, { suegra: SUEGRA_QUIETA, hija: { ...hija, manoD }, novio }); camara([0.32, 2.05, 2.50], [-0.30, 1.64, -0.5], 43 - sube(t, 2.66, 0.9));
}

/* 3 · la cuenta entera, a servilleta completa */
const CUENTA = [{ texto: '(163 + 160', x: -0.435, y: 0.19, alto: 0.165, an: 0.84 }, { texto: '+ 13) ÷ 2', x: -0.400, y: -0.10, alto: 0.165, an: 0.88 }];
function cuentaEntera(e, camara, t) {
  e.solo('cuarto', 'sillas', 'hoja'); e.despejar(); e.platos.visible = e.vasos.visible = e.fuente.visible = false; e.ponerHoja(); redacta(e.hoja, t, [CUENTA[0], { ...CUENTA[1], de: 3.88, a: 4.40 }]); /* sin nadie: las manos entraban por el borde sin dueño; la tinta corre sola */
  camaraNovio(e, camara, { fov: 45 - 2.5 * sube(t, 3.80, 0.68) });
}

/* 4 · el hijo asoma de la hoja hasta la cintura; termina de salir y pasa a su papá */
function saleElHijo(e, camara, t) {
  e.solo('cuarto', 'tanda2', 'hoja'); const q = tanda2(e); q.telon.visible = true; for (const k of ['fuente', 'servilletas', 'cubiertos', 'platos', 'vasos']) e[k].visible = false; e.ponerHoja({ x: 0.14, z: 0.20, giro: 0 }); e.hoja.escribir([]);
  const C = [0.14, 1.56, 2.35]; const T = [0.14, 1.355, 0.3]; const f = enFila(C, T, 2.05); const p = MESA + 0.006; const brinca = 0.06 * golpe(t, 5.92, 0.5, 2.6);
  q.muñeco('papa', 'papa', 163, f.en(-0.19, p), 0, { ladea: brinca }); q.muñeco('mama', 'mama', 160, f.en(0.19, p), 0, { ladea: -brinca });
  const hunde = mez(mez(1, 0.46, sube(t, 4.98, 0.36)), 0, sube(t, 5.62, 0.34)) - 0.03 * golpe(t, 5.92, 0.4, 2.6); const h = q.muñeco('hijo', 'hijo', 168, f.en(0, p, -0.02), 0, { hunde: Math.max(0, hunde) }); h.visible = t > 4.98;
  ranura.position.set(...f.en(0, p, -0.02)); ranura.abrir(sube(t, 4.92, 0.16) * (1 - sube(t, 5.80, 0.15)));
  const k = sube(t, 6.02, 0.32); if (k > 0.01) q.raya(0, f.en(-0.27, yDe(163) + 0.006, -0.03), f.en(mez(-0.26, 0.07, k), yDe(163) + 0.006, -0.03), COLOR.papa, 0.0045);
  camara(C, T, 35 + 2.4 * (1 - sube(t, 4.90, 0.44)));
}

/* 5 · ella toma aire, abre la boca y no dice nada; él aguanta la sonrisa */
function sinFrase(e, camara, t) {
  const q = base(e, 'hoja'); e.vasos.visible = false; e.ponerHoja(); e.hoja.escribir(CUENTA); q.muñeco('hijo', 'hijo', 168, [-0.32, MESA + 0.006, 0.22], 0);
  const muda = { ceja: 0.85, pena: 0.25, abre: 1.05, boca: -0.15, ancho: 0.046, abreBoca: 0.070, dientes: 0, mira: [0.40, 0.02] }; const aguanta = { ceja: 0.30, boca: 0.75, ladeo: 0.6, linea: 1, ancho: 0.050, abre: 0.78, abajo: 0.55, mira: [-0.28, 0.0] };
  const suegra = actua(t, { ...SUEGRA_QUIETA, giro: 0.80, inclina: 0.12, cabeza: [0.12, 0.10, 0.02], cara: { ...muda, ceja: 0.15, abre: 0.85, boca: -0.30, abreBoca: 0, mira: [0.30, -0.25] } }, [7.08, 0.32, { giro: 0.72, inclina: 0.06, cabeza: [0.0, 0.04, 0.04], cara: muda }], [7.68, 0.24, { cabeza: [0.06, 0.0, 0.02], cara: { ...muda, ceja: 0.45, abreBoca: 0.012, boca: -0.40, mira: [0.28, -0.12] } }]);
  const novio = parpadea(t, actua(t, { giro: -0.08, inclina: 0.02, cabeza: [0.06, -0.22, 0.02], cara: { ...aguanta, boca: 0.15, ladeo: 0, abajo: 0.1, abre: 0.88 } }, [7.14, 0.32, { giro: -0.10, inclina: 0, cabeza: [0.03, -0.30, 0.05], cara: aguanta }], [7.70, 0.26, { cabeza: [0.10, -0.24, 0.06], cara: { ...aguanta, boca: 0.95, abre: 0.66, mira: [-0.16, -0.20] } }]), 7.72);
  posarFamilia(e, t, { suegra, novio, hija: { cabeza: [0.04, 0.35, 0.06], cara: GESTO.complice.cara }, hermano: actua(t, GESTO.cuenta, [7.12, 0.34, GESTO.ayuda]) });
  camara([-0.20, 2.05, 5.2], [-0.60, 1.62, -0.2], 34.8 - 0.8 * sube(t, 7.02, 0.45));
}

export const beat06 = armarBeat({
  id: 'beat_06', ambiente: 0.34, construir(ctx, { grupo }) { ranura = crearRanura(); grupo.add(ranura); return { grupo, ...cena(), suelto: grupo }; },
  rotulos: [
    { texto: '163', en: [0.15, MESA + 0.58, 0.24], dx: 0, de: 1.30, a: 2.66, px: 96 },
    { texto: '163', en: [0.17, MESA + 0.56, 0.27], dx: 0, de: 2.68, a: 3.80, px: 80 }, { texto: '160', en: [-0.06, MESA + 0.56, 0.27], dx: 0, de: 3.25, a: 3.80, px: 80 },
    { texto: '= 168', y: 150, de: 5.80, a: 7.02, px: 128 },
  ],
  planos: [
    { tipo: 'PM', en: 'El', cuadros: [['06a', 'el_escribe_163', 1.9]], montar: montar(escribeElSuyo) },
    { tipo: 'PM', en: 'ella', cuadros: [['06b', 'ella_escribe_160', 3.6]], montar: montar(escribeElla) },
    { tipo: 'CEN', en: ['sesenta', 2], antes: -0.55, cuadros: [['06c', 'la_cuenta_entera', 4.5]], montar: montar(cuentaEntera) },
    { tipo: 'PD', en: 'hijo', cuadros: [['06d', 'el_hijo_sale_plegado', 5.4], ['06e', 'pasa_a_su_papa', 6.5]], montar: montar(saleElHijo) },
    { tipo: 'PR', en: 'servilleta', cuadros: [['06f', 'la_suegra_sin_frase', 7.5]], montar: montar(sinFrase) },
  ],
});
