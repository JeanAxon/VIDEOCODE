// 11 · «Si en tu casa crece el fuego o no puedes taparlo, salgan todos. Cierren la puerta y llamen a emergencias desde afuera.» Otra casa y otra familia, de noche.
import * as THREE from 'three';
import { beat, toma, pasos, actua, suave, golpe, mez, lim, dice, casaTuya } from '../utileria/escena.js';
import { manoTapa, manoEn } from '../utileria/agarres.js';
import { crearRayaFuego, telefonoPropio } from '../utileria/prop_b11.js';
import { crearCelular } from '../utileria/_reuso/lavar_el_pollo/utileria/celular.js';

const id = 'beat_11', CRECE = dice(id, 'crece'), CIERRA = 4.62, SALEN = 2.86, FUERA = 4.08, PI = Math.PI;

export default beat(id, (C) => {
  const { A } = C, cara = (n) => A.cara(n), T = casaTuya(), { madre, abuelo, hija } = T.gente, W = T.W, piso = (p) => { const q = W(p[0], 0, p[1]); return [q[0], q[2]]; }, tel = telefonoPropio(A, crearCelular), cam = C.camara, raya = crearRayaFuego(); T.casa.grupo.add(raya.grupo); const plana = T.casa.grupo.children.find((o) => o.geometry?.parameters?.width === 0.93); if (plana) plana.material.visible = false; // la raya lisa parecía cinta: la sustituye una lengua de luz
  const ojo = (c, mira, o = null) => { if (o) raya.poner(0, 0); cam.position.set(...W(c.de)); cam.up.set(0, 1, 0); cam.fov = c.fov; cam.lookAt(...W(c.a)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); if (o) T.casa.ver(cam, Array.isArray(mira) ? W(mira) : mira, o); };
  const via = (de, a, por = []) => ({ de: piso(de), a: piso(a), por: por.map(piso) });
  /** Tirador de la puerta de entrada, por fuera, con la hoja abierta k. */
  const tirador = (k) => { const f = -1.53 * k, x = -0.79, z = 0.066; return W(-0.537 + x * Math.cos(f) + z * Math.sin(f), 1.0, 6 - x * Math.sin(f) + z * Math.cos(f)); };
  /** Luz del incendio que se ve por la puerta: la del fuego, traída a la sala. */
  const adentro = (k, t) => { const l = T.fuego.luz; l.position.copy(T.fuego.grupo.worldToLocal(new THREE.Vector3(...W(-1.5, 1.5, 4.0)))); l.intensity = k * (0.9 + 0.1 * Math.sin(t * 23)); };
  return { caras: () => [madre, abuelo, hija], rotulo: [[0, 4.08, 'SI TE<br>PASA A TI']], planos: [
    [0, { tipo: 'PM' }, (t, u) => { // A: la madre avanza con la tapa; «crece»: el fuego se sale del sartén, no alcanza a taparlo, retrocede y se vuelve hacia los suyos
      T.preparar({ t, centro: 'cocina', fuego: 0.34 + 0.66 * suave(CRECE - 0.05, CRECE + 0.55, t), maqueta: false }); const G = 1.42, O = W(0, 0, 0), q = pasosEn(madre, u, [[-0.1, [-3.36, -3.52], -1.75], [0.32, [-3.54, -3.65], -1.75], [CRECE - 0.05, [-3.72, -3.78], -1.75], [CRECE + 0.12, [-3.72, -3.78], -1.75], [G + 0.42, [-3.46, -3.62], -1.55], [G + 0.92, [-3.34, -3.48], -0.45], [9, [-3.34, -3.48], -0.45]], O);
      const s = suave(G + 0.55, G + 0.95, u), alza = suave(CRECE - 0.15, CRECE + 0.25, u), sn = Math.sin(q.giro), cs = Math.cos(q.giro), d = mez(mez(0.40, 0.46, alza), 0.30, s), lado = mez(0.10, 0.24, s);
      const en = [q.en[0] + sn * d - cs * lado, mez(mez(1.06, 1.22, alza), 0.96, s), q.en[1] + cs * d + sn * lado]; T.tapa.poner({ en, giro: q.giro, ladea: [mez(mez(0.45, 1.0, alza), 0.45, s), 0] });
      const b = { ...q, cara: cara('determinado'), ve: W(-4.67, 1.2, -4.05), inclina: mez(mez(0.08, -0.10, alza), 0, s) }, cam2 = [{ t: CRECE, d: 0.22, cara: cara('susto') }, { t: CRECE + 0.55, d: 0.25, cara: cara('esfuerzo') }, { t: G + 0.62, d: 0.22, cara: cara('preocupado'), ve: W(-1.9, 1.35, -1.3) }]; actua(madre, u, b, cam2); actua(madre, u, { ...b, manoD: manoTapa(madre, T.tapa, { hacia: 0.2 }) }, cam2);
      ojo(toma(u, [[0, [-3.36, 1.62, -0.72], [-3.98, 1.12, -3.8], 54], [CRECE + 0.6, [-3.62, 1.53, -1.16], [-3.98, 1.20, -3.8], 52], [SALEN, [-3.52, 1.50, -1.40], [-3.62, 1.22, -3.7], 50]]), madre, { fijos: ['encimeraLado', 'encimera'] });
    }],
    [2.86, { tipo: 'PG' }, (t, u) => { // B: desde arriba, los tres cruzan la sala hacia la puerta
      T.preparar({ t, centro: 'sala', fuego: 1, puerta: suave(-0.3, 0.45, u) }); T.tapa.poner({ en: W(-2.35, 0.745, -2.45), giro: 0.4 }); const f = cara('preocupado');
      A.camina(hija, u, { ...via([-1.05, 0.9], [-1.0, 5.7]), t0: -0.6, t1: 1.45, ritmo: 'trote' }, f); A.camina(abuelo, u, { ...via([-1.30, -0.3], [-1.0, 4.3]), t0: -0.6, t1: 1.5, ritmo: 'prisa' }, cara('determinado')); A.camina(madre, u, { ...via([-0.95, -1.7], [-1.0, 3.2]), t0: -0.7, t1: 1.5, ritmo: 'trote' }, cara('determinado'));
      ojo(toma(u, [[0, [-0.9, 10.6, 7.0], [-1.55, 0, 1.7], 52], [1.22, [-0.9, 10.2, 8.6], [-1.4, 0, 3.7], 52]]), [-2.2, 1, 3], { maqueta: true });
    }],
    [4.08, { tipo: 'PG' }, (t, u) => { // C: sale la última y tira de la puerta hasta cerrarla
      const k = 0.34 * (1 - suave(0.06, CIERRA - FUERA, u) ** 1.4), cerrada = suave(CIERRA - 0.03, CIERRA + 0.05, t); T.preparar({ t, centro: 'sala', fuego: 1, puerta: k, raya: cerrada, maqueta: false }); raya.poner(cerrada, t); adentro(9 * lim(k / 0.34) ** 0.7, t); T.tapa.grupo.visible = false;
      const O = W(0, 0, 0), q = pasosEn(madre, u, [[0, [-1.13, 6.32], PI + 0.05], [0.54, [-1.20, 6.64], PI + 0.05], [1.02, [-1.12, 6.78], PI + 0.9], [3, [-1.12, 6.78], PI + 0.9]], O), P = tirador(k), suelta = suave(0.72, 0.95, u);
      const m = manoEn(madre, 'I', P, { dedos: [0.25, 0.10, -1], palma: [0.1, -1, -0.1], pose: 'agarre', codo: [-0.8, -0.7, 0.3] }), b = { ...q, cara: cara('determinado'), ve: P, inclina: 0.34 * (1 - suave(0.1, 0.56, u)) }, l = [{ t: 0.80, d: 0.22, cara: cara('preocupado'), ve: W(-2.6, 1.5, 7.4) }]; actua(madre, u, suelta < 1 ? { ...b, manoI: m } : b, l);
      A.gente(hija, u, [{ en: piso([-0.02, 7.95]), giro: PI + 0.5, cara: cara('preocupado'), ve: madre }]); A.gente(abuelo, u, [{ en: piso([0.42, 7.6]), giro: PI + 0.7, cara: cara('preocupado'), ve: madre }]);
      ojo(toma(u, [[0, [-3.10, 1.48, 7.40], [-1.24, 1.10, 6.12], 54], [1.26, [-3.02, 1.46, 7.30], [-1.16, 1.08, 6.40], 55]], { golpe: 0.8 * golpe(t, CIERRA, 0.03, 0.03, 0.2) }));
    }],
    [5.34, { tipo: 'PM' }, (t, u) => { // D: juntos y lejos de la casa, la madre llama; la cámara baja y descubre, tras ellos, la raya naranja bajo la puerta cerrada
      T.preparar({ t, centro: 'sala', fuego: 1, puerta: 0, raya: 1, maqueta: false }); raya.poner(1, t); T.tapa.grupo.visible = false; tel.grupo.visible = true; const M = piso([-0.30, 7.55]), g = 0.10;
      const habla = { en: [M[0] - 0.12, 1.06, M[1] + 0.27], dedos: [0.16, 0.95, 0.20], palma: [0.10, 0.20, -1], pose: 'celular', codo: [-0.8, -1, 0.1] }; // en altavoz, delante de la boca: el teléfono se ve
      A.gente(madre, u + 1, [{ en: M, giro: g, cara: cara('preocupado', 0.5 + 0.5 * Math.sin(t * 17)), ve: W(0.0, 1.35, 9.6), manoD: habla, manoI: manoEn(madre, 'I', [M[0] + 0.215, 0.735, M[1] + 0.045], { dedos: [0.75, -0.45, 0.45], palma: [-0.1, -1, 0], q: [0, -0.022, 0.085], pose: 'apoyada' }) }, { t: 1.75, d: 0.3, ve: W(-0.8, 1.2, 9.4) }]);
      A.gente(hija, u + 1, [{ en: [M[0] + 0.36, M[1] + 0.06], giro: -0.10, cara: cara('preocupado'), ve: W(-0.4, 1.0, 9.5) }]); A.gente(abuelo, u + 1, [{ en: [M[0] + 0.58, M[1] - 0.24], giro: -0.25, cara: cara('preocupado'), ve: W(-0.4, 1.2, 9.5) }]); pegaTelefono();
      ojo(toma(u, [[0, [-0.05, 1.45, 9.34], [-0.09, 0.90, 7.5], 57], [0.80, [-0.14, 1.42, 9.24], [-0.17, 0.89, 7.5], 56], [2.10, [-0.30, 1.24, 9.28], [-0.16, 0.87, 7.4], 58]]));
    }],
  ] };
  /** `pasos` en coordenadas de esta casa (la de Carmen está en otro sitio). */
  function pasosEn(p, u, claves, O) { const o = C.piso([0, 0]); return pasos(p, u, claves.map(([a, [x, z], g]) => [a, [x + O[0] - o[0], z + O[2] - o[1]], g])); }
  function pegaTelefono() { const m = madre.brazos[0].mano, o = tel.grupo; m.updateWorldMatrix(true, true); const w = m.interior.matrixWorld, P = m.interior.localToWorld(new THREE.Vector3(0.0, -0.034, 0.105)), Y = new THREE.Vector3(0, 0, 1).transformDirection(w), Z = new THREE.Vector3(0, -1, 0).transformDirection(w), X = new THREE.Vector3().crossVectors(Y, Z); o.position.copy(P); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); o.updateMatrixWorld(true); }
});
