// Motor principal de «El código de seis números» (Estudio 3D con rótulos).
// Preparado con registro limpio para integrar beat_05..beat_15 sin tocar el núcleo.
// Expone window.irAFrame(frame, fps) y window.__VIDEOCODE_LISTO__ = true.
import * as THREE from 'three';
import { crearCamaraCine } from '@libreria/estudio3d/index.js';
import { crearEntornoEstudioPMREM } from './utileria/piezas_estafa.js';
import { crearBeat01 } from './beats/beat_01.js';
import { crearBeat02 } from './beats/beat_02.js';
import { crearBeat03 } from './beats/beat_03.js';
import { crearBeat04 } from './beats/beat_04.js';
import { crearBeat05 } from './beats/beat_05.js';
import { crearBeat06 } from './beats/beat_06.js';
import { crearBeat07 } from './beats/beat_07.js';
import { crearBeat08 } from './beats/beat_08.js';
import { crearBeat09 } from './beats/beat_09.js';
import { crearBeat10 } from './beats/beat_10.js';
import { crearBeat11 } from './beats/beat_11.js';
import { crearBeat12 } from './beats/beat_12.js';
import { crearBeat13 } from './beats/beat_13.js';
import { crearBeat14 } from './beats/beat_14.js';
import { crearBeat15 } from './beats/beat_15.js';

const ANCHO = 720;
const ALTO = 1280;

// Registro único de beats (15/15 integrados con duraciones exactas de audio_tiempos.json).
const REGISTRO_BEATS = [
  { id: 'beat_01', duracionDefecto: 7.0, crear: crearBeat01 },
  { id: 'beat_02', duracionDefecto: 7.9, crear: crearBeat02 },
  { id: 'beat_03', duracionDefecto: 8.066667, crear: crearBeat03 },
  { id: 'beat_04', duracionDefecto: 8.0, crear: crearBeat04 },
  { id: 'beat_05', duracionDefecto: 7.9, crear: crearBeat05 },
  { id: 'beat_06', duracionDefecto: 8.9, crear: crearBeat06 },
  { id: 'beat_07', duracionDefecto: 8.133333, crear: crearBeat07 },
  { id: 'beat_08', duracionDefecto: 8.333333, crear: crearBeat08 },
  { id: 'beat_09', duracionDefecto: 8.3, crear: crearBeat09 },
  { id: 'beat_10', duracionDefecto: 7.833333, crear: crearBeat10 },
  { id: 'beat_11', duracionDefecto: 7.0, crear: crearBeat11 },
  { id: 'beat_12', duracionDefecto: 7.9, crear: crearBeat12 },
  { id: 'beat_13', duracionDefecto: 8.333333, crear: crearBeat13 },
  { id: 'beat_14', duracionDefecto: 7.666667, crear: crearBeat14 },
  { id: 'beat_15', duracionDefecto: 8.933333, crear: crearBeat15 },
];

// Paleta fija del elenco (consistente en todos los beats).
export const ELENCO_ESTILO = Object.freeze({
  tu: { ropa: '#2b6f7c', pantalon: '#1b2432', colorPelo: '#2a1d17', piel: '#e6b18f', altura: 1.78, vestuario: 'camisa', semilla: 101 },
  extrano: { ropa: '#0e1420', pantalon: '#0b0f18', colorPelo: '#090c12', piel: '#1e2736', altura: 1.82, vestuario: 'chamarra', colorAcento: '#38bdf8', semilla: 909 },
  hermana: { ropa: '#b86b3d', pantalon: '#232d3d', colorPelo: '#261a15', piel: '#eab896', pelo: 'pelo_largo', altura: 1.66, vestuario: 'camisa', semilla: 303 },
  hijo: { ropa: '#3d7a5a', pantalon: '#1e293b', colorPelo: '#3d281a', piel: '#ecc09c', altura: 1.60, vestuario: 'camisa', semilla: 202 },
  primo: { ropa: '#3e5478', pantalon: '#1a2333', colorPelo: '#1c1816', piel: '#d99e77', altura: 1.76, vestuario: 'camisa', semilla: 404 },
  mama: { ropa: '#2d3f66', pantalon: '#1b2333', colorPelo: '#5f6878', piel: '#e3b090', pelo: 'pelo_largo', altura: 1.62, vestuario: 'camisa', semilla: 505 },
  papa: { ropa: '#5c2f3b', pantalon: '#19202e', colorPelo: '#737c8a', piel: '#dba684', altura: 1.74, vestuario: 'camisa', semilla: 606 },
});

