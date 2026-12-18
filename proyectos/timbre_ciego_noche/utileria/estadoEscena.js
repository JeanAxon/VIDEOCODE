import * as THREE from 'three';
import { crearMaterialToon, PALETA } from '@motor/materiales.js';
import { crearFlecha3D } from '@libreria/diagramas.js';

export const PALETA_TIMBRE = {
  fondoDia: 0xf2f7ea,
  fondoNoche: 0x243247,
  pared: 0xf0ebe0,
  marco: 0xb9b2a2,
  puerta: 0xc98b52,
  puertaOscura: 0x78482f,
  timbre: 0xf3f4f6,
  timbreBorde: 0x9aa3ad,
  lente: 0x202733,
  irRojo: 0xff3b30,
  irLuz: 0xcfd8ff,
  filtroAmbar: 0xffbf66,
  pantalla: 0x111827,
  acento: 0x1e73be,
  alerta: 0xe5392e,
  ok: 0x3caa55,
  texto: 0x161616,
};

const ANCHO = 720;
const ALTO = 1280;
const Y_MIN_SEGURA = 350;
const Y_MAX_SEGURA = 905;
const X_MIN_SEGURA = 110;
const X_MAX_SEGURA = 560;

function caja(ancho, alto, profundo, colorHex, nombre) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, profundo), crearMaterialToon(colorHex));
  m.name = nombre;
  return m;
}
function cilindro(rt, rb, h, seg, colorHex, nombre) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), crearMaterialToon(colorHex));
  m.name = nombre;
  return m;
}
function esfera(r, colorHex, nombre) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), crearMaterialToon(colorHex));
  m.name = nombre;
  return m;
}

export function crearTimbre() {
  const grupo = new THREE.Group();
  grupo.name = 'timbre';
  const cuerpo = caja(1.15, 2.0, 0.45, PALETA_TIMBRE.timbre, 'cuerpo');
  const borde = caja(1.22, 2.08, 0.2, PALETA_TIMBRE.timbreBorde, 'borde');
  borde.position.z = -0.12;
  const lente = cilindro(0.23, 0.23, 0.12, 24, PALETA_TIMBRE.lente, 'lente');
  lente.rotation.x = Math.PI / 2;
  lente.position.set(0, 0.45, 0.28);
  const aro = cilindro(0.28, 0.28, 0.05, 24, 0x6b7280, 'aro');
  aro.rotation.x = Math.PI / 2;
  aro.position.set(0, 0.45, 0.24);
  const boton = cilindro(0.2, 0.2, 0.08, 20, 0xd1d5db, 'boton');
  boton.rotation.x = Math.PI / 2;
  boton.position.set(0, -0.55, 0.26);
  const ledIzq = esfera(0.055, PALETA_TIMBRE.irRojo, 'led_izq');
  const ledDer = esfera(0.055, PALETA_TIMBRE.irRojo, 'led_der');
  ledIzq.position.set(-0.32, 0.72, 0.25);
  ledDer.position.set(0.32, 0.72, 0.25);
  const luzIzq = new THREE.PointLight(PALETA_TIMBRE.irLuz, 0, 4, 2);
  const luzDer = new THREE.PointLight(PALETA_TIMBRE.irLuz, 0, 4, 2);
  luzIzq.position.copy(ledIzq.position);
  luzDer.position.copy(ledDer.position);
  grupo.add(borde, cuerpo, aro, lente, boton, ledIzq, ledDer, luzIzq, luzDer);
  grupo.userData = { ledIzq, ledDer, luzIzq, luzDer, lente };
  return grupo;
}

export function crearEscenaPuerta() {
  const grupo = new THREE.Group();
  grupo.name = 'escena_puerta';
  const pared = caja(8.5, 9.5, 0.6, PALETA_TIMBRE.pared, 'pared');
  pared.position.set(0, 0.2, -0.8);
  const marco = caja(3.4, 6.2, 0.3, PALETA_TIMBRE.marco, 'marco');
  marco.position.set(-0.5, -0.3, -0.45);
  const puerta = caja(2.8, 5.6, 0.25, PALETA_TIMBRE.puerta, 'puerta');
  puerta.position.set(-0.5, -0.3, -0.2);
  const perilla = esfera(0.12, 0xd4af37, 'perilla');
  perilla.position.set(0.55, -0.5, -0.02);
  const escalon = caja(4.2, 0.35, 1.8, 0xcfc8ba, 'escalon');
  escalon.position.set(-0.4, -3.35, 0.4);
  grupo.add(pared, marco, puerta, perilla, escalon);
  grupo.userData = { puerta, pared };
  return grupo;
}

export function crearTelefono() {
  const grupo = new THREE.Group();
  grupo.name = 'telefono';
  const cuerpo = caja(1.7, 3.2, 0.2, 0x111827, 'tel_cuerpo');
  const pantalla = caja(1.45, 2.8, 0.06, 0x1f2937, 'tel_pantalla');
  pantalla.position.z = 0.12;
  grupo.add(cuerpo, pantalla);
  grupo.userData = { pantalla };
  return grupo;
}

