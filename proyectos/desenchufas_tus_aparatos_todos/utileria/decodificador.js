// Decodificador: 0,30 × 0,05 × 0,21 (con patas). Origen: centro en su apoyo; mira a +Z.
// .encender(k) hora, aro y piloto 0..1 (por fuera; su gasto no cambia) · .hora('9:41') · .pulsar(k) hunde el botón · .boton (grupo; ahí va el dedo) · .entrada = ancla del cable, detrás.
import * as THREE from 'three';
import { MAT, cajaR, cil, pieza, grupo, ancla, propio } from './materiales.js';
import { placaHueca, crearPiloto, girada } from './formas2a.js';
import { sombraContacto } from './sombra.js';

const F = "'Bricolage Grotesque','Montserrat',sans-serif";
export function crearDecodificador() {
  const g = grupo(); const w = 0.30; const d = 0.21; const cuerpo = propio(MAT.oscuro); cuerpo.color.set('#343842'); const frente = new THREE.MeshPhysicalMaterial({ color: '#0C0E13', roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.08 });
  g.add(cajaR(w, 0.038, d - 0.004, cuerpo, 0, 0.024, -0.002, 0.005), cajaR(w - 0.012, 0.001, d - 0.012, MAT.hueco, 0, 0.0432, -0.002, 0.0004));
  // Tapa con ranuras de verdad: dos bloques de rejilla.
  const r = []; for (const s of [-1, 1]) for (let i = 0; i < 13; i += 1) r.push([s * 0.070, -0.066 + i * 0.0105, 0.105, 0.0046, 0.0022]); const tapa = placaHueca(w, d - 0.002, 0.006, 0.008, r, cuerpo, { b: 0.001, curvas: 5 }); tapa.rotation.x = -Math.PI / 2; tapa.position.set(0, 0.044, -0.001); g.add(tapa);
  g.add(cajaR(w - 0.004, 0.040, 0.006, frente, 0, 0.0255, d / 2 - 0.0035, 0.0025)); const zf = d / 2 - 0.0005;
  // Hora
  const lz = document.createElement('canvas'); lz.width = 512; lz.height = 160; const c = lz.getContext('2d'); const mapa = new THREE.CanvasTexture(lz); mapa.colorSpace = THREE.SRGBColorSpace; mapa.anisotropy = 8; const mh = new THREE.MeshBasicMaterial({ map: mapa, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); const hora = pieza(new THREE.PlaneGeometry(0.084, 0.02625), mh, 0.012, 0.0255, zf + 0.0006); hora.castShadow = false; hora.receiveShadow = false; g.add(hora);
  let ult = null; g.hora = (s) => { if (s !== ult) { ult = s; c.clearRect(0, 0, 512, 160); c.fillStyle = '#F4F8FF'; c.shadowColor = '#A9C8FF'; c.shadowBlur = 16; c.font = `700 148px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 256, 88); mapa.needsUpdate = true; } return g; };
  // Botón redondo con aro que alumbra
  const bx = 0.115; const aro = pieza(new THREE.TorusGeometry(0.0118, 0.0010, 12, 48), new THREE.MeshBasicMaterial({ toneMapped: false }), bx, 0.0255, zf + 0.0004); aro.castShadow = false; const boton = grupo(); boton.position.set(bx, 0.0255, zf); const tapaB = cil(0.0096, 0.0102, 0.005, MAT.metal, 0, 0, 0.0018, 40); tapaB.rotation.x = Math.PI / 2; const marca = pieza(new THREE.TorusGeometry(0.0038, 0.0006, 8, 32, Math.PI * 1.6), MAT.hueco, 0, 0, 0.0044); marca.rotation.z = Math.PI * 0.7; boton.add(tapaB, marca, cajaR(0.0011, 0.0045, 0.0008, MAT.hueco, 0, 0.0036, 0.0045, 0.0003)); g.add(aro, boton); g.boton = boton;
  g.pulsar = (k = 0) => { boton.position.z = zf - 0.0028 * k; return g; };
  const piloto = crearPiloto(0.0019); piloto.position.set(-0.128, 0.0255, zf + 0.0002); const ranura = cajaR(0.052, 0.0042, 0.0008, MAT.hueco, -0.083, 0.0255, zf + 0.0001, 0.0003); ranura.castShadow = false; g.add(piloto, ranura);
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(cil(0.009, 0.008, 0.006, MAT.hueco, x * 0.125, 0.003, z * 0.08, 24)); g.add(sombraContacto(0.175, 0.125, { fuerza: 0.6, y: 0.0008 }));
  g.add(cajaR(0.020, 0.014, 0.008, MAT.hueco, -0.095, 0.023, -d / 2 - 0.001, 0.003)); for (let i = 0; i < 3; i += 1) { const j = cil(0.0045, 0.0045, 0.008, i ? MAT.metal : MAT.laton, 0.02 + i * 0.028, 0.023, -d / 2 - 0.001, 20); j.rotation.x = Math.PI / 2; g.add(j); }
  g.entrada = girada(ancla(g, -0.095, 0.023, -d / 2 - 0.004), 0, Math.PI);
  g.encender = (k = 1) => { hora.visible = k > 0.01; mh.opacity = k; aro.material.color.set('#2A2E38').lerp(new THREE.Color('#EAF2FF'), k); piloto.poner(k); return g; }; return g.hora('9:41').encender(1).pulsar(0);
}
