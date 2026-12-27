// Beat 18 · «Entre casi mil alumnos…» · sorpresa y culpa.
import { armarBeat } from '../utileria/montaje.js';
import { cena, montarEn, TODOS } from '../utileria/mundo.js';
import { posarFamilia, dedoHacia, EMOCION, SITIO, MESA } from '../utileria/familia.js';
import { palabras } from '../utileria/animar.js';
import { actua, parpadea, sube, gesto, mez, pulso, golpe, manoEntre, camaraEntre } from '../utileria/movimiento.js';
import { pellizcar } from '../utileria/agarres.js';
import { marcoDe } from '../utileria/prop_b17.js';
import { crearTira, GRUPO } from '../utileria/prop_b18.js';

const B = 'beat_18'; const w = palabras(B); let x = null; const ver = (...ks) => { for (const [k, o] of Object.entries(x)) o.visible = ks.includes(k); };
const limpia = (e) => { e.fuente.visible = e.servilletas.visible = e.vasos.visible = e.cubiertos.visible = e.tenedor.visible = false; };

/* 1 · la guirnalda: cuatro y cuatro; en cada grupo se cuentan tres manos unidas */
function guirnalda(e, camara, t) {
  e.solo(...TODOS); limpia(e); ver('bajo', 'alto'); e.suegra.grupo.visible = false; const cara = { ceja: 0.45, boca: 0.35, abre: 0.85, abajo: 0.2, mira: [0, -0.38] };
  if (t < w('bajitos') - 0.06) { // la abre la hija; la cámara se acerca al más bajo
    for (const i of [0, 1]) e.platos.children[i].visible = false; const X = -0.62; const Z = -0.42; const k = mez(0.05, 0.42, gesto(t, -0.05, 0.80, 0.7)); x.bajo.abrir(k).encender(0); x.alto.abrir(k).encender(0); const L = x.bajo.largo(); const vuela = 0.05 * (1 - sube(t, 0.55, 0.30)); x.bajo.colocar(X - L / 2, MESA + 0.001 + vuela, Z); x.alto.colocar(X + L / 2, MESA + 0.001 + vuela, Z);
    const a = x.bajo.punta(-1, 0.20).toArray(); const b = x.alto.punta(1, 0.20).toArray(); const mano = (s, p) => pellizcar(e.hija, s, p, { dedos: [-s * 0.55, -0.10, 0.80], palma: [-s * 0.75, -0.30, -0.55], codo: [s * 0.9, -0.7, -0.2] });
    const hija = parpadea(t, actua(t, { lado: 0, giro: 0.02, inclina: 0.03, cabeza: [0.16, 0, 0], cara: { ceja: 0.35, boca: 0.40, ancho: 0.056, abre: 0.80, abajo: 0.2, mira: [0, -0.36] } }, [0.50, 0.40, { inclina: 0.06, cabeza: [0.10, 0.04, 0.06], cara: { ceja: 0.5, boca: 0.65, ancho: 0.060, abre: 0.85, abajo: 0.35, mira: [0.02, -0.25] } }], [1.24, 0.40, { cabeza: [0.16, -0.14, 0.02], cara: { ceja: 0.5, boca: 0.70, ancho: 0.060, abre: 0.80, abajo: 0.35, mira: [-0.16, -0.36] } }]), 0.30, 1.26);
    const novio = parpadea(t, actua(t, { giro: -0.12, inclina: 0.02, cabeza: [0.08, -0.25, 0], cara: { ...cara, ceja: 0.2, boca: -0.05 } }, [0.30, 0.40, { giro: -0.2, inclina: 0.06, cabeza: [0.12, -0.40, 0], cara }]), 1.10); posarFamilia(e, t, { hija: { ...hija, manoD: mano(-1, a), manoI: mano(1, b) }, novio, suegra: { giro: 1.95, inclina: 0.05, manoD: null } });
    camara(...camaraEntre(t, 1.26, 0.80, [[-0.52, 1.98, 2.35], [-0.56, 1.49, -0.6], 38], [[-0.80, 1.72, 1.55], [-0.88, 1.20, -0.5], 29])); return;
  }
  /* la tira se extiende, se encienden las manos del bajo y la cámara pasa de lado al alto */
  for (const i of [0, 1, 2, 3]) e.platos.children[i].visible = false; const abre = mez(0.40, 0.62, gesto(t, 1.96, 0.46, 1.0)); const luz = (a) => [0, 1, 2].map((i) => sube(t, a + i * 0.09, 0.13)); const late = (a) => 0.22 * pulso(t, a, 0.36); const pasa = sube(t, 4.00, 0.70);
  x.bajo.abrir(abre + 0.012 * golpe(t, 2.92, 0.6, 2.2)).colocar(-0.36, MESA + 0.001, 0.16, 0.10 * golpe(t, 2.92, 0.7, 1.8)).encender(...luz(3.42).map((v, i) => v * (1 + late(3.86 + i * 0.05)))); x.alto.abrir(0.62).colocar(0.44, MESA + 0.001, 0.16, 0.06 * golpe(t, 4.42, 0.6, 1.8)).encender(...luz(4.32).map((v, i) => v * (1 + late(4.80 + i * 0.05))));
  const c = (h) => ({ cabeza: [0.20, h, 0], inclina: 0.08, cara }); posarFamilia(e, t, { novio: { giro: 0, ...c(mez(-0.20, 0.25, pasa)) }, hija: { lado: 0, ...c(mez(0.15, 0.45, pasa)) }, hermano: { giro: -0.05, ...c(-0.05) }, suegra: { giro: 1.95, inclina: 0.05, manoD: null } });
  const X = mez(-0.36, 0.44, pasa); const z = 0.16 * (sube(t, 1.96, 0.4) - 1) + 0.08 * sube(t, 3.30, 0.40) * (1 - pasa) + 0.08 * sube(t, 4.72, 0.5) - 0.10 * Math.sin(Math.PI * pasa); camara([X, 2.15, 2.85 - z], [X, 1.18, 0.1], 26);
}

