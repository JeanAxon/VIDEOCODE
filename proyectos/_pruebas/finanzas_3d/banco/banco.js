// Vistas de las piezas de finanzas como se verían en un video, con personas. Cada vista dura un segundo.
//   npm run fotos -- --proyecto=_pruebas/finanzas_3d --pagina=banco --fotos="v:retiro,v:boveda"
import * as THREE from 'three';
import { crearActuacion } from '@libreria/actuacion3d/index.js';
import * as F from '../../../piezas_directo/utileria/finanzas.js';
import * as L from '../../../piezas_directo/utileria/lugares_finanzas.js';

const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(720, 1280); R.setPixelRatio(window.devicePixelRatio); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
document.getElementById('app').appendChild(R.domElement);
const cam = new THREE.PerspectiveCamera(40, 720 / 1280, 0.02, 200); const escena = new THREE.Scene(); const A = crearActuacion({ escena, camara: cam, renderizador: R, luces: true });
const cosas = {}; const de = (n, f, ...sitio) => (cosas[n] ??= (() => { const p = f(); const o = p.grupo || p; const m = A.pieza(o, ...sitio); return { ...(p.grupo ? p : {}), pieza: m || o, grupo: o }; })());
const quien = (n, o) => (cosas[`p_${n}`] ??= A.persona(n, o));
const mira = (p, m, fov = 40) => { cam.position.set(...p); cam.fov = fov; cam.near = 0.02; cam.updateProjectionMatrix(); cam.lookAt(...m); };
const mesa = () => de('mesa', () => { const m = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.05, 1.2).translate(0, -0.0255, 0), F.acabado('madera', '#a87a4c')); m.receiveShadow = true; return m; });
const sobreMesa = (n, f, x = 0, z = 0, giro = 0) => de(n, f, [x, 0, z], giro);

