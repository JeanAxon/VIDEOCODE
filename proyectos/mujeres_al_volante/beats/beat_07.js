// Beat 07 · «Entonces él saca que las mujeres ven peor y algo pega. En laboratorio tardaron un poco más en captar hacia dónde iba algo.»
// Recreación: la prueba real midió cuánto tiempo necesitaban ver el movimiento, no cuánto tardaban en levantar el brazo; por eso va rotulada «EN CÁMARA LENTA». Las franjas suben y los dos aciertan: señalan hacia arriba.
import * as THREE from 'three';
import { bola } from '../utileria/malla.js';
import { armarBeat } from '../utileria/montaje.js';
import { llaves } from '../utileria/objetos.js';
import { sujetar } from '../utileria/agarres.js';
import { decorado, persona, entrar, gesto } from '../utileria/escena.js';
import { pantalla, luzFranjas, yemaEn } from '../utileria/laboratorio.js';
import { palabras, sube, curva } from '../utileria/animar.js';
import { poses, viva, abrir, mecerLlaves, mecerPelo, camina } from '../utileria/accion.js';

const w = palabras('beat_07');

/* 1 · sube el índice por fuera, se señala el ojo y da dos toques en el aire; las llaves cuelgan del puño y no se acercan a la cara */
const EL1 = [
  { giro: 0.56, inclina: 0.0, cara: gesto('neutra', { cabeza: [0.06, 0.12, 0.02], ceja: 0.1, abre: 0.85, boca: 0.2, mira: [0.16, -0.12] }) },
  { t: w('él') - 0.18, d: 0.30, giro: 0.62, inclina: 0.03, cara: gesto('descaro', { cabeza: [0.0, 0.06, -0.02], abreI: 0.9, abreD: 0.8, cejaI: 0.5, mira: [0.14, 0.02], abreBoca: 0.010 }) },
  { t: w('saca') - 0.10, d: 0.24, q: 0.6, cara: gesto('descaro', { cabeza: [-0.04, 0.10, -0.08], abreI: 0.95, abreD: 0.72, cejaI: 0.85, mira: [0.10, 0.0], abreBoca: 0.024 }) },
  { t: w('mujeres') - 0.06, d: 0.24, cara: gesto('descaro', { cabeza: [-0.10, 0.06, 0.06], abreI: 0.85, abreD: 0.70, cejaI: 1.05, mira: [0.12, -0.02], abreBoca: 0.030 }) },
];
const ALZA = 0.34; const toque = (t) => [w('saca') + 0.10, w('saca') + 0.38].reduce((m, a) => m + 0.035 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - a) / 0.22))), 0);
const ELLA1 = [{ giro: -2.35, cara: gesto('hartazgo', { cabeza: [0, 0.05, 0] }) }, { t: w('saca') + 0.16, d: 0.30, q: 0.5, giro: -2.42, cara: gesto('hartazgo', { cabeza: [-0.06, 0.12, 0.14] }) }];
/* 2 · «ven peor»: le duele; se apaga la fiesta y entran las franjas */
const ELLA2 = [
  { giro: -0.16, inclina: 0.0, cara: gesto('hartazgo', { cabeza: [-0.03, -0.14, 0.03], cejaI: 0.5, enojo: 0.35, abre: 0.88, boca: -0.3, mira: [-0.30, 0.04] }) },
  { t: w('peor') - 0.04, d: 0.16, inclina: -0.05, cara: gesto('susto', { cabeza: [-0.08, -0.12, 0.02], abre: 1.02, ceja: 0.6, pena: 0.7, abreBoca: 0.0, boca: -0.4, aprieta: 0.6, mira: [-0.30, 0.02] }) },
  { t: w('peor') + 0.36, d: 0.36, giro: -0.10, inclina: 0.03, cara: gesto('verguenza', { cabeza: [0.10, -0.24, 0.07], pena: 1.0, ceja: 0.15, abre: 0.72, aprieta: 0.8, boca: -0.65, mira: [-0.16, -0.20] }) },
  { t: 3.34, d: 0.36, inclina: 0.0, cara: gesto('neutra', { cabeza: [-0.08, -0.30, 0.02], enojo: 0.25, pena: 0.35, ceja: 0.2, abre: 0.96, aprieta: 0.5, boca: -0.25, mira: [-0.20, 0.14] }) },
];
const BAJA = [w('y') + 0.10, 0.62]; const FIESTA = { clave: 2.5, naranja: 2.6, azul: 2.6, relleno: 0.75 }; const APAGADA = { clave: 0.55, naranja: 1.5, azul: 0.8, relleno: 0.55 };
/* 3 y 4 · cámara lenta: él sube el brazo primero; ella busca un poco más y también acierta */
const EL_ALZA = [w('tardaron') - 0.16, 1.05]; const ELLA_ALZA = [w('captar') + 0.36, 0.86];
const ELLA4 = [
  { giro: -0.50, inclina: 0.03, cara: gesto('neutra', { cabeza: [0.02, -0.16, 0.0], enojo: 0.7, ceja: -0.05, abre: 0.82, aprieta: 0.5, boca: -0.15, mira: [-0.16, -0.10] }) },
  { t: 6.24, d: 0.40, cara: gesto('neutra', { cabeza: [-0.10, -0.12, 0.02], enojo: 0.7, ceja: 0.0, abre: 0.90, aprieta: 0.5, boca: -0.15, mira: [-0.16, 0.24] }) },
  { t: 6.66, d: 0.26, cara: gesto('neutra', { cabeza: [0.0, -0.18, 0.06], enojo: 0.6, ceja: 0.0, abre: 0.88, aprieta: 0.5, boca: -0.1, mira: [-0.20, -0.02] }) },
  { t: 6.94, d: 0.40, giro: -0.55, inclina: 0, cara: gesto('neutra', { cabeza: [-0.12, -0.12, 0.03], enojo: 0.35, ceja: 0.15, abre: 1.02, aprieta: 0.35, boca: 0.15, mira: [-0.14, 0.24] }) },
  { t: 7.84, d: 0.34, cara: gesto('neutra', { cabeza: [-0.04, -0.10, 0.10], enojo: 0.0, cejaI: 0.8, ceja: 0.15, abre: 0.88, abajo: 0.25, aprieta: 0.2, boca: 0.55, ladeo: 0.4, mira: [-0.24, 0.04] }) },
];
/** La mano sube por delante, en arco: k va de 0 (caída) a 1 (señala). Todo en metros del mundo. */
const arco = (abajo, arriba, k, sale) => { const c = Math.sin(Math.PI * k); return arriba.map((v, i) => abajo[i] + (v - abajo[i]) * k + sale[i] * c); };

