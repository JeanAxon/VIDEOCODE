// Beat 12 · «Lo agarra solo un segundo para escribir que ya van. En un conteo de calle ellas lo usaban tanto como ellos.»
// La pareja va en marcha y con cinturón; en el conteo, otra gente en carros detenidos.
import * as THREE from 'three';
import { armarBeat } from '../utileria/montaje.js';
import { celular } from '../utileria/objetos.js';
import { manoCon, sujetar } from '../utileria/agarres.js';
import { calle, lucesNoche } from '../utileria/lugar.js';
import { carro } from '../utileria/carro.js';
import { cinturon } from '../utileria/cinturon.js';
import { sentado, regazo, manoVolante } from '../utileria/cabina.js';
import { mate, lienzo } from '../utileria/malla.js';
import { persona, entrar, gesto } from '../utileria/escena.js';
import { palabras, sube, curva, gesto as rebote, pulso } from '../utileria/animar.js';
import { poses, viva, abrir, mecerPelo, golpe, camina } from '../utileria/accion.js';
import { manoAro } from '../utileria/cabina.js';
import { marcha } from '../utileria/marcha.js';

const w = palabras('beat_12'); const LEJOS = 26; const ATRAS = -9.5; // cámara y carro de atrás en el plano del conteo
const halo = lienzo(128, 128, (g) => { const f = g.createRadialGradient(64, 64, 2, 64, 64, 64); f.addColorStop(0, 'rgba(255,255,255,.9)'); f.addColorStop(0.35, 'rgba(255,255,255,.35)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); }); // la misma luz para los dos
const escribe = (p, punto, codo = [-0.5, -1, -0.1]) => manoCon(p, 'D', 'escribir', punto, [0.08, 0.92, 0.36], [-0.45, 0.36, -0.80], codo);

/* vista desde el parabrisas (dos planos): se leen las dos caras y, entre ellos, la línea del camino que queda atrás. */
const DELANTE = [[0.0, 2.15, 2.30], [0.0, 1.52, -0.1], 55];
const adelante = (via) => { via.ver({ retrovisor: false, techo: false, atras: false, parabrisas: false }).luz({ interior: 1.0, celular: 0.22 }); via.luces.celular.position.set(0.05, 1.52, 0.75); };
/** Ella maneja por el carril derecho: la línea central queda a su lado (+X). k = 1, el carro ya la cruzó y la línea pasa entre los dos. */
const recta = (via, t, k = 0) => { via.calle.avanzar(3 + 8 * t); via.calle.rotation.y = -0.075 * Math.sin(Math.PI * Math.min(1, k * 0.62)); via.calle.position.x = 2.1 - 2.45 * k; };

/* 1 · baja la mano, lo agarra y lo sube sin perder la sonrisa; él lo nota y gira la cabeza */
const ELLA1 = [
  { inclina: 0.05, tel: [0.06, 0.98, 0.56], cara: gesto('complicidad', { cabeza: [0.02, -0.12, 0.0], abreI: 0.95, abreD: 0.95, cejaD: 0.1, boca: 0.8, mira: [-0.24, -0.24] }) },
  { t: 0.10, d: 0.52, q: 0.4, inclina: 0, tel: [0.10, 1.42, 0.42] },
  { t: 0.42, d: 0.30, cara: gesto('complicidad', { cabeza: [0.08, -0.30, -0.04], abreI: 0.85, abreD: 0.85, cejaD: 0.3, mira: [-0.18, -0.20] }) },
];
const EL1 = [
  { cara: gesto('neutra', { cabeza: [0.0, -0.10, 0], abre: 0.92, boca: -0.1, mira: [0.0, 0.02] }) },
  { t: 0.34, d: 0.14, cara: gesto('neutra', { cabeza: [0.0, 0.0, 0], abre: 1.0, ceja: 0.3, boca: -0.1, mira: [0.28, -0.08] }) }, // primero los ojos
  { t: w('agarra') - 0.02, d: 0.30, q: 0.4, cara: gesto('susto', { cabeza: [0.06, 0.55, 0], abre: 1.0, ceja: 0.5, abreBoca: 0.02, mira: [0.26, -0.14] }) },
];
/* 2 · escribe con el pulgar, letra a letra */
const TEXTO = 'Ya vamos'; const TECLA = Array.from(TEXTO, (_, i) => 1.34 + i * 0.105); const PULGAR = { d: [[0.04, 0.16, 0.10, -0.02], [0.04, 0.16, 0.10, 0.0], [0.05, 0.18, 0.12, 0.02], [0.08, 0.20, 0.14, 0.05]], p: [[0.24, -0.70, 0.62], [-0.42, 0.16, 0.90]] };
const ELLA2 = [
  { cara: { cabeza: [0.06, -0.36, 0], cara: { boca: 0.6, ladeo: 0.15, ancho: 0.102, abre: 0.90, ceja: 0.15, mira: [-0.12, -0.24] } } },
  { t: 1.80, d: 0.35, cara: { cabeza: [0.10, -0.40, 0], cara: { boca: 0.75, ladeo: 0.15, ancho: 0.102, abre: 0.86, ceja: 0.25, mira: [-0.12, -0.26] } } },
];
/* 3 · el carro se va de lado: él pasa de inquieto a asustado y alza la mano; ella sigue en la pantalla */
const DESVIO = 2.38; const manoEl = (k) => ({ en: camina([-0.32, 0.86, 0.22], [-0.12, 1.30, 0.52], k).map((v, i) => v + [0.16, 0, 0.10][i] * Math.sin(Math.PI * Math.min(1, k))) /* sale por fuera: si cruza el regazo, el cinturón se le pega */, dedos: camina([-0.2, 0.1, 1], [0.10, 0.75, 0.65], k), palma: camina([0, -1, -0.1], [0.1, -0.65, 0.75], k), codo: camina([0.8, -0.6, -0.5], [0.6, -1, -0.2], k), pose: ['relajada', 'abierta', Math.min(1, k)] });
const EL3 = [
  { inclina: 0, cara: gesto('susto', { cabeza: [0.04, 0.42, 0], abre: 1.0, ceja: 0.45, abreBoca: 0.01, mira: [0.20, -0.10] }) },
  { t: 2.44, d: 0.22, cara: gesto('susto', { cabeza: [-0.02, 0.10, 0], abre: 1.06, ceja: 0.7, abreBoca: 0.02, mira: [0.10, 0.04] }) },
  { t: 2.62, d: 0.20, q: 0.7, inclina: 0.06, cara: gesto('susto', { cabeza: [-0.02, 0.10, 0], abre: 1.2, mira: [0.06, 0.04] }) },
];
const ELLA3 = [{ cara: gesto('complicidad', { cabeza: [0.14, -0.34, -0.04], abreI: 0.8, abreD: 0.8, cejaD: 0.3, mira: [-0.16, -0.24] }) }];
const pelo = (K) => (s) => { const p = poses(s, K); return [p.cara.cabeza[1] - 0.5 * p.cara.cabeza[2], 0, p.inclina || 0]; };
/* 4 · el mismo gesto, la misma luz y la misma curva para la mujer y para el hombre; solo cambia el segundo en que empieza */
const MIRA = { mujer: w('ellas') - 0.10, hombre: w('tanto') - 0.10 };

export const beat12 = armarBeat({
  id: 'beat_12', ambiente: 0.16,
  rotulos: [{ texto: 'CONTEO DE CALLE', de: w('conteo') - 0.05, y: 122, px: 62 }],
  construir(ctx, { grupo }) {
    const el = persona('el'); const ella = persona('ella'); const via = marcha(el, ella); const ce = celular().estado({ modo: 'escribir' }); const fila = new THREE.Group(); grupo.add(via, fila);
    const ca = calle().avanzar(5); fila.add(ca); fila.luces = lucesNoche(fila, { clave: 0.9, naranja: 1.3, azul: 1.3, relleno: 0.6 }); Object.assign(fila.luces.clave.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
    const negro = mate('#0b0f16', { roughness: 0.18, clearcoat: 1, side: THREE.DoubleSide }); const claro = new THREE.MeshPhysicalMaterial({ color: '#9cc3d0', roughness: 0.2, transparent: true, opacity: 0.08, envMapIntensity: 0.3, side: THREE.DoubleSide, depthWrite: false });
    /* dos desconocidos: ni ella ni él. El hombre es otra ficha entera: ancho, rapado, canoso y con barba */
    const mujer = persona('amiga', '_conteo'); const hombre = persona('vecino');
    const autos = [[0, 0, '#3d6f86', mujer], [0, ATRAS, '#8a5a3a', hombre], [-3.3, -1.5, '#54506a', null], [3.3, -2.5, '#6e3f4c', null], [-3.3, -10, '#3f5a58', null], [3.3, -11, '#6b6152', null]].map(([x, z, color, quien]) => {
      const c = carro(color, { faros: true }); const k = z === ATRAS ? (LEJOS - ATRAS) / LEJOS : 1; /* el de atrás crece lo justo para verse igual que el de delante */ c.position.set(k > 1 ? -0.4 * (k - 1) : x, 0, z); c.rotation.y = -Math.PI / 2; c.scale.multiplyScalar(k); fila.add(c); if (!quien) { c.vidrios.forEach((v) => { v.material = negro; }); return { c }; }
      c.vidrios[0].material = claro; const sitio = new THREE.Group(); fila.add(sitio); const tel = celular().estado({ modo: 'escribir' }); const cinto = cinturon(quien, 'conductora'); const luz = new THREE.PointLight('#8ccbff', 0, 1.6, 1.2); luz.position.set(0.36, 1.50, 0.72); const calida = new THREE.PointLight('#ffd9b0', 0, 3.2, 1.2); calida.position.set(0.62, 2.05, 1.15); const brillo = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: '#4aa8ff', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); brillo.scale.setScalar(0.50); sitio.add(quien.grupo, tel, cinto, luz, calida, brillo); return { k, c, quien, sitio, tel, cinto, luz, calida, brillo };
    });
    return { sets: { via, fila }, actores: [el, ella, ce], via, el, ella, ce, autos, hombre, marcas: { rostros: [el, ella] } };
  },
  planos: [
    { tipo: 'PM', en: 'Lo', cuadros: [['b12_p1', 'lo agarra', 1.0]], montar(e, camara, t) { // de frente: ella levanta el celular confiada; él lo ve y gira la cabeza
      const { el, ella, ce, via } = e; entrar(e, 'via', [el, ella, ce]); ce.estado({ modo: 'escribir', texto: '' }); adelante(via); recta(via, t);
      const { tel, ...q } = viva(poses(t, ELLA1), t, { ojos: [0.40] }); via.sentar({ el: abrir(viva(poses(t, EL1), t, { ojos: [0.50], fase: 0.4 })), ella: { ...abrir(q), manoD: escribe(ella, tel) } }); sujetar(ella, 'D', ce, 'escribir'); mecerPelo(ella, t, 0, pelo(ELLA1));
      camara(...DELANTE);
    } },
    { tipo: 'PD', en: 'segundo', cuadros: [['b12_p2', 'Ya vamos', 2.3]], montar(e, camara, t) { // desde el sitio del copiloto: escribe con el pulgar y no mira el camino
      const { ella, ce, via } = e; entrar(e, 'via', [ella, ce]); const n = TECLA.filter((a) => t >= a + 0.03).length; const x = TEXTO.slice(0, n); ce.estado({ modo: 'escribir', texto: x.includes(' ') || !x ? x : `${x} ` }); via.ver({ retrovisor: false, puertaD: false }).luz({ interior: 1.0, celular: 0.6, azul: 0.04, naranja: 0.55 }); recta(via, t); via.cabina.asientoD.visible = false; via.luces.celular.position.set(0.30, 1.15, 0.45);
      const toca = TECLA.reduce((m, a) => Math.max(m, pulso(t, a - 0.03, 0.10)), 0); const manoD = escribe(ella, [0.17, 1.46 - 0.003 * toca, 0.42]); manoD.pose = ['escribir', PULGAR, 1 - toca];
      via.sentar({ el: null, ella: { ...abrir(viva(poses(t, ELLA2), t, { ojos: [1.72] })), manoI: manoAro(ella, 'I', 0.42), manoD } }); sujetar(ella, 'D', ce, 'escribir'); mecerPelo(ella, t, 1.2, pelo(ELLA2));
      const k = curva((t - 1.2) / 1.1); camara(camina([-1.70, 1.76, 0.18], [-1.56, 1.74, 0.21], k), [0.33, 1.45, 0.25], 38);
    } },
    { tipo: 'PR', en: 'ya', antes: 0.02, cuadros: [['b12_p3', 'el carro se va de lado', 2.95]], montar(e, camara, t) { // mismo encuadre, ladeado: ella sigue en la pantalla, el carro cruza la línea y él ya lo vio
      const { el, ella, ce, via } = e; entrar(e, 'via', [el, ella, ce]); ce.estado({ modo: 'escribir' }); adelante(via); const k = curva((t - DESVIO) / 0.85) * 0.75 + 0.25 * Math.min(1, Math.max(0, (t - DESVIO) / 0.85)); recta(via, t, k); const v = Math.sin(Math.PI * Math.min(1, k * 0.62)); const alza = rebote(t, 2.60, 0.26, 0.9);
      const q = { ...abrir(viva(poses(t, EL3), t)), lado: 0.05 * v }; via.sentar({ el: { ...q, manoI: manoEl(1) }, ella: { ...abrir(viva(poses(t, ELLA3), t, { fase: 0.4 })), lado: 0.03 * v, manoD: escribe(ella, [0.14, 1.42, 0.42]) } }); { const s = sentado(el, 'copiloto'); el.posar({ ...s, ...regazo(el), ...q, manoI: manoEl(alza), inclina: s.inclina + (q.inclina || 0) }); } /* el cinturón ya quedó ceñido con la mano arriba: así no se le pega al pasar */ sujetar(ella, 'D', ce, 'escribir'); mecerPelo(ella, t, DESVIO, (s) => [-0.4, 0.05 * sube(s, DESVIO, 0.4), 0]);
      const a = DELANTE[0].slice(); a[1] += golpe(t, 2.86, 0.012); camara(a, DELANTE[1], DELANTE[2], -0.05 * v); // brinco al pisar la línea
    } },
    { tipo: 'PG', en: 'En', antes: 0, cuadros: [['b12_p4', 'dos luces iguales', 6.15]], montar(e, camara, t) { // carros detenidos, uno tras otro y con teleobjetivo: se encienden igual la ventanilla de una mujer y la de un hombre
      entrar(e, 'fila', []);
      for (const { k, c, quien, sitio, tel, cinto, luz, calida, brillo } of e.autos) { if (!quien) continue; const a = quien === e.hombre ? MIRA.hombre : MIRA.mujer; const u = sube(t, a - 0.10, 0.40); const on = sube(t, a + 0.10, 0.12) * (1 + 0.45 * pulso(t, w('ellos') - 0.02, 0.36)); // en «ellos», las dos a la vez
        sitio.position.set(0, 0, 0); sitio.scale.setScalar(1); sitio.updateMatrixWorld(true); const s = sentado(quien, 'conductora'); s.pos[1] -= quien === e.hombre ? 0.15 : 0.05; /* que la frente quede bajo el techo */
        const p = pulso(t, a - 0.12, 0.17); quien.posar({ ...s, cabeza: [0.14 * u, -0.16 * u, 0], cara: { boca: 0.1, abre: (0.92 - 0.12 * u) * (1 - p), mira: [-0.05 * u, -0.28 * u] }, manoI: manoVolante(quien, 'I'), manoD: escribe(quien, camina([0.24, 1.10, 0.44], [0.26, 1.44, 0.46], u)) }); tel.estado({ modo: t >= a + 0.10 ? 'escribir' : 'nada' }); sujetar(quien, 'D', tel, 'escribir'); if (!cinto.userData.listo) { cinto.poner(); cinto.userData.listo = true; } /* el torso no se mueve */
        luz.intensity = 0.5 * k * on; calida.intensity = 1.6 * k; /* k: la misma luz, a más tamaño */ brillo.material.opacity = Math.min(1, 0.55 * on); brillo.position.copy(tel.position).add(new THREE.Vector3(0.05, 0.02, -0.10)); sitio.scale.setScalar(k); sitio.position.set(c.position.x, 0.42 * k, c.position.z - 0.09 * k); }
      const z = curva((t - 3.3) / 1.0); camara([0.40, 3.15, LEJOS], [0.40, 2.10 - 0.20 * (1 - z), 0], 8.3 - 1.4 * z);
    } },
  ],
});
