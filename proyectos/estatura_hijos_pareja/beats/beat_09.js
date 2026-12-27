// Beat 09 · «Dos papás altísimos…» · la mesa afloja: el hermano juega, la hija responde. Sin cifras.
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, MESA } from '../utileria/familia.js';
import { GESTO, SUEGRA_QUIETA } from '../utileria/gestos.js';
import { tanda2, enFila, yDe, porElHombro, COLOR } from '../utileria/prop_b07.js';
import { actua, parpadea, sube, mez, golpe, camaraEntre } from '../utileria/movimiento.js';

/** Dos familias inventadas, a la misma escala. Los hijos quedan más cerca del medio que sus papás. */
const ALTOS = { papa: 198, mama: 188, hijo: 184 }; const BAJOS = { papa: 152, mama: 147, hijo: 158 }; const MEDIO = (ALTOS.hijo + BAJOS.hijo) / 2;
const base = (e) => { e.solo(...TODOS, 'tanda2'); e.despejar(); e.tenedor.visible = e.fuente.visible = false; return tanda2(e); };
const JUEGA = { cabeza: [-0.02, -0.04, -0.08], cara: { ceja: 0.70, boca: 0.95, ladeo: 0.4, ancho: 0.084, abre: 0.86, abajo: 0.6, abreBoca: 0.030, arriba: 0.3, dientes: 1, mira: [0, 0.0] } };

/* Dos vasos copiados, detrás de los muñecos: el té se dibuja antes que el vidrio, sin tocar los de la mesa. */
let vasos2 = null;
const vasosPropios = (e, q) => (vasos2 ||= [0.69, 0.84].flatMap((x) => [2, 3].map((i) => { const o = e.vasos.children[i].clone(); o.renderOrder = i - 4; q.grupo.add(o); return [o, x]; })));

/** Lo trae la mano: baja al mantel desde `d` y al tocarlo se mece un poco. */
const planta = (t, a, dur, [x, y, z], d, ladea) => { const k = 1 - sube(t, a, dur); return [[x + d[0] * k, y + d[1] * k, z + d[2] * k], ladea * k - 0.05 * Math.sign(ladea) * golpe(t, a + dur * 0.9, 0.5, 2.6)]; };
/** Raya que nace en el centro y se abre a los dos lados. */
const abreRaya = (q, k, f, l, cm, d, grueso) => { if (k > 0.01) q.raya(0, f.en(-l * k, yDe(cm), d), f.en(l * k, yDe(cm), d), COLOR.promedio, grueso); };

