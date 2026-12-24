// ¿Ve doble? El niño ve SIEMPRE un solo avión; la imagen doble es de quien tiene una pupila falsa.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, actuar, sube, onda, viaje } from '../utileria/animar.js';
import { crearPersona } from '../utileria/persona.js';
import { consultorio, banqueta, luces, escritorio } from '../utileria/lugares.js';
import { crearAvion, crearLampara, crearHalo } from '../utileria/objetos_policoria.js';
import { crearTela } from '../utileria/tela.js';
import { centroPuño } from '../utileria/agarres.js';
import { apoyoDe, mesaMarca } from '../utileria/marcas.js';
import { ninoCamilla, papaCamilla, enfocar } from '../utileria/poses.js';

const w = palabras('beat_11'); const DOS = w('dos'); const PERO = w('Pero'); const NO = w('no'); const LOS = w('Los'); const DESL = w('deslumbramiento'); const DOBLE = w('doble', 2);
const pregunta = (e, t) => {
  e.a.visible = true; e.c.visible = e.d.visible = false; e.espalda.grupo.visible = e.asiento.visible = t < PERO - 0.05; const sub = sube(t, 0.05, 0.7); const osc = 0.015 * onda(t, 1.7);
  const MD = { en: [-0.60, 1.10 + 0.28 * sub + osc, 0.50], dedos: [0.10, 1, 0.08], palma: [0.55, -0.05, 0.83], codo: [-0.9, -0.7, -0.1] };
  actuar(e.papa, t, [
    { ...papaCamilla(-0.16), cabeza: [0.06, -0.05, -0.02], cara: { boca: 0.2, ancho: 0.055, abre: 0.95, mira: [-0.12, -0.05], luz: 0.3 }, manoD: { ...MD, pose: 'agarre' }, manoI: { loc: true, en: [0.18, 0.18, 0.30], dedos: [-0.1, -0.1, 1], palma: [0, -1, 0], pose: 'relajada', codo: [1, -0.2, -0.3] } },
    { t: 0.45, d: 0.5, cabeza: [0.06, 0.12, 0.12], cara: { cejaI: 1.1, cejaD: -0.15, pena: 0.35, boca: -0.1, ladeo: 0.9, ancho: 0.05, abre: 0.98, mira: [0.10, -0.12] } },
    { t: DOS - 0.15, d: 0.45, manoI: { en: [0.23, 1.62, 0.52], dedos: [0.06, 1, 0.05], palma: [-0.12, 0, 1], pose: 'dos', codo: [0.9, -0.9, 0.1] } },
    { t: w('doble') - 0.1, d: 0.4, inclina: 0.08, cabeza: [0.08, 0.16, -0.10], cara: { cejaI: 0.6, cejaD: 0.8, abreBoca: 0.02, ancho: 0.045 } },
  ], { parpadea: [0.4, 1.9] }); const m = { ...e.papa.brazos }; void m; e.papa.brilloOjos({ luz: 1.8 });
  const p = centroPuño({ ...MD, escala: 1.42 }, [0, -0.05, 0.10]); e.avion.position.copy(p).add(new THREE.Vector3(0.0, 0.10, 0.03)); e.avion.rotation.set(-0.12, 0.85 + 0.12 * onda(t, 3.1), 0.12); e.avion.helice.rotation.z = t * 9;
  actuar(e.espalda, t, [{ pos: [0.68, 0.57, 1.62], giro: Math.PI + 0.32, cabeza: [-0.14, 0.02, 0.04], pies: [[0.74, 0.12, 1.18, 3.3], [0.50, 0.12, 1.22, 3.3]], cara: {} }, { t: DOS, d: 0.5, cabeza: [-0.12, 0.16, -0.06] }]);
};
export const beat11 = armarBeat({
  id: 'beat_11',
  construir(ctx, { grupo }) {
    const a = new THREE.Group(); a.add(consultorio()); luces(a, {}); const papa = crearPersona('papa').tono([1.26, 1.18, 1.10]); const espalda = crearPersona('nino'); const avion = crearAvion(); const b = banqueta(0.62); b.scale.y = 0.8; b.position.set(0.68, 0, 1.62); a.add(papa.grupo, espalda.grupo, avion, b);
    const c = new THREE.Group(); c.add(consultorio({ lado: 'ventana' })); luces(c, {}); const nino = crearPersona('nino').tono(0.9); c.add(nino.grupo);
    const d = new THREE.Group(); d.add(escritorio({ fondo: '#241d33' })); luces(d, { sol: 0.7, desde: [1.5, 3, 4], hacia: [0, 0.6, 0], contra: 0.2 }); const tela = crearTela({ color: 'gris', agujeros: [{ x: 0, y: 0, r: 0.16 }] }); tela.grupo.position.z = 1.2; d.add(tela.grupo);
    const lamp = (tenue) => { const g = new THREE.Group(); const l = crearLampara({ base: [0.18, 0, -0.80], codo: [0.30, 0.38, -0.85], cabeza: [0, 0.74, -0.55], mira: [0.10, 0.70, 2.0] }); g.add(l); const h = new THREE.Sprite(crearHalo(true)); h.position.set(0, 0.74, -0.40); g.add(h); g.halo = h; g.l = l; l.halo.visible = false; if (tenue) g.traverse((o) => { if (o.material && !o.isSprite) { o.material = o.material.clone(); o.material.transparent = true; o.material.depthWrite = false; o.castShadow = false; } }); d.add(g); return g; };
    const l1 = lamp(false); const l2 = lamp(true); grupo.add(a, c, d);
    return { a, c, d, papa, espalda, asiento: b, avion, nino, tela, l1, l2, marcas: { rostros: [papa, nino], apoyos: [apoyoDe('banqueta', b, 0), apoyoDe('bastidor', tela.grupo, 0)], superficies: [mesaMarca('piso', 0, 0, 2.5, 9, 9, a), mesaMarca('escritorio', 0, 0, 1.9, 8, 6, d)] } };
  },
  rotulos: [{ texto: 'PUPILA FALSA', de: w('falsos') - 0.05 }],
  planos: [
    { tipo: 'OTS', en: 'Uno', cuadros: [['11a', '¿Ves dos?', 2.3]], montar(e, camara, t) { pregunta(e, t); enfocar(camara, viaje(t, [[0, [0.10, 2.18, 6.2], [0.0, 1.40, 0.2], 34], [PERO, [-0.12, 2.12, 5.5], [-0.06, 1.42, 0.2], 34]])); } },
    { tipo: 'POV', en: 'Pero', cuadros: [['11b', 'Un solo avión', 3.1]], montar(e, camara, t) { pregunta(e, t); const p = e.avion.position; enfocar(camara, viaje(t, [[PERO - 0.06, [0.36, 1.74, 4.1], [-0.36, p.y - 0.03, 0.3], 34], [NO + 0.1, [0.30, 1.74, 3.6], [-0.42, p.y - 0.02, 0.3], 34]])); } },
    { tipo: 'PM', en: 'no', cuadros: [['11c', 'Uno solo', 4.3]],
      montar(e, camara, t) {
        e.c.visible = true; e.a.visible = e.d.visible = false; const niega = Math.sin((t - NO) * 13) * 0.24 * (1 - sube(t, NO + 0.65, 0.3));
        actuar(e.nino, t, [{ ...ninoCamilla(0.0), giro: 0.04, lado: 0, cabeza: [-0.02, 0, 0.02], cara: { boca: 0.6, ancho: 0.065, ceja: 0.2, abre: 0.9, luz: 0.3 }, manoD: { loc: true, en: [-0.17, 0.13, 0.22], dedos: [0.12, -0.12, 1], palma: [0, -1, -0.1], pose: 'relajada', codo: [-1, -0.2, -0.3] }, manoI: { loc: true, en: [0.17, 0.13, 0.22], dedos: [-0.12, -0.12, 1], palma: [0, -1, -0.1], pose: 'relajada', codo: [1, -0.2, -0.3] } },
          { t: w('le') - 0.1, d: 0.42, lado: -0.04, cabeza: [-0.05, 0.06, -0.10], cara: { boca: 1.0, ancho: 0.085, abreBoca: 0.078, arriba: 0.08, dientes: 1, ceja: 0.55, abre: 0.86, abajo: 0.3 }, manoD: { en: [-0.385, 1.16, 0.36], dedos: [-0.08, 1, 0.04], palma: [0.18, 0, 1], pose: 'uno', codo: [-0.9, -0.9, 0] } }], { luego: (r) => { r.cabeza = [r.cabeza[0], r.cabeza[1] + niega, r.cabeza[2]]; r.lado += 0.012 * Math.sin(t * 16) * sube(t, w('pasaba'), 0.2); } });
        e.nino.brilloOjos({ luz: 1.2 }); enfocar(camara, viaje(t, [[NO - 0.06, [0.0, 1.58, 3.7], [-0.03, 1.34, 0], 34], [LOS, [0.0, 1.58, 3.35], [-0.03, 1.38, 0], 34]]));
      } },
    { tipo: 'POV', en: 'Los', cuadros: [['11d', 'Con una pupila falsa', 6.3], ['11e', 'Deslumbra', 7.7], ['11f', 'Se ve doble', 8.9]], ambiente: 0.12,
      montar(e, camara, t) {
        e.d.visible = true; e.a.visible = e.c.visible = false; e.tela.poner({ luz: 0.1 }); const g = sube(t, DESL - 0.05, 1.0); const q = sube(t, w('imagen') + 0.05, 0.75); const late = 1 + 0.03 * onda(t, 1.3);
        e.l1.position.x = -0.15 * q; e.l2.position.x = -0.15 * q + 0.32 * q; e.l2.visible = q > 0.01; e.l1.l.encender(0.55 + 0.45 * g); e.l2.l.encender(0.75);
        e.l1.halo.scale.setScalar((0.40 + 2.0 * g - 1.2 * q) * late); e.l1.halo.material.opacity = 0.35 + 0.62 * g - 0.22 * q; e.l2.halo.scale.setScalar(1.0 * late); e.l2.halo.material.opacity = 0.55 * q; e.l2.traverse((o) => { if (o.material && !o.isSprite) o.material.opacity = 0.55 * q; });
        enfocar(camara, viaje(t, [[LOS - 0.06, [0.42, 1.05, 3.9], [0.0, 0.64, 1.2], 34], [w('sí'), [0.03, 0.73, 2.16], [0.0, 0.67, 0], 34], [w.fin, [0.0, 0.72, 2.0], [0.0, 0.675, 0], 34]]));
      } },
  ],
});