export const beat07 = armarBeat({
  id: 'beat_07', ambiente: 0.16,
  rotulos: [{ texto: 'EN CÁMARA LENTA', de: 4.32, y: 118, px: 58, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const noche = decorado(); { /* la contraluz naranja da sombra: sin ella manchaba de amarillo la piel entre la oreja y el pelo */ const n = noche.luces.naranja; n.castShadow = true; n.shadow.mapSize.set(2048, 2048); Object.assign(n.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: 0.5, far: 12 }); n.shadow.bias = -0.0005; n.shadow.normalBias = 0.010; n.shadow.radius = 3; } const pega = decorado({ luces: { clave: 0.55, naranja: 1.5, azul: 0.8, relleno: 0.55 } }); const sala = decorado({ conCarro: false, luces: { clave: 0.55, naranja: 2.2, azul: 2.2, relleno: 0.9 } }); const cerca = decorado({ conCarro: false, luces: { clave: 0.30, naranja: 2.0, azul: 2.2, relleno: 0.6 } }); grupo.add(noche, pega, sala, cerca);
    pega.haz = luzFranjas(pega, [0.0, 2.3, 4.2], [0.35, 2.1, 0], { n: 15, angulo: 0.40, fuerza: 34 }); luzFranjas(cerca, [-0.6, 2.2, 4.2], [0.30, 2.15, 0], { n: 15, angulo: 0.40, fuerza: 52 });
    const muro = pantalla(); muro.position.set(0, 2.25, -1.5); sala.add(muro); const el = persona('el'); const ella = persona('ella'); const ll = llaves(0.88);
    /* pantalla invisible que solo da sombra: tapa la contraluz en la piel que queda entre la oreja y el pelo */ const tapaLuz = bola(0.055, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), -0.385, 0.155, -0.105, 0.5, 1.2, 1.2); tapaLuz.receiveShadow = false; el.cabeza.add(tapaLuz);
    return { sets: { noche, pega, sala, cerca }, actores: [el, ella, ll], el, ella, ll, muro, tapaLuz, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'OTS', en: 'Entonces', cuadros: [['b07_p1', 'se señala el ojo', 1.15]], montar(e, camara, t) { // por encima del hombro de ella: el índice queda al lado de la sien y las llaves cuelgan del puño, lejos del ojo
      const { el, ella, ll } = e; entrar(e, 'noche', [el, ella, ll]); e.tapaLuz.visible = true;
      const Q = { pos: [-0.36, el.alto, 0], ...abrir(viva(poses(t, EL1), t, { ojos: [0.30] })) }; const muñeca = (s, medir) => { // la muñeca final se mide una vez; el camino va siempre por fuera de la cara
        if (medir) { const F = { pos: [-0.36, el.alto, 0], giro: 0.62, inclina: 0.03, cabeza: [-0.04, 0.10, -0.08] }; el.posar(F); const o = el.punto('ojoI'); const a = el.direccion([1, 0, 0]); const f = el.direccion([0, 0, 1]); e.lado = [a.x, a.y, a.z]; const meta = [o.x + a.x * 0.17 + f.x * 0.01, o.y - 0.03, o.z + a.z * 0.17 + f.z * 0.01]; e.sien = yemaEn(el, 'I', meta, [0.2, 2.1, 0.4], (en) => el.posar({ ...F, manoI: { en, ...SEÑA } })); }
        const k = sube(s, ALZA, 0.56); const b = toque(s); return arco([0.22, 2.31 - 0.05 * Math.sin(Math.PI * Math.min(1, Math.max(0, (s - 0.12) / 0.34))), 0.44], e.sien, k, [0.05, 0, 0.05]).map((v, i) => v + e.lado[i] * 0.9 * b); };
      const SEÑA = { dedos: [-0.74, 0.50, 0.34], palma: [-0.42, -0.30, -0.80], pose: 'uno', codo: [0.7, -1, 0.1] }; if (!e.sien) muñeca(0, true); const k = sube(t, ALZA + 0.04, 0.50);
      el.posar({ ...Q, manoI: { ...SEÑA, en: muñeca(t), dedos: [-0.40 - 0.34 * k, -0.20 + 0.70 * k, 0.85 - 0.51 * k], palma: [-0.42, -0.80 + 0.50 * k, -0.30 - 0.50 * k] }, manoD: { loc: true, en: [-0.36, 0.10, 0.10], dedos: [0.1, -1, 0.2], palma: [1, 0, 0.1], pose: 'relajada', codo: [-0.8, -0.4, -0.5] } });
      sujetar(el, 'I', ll, 'llaves', { mira: [-0.38, 0, 0.92] }); /* el índice pasa por dentro del aro, que cuelga de él por delante de los dedos recogidos */ ll.position.copy(el.enMano('I', [0.038, -0.001, 0.138])); ll.position.y += 0.0235; ll.encarar(0.55); mecerLlaves(ll, t, 0, (s) => muñeca(s), { x0: [0.06, 0], tope: 0.35, topeZ: 0.25 });
      ella.posar({ pos: [0.675, ella.alto, 0.95], inclina: 0, ...abrir(viva(poses(t, ELLA1), t, { fase: 0.4 })) }); mecerPelo(ella, t, 0, (s) => { const p = poses(s, ELLA1); return [p.giro + p.cara.cabeza[1] - 0.5 * p.cara.cabeza[2], 0, 0]; }, { k: 1.3 });
      const c = curva(t / 1.5); camara(camina([0.88, 2.22, 2.45], [0.86, 2.22, 2.32], c), [-0.10, 2.065, 0.1], 36);
    } },
    { tipo: 'PR', en: 'ven', ambiente: (t) => 0.16 - 0.03 * sube(t, ...BAJA), cuadros: [['b07_p2', 'algo pega', 3.0]], montar(e, camara, t) { // le dolió: la fiesta se atenúa y las primeras franjas le cruzan la ropa
      const { ella } = e; const g = e.sets.pega; entrar(e, 'pega', [ella]); const b = sube(t, ...BAJA); for (const c of Object.keys(FIESTA)) g.luces[c].intensity = FIESTA[c] + (APAGADA[c] - FIESTA[c]) * b; g.haz.intensity = 34 * b;
      ella.posar({ pos: [0.36, ella.alto, 0.2], ...abrir(viva(poses(t, ELLA2), t, { ojos: [w('peor') + 0.04, 3.36] })) }); mecerPelo(ella, t, 1.84, (s) => { const p = poses(s, ELLA2); return [p.giro + p.cara.cabeza[1], 0, p.inclina]; }, { k: 1.6, delante: 0.14 });
      const k = curva((t - 1.9) / 1.8); camara(camina([0.08, 2.02, 2.42], [0.08, 2.02, 2.24], k), [0.27, 2.04, 0.2], 34);
    } },
    { tipo: 'PG', en: 'En', cuadros: [['b07_p3', 'él señala primero', 5.7]], montar(e, camara, t) { // el muro es la pantalla: las franjas suben, él ya señala y ella todavía busca
      const { el, ella, muro } = e; entrar(e, 'sala', [el, ella]); e.tapaLuz.visible = false; muro.fase(0.35 + 0.30 * (t - 5.7)); const k = sube(t, ...EL_ALZA); const mira = sube(t, 4.10, 0.5); const busca = Math.sin(Math.max(0, t - 4.4) * 3.0);
      el.posar({ pos: [-0.50, el.alto, 0.35], giro: Math.PI - 0.22, inclina: -0.03 * k + 0.02 * (1 - mira), cabeza: [0.06 - 0.16 * mira - 0.10 * k, -0.05, 0], manoD: { en: arco([-0.14, 1.32, 0.24], [-0.02, 2.76, 0.02], k, [0.10, 0, -0.42]), dedos: [0.04, -1 + 2 * k, -0.18 - 0.7 * Math.sin(Math.PI * k)], palma: [-0.9 * (1 - k), -0.18 * k, -k - 0.05], pose: ['relajada', 'uno', sube(t, EL_ALZA[0] + 0.10, 0.45)], codo: [0.9, -0.4, 0.2] } });
      ella.posar({ pos: [0.52, ella.alto, 0.45], giro: Math.PI + 0.35 - 0.10 * (1 - mira), inclina: 0.03, cabeza: [0.08 - 0.14 * mira - 0.05 * busca * mira, 0.40 * mira, 0.05], cara: { abre: 0.95, mira: [0.15, 0.1] } }); mecerPelo(ella, t, 4.0, (s) => [0.4 * sube(s, 4.10, 0.5), 0, 0]);
      const c = curva((t - 4.1) / 1.9); camara([0.12, 2.0, 4.80 - 0.18 * c], [0.0, 2.12, 0], 35);
    } },
    { tipo: 'PP', en: 'captar', cuadros: [['b07_p4', 'ella acierta después', 7.75]], montar(e, camara, t) { // sigue las franjas con los ojos; tarda un poco más y señala también hacia arriba
      const { ella } = e; entrar(e, 'cerca', [ella]); const k = sube(t, ...ELLA_ALZA); const q = viva(poses(t, ELLA4), t, { ojos: [6.34, 8.22] });
      ella.posar({ pos: [0.16, ella.alto, 0], ...abrir(q), manoD: { en: arco([-0.16, 1.46, 0.36], [-0.24, 2.02, 0.50], k, [-0.03, 0, 0.05]), dedos: [0.02, -0.75 + 1.75 * k, 0.12 + 0.75 * Math.sin(Math.PI * k)], palma: [0.75 - 0.60 * k, -0.12 - 0.5 * Math.sin(Math.PI * k), 0.15 + 0.85 * k], pose: ['relajada', 'uno', sube(t, ELLA_ALZA[0] + 0.05, 0.40)], codo: [-0.6, -1, 0.1] } }); mecerPelo(ella, t, 6.1, (s) => { const p = poses(s, ELLA4); return [p.giro + p.cara.cabeza[1] - 0.4 * p.cara.cabeza[2], 0, 0]; }, { k: 1.5 });
      const c = curva((t - 6.2) / 2.0); camara(camina([-0.60, 1.98, 2.16], [-0.63, 1.98, 2.34], c), [0.02, 2.10, 0.1], 34);
    } },
  ],
});
