// Banco del cielo nocturno: npm run fotos -- --proyecto=_pruebas/cielo_3d --pagina=banco --fotos="v:puro,v:campo,v:ciudad,v:mar"
import * as THREE from 'three';
import { crearCieloNoche } from '@libreria/cielo3d/index.js';
import { crearAmbienteCampo, crearCampo } from '@libreria/campo3d/index.js';
import { crearAmbienteCiudad, crearCiudad } from '@libreria/ciudad3d/index.js';
import { crearCasa } from '@libreria/casa3d/index.js';
import { crearAcabado } from '../../../../.agents/skills/vc-directo/base/web/luz.js';
import { crearMarAbierto, crearMuelle, crearPlaya } from '../../../piezas_directo/utileria/mar.js';
import { crearPrado } from '../../../piezas_directo/utileria/escenarios.js';

const k = window.devicePixelRatio, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(k); R.setSize(720, 1280); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
document.getElementById('app').appendChild(R.domElement);
const cam = new THREE.PerspectiveCamera(50, 720 / 1280, 0.1, 12000); let A = null, M = null;
/** Lugar suelto del modo directo, con una luz de noche parecida a la suya. */
const suelto = (fn, pos, mira, fov = 50, dia = false) => ({ pos, mira, fov, hacer() { const e = new THREE.Scene(), p = fn(), sol = new THREE.DirectionalLight('#7f97d6', 1.9), hemi = new THREE.HemisphereLight('#5a6aa8', '#3a2a30', 0.42); sol.position.set(4, 6, 5); if (p.astro) { const d = p.astro.direccion.clone(); d.y = Math.max(d.y, .16); sol.position.copy(d.multiplyScalar(9)); sol.color.set(dia ? '#ffb877' : '#9fb4ea'); sol.intensity = dia ? 3.6 : 2.4; hemi.intensity = dia ? 1.3 : .5; } sol.castShadow = true; Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); e.add(p.grupo, sol, sol.target, hemi); return { e, sol, hemi, mover: (t) => (p.poner ? p.poner({ t }) : p.fluir?.(t)) }; } });
const solo = (o, mira = [0, 0.42, -1], fov = 60) => ({ pos: [0, 0, 0], mira, fov, hacer() { const e = new THREE.Scene(), c = crearCieloNoche(o), sol = new THREE.DirectionalLight('#fff', 1), hemi = new THREE.HemisphereLight(); sol.castShadow = true; e.add(c.grupo, sol, sol.target, hemi); return { e, sol, hemi, mover: (t) => c.poner({ t }) }; } });
const campo = (lugar, alcance, o = {}, sube = 0, fov = 50, hora = 'noche', sol = null) => ({ hacer() { const e = new THREE.Scene(), c = crearCampo({ foco: lugar }), q = c.lugar(lugar), rb = rumboDe(q.camara, q.mira), gira = (x) => x && { ...x, rumbo: rb + x.rumbo }, a = crearAmbienteCampo(e, R, { acabado: true, noche: { ...o, luna: gira(o.luna) }, sol: gira(sol) }); e.add(c.grupo); a.hora(hora, c); const l = c.lugar(lugar); this.pos = l.camara; this.mira = [l.mira[0], l.mira[1] + sube, l.mira[2]]; this.fov = fov; return { e, sol: a.sol, hemi: a.hemi, mover: (t) => { a.seguir(cam, { alcance, t }); c.poner(t, 1); } }; } });
const ciudad = (pos, mira, fov, alcance, o = {}, hora = 'noche', sol = null) => ({ pos, mira, fov, hacer() { const e = new THREE.Scene(), a = crearAmbienteCiudad(e, R, { acabado: true, noche: o, sol }), c = crearCiudad({ semilla: 4 }); e.add(c.grupo); a.hora(hora, c); return { e, sol: a.sol, hemi: a.hemi, radio: 1.6, mover: (t) => { a.seguir(cam, { alcance, t }); c.toma([pos]).ver(cam, a.sol).actualizar(t); } }; } });
/** Rumbo hacia donde mira una cámara, para poner el astro dentro del cuadro. */
const rumboDe = ([x, , z], [a, , b]) => Math.atan2(a - x, -(b - z)) * 180 / Math.PI;
const CIU = [[-190, 95, 260], [70, 70, -40]], rc = rumboDe(...CIU);
const ASTROS = {
  luna_llena: solo({ nubes: 0.1, luna: { rumbo: 0, alto: 26 } }, [0, 0.42, -1], 50), luna_cerca: solo({ nubes: 0, luna: { rumbo: 0, alto: 26 } }, [0, 0.4877, -1], 7), luna_creciente: solo({ nubes: 0, luna: { rumbo: 0, alto: 26, fase: 0.17 } }, [0, 0.4877, -1], 9), luna_media: solo({ nubes: 0, luna: { rumbo: 0, alto: 26, fase: 0.27 } }, [0, 0.4877, -1], 9),
  luna_baja: solo({ nubes: 0.1, luna: { rumbo: 0, alto: 6 } }, [0, 0.2, -1], 35), luna_nubes: solo({ nubes: 0.45, luna: { rumbo: 0, alto: 26 } }, [0, 0.42, -1], 35),
  luna_ciudad: ciudad(...CIU, 55, 330, { luna: { rumbo: rc + 8, alto: 14 } }), luna_campo: campo('lomas', 140, { luna: { rumbo: 0, alto: 16 } }, 20),
  luna_playa: suelto(() => crearPlaya({ hora: 'noche', noche: { luna: { rumbo: -5, alto: 17 } } }), [0, 1.5, 5], [0, 2.1, 0]), luna_mar: suelto(() => crearMarAbierto({ hora: 'noche', noche: { luna: { rumbo: 0, alto: 12 } } }), [0, 2.2, 5], [0, 2.6, 0]),
  sol_playa: suelto(() => crearPlaya({ hora: 'atardecer', sol: { rumbo: -5, alto: 8 } }), [0, 1.5, 5], [0, 2.1, 0], 50, true), sol_mar: suelto(() => crearMarAbierto({ hora: 'atardecer', sol: { rumbo: 0, alto: 6 } }), [0, 2.2, 5], [0, 2.6, 0], 50, true), sol_dia: suelto(() => crearPlaya({ hora: 'dia', sol: { rumbo: 8, alto: 24 } }), [0, 1.5, 5], [0, 2.6, 0], 50, true),
  playa_dia: suelto(() => crearPlaya({ hora: 'dia' }), [0, 1.5, 5], [0, 2.6, 0], 50, true), mar_tarde: suelto(() => crearMarAbierto({ hora: 'atardecer' }), [0, 2.2, 5], [0, 2.6, 0], 50, true),
  tarde_ciudad: ciudad(...CIU, 55, 330, {}, 'atardecer'), sol_ciudad: ciudad(...CIU, 55, 330, {}, 'atardecer', { rumbo: rc + 6, alto: 9 }), sol_campo: campo('lomas', 140, {}, 14, 50, 'atardecer', { rumbo: 0, alto: 10 }),
};
const VISTAS = {
  puro: solo({ nubes: 0 }), espalda: solo({ nubes: 0 }, [0, 0.42, 1]), lado: solo({ nubes: 0 }, [1, 0.42, 0]), cenit: solo({ nubes: 0 }, [0, 1, -0.4]), sucio: solo({ nubes: 0, contaminacion: 0.85 }), medio: solo({ nubes: 0, contaminacion: 0.45 }), fugaz: solo({ nubes: 0, fugaces: 14 }), nublado: solo({ nubes: 0.45 }),
  campo: campo('camino', 45, {}, 6), lomas: campo('lomas', 140, {}, 20), ciudad: ciudad([-190, 95, 260], [70, 70, -40], 55, 330), calle: ciudad([133.4, 1.8, 54], [137, 22, -60], 62, 90),
  ventana: { ...suelto(() => { const g = new THREE.Group(), c = crearCasa(), q = crearCieloNoche({ nubes: 0.05 }); g.add(c.grupo, q.grupo); const poner = ({ t }) => { c.poner({ hora: 'noche', t }); q.poner({ t }); }; return { grupo: g, poner }; }, [2.3, 1.25, -3.2], [2.6, 1.75, -6], 55) },
  playa: suelto(() => crearPlaya({ hora: 'noche' }), [0, 1.5, 5], [0, 2.1, 0]), muelle: suelto(() => crearMuelle({ hora: 'noche' }), [0.6, 1.6, 6], [0, 2.4, 0]), prado: suelto(() => crearPrado({ hora: 'noche' }), [0, 1.4, 5], [0, 2.2, 0]),
  ...ASTROS,
};
const nombres = Object.keys(VISTAS); window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i }]));
window.irAFrame = async (f, fps) => {
  const s = f / fps + 1e-6, n = nombres[Math.min(nombres.length - 1, Math.floor(s))], V = VISTAS[n]; if (M?.n !== n) M = { n, ...V.hacer() };
  cam.near = n === 'ciudad' || n === 'calle' ? 0.5 : 0.05; cam.fov = V.fov; cam.updateProjectionMatrix(); cam.position.set(...V.pos); cam.lookAt(...V.mira); cam.updateMatrixWorld(); M.mover(n === 'fugaz' ? s + 1.05 : s);
  A ??= crearAcabado(R, 720 * k, 1280 * k); await A.dibujar(M.e, cam, { sol: M.sol, hemi: M.hemi, foto: window.__FOTO__ ?? undefined, lugar: { clave: n, centro: V.pos, soloLugar: () => () => {} }, radio: M.radio || 0.5, contactoK: 0.9, desde: 8, tramo: 20, borroso: 3, separa: 1.2, rebote: 0.45 });
};
window.__VIDEOCODE_LISTO__ = true;
