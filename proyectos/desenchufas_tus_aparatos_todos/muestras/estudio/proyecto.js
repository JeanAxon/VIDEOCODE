// Muestra en Estudio 3D: el cargador sale del enchufe, cae al piso y a su lado quedan unas monedas.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x2f4a7a, tipoCamara: 'perspectiva', fov: 36, grosorContorno: 0 });
base.configurarEntorno({ mostrarCesped: false, fondoHex: 0x2f4a7a });
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.shadowMap.enabled = true;
base.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
base.escena.traverse((o) => { if (o.isLight) o.intensity = 0; });

const { id, duracion } = manifiesto.beats[0];
const en = (txt) => anclas[id].palabras.find((p) => p.txt === txt).t0;
const tramo = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const caida = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))) ** 2;

const cuarto = new THREE.Group();
base.escena.add(cuarto);
const mat = (color, roughness = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const pieza = (geo, material, x, y, z, padre = cuarto) => {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  padre.add(m);
  return m;
};
const caja = (a, h, p, r = 0.05) => new RoundedBoxGeometry(a, h, p, 4, r);

// Cuarto: pared, zócalo y duela
const pared = mat(0xe9c9a0, 0.92);
const madera = mat(0xa8683c, 0.5);
const claro = mat(0xf6efe3, 0.38);
const oscuro = mat(0x3a3f4b, 0.4);
pieza(new THREE.BoxGeometry(16, 14, 0.2), pared, 0, 7, -0.1);
pieza(caja(16, 0.5, 0.14, 0.04), claro, 0, 0.25, 0.07);
for (let i = 0; i < 12; i++) pieza(caja(16, 0.2, 0.78, 0.02), mat(i % 2 ? 0xa8683c : 0x9c5f36, 0.5), 0, -0.1, 0.4 + i * 0.8);

// Ventana de noche
pieza(caja(2.3, 2.9, 0.16), claro, -1.35, 6.1, 0.06);
const cielo = pieza(new THREE.PlaneGeometry(1.96, 2.56), new THREE.MeshBasicMaterial({ color: 0x2f4a7a }), -1.35, 6.1, 0.15);
cielo.castShadow = false;
const luna = pieza(new THREE.CircleGeometry(0.27, 40), new THREE.MeshBasicMaterial({ color: 0xfff1cf }), -0.95, 6.7, 0.16);
luna.castShadow = false;
pieza(caja(0.09, 2.6, 0.1, 0.02), claro, -1.35, 6.1, 0.2);
pieza(caja(2, 0.09, 0.1, 0.02), claro, -1.35, 6.1, 0.2);
pieza(caja(2.6, 0.16, 0.42, 0.04), claro, -1.35, 4.6, 0.21);

// Buró con cajones
pieza(caja(2.1, 1.75, 1.3, 0.06), madera, 1.75, 1.18, 0.85);
pieza(caja(2.3, 0.15, 1.5, 0.05), madera, 1.75, 2.12, 0.85);
for (const y of [0.78, 1.55]) {
  pieza(caja(1.82, 0.66, 0.08, 0.03), mat(0xb87645, 0.48), 1.75, y, 1.53);
  pieza(new THREE.SphereGeometry(0.085, 24, 16), mat(0xd9a24e, 0.3, { metalness: 0.7 }), 1.75, y, 1.63);
}
for (const x of [0.86, 2.64]) for (const z of [0.36, 1.34]) pieza(new THREE.CylinderGeometry(0.09, 0.07, 0.34, 20), madera, x, 0.17, z);

// Lámpara encendida
const pantalla = new THREE.LatheGeometry([[0.72, 0], [0.42, 1]].map(([x, y]) => new THREE.Vector2(x, y)), 48);
pieza(new THREE.CylinderGeometry(0.36, 0.42, 0.11, 40), claro, 1.95, 2.25, 0.8);
pieza(new THREE.LatheGeometry([[0.1, 0], [0.3, 0.25], [0.32, 0.5], [0.12, 0.82], [0.06, 1.05]].map(([x, y]) => new THREE.Vector2(x, y)), 40), mat(0x4e6f95, 0.3), 1.95, 2.3, 0.8);
const tela = pieza(pantalla, mat(0xffdfae, 0.9, { emissive: 0xff9a3c, emissiveIntensity: 0.6, side: THREE.DoubleSide }), 1.95, 3.25, 0.8);
tela.castShadow = false;

// Teléfono sobre el buró
pieza(caja(0.5, 0.07, 0.95, 0.03), oscuro, 1.05, 2.235, 1.0).rotation.y = 0.25;

// Contacto en la pared
const EN = { x: -0.75, y: 2.35 };
pieza(caja(0.8, 1.15, 0.07, 0.03), claro, EN.x, EN.y, 0.035);
pieza(caja(0.5, 0.82, 0.04, 0.02), mat(0xe8dfd0, 0.4), EN.x, EN.y, 0.08);
for (const dy of [0.2, -0.2]) for (const dx of [-0.08, 0.08]) pieza(new THREE.BoxGeometry(0.035, 0.13, 0.01), oscuro, EN.x + dx, EN.y + dy, 0.103);

// Cargador: el origen es la cara que toca la pared
const cargador = new THREE.Group();
cuarto.add(cargador);
pieza(caja(0.46, 0.5, 0.44, 0.09), claro, 0, 0, 0.22, cargador);
pieza(caja(0.2, 0.09, 0.02, 0.008), oscuro, 0, -0.08, 0.442, cargador);
pieza(caja(0.17, 0.075, 0.17, 0.03), claro, 0, -0.08, 0.52, cargador);
for (const dx of [-0.08, 0.08]) pieza(new THREE.BoxGeometry(0.03, 0.11, 0.17), mat(0xc9ccd2, 0.25, { metalness: 0.8 }), dx, 0.02, -0.08, cargador);

// Cable: siempre sale del cargador, se apoya en el piso y sube al teléfono
const materialCable = mat(0xfffaf0, 0.45);
const cable = pieza(new THREE.BufferGeometry(), materialCable, 0, 0, 0);
const v = (x, y, z) => new THREE.Vector3(x, y, z);
function tenderCable() {
  cargador.updateMatrix();
  const salida = v(0, -0.08, 0.6).applyMatrix4(cargador.matrix);
  const guia = v(0, -0.1, 0.85).applyMatrix4(cargador.matrix);
  guia.y = Math.max(0.045, guia.y);
  const piso = v(salida.x + 0.35, 0.045, Math.max(1.5, salida.z + 0.35));
  const curva = new THREE.CatmullRomCurve3([salida, guia, piso, v(0.2, 0.045, 2.1), v(0.5, 0.5, 1.9), v(0.62, 1.7, 1.72), v(0.86, 2.24, 1.6), v(0.95, 2.24, 1.45)], false, 'centripetal');
  cable.geometry.dispose();
  cable.geometry = new THREE.TubeGeometry(curva, 120, 0.04, 12);
}

// Monedas que caen sobre la duela
const oro = mat(0xe0a83a, 0.32, { metalness: 0.65 });
const monedas = [[-1.35, 2.7, 0], [-0.85, 3.05, 0.22], [-0.4, 2.65, 0.44]].map(([x, z, retraso]) => {
  const g = new THREE.Group();
  pieza(new THREE.CylinderGeometry(0.25, 0.25, 0.055, 48), oro, 0, 0, 0, g);
  pieza(new THREE.TorusGeometry(0.2, 0.018, 10, 48), oro, 0, 0.028, 0, g).rotation.x = Math.PI / 2;
  g.position.set(x, 0, z);
  cuarto.add(g);
  return { g, t0: en('apenas') + retraso };
});

// Luz: lámpara lateral, relleno suave y contorno azul de la ventana
cuarto.add(new THREE.HemisphereLight(0xffe9cc, 0x8a5a3a, 1.15));
const lampara = new THREE.PointLight(0xffb566, 17, 0, 1.7);
lampara.position.set(1.95, 3.75, 1.9);
lampara.castShadow = true;
lampara.shadow.mapSize.set(2048, 2048);
lampara.shadow.bias = -0.002;
lampara.shadow.radius = 5;
const relleno = new THREE.DirectionalLight(0xffe4c4, 0.85);
relleno.position.set(-3, 6, 9);
const contorno = new THREE.DirectionalLight(0x7fa4e6, 0.9);
contorno.position.set(-6, 6, 2);
cuarto.add(lampara, relleno, contorno);

// Rótulo 2D
const rotulo = document.createElement('div');
rotulo.style.cssText = 'position:absolute;left:50%;top:110px;transform:translateX(-50%);padding:18px 34px;border-radius:20px;background:#FFF8EA;color:#2B2420;font:800 50px/1.12 system-ui,sans-serif;text-align:center;white-space:nowrap;z-index:20';
contenedor.appendChild(rotulo);

const gancho = {
  id,
  duracion,
  actualizar(ctx, t) {
    // Sale de frente, cae y queda acostado
    const sale = tramo(t, 0.3, en('cargador'));
    const cae = caida(t, en('cargador') + 0.1, en('cada') + 0.3);
    const rebote = Math.sin(Math.PI * tramo(t, en('cada') + 0.3, en('cada') + 0.65)) * 0.12;
    cargador.position.set(EN.x, THREE.MathUtils.lerp(EN.y + 0.2, 0.25, cae) + rebote, 0.12 + sale * 0.55 + cae * 0.55);
    cargador.rotation.set(0, cae * 0.55, 0);
    tenderCable();
    for (const { g, t0 } of monedas) {
      const c = caida(t, t0, t0 + 0.4);
      g.visible = t >= t0;
      g.position.y = THREE.MathUtils.lerp(3.2, 0.03, c);
      g.rotation.x = (1 - c) * 5;
    }
    const baja = tramo(t, en('cada'), en('no') + 0.4);
    const cerca = tramo(t, en('agachándote'), en('apenas'));
    ctx.camara.position.set(-0.5 + baja * 0.35 - cerca * 0.5, 3.1 - baja * 0.4 - cerca * 0.3, 9.6 + baja * 2.4 - cerca * 2.6);
    ctx.camara.lookAt(0.05 + baja * 0.3 - cerca * 0.65, 2.75 - baja * 0.45 - cerca * 1.35, 0.6);
    const fin = t >= en('apenas');
    rotulo.style.visibility = t >= en('casi') ? 'visible' : 'hidden';
    rotulo.innerHTML = fin ? 'Todo el año:<br><span style="color:#2C7F59">unas monedas</span>' : 'Casi no<br>te ahorra luz';
  },
};

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