/* 2 · el encuadre general de la 01: el mismo dedo pierde fuerza, y nadie habla */
function silencio(e, camara, t) {
  e.solo(...TODOS); ver(); const k = sube(t, 5.30, 0.46); const punta = [mez(-0.22, -0.46, k), mez(1.90, 1.56, k), mez(-0.02, 0.18, k)]; const cae = [mez(0.40, 0.10, k), mez(1.98, 1.50, k), mez(-0.24, -0.15, k)]; const hacia = (h, c) => ({ cabeza: [0.06, h, 0], cara: { ceja: 0.1, pena: 0.35, boca: -0.35, ancho: 0.050, abre: 0.85, mira: [-0.28, 0], ...c } });
  const novio = actua(t, { giro: -0.05, inclina: 0.05, ...hacia(-0.10, { ceja: -0.1, pena: 0.2, enojo: 0.2, mira: [0, -0.35] }), cabeza: [0.18, -0.10, 0] }, [5.42, 0.32, { giro: -0.15, inclina: 0, ...hacia(-0.45, { ceja: -0.1, pena: 0.1, enojo: 0.25 }) }]); const hija = actua(t, { lado: 0, ...hacia(0.0, { mira: [0.1, -0.3] }) }, [5.34, 0.34, hacia(-0.50)]); const hermano = actua(t, hacia(-0.10, { pena: 0.5, mira: [-0.1, -0.35] }), [5.48, 0.32, hacia(-0.55, { pena: 0.5 })]);
  const suegra = actua(t, { giro: 2.1, inclina: 0.14, cabeza: [0.04, 0.02, 0], cara: { ...EMOCION.culpa.cara, boca: -0.4, pena: 0.6, abre: 0.8, mira: [0.05, -0.05] } }, [5.32, 0.44, { inclina: 0.06, ...EMOCION.culpa, cabeza: [0.14, -0.05, -0.04] }]);
  posarFamilia(e, t, { novio: parpadea(t, novio, 6.0), hija: parpadea(t, hija, 5.92), hermano, suegra: { ...suegra, manoD: { ...dedoHacia(punta, cae, { palma: [0.1, -0.9, -0.3] }), estira: mez(1.30, 1.05, k) } } }); camara([0.35, 2.9, 7.9 - 0.5 * sube(t, 5.24, 1.2)], [-0.27, 1.72, -0.4], 34);
}

