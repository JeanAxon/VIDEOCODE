// Gancho: su ojo con dos pupilas y el dolor, desde el primer fotograma. La cámara retrocede y luego vuelve al ojo.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, actuar, sube, onda, mezclar, viaje } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { consultorio, banqueta, luces } from '../utileria/lugares.js';
import { crearAvion, crearLinterna } from '../utileria/objetos_policoria.js';
import { sujetarLapiz } from '../utileria/agarres.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';
import { ninoCamilla, ABRAZA_COSTADO, encuadreOjo, enfocar } from '../utileria/poses.js';

const w = palabras('beat_01'); const COLICO = w('cólico'); const MED = w('médicos'); const DOS = w('dos');
const DUELE = { enojo: 0.8, pena: 0.3, ceja: -0.6, abre: 0.86, abajo: 0.25, boca: -1, ancho: 0.06, luz: 0.22 };
const actua = ({ nino, lugar, lin, medico }, t) => {
  actuar(nino, t, [
    { ...ninoCamilla(), ...ABRAZA_COSTADO, inclina: 0.05, cabeza: [0.03, -0.05, -0.05], cara: DUELE },
    { t: w('un'), d: 0.5, inclina: 0.20, lado: -0.07, cabeza: [0.16, -0.14, -0.15], cara: { pena: 1, enojo: 0.3, ceja: -0.3, abre: 0.05, abajo: 0.6, boca: -1.2, ancho: 0.066 } },
    { t: w('riñón') + 0.35, d: 0.5, cabeza: [0.10, -0.10, -0.12], cara: { abre: 0.5, enojo: 0.15 } },
    { t: MED + 0.12, d: 0.4, inclina: 0.03, lado: -0.02, cabeza: [-0.03, 0.10, -0.03], cara: { pena: 0.2, enojo: 0, ceja: 1, abre: 1, abajo: 0, boca: 0, ancho: 0.034, abreBoca: 0.05, mira: [0.10, 0.02], luz: 0.12 } },
  ], { respira: 1.6, parpadea: [w('encuentran') + 0.04], /* parpadea al llegar la luz, antes de nombrar las dos pupilas */ luego: (r) => { r.pies = r.pies.map((p, i) => [p[0], p[1], p[2] + 0.02 * onda(t, 1.9, i * 0.5), p[3], p[4]]); } });
  nino.brilloOjos({ ventana: [-0.8, 1.05, 0.8], luz: 1.2 }); lugar.rinon(sube(t, COLICO + 0.35, 0.35) * (0.72 + 0.28 * Math.cos((t - COLICO) * 7)));
  const k = sube(t, MED - 0.05, 0.6); const v = k > 0.01 && t < DOS - 0.06; lin.visible = medico.grupo.visible = v; medico.cabeza.visible = medico.torso.visible = false; medico.brazos[1].mano.visible = medico.brazos[1].manga.visible = medico.brazos[1].carne.visible = medico.brazos[1].puño.visible = false; for (const p of medico.grupo.children) if (p.isMesh) p.visible = p === medico.brazos[0].manga || p === medico.brazos[0].carne || p === medico.brazos[0].puño;
  if (v) { const en = mezclar([1.75, 1.35, 1.15], [0.80, 1.46, 0.78], k); const m = sujetarLapiz(lin, { en, hacia: nino.punto('ojoI'), dedos: [-0.72, 0.52, -0.46], palma: [-0.45, -0.1, -0.88] }); medico.posar({ pos: [1.35, 1.25, 1.55], giro: Math.PI + 0.5, cara: {}, manoD: { ...m, codo: [0.8, -0.9, 0.3] } }); }
};
const lejos = (nino, t) => { const A = encuadreOjo(nino, 0.9); const B = [[-0.30, 1.52, 4.35], [0.03, 1.22, 0], 34]; const C = [[-0.16, 1.46, 3.75], [0.10, 1.20, -0.1], 34]; const D = [[0.06, 1.46, 3.55], [0.17, 1.20, 0], 34]; return viaje(t, [[0.10, ...A], [COLICO + 0.1, ...B], [MED, ...C], [DOS, ...D]]); };
export const beat01 = armarBeat({
  id: 'beat_01',
  construir(ctx, { grupo }) {
    const lugar = consultorio(); grupo.add(lugar); const l = luces(grupo, {}); const nino = crearPersona('nino').tono(1.05); const medico = crearPersona('medico'); const lin = crearLinterna(); grupo.add(nino.grupo, medico.grupo, lin);
    const avion = crearAvion(); avion.scale.setScalar(0.85); avion.position.set(-0.66, 0.684, 0.02); avion.rotation.set(0, 0.7, 0); grupo.add(avion); void banqueta;
    return { lugar, nino, medico, lin, l, avion, marcas: { rostros: [nino], apoyos: [apoyoDe('avion', avion, 0.582)], superficies: [mesaMarca('camilla', 0, 0.582, 0, 2.3, 0.86)] } };
  },
  rotulos: [{ texto: 'DOS PUPILAS', y: 812, a: 0.95 }, { texto: 'DOS PUPILAS', y: 812, de: w('dos') + 0.12 }],
  planos: [
    { tipo: 'PP', en: 'Llevas', cuadros: [['01a', 'Dos pupilas (primer fotograma)', 0]], montar(e, camara, t) { actua(e, t); enfocar(camara, lejos(e.nino, t)); } },
    { tipo: 'PM', en: 'cólico', cuadros: [['01b', 'El cólico', 2.6], ['01c', 'Llega la linterna', 4.2]], montar(e, camara, t) { actua(e, t); enfocar(camara, lejos(e.nino, t)); } },
    { tipo: 'PP', en: 'dos', cuadros: [['01d', 'La luz cierra las dos', 5.9]],
      montar(e, camara, t) {
        actua(e, t); const k = sube(t, DOS + 0.28, 0.5); e.nino.expresar({ ceja: 0.9, abre: 1, boca: 0, ancho: 0.034, abreBoca: 0.03, luz: 0.05 + 0.95 * k }); e.nino.brilloOjos({ ventana: [-0.8, 1.05, 0.8], luz: 1.15 + 0.2 * k, lampInt: k, lampara: [0.62, 0.45, 1] });
        enfocar(camara, viaje(t, [[DOS - 0.06, ...encuadreOjo(e.nino, 1.18)], [DOS + 0.9, ...encuadreOjo(e.nino, 0.90)], [6.4, ...encuadreOjo(e.nino, 0.80)]]));
      } },
  ],
});
