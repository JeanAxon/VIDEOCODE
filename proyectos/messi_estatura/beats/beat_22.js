// Beat 22 · «El tratamiento le dio centímetros y el Barcelona le dio una oportunidad. Pero ver el partido antes que los demás lo puso él.»
// ESTADO: animado. La misma puerta del beat 01; al abrirse, detrás está la cancha encendida.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, pulso, curva } from '../utileria/animar.js';
import { cuartoPuerta } from '../utileria/lugares.js';
import { estadio } from '../utileria/lugares2.js';
import { servilleta } from '../utileria/objetos2.js';
import { M } from '../utileria/persona.js';
import { encuadra } from '../utileria/encuadre.js';
import { mez } from '../utileria/base3d.js';
import { persona, entrar, cara, marcasDe } from '../utileria/escena.js';
import { secuencia, viva } from '../utileria/mover.js';
import { planta } from '../utileria/tanda4.js';
import { dePie, cintaLarga, chincheta, tramoEncendido, entreTomas, toma } from '../utileria/tanda5.js';

const w = palabras('beat_22');
const FONDO = -6.2; const PIN = [0.50, 1.66 * M, 0.022];
/** La cancha detrás de la puerta (con la luz del cuarto) o sola, con sus propias luces. */
const llevaCampo = (e, set) => { const { campo, sets } = e; if (campo.parent !== sets[set]) sets[set].add(campo); const solo = set === 'cancha'; campo.position.set(0, solo ? 0 : -0.03, solo ? 0 : FONDO); campo.lucesPropias.forEach((l) => { l.visible = solo; }); campo.visible = true; };
/** Puerta cerrada, con la cinta y lo que ya tenga prendido. */
const cerrada = (e, s, { cinta = 1.69, tramo = 1, papel = true }) => { e.campo.visible = false; s.puerta.eje.rotation.y = 0; s.cinta.visible = true; s.cinta.hasta(cinta); e.tramo.visible = tramo > 0; e.tramo.luz.material.opacity = 0.62 * tramo; e.papel.visible = papel; if (papel) { e.papel.position.set(...PIN); e.papel.rotation.set(0, 0, -0.05); e.pin.position.z = 0.012; } };

