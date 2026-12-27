// @todos los casos de fisica.js, en movimiento
import { caer, lanzar, rodar, deslizar, chocar, empujar, resorte, pendulo, flotar, crearGas } from '../../utileria/_reuso/piezas_directo/utileria/fisica.js';
import { material, crearVasija, crearRoca, crearLadrillo } from '../../utileria/_reuso/piezas_directo/utileria/materiales.js';
import { crearSuperficieAgua, crearSalpicaduraAgua } from '../../utileria/_reuso/piezas_directo/utileria/efectos.js';
import { crearPersona } from '../../utileria/_reuso/piezas_directo/utileria/persona.js';
const VIDEO = { fondo: 0xbfd3df, ambiente: [0xbfd8f0, 0x6a5240], principal: 0xfff0d8, contraluz: [0x9fc4ff, 0xffb070], ella: {}, el: {} };

const apoyada = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; const q = new T.Group(); q.add(o); return q; };
const bola = (nombre, r, color) => apoyada(new T.SphereGeometry(r, 48, 32).translate(0, r, 0), material(nombre, { color }));
const goma = (r = .09, color = '#d8443a') => { const m = mat({ color, roughness: .45 }); m.userData.material = 'goma'; const q = apoyada(new T.SphereGeometry(r, 48, 32).translate(0, r, 0), m); const f = new T.Mesh(new T.TorusGeometry(r * 1.002, r * .09, 12, 60), mat({ color: '#fff2d0' })); f.position.y = r; f.rotation.x = 1.1; q.add(f); return q; };
const madera = (a, h, f, color = '#b07a45') => { const m = mat({ color, roughness: .6 }); m.userData.material = 'madera'; return apoyada(new T.BoxGeometry(a, h, f).translate(0, h / 2, 0), m); };
const hoja = () => { const m = mat({ color: '#f7f5ee', side: T.DoubleSide }); m.userData.material = 'tela'; return apoyada(new T.BoxGeometry(.22, .004, .28).translate(0, .002, 0), m); };

