// 07 · «Pero de la jarra cae una gota … y la llama pega un salto.» Mismo encuadre que el final del 1; silencio; la llama se triplica un instante, chisporrotea y ella se echa atrás.
import * as THREE from 'three';
import { beat, toma, ABRAZO, pasos, conJarra, enJarra, suave, golpe, amortigua, mez, lim } from '../utileria/escena.js';
import { crearChispas } from '../utileria/prop_b07.js';
import { FRENTE, vertiendo } from './beat_01.js';

const O = Math.PI / 2, QUEMA = { quema: 0.9, hervor: 0.8 }, SUELTA = 1.36, TOCA = 2.05, SALTA = 2.87, CAIDA = 0.236; // TOCA y SALTA: los sonidos del guion · CAIDA: segundos reales de la caída, estirados
/** Onda y vaporcito donde la gota toca el aceite. */
function crearToque() {
  const grupo = new THREE.Group(), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv*2.-1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'varying vec2 vU; uniform float uK; void main(){ float r = length(vU), a = 0.; for (int i=0;i<3;i++){ float q = .12 + uK - float(i)*.20; if (q > 0.) a += exp(-pow((r - q)/.045, 2.)) * (1. - q) * (1. - .25*float(i)); } gl_FragColor = vec4(vec3(1.,.86,.60), clamp(a,0.,1.) * smoothstep(1.,.9,r)); }' });
  const onda = new THREE.Mesh(new THREE.CircleGeometry(0.040, 64).rotateX(-O), m); onda.renderOrder = 7; onda.userData.sinContorno = true; grupo.add(onda);
  return { grupo, poner(en, k) { grupo.visible = k > 0 && k < 1; grupo.position.set(en[0], en[1] + 0.0012, en[2]); m.uniforms.uK.value = k; } };
}

