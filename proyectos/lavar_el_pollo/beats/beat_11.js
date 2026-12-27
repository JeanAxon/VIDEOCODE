// Parte 11: el fregadero seco también está sucio → fila de sospechosas con las palmas limpias → la recreación en gris, que se deshace.
import { alturaDe, casa } from '../utileria/casa.js';
import { MESON } from '../utileria/cocina_casa.js';
import { cara, entre } from '../utileria/caras.js';
import { palmasEnAlto, POSES } from '../utileria/manos.js';
import { crearParedSospechosas } from '../utileria/pared_sospechosas.js';
import { penumbra } from '../utileria/prop_b09.js';
import { cortarDelante, crearInvestigadoras, crearRecreacion, crearSombraCabeza, crearSucioTarja } from '../utileria/prop_b11.js';
import { subtitulo } from '../utileria/subtitulos.js';
import { anclas, sube } from '../utileria/tiempos.js';
import { lerp, parpadea, pulso } from '../utileria/vida.js';
const A = anclas('beat_11'); const T = { freg: A('fregadero'), mal: A('mal'), lavadas: A('lavadas'), lechuga: A('lechuga'), ensucio: A('ensució'), no: A('no'), pollo: A('pollo'), los: A('Los', 2), sospechan: A('sospechan'), manos: A('manos'), que: A('que', 2), pasaron: A('pasaron'), del: A('del'), a: A('a') };
export default {
  id: 'beat_11',
  actualizar(ctx, t) {
    const C = casa(ctx); const { suegra: s, nuera: n } = C;
    if (t < T.los - 0.06) { // desde el fondo del fregadero, seco
      C.limpio({ suegra: false, pollo: false, ensalada: false, prueba: 1 }); const asoma = sube(t, -0.10, 0.65); const sombra = sube(t, T.ensucio - 0.15, 0.50); const arriba = sube(t, T.no - 0.05, 0.40) * (1 - sube(t, T.pollo - 0.05, 0.35)); const duda = sube(t, T.no, 0.35); const husmea = sube(t, T.freg + 0.10, 0.35) * (1 - sube(t, T.ensucio + 0.10, 0.22)); const respingo = pulso(t, T.ensucio + 0.12, 0.42); const cae = pulso(t, T.pollo + 0.05, 0.40); penumbra(C, ctx, 0.75 * sombra, { queda: 0.42 }); C.plano({ tipo: 'POV', nombre: 'fregadero' });
      const so = C.tener('sombra11', crearSombraCabeza); so.material.opacity = sombra; C.tener('sucio11', () => crearSucioTarja(C.cocina)).poner(Math.min(1, Math.max(0, (t - T.ensucio) / 0.85)), t);
      const X = 0.10; const mano = (q) => ({ en: [X + q * 0.40, MESON + 0.062 + (q > 0 ? 0.030 * pulso(t, T.no + 0.10, 0.22) + 0.030 * pulso(t, T.no + 0.36, 0.22) : 0), 0.16], dedos: [-q * 0.15, -0.05, 1], palma: [0, -1, -0.05], pose: 'apoyada', codo: [q * 0.9, 0.3, -0.5] });
      n.posar({ pos: [X, alturaDe(n, -0.22 + 0.02 * respingo), -0.34 - 0.10 * (1 - asoma) - 0.03 * respingo], inclina: 0.56 * (0.55 + 0.45 * asoma) + 0.015 * husmea - 0.10 * respingo + 0.04 * cae, lado: -0.012 * husmea, cabeza: lerp([0.24 - 0.12 * respingo + 0.05 * cae, -0.06 + 0.14 * husmea * Math.sin((t - T.freg) * 7), 0.05 - 0.04 * husmea], [-0.10, -0.24, 0.12], arriba), cara: parpadea(entre(entre(cara('neutra', { mira: [-0.05 + 0.25 * husmea * Math.sin((t - T.freg) * 7), -0.36], boca: 0.35 }), cara('susto', { mira: [-0.05, -0.40], abreBoca: 0.045 }), sube(t, T.ensucio + 0.10, 0.14)), cara('duda', { mira: lerp([-0.10, -0.40], [-0.34, 0.24], arriba) }), duda), t, 1.4), manoI: mano(1), manoD: mano(-1) }); C.ojos();
      cortarDelante(C, 0.53); C.cam([-0.10, 1.42, 1.56], [-0.04, 1.49 + 0.10 * arriba, 0], 72, 1.25, { nitida: 0.9 }); subtitulo('beat_11', t, { y: 690 }); return;
    }
    if (t < T.que - 0.05) { // fila de sospechosas
      C.limpio({ pollo: false, ensalada: false, llave: false }); C.cocina.visible = false; C.plano({ tipo: 'PG', nombre: 'sospechosas' }); const pared = C.tener('pared11', () => crearParedSospechosas()); pared.grupo.position.set(0, 0, -0.62); C.tener('investigan', crearInvestigadoras).mover(t, sube(t, T.sospechan, 0.4), sube(t, T.lavadas + 0.10, 0.16)); const ve = sube(t, T.manos - 0.06, 0.28) * (1 - sube(t, T.lavadas + 0.12, 0.14)); const esconde = sube(t, T.mal, 0.28) * (1 - sube(t, T.lavadas + 0.12, 0.13)); const pillada = sube(t, T.lavadas + 0.12, 0.13); const llega = pulso(t, T.los - 0.02, 0.35); const nervio = 0.012 * Math.sin(t * 7); const y = pared.tarima;
      for (const [p, q] of [[s, 1], [n, -1]]) { const m = palmasEnAlto(p); for (const [l, h] of [[1, m.manoI], [-1, m.manoD]]) { h.en[1] += l * nervio - 0.13 * esconde + 0.035 * pillada + 0.03 * llega; h.en[2] += 0.03 * esconde; h.dedos = [l * (0.10 - 0.30 * esconde), 1, 0.02 + 0.45 * esconde]; h.pose = [POSES.plana, 'relajada', Math.round(esconde * 6) / 6]; } p.posar({ pos: [-q * 0.47 + 0.012 * Math.sin(t * 2.6 + q), alturaDe(p, y), 0.02], lado: 0.025 * Math.sin(t * 2.6 + q) + q * 0.03 * ve, piso: y + 0.004, pies: [-1, 1].map((l) => [-q * 0.47 + l * 0.126, y + 0.079, 0.04]), cabeza: lerp([-0.02 + 0.07 * pulso(t, T.sospechan + (q > 0 ? 0.05 : 0.22), 0.34) - 0.05 * pillada, -q * 0.10 * sube(t, T.los + 0.35, 0.3) * (1 - pillada), 0], [0.04, q * 0.20, q * 0.05], ve), cara: parpadea(entre(cara('susto', { abreBoca: 0.02 + 0.02 * pillada, ancho: 0.05, mira: [-q * 0.30 * sube(t, T.los + 0.30, 0.2) * (1 - pillada), 0] }), cara('duda', { enojo: 0.45, abre: 0.70, mira: [q * 0.52, -0.06] }), ve), t, q > 0 ? 0.6 : 1.5), ...m }); }
      C.ojos(); C.cam([0, 2.50, 4.70], [0, 2.02, 0], 45, 4.6, { nitida: 1.0, rango: 3, radio: 4 }); subtitulo('beat_11', t); return;
    }
    // recreación en gris: del pollo a la lechuga, y se deshacen antes de tocarla
    C.limpio({ suegra: false, nuera: false, pollo: false, ensalada: false, llave: false, prueba: 1 }); C.cocina.visible = false; C.plano({ tipo: 'PD', nombre: 'recreacion' }); C.luz.forEach(({ o }) => { o.intensity *= 0.62; o.color.set('#e6ebf2'); }); ctx.escena.environmentIntensity = 0.38;
    const r = C.tener('recrea11', crearRecreacion); const k = Math.min(1, Math.max(0, (t - T.lechuga + 0.02) / 1.10)); const roce = pulso(t, T.lechuga - 0.03, 0.55);
    const gesto = (s) => { // s: −1 la de la izquierda del cuadro, +1 la otra; aprietan los muslos y van desfasadas, como dos manos de verdad
      const f = s > 0 ? 0.05 : 0; const baja = sube(t, T.que - 0.05 + f, 0.32); const aprieta = sube(t, T.que + 0.24 + f, 0.18) * (0.72 + 0.28 * Math.sin((t - T.que) * 11 + s)) * (1 - sube(t, T.del - 0.06 + f, 0.18)); const va = sube(t, T.del + 0.04 + f, 0.60); const arco = Math.sin(Math.PI * va); const toca = sube(t, T.lechuga - 0.22 + f, 0.24);
      const c = lerp([-0.22 + s * 0.155, 2.02 - 0.40 * baja - 0.015 * aprieta, 0.13], [0.25 + s * 0.150, 1.93 - 0.09 * toca, 0.76], va); c[1] += 0.13 * arco; c[0] += 0.012 * s * Math.sin((t - T.que) * 5.5) * baja * (1 - va);
      const d = lerp(lerp([-s * 0.16, -0.75, 0.70], [-s * 0.24, -0.50, 0.85], baja), [-s * 0.14, -0.62 - 0.12 * toca, 0.78], va); d[1] -= 0.35 * arco; const suelta = Math.round(8 * va) / 8; const cierra = Math.round(8 * aprieta) / 8;
      return { c, d, palma: [-s * (0.35 + 0.25 * aprieta), -1, -0.35], pose: va > 0.02 ? ['relajada', 'abierta', suelta] : ['relajada', 'placa', cierra] };
    };
    r.poner([gesto(-1), gesto(1)], k, t, roce);
    C.cam([0.03, 3.05, 2.75], [0.03, 1.45, 0.50], 42, 2.6, { nitida: 1.2 }); subtitulo('beat_11', t, { y: 1090 });
  },
};