export function inicializarEscenaTimbre(ctx) {
  if (ctx.objetos.inicializado) return ctx.objetos;
  const puerta = crearEscenaPuerta();
  ctx.escena.add(puerta);
  const timbre = crearTimbre();
  timbre.position.set(1.35, 0.4, 0.05);
  ctx.escena.add(timbre);
  const telefono = crearTelefono();
  telefono.position.set(2.1, -2.3, 1.2);
  telefono.rotation.set(-0.15, -0.35, 0.1);
  telefono.visible = false;
  ctx.escena.add(telefono);

  const flecha = crearFlecha3D({ colorHex: PALETA_TIMBRE.alerta, grosor: 0.05, longitudPunta: 0.2, nombre: 'flecha_timbre' });
  flecha.grupo.visible = false;
  ctx.escena.add(flecha.grupo);

  const filtro = caja(0.55, 0.55, 0.03, PALETA_TIMBRE.filtroAmbar, 'filtro_ir');
  filtro.position.set(0, 0.45, 0.34);
  filtro.visible = false;
  timbre.add(filtro);

  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.42, 32),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide })
  );
  halo.position.set(0, 0.45, 0.36);
  halo.visible = false;
  timbre.add(halo);

  Object.assign(ctx.objetos, {
    inicializado: true,
    puerta, timbre, telefono, flecha, filtro, halo,
  });
  return ctx.objetos;
}

export function reiniciarFrame(ctx) {
  const o = inicializarEscenaTimbre(ctx);
  o.puerta.visible = true;
  o.timbre.visible = true;
  o.timbre.position.set(1.35, 0.4, 0.05);
  o.timbre.rotation.set(0, 0, 0);
  o.telefono.visible = false;
  o.telefono.position.set(2.1, -2.3, 1.2);
  o.telefono.rotation.set(-0.15, -0.35, 0.1);
  o.flecha.grupo.visible = false;
  o.filtro.visible = false;
  o.filtro.position.set(0, 0.45, 0.34);
  o.halo.visible = false;
  o.halo.material.opacity = 0;
  const { ledIzq, ledDer, luzIzq, luzDer } = o.timbre.userData;
  [ledIzq, ledDer].forEach((l) => { l.material.emissive = new THREE.Color(0x000000); l.material.emissiveIntensity = 0; });
  luzIzq.intensity = 0; luzDer.intensity = 0;
  const rig = ctx.camaraRig || ctx.rigCamara;
  if (rig?.position) { rig.position.set(0,0,0); rig.rotation.set(0,0,0); }
  if (ctx.camara?.position) { ctx.camara.position.set(0,0,10); ctx.camara.lookAt(0,0,0); ctx.camara.zoom=1; ctx.camara.updateProjectionMatrix(); }
  ctx.hud.limpiarEtiquetas3D?.();
  return o;
}

export function setFondo(ctx, noche = false) {
  ctx.configurarEntorno({
    preset: 'estudio_claro',
    fondoHex: noche ? PALETA_TIMBRE.fondoNoche : PALETA_TIMBRE.fondoDia,
    luzSolIntensidad: noche ? 0.55 : 1.75,
    luzSolColor: noche ? 0xb0c4de : 0xffffff,
    luzHemiIntensidad: noche ? 0.55 : 1.35,
    mostrarCesped: false,
  });
}

export function setIR(ctx, on, intensidad = 1) {
  const { ledIzq, ledDer, luzIzq, luzDer } = ctx.objetos.timbre.userData;
  const c = new THREE.Color(PALETA_TIMBRE.irRojo);
  [ledIzq, ledDer].forEach((l) => {
    l.material.emissive = on ? c : new THREE.Color(0x000000);
    l.material.emissiveIntensity = on ? 1.6 * intensidad : 0;
  });
  luzIzq.intensity = on ? 1.2 * intensidad : 0;
  luzDer.intensity = on ? 1.2 * intensidad : 0;
}

export function etiquetaSegura(ctx, pos3D, texto, opacidad = 1, dx = -70, dy = 100) {
  if (opacidad <= 0.01) return;
  ctx.camara.updateMatrixWorld();
  const p = pos3D.clone().project(ctx.camara);
  const xA = (p.x * 0.5 + 0.5) * ANCHO;
  const yA = (-p.y * 0.5 + 0.5) * ALTO;
  const x = Math.max(X_MIN_SEGURA, Math.min(X_MAX_SEGURA, xA + dx));
  const y = Math.max(Y_MIN_SEGURA, Math.min(Y_MAX_SEGURA, yA - dy));
  ctx.hud.etiqueta3D(new THREE.Vector3((x / ANCHO) * 2 - 1, -(y / ALTO) * 2 + 1, 0.5).unproject(ctx.camara), texto, ctx.camara, { opacidad });
}

export function camaraFija(ctx, pos = [0, 0, 10], zoom = 1) {
  const rig = ctx.camaraRig || ctx.rigCamara;
  if (rig?.position) { rig.position.set(0,0,0); rig.rotation.set(0,0,0); }
  if (ctx.camara?.position) {
    ctx.camara.position.set(pos[0], pos[1], pos[2]);
    ctx.camara.lookAt(0, 0, 0);
    ctx.camara.zoom = zoom;
    ctx.camara.updateProjectionMatrix();
  }
}
