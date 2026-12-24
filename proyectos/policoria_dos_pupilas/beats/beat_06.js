// Hazlo tú: se tapa un ojo; al destaparlo se encoge un poco la pupila del que NUNCA se tapó.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, actuar, sube, gesto, mezclar, viaje } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { montarEspejo } from '../utileria/espejo.js';
import { enfocar } from '../utileria/poses.js';

// Pupila visible: 0.44 del iris con el otro ojo tapado → 0.335 al destaparlo (24 % menos: se nota y sigue siendo «un poco»).
const MEDIA = 0.385; const GRANDE = 0.44; const CHICA = 0.335; const luzDe = (r) => (1 - r / 0.44) * 2;
const w = palabras('beat_06'); const TAPA = w('tápate'); const SEG = w('segundos'); const DES = w('Destápalo'); const OTRA = w('otra'); const POCO = w('poco');
const CUERPO = { pos: [0, 1.20, -0.35], inclina: 0.30, cabeza: [-0.30, 0, 0] };
const APOYADO = (x) => ({ en: [x, 1.06, 0.44], dedos: [-x * 0.48, -0.1, 1], palma: [0, -1, 0], pose: 'abierta', codo: [Math.sign(x), 0.3, -0.2] });
/** Palma ahuecada delante del ojo derecho; `baja` la aparta. */
const palma = (o, baja = 0) => ({ en: [o.x - 0.108 - 0.60 * baja, o.y - 0.078 - 0.62 * baja, o.z + 0.080], dedos: [0.80, 0.60, -0.04], palma: [0.06, 0, -1], pose: 'copa', codo: [-1, -0.25, 0.25] });
const actua = (e, t) => {
  e.papa.posar(CUERPO); const o = e.papa.punto('ojoD'); const quieto = 1 - sube(t, TAPA - 0.3, 0.5) * (1 - sube(t, POCO, 0.4)); e.espejo.encender(0.05 + 0.95 * sube(t, 0.42, 0.35));
  const r = GRANDE * 1; const pup = mezclar(mezclar(MEDIA, r, sube(t, TAPA + 0.5, 1.1)), CHICA, sube(t, OTRA - 0.05, 0.75));
  actuar(e.papa, t, [
    { ...CUERPO, pos: [0, 1.22, -0.6], inclina: 0.12, cabeza: [-0.12, 0.22, 0.03], cara: { boca: 0.35, ancho: 0.06, abre: 0.9, mira: [0.05, 0] }, manoD: { loc: true, en: [-0.54, 0.62, 0.34], dedos: [-0.1, 1, 0.1], palma: [0.2, 0, 1], pose: 'uno', codo: [-0.7, -0.9, 0] }, manoI: { loc: true, en: [0.46, -0.02, 0.10], dedos: [0.1, -1, 0.15], palma: [-1, 0, 0.1], pose: 'relajada', codo: [1, 0, -0.4], estira: 1.05 } },
    { t: 0.62, d: 0.6, ...CUERPO, cara: { boca: 0.55, ceja: 0.5, abre: 1, mira: [0, 0] }, manoD: APOYADO(-0.42), manoI: APOYADO(0.42) },
    { t: TAPA - 0.12, d: 0.62, manoD: palma(o), cara: { ceja: 0.25, boca: 0.1, ancho: 0.055 } },
    { t: DES - 0.05, d: 0.7, seco: true, manoD: palma(o, 0.42), cara: { ceja: 0.1 } },
    { t: OTRA - 0.3, d: 0.5, cara: { ceja: 0.6, boca: 0.3 } },
    { t: POCO - 0.1, d: 0.45, cabeza: [-0.30, 0.05, 0.07], cara: { ceja: 1.0, boca: 0.8, ancho: 0.082, abreBoca: 0.045, arriba: 0.15, dientes: 1 } },
  ], { respira: quieto, parpadea: [1.15] });
  e.papa.expresar({ ...e.papa.expresion, luz: luzDe(pup) }); e.papa.brilloOjos({ luz: 1.4 + 0.6 * sube(t, 0.42, 0.35), ventana: [-0.75, 1.25, 0.75], reflejo: 0.8 }); const { u } = e.papa.ojoI.globo; u.uGuia.value = GRANDE; u.uGuiaK.value = sube(t, SEG + 0.45, 0.4) * (1 - sube(t, w.fin - 0.1, 0.1));
};
// Quieta mientras tapa y destapa; luego entra al ojo que nunca se tapó y vuelve a quedarse quieta ANTES de que la pupila se encoja: el cambio de tamaño no lo finge la cámara.
const cerca = (e, d = 1.9) => { const a = e.papa.punto('ojoI'); const b = e.papa.punto('ojoD'); const x = a.x * 0.54 + b.x * 0.46; return [[x, a.y + 0.02, a.z + d], [x, a.y - 0.012, a.z], 26]; };
const LEJOS = [[0, 2.12, 3.75], [0, 1.90, 0], 34];
export const beat06 = armarBeat({
  id: 'beat_06', cuenta: (t) => (t > SEG - 0.05 && t < DES + 0.1 ? 0.03 + 2.98 * Math.min(1, (t - SEG) / 1.15) : 0),
  construir(ctx, { grupo }) { const espejo = montarEspejo(grupo); const papa = crearPersona('papa').tono(0.84); espejo.g.add(papa.grupo); return { espejo, papa, marcas: { rostros: [papa] } }; },
  planos: [
    { tipo: 'PM', en: 'Haz', cuadros: [['06a', 'Frente al espejo', 1.4]], montar(e, camara, t) { actua(e, t); e.papa.punto('ojoI'); e.espejo.enmarcar(camara(...LEJOS)); } },
    { tipo: 'PP', en: 'tápate', cuadros: [['06b', 'Un ojo tapado', 4.2], ['06c', 'Se destapa y la otra se encoge', 7.5]], montar(e, camara, t) { e.espejo.enmarcar(null); e.papa.posar(CUERPO); const c = cerca(e); const i = e.papa.punto('ojoI'); const ojo = [[i.x - 0.02, i.y + 0.01, i.z + 1.02], [i.x - 0.02, i.y - 0.035, i.z], 26]; actua(e, t); enfocar(camara, viaje(t, [[TAPA - 0.06, [0, 2.10, 2.9], [0, 1.93, 0], 34], [SEG, ...c], [DES + 0.25, ...c], [w('luz') + 0.05, ...ojo], [9, ...ojo]])); } },
    { tipo: 'PR', en: 'poco', antes: 0.1, cuadros: [['06d', 'Funciona', 8.3]], montar(e, camara, t) { e.espejo.enmarcar(null); actua(e, t); enfocar(camara, viaje(t, [[POCO - 0.1, [0.05, 2.12, 2.75], [0, 1.97, 0], 34], [w.fin, [0.05, 2.12, 3.1], [0, 1.95, 0], 34]])); } },
  ],
});
void gesto;