const contenedor = document.getElementById('app');
const renderizador = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderizador.setPixelRatio(1);
renderizador.setSize(ANCHO, ALTO);
renderizador.toneMapping = THREE.ACESFilmicToneMapping;
renderizador.toneMappingExposure = 0.90;
renderizador.shadowMap.enabled = true;
renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
contenedor.appendChild(renderizador.domElement);

const entorno = crearEntornoEstudioPMREM(renderizador, { oscuro: true });

const escena = new THREE.Scene();
escena.background = new THREE.Color(0x161a21);
escena.fog = new THREE.FogExp2(0x181c23, 0.078);
escena.environment = entorno;

const camara = new THREE.PerspectiveCamera(48, ANCHO / ALTO, 0.05, 40);

// Rig de iluminación nocturna PBR calibrado en pizarra-acero cinematográfico (saturación 0.25–0.38).
const hemi = new THREE.HemisphereLight(0x8899ad, 0x24272e, 0.66);
const key = new THREE.DirectionalLight(0xe8d5b8, 1.55);
key.position.set(-2.2, 3.6, 3.2);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.near = 0.5;
key.shadow.camera.far = 18;
key.shadow.camera.left = -4;
key.shadow.camera.right = 4;
key.shadow.camera.top = 4;
key.shadow.camera.bottom = -4;
key.shadow.bias = -0.0005;
const rim = new THREE.DirectionalLight(0x86aec4, 1.65);
rim.position.set(2.4, 2.3, -2.0);
const fill = new THREE.PointLight(0xc2ccd6, 1.22, 9.5, 1.35);
fill.position.set(-0.2, 1.85, 2.35);
escena.add(hemi, key, rim, fill);

// Viñeta óptica cinematográfica neutra (no bloquea rostros ni texto ni satura sombras).
const vineta = document.createElement('div');
Object.assign(vineta.style, {
  position: 'absolute',
  inset: '0',
  pointerEvents: 'none',
  zIndex: '40',
  background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 56%, rgba(12,13,16,0.42) 100%)',
});
contenedor.appendChild(vineta);

// Capa de superficies 3D proyectadas (debajo del plano activo y de apoyos para auditar:visual).
const capaSuperficies = document.createElement('div');
Object.assign(capaSuperficies.style, {
  position: 'absolute',
  inset: '0',
  pointerEvents: 'none',
  zIndex: '52',
});
contenedor.appendChild(capaSuperficies);

// Destello de impacto (rojo/cian/verde) controlado de forma pura por frame.
const capaDestello = document.createElement('div');
Object.assign(capaDestello.style, {
  position: 'absolute',
  inset: '0',
  pointerEvents: 'none',
  zIndex: '50',
  opacity: '0',
  background: '#b85c5c',
  mixBlendMode: 'screen',
});
contenedor.appendChild(capaDestello);

// Contenedor semántico del plano activo (`data-vc-plano`) para ritmo y auditoría visual.
const capaPlano = document.createElement('div');
capaPlano.dataset.vcPlano = 'PG';
Object.assign(capaPlano.style, {
  position: 'absolute',
  inset: '0',
  pointerEvents: 'none',
  zIndex: '56',
});
contenedor.appendChild(capaPlano);

// Contenedor de marcas reales proyectadas (personajes/rostros/bocas y apoyos).
const capaMarcas = document.createElement('div');
Object.assign(capaMarcas.style, {
  position: 'absolute',
  inset: '0',
  pointerEvents: 'none',
  zIndex: '55',
});
capaPlano.appendChild(capaMarcas);