const CAJERO = de('cajero', () => F.crearCajeroAutomatico(), [30, 0, 0]);
const M = { mesa: mesa(), cerdo: sobreMesa('cerdo', F.crearAlcanciaCerdito, -0.07, -0.05, -0.5), pilas: sobreMesa('pilas', F.crearPilasMonedas, 0.02, 0.17, 0.12), tarjeta: sobreMesa('tarjeta', F.crearTarjetaBancaria, 0.19, 0.02, -0.4), pila: sobreMesa('pila', F.crearPilaDinero, 0, -0.2, 0.15), oro: sobreMesa('oro', F.crearLingotesOro, -0.2, 0.12, 0.5), saco: sobreMesa('saco', F.crearBolsaDinero, 0.25, 0.1, -0.2), billete: sobreMesa('billete', F.crearBilleteSuelto, 0.02, 0.3, 0.2), caja: sobreMesa('caja', F.crearCajaRegistradora, -0.12, -0.12, 0.25), terminal: sobreMesa('terminal', F.crearTerminalPago, 0.22, 0.15, -0.35), fuerte: sobreMesa('fuerte', F.crearCajaFuerte, 0, -0.1, 0), grafica: sobreMesa('grafica', () => F.crearGraficaBarras({ etiquetas: ['2022', '2023', '2024', '2025', '2026'] }), 0, 0, -0.2), moneda: sobreMesa('moneda', F.crearMonedaRelieve, 0.02, 0.32, 0.2) };
const VISTAS = {
  retiro: () => { const c = CAJERO; c.poner({ billetes: 1, tarjeta: 0.8, recibo: 1, pantalla: 'retire' }); A.mundo({ luz: 'banco', fondo: '#cfd8dc', ver: [c] }); mira([30.55, 1.62, 1.35], [30, 1.03, 0.1], 42); },
  sucursal: () => { const s = de('sucursal', L.crearSucursalBanco); s.poner({ turno: 'A 27', ventanilla: 3 }); const a = quien('madre'); const b = quien('vecino'); const c = quien('ella'); A.mundo({ luz: 'banco', fondo: '#dfe6ea', ver: [s, a, b, c] });
    const [x, , z] = s.sitios.clientes[1]; A.gente(a, 0.5, [{ en: [x, z], giro: Math.PI }]); A.gente(b, 0.5, [{ en: [s.sitios.fila[1][0], s.sitios.fila[1][2]], giro: 2.6 }]); const k = s.sitios.cajeras[1]; A.gente(c, 0.5, [{ en: [k[0], k[2]], giro: 0, cara: A.cara('feliz') }]); mira([-0.9, 1.75, 4.1], [1.6, 1.62, -2.2], 56); },
  asesor: () => { const s = de('sucursal', L.crearSucursalBanco); const a = quien('madre'); const c = quien('el'); A.mundo({ luz: 'banco', fondo: '#dfe6ea', ver: [s, a, c] }); const v = s.sitios.visitas[1]; const k = s.sitios.asesor; A.sienta(a, 3, { en: [v[0], v[2]], giro: Math.PI, alto: 0.49 }); A.sienta(c, 3, { en: [k[0], k[2]], giro: 0, alto: 0.53, cara: A.cara('calma') }); mira([-2.0, 1.7, 1.5], [-4.1, 0.95, -1.6], 46); },
  fachada: () => { const f = de('fachada', L.crearFachadaBanco); f.poner(0.6); const a = quien('madre'); A.mundo({ luz: 'atardecer', fondo: '#a9c8e6', ver: [f, a] }); A.gente(a, 0.5, [{ en: [1.2, 3.2], giro: 2.8 }]); mira([-3, 1.7, 15], [0, 3.7, 0], 56); },
  zona: () => { const z = de('zona', L.crearZonaCajeros); const a = quien('vecino'); z.cajeros[1].poner({ pantalla: 'bloqueada', tarjeta: 0 }); A.mundo({ luz: 'banco', fondo: '#cfd8dc', ver: [z, a] }); const c = z.sitios.clientes[0]; A.gente(a, 0.5, [{ en: [c[0], c[2]], giro: Math.PI }]); mira([0.9, 1.65, 3.2], [-0.75, 1.35, -1.3], 56); },
  boveda: () => { const b = de('boveda', L.crearBovedaBanco); b.poner(1); const a = quien('el'); A.mundo({ luz: 'banco', fondo: '#aeb8bf', ver: [b, a] }); A.gente(a, 0.5, [{ en: [-1.55, 1.1], giro: 1.0 }]); mira([-1.2, 1.6, 5.4], [0.35, 1.3, -1], 56); },
  boveda_cerrada: () => { const b = de('boveda', L.crearBovedaBanco); b.poner(0); A.mundo({ luz: 'banco', fondo: '#aeb8bf', ver: [b] }); mira([-1.3, 1.5, 3.4], [0.1, 1.3, 0], 48); },
  bolsa: () => { const b = de('bolsa', L.crearBolsaValores); b.poner({ t: 3, tendencia: 'baja' }); const a = quien('vecino'); A.mundo({ luz: 'noche', fondo: '#10181f', ver: [b, a] }); A.gente(a, 0.5, [{ en: [1.5, 0.2], giro: 2.6 }]); mira([-0.2, 2.1, 4.1], [0.3, 1.9, -3], 66); },
  bolsa_dia: () => { const b = de('bolsa', L.crearBolsaValores); b.poner({ t: 1, tendencia: 'sube' }); A.mundo({ luz: 'banco', fondo: '#1a232c', ver: [b] }); mira([-2.2, 1.7, 3.3], [0.6, 1.6, -3], 52); },
  mesa_ahorro: () => { const m = M.mesa; const c = M.cerdo; const p = M.pilas; const t = M.tarjeta; c.poner(0.45); p.poner(1); A.mundo({ luz: 'manana', fondo: '#dcd3c4', ver: [m, c, p, t] }); mira([0.16, 0.3, 0.75], [0.01, 0.09, 0], 34); },
  mesa_dinero: () => { const m = M.mesa; const f = M.pila; const l = M.oro; const b = M.saco; const s = M.billete; A.mundo({ luz: 'manana', fondo: '#dcd3c4', ver: [m, f, l, b, s] }); mira([0.1, 0.62, 1.35], [0.02, 0.11, 0], 36); },
  mesa_pago: () => { const m = M.mesa; const r = M.caja; const t = M.terminal; r.poner(1); t.poner(1); A.mundo({ luz: 'manana', fondo: '#c9d3d6', ver: [m, r, t] }); mira([0.12, 0.72, 1.3], [0.02, 0.15, 0], 36); },
  caja_fuerte: () => { const m = M.mesa; const c = M.fuerte; c.poner(1); A.mundo({ luz: 'banco', fondo: '#b9b2a6', ver: [m, c] }); mira([-0.55, 0.62, 1.4], [0.04, 0.28, 0], 38); },
  grafica: () => { const m = M.mesa; const g = M.grafica; const k = M.moneda; g.poner(1); A.mundo({ luz: 'manana', fondo: '#dbe3e8', ver: [m, g, k] }); mira([0.1, 0.5, 1.75], [0, 0.32, 0], 36); },
};
// todo se crea antes del primer plano: lo añadido después no vuelve a su sitio entre fotogramas
for (const n of ['madre', 'vecino', 'ella', 'el', 'hija']) quien(n);
for (const v of Object.values(VISTAS)) for (const m of String(v).matchAll(/de\('(sucursal|fachada|zona|boveda|bolsa)', (?:\w+\.)?(\w+)\)/g)) de(m[1], L[m[2]]);
const nombres = Object.keys(VISTAS); window.__VISTAS__ = Object.fromEntries(nombres.map((n, i) => [n, { seg: i }]));
window.irAFrame = async (f, fps) => { const i = Math.min(nombres.length - 1, Math.floor(f / fps + 1e-6)); A.plano(i + 1, i, () => VISTAS[nombres[i]](), i + 0.5); R.setRenderTarget(null); R.render(escena, cam); };
await window.irAFrame(0, 30); window.__VIDEOCODE_LISTO__ = true;
