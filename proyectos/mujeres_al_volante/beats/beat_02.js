// Beat 02 · «Ella no tomó nada en toda la fiesta. Pero ahora la que tiene que demostrar que sabe manejar es ella.»
import { armarBeat } from '../utileria/montaje.js';
import { llaves, botella, vaso, rodajaLimon } from '../utileria/objetos.js';
import { manoCon, sujetar } from '../utileria/agarres.js';
import { decorado, persona, entrar, posarEl, gesto, CRUZADOS } from '../utileria/escena.js';
import { palabras, sube, gesto as rebote, curva } from '../utileria/animar.js';
import { poses, viva, abrir, mecerPelo, girar, golpe, camina } from '../utileria/accion.js';

const w = palabras('beat_02');
/* Brindis: cada mano va por el objeto que lleva. `ladea` inclina la botella hacia el vaso, [eje, radianes]. */
const CHOCA = w('fiesta') - 0.03;
const viaje = (abajo, lejos, contacto, quieta, aparta = quieta) => (t) => poses(t, [{ en: abajo, ang: 0 }, { t: w('Ella') - 0.02, d: 0.55, q: 0.5, en: quieta, ang: 0.04 }, { t: CHOCA - 0.42, d: 0.24, en: lejos, ang: -0.06 }, { t: CHOCA - 0.16, d: 0.16, en: contacto, ang: 1 }, { t: CHOCA + 0.02, d: 0.16, en: quieta, ang: 0 }, { t: w('fiesta') + 0.20, d: 0.45, en: aparta, ang: 0 }]);
const VASO = viaje([0.10, 1.70, 0.30], [0.09, 1.96, 0.31], [0.112, 2.010, 0.37], [0.06, 1.99, 0.36]);
const BOT = [viaje([-0.30, 1.70, 0.24], [-0.16, 2.01, 0.25], [-0.040, 2.035, 0.330], [-0.075, 2.03, 0.27], [-0.17, 2.06, 0.22]), viaje([0.50, 1.62, 0.36], [0.34, 1.93, 0.37], [0.208, 1.975, 0.372], [0.262, 1.95, 0.38], [0.345, 1.99, 0.34]), viaje([-0.34, 1.62, 0.66], [-0.21, 1.93, 0.55], [-0.112, 1.975, 0.408], [-0.145, 1.955, 0.50], [-0.27, 1.99, 0.46])];
/* El aro gira sobre las yemas como una puerta: abierto, ella queda fuera; cerrado, dentro. */
const PINZA = [-0.1985, 2.377, 1.451];
const puerta = (t) => -1.20 * (1 - rebote(t, w('Pero') + 0.10, 0.50, 0.9)) - 1.20 * (sube(t, w('demostrar') + 0.02, 0.34) - rebote(t, w('demostrar') + 0.46, 0.52, 0.9));
const ELLA2 = [
  { giro: -0.44, inclina: 0, cara: gesto('hartazgo', { cabeza: [-0.04, 0.06, 0.0], mira: [-0.30, 0.10], enojo: 0.35, abre: 0.95, cejaI: 0.30, ceja: 0.10 }) },
  { t: w('ahora') - 0.10, d: 0.34, cara: gesto('hartazgo', { cabeza: [0.02, 0, 0.03], mira: [-0.24, 0.04], enojo: 0.75, abre: 0.80, cejaI: 0.10 }) },
  { t: w('demostrar') + 0.06, d: 0.28, inclina: -0.05, cara: gesto('hartazgo', { cabeza: [-0.05, 0.10, -0.02], mira: [-0.20, 0.02], enojo: 0.55, abre: 0.98, cejaI: 0.45, cejaD: 0.30 }) },
  { t: w('sabe') + 0.02, d: 0.30, inclina: 0.01, cara: gesto('hartazgo', { cabeza: [0.04, 0, 0.04], mira: [-0.24, 0.05], enojo: 1.0, abre: 0.76, cejaI: 0, boca: -0.95, aprieta: 0.8 }) },
];
const ELLA3 = [
  { giro: -0.36, inclina: -0.02, cara: gesto('hartazgo', { cabeza: [0.02, 0, 0.02], enojo: 0.9, cejaI: 0, aprieta: 0.8 }), ...CRUZADOS },
  { t: w('ella') - 0.05, d: 0.34, q: 0.7, giro: -0.30, inclina: 0.04, cara: gesto('hartazgo', { cabeza: [-0.06, -0.10, 0.04], aprieta: 0.9, enojo: 0.95, abre: 0.88, boca: -0.55, cejaI: 0, ceja: -0.25, mira: [-0.20, 0.05] }),
    manoD: { loc: true, en: [-0.20, 0.50, 0.40], dedos: [-0.15, 0.45, 0.9], palma: [0.35, 0.85, -0.35], pose: 'abierta', codo: [-0.8, -0.9, -0.1] }, manoI: { loc: true, en: [0.24, 0.48, 0.38], dedos: [0.20, 0.40, 0.9], palma: [-0.35, 0.85, -0.35], pose: 'abierta', codo: [0.8, -0.9, -0.1] } },
];