// Capa de rótulo 2D superior en SVG vectorial real (franja y = 62..148 px, 34 px sin blur ni recorte).
const NS_SVG = 'http://www.w3.org/2000/svg';
const capaHud = document.createElement('div');
capaHud.dataset.vcCapaHud = 'rotulos';
Object.assign(capaHud.style, {
  position: 'absolute',
  inset: '0',
  pointerEvents: 'none',
  zIndex: '60',
  overflow: 'hidden',
});
capaPlano.appendChild(capaHud);

const svgRotulo = document.createElementNS(NS_SVG, 'svg');
svgRotulo.setAttribute('viewBox', `0 0 ${ANCHO} ${ALTO}`);
svgRotulo.setAttribute('width', String(ANCHO));
svgRotulo.setAttribute('height', String(ALTO));
svgRotulo.setAttribute('data-vc-rotulo', 'superior');
Object.assign(svgRotulo.style, {
  position: 'absolute',
  inset: '0',
  width: `${ANCHO}px`,
  height: `${ALTO}px`,
  pointerEvents: 'none',
  overflow: 'visible',
});
const grupoRotulo = document.createElementNS(NS_SVG, 'g');
grupoRotulo.style.display = 'none';
const rectRotulo = document.createElementNS(NS_SVG, 'rect');
rectRotulo.setAttribute('y', '66');
rectRotulo.setAttribute('height', '68');
rectRotulo.setAttribute('rx', '18');
rectRotulo.setAttribute('fill', 'rgba(18, 21, 27, 0.92)');
rectRotulo.setAttribute('stroke', '#7bb0cc');
rectRotulo.setAttribute('stroke-width', '3');
const textoRotulo = document.createElementNS(NS_SVG, 'text');
textoRotulo.setAttribute('x', String(ANCHO / 2));
textoRotulo.setAttribute('y', '101');
textoRotulo.setAttribute('text-anchor', 'middle');
textoRotulo.setAttribute('dominant-baseline', 'central');
textoRotulo.setAttribute('fill', '#eef2f6');
textoRotulo.setAttribute('font-family', 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif');
textoRotulo.setAttribute('font-weight', '900');
textoRotulo.setAttribute('font-size', '34');
textoRotulo.setAttribute('letter-spacing', '1.1');
grupoRotulo.appendChild(rectRotulo);
grupoRotulo.appendChild(textoRotulo);
svgRotulo.appendChild(grupoRotulo);
capaHud.appendChild(svgRotulo);

const _vTmp = new THREE.Vector3();
const _boxTmp = new THREE.Box3();
const _boxSupTmp = new THREE.Box3();
const _centroTmp = new THREE.Vector3();
const _tamTmp = new THREE.Vector3();

const NOMBRES_PROPS_APOYO = new Set([
  'telefono_procedural',
  'boveda_chats_cifrados',
  'marco_foto_perfil',
  'contestador_buzon_voz',
  'red_cadena_nodos',
  'bandeja_correo_muerta',
  'chip_sim_con_bandeja',
  'calendario_siete_dias',
  'llave_dos_pasos_escudo',
  'candado_mecanico',
]);

function aplicarLook(preset = 'noir_electrico', { esEscenario = false, calidez = 1 } = {}) {
  if (preset === 'alerta_dramatica') {
    escena.background.set(0x18161a);
    escena.fog.color.set(0x1b181d);
    rim.color.set(0xc97b7b);
    rim.intensity = esEscenario ? 1.60 : 1.85;
    key.color.set(0xe0c8be);
    key.intensity = esEscenario ? 1.32 : 1.55;
    hemi.color.set(0x82889a);
    hemi.groundColor.set(0x262125);
    hemi.intensity = 0.58;
    fill.color.set(0xcfa8a8);
    fill.intensity = esEscenario ? 1.02 : 1.18;
  } else if (preset === 'calido_cierre') {
    escena.background.set(0x1a1c20);
    escena.fog.color.set(0x1d1f24);
    rim.color.set(0xdecba6);
    rim.intensity = 1.48 * calidez;
    key.color.set(0xe8d7bc);
    key.intensity = 1.55 * calidez;
    hemi.color.set(0x8d97a8);
    hemi.groundColor.set(0x292623);
    hemi.intensity = 0.68;
    fill.color.set(0xe6dccd);
    fill.intensity = 1.20;
  } else {
    escena.background.set(0x161a21);
    escena.fog.color.set(0x181c23);
    rim.color.set(0x86aec4);
    rim.intensity = esEscenario ? 1.48 : 1.78;
    key.color.set(0xe8d5b8);
    key.intensity = esEscenario ? 1.36 : 1.62;
    hemi.color.set(0x8899ad);
    hemi.groundColor.set(0x24272e);
    hemi.intensity = 0.66;
    fill.color.set(0xc2ccd6);
    fill.intensity = esEscenario ? 1.12 : 1.28;
  }
}

function moderarHex(color) {
  const c = String(color || '#7bb0cc').toLowerCase();
  if (c === '#ef4444') return '#c96f6f';
  if (c === '#38bdf8') return '#76a8c4';
  if (c === '#10b981') return '#5ba689';
  if (c === '#e6b64c' || c === '#f59e0b') return '#cfa963';
  return color;
}

function mostrarRotulo(texto = '', { color = '#76a8c4', opacidad = 1, escala = 1 } = {}) {
  if (!texto || opacidad <= 0.02) {
    grupoRotulo.style.display = 'none';
    textoRotulo.textContent = '';
    return;
  }
  const op = Math.max(0, Math.min(1, opacidad));
  const sc = Math.max(0.88, Math.min(1.08, escala));
  grupoRotulo.style.display = '';
  grupoRotulo.style.opacity = op.toFixed(3);
  textoRotulo.textContent = texto;
  const anchoTexto = Math.min(620, Math.max(180, Math.ceil(texto.length * 22.8) + 56));
  const fs = anchoTexto >= 620 ? 30 : 34;
  textoRotulo.setAttribute('font-size', String(fs));
  const xRect = Math.round((ANCHO - anchoTexto) / 2);
  rectRotulo.setAttribute('x', String(xRect));
  rectRotulo.setAttribute('width', String(anchoTexto));
  rectRotulo.setAttribute('stroke', moderarHex(color));
  grupoRotulo.setAttribute(
    'transform',
    `translate(${ANCHO / 2} 100) scale(${sc.toFixed(3)}) translate(${-ANCHO / 2} -100)`,
  );
}

function mostrarDestello(opacidad = 0, color = '#c96f6f') {
  const op = Math.max(0, Math.min(0.45, Number(opacidad) || 0));
  capaDestello.style.opacity = op.toFixed(3);
  capaDestello.style.background = moderarHex(color);
}

function fijarPlano(tipoPlano = 'PM') {
  const clean = String(tipoPlano || 'PM').trim();
  if (clean) capaPlano.dataset.vcPlano = clean;
}

function limpiarMarcas() {
  capaMarcas.textContent = '';
  capaSuperficies.textContent = '';
}

function visibleEnJerarquia(obj) {
  for (let n = obj; n; n = n.parent) {
    if (n.visible === false) return false;
  }
  return true;
}

function proyectarPunto(x, y, z) {
  _vTmp.set(x, y, z).project(camara);
  if (_vTmp.z < -1 || _vTmp.z > 1) return null;
  const sx = (_vTmp.x * 0.5 + 0.5) * ANCHO;
  const sy = (-_vTmp.y * 0.5 + 0.5) * ALTO;
  if (!Number.isFinite(sx) || !Number.isFinite(sy)) return null;
  return { x: sx, y: sy };
}

function proyectarPlanoSuperiorRect(minX, maxX, y, minZ, maxZ) {
  let left = Infinity;
  let right = -Infinity;
  let top = Infinity;
  let bottom = -Infinity;
  let vistos = 0;
  for (let ix = 0; ix <= 4; ix += 1) {
    const x = minX + ((maxX - minX) * ix) / 4;
    for (let iz = 0; iz <= 4; iz += 1) {
      const z = minZ + ((maxZ - minZ) * iz) / 4;
      const p = proyectarPunto(x, y, z);
      if (!p) continue;
      vistos += 1;
      left = Math.min(left, p.x);
      right = Math.max(right, p.x);
      top = Math.min(top, p.y);
      bottom = Math.max(bottom, p.y);
    }
  }
  if (vistos < 2 || right <= left || bottom <= top) return null;
  const l = Math.max(0, Math.floor(left));
  const r = Math.min(ANCHO, Math.ceil(right));
  const t = Math.max(0, Math.floor(top));
  const b = Math.min(ALTO, Math.ceil(bottom));
  if (r - l < 4 || b - t < 4) return null;
  return { left: l, top: t, width: r - l, height: b - t };
}

function recolectarSuperficiesYApoyos(raiz) {
  if (!raiz) return;
  raiz.updateMatrixWorld(true);
  const superficies = [];
  const props = [];

  raiz.traverse((obj) => {
    if (!visibleEnJerarquia(obj) || !obj.name) return;
    if (obj.name === 'mesa_escritorio_pbr') {
      const tablero = obj.children[0];
      const tapete = obj.children[1];
      _boxSupTmp.setFromObject(tapete || tablero || obj);
      if (Number.isFinite(_boxSupTmp.max.y)) {
        _boxTmp.setFromObject(tablero || obj);
        const minX = Math.min(_boxTmp.min.x, _boxSupTmp.min.x);
        const maxX = Math.max(_boxTmp.max.x, _boxSupTmp.max.x);
        const minZ = Math.min(_boxTmp.min.z, _boxSupTmp.min.z);
        const maxZ = Math.max(_boxTmp.max.z, _boxSupTmp.max.z);
        superficies.push({ nombre: obj.name, minX, maxX, minZ, maxZ, topY: _boxSupTmp.max.y });
      }
    } else if (obj.name === 'pedestal_telefono' || obj.name === 'buro_nocturno' || obj.name === 'base_buzon_nocturna' || obj.name === 'tarima_red') {
      _boxSupTmp.setFromObject(obj);
      if (Number.isFinite(_boxSupTmp.max.y)) {
        superficies.push({
          nombre: obj.name,
          minX: _boxSupTmp.min.x,
          maxX: _boxSupTmp.max.x,
          minZ: _boxSupTmp.min.z,
          maxZ: _boxSupTmp.max.z,
          topY: _boxSupTmp.max.y,
        });
      }
    } else if (obj.name === 'plataforma_estudio') {
      superficies.push({ nombre: 'plataforma_estudio', minX: -4.0, maxX: 4.0, minZ: -4.0, maxZ: 4.0, topY: 0.0 });
    } else if (obj.name === 'escenario_sala_nocturna' || obj.name === 'escenario_cuarto_madrugada') {
      superficies.push({ nombre: 'piso_escenario', minX: -2.4, maxX: 2.4, minZ: -2.0, maxZ: 2.4, topY: 0.0 });
    } else if (NOMBRES_PROPS_APOYO.has(obj.name)) {
      props.push(obj);
    }
  });

  // Renderizar superficies reales proyectadas para elementsFromPoint.
  for (const s of superficies) {
    const rect = proyectarPlanoSuperiorRect(s.minX, s.maxX, s.topY, s.minZ, s.maxZ);
    if (!rect) continue;
    const div = document.createElement('div');
    div.dataset.vcSuperficie = s.nombre;
    Object.assign(div.style, {
      position: 'absolute',
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      pointerEvents: 'none',
      opacity: '1',
    });
    capaSuperficies.appendChild(div);
  }

  // Emitir data-vc-apoyo real en el punto inferior de cada prop apoyado (omite props en vuelo).
  const idsUsados = new Map();
  for (const p of props) {
    _boxTmp.setFromObject(p);
    if (!Number.isFinite(_boxTmp.min.y)) continue;
    _boxTmp.getCenter(_centroTmp);
    const enSuperficie = superficies.some(
      (s) => _centroTmp.x >= s.minX - 0.06 && _centroTmp.x <= s.maxX + 0.06
        && _centroTmp.z >= s.minZ - 0.06 && _centroTmp.z <= s.maxZ + 0.06
        && Math.abs(_boxTmp.min.y - s.topY) <= 0.045,
    );
    if (!enSuperficie) continue;
    const pt = proyectarPunto(_centroTmp.x, _boxTmp.min.y, _centroTmp.z);
    if (!pt || pt.x < 4 || pt.x > ANCHO - 4 || pt.y < 4 || pt.y > ALTO - 4) continue;

    const n = (idsUsados.get(p.name) || 0) + 1;
    idsUsados.set(p.name, n);
    const div = document.createElement('div');
    div.dataset.vcApoyo = n > 1 ? `${p.name}_${n}` : p.name;
    Object.assign(div.style, {
      position: 'absolute',
      left: `${Math.round(pt.x - 4)}px`,
      top: `${Math.round(pt.y - 4)}px`,
      width: '8px',
      height: '8px',
      pointerEvents: 'none',
      opacity: '1',
    });
    capaMarcas.appendChild(div);
  }
}

function marcarBoca(nombre, personaje) {
  if (!personaje?.grupo || !visibleEnJerarquia(personaje.grupo)) return;
  camara.updateMatrixWorld(true);
  const nodo = personaje.partes?.cabeza || personaje.grupo;
  nodo.updateMatrixWorld(true);
  _boxTmp.setFromObject(nodo);
  if (!Number.isFinite(_boxTmp.min.y)) return;

  _boxTmp.getCenter(_centroTmp);
  _boxTmp.getSize(_tamTmp);
  // Si cayó al grupo completo, acotar verticalmente al área real de la cabeza.
  const yMin = personaje.partes?.cabeza ? _boxTmp.min.y : _boxTmp.max.y - _tamTmp.y * 0.24;
  const yMax = _boxTmp.max.y;
  const rx = Math.max(0.11, Math.min(0.22, _tamTmp.x * 0.42));
  const rz = Math.max(0.11, Math.min(0.22, _tamTmp.z * 0.42));

  let left = Infinity;
  let right = -Infinity;
  let top = Infinity;
  let bottom = -Infinity;
  let validos = 0;
  for (const dx of [-rx, rx]) {
    for (const dy of [yMin, yMax]) {
      for (const dz of [-rz, rz]) {
        const pt = proyectarPunto(_centroTmp.x + dx, dy, _centroTmp.z + dz);
        if (!pt) continue;
        validos += 1;
        left = Math.min(left, pt.x);
        right = Math.max(right, pt.x);
        top = Math.min(top, pt.y);
        bottom = Math.max(bottom, pt.y);
      }
    }
  }
  if (validos < 4) return;
  const ancho = Math.max(24, Math.min(340, Math.round(right - left)));
  const alto = Math.max(28, Math.min(380, Math.round(bottom - top)));
  const lx = Math.round(left);
  const ty = Math.round(top);
  if (lx + ancho < 0 || lx > ANCHO || ty + alto < 0 || ty > ALTO) return;

  const pDiv = document.createElement('div');
  pDiv.dataset.vcPersonaje = nombre;
  Object.assign(pDiv.style, {
    position: 'absolute',
    left: `${lx}px`,
    top: `${ty}px`,
    width: `${ancho}px`,
    height: `${alto}px`,
    pointerEvents: 'none',
    opacity: '1',
  });
  const rDiv = document.createElement('div');
  rDiv.dataset.vcRostro = nombre;
  Object.assign(rDiv.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: `${ancho}px`,
    height: `${alto}px`,
    pointerEvents: 'none',
    opacity: '1',
  });
  const bDiv = document.createElement('div');
  bDiv.dataset.vcBoca = nombre;
  Object.assign(bDiv.style, {
    position: 'absolute',
    left: `${Math.round(ancho * 0.28)}px`,
    top: `${Math.round(alto * 0.64)}px`,
    width: `${Math.round(ancho * 0.44)}px`,
    height: `${Math.round(alto * 0.18)}px`,
    pointerEvents: 'none',
    opacity: '1',
  });
  pDiv.appendChild(rDiv);
  pDiv.appendChild(bDiv);
  capaMarcas.appendChild(pDiv);
}