let viga, piso, muro, tanque, gomaC, rocaC, barroC, vasijaC, papel, ladrilloC, tiro, rueda, desliza, choque, gente1, carro, muelle, pend, corcho, tabla, piedra, agua, salpica, gas;
function escenario() {
  piso = pieza(apoyada(new T.BoxGeometry(14, .2, 10).translate(0, -.2, 0), material('cemento', { color: '#b9b2a6' })), [0, 0, 0]);
  gomaC = pieza(caer(goma(), { de: [-.42, 1.1, 0], nombre: 'la pelota' }));
  rocaC = pieza(caer(crearRoca({ tam: .19 }), { de: [-.14, 1.1, 0], material: 'roca', nombre: 'la roca' }));
  barroC = pieza(caer(bola('barro', .09), { de: [.14, 1.1, 0], nombre: 'el barro' }));
  vasijaC = pieza(caer(crearVasija({ alto: .24 }), { de: [.43, 1.1, 0], material: 'barro_cocido', nombre: 'la vasija' }));
  papel = pieza(caer(hoja(), { de: [-.2, 1.2, 0], aire: 'papel', nombre: 'el papel' }));
  ladrilloC = pieza(caer(crearLadrillo(), { de: [.25, 1.2, 0], material: 'ladrillo', nombre: 'el ladrillo' }));
  tiro = pieza(lanzar(goma(.08, '#3a78c8'), { de: [-.75, .9, 0], v: [2.6, 1.8, 0], paredes: [{ x: .65 }], nombre: 'la pelota azul' }));
  muro = pieza(apoyada(new T.BoxGeometry(.12, 1.4, .8).translate(0, .7, 0), material('ladrillo')), [.71, 0, 0]);
  rueda = pieza(rodar(goma(.1, '#e8a020'), { de: [-.75, 0, .2], hacia: [1, 0], v: 1.3, paredes: [{ x: .65 }], nombre: 'la pelota que rueda' }));
  desliza = pieza(deslizar(madera(.2, .12, .16), { de: [-.6, 0, -.25], hacia: [1, 0], v: 2.6, sobre: 'cemento', nombre: 'la caja que desliza' }));
  choque = pieza(chocar(madera(.14, .14, .14, '#c8905a'), madera(.26, .26, .26, '#8a5a30'), { de: [-.7, 0, .15], en: [.05, 0, .15], v: 3.4, nombre: 'la cajita' }));
  gente1 = persona('novio', { crear: crearPersona, ropa: 'camisa' });
  carro = empujar(gente1, madera(.4, 1.08, .42, '#9a6a3a'), { deB: [.62, 0, -.1], hacia: [1, 0], impulso: 110, masaA: 75, masaB: 60, sobre: 'vidrio', nombre: 'el cajón' }); pieza(carro);
  viga = pieza(madera(1.1, .07, .1, '#5a3d26'), [0, 1.5, 0]);
  muelle = pieza(resorte(goma(.08, '#50a060'), { ancla: [-.3, 1.5, 0], largo: .45, estira: .28, amortigua: .5 }));
  pend = pieza(pendulo(crearRoca({ tam: .14 }), { punto: [.25, 1.5, 0], largo: .7, angulo: 42, material: 'roca' }));
  const m = mat({ color: '#cfe8f2', roughness: .1, transparent: true, opacity: .16, depthWrite: false }); tanque = new T.Group();
  for (const [a, h, f, x, y, z] of [[1.1, .62, .02, 0, 0, -.22], [1.1, .62, .02, 0, 0, .22], [.02, .62, .44, -.55, 0, 0], [.02, .62, .44, .55, 0, 0]]) { const o = new T.Mesh(new T.BoxGeometry(a, h, f).translate(x, h / 2 + y, z), m); tanque.add(o); }
  agua = crearSuperficieAgua({ ancho: 1.06, fondo: .4, olas: .6, espuma: 0 }); agua.grupo.position.y = .45; tanque.add(agua.grupo); pieza(tanque);
  corcho = pieza(flotar(apoyada(new T.CylinderGeometry(.065, .065, .1, 32).translate(0, .05, 0), material('barro_cocido', { color: '#c9a06a' })), { en: [-.3, 0], agua: .45, de: .95, densidad: 225, nombre: 'el corcho' }));
  tabla = pieza(flotar(madera(.22, .09, .14), { en: [0, 0], agua: .45, de: 1.1, densidad: 720, nombre: 'la madera' }));
  piedra = pieza(flotar(crearRoca({ tam: .14 }), { en: [.3, 0], agua: .45, de: .95, material: 'roca', nombre: 'la piedra' }));
  salpica = crearSalpicaduraAgua({ n: 50 }); tanque.add(salpica.grupo);
  gas = crearGas({ de: [-.5, .25, 0], caja: { x: [-.6, .6], y: [0, 1.6], z: [-.3, .3] }, tono: '#b9d870', sombra: '#5f7f2c', cantidad: .55, n: 110, tam: .65 });
  pieza(gas);
}
function ocultar() {}
const ve = (lista, mira, d, az = 8, el = 8) => { mundo({ luz: 'manana', ver: [piso, ...lista] }); acercar(0, { mira, d, az, el, rollo: 0, fov: 30 }, 99); };
function planos({ add }) {
  const rot = (u, a) => { AL.f = () => titulo(u, a, 250, 66, '#fff', 0); };
  add(0, (t, u) => { ve([gomaC, rocaC, barroC, vasijaC], [0, .55, 0], 4.2); for (const c of [gomaC, rocaC, barroC, vasijaC]) c.poner(t, { desde: .6 }); rot(u, 'CADA COSA CHOCA DISTINTO'); });
  add(3.6, (t, u) => { ve([papel, ladrilloC], [0, .65, 0], 4.2); papel.poner(t, { desde: 4 }); ladrilloC.poner(t, { desde: 4 }); rot(u, 'EL AIRE FRENA'); });
  add(7, (t, u) => { ve([tiro, muro], [0, .6, 0], 4.4, -6); tiro.poner(t, { desde: 7.2 }); rot(u, 'LANZAR'); });
  add(10, (t, u) => { ve([rueda, desliza, muro], [-.05, .15, 0], 4.6, -16, 30); rueda.poner(t, { desde: 10.3 }); desliza.poner(t, { desde: 10.3 }); rot(u, 'RODAR Y DESLIZAR'); });
  add(13, (t, u) => { ve([choque], [-.05, .15, .15], 3.4, 0, 18); choque.poner(t, { desde: 13.4 }); rot(u, 'CHOCAR: PESA DISTINTO'); });
  add(15.5, (t, u) => { ve([gente1, carro], [.5, .85, 0], 7.2, -12, 12); carro.poner(t, { desde: 16.1 }); empujon(gente1, t, carro); rot(u, 'EMPUJAR'); });
  add(18.5, (t, u) => { ve([viga, muelle, pend], [.05, .95, 0], 4.8, 6, 4); muelle.poner(t, { desde: 18.8 }); pend.poner(t, { desde: 18.8 }); rot(u, 'RESORTE Y PÉNDULO'); });
  add(21.5, (t, u) => { ve([tanque, corcho, tabla, piedra], [0, .42, 0], 3.3, 4, 12); for (const c of [corcho, tabla, piedra]) c.poner(t, { desde: 21.7 }); agua.poner(t, { golpes: corcho.golpes.concat(tabla.golpes, piedra.golpes).map((g, i) => [[-.3, 0, .3][i], 0, g.t, 1.6]) }); salpica.poner(t, { en: [.3, .45, 0], desde: piedra.golpes[0].t, fuerza: .8 }); rot(u, 'FLOTAR O HUNDIRSE'); });
  add(24.3, (t, u) => { ve([gas], [0, .9, 0], 5.4, 0, 2); gas.poner(t, { desde: 24.3, hasta: 27.4 }); rot(u, 'GAS QUE LLENA'); });
}

