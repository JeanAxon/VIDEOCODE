// 19 · Cada minuto se va otro billete y nadie promete que vuelva. Su hijo se sienta con ella: mensajes y comprobante, a la carpeta. Amanece.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, pulso, mezclar } from '../utileria/animar.js';
import { CARAS } from '../utileria/elenco.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, brillo, COLORES } from '../utileria/actores.js';
import { dinero } from '../utileria/dinero_hilo.js';
import { mesaCarpeta } from '../utileria/mesa_carpeta.js';
import { posarEn, dice, relleno } from '../utileria/acciones_16_19.js';
import { pieEnHilo, CAM_PISO } from './beat_18.js';

const w = palabras('beat_19'); const PARA = 0.52; const SUELA = 0.68; const DIA = w('denunciarlo') + 0.30;
const vuela = (t, a, d = 0.62) => lim((t - a) / d) ** 1.35;
/** Primera luz: sol bajo y tibio que gana al azul. */
const alba = (e) => { if (!e.alba) { const g = new THREE.Group(); const l = new THREE.DirectionalLight('#ffc27a', 0); l.position.set(-4.2, 3.2, 3.6); l.target.position.set(0, 1.5, -2.4); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 0.3, far: 16 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.018; l.shadow.radius = 5; const f = new THREE.HemisphereLight('#ffe9cf', '#8a7a68', 0); g.add(l, l.target, f); g.sol = l; g.cielo = f; e.alba = e.extra(g); } return e.alba; };
export function crear(e) {
  const plano = planoCon(e); const M = e.madre; const H = e.hijo; const noche = (o) => { e.lado('noche', o); e.rendija.encender(0); e.lNoche.celular.intensity = 0; e.bolsa.visible = false; };
  return armarBeat({
    id: 'beat_19', construir: construirCon(e), ambiente: 0.13,
    rotulos: [{ texto: 'CADA MINUTO|CUENTA', de: w('cada') + 0.10, a: w('Guarda') - 0.12, y: 122, px: 62, ...COLORES.rojo }],
    planos: [
      plano({ tipo: 'PD', en: 'No' }, (camara, t) => {
        noche({ madre: true }); const k = vuela(t, w('siempre') + 0.30, 0.80); dinero(e).poner(t, { u: PARA + 0.02 * sube(t, 0.2, 0.5), pisa: SUELA, tira: 0.45 + 0.55 * pulso(t, 0.15, 0.7), vuelan: [k], traga: 0.7 + 0.3 * sube(t, 1.2, 0.3) }); pieEnHilo(e, t, 1, {}, { respira: 0.4 });
        camara(...viaje(t, [[0, ...CAM_PISO], [w('se'), [0.28, 1.58, -0.42], [0.18, 0.05, -2.35], 34], [w('cada'), [0.20, 1.35, -0.72], [0.12, 0.05, -2.28], 34]]));
      }),
      plano({ tipo: 'PG', en: 'cada' }, (camara, t) => {
        noche({ madre: true }); const saltos = [w('minuto') + 0.02, w('esperas'), w('contra')]; const min = 8 + saltos.reduce((s, a) => s + gesto(t, a, 0.28, 1.6), 0) * 7; const golpe = saltos.reduce((s, a) => Math.max(s, pulso(t, a + 0.30, 0.6)), 0);
        dinero(e).poner(t, { u: PARA + 0.02, pisa: SUELA, tira: 0.5, vuelan: [1, ...saltos.map((a) => vuela(t, a + 0.08))], traga: 1, minuto: min }); relleno(e, [-0.55, 2.2, -2.0], 2.6); const mira = sube(t, w('que') - 0.1, 0.35) - sube(t, w('juega'), 0.35);
        pieEnHilo(e, t, 1, { inclina: 0.05 + 0.04 * golpe, cabeza: [mez(0.24, -0.06, mira), mez(0.06, -0.42, mira), 0.05 + 0.03 * golpe], cara: { ...CARAS.terror, abre: 1.08 + 0.10 * golpe, pena: 1.25, abreBoca: 0.018 + dice(t, w('minuto'), w('juega'), 0.03), mira: [mez(0.10, -0.45, mira), mez(-0.40, 0.20, mira)], luz: 0.4 } }, { respira: 1.6, tar: { en: [0.14, 1.70, -2.80] } }); brillo(M, { luz: 0.75, reflejo: 1.5 });
        for (const g of [M.cabeza, M.torso]) g.traverse((q) => { if (q.isMesh) q.castShadow = false; }); // su sombra redonda en la puerta parecía otra persona
        camara(...viaje(t, [[w('cada') - 0.06, [-1.10, 1.50, 3.75], [-0.20, 1.42, -3.3], 34], [w('contra'), [-1.06, 1.50, 3.50], [-0.20, 1.42, -3.3], 34], [w('Guarda'), [-1.05, 1.50, 3.40], [-0.20, 1.42, -3.3], 34]]));
      }),
      plano({ tipo: 'PM', en: 'Guarda' }, (camara, t) => {
        noche({ madre: true, hijo: true }); const C = mesaCarpeta(e); const luz = sube(t, DIA, 1.0); const a = alba(e); a.visible = true; a.sol.intensity = 2.5 * luz; a.cielo.intensity = 0.75 * luz + 0.10; relleno(e, [0.05, 2.5, -1.35], 4.2 * (1 - 0.35 * luz));
        const m = sube(t, w('mensajes') - 0.10, 0.50); const c = sube(t, w('comprobante') - 0.10, 0.55); const cierra = sube(t, w('para') + 0.02, 0.42); const alza = sube(t, w('denunciarlo') + 0.24, 0.72); const arriba = sube(t, w('mensajes') - 0.25, 0.35) * (1 - sube(t, w('para') + 0.05, 0.4)); /* 1 mientras la cámara mira desde arriba: los dos se echan atrás y la nariz no entra en cuadro */ const mira = sube(t, w('ese') + 0.10, 0.45); const alto = mez(0.80, 1.285, alza);
        const pecho = () => { const q = M.torso.localToWorld(V3(0.02, 0.36, 0.45)); const r = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 - 0.10, 0, 0)).premultiply(M.torso.getWorldQuaternion(new THREE.Quaternion())); const ini = { p: V3(-0.10, 1.206, -1.83), r: new THREE.Quaternion() }; const rot = ini.r.slerp(r, alza); const centro = V3(0.21, 0, 0).applyQuaternion(rot); const fin = q.sub(centro); return { pos: ini.p.lerp(fin, alza).add(V3(0, 0.16 * Math.sin(Math.PI * alza), 0.12 * Math.sin(Math.PI * alza))), rot }; };
        const pieM = [[-0.52, 0.09, -2.50, 0.1], [-0.26, 0.09, -2.46, 0.1]]; const pieH = [[0.28, 0.09, -2.50, -0.1], [0.56, 0.09, -2.46, -0.1]];
        posarEn(M, t, { pos: [-0.39, alto, mez(-2.74, -2.60, alza)], giro: mez(0.20, 0.10, alza), inclina: mez(0.13, 0.03, arriba) * (1 - alza) + 0.10 * Math.sin(Math.PI * alza), pies: pieM, cabeza: [mez(mez(0.24, -0.02, arriba), 0.0, alza), mez(0.14, mez(-0.10, 0.34, mira), alza), 0.03], cara: mezclar({ ...CARAS.valor, enojo: 0, pena: 0.75, abreBoca: 0, linea: 1, boca: -0.20, abre: 0.92, mira: [0.15, -0.42] }, { ceja: 0.25, pena: 0.40, enojo: 0.15, boca: 0.28, ancho: 0.062, linea: 1, abre: 1.0, mira: [mez(-0.15, 0.40, mira), 0.05], luz: 0.4 }, alza) }, { parpadea: [4.95, 7.35], manos: () => {
          C.poner({ cierra, m, c, en: alza > 0 ? pecho() : null }); const hoja = C.comprobante.localToWorld(V3(-0.245, 0.040, 0.085)); // la mano ya espera sobre el margen izquierdo de la hoja, con el pulgar encima, y la lleva a la carpeta
          const empuja = { en: hoja.toArray(), dedos: [0.92, -0.10, 0.36], palma: [0, -1, -0.05], pose: 'apoyada', codo: [-0.8, 0.1, -0.5] }; const b = C.borde(0.06); const tapa = { en: b.clone().add(V3(-0.13 + 0.06 * cierra, 0.05, -0.09)).toArray(), dedos: [0.75, -0.15, 0.45], palma: [0.2, -0.95, 0], pose: 'copa', codo: [-0.8, 0.1, -0.5] };
          const abraza = { en: C.carpeta.localToWorld(V3(-0.055, 0.030, 0.06)).toArray(), dedos: [0.90, 0.10, 0.42], palma: [0.35, 0, -0.95], pose: 'copa', codo: [-0.8, -0.8, 0] }; const D2 = mezclar(empuja, tapa, sube(t, w('para') - 0.26, 0.30)); const D3 = mezclar(D2, abraza, sube(t, w('denunciarlo') + 0.06, 0.36)); const I0 = { en: [-0.12, 1.225, -2.40], dedos: [-0.3, -0.05, 0.9], palma: [0, -1, 0], pose: 'apoyada', codo: [0.6, -0.2, -0.6] }; const I1 = { en: C.carpeta.localToWorld(V3(0.475, 0.062, 0.16)).toArray(), dedos: [-0.90, 0.10, 0.42], palma: [-0.35, 0, -0.95], pose: 'copa', codo: [0.7, -0.8, 0] }; return { manoD: D3, manoI: mezclar(I0, I1, sube(t, w('denunciarlo') + 0.06, 0.36)) };
        } }); brillo(M, { luz: mez(0.75, 1, luz), reflejo: 1.4 });
        const toma = sube(t, w('mismo') - 0.12, 0.42); posarEn(H, t, { pos: [0.42, mez(0.80, 1.322, sube(t, w('denunciarlo') + 0.34, 0.72)), mez(-2.78, -2.66, alza)], giro: mez(-0.22, -0.45, alza), inclina: mez(0.13, 0.03, arriba) * (1 - alza), pies: pieH, cabeza: [mez(mez(0.24, 0.0, arriba), 0.10, alza), mez(-0.10, -0.24, alza), 0.05], cara: mezclar({ ceja: 0.3, pena: 0.4, boca: 0.05, ancho: 0.058, linea: 1, abre: 0.92, mira: [-0.10, -0.42] }, { ceja: 0.35, pena: 0.2, boca: 0.5, ancho: 0.070, linea: 1, abre: 0.95, mira: [-0.40, -0.05] }, alza) }, { fase: 0.7, parpadea: [6.9], manos: () => {
          const q = C.mensajes.localToWorld(V3(0.17, 0.02, 0.06)); const empuja = { en: q.add(V3(0.11, 0.015, -0.10)).toArray(), dedos: [-0.62, -0.10, 0.75], palma: [0, -1, -0.05], pose: 'apoyada', codo: [0.8, 0.1, -0.5] }; const quieta = { en: [0.46, 1.225, -2.36], dedos: [-0.2, -0.05, 0.9], palma: [0, -1, 0], pose: 'apoyada', codo: [-0.6, -0.2, -0.6] }; const brazo = { en: M.torso.localToWorld(V3(0.37, 0.42, 0.06)).toArray(), dedos: [-0.75, 0.20, 0.55], palma: [-0.70, 0, -0.55], pose: 'copa', codo: [-0.3, -1, -0.2] };
          return { manoD: mezclar(quieta, brazo, toma), manoI: mezclar(mezclar(empuja, { en: [0.72, 1.225, -2.10], dedos: [-0.2, -0.05, 0.9], palma: [0, -1, 0], pose: 'apoyada', codo: [0.8, -0.2, -0.5] }, sube(t, w('comprobante') - 0.12, 0.3)), { en: [0.80, 1.36, -2.60], dedos: [0, -1, 0.15], palma: [-1, 0, 0.1], pose: 'relajada', codo: [0.4, -0.3, -1] }, alza) }; } }); brillo(H, { luz: mez(0.7, 1, luz) });
        const pm = [[0.04, 2.28, 2.05], [0.02, 1.66, -2.4], 34]; const pd = [[-0.115, 3.98, -1.44], [-0.115, 1.20, -1.70], 34]; const pd2 = [[-0.115, 3.84, -1.44], [-0.115, 1.20, -1.70], 34]; /* casi cenital: caben las dos hojas enteras y la cara de ella queda fuera */ const fin = [[0.04, 2.20, 2.45], [0.04, 1.98, -2.5], 34];
        camara(...viaje(t, [[w('Guarda') - 0.06, ...pm], [w('Guarda') + 0.16, ...pm], [w('mensajes') + 0.12, ...pd], [w('para') + 0.12, ...pd2], [w('denunciarlo') + 0.55, ...fin], [w.fin, [0.04, 2.20, 2.20], [0.04, 2.00, -2.5], 34]]));
      }, { ambiente: (t) => mez(0.13, 0.30, sube(t, DIA, 1.0)) }),
    ],
  });
}
