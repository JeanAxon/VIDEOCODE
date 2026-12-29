// Muestra 2: 3D procedural de mecanismo (maqueta PBR de dos teléfonos, llave de 6 números y candados).
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import {
  crearEntornoEstudioPMREM,
  crearPlataformaEstudio,
  crearTelefonoProcedural,
  crearLlaveSeisDigitos,
  crearCandadoMecanico,
  crearPuenteDatos3D,
} from './piezas_estafa.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x09101d, tipoCamara: 'perspectiva', fov: 44, grosorContorno: 0 });
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.toneMappingExposure = 1.15;
base.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
base.escena.environment = crearEntornoEstudioPMREM(base.renderizador, { oscuro: true });
base.escena.fog = new THREE.Fog(0x09101d, 11, 28);

// Domo oscuro degradado de estudio
const domo = new THREE.Mesh(
  new THREE.SphereGeometry(22, 24, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      arriba: { value: new THREE.Color('#080e1a') },
      centro: { value: new THREE.Color('#16263d') },
      abajo: { value: new THREE.Color('#050911') },
    },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 arriba, centro, abajo; varying vec3 vP; void main(){ float y = vP.y; vec3 c = y >= 0.0 ? mix(centro, arriba, pow(y, 0.7)) : mix(centro, abajo, clamp(-y * 2.4, 0.0, 1.0)); gl_FragColor = vec4(c, 1.0); }`,
  }),
);
base.escena.add(domo);

// Iluminación de estudio 3 puntos
base.escena.add(new THREE.HemisphereLight(0x9acbff, 0x1a1c24, 0.72));
const clave = new THREE.DirectionalLight(0xffe4bc, 2.45);
clave.position.set(-4.5, 7.2, 6.2);
clave.castShadow = true;
clave.shadow.mapSize.set(1024, 1024);
clave.shadow.camera.near = 1;
clave.shadow.camera.far = 22;
clave.shadow.camera.left = -4.5;
clave.shadow.camera.right = 4.5;
clave.shadow.camera.top = 4.5;
clave.shadow.camera.bottom = -4.5;
clave.shadow.bias = -0.0005;
base.escena.add(clave);

const recorte = new THREE.DirectionalLight(0x38bdf8, 2.0);
recorte.position.set(5.5, 4.2, -5.0);
base.escena.add(recorte);

const relleno = new THREE.PointLight(0x22c55e, 0.9, 8.5, 1.5);
relleno.position.set(3.4, 3.2, -0.6);
base.escena.add(relleno);

// Plataforma cepillada apoyada en y = 0
base.escena.add(crearPlataformaEstudio({ radio: 4.4 }));

// Dos teléfonos con separación compacta en diagonal para encajar 100 % en 9:16
const ALTO_TEL = 1.62;
const Y_TEL = ALTO_TEL * 0.5445;

const telPropio = crearTelefonoProcedural({
  colorMarco: '#b8c4d4',
  colorFunda: '#1a5f66',
  alto: ALTO_TEL,
  pantalla: 'sms_codigo',
  brillo: 1.05,
  conBase: true,
});
telPropio.grupo.position.set(-0.74, Y_TEL, 0.24);
telPropio.grupo.rotation.y = 0.22;
base.escena.add(telPropio.grupo);

const telExtrano = crearTelefonoProcedural({
  colorMarco: '#424f60',
  colorFunda: '#0f141c',
  alto: ALTO_TEL,
  pantalla: 'apagada',
  brillo: 1.0,
  conBase: true,
});
telExtrano.grupo.position.set(0.74, Y_TEL, -0.22);
telExtrano.grupo.rotation.y = -0.22;
base.escena.add(telExtrano.grupo);

// Riel luminoso arqueado conectando la parte superior de ambos teléfonos
const puente = crearPuenteDatos3D({
  desde: [-0.48, 1.82, 0.24],
  hasta: [0.48, 1.82, -0.18],
  altoArco: 0.42,
});
base.escena.add(puente.grupo);

// Llave de latón de 6 dígitos (tambores derechos tras corrección de rotación)
const llave = crearLlaveSeisDigitos({ digitos: ['4', '8', '2', '9', '1', '7'], escala: 0.94 });
base.escena.add(llave.grupo);

// Candados montados en la corona superior de cada teléfono para dejar libres las pantallas
const candadoPropio = crearCandadoMecanico({ colorCuerpo: '#c92a35', colorLed: '#ff4d4f', escala: 0.68 });
candadoPropio.grupo.position.set(-0.74, 2.38, 0.30);
candadoPropio.grupo.rotation.y = 0.22;
base.escena.add(candadoPropio.grupo);

const candadoExtrano = crearCandadoMecanico({ colorCuerpo: '#2a3647', colorLed: '#38bdf8', escala: 0.68 });
candadoExtrano.grupo.position.set(0.74, 2.02, -0.16);
candadoExtrano.grupo.rotation.y = -0.22;
base.escena.add(candadoExtrano.grupo);

// Anillo de pulso luminoso en cierre y apertura
const anilloPulso = new THREE.Mesh(
  new THREE.TorusGeometry(0.45, 0.022, 12, 48),
  new THREE.MeshBasicMaterial({ color: 0xff4d4f, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }),
);
base.escena.add(anilloPulso);

const { id, duracion } = manifiesto.beats[0];
const palabras = anclas[id]?.palabras || [];
const tPal = (txt, defecto) => {
  const hit = palabras.find((p) => p.txt.toLowerCase().includes(txt));
  return hit ? hit.t0 : defecto;
};
const tCodigo = tPal('código', 0.69);
const tCierra = tPal('cierra', 3.19);
const tOtro = tPal('otro', 4.81);
const tNombre = tPal('nombre', 7.0);

const suave = (v) => {
  const x = Math.max(0, Math.min(1, v));
  return x * x * (3 - 2 * x);
};
const tramo = (t, a, b) => suave((t - a) / Math.max(0.001, b - a));
const mez = (a, b, k) => a + (b - a) * k;

const gancho = {
  id,
  duracion,
  actualizar(ctx, t) {
    const kAlinea = tramo(t, 0.1, tCodigo + 1.05);
    const kViaje = tramo(t, tCierra - 0.35, tOtro + 0.45);
    const kBloqueo = tramo(t, tCierra - 0.15, tCierra + 0.15);
    const kAbre = tramo(t, tOtro + 0.5, tOtro + 1.15);

    llave.actualizar(kAlinea, 0.52);

    // La llave se alinea centrada-derecha arriba de ambos teléfonos (cero solape con candado rojo)
    if (t < tCierra - 0.35) {
      llave.grupo.position.set(0.14, 2.16 + Math.sin(t * 2.2) * 0.03, 0.38);
      llave.grupo.rotation.set(0.08, Math.sin(t * 1.1) * 0.06, 0);
      llave.grupo.scale.setScalar(0.84);
    } else if (t < tOtro + 0.45) {
      const pt = puente.curva.getPoint(kViaje);
      llave.grupo.position.set(pt.x, pt.y + 0.28, mez(0.38, 0.05, kViaje));
      llave.grupo.rotation.set(0.05, mez(0, -0.18, kViaje), -0.12 * Math.sin(kViaje * Math.PI));
      llave.grupo.scale.setScalar(mez(0.84, 0.70, kViaje));
    } else {
      const inserta = tramo(t, tOtro + 0.45, tOtro + 0.9);
      llave.grupo.position.set(mez(0.42, 0.06, inserta), mez(2.06, 2.02, inserta), mez(0.05, -0.12, inserta));
      llave.grupo.rotation.set(0, -0.22, inserta * 0.22);
      llave.grupo.scale.setScalar(0.66);
    }

    puente.actualizar(t, tramo(t, tCodigo + 0.6, tCierra) * (1 - 0.35 * kAbre));

    // Candado rojo cae sobre el borde superior de tu teléfono (pantalla legible debajo)
    candadoPropio.grupo.position.set(-0.74, mez(2.62, 1.98, kBloqueo), 0.30);
    candadoPropio.setApertura(1 - kBloqueo);
    const bloqueado = t >= tCierra;
    telPropio.mostrar(bloqueado ? 'bloqueado' : 'sms_codigo', bloqueado ? 0.98 : 1.05);
    telPropio.alumbrar(bloqueado ? 1.1 : 1.2);
    const sacudida = bloqueado ? Math.sin((t - tCierra) * 48) * 0.02 * Math.max(0, 1 - (t - tCierra) / 0.45) : 0;
    telPropio.grupo.position.x = -0.74 + sacudida;

    // Candado del extraño se abre arriba del marco mientras enciende TU NOMBRE abajo
    const abierto = t >= tOtro + 0.55;
    candadoExtrano.setApertura(kAbre);
    candadoExtrano.setColor(abierto ? '#16a34a' : '#2a3647', abierto ? '#4ade80' : '#38bdf8');
    candadoExtrano.grupo.position.set(0.74, 1.98 + kAbre * 0.08, -0.16);
    telExtrano.mostrar(abierto ? 'extrano_nombre' : 'apagada', abierto ? 1.14 : 0.1);
    telExtrano.alumbrar(abierto ? 1.3 : 0.0);

    // Anillo de pulso
    if (t >= tCierra && t < tCierra + 0.75) {
      const u = (t - tCierra) / 0.75;
      anilloPulso.position.set(-0.74, 1.98, 0.34);
      anilloPulso.rotation.y = 0.22;
      anilloPulso.material.color.set(0xff4d4f);
      anilloPulso.material.opacity = (1 - u) * 0.85;
      anilloPulso.scale.setScalar(0.55 + u * 1.45);
    } else if (t >= tOtro + 0.55 && t < tOtro + 1.35) {
      const u = (t - (tOtro + 0.55)) / 0.8;
      anilloPulso.position.set(0.74, 2.02, -0.12);
      anilloPulso.rotation.y = -0.22;
      anilloPulso.material.color.set(0x4ade80);
      anilloPulso.material.opacity = (1 - u) * 0.85;
      anilloPulso.scale.setScalar(0.55 + u * 1.45);
    } else {
      anilloPulso.material.opacity = 0;
    }

    // Cámara suficientemente abierta para ver ambos teléfonos completos en 9:16
    let cx;
    let cy;
    let cz;
    let tx;
    let ty;
    let tz;
    if (t < tCierra - 0.2) {
      const k = tramo(t, 0, tCierra - 0.2);
      cx = mez(-0.18, 0.05, k);
      cy = mez(2.02, 2.08, k);
      cz = mez(5.95, 6.25, k);
      tx = 0;
      ty = 1.28;
      tz = 0.04;
    } else if (t < tOtro + 0.5) {
      const k = tramo(t, tCierra - 0.2, tOtro + 0.5);
      cx = mez(0.05, -0.12, k);
      cy = mez(2.08, 1.98, k);
      cz = mez(6.25, 6.08, k);
      tx = 0;
      ty = 1.24;
      tz = 0;
    } else {
      const k = tramo(t, tOtro + 0.5, duracion);
      cx = mez(-0.12, 0.18, k);
      cy = mez(1.98, 1.88, k);
      cz = mez(6.08, 6.02, k);
      tx = mez(0, 0.06, k);
      ty = 1.26;
      tz = -0.04;
    }
    const pulsoFinal = t >= tNombre ? Math.sin((t - tNombre) * 8) * 0.012 : 0;
    ctx.camara.position.set(cx, cy + pulsoFinal, cz);
    ctx.camara.lookAt(tx, ty, tz);
  },
};

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
