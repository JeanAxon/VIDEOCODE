// 15 · La misma noche del 14. Una pregunta lo deja sin papel; el nombre del perro, en cambio, lo tiene cualquiera que vea las fotos.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, pulso, mezclar } from '../utileria/animar.js';
import { posarConTelefono, PECHO, CARAS } from '../utileria/elenco.js';
import { sostener, MOSTRAR } from '../utileria/telefono.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, brillo, COLORES } from '../utileria/actores.js';
import { ventana, LLENA } from '../utileria/ventana.js';
import { posarEl, habla, boca, ABAJO_I, PARTIDO } from '../utileria/llamada.js';
import { otraNoche } from '../utileria/otra_noche.js';
import { indiceIzq } from '../utileria/cuadros_14.js';
import { fotosFamilia } from '../utileria/fotos_familia.js';
import { cuartoRojo } from '../utileria/agenda.js';

const w = palabras('beat_15'); const VUELVE = w('él') - 0.10; const HIELA = w('contestar') - 0.04; const PERO = w('Pero');
const SITIO = [-0.72, -2.75]; const PARTIDA = [[1.02, 2.16, 1.95], [-0.27, 1.88, -2.75], 34];
export function crear(e) {
  const plano = planoCon(e); const O = e.otro;
  /** Ella esta noche, con la llamada en altavoz delante. */
  const ella = (t, pose, seg, ab = 0, o = {}) => { const n = otraNoche(e).encender(); const M = n.madre; n.pantalla.poner(seg, ab); posarConTelefono(M, t, { pos: SITIO, giro: 0.16, inclina: 0.03, manoI: PECHO, ...pose }, { ...o, manos: () => ({ manoD: sostener(M, -1, n.celular, { centro: V3(SITIO[0] - 0.20, 1.72, SITIO[1] + 0.56), mira: [0.25, 0.22, 1], arriba: [-0.05, 1, -0.10], angulo: 1.15, baja: 0.075, q: [0.010, -0.052, 0.098], pose: MOSTRAR, codo: [-0.5, -1, 0.1] }) }) }); brillo(M, { luz: 0.85, reflejo: 1.0 }); n.brillo.position.copy(n.celular.localToWorld(V3(0, 0.05, 0.30))); n.brillo.intensity = 1.5; n.alumbrar(SITIO[0] + 0.45, SITIO[1] + 1.45, 1.5); return n; };
  return armarBeat({
    id: 'beat_15', construir: construirCon(e), ambiente: 0.075,
    rotulos: [{ texto: 'SI SIGUES|EN LA LLAMADA', a: PERO - 0.10, y: 146, px: 56, ...COLORES.azul }, { texto: 'EL PERRO NO SIRVE', de: w('perro') + 0.02, y: 140, px: 60, ...COLORES.amarillo }],
    planos: [
      plano({ tipo: 'PM', en: 'Si' }, (camara, t) => {
        const V = ventana(e); const pone = gesto(t, 0.10, 0.85, 0.3); const jala = sube(t, 0.06, 0.7); const fuera = sube(t, w('hazle') - 0.12, 0.50); const z = sube(t, VUELVE, 0.62); const hiela = sube(t, HIELA, 0.12); const cae = gesto(t, HIELA + 0.18, 0.55, 0.6); const c1 = lim(cae);
        const el = (cam2) => { cuartoRojo(e, { torso: Math.max(0.02, mez(0.10, 0.66, lim(pone)) - 0.42 * c1), mangas: [0.55 * lim(pone), mez(0.10, 0.62, lim(pone)) * (1 - 0.7 * c1)] });
          posarEl(e, t, { pos: [0, 0], giro: -0.06, inclina: 0.05 * jala * (1 - hiela), cabeza: [0.05 - 0.05 * hiela, 0.02 + 0.07 * hiela, 0.03], cara: hiela > 0.5 ? { ...boca(0.034, { boca: -0.45, ancho: 0.050, dientes: 0.9 }) } : boca(habla(t, 0.15, HIELA, 0.040), { boca: -0.6, ancho: 0.064 }) }, { respira: 0.5 * (1 - hiela), manos: () => { const y = mez(0.06, 0.42, jala) - 0.10 * c1; const tira = { en: O.torso.localToWorld(V3(0.44, y, 0.36)).toArray(), dedos: [-0.85, 0.35, 0.05], palma: [-0.15, -0.1, -1], pose: 'puño', codo: [1, -0.4, -0.1] }; const queda = { en: O.torso.localToWorld(V3(0.50, 0.30, 0.44)).toArray(), dedos: [0.15, 0.75, 0.6], palma: [-0.3, -0.5, 0.8], pose: 'abierta', codo: [0.9, -0.8, 0] }; return { manoI: mezclar(tira, queda, hiela) }; } });
          return cam2(...viaje(t, [[0, [0.05, 1.98, 5.4], [0.05, 1.66, 0], 34], [VUELVE, [0.05, 2.02, 5.0], [0.05, 1.80, 0], 34], [HIELA + 0.05, [0.04, 2.24, 4.9], [0.04, 2.12, 0], 34], [PERO, [0.04, 2.24, 4.3], [0.04, 2.18, 0], 34]])); };
        if (z >= 1) { el(camara); return; } if (fuera < 1 || z > 0) V.pintar(el, 0.20);
        const p = sube(t, w('hazle') - 0.05, 0.4); const ab = habla(t, w('una'), HIELA, 0.026); ella(t, { giro: mez(0.18, 0.06, p), inclina: 0.03 + 0.05 * p, cabeza: [mez(0.10, 0.06, p), mez(0.10, 0.12, p), mez(0.03, -0.05, p)], cara: mezclar({ ...CARAS.susto, abreBoca: 0, linea: 1, boca: -0.55, mira: [0.35, -0.15] }, { ceja: 0.30, cejaI: 0.40, cejaD: -0.05, enojo: 0.30, pena: 0.25, abre: 0.88, ladeo: 0.3, ...boca(ab, { boca: 0.15, ancho: 0.054, dientes: 0.3 }), mira: [-0.12, -0.30], luz: 0.3 }, p) }, 14 + t, 0, { parpadea: [1.42] });
        const c = camara(...viaje(t, [[0, ...PARTIDA], [w('hazle') - 0.14, ...PARTIDA], [w('una') + 0.12, [0.22, 2.32, -0.02], [-0.80, 2.23, -2.7], 34], [VUELVE + 0.6, [0.16, 2.32, -0.18], [-0.80, 2.23, -2.7], 34]]));
        if (fuera < 1 && t < VUELVE) V.poner(c, { x: 520 + 640 * fuera, y: PARTIDO.y, alto: PARTIDO.alto, giro: -0.10, d: 1.5 }); else if (z > 0) V.poner(c, { x: mez(1100, 360, z), y: mez(PARTIDO.y, 640, z), alto: mez(PARTIDO.alto, LLENA, z), giro: -0.20 * (1 - z), d: 1.2 });
      }, { ambiente: (t) => (t >= VUELVE + 0.62 ? 0.20 : 0.075) }),
      plano({ tipo: 'PD', en: 'Pero' }, (camara, t) => {
        const A = fotosFamilia(e); cuartoRojo(e, { torso: 0.62, mangas: [0.55, 0.62] }); A.visible = true; e.mesa.visible = true; e.mesa.position.set(0, 0, 0); e.mesa.rotation.y = 0; A.position.set(0, 1.28, 0); A.rotation.set(0, 0, 0); const p1 = sube(t, w('perro') - 0.10, 0.28); const p2 = sube(t, w('porque') - 0.06, 0.28); A.album.pasar(p1 + p2); e.lGris.pantalla.position.set(0, 1.9, 0.9); e.lGris.pantalla.intensity = 1.0; const des = Math.max(pulso(t, w('perro') - 0.18, 0.42), pulso(t, w('porque') - 0.14, 0.42)); const punto = A.punto(mez(0.20, 0.12, des), mez(0.80, 0.78, des), 0.02 + 0.05 * (1 - des)); const senala = sube(t, w('sale') - 0.05, 0.3);
        posarEl(e, t, { pos: [-1.02, 0.62], giro: 2.0, cara: { boca: 0.5 } }, { respira: 0.4, manos: () => ({ manoI: indiceIzq(O, punto.clone().add(V3(-0.30 * senala, -0.10 * senala, 0.05)), { dedos: [0.80, 0.25, -0.55], palma: [0.25, -0.95, -0.05], codo: [-0.2, -1, 0.3] }) }) }); const T = A.punto(0.5, 0.5); const g = A.punto(0.51, 0.66);
        camara(...viaje(t, [[PERO - 0.06, [0.16, 2.02, 3.9], [T.x + 0.02, T.y - 0.10, T.z], 34], [w('porque') + 0.1, [0.12, 1.98, 3.2], [T.x + 0.06, T.y - 0.07, T.z], 34], [w('sale') - 0.02, [0.06, 1.94, 2.9], [T.x, T.y - 0.06, T.z], 34], [w('las'), [g.x, g.y, 1.25], [g.x, g.y - 0.03, g.z], 34]]));
      }, { ambiente: 0.20 }),
      plano({ tipo: 'PM', en: 'fotos' }, (camara, t) => {
        const V = ventana(e); const F = w('fotos'); const s = t - F; const sonrie = gesto(t, F + 0.05, 0.40, 0.5); const cree = 1 - sube(t, F + 0.75, 0.25); const x = lim((s - 0.22) / 0.95); const niega = 0.24 * Math.sin(x * Math.PI * 3) * Math.sin(x * Math.PI);
        V.pintar((cam2) => { cuartoRojo(e, { torso: 0.62, mangas: [0.55, 0.62] }); const k = lim(sonrie); posarEl(e, t, { pos: [0, 0], giro: -0.10, inclina: -0.03 * k, cabeza: [0.02 - 0.05 * k * cree, -0.04, 0.09 * k], cara: { boca: mez(-0.5, 0.95, k * cree), ancho: mez(0.052, 0.084, k * cree), linea: 1 }, manoI: ABAJO_I }, { respira: 0.5, manos: () => ({ manoI: { en: O.torso.localToWorld(V3(0.52, mez(0.20, 0.58, k), 0.40)).toArray(), dedos: [0.05, 1, 0.15], palma: [-0.5, 0, 0.85], pose: 'uno', codo: [0.7, -1, 0] } }) }); cam2(...viaje(t, [[F, [0.05, 2.06, 4.9], [0.05, 1.90, 0], 34], [w.fin, [0.05, 2.10, 4.4], [0.05, 1.98, 0], 34]])); }, 0.20);
        ella(t, { giro: 0.16, cabeza: [0.04, 0.10 + niega, -0.03], cara: { ceja: 0.30, cejaI: 0.35, enojo: 0.15, pena: 0.15, boca: mez(-0.1, 0.35, sube(s, 0.5, 0.4)), ladeo: 0.4, ancho: 0.056, linea: 1, abre: 0.82, mira: [0.34 - niega, -0.06], luz: 0.3 } }, 21 + t, 0, { parpadea: [F + 0.18] }); const c = camara(...PARTIDA); V.poner(c, { ...PARTIDO, x: 520, giro: -0.10, d: 1.5 });
      }),
    ],
  });
}
