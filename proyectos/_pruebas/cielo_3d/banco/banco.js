// Banco del cielo nocturno: npm run fotos -- --proyecto=_pruebas/cielo_3d --pagina=banco --fotos="v:puro,v:campo,v:ciudad,v:mar"
import * as THREE from 'three';
import { crearCieloNoche } from '@libreria/cielo3d/index.js';
import { crearAmbienteCampo, crearCampo } from '@libreria/campo3d/index.js';
import { crearAmbienteCiudad, crearCiudad } from '@libreria/ciudad3d/index.js';
import { crearCasa } from '@libreria/casa3d/index.js';
import { crearAcabado } from '../../../../.agents/skills/vc-directo/base/web/luz.js';
import { crearMuelle, crearPlaya } from '../../../piezas_directo/utileria/mar.js';
import { crearPrado } from '../../../piezas_directo/utileria/escenarios.js';

const k = window.devicePixelRatio, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(k); R.setSize(720, 1280); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
document.getElementById('app').appendChild(R.domElement);
const cam = new THREE.PerspectiveCamera(50, 720 / 1280, 0.1, 12000); let A = null, M = null;
/** Lugar suelto del modo directo, con una luz de noche parecida a la suya. */
const suelto = (fn, pos, mira, fov = 50) => ({ pos, mira, fov, hacer() { const e = new THREE.Scene(), p = fn(), sol = new THREE.DirectionalLight('#7f97d6', 1.9), hemi = new THREE.HemisphereLight('#5a6aa8', '#3a2a30', 0.42); sol.position.set(4, 6, 5); sol.castShadow = true; Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); e.add(p.grupo, sol, sol.target, hemi); return { e, sol, hemi, mover: (t) => (p.poner ? p.poner({ t }) : p.fluir?.(t)) }; } });
const solo = (o, mira = [0, 0.42, -1], fov = 60) => ({ pos: [0, 0, 0], mira, fov, hacer() { const e = new THREE.Scene(), c = crearCieloNoche(o), sol = new THREE.DirectionalLight('#fff', 1), hemi = new THREE.HemisphereLight(); sol.castShadow = true; e.add(c.grupo, sol, sol.target, hemi); return { e, sol, hemi, mover: (t) => c.poner({ t }) }; } });
const campo = (lugar, alcance, o = {}, sube = 0, fov = 50) => ({ hacer() { const e = new THREE.Scene(), a = crearAmbienteCampo(e, R, { acabado: true, noche: o }), c = crearCampo({ foco: lugar }); e.add(c.grupo); a.hora('noche', c); const l = c.lugar(lugar); this.pos = l.camara; this.mira = [l.mira[0], l.mira[1] + sube, l.mira[2]]; this.fov = fov; return { e, sol: a.sol, hemi: a.hemi, mover: (t) => { a.seguir(cam, { alcance, t }); c.poner(t, 1); } }; } });
const ciudad = (pos, mira, fov, alcance, o = {}) => ({ pos, mira, fov, hacer() { const e = new THREE.Scene(), a = crearAmbienteCiudad(e, R, { acabado: true, noche: o }), c = crearCiudad({ semilla: 4 }); e.add(c.grupo); a.hora('noche', c); return { e, sol: a.sol, hemi: a.hemi, radio: 1.6, mover: (t) => { a.seguir(cam, { alcance, t }); c.toma([pos]).ver(cam, a.sol).actualizar(t); } }; } });
const VISTAS = {
  puro: solo({ nubes: 0 }), espalda: solo({ nubes: 0 }, [0, 0.42, 1]), lado: solo({ nubes: 0 }, [1, 0.42, 0]), cenit: solo({ nubes: 0 }, [0, 1, -0.4]), sucio: solo({ nubes: 0, contaminacion: 0.85 }), medio: solo({ nubes: 0, contaminacion: 0.45 }), fugaz: solo({ nubes: 0, fugaces: 14 }), nublado: solo({ nubes: 0.45 }),
  campo: campo('camino', 45, {}, 6), lomas: campo('lomas', 140, {}, 20), ciudad: ciudad([-190, 95, 260], [70, 70, -40], 55, 330), calle: ciudad([133.4, 1.8, 54], [137, 22, -60], 62, 90),
  ventana: { ...suelto(() => { const g = new THREE.Group(), c = crearCasa(), q = crearCieloNoche({ nubes: 0.05 }); g.add(c.grupo, q.grupo); const poner = ({ t }) => { c.poner({ hora: 'noche', t }); q.poner({ t }); }; return { grupo: g, poner }; }, [2.3, 1.25, -3.2], [2.6, 1.75, -6], 55) },
  playa: suelto(() => crearPlaya({ hora: 'noche' }), [0, 1.5, 5], [0, 2.1, 0]), muelle: suelto(() => crearMuelle({ hora: 'noche' }), [0.6, 1.6, 6], [0, 2.4, 0]), prado: suelto(() => crearPrado({ hora: 'noche' }), [0, 1.4, 5], [0, 2.2, 0]),
};
const nombres = Object.keys(VISTAS); window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i }]));
window.irAFrame = async (f, fps) => {
  const s = f / fps + 1e-6, n = nombres[Math.min(nombres.length - 1, Math.floor(s))], V = VISTAS[n]; if (M?.n !== n) M = { n, ...V.hacer() };
  cam.near = n === 'ciudad' || n === 'calle' ? 0.5 : 0.05; cam.fov = V.fov; cam.updateProjectionMatrix(); cam.position.set(...V.pos); cam.lookAt(...V.mira); cam.updateMatrixWorld(); M.mover(n === 'fugaz' ? s + 1.05 : s);
  A ??= crearAcabado(R, 720 * k, 1280 * k); await A.dibujar(M.e, cam, { sol: M.sol, hemi: M.hemi, foto: window.__FOTO__ ?? undefined, lugar: { clave: n, centro: V.pos, soloLugar: () => () => {} }, radio: M.radio || 0.5, contactoK: 0.9, desde: 8, tramo: 20, borroso: 3, separa: 1.2, rebote: 0.45 });
};
window.__VIDEOCODE_LISTO__ = true;