export const beat22 = armarBeat({
  id: 'beat_22', ambiente: 0.32,
  rotulos: [{ texto: '1,60 A 1,69 M', de: w('centímetros') - 0.04, a: w('Barcelona') - 0.12, y: 146, px: 84, color: '#ffd23f' }],
  construir(ctx, { grupo }) {
    const sets = { cuarto: cuartoPuerta(), cancha: new THREE.Group() }; grupo.add(...Object.values(sets)); const campo = estadio({ hojas: [-5, 5, -5, 5.9] }); campo.lucesPropias = []; campo.traverse((o) => { if (o.isLight) campo.lucesPropias.push(o); }); sets.cancha.add(campo); const [nino, messi, a, b] = ['messi_13', 'messi', 'defensa_a', 'defensa_b'].map((q) => persona(q));
    const { hoja } = sets.cuarto.puerta; const tramo = tramoEncendido(1.60, 1.69); tramo.luz.material.color.set('#ff4a12'); const papel = new THREE.Group(); const s = servilleta({ escrito: 1 }); s.rotation.x = Math.PI / 2; const pin = chincheta(); pin.position.set(0, 0.165, 0.012); papel.add(s, pin); hoja.add(tramo, papel);
    const larga = cintaLarga([[0, 0.05, 1.3], [-0.10, 0.05, -0.6], [0.35, 0.05, -2.4], [-0.30, 0.05, -4.6], [0.55, 0.05, -7.4], [0.2, 0.05, -11]], { ancho: 0.34 });
    return { sets, campo, nino, messi, a, b, tramo, papel, pin, larga, actores: [nino, messi, a, b, larga], marcas: marcasDe([nino, messi, a, b]) };
  },
  planos: [
    { tipo: 'PD', en: 'El', montar(e, camara, t) {
      /* la cinta sube de 1,60 a 1,69 y el tramo se enciende; llega la servilleta y la chincheta la clava */
      const s = entrar(e, 'cuarto'); const C = w('centímetros'); const B = w('Barcelona'); const crece = gesto(t, C - 0.02, 0.42, 0.8); const baja = 0.42 * (1 - gesto(t, 0.04, 0.62, 0.3)); cerrada(e, s, { cinta: mez(1.60 - baja, 1.69, crece), tramo: sube(t, C + 0.22, 0.22) * (1 + 0.45 * pulso(t, C + 0.30, 0.5) + 0.35 * pulso(t, w('y') - 0.05, 0.5)), papel: t > B - 0.12 });
      if (t > B - 0.12) { const k = gesto(t, B - 0.10, 0.42, 0.35); e.papel.position.set(mez(1.35, PIN[0], k), PIN[1] + 0.55 * (1 - k), mez(1.10, PIN[2], k)); e.papel.rotation.set(-0.7 * (1 - k), 0.5 * (1 - k), mez(-0.8, -0.05, k) + 0.05 * Math.sin((t - B - 0.7) * 11) * Math.exp(-(t - B - 0.7) * 5) * (t > B + 0.7 ? 1 : 0)); const cl = curva((t - B - 0.42) / 0.16); e.pin.visible = t > B + 0.30; e.pin.position.z = mez(0.42, 0.012, cl); } else e.pin.visible = false;
      const v = curva((t - B + 0.35) / 0.60); entreTomas(camara, [[0.35, mez(1.28, 1.50, curva(t / 1.2)) * M, 4.3], [0, mez(1.28, 1.50, curva(t / 1.2)) * M, 0], 34, 150], [[1.0, 1.60 * M, 3.1], [0.27, 1.60 * M, 0], 34, 150], v);
    } },
    { tipo: 'PM', en: 'oportunidad', montar(e, camara, t) {
      /* los dos la miran; el niño busca al adulto y el adulto le devuelve la mirada */
      const { nino, messi } = e; const s = entrar(e, 'cuarto', [nino, messi]); cerrada(e, s, {}); e.pin.visible = true; const O = w('oportunidad');
      const n0 = dePie(nino, -1.08, 0.75, 1.30, 0.12, { cabeza: [-0.28, 0.35, 0], cara: cara('sereno', { boca: 0.45 }) }); const m0 = dePie(messi, 1.25, 0.75, -1.30, 0.14, { cabeza: [0, -0.35, 0], cara: cara('sereno', { boca: 0.35 }) }); const ve = { ...n0, cabeza: [-0.24, 0.10, 0], cara: cara('sereno', { boca: 0.9, mira: [0.1, 0.15] }) }; const baja = { ...m0, cabeza: [0.24, -0.15, 0], cara: cara('sereno', { boca: 0.7, mira: [-0.1, -0.2] }) };
      nino.posar(viva(secuencia(nino, t, n0, [[O + 0.30, 0.36, ve], [5.02, 0.24, n0]]), t, { ojos: [O + 0.32] })); messi.posar(viva(secuencia(messi, t, m0, [[O + 0.56, 0.36, baja], [5.06, 0.22, m0]]), t, { fase: 2, ojos: [O + 0.60] }));
      encuadra(camara, { zs: 0.75, alto: mez(3.25, 3.42, curva((t - O) / 1.2)), techo: 200, suelo: 830 });
    } },
    { tipo: 'PG', en: 'ver', montar(e, camara, t) {
      /* la cinta se suelta y cae, la puerta se abre a la cancha y la cinta echa a correr por el césped */
      const V = w('ver'); const A = w('antes'); const corre = curva((t - A + 0.10) / 0.95); const s = entrar(e, 'cuarto', corre > 0 ? [e.larga] : []); llevaCampo(e, 'cuarto'); const cae = curva((t - V + 0.06) / 0.26); s.cinta.visible = cae < 1; s.cinta.hasta(1.69 * (1 - cae)); e.tramo.visible = false; e.papel.visible = e.pin.visible = true; e.papel.position.set(...PIN); e.papel.rotation.set(0, 0, -0.05); e.pin.position.z = 0.012; s.puerta.eje.rotation.y = -1.45 * gesto(t, V + 0.10, 0.60, 0.35); e.larga.hasta(corre);
      entreTomas(camara, toma({ zs: 0, alto: 4.0, techo: 150, suelo: 800, y: 1.7 }), [[0, 2.6, 4.6], [0, 0.9, -3], 36, 70], curva((t - V - 0.35) / 1.05));
    } },
    { tipo: 'PP', en: 'puso', montar(e, camara, t) {
      /* todos miran a un lado; él gira hacia el hueco */
      const { messi, a, b } = e; entrar(e, 'cancha', [messi, a, b]); llevaCampo(e, 'cancha'); const P = w('puso'); const m0 = dePie(messi, -0.25, 0.8, 0.20, 0.16, { cabeza: [0, -0.40, 0], cara: cara('valiente', { mira: [-0.15, 0] }) }); const ojo = { ...m0, cara: cara('valiente', { mira: [0.30, 0.05] }) }; const m1 = { ...m0, cabeza: [-0.02, 0.62, 0], cara: cara('sereno', { boca: 0.5, mira: [0.22, 0.05] }) };
      messi.posar(m0); const f = messi.punto('ojoI'); messi.posar(viva(secuencia(messi, t, m0, [[P - 0.02, 0.12, ojo], [P + 0.08, 0.34, m1]]), t, { cuanto: 0.4 })); a.posar(viva(planta(a, -1.75, -3.8, -0.9, { cabeza: [0, -0.4, 0] }), t)); b.posar(viva(planta(b, 1.35, -3.6, -1.0, { cabeza: [0, -0.4, 0] }), t, { fase: 2 }));
      camara([0.05, f.y - 0.15, 4.7 - 0.25 * curva((t - P) / 0.9)], [0.05, f.y - 0.2, 0.8], 34, { sube: 130 });
    } },
  ],
});