/* 3 · mira su propio dedo; lo dobla */
function suDedo(e, camara, t) {
  e.solo(...TODOS); ver(); e.reves.visible = true; e.vasos.visible = false; const g = 0.95; const m = marcoDe(SITIO.suegra, g); const tip = m.P(0.62, -0.30, 1.76); const f = m.D(0.30, 0.10, 0.95); const C = EMOCION.culpa.cara;
  const dedo = (p) => dedoHacia(p, [p[0] + f[0], p[1] + 0.95, p[2] + f[2]], { palma: m.D(-0.80, 0.55, 0.15), codo: m.D(0, -0.8, -1) }); const puño = (y) => ({ en: m.P(0.50, -0.29, y), dedos: m.D(0.30, 0.20, 0.92), palma: m.D(-0.80, 0.50, 0.10), pose: 'puño', codo: m.D(0, -0.8, -1) });
  const llega = sube(t, 6.22, 0.22); const alza = dedo([mez(m.P(0.70, -0.30, 0)[0], tip[0], llega), mez(1.67, 1.76, llega), mez(m.P(0.70, -0.30, 0)[2], tip[2], llega)]); const manoD = t < 6.62 ? alza : manoEntre(manoEntre(alza, puño(1.50), sube(t, 6.62, 0.42)), puño(1.40), sube(t, 7.12, 0.42));
  const suegra = parpadea(t, actua(t, { giro: g, inclina: 0.06, cabeza: [0.12, -0.10, -0.04], cara: { ...C, boca: -0.45, abre: 0.80, mira: [-0.10, -0.20] } }, [6.24, 0.20, { cabeza: [0.16, -0.20, -0.08], cara: { ...C, boca: -0.55, abre: 0.66, mira: [-0.26, -0.26] } }], [6.66, 0.38, { cabeza: [0.30, -0.10, -0.06], cara: { ...C, abre: 0.40, mira: [-0.10, -0.42] } }], [7.14, 0.34, { inclina: 0.10, cabeza: [0.35, -0.04, -0.04], cara: { ...C, abre: 0.26, pena: 1.25, mira: [-0.05, -0.45] } }]), 6.60);
  posarFamilia(e, t, { suegra: { ...suegra, manoD, manoI: null } }); const z = 0.14 * sube(t, 6.5, 0.95); const y = 0.03 * sube(t, 7.08, 0.42); camara(m.P(3.0 - z, -0.04, 1.88), m.P(0.1, -0.09, 1.64 - y), 31);
}
/* 4 · él la mira, serio: todavía no perdona */
function noPerdona(e, camara, t) {
  e.solo(...TODOS); ver(); const S = { ceja: -0.12, enojo: 0.32, pena: 0.10, boca: -0.32, ancho: 0.054, abre: 0.78, abajo: 0.15, mira: [-0.30, -0.02] };
  const novio = parpadea(t, actua(t, { giro: -0.06, inclina: 0.03, cabeza: [0.16, -0.12, 0], cara: { ...S, abre: 0.60, mira: [-0.05, -0.40] } }, [7.64, 0.36, { giro: -0.12, inclina: 0, cabeza: [0.02, -0.34, 0.01], cara: S }], [8.38, 0.36, { giro: -0.04, cabeza: [0.08, -0.08, 0.02], cara: { ...S, boca: -0.45, abre: 0.66, mira: [0.10, -0.30] } }]), 7.66, 8.40);
  const hija = parpadea(t, actua(t, { lado: 0.02, cabeza: [0.06, -0.45, 0.02], cara: { ceja: 0.2, pena: 0.6, boca: -0.4, abre: 0.85, mira: [-0.25, 0] } }), 7.9);
  posarFamilia(e, t, { novio, hija, suegra: { giro: 2.1, inclina: 0.05, manoD: null } }); const z = 0.22 * sube(t, 7.52, 1.35); camara([-0.10 + 0.05 * z, 2.10, 2.15 - z], [-0.06, 1.84, -0.8], 34);
}

export const beat18 = armarBeat({
  id: B, ambiente: 0.34,
  construir(ctx, { grupo }) { x = { bajo: crearTira(GRUPO.bajo), alto: crearTira(GRUPO.alto) }; grupo.add(...Object.values(x)); ver(); return { grupo, ...cena(), suelto: grupo }; },
  rotulos: [{ texto: '965 ALUMNOS', de: 0, a: w('Lo') - 0.06, y: 112, px: 76 }, { texto: 'UN DISTRITO DE EE. UU.', de: 0, a: w('Lo') - 0.06, y: 186, px: 44 }],
  planos: [
    { tipo: 'PD', en: 'Entre', cuadros: [['18a', 'abre_la_guirnalda', 1.0], ['18b', 'uno_bajo', 2.6], ['18c', 'tres_amigos', 3.75], ['18d', 'uno_alto_tambien', 4.7]], montar: montarEn(guirnalda) },
    { tipo: 'PG', en: 'Lo', cuadros: [['18e', 'mesa_en_silencio', 5.8]], montar: montarEn(silencio) },
    { tipo: 'PP', en: 'es', cuadros: [['18f', 'mira_su_dedo', 6.45], ['18g', 'cierra_la_mano', 7.1]], montar: montarEn(suDedo) },
    { tipo: 'PR', en: 'empezó', cuadros: [['18h', 'el_no_perdona', 8.1]], montar: montarEn(noPerdona) },
  ],
});
