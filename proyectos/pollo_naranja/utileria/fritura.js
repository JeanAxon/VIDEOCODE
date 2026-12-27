// Fritura: termómetro de aguja, espumadera, llama con hornilla y motas de harina que se queman.
import * as THREE from 'three';
import { azar, mezclar, paso } from './ruido3d.js';
import { mate, metal, sombras } from './cocina.js';
import { lienzo } from './estudio.js';
import { geoMiga } from './capa.js';

const giro = (f) => ((-135 + (270 * (f - 50)) / 350) * Math.PI) / 180;
/** Termómetro: la punta de la sonda está en el origen y sube `largo` por +Y hasta la esfera. `poner(°F)`. `esfera` se puede girar aparte; `punta0` acorta la aguja para no tapar el número. */
export function crearTermometro(largo = 3, R = 1, punta0 = 0.8) {
  const g = new THREE.Group(), acero = metal('#dfe3e8', 0.22), esfera = new THREE.Group(); esfera.position.y = largo;
  const sonda = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, largo, 16), acero); sonda.position.y = largo / 2 + 0.12; const punta = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 16), acero); punta.rotation.x = Math.PI; punta.position.y = 0.06; g.add(sombras(sonda), punta, esfera);
  const cara = lienzo(1024, 1024, (x) => {
    x.fillStyle = '#fbf6ea'; x.beginPath(); x.arc(512, 512, 512, 0, 7); x.fill(); x.lineCap = 'round'; const P = (f, r) => [512 + Math.sin(giro(f)) * r, 512 - Math.cos(giro(f)) * r], CLAVE = { 165: '#2f9e44', 325: '#d9480f', 375: '#d9480f' };
    for (let f = 50; f <= 400; f += 12.5) { const l = f % 25 === 0; x.strokeStyle = '#2a1608'; x.lineWidth = l ? 12 : 6; x.beginPath(); x.moveTo(...P(f, 470)); x.lineTo(...P(f, l ? 418 : 440)); x.stroke(); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; for (const f of [50, 100, 165, 250, 325, 375]) { const c = CLAVE[f]; if (c) { x.strokeStyle = c; x.lineWidth = 26; x.beginPath(); x.moveTo(...P(f, 474)); x.lineTo(...P(f, 404)); x.stroke(); } x.fillStyle = c || '#5b4636'; x.font = `800 ${c ? 92 : 66}px 'Bricolage Grotesque', sans-serif`; x.fillText(String(f), ...P(f, c ? 318 : 340)); }
    x.fillStyle = '#5b4636'; x.font = "800 90px 'Bricolage Grotesque', sans-serif"; x.fillText('°F', 512, 760);
  });
  const caja = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.08, R * 1.08, 0.24, 80).rotateX(Math.PI / 2), acero), disco = new THREE.Mesh(new THREE.CircleGeometry(R, 80), new THREE.MeshStandardMaterial({ map: cara, roughness: 0.5, envMapIntensity: 0.5, emissive: '#ffffff', emissiveMap: cara, emissiveIntensity: 0.22 })), aro = new THREE.Mesh(new THREE.TorusGeometry(R * 1.04, 0.065, 14, 90), acero); disco.position.z = 0.125; aro.position.z = 0.14;
  const aguja = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-0.055 * R, -0.2 * R); s.lineTo(0.055 * R, -0.2 * R); s.lineTo(0.016 * R, punta0 * R); s.lineTo(-0.016 * R, punta0 * R); s.closePath(); aguja.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }), mate('#c92a1a', 0.4))); const eje = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * R, 0.09 * R, 0.07, 30).rotateX(Math.PI / 2), mate('#2a1608', 0.4)); eje.position.z = 0.03; aguja.add(eje); aguja.position.z = 0.15; esfera.add(caja, disco, aro, aguja); caja.castShadow = true;
  return { g, esfera, poner(f) { aguja.rotation.z = -giro(f); } };
}
/** Espumadera: disco con agujeros en el origen, mango hacia +X y arriba. */
export function crearEspumadera(R = 1.35) {
  const g = new THREE.Group(), a = metal('#d9dde2', 0.26), s = new THREE.Shape(); a.side = THREE.DoubleSide; s.absarc(0, 0, R, 0, Math.PI * 2); for (let k = 1; k <= 4; k += 1) for (let i = 0; i < k * 6; i += 1) { const h = new THREE.Path(), an = (i / (k * 6)) * 6.283; h.absarc(Math.cos(an) * k * R * 0.21, Math.sin(an) * k * R * 0.21, R * 0.052, 0, Math.PI * 2, true); s.holes.push(h); }
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false, curveSegments: 48 }).rotateX(-Math.PI / 2), aro = new THREE.Mesh(new THREE.TorusGeometry(R, 0.06, 12, 90).rotateX(Math.PI / 2), a); aro.position.y = 0.06;
  const mango = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[R - 0.05, 0.05, 0], [R + 0.35, 0.5, 0], [R + 1.1, 1.9, 0], [R + 4.5, 7.5, 0]].map((p) => new THREE.Vector3(...p))), 60, 0.075, 12).scale(1, 1, 2), a); g.add(new THREE.Mesh(geo, a), aro, mango); return sombras(g);
}
/** Hornilla con corona de fuego; la olla se apoya en y = 0. `poner(t, k)`: k 0..1 enciende. */
export function crearHornilla(R = 1.9, n = 34) {
  const g = new THREE.Group(), negro = mate('#17130f', 0.5); for (let i = 0; i < 6; i += 1) { const b = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.16, 0.2), negro); b.position.set(Math.cos(i * 1.047) * 1.95, -0.08, Math.sin(i * 1.047) * 1.95); b.rotation.y = -i * 1.047; g.add(b); const pie = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.9, 0.2), negro); pie.position.set(Math.cos(i * 1.047) * 3.8, -0.5, Math.sin(i * 1.047) * 3.8); g.add(pie); }
  const quem = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.86, R * 0.95, 0.34, 80), metal('#5c5f63', 0.4)); quem.position.y = -0.78; g.add(quem); sombras(g);
  const pts = []; for (let i = 0; i <= 24; i += 1) { const u = i / 24; pts.push(new THREE.Vector2(Math.sin(Math.min(1, u * 1.02) ** 0.62 * Math.PI) * 0.15 * (1 - u * 0.25) + 0.0005, u)); } const geo = new THREE.LatheGeometry(pts, 18), u = { uT: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: 'varying float vY; varying float vN; uniform float uT; void main(){ vY = position.y; vec4 p = instanceMatrix*vec4(position,1.); float f = p.x*7.+p.z*5.; p.x += sin(uT*15.+f+vY*4.)*.05*vY*vY; p.z += cos(uT*13.+f+vY*3.)*.05*vY*vY; vec4 mv = modelViewMatrix*p; vec3 nn = normalize(normalMatrix*mat3(instanceMatrix)*normal); vN = abs(dot(nn, normalize(-mv.xyz))); gl_Position = projectionMatrix*mv; }', fragmentShader: 'varying float vY; varying float vN; void main(){ vec3 c = mix(vec3(.05,.22,1.), vec3(.18,.5,1.), smoothstep(0.,.45,vY)); c = mix(c, vec3(1.,.5,.12), smoothstep(.5,.95,vY)); float a = (.25+.75*pow(vN,1.5))*(1.-smoothstep(.72,1.,vY))*smoothstep(0.,.06,vY); gl_FragColor = vec4(c*a*1.25, a); }' });
  const m = new THREE.InstancedMesh(geo, mat, n), o = new THREE.Object3D(); m.frustumCulled = false; m.renderOrder = 6; g.add(m); const luz = new THREE.PointLight('#5a8cff', 0, 7, 1.6); luz.position.set(0, -0.35, R + 0.7); g.add(luz);
  return { g, poner(t, k) { u.uT.value = t; luz.intensity = 14 * k; for (let i = 0; i < n; i += 1) { const a = (i / n) * 6.2832, e = paso(0, 0.35, k * 1.35 - Math.abs(((i / n + 0.75) % 1) - 0.5) * 0.7) * (0.85 + 0.15 * Math.sin(t * 19 + i * 2.4)); o.position.set(Math.cos(a) * R * 0.95, -0.72, Math.sin(a) * R * 0.95); o.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); o.scale.set(1.15, Math.max(0.0001, e * 0.82), 1.15); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; } };
}
/** Motas de harina: caen desde `alto`, flotan en el aceite y se queman. `poner(t, sale, quema)`. */
export function crearMotas(n = 190, alto = 6, nivel = 1.75) {
  const m = new THREE.InstancedMesh(geoMiga(1), mate('#ffffff', 0.9), n), o = new THREE.Object3D(), c = new THREE.Color(), A = new THREE.Color('#f4e6c8'), B = new THREE.Color('#9a4f12'), C = new THREE.Color('#0d0603'); m.frustumCulled = false; m.castShadow = true; m.setColorAt(0, A);
  return { m, poner(t, sale, quema) { for (let i = 0; i < n; i += 1) { const t0 = sale + azar(i) * 0.75, u = Math.max(0, t - t0), y = alto - 0.5 * 11 * u * u, cayo = y <= nivel, tc = t0 + Math.sqrt((2 * (alto - nivel)) / 11), a = azar(i + 3) * 6.283, r = Math.sqrt(azar(i + 7)) * 1.05, ab = cayo ? 1 + 0.25 * paso(0, 1.2, t - tc) : mezclar(0.55, 1, paso(0, 0.8, u)), q = paso(quema + azar(i + 11) * 0.3 - 0.1, quema + 0.35 + azar(i + 11) * 0.3, t), e = 0.013 + azar(i + 20) ** 4 * 0.05; o.rotation.y = azar(i + 31) * 6; o.position.set(Math.cos(a) * r * ab + (cayo ? Math.sin(t * 9 + i) * 0.015 : 0), cayo ? nivel + 0.015 : y, Math.sin(a) * r * ab); o.scale.set(e * 1.25, e * (cayo ? 0.6 : 1), e); if (u <= 0) o.scale.setScalar(0.0001); o.updateMatrix(); m.setMatrixAt(i, o.matrix); c.copy(A).lerp(B, Math.min(1, q * 2)).lerp(C, Math.max(0, q * 2 - 1)); m.setColorAt(i, c); } m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
}
/** Sitios de los cinco trozos en la olla [x, z, semilla]; el protagonista es el primero. */
export const SITIOS = [[0, 1.3, 3], [-1.62, 0.45, 4], [1.62, 0.4, 5], [-0.95, -1.35, 6], [0.98, -1.4, 4]];