const camaraCine = crearCamaraCine({ camara, escena, renderer: renderizador });

const ctx = {
  escena,
  camara,
  renderizador,
  renderer: renderizador,
  contenedor,
  entorno,
  ancho: ANCHO,
  alto: ALTO,
  camaraCine,
  elenco: ELENCO_ESTILO,
  aplicarLook,
  rotulo: mostrarRotulo,
  destello: mostrarDestello,
  fijarPlano,
  marcarBoca,
  limpiarMarcas,
};

// Caché perezoso por beat para no instanciar todo al inicio.
const instancias = new Map();
let beatActivoId = null;

function resolverBeatPorTiempo(tGlobal) {
  const tiempos = window.__VIDEOCODE_AUDIO_TIEMPOS__;
  if (tiempos?.beats?.length) {
    const b = tiempos.beats.find((x) => tGlobal >= x.inicioSeg && tGlobal < x.inicioSeg + x.duracionSeg)
      || tiempos.beats[tiempos.beats.length - 1];
    const reg = REGISTRO_BEATS.find((r) => r.id === b.id) || REGISTRO_BEATS[REGISTRO_BEATS.length - 1];
    return {
      reg,
      tLocal: Math.max(0, tGlobal - b.inicioSeg),
      dur: Math.max(0.01, b.duracionSeg),
    };
  }

  let acum = 0;
  for (const reg of REGISTRO_BEATS) {
    if (tGlobal < acum + reg.duracionDefecto) {
      return { reg, tLocal: Math.max(0, tGlobal - acum), dur: reg.duracionDefecto };
    }
    acum += reg.duracionDefecto;
  }
  const ultimo = REGISTRO_BEATS[REGISTRO_BEATS.length - 1];
  return { reg: ultimo, tLocal: Math.max(0, Math.min(ultimo.duracionDefecto, tGlobal - (acum - ultimo.duracionDefecto))), dur: ultimo.duracionDefecto };
}