export default beat('beat_07', (C) => {
  const { A, carmen, W } = C, cara = (n) => A.cara(n), toque = crearToque(), chispas = crearChispas(); A.pieza(toque.grupo); A.pieza(chispas.grupo); const bajo = (t) => 1 - 0.45 * suave(0.3, 1.3, t) - 0.10 * golpe(t, TOCA, 0.12, 0.35, 0.2);
  return { caras: () => [carmen], planos: [
    [0, { tipo: 'PM' }, (t, u) => { // A: llega a un brazo; en el pico se forma la gota
      C.situar(); const q = pasos(carmen, u, [[-0.2, [-3.86, -4.34], -O], [0.3, [-4.04, -4.33], -O], [2, [-4.04, -4.33], -O]]), k = suave(0.18, 0.95, u);
      C.preparar({ t, fuego: { intensidad: bajo(t), humo: 0.35 }, sarten: QUEMA, estufa: 1, personas: ['carmen'], brillo: 1.2 });
      conJarra(u, q, { ...vertiendo(k), ola: 0.5 * Math.cos(u * 14) * Math.exp(-u * 2.4), cae: u > 0.6 ? Math.min(-0.02, (u - 1.15) * 0.7) : null }, { cara: cara('susto'), ve: C.aceite(), inclina: 0.12 }, [{ t: 0.30, d: 0.35, cara: cara('preocupado') }, { t: 0.85, d: 0.25, cara: cara('duda'), ve: enJarra(q, vertiendo(1), 0.16, 0.16) }]);
      const c = toma(u, [[0, FRENTE.de, FRENTE.a, FRENTE.fov - 1], [1.15, FRENTE.de, mez(FRENTE.a, [-4.44, 1.24, -4.34], 0.8), FRENTE.fov - 11]]); C.corte(); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
    [1.12, { tipo: 'PD' }, (t, u) => { // B: la gota sola, despacio, hasta el aceite
      C.situar(); const q = { en: C.piso([-4.04, -4.33]), giro: -O }, k = lim((t - SUELTA) / (TOCA - SUELTA)), toco = t >= TOCA, tras = suave(TOCA + 0.05, TOCA + 0.45, t);
      const cae = toco ? null : t < SUELTA ? (t - SUELTA) * 0.9 - 0.001 : CAIDA * k ** 0.8, j = vertiendo(1); j.inclina -= 0.26 * tras;
      C.preparar({ t, fuego: { intensidad: bajo(t) * 0.82, humo: 0.15 }, sarten: QUEMA, estufa: 1, personas: ['carmen'], ver: [toque], brillo: 1.2 });
      conJarra(u + 2, q, { ...j, ola: 0.05 * Math.sin(u * 5), cae }, { cara: cara('duda'), ve: C.aceite(), inclina: 0.12 }); const ac = C.aceite(); toque.poner([ac[0] + 0.090, ac[1], ac[2]], (t - TOCA) / 0.48);
      const y = mez(1.19, 0.995, suave(SUELTA + 0.05, TOCA, t)), c = toma(u, [[0, [-4.15, 1.24, -3.66], [-4.565, y, -4.33], 27], [1.45, [-4.22, 1.34, -3.82], [-4.60, y, -4.33], 27]], { pulso: 0.0015 }); C.camaraEn(c.de, c.a, c.fov);
    }],
    [2.56, { tipo: 'PM' }, (t, u) => { // C: otra vez de frente y cerca; la llama sube al triple entre ella y nosotros, le alumbra la cara y la echa atrás
      C.situar(); const s = t - SALTA, q = pasos(carmen, s, [[0.10, [-4.04, -4.33], -O], [0.38, [-3.86, -4.28], -1.10], [0.72, [-3.66, -4.18], -0.32], [2, [-3.66, -4.18], -0.32]]), atras = suave(0.06, 0.26, s), abraza = suave(0.12, 0.42, s);
      const j = vertiendo(1); j.inclina = mez(0.26, -0.06, suave(0.02, 0.22, s)); j.d = mez(j.d, ABRAZO.d, abraza); j.y = mez(j.y, ABRAZO.y, abraza); j.gira = ABRAZO.gira * abraza; const salta = golpe(s, 0, 0.08, 0.16, 0.42);
      C.preparar({ t, fuego: { intensidad: mez(bajo(t), 1, suave(0, 0.15, s)), salto: salta, humo: 0.2 + 0.25 * suave(0.2, 0.6, s) }, sarten: QUEMA, estufa: 1, personas: ['carmen'], ver: [chispas], brillo: 1.2 + 0.3 * salta, naranja: { en: W(-4.52, 1.30, -4.02), fuerza: 0.9 * salta } }); chispas.poner({ en: C.aceite(), s });
      conJarra(u, q, { ...j, ola: 0.9 * amortigua(s, 0.08, { hz: 2.3, dura: 0.42 }) }, { cara: cara('duda'), ve: C.aceite(), inclina: 0.12 - 0.50 * atras + 0.30 * suave(0.45, 0.95, s), hombros: 0.03 * atras, baja: 0.05 * golpe(s, 0.05, 0.15, 0.1, 0.4) }, [{ t: SALTA - 2.56 + 0.03, d: 0.10, cara: cara('susto') }, { t: SALTA - 2.56 + 0.98, d: 0.25, cara: cara('duda'), ve: enJarra(q, j, 0.12, 0.02) }]);
      const c = toma(u, [[0, [-5.52, 1.38, -3.58], [-4.38, 1.22, -4.37], 49], [0.30, [-5.48, 1.38, -3.60], [-4.38, 1.22, -4.38], 48], [0.50, [-5.58, 1.40, -3.52], [-4.26, 1.26, -4.36], 50], [0.95, [-5.58, 1.40, -3.50], [-4.10, 1.24, -4.24], 48], [1.54, [-5.56, 1.40, -3.46], [-4.00, 1.22, -4.15], 47]], { golpe: 1.4 * golpe(s, 0, 0.04, 0.08, 0.30) }); C.corte(); C.camaraEn(c.de, c.a, c.fov, carmen);
    }],
  ] };
});