// solo para la medida de la Tarea 16
window.medirT16 = async () => {
  const ts = Array.from({ length: 53 }, (_, i) => .2 + i * .503), foto = async (t) => { await window.frame(t, 0); return atob(window.testigo(135, 240)); };
  const ida = []; for (const t of ts) ida.push(await foto(t));
  let peor = 0, movidos = 0;
  for (let i = ts.length - 1; i >= 0; i--) { const b = await foto(ts[i]); let m = 0; for (let j = 0; j < b.length; j++) { const d = Math.abs(b.charCodeAt(j) - ida[i].charCodeAt(j)); if (d > peor) peor = d; if (d > 12) m++; } movidos = Math.max(movidos, m); }
  const cuadro = async () => { const gl = R.getContext(), px = new Uint8Array(4), a = performance.now(); for (const t of ts) { await window.frame(t, 0); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } return (performance.now() - a) / ts.length; };
  const todos = [gomaC, rocaC, barroC, vasijaC, papel, ladrilloC, tiro, rueda, desliza, choque, carro, muelle, pend, corcho, tabla, piedra, gas], con = [], sin = [], originales = todos.map((c) => c.poner);
  for (let k = 0; k < 3; k++) { todos.forEach((c, i) => { c.poner = originales[i]; }); con.push(await cuadro()); todos.forEach((c) => { c.poner = () => c; }); sin.push(await cuadro()); }
  return `orden al revés: diferencia máxima ${peor}/255, puntos con más de 12: ${movidos} de 97200 · por fotograma: con física ${Math.min(...con).toFixed(1)} ms, sin ella ${Math.min(...sin).toFixed(1)} ms`;
};
