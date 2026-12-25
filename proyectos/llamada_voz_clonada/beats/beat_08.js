// 08 · Lo que podría hacer y lo que casi hace: cuelga y marca… se rebobina, y la otra mano ya busca la tarjeta. Nos descubre mirándola.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, pulso } from '../utileria/animar.js';
import { posarConTelefono, PECHO, CARAS } from '../utileria/elenco.js';
import { crearCelular } from '../utileria/entrada.js';
import { sujetarTarjeta } from '../utileria/agarres.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, brillo, COLORES, ELLA } from '../utileria/actores.js';
import { sostenerConPulgar, BOTON } from '../utileria/pulgar.js';
import { mesita, bolsa, interiorBolsa, tarjeta, pantallaLlamando, MESITA } from '../utileria/bolso.js';

const w = palabras('beat_08'); const REB = w('inmediato') + 0.02; const FINR = 3.12; const DUDA = w('Y'); const BUSCA = w('buscando') - 0.08; const PILLA = w('preguntar') - 0.02;
const BOLSA = [0.42, MESITA, -0.86];
/** Mesita, bolsa, tarjeta y segundo celular: solo se construyen si el 08 (u otro beat) los pide. */
export function cosasBolso(e) {
  if (e.bolso) return e.bolso; const mesa = e.extra(mesita()); const fuera = e.extra(bolsa()); const dentro = e.extra(interiorBolsa()); const tar = e.extra(tarjeta()); const pant = pantallaLlamando(e.foto); const marca = e.extra(crearCelular(pant)); const techo = e.extra(new THREE.Mesh(new THREE.PlaneGeometry(9, 16), new THREE.MeshBasicMaterial({ color: '#b9cdd2' }))); techo.rotation.x = Math.PI / 2; techo.position.set(0, 5.6, 2);
  mesa.position.set(BOLSA[0], 0, BOLSA[2]); fuera.position.set(...BOLSA); fuera.rotation.y = -0.25; e.bolso = { mesa, fuera, dentro, tar, pant, marca, techo, poner() { mesa.visible = fuera.visible = true; } }; return e.bolso;
}
export function crear(e) {
  const plano = planoCon(e); const M = e.madre; const [x0, z0] = ELLA;
  return armarBeat({
    id: 'beat_08', construir: construirCon(e), ambiente: 0.34, rebobina: [REB, FINR],
    rotulos: [{ texto: 'CUELGA Y MARCA', de: 0.30, a: w('hijo') - 0.20, y: 140, px: 66, ...COLORES.azul }, { texto: 'BUSCA LA TARJETA', de: BUSCA + 0.10, y: 140, px: 62, ...COLORES.rojo }],
    planos: [
      plano({ tipo: 'PM', en: 'Hay' }, (camara, t) => {
        const B = cosasBolso(e); e.lado('dia', { madre: true, celular: true }); B.poner(); const u = t < REB ? t : Math.max(0, REB - ((t - REB) / (FINR - REB)) * REB); // el rebobinado repite el mismo camino hacia atrás
        const baja = sube(u, 0.12, 0.50); const va = sube(u, 0.56, 0.26); const aprieta = pulso(u, w('cuelgan') + 0.02, 0.34); const cuelga = u > w('cuelgan') + 0.18; const toca = pulso(u, w('marcan') - 0.06, 0.30); const marca = u > w('marcan') + 0.08; const firme = sube(u, 0.45, 0.5); const cel = marca ? B.marca : e.celular; if (marca) { e.celular.visible = false; B.marca.visible = true; B.pant.ondas(u); } e.pantalla.reloj(31 + u); 
        const s = lim(firme); const O = [mez(-0.77, -0.57, baja) + x0 + 0.35, mez(2.30, 1.88, baja), mez(-1.16, -0.73, baja)];
        posarConTelefono(M, t, { pos: ELLA, giro: mez(-0.02, -0.34, baja), cabeza: [mez(0.02, 0.16, baja), mez(0.02, -0.16, baja), 0.03], cara: { ceja: mez(0.6, 0.12, s), pena: mez(0.9, 0.15, s), enojo: 0.35 * s, boca: mez(-0.4, 0.25, s), ancho: 0.058, linea: 1, abre: mez(1.08, 0.96, s), mira: [mez(0.1, -0.24, baja), mez(0, -0.26, baja)], luz: 0.3 }, manoI: { loc: true, en: [0.36, 0.06, 0.12], dedos: [0, -1, 0.2], palma: [-1, 0, 0.1], pose: 'relajada', codo: [0.5, -0.3, -1] } }, { parpadea: [0.45],
          manos: () => ({ manoD: sostenerConPulgar(M, -1, cel, { centro: O, mira: [mez(0.95, 0.36, baja), 0.10, mez(0.25, 1, baja)], arriba: [0.08, 1, -0.10], codo: [-0.7, -1, 0.1] }, marca ? [0.02, 0.02] : [mez(0.30, BOTON[0], va), mez(-0.10, BOTON[1], va)], marca ? 0.004 + 0.030 * (1 - toca) : mez(0.045, 0.030, va) * (1 - aprieta)) }) }); void cuelga;
        brillo(M); const f = [O[0], O[1], O[2]]; camara(...viaje(u, [[0, [-0.20, 2.24, 3.05], [-0.26, 2.00, -1.3], 34], [w('marcan') - 0.12, [-0.10, 2.22, 2.55], [-0.16, 2.02, -1.3], 34], [w('hijo') - 0.02, [f[0] + 0.46, 2.14, f[2] + 1.52], [f[0] + 0.15, f[1] + 0.23, f[2]], 34], [REB, [f[0] + 0.45, 2.14, f[2] + 1.46], [f[0] + 0.14, f[1] + 0.22, f[2]], 34]]));
      }),
      plano({ tipo: 'PP', en: 'Y' }, (camara, t) => {
        const B = cosasBolso(e); e.lado('dia', { madre: true, celular: true }); B.poner(); e.pantalla.reloj(31 + t); const mira = sube(t, w('quién') - 0.08, 0.38); const g = sube(t, w('casa') - 0.10, 0.18) * (1 - sube(t, w('quién') - 0.22, 0.20)); /* en «tu casa» nos mira un instante; en «preguntar» se queda pillada */ const tm = (1 - 0.6 * mira) * (0.0042 * Math.sin(t * 43) + 0.0026 * Math.sin(t * 67 + 1)); const acerca = sube(t, w('casa') - 0.1, 0.5) * (1 - sube(t, w('ya'), 0.5)); const O = [x0 - 0.30 + tm * 0.3, 2.14, -0.70];
        posarConTelefono(M, t, { pos: ELLA, giro: mez(-0.20, 0.10, mira), inclina: 0.03, cabeza: [mez(mez(0.12, 0.14, mira), 0.02, g), mez(mez(-0.18, 0.32, mira), 0.16, g), mez(0.07, -0.04, mira)], cara: { ...CARAS.susto, abre: mez(1.04, 1.0, mira), pena: 1.05, ceja: mez(0.75, 0.55, mira), cejaI: 0.35 * mira, abreBoca: 0, linea: 1, boca: -0.45, ladeo: -0.5 * mira, mira: [mez(mez(-0.32, 0.55, mira), 0.02, g), mez(mez(-0.24, -0.38, mira), 0.0, g)] }, manoI: PECHO }, { parpadea: [4.05],
          manos: () => ({ manoD: sostenerConPulgar(M, -1, e.celular, { centro: O, mira: [0.30, 0.06, 1], arriba: [0.06, 1, -0.08], codo: [-0.7, -1, 0.1] }, [tm * 3, BOTON[1] + 0.02], 0.022 - 0.012 * acerca + tm) }) }); brillo(M, { reflejo: 1.5 });
        camara(...viaje(t, [[DUDA, [-0.42, 2.26, 1.50], [-0.46, 2.14, -1.2], 34], [w('quién') - 0.1, [-0.42, 2.26, 1.24], [-0.47, 2.14, -1.2], 34], [w('buscando'), [-0.05, 2.28, 1.75], [-0.08, 2.04, -1.1], 34]]));
      }),
      plano({ tipo: 'PD', en: 'buscando' }, (camara, t) => {
        const B = cosasBolso(e); e.lado('dia', { madre: true, celular: true }); B.techo.visible = B.dentro.visible = true; const R = [0.30, 1.56, -0.72]; B.dentro.position.set(...R); const halla = sube(t, w('la') + 0.02, 0.22); const saca = sube(t, w('tarjeta') + 0.12, 0.50); const s = t - BUSCA; const rev = 1 - halla; const dx = rev * (0.085 * Math.sin(s * 15) + 0.03 * Math.sin(s * 23)); const dz = rev * 0.075 * Math.sin(s * 11 + 0.8); B.dentro.children.at(-1).rotation.z = 0.3 + 0.35 * dx * 6; B.dentro.llaves.rotation.z = 0.2 - 4 * dx;
        posarConTelefono(M, t, { pos: [0.16, -1.30], giro: 0.12, inclina: 0.26, cabeza: [0.42, 0.02, 0.03 + 0.4 * dx], cara: { ceja: 0.55, pena: 0.75, enojo: 0.15, abre: mez(0.98, 1.10, halla), boca: mez(-0.25, 0.1, halla), ancho: 0.050, linea: 1, mira: [0.02 + dx, -0.25], luz: 0.3 }, manoD: { loc: true, en: [-0.42, 0.55, 0.20], dedos: [0.1, 1, 0.1], palma: [0.6, 0, 0.6], pose: 'copa', codo: [-0.6, -1, 0] } }, { respira: 0.3, oreja: e.celular,
          manos: () => { const c = V3(R[0] + 0.07 + dx, R[1] - 0.20 + 0.17 * saca, R[2] - 0.13 + dz * 0.7); const dedos = [0.05 + dx * 2, -1, 0.12]; if (halla < 0.35) return { manoI: { en: [c.x, c.y + 0.10, c.z], dedos, palma: [-0.2, 0.05, -1], pose: 'copa', codo: [0.9, 0.3, 0.1] } }; B.tar.visible = true; B.tar.position.set(c.x - 0.05, c.y - 0.08, c.z + 0.03); B.tar.rotation.set(0.95, -0.10, 0.10); B.tar.updateMatrixWorld(true); return { manoI: sujetarTarjeta(M, 1, B.tar, { desde: 'arriba', codo: [0.9, 0.3, 0.1] }) }; } }); brillo(M);
        camara(...viaje(t, [[BUSCA, [R[0] + 0.02, R[1] - 0.80, R[2] + 0.16], [0.20, 2.32, -0.98], 62], [PILLA, [R[0] + 0.02, R[1] - 0.74, R[2] + 0.16], [0.20, 2.32, -0.98], 60]]));
      }, { antes: 0.08, ambiente: 0.62 }),
      plano({ tipo: 'PP', en: 'preguntar' }, (camara, t) => {
        const B = cosasBolso(e); e.lado('dia', { madre: true, celular: true }); B.poner(); B.tar.visible = true; const s = t - PILLA; const sale = gesto(t, PILLA - 0.02, 0.36, 0.5); const ve = sube(t, PILLA + 0.24, 0.13); e.pantalla.reloj(34 + s); const O = V3(mez(0.30, 0.06, sale), mez(1.60, 1.95, sale), mez(-0.80, -0.92, sale)); // tras descubrirnos no se mueve nada: ni respira
        posarConTelefono(M, Math.min(t, PILLA + 0.36), { pos: ELLA, giro: mez(0.32, 0.05, ve), inclina: 0.03, cabeza: [mez(0.16, 0.0, ve), mez(0.34, 0.0, ve), mez(0.0, 0.05, ve)], cara: { ceja: mez(0.4, 1.05, ve), pena: mez(0.4, 0.55, ve), abre: mez(0.95, 1.22, ve), boca: mez(0.3, -0.15, ve), ancho: mez(0.062, 0.044, ve), linea: 1, ladeo: 0.5 * ve, mira: [mez(0.45, 0.04, ve), mez(-0.3, 0.0, ve)], luz: 0.25 } }, { respira: 0.3, oreja: e.celular,
          manos: () => { B.tar.position.copy(O); B.tar.rotation.set(-0.06, -0.10, 0.10); B.tar.updateMatrixWorld(true); return { manoI: sujetarTarjeta(M, 1, B.tar, { codo: [0.8, -1, -0.1] }) }; } }); brillo(M, { reflejo: 1.3 });
        camara(...viaje(t, [[PILLA - 0.06, [0.10, 2.00, 1.95], [0.02, 2.10, -1.1], 34], [PILLA + 0.34, [-0.16, 2.28, 2.05], [-0.19, 2.18, -1.1], 34], [w.fin, [-0.17, 2.28, 1.90], [-0.20, 2.20, -1.1], 34]]));
      }, { antes: 0.02 }),
    ],
  });
}