window.irAFrame = function irAFrame(frame, fps = 30) {
  const fpsVal = Math.max(1, Number(fps) || 30);
  const tGlobal = Math.max(0, Number(frame) || 0) / fpsVal;
  const { reg, tLocal, dur } = resolverBeatPorTiempo(tGlobal);

  if (beatActivoId !== reg.id) {
    if (beatActivoId && instancias.has(beatActivoId)) {
      escena.remove(instancias.get(beatActivoId).grupo);
    }
    if (!instancias.has(reg.id)) {
      instancias.set(reg.id, reg.crear(ctx));
    }
    escena.add(instancias.get(reg.id).grupo);
    beatActivoId = reg.id;
  }

  mostrarRotulo('');
  mostrarDestello(0);
  limpiarMarcas();

  const inst = instancias.get(reg.id);
  aplicarLook(inst.look || 'noir_electrico', { esEscenario: Boolean(inst.esEscenario) });
  inst.actualizar(tLocal, dur, Math.max(0, Math.min(1, tLocal / dur)), ctx);
  camara.updateMatrixWorld(true);
  recolectarSuperficiesYApoyos(inst.grupo);
  renderizador.render(escena, camara);
  return true;
};

// Primer render determinista y señal de listo.
window.irAFrame(18, 30);
window.__VIDEOCODE_LISTO__ = true;