/* 1 · el hermano para dos papás larguísimos entre los vasos y la cámara sube a buscarles la cabeza */
function altisimos(e, camara, t) {
  const q = base(e); e.vasos.visible = false; vasosPropios(e, q).forEach(([o, x]) => { o.visible = true; o.position.set(x, MESA, -0.12); }); e.platos.children[1].visible = e.platos.children[2].visible = false;
  const [pa, la] = planta(t, -0.06, 0.40, [0.56, MESA, 0.0], [-0.04, 0.15, -0.04], 0.16); const [pb, lb] = planta(t, 0.10, 0.44, [0.96, MESA, 0.0], [0.04, 0.15, -0.04], -0.16);
  const baila = 0.045 * golpe(t, 1.92, 0.40, 2.6); const a = q.muñeco('altoP', 'papa', ALTOS.papa, pa, 0.10, { ladea: la + baila }); const b = q.muñeco('altoM', 'mama', ALTOS.mama, pb, -0.10, { ladea: lb - baila });
  const h = parpadea(t, actua(t, { giro: 0, inclina: 0.14, cabeza: [0.14, -0.04, 0.02], cara: { ...JUEGA.cara, boca: 0.6, abre: 0.74, mira: [0, -0.34] } }, [0.24, 0.36, { inclina: 0.10, ...JUEGA }], [1.02, 0.44, { cabeza: [-0.06, 0.04, 0.05], cara: { ...JUEGA.cara, ceja: 0.9 } }], [1.52, 0.26, JUEGA], [1.90, 0.32, { cabeza: [0.04, 0.02, 0.10], cara: { ...JUEGA.cara, mira: [0, -0.22] } }]), 1.02, 1.90);
  posarFamilia(e, t, { suegra: SUEGRA_QUIETA, hermano: { ...h, manoD: porElHombro(e.hermano, -1, a), manoI: porElHombro(e.hermano, 1, b) }, novio: actua(t, { cabeza: [0.06, 0.20, 0.02], cara: GESTO.calma.cara }, [0.20, 0.40, { cabeza: [0.10, 0.45, 0.03], cara: { ...GESTO.calma.cara, mira: [0.25, -0.1] } }]) });
  camara(...camaraEntre(t, 0.80, 0.90, [[0.76, 1.24, 1.95], [0.76, 1.62, -0.2], 42], [[0.76, 1.86, 2.35], [0.76, 1.66, -0.2], 36]));
}
/* 2 · su hijo sale alto, pero solo les llega a la frente */
function noTanto(e, camara, t) {
  const q = base(e); e.vasos.visible = false; e.platos.children[1].visible = e.platos.children[2].visible = false; const C = [0.76, 1.95, 1.95]; const T = [0.76, 1.56, -0.05]; const f = enFila(C, T, 2.0); const mece = 0.045 * golpe(t, 2.84, 0.5, 2.6);
  q.muñeco('altoP', 'papa', ALTOS.papa, f.en(-0.23), 0.06, { ladea: mece }); q.muñeco('altoM', 'mama', ALTOS.mama, f.en(0.23), -0.06, { ladea: -mece }); q.muñeco('altoH', 'hijo', ALTOS.hijo, f.en(0, MESA, -0.02), 0, { sale: [t, 2.40, 0.52] });
  abreRaya(q, sube(t, 3.84, 0.36), f, 0.33, ALTOS.hijo, -0.035, 0.0055);
  const mira = { ...GESTO.ayuda.cara, ceja: 0.6, mira: [0, -0.34] }; const h = parpadea(t, actua(t, { giro: 0, inclina: 0.06, cabeza: [0.20, 0, 0.0], cara: { ...mira, boca: 0.8, ceja: 0.4 } }, [2.60, 0.40, { inclina: 0.0, cabeza: [0.06, 0, -0.04], cara: { ...mira, ceja: 0.95, boca: 0.9, mira: [0, -0.24] } }], [3.66, 0.40, { inclina: 0.02, cabeza: [0.16, 0, 0.06], cara: mira }], [4.62, 0.34, { cabeza: [0.10, -0.08, 0.14], cara: { ...mira, boca: 0.35, ladeo: 0.6, mira: [-0.06, -0.24] } }]), 3.64, 4.64);
  posarFamilia(e, t, { suegra: SUEGRA_QUIETA, hermano: h, novio: { cabeza: [0.12, 0.50, 0], cara: { ...GESTO.calma.cara, mira: [0.2, -0.2] } } }); camara(C, T, 43 + 2 * (1 - sube(t, 2.30, 0.7)) - 1.4 * sube(t, 4.55, 0.8));
}
/* 3 · la hija para dos papás pequeños con el mismo cuidado; su hijo se levanta entre los dos */
function bajitos(e, camara, t) {
  const q = base(e); e.suegra.grupo.visible = false; /* queda fuera de cuadro, junto a la cámara */ e.vasos.visible = false; e.platos.children[0].visible = e.platos.children[1].visible = e.platos.children[3].visible = false; const C = [-0.30, 1.98, 1.95]; const T = [-0.74, 1.56, -0.05]; const f = enFila(C, T, 2.02);
  const [pa, la] = planta(t, 5.40, 0.46, f.en(-0.20), [-0.02, 0.15, -0.04], 0.12); const [pb, lb] = planta(t, 5.66, 0.50, f.en(0.20), [0.02, 0.15, -0.04], -0.12); const mece = 0.045 * golpe(t, 7.32, 0.45, 2.6);
  const a = q.muñeco('bajoP', 'papa', BAJOS.papa, pa, f.giro, { ladea: la + mece }); const b = q.muñeco('bajoM', 'mama', BAJOS.mama, pb, f.giro, { ladea: lb - mece }); if (t > 6.98) q.muñeco('bajoH', 'hijo', BAJOS.hijo, f.en(0, MESA, -0.02), f.giro, { sale: [t, 6.98, 0.46] });
  const cuida = { ceja: 0.35, pena: 0.30, boca: 0.75, ancho: 0.056, abre: 0.80, abajo: 0.35, mira: [0.02, -0.32] };
  const hija = parpadea(t, actua(t, { lado: 0, giro: 0.10, inclina: 0.18, cabeza: [0.22, 0.00, 0.02], cara: { ...cuida, boca: 0.3, abre: 0.72 } }, [5.96, 0.42, { inclina: 0.14, cabeza: [0.16, 0.06, 0.08], cara: cuida }], [6.72, 0.30, { cabeza: [0.18, 0.02, 0.02] }], [7.08, 0.40, { cabeza: [0.14, 0.05, 0.09], cara: { ...cuida, ceja: 0.60, boca: 0.95 } }]), 5.98, 6.74);
  posarFamilia(e, t, { suegra: SUEGRA_QUIETA, hija: { ...hija, manoD: porElHombro(e.hija, -1, a), manoI: porElHombro(e.hija, 1, b) }, novio: { cabeza: [0.12, -0.40, 0.03], cara: { ...GESTO.calma.cara, mira: [-0.25, -0.2] } } }); camara(C, T, 37.4 - 1.4 * sube(t, 5.42, 0.9));
}
/* 4 · las dos familias y la raya del medio; detrás, a la suegra se le escapa media sonrisa y la esconde */
function haciaElMedio(e, camara, t) {
  const q = base(e); for (const k of ['vasos', 'platos', 'servilletas', 'cubiertos']) e[k].visible = false; e.reves.visible = true; e.novio.grupo.visible = e.hija.grupo.visible = e.hermano.grupo.visible = false; /* quedan fuera, a la derecha */
  const C = [3.6, 2.35, 0.04]; const T = [-1.24, 1.17, 0.26]; const f = enFila(C, T, 3.2); const pon = (n, tipo, cm, l, d = 0) => q.muñeco(n, tipo, cm, f.en(l * 0.90 + 0.01, MESA, d), f.giro);
  pon('altoP', 'papa', ALTOS.papa, -0.50); pon('altoH', 'hijo', ALTOS.hijo, -0.33, -0.02); pon('altoM', 'mama', ALTOS.mama, -0.16); pon('bajoP', 'papa', BAJOS.papa, 0.16); pon('bajoH', 'hijo', BAJOS.hijo, 0.33, -0.02); pon('bajoM', 'mama', BAJOS.mama, 0.50);
  abreRaya(q, sube(t, 7.84, 0.36), f, 0.62, MEDIO, -0.035, 0.009);
  const s = actua(t, { ...SUEGRA_QUIETA, giro: 1.75, inclina: 0.04, cabeza: [0.10, 0, 0.06], cara: { ceja: 0.2, boca: 0.15, ancho: 0.050, abre: 0.85, mira: [0, -0.25] } }, [8.18, 0.34, { cabeza: [0.10, -0.16, 0.06], cara: { ceja: 0.15, boca: 0.70, ladeo: 1.0, ancho: 0.056, abre: 0.70, abajo: 0.5, mira: [-0.32, -0.12] } }], [8.62, 0.22, { cabeza: [0.20, -0.30, 0.02], cara: { ceja: 0.1, boca: 0.20, ladeo: 0.4, ancho: 0.046, abre: 0.60, abajo: 0.2, mira: [-0.38, -0.25] } }]);
  posarFamilia(e, t, { hija: {}, suegra: s }); camara(C, T, 34 + 4 * sube(t, 7.78, 0.60));
}

export const beat09 = armarBeat({
  id: 'beat_09', ambiente: 0.34, construir: (ctx, { grupo }) => ({ grupo, ...cena(), suelto: grupo }),
  planos: [
    { tipo: 'PM', en: 'Dos', cuadros: [['09a', 'dos_papas_altisimos', 0.7], ['09b', 'la_camara_llega_arriba', 1.8]], montar: montarEn(altisimos) },
    { tipo: 'PD', en: 'hijos', cuadros: [['09c', 'les_llega_a_la_frente', 4.4]], montar: montarEn(noTanto) },
    { tipo: 'PM', en: 'Con', cuadros: [['09d', 'dos_papas_bajitos', 6.5], ['09e', 'su_hijo_los_pasa', 7.6]], montar: montarEn(bajitos) },
    { tipo: 'PG', en: 'subir', cuadros: [['09f', 'los_hijos_hacia_el_medio', 8.6]], montar: montarEn(haciaElMedio) },
  ],
});