export const beat02 = armarBeat({
  id: 'beat_02', ambiente: 0.16, rotulos: [],
  construir(ctx, { grupo }) {
    const fiesta = decorado({ conCarro: false, luces: { clave: 2.9, naranja: 3.4, azul: 0.9 } }); { const s = fiesta.luces.clave.shadow; s.mapSize.set(640, 640); s.radius = 7; s.intensity = 0.42; s.normalBias = 0.03; } /* fiesta con muchos focos: sombra blanda y clara, sin siluetas de botella sobre la blusa */ const noche = decorado(); { const k = noche.luces.clave.shadow; k.mapSize.set(1024, 1024); k.radius = 6; k.intensity = 0.55; } /* sus manos abiertas no le marcan una mancha en la blusa */ grupo.add(fiesta, noche);
    const el = persona('el'); const ella = persona('ella'); const amiga = persona('amiga'); const otro = persona('el', '_otro'); otro.telas.torso.forEach((m) => m.material.color.set('#4f7a5a')); otro.brazos.forEach((b) => b.puño.material.color.set('#4f7a5a'));
    const va = vaso(0.72); const li = rodajaLimon(); li.position.set(0.050, 0.105, 0); li.rotation.y = 0.5; va.add(li); const bs = [0.75, 0.6, 0.5].map((n) => botella({ nivel: n })); const aro = llaves(1.10); // solo para este plano: tan cerca, el aro debe poder encerrar la cara
    return { sets: { fiesta, noche }, actores: [el, ella, amiga, otro, va, aro, ...bs], el, ella, amiga, otro, va, aro, bs, marcas: { rostros: [ella] } };
  },
  planos: [
    { tipo: 'PD', en: 'Ella', cuadros: [['b02_p1', 'brindis con agua', 1.5]], montar(e, camara, t) { // suben tres botellas y un vaso de agua, chocan y ella bebe
      const { el, ella, amiga, otro, va, bs } = e; entrar(e, 'fiesta', [el, ella, amiga, otro, va, ...bs]);
      const bebe = curva((t - w('fiesta') - 0.24) / 0.42); const q = viva(poses(t, [{ giro: -0.12, inclina: 0, cara: gesto('triunfo', { boca: 0.9, ancho: 0.106, abreBoca: 0.020, mira: [-0.05, -0.05], cabeza: [0.0, 0, 0.02] }) }, { t: 0.30, d: 0.35, cara: gesto('triunfo', { boca: 1.05, ancho: 0.112, abreBoca: 0.045, mira: [-0.10, -0.12], cabeza: [0.02, 0, 0.08] }) }, { t: CHOCA - 0.02, d: 0.14, q: 0.8, inclina: 0.02, cara: gesto('triunfo', { boca: 1.05, ancho: 0.112, abreBoca: 0.045, mira: [-0.10, -0.12], cabeza: [0.02, 0, 0.08], ceja: 0.75 }) }, { t: w('fiesta') + 0.24, d: 0.32, inclina: -0.03, cara: gesto('complicidad', { boca: 0.45, ladeo: 0, ancho: 0.080, abreBoca: 0.010, dientes: 0, abre: 0.62, abreI: 0.62, abreD: 0.62, cejaI: 0.4, cejaD: 0.4, mira: [-0.05, -0.18], cabeza: [-0.12, 0, 0.03] }) }]), t, { ojos: [0.62] });
      /* el borde del vaso llega al labio, con el agua inclinada hacia ella */
      ella.posar({ pos: [0.16, ella.alto, -0.28], ...abrir(q) }); const L = ella.punto('boca'); const an = 0.42 * bebe; const labio = [L.x, L.y - 0.103 * Math.cos(an) + 0.0555 * Math.sin(an) - 0.018, L.z + 0.103 * Math.sin(an) + 0.0555 * Math.cos(an) + 0.004]; const p = camina(VASO(t).en, labio, bebe);
      const mano = (v) => girar(v, [1, 0, 0], -an); ella.posar({ pos: [0.16, ella.alto, -0.28], ...abrir(q), manoD: manoCon(ella, 'D', 'vaso', p, mano([0.30, 0.10, 0.95]), mano([0.95, 0, -0.30]), [-0.6, -1, 0]) }); sujetar(ella, 'D', va, 'vaso'); mecerPelo(ella, t, 0, (s) => [0.08 * sube(s, 0.30, 0.35) - 0.05 * sube(s, w('fiesta') + 0.24, 0.32), 0, 0.05 * sube(s, CHOCA - 0.1, 0.14)]);
      const lleva = (p2, lado, b, k, pose, dedos, palma, codo, eje, a) => { const { en, ang } = BOT[k](t); const g = (v) => girar(v, eje, a * ang); p2.posar({ ...pose, [`mano${lado}`]: manoCon(p2, lado, 'botella', en, g(dedos), g(palma), codo) }); sujetar(p2, lado, b, 'botella'); };
      lleva(el, 'I', bs[0], 0, { pos: [-0.92, el.alto, 0.10], giro: 1.25 }, [0.95, 0.10, 0.10], [-0.10, 0, 1], [0, -1, -0.2], [0, 0, 1], -0.10);
      lleva(amiga, 'D', bs[1], 1, { pos: [0.98, amiga.alto, 0.20], giro: -1.25 }, [-0.95, 0.10, 0.10], [0.10, 0, 1], [0, -1, -0.2], [0, 0, 1], 0.10);
      lleva(otro, 'I', bs[2], 2, { pos: [-0.72, otro.alto, 1.10], giro: 2.45 }, [0.75, 0.10, -0.62], [0.62, 0, 0.75], [0.3, -1, 0.3], [0.62, 0, 0.75], -0.06);
      const g = golpe(t, CHOCA, 0.006); const k = curva((t - w('fiesta') - 0.18) / 0.5); camara([0.02 + 0.05 * k, 2.08 + g, 2.05 - 0.22 * k], [0.05 + 0.05 * k, 1.99 + 0.07 * k + g, 0], 38);
    } },
    { tipo: 'PP', en: 'Pero', cuadros: [['b02_p2', 'dentro del aro', 3.2]], montar(e, camara, t) { // la cara de ella encerrada en el aro que él hace girar
      entrar(e, 'noche', [e.el, e.ella, e.aro]); const { el, ella } = e; const h = viva(poses(t, ELLA2), t, { ojos: [2.50, 3.92] }); ella.posar({ pos: [0.565, ella.alto, 0], ...abrir(h) }); mecerPelo(ella, t, 2.10, (s) => { const p = poses(s, ELLA2); return [p.cara.cabeza[1], 0, p.inclina * 0.8]; }, { k: 1.4 });
      const a = puerta(t); const y = (v) => girar(v, [0, 1, 0], a); posarEl(el, { pos: [-0.88, el.alto, 1.45], giro: 1.13, punto: PINZA, dedos: y([0.50, -0.83, 0.23]), palma: y([0.75, 0.55, 0.35]), codo: [-0.6, -0.8, 0], cara: gesto('descaro'), llaves: e.aro, bam: 1.10, mira: y([-0.42, 0, 0.90]), encara: 0 });
      { const v = (puerta(t) - puerta(t - 0.06)) / 0.06; e.aro.tintinear(0.22 * Math.tanh(v * 0.25)); }
      const k = curva((t - 2.2) / 2.5); camara(camina([-0.36, 2.36, 1.94], [-0.352, 2.358, 1.925], k), [0.52, 2.12, 0.05], 36);
    } },
    { tipo: 'PR', en: 'ella', cuadros: [['b02_p3', 'descruza los brazos', 5.3]], montar(e, camara, t) { // aprieta la mandíbula y abre las manos
      entrar(e, 'noche', [e.ella]); e.ella.posar({ pos: [0.30, e.ella.alto, 0], ...abrir(viva(poses(t, ELLA3), t, { ojos: [5.22] })) }); mecerPelo(e.ella, t, 4.76, (s) => { const p = poses(s, ELLA3); return [p.giro + p.cara.cabeza[1], 0, p.inclina * 0.8]; }, { k: 1.6 });
      const k = curva((t - 4.8) / 0.8); camara(camina([-0.32, 1.72, 2.66], [-0.29, 1.72, 2.50], k), [0.24, 1.98, 0.05], 34);
    } },
  ],
});
