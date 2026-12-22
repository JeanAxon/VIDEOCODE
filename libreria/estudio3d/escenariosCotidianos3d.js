// Escenarios cotidianos 3D con texturas procedurales PBR, efectos volumétricos (god rays, halos, polvo/lluvia),
// 4 Looks Cinematográficos 3D y 8 Planos de Cámara 3D (@libreria/estudio3d/escenariosCotidianos3d.js).
// 100 % determinista (basado en crearRng y tiempo t). Calibrado a escala humana real (adulto ~1.85 u).
import * as THREE from 'three';
import { crearRng } from './nucleo.js';
import { crearMaterialEstilizado, crearTexturaPintada, agregarTinta } from './materiales3d.js';
import { crearDomoCielo3D } from './escenarios3d.js';

function crearCanvasTex(w, h, pintar, { repetir = [1, 1], srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  pintar(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repetir[0], repetir[1]);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Genera textura de halo radial suave para glow de farolas, ventanas y lámparas (AdditiveBlending). */
function crearTexturaHalo(colorCentro = '#fff7d6', colorBorde = '#ff9f43') {
  return crearCanvasTex(
    256,
    256,
    (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
      gr.addColorStop(0, colorCentro);
      gr.addColorStop(0.28, colorBorde);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    },
    { srgb: true }
  );
}

/** Genera textura de sombra de contacto suave para colocar bajo muebles, autos y personajes. */
export function crearSombraContacto3D({ radioX = 1.1, radioZ = 1.1, opacidad = 0.42 } = {}) {
  const tex = crearCanvasTex(
    128,
    128,
    (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
      gr.addColorStop(0, `rgba(10,12,24,${opacidad})`);
      gr.addColorStop(0.65, `rgba(10,12,24,${(opacidad * 0.45).toFixed(3)})`);
      gr.addColorStop(1, 'rgba(10,12,24,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    },
    { srgb: false }
  );
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radioX * 2, radioZ * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.012;
  return mesh;
}

/** Genera textura pintada de fachada arquitectónica con ladrillos/estuco, molduras y suciedad base. */
function crearTexturaFachada(colorBase, colorDetalle, semilla = 1) {
  const rng = crearRng(semilla * 97);
  return crearCanvasTex(
    512,
    512,
    (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, colorBase);
      gr.addColorStop(1, colorDetalle);
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);

      // Ladrillos / paneles sutiles con variación de tono
      const altoFila = 32;
      const anchoBloque = 64;
      for (let y = 0; y < h; y += altoFila) {
        const off = ((y / altoFila) % 2) * (anchoBloque / 2);
        for (let x = -anchoBloque; x < w + anchoBloque; x += anchoBloque) {
          const v = rng();
          g.fillStyle = v > 0.5 ? `rgba(255,248,230,${(0.03 + v * 0.05).toFixed(3)})` : `rgba(18,16,32,${(0.04 + (1 - v) * 0.06).toFixed(3)})`;
          g.fillRect(x + off + 2, y + 2, anchoBloque - 4, altoFila - 4);
        }
      }
      // Molduras horizontales entre pisos
      g.fillStyle = 'rgba(20,18,32,0.16)';
      for (let y = 128; y < h; y += 128) {
        g.fillRect(0, y, w, 6);
        g.fillStyle = 'rgba(255,250,235,0.16)';
        g.fillRect(0, y - 4, w, 4);
        g.fillStyle = 'rgba(20,18,32,0.16)';
      }
      // Sombreado ambiental cerca de la base
      const grBase = g.createLinearGradient(0, h * 0.72, 0, h);
      grBase.addColorStop(0, 'rgba(12,14,24,0)');
      grBase.addColorStop(1, 'rgba(12,14,24,0.34)');
      g.fillStyle = grBase;
      g.fillRect(0, h * 0.72, w, h * 0.28);
    },
    { repetir: [1, 1] }
  );
}

/** Genera textura de acera con losetas, juntas y textura mineral. */
function crearTexturaAcera(esNoche = false, semilla = 1) {
  const rng = crearRng(semilla * 43);
  return crearCanvasTex(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = esNoche ? '#384359' : '#c6cfd9';
      g.fillRect(0, 0, w, h);
      const paso = 64;
      for (let y = 0; y < h; y += paso) {
        for (let x = 0; x < w; x += paso) {
          const d = (rng() - 0.5) * 18;
          g.fillStyle = d > 0 ? `rgba(255,255,255,${(d / 260).toFixed(3)})` : `rgba(15,20,35,${(-d / 200).toFixed(3)})`;
          g.fillRect(x + 2, y + 2, paso - 4, paso - 4);
        }
      }
      g.strokeStyle = esNoche ? 'rgba(12,16,28,0.55)' : 'rgba(60,72,90,0.32)';
      g.lineWidth = 3;
      for (let i = 0; i <= w; i += paso) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke();
        g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke();
      }
    },
    { repetir: [6, 2] }
  );
}

/** Genera textura de pantalla de monitor con UI editorial real y reflejo diagonal. */
function crearTexturaMonitorUI() {
  return crearCanvasTex(512, 320, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#0f2744');
    gr.addColorStop(1, '#143c5e');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    // Barra superior UI
    g.fillStyle = '#1b4965';
    g.fillRect(0, 0, w, 36);
    for (let i = 0; i < 3; i += 1) {
      g.fillStyle = ['#ff5f56', '#ffbd2e', '#27c93f'][i];
      g.beginPath(); g.arc(24 + i * 20, 18, 6, 0, Math.PI * 2); g.fill();
    }
    // Tarjetas y gráfico de barras
    g.fillStyle = 'rgba(255,255,255,0.08)';
    g.fillRect(22, 54, 210, 240);
    g.fillRect(250, 54, 240, 114);
    g.fillRect(250, 182, 240, 112);
    const barras = [0.45, 0.72, 0.58, 0.92, 0.78];
    barras.forEach((b, i) => {
      g.fillStyle = i === 3 ? '#ffbe0b' : '#45e0ff';
      const bh = b * 150;
      g.fillRect(42 + i * 36, 265 - bh, 22, bh);
    });
    // Línea de tendencia
    g.strokeStyle = '#48e5c2';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(270, 145); g.lineTo(315, 118); g.lineTo(360, 128); g.lineTo(415, 84); g.lineTo(470, 74);
    g.stroke();
    // Reflejo de vidrio diagonal
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(180, 0); g.lineTo(60, h); g.lineTo(0, h); g.closePath(); g.fill();
  });
}

/** Genera textura de cuadro artístico pintado para paredes interiores. */
function crearTexturaCuadro(semilla = 1) {
  return crearCanvasTex(256, 192, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#f4a261');
    gr.addColorStop(0.55, '#e76f51');
    gr.addColorStop(1, '#264653');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff3c4';
    g.beginPath(); g.arc(w * 0.68, h * 0.34, 26, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2a9d8f';
    g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.38, h * 0.48); g.lineTo(w * 0.76, h); g.closePath(); g.fill();
    g.fillStyle = '#1d3557';
    g.beginPath(); g.moveTo(w * 0.35, h); g.lineTo(w * 0.78, h * 0.54); g.lineTo(w, h); g.closePath(); g.fill();
    if (semilla % 2 === 0) {
      g.fillStyle = 'rgba(255,255,255,0.22)';
      g.fillRect(16, 16, w - 32, 8);
    }
  });
}

/**
 * Efectos volumétricos y partículas atmosféricas 3D deterministas:
 * - `'polvo_dorado'`: motas luminosas flotantes + haces de luz suaves (god rays)
 * - `'lluvia_neon'`: lluvia 3D inclinada + reflejos brillantes
 * - `'estudio_bokeh'`: partículas bokeh flotantes cálidas/frías
 */
export function crearEfectosAtmosfera3D({
  tipo = 'polvo_dorado',
  cantidad = 46,
  area = [10, 6.5, 10],
  color = 0xffe49e,
  conRayos = true,
  semilla = 1,
} = {}) {
  const rng = crearRng(semilla * 131);
  const grupo = new THREE.Group();
  grupo.name = `efectos_atmosfera_3d_${tipo}`;

  const [ax, ay, az] = area;
  const esLluvia = tipo === 'lluvia_neon';
  const particulas = [];
  const geo = esLluvia ? new THREE.BoxGeometry(0.02, 0.55, 0.02) : new THREE.SphereGeometry(0.045, 8, 6);
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: esLluvia ? 0.55 : 0.75,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  for (let i = 0; i < cantidad; i += 1) {
    const m = new THREE.Mesh(geo, mat);
    const x0 = (rng() - 0.5) * ax;
    const y0 = 0.4 + rng() * ay;
    const z0 = (rng() - 0.5) * az;
    const vel = 0.6 + rng() * 0.9;
    const fase = rng() * Math.PI * 2;
    const esc = 0.6 + rng() * 1.1;
    m.position.set(x0, y0, z0);
    if (esLluvia) m.rotation.z = 0.16;
    else m.scale.setScalar(esc);
    grupo.add(m);
    particulas.push({ m, x0, y0, z0, vel, fase, esc });
  }

  // Haces de luz volumétricos (god rays 3D)
  const rayos = [];
  if (conRayos && !esLluvia) {
    const texRayo = crearCanvasTex(128, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, 'rgba(255,244,205,0.28)');
      gr.addColorStop(0.55, 'rgba(255,224,150,0.10)');
      gr.addColorStop(1, 'rgba(255,224,150,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    });
    const matRayo = new THREE.MeshBasicMaterial({
      map: texRayo,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    for (let i = 0; i < 3; i += 1) {
      const r = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 7.5), matRayo);
      r.position.set(-2.2 + i * 2.1, 3.6, -2.4 + i * 0.6);
      r.rotation.z = -0.32;
      grupo.add(r);
      rayos.push(r);
    }
  }

  return {
    grupo,
    actualizar(t = 0) {
      const ts = Number.isFinite(t) ? t : 0;
      for (let i = 0; i < particulas.length; i += 1) {
        const p = particulas[i];
        if (esLluvia) {
          const y = ((p.y0 - ts * 9.5 * p.vel) % ay + ay) % ay;
          const x = p.x0 - ((ts * 1.4 * p.vel) % 2.0);
          p.m.position.set(x, y, p.z0);
        } else {
          p.m.position.set(
            p.x0 + Math.sin(ts * 0.9 + p.fase) * 0.35,
            p.y0 + Math.cos(ts * 0.7 + p.fase) * 0.25,
            p.z0 + Math.sin(ts * 0.6 + p.fase * 1.3) * 0.25
          );
          const s = p.esc * (0.75 + 0.35 * Math.sin(ts * 2.4 + p.fase));
          p.m.scale.setScalar(s);
        }
      }
      for (let i = 0; i < rayos.length; i += 1) {
        rayos[i].rotation.z = -0.32 + Math.sin(ts * 0.45 + i) * 0.03;
      }
    },
  };
}

/**
 * 4 Looks de iluminación cinematográfica 3D (key cálida + fill frío + rim light trasero vibrante + niebla).
 */
export const LOOKS_CINE_3D = Object.freeze({
  pixar_dorado: Object.freeze({
    fondoHex: 0xf4c794,
    nieblaHex: 0xf4c794,
    nieblaCerca: 18,
    nieblaLejos: 72,
    keyColor: 0xffe4b0,
    keyInt: 1.85,
    keyPos: [8, 12, 9],
    hemiCielo: 0x9fd2f5,
    hemiSuelo: 0x7a5442,
    hemiInt: 0.78,
    rimColor: 0xffc66e,
    rimInt: 1.55,
    rimPos: [-7, 6, -9],
  }),
  noir_electrico: Object.freeze({
    fondoHex: 0x111a2e,
    nieblaHex: 0x142038,
    nieblaCerca: 14,
    nieblaLejos: 54,
    keyColor: 0xffb35c,
    keyInt: 1.75,
    keyPos: [6, 9, 8],
    hemiCielo: 0x3b63a8,
    hemiSuelo: 0x161826,
    hemiInt: 0.6,
    rimColor: 0x45e0ff,
    rimInt: 2.1,
    rimPos: [-7, 5.5, -8],
  }),
  estudio_vibrante: Object.freeze({
    fondoHex: 0x89c4f4,
    nieblaHex: 0xb6dbf7,
    nieblaCerca: 22,
    nieblaLejos: 80,
    keyColor: 0xfff8e6,
    keyInt: 1.7,
    keyPos: [7, 13, 10],
    hemiCielo: 0xd8f0ff,
    hemiSuelo: 0x628f68,
    hemiInt: 0.88,
    rimColor: 0xfff1a8,
    rimInt: 1.35,
    rimPos: [-8, 7, -8],
  }),
  alerta_dramatica: Object.freeze({
    fondoHex: 0x26121d,
    nieblaHex: 0x2d1522,
    nieblaCerca: 12,
    nieblaLejos: 48,
    keyColor: 0xff6b57,
    keyInt: 1.85,
    keyPos: [5, 10, 8],
    hemiCielo: 0x783a54,
    hemiSuelo: 0x1c0d14,
    hemiInt: 0.58,
    rimColor: 0xffd166,
    rimInt: 1.85,
    rimPos: [-6, 6, -7],
  }),
});

/**
 * Aplica un look de iluminación cinematográfica de 3 puntos (Key + Hemisphere + Rim) sobre `ctx.escena`,
 * activa sombras proyectadas suaves (`PCFSoftShadowMap`) y monta post-procesado óptico ligero opcional.
 */
export function aplicarLookCine3D(ctx, preset = 'pixar_dorado', { conSombras = true, conPostOptico = true } = {}) {
  const escena = ctx?.escena;
  if (!escena) return null;
  const cfg = LOOKS_CINE_3D[preset] || LOOKS_CINE_3D.pixar_dorado;

  escena.background = new THREE.Color(cfg.fondoHex);
  escena.fog = new THREE.Fog(cfg.nieblaHex, cfg.nieblaCerca, cfg.nieblaLejos);

  // Activar shadow maps suaves en el renderer si está disponible
  const renderer = ctx?.renderer || ctx?.renderizador;
  if (conSombras && renderer && renderer.shadowMap) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  let rig = escena.getObjectByName('__look_cine_3d__');
  if (!rig) {
    rig = new THREE.Group();
    rig.name = '__look_cine_3d__';
    const key = new THREE.DirectionalLight(cfg.keyColor, cfg.keyInt);
    key.name = 'key';
    const hemi = new THREE.HemisphereLight(cfg.hemiCielo, cfg.hemiSuelo, cfg.hemiInt);
    hemi.name = 'hemi';
    const rim = new THREE.DirectionalLight(cfg.rimColor, cfg.rimInt);
    rim.name = 'rim';
    rig.add(key, hemi, rim);
    escena.add(rig);
  }

  const key = rig.getObjectByName('key');
  const hemi = rig.getObjectByName('hemi');
  const rim = rig.getObjectByName('rim');

  if (key) {
    key.color.setHex(cfg.keyColor);
    key.intensity = cfg.keyInt;
    key.position.set(...cfg.keyPos);
    key.castShadow = Boolean(conSombras);
    if (conSombras && key.shadow) {
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 42;
      key.shadow.camera.left = -14;
      key.shadow.camera.right = 14;
      key.shadow.camera.top = 14;
      key.shadow.camera.bottom = -14;
      key.shadow.bias = -0.0005;
    }
  }
  if (hemi) { hemi.color.setHex(cfg.hemiCielo); hemi.groundColor.setHex(cfg.hemiSuelo); hemi.intensity = cfg.hemiInt; }
  if (rim) { rim.color.setHex(cfg.rimColor); rim.intensity = cfg.rimInt; rim.position.set(...cfg.rimPos); }

  if (conPostOptico) {
    aplicarPostOptico3D(ctx, preset);
  }

  return { rig, preset, cfg };
}

/**
 * Post-procesado óptico cinematográfico ligero sobre el lienzo 3D:
 * viñeta tintada + bloom suave direccional (`screen`) + color grading sin romper determinismo WebGL.
 */
export function aplicarPostOptico3D(ctx, preset = 'pixar_dorado', { intensidad = 1.0 } = {}) {
  if (typeof document === 'undefined') return null;
  const renderer = ctx?.renderer || ctx?.renderizador;
  const canvas = renderer?.domElement || document.querySelector('#app canvas');
  const contenedor = canvas?.parentElement || document.getElementById('app');
  if (!contenedor) return null;

  const estilos = {
    pixar_dorado: { filtro: 'contrast(1.06) saturate(1.14)', bloom: 'rgba(255,222,148,0.22)', vig: 'rgba(28,18,46,0.30)', pos: '82% 14%' },
    noir_electrico: { filtro: 'contrast(1.10) saturate(1.18)', bloom: 'rgba(69,224,255,0.18)', vig: 'rgba(8,14,32,0.42)', pos: '20% 18%' },
    estudio_vibrante: { filtro: 'contrast(1.05) saturate(1.12)', bloom: 'rgba(255,248,215,0.20)', vig: 'rgba(22,32,52,0.22)', pos: '18% 12%' },
    alerta_dramatica: { filtro: 'contrast(1.10) saturate(1.20)', bloom: 'rgba(255,115,92,0.22)', vig: 'rgba(24,8,18,0.44)', pos: '76% 16%' },
  };
  const cfg = estilos[preset] || estilos.pixar_dorado;
  if (canvas) canvas.style.filter = cfg.filtro;

  let capa = contenedor.querySelector('#vc-post-optico-3d');
  if (!capa) {
    capa = document.createElement('div');
    capa.id = 'vc-post-optico-3d';
    Object.assign(capa.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: '4500',
    });
    contenedor.appendChild(capa);
  }
  const op = Math.max(0, Math.min(1, Number(intensidad) || 1));
  capa.style.opacity = String(op);
  capa.style.background = `radial-gradient(circle at ${cfg.pos}, ${cfg.bloom} 0%, rgba(0,0,0,0) 56%), radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 54%, ${cfg.vig} 100%)`;
  return capa;
}

/**
 * 8 planos cinematográficos 3D listos para `planosCamara` de `componerEscena3D` (calibrados a 9:16).
 */
export const PLANOS_CINE_3D = Object.freeze([
  'PG_ESTABLECIMIENTO',
  'PM_ACCION',
  'PP_EMOCION',
  'OTS_CONFRONTACION',
  'CONTRAPICADO_HEROE',
  'HOLANDES_TENSION',
  'ORBITA_REVELACION',
  'DOLLY_ZOOM_SHOCK',
]);

/** Construye un descriptor de plano compatible con `planosCamara` de `componerEscena3D`. */
export function construirPlanoCine3D(
  tipo = 'PM_ACCION',
  { t0 = 0, t1 = 4.0, objetivo = [0, 1.35, 0], direccion = 1, distancia = null } = {}
) {
  const [ox, oy, oz] = objetivo;
  const d = Number(direccion) >= 0 ? 1 : -1;

  if (tipo === 'PG_ESTABLECIMIENTO') {
    const z = distancia ?? 10.5;
    return { t0, t1, tipo: 'deslizar', desdePos: [ox - 1.6 * d, oy + 2.2, oz + z], hastaPos: [ox + 0.8 * d, oy + 1.4, oz + z * 0.82], desdeObj: [ox, oy, oz], hastaObj: [ox, oy, oz], fov: 44 };
  }
  if (tipo === 'PP_EMOCION') {
    const z = distancia ?? 3.6;
    return { t0, t1, tipo: 'deslizar', desdePos: [ox + 0.35 * d, oy + 0.52, oz + z], hastaPos: [ox + 0.15 * d, oy + 0.56, oz + z * 0.84], desdeObj: [ox, oy + 0.45, oz], hastaObj: [ox, oy + 0.48, oz], fov: 38 };
  }
  if (tipo === 'OTS_CONFRONTACION') {
    const z = distancia ?? 4.8;
    return { t0, t1, tipo: 'deslizar', desdePos: [ox - 1.65 * d, oy + 0.45, oz + z], hastaPos: [ox - 1.25 * d, oy + 0.48, oz + z * 0.88], desdeObj: [ox + 0.45 * d, oy + 0.3, oz], hastaObj: [ox + 0.35 * d, oy + 0.35, oz], fov: 40 };
  }
  if (tipo === 'CONTRAPICADO_HEROE') {
    const z = distancia ?? 5.4;
    return { t0, t1, tipo: 'deslizar', desdePos: [ox - 0.6 * d, 0.55, oz + z], hastaPos: [ox + 0.4 * d, 0.85, oz + z * 0.86], desdeObj: [ox, oy + 0.55, oz], hastaObj: [ox, oy + 0.65, oz], fov: 46 };
  }
  if (tipo === 'HOLANDES_TENSION') {
    const z = distancia ?? 5.2;
    return { t0, t1, tipo: 'deslizar', desdePos: [ox - 0.5 * d, oy + 0.35, oz + z], hastaPos: [ox + 0.3 * d, oy + 0.45, oz + z * 0.82], desdeObj: [ox, oy + 0.2, oz], hastaObj: [ox, oy + 0.25, oz], roll: -0.09, fov: 42 };
  }
  if (tipo === 'ORBITA_REVELACION') {
    const radio = distancia ?? 6.2;
    return { t0, t1, tipo: 'orbita', centro: [ox, oy + 0.15, oz], radio, altura: oy + 1.1, anguloInicio: -0.55 * d, anguloFin: 0.45 * d, fov: 42 };
  }
  if (tipo === 'DOLLY_ZOOM_SHOCK') {
    const z = distancia ?? 5.8;
    return { t0, t1, tipo: 'deslizar', desdePos: [ox, oy + 0.3, oz + z], hastaPos: [ox, oy + 0.35, oz + z * 0.68], desdeObj: [ox, oy + 0.25, oz], hastaObj: [ox, oy + 0.25, oz], fov: 52 };
  }
  const z = distancia ?? 6.4;
  return { t0, t1, tipo: 'deslizar', desdePos: [ox - 0.9 * d, oy + 0.6, oz + z], hastaPos: [ox + 0.7 * d, oy + 0.7, oz + z * 0.9], desdeObj: [ox + 0.2 * d, oy + 0.15, oz], hastaObj: [ox + 0.2 * d, oy + 0.2, oz], fov: 42 };
}

/** 1. Escenario 3D habitable: Calle urbana texturizada con fachadas PBR, toldos, cornisas, halos, luces puntuales y atmósfera. */
export function crearEscenarioCalleUrbana3D({ modo = 'tarde', semilla = 1 } = {}) {
  const rng = crearRng(semilla * 31);
  const grupo = new THREE.Group();
  grupo.name = 'escenario_calle_urbana_3d';
  const esNoche = modo === 'noche';

  const domo = crearDomoCielo3D({ modo: esNoche ? 'noche' : modo === 'tarde' ? 'atardecer' : 'dia', semilla });
  grupo.add(domo);

  // Calzada con textura pintada + paso peatonal (cebra) + líneas amarillas
  const texAsfalto = crearTexturaPintada('asfalto', { colorBase: esNoche ? '#1a2236' : '#353d4f', semilla, repetir: [5, 4] });
  const calzada = new THREE.Mesh(
    new THREE.PlaneGeometry(44, 34),
    new THREE.MeshStandardMaterial({ map: texAsfalto, bumpMap: texAsfalto, bumpScale: 0.04, roughness: 0.88, metalness: 0.05 })
  );
  calzada.rotation.x = -Math.PI / 2;
  calzada.position.set(0, 0, 2);
  calzada.receiveShadow = true;
  grupo.add(calzada);

  const matLinea = crearMaterialEstilizado({ color: 0xffd166, emisivo: 0x664400, intensidadEmisivo: 0.35 });
  for (let x = -14; x <= 14; x += 4.2) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.03, 0.22), matLinea);
    l.position.set(x, 0.016, 2.2);
    grupo.add(l);
  }
  const matCebra = crearMaterialEstilizado({ color: esNoche ? 0x9aa8bf : 0xe8edf5, rugosidad: 0.9 });
  for (let i = 0; i < 4; i += 1) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.025, 2.6), matCebra);
    c.position.set(-4.6 + i * 0.9, 0.014, 0.9);
    grupo.add(c);
  }

  // Acera elevada con textura de losetas y bordillo
  const texAcera = crearTexturaAcera(esNoche, semilla);
  const acera = new THREE.Mesh(
    new THREE.BoxGeometry(44, 0.22, 8.2),
    new THREE.MeshStandardMaterial({ map: texAcera, bumpMap: texAcera, bumpScale: 0.03, roughness: 0.85 })
  );
  acera.position.set(0, 0.11, -4.4);
  acera.receiveShadow = true;
  grupo.add(acera);

  // Edificios con textura de ladrillo/estuco, cornisas, marcos de ventana, toldos y puertas
  const paresFachada = esNoche
    ? [['#2e4163', '#1c2840'], ['#3f476e', '#262b47'], ['#283a54', '#182436'], ['#4a3b5e', '#2c223b']]
    : [['#ebc698', '#c79b6b'], ['#e09f7d', '#b87658'], ['#a1c5de', '#769cb8'], ['#d4bae3', '#a68ab8']];
  const matCornisa = crearMaterialEstilizado({ color: esNoche ? 0x1b2438 : 0xf4ece1, rugosidad: 0.72 });
  const matMarcoVent = crearMaterialEstilizado({ color: 0x1b2230, rugosidad: 0.45 });
  const matVentLuz = crearMaterialEstilizado({ color: 0xffeaa8, emisivo: 0xffc652, intensidadEmisivo: esNoche ? 1.15 : 0.4 });
  const matVentOsc = crearMaterialEstilizado({ color: 0x2a4563, metalicidad: 0.35, rugosidad: 0.18 });
  const coloresToldo = [0xd94e41, 0x2a9d8f, 0xe9a03b, 0x4361ee];

  for (let i = 0; i < 6; i += 1) {
    const w = 3.5 + rng() * 1.3;
    const h = 5.8 + rng() * 4.8;
    const d = 3.4 + rng() * 1.1;
    const x = -11.5 + i * 4.6;
    const z = -9.1 - rng() * 1.8;
    const [colA, colB] = paresFachada[i % paresFachada.length];
    const texFach = crearTexturaFachada(colA, colB, semilla + i * 7);
    const matEd = new THREE.MeshStandardMaterial({ map: texFach, bumpMap: texFach, bumpScale: 0.05, roughness: 0.82 });
    const ed = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matEd);
    ed.position.set(x, h / 2, z);
    ed.castShadow = true;
    ed.receiveShadow = true;
    agregarTinta(ed, { color: 0x161926, grosor: 1.018, opacidad: 0.48 });
    grupo.add(ed);

    // Cornisa superior
    const cornisa = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, 0.28, d + 0.28), matCornisa);
    cornisa.position.set(x, h + 0.1, z);
    grupo.add(cornisa);

    // Puerta y toldo comercial en planta baja
    const puerta = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.85, 0.12), matMarcoVent);
    puerta.position.set(x, 1.05, z + d / 2 + 0.04);
    const toldo = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.68, 0.36, 0.72),
      crearMaterialEstilizado({ color: coloresToldo[i % coloresToldo.length], rugosidad: 0.78 })
    );
    toldo.position.set(x, 2.22, z + d / 2 + 0.32);
    toldo.rotation.x = 0.28;
    grupo.add(puerta, toldo);

    // Ventanas con marco 3D
    const filas = Math.min(4, Math.floor((h - 2.4) / 1.55));
    for (let f = 0; f < filas; f += 1) {
      for (let c = -1; c <= 1; c += 2) {
        const enc = esNoche ? rng() > 0.32 : rng() > 0.58;
        const vx = x + c * (w * 0.25);
        const vy = 3.1 + f * 1.48;
        const vz = z + d / 2 + 0.05;
        const marco = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.02, 0.08), matMarcoVent);
        marco.position.set(vx, vy, vz);
        const cristal = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.86, 0.11), enc ? matVentLuz : matVentOsc);
        cristal.position.set(vx, vy, vz + 0.02);
        grupo.add(marco, cristal);
      }
    }
  }

  // Farolas urbanas con halo aditivo, cono volumétrico y luz puntual cálida real
  const matPoste = crearMaterialEstilizado({ color: 0x1e2536, metalicidad: 0.45, rugosidad: 0.4 });
  const matFoco = crearMaterialEstilizado({ color: 0xfff8dc, emisivo: 0xffd166, intensidadEmisivo: esNoche ? 1.8 : 0.75 });
  const texHalo = crearTexturaHalo('#fff9e0', esNoche ? '#ffae42' : '#ffd88a');
  const matCono = new THREE.MeshBasicMaterial({
    color: esNoche ? 0xffcf70 : 0xffe8b0,
    transparent: true,
    opacity: esNoche ? 0.14 : 0.07,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  for (const fx of [-4.2, 4.2]) {
    const dir = fx < 0 ? 1 : -1;
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 4.4, 12), matPoste);
    poste.position.set(fx, 2.2, -2.4);
    const brazo = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.1), matPoste);
    brazo.position.set(fx + dir * 0.42, 4.35, -2.4);
    const focoX = fx + dir * 0.82;
    const foco = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), matFoco);
    foco.position.set(focoX, 4.22, -2.4);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: esNoche ? 0.95 : 0.55 }));
    halo.position.set(focoX, 4.22, -2.4);
    halo.scale.set(2.4, 2.4, 1);
    const cono = new THREE.Mesh(new THREE.ConeGeometry(1.55, 4.1, 16, 1, true), matCono);
    cono.position.set(focoX, 2.15, -2.4);
    grupo.add(poste, brazo, foco, halo, cono);

    if (esNoche) {
      const pt = new THREE.PointLight(0xffc970, 2.2, 9.5, 1.6);
      pt.position.set(focoX, 4.0, -2.2);
      grupo.add(pt);
    }
  }

  // Efectos atmosféricos 3D (lluvia neón en noche o polvo dorado + god rays en tarde/día)
  const fx = crearEfectosAtmosfera3D({
    tipo: esNoche ? 'lluvia_neon' : 'polvo_dorado',
    cantidad: esNoche ? 54 : 36,
    color: esNoche ? 0x8be9fd : 0xffe49e,
    conRayos: !esNoche,
    semilla,
  });
  grupo.add(fx.grupo);

  return {
    grupo,
    tipo: 'calle_urbana_3d',
    fx,
    actualizar(t = 0) {
      fx.actualizar(t);
    },
  };
}

/** 2. Escenario 3D habitable: Oficina con texturas PBR, monitor con dashboard UI, cuadro, planta y haces de luz. */
export function crearEscenarioOficina3D({ semilla = 2 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'escenario_oficina_3d';

  const texMadera = crearTexturaPintada('madera', { colorBase: '#9b6a44', semilla, repetir: [3, 3] });
  const piso = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshStandardMaterial({ map: texMadera, bumpMap: texMadera, bumpScale: 0.03, roughness: 0.72 })
  );
  piso.rotation.x = -Math.PI / 2;
  piso.receiveShadow = true;
  grupo.add(piso);

  // Pared con textura de estuco cálido + zócalo de madera
  const texPared = crearTexturaFachada('#ebe3d7', '#d8cdbc', semilla + 5);
  const pared = new THREE.Mesh(
    new THREE.BoxGeometry(22, 9, 0.4),
    new THREE.MeshStandardMaterial({ map: texPared, bumpMap: texPared, bumpScale: 0.02, roughness: 0.88 })
  );
  pared.position.set(0, 4.5, -5.5);
  grupo.add(pared);

  const zocalo = new THREE.Mesh(new THREE.BoxGeometry(22, 0.26, 0.46), crearMaterialEstilizado({ color: 0x5c4230 }));
  zocalo.position.set(0, 0.13, -5.45);
  grupo.add(zocalo);

  // Ventanal con marco, parteluces y cielo degradado pintado
  const texVent = crearCanvasTex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#62b6e8');
    gr.addColorStop(0.68, '#bfe3f7');
    gr.addColorStop(1, '#ffe5b8');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(42,68,99,0.28)';
    g.fillRect(20, 150, 50, 110); g.fillRect(85, 120, 62, 140); g.fillRect(165, 140, 55, 120);
  });
  const matMarco = crearMaterialEstilizado({ color: 0x243042, metalicidad: 0.25, rugosidad: 0.45 });
  const ventana = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 3.6, 0.12),
    new THREE.MeshBasicMaterial({ map: texVent })
  );
  ventana.position.set(-0.4, 4.2, -5.28);
  grupo.add(ventana);

  const mSup = new THREE.Mesh(new THREE.BoxGeometry(6.7, 0.18, 0.22), matMarco); mSup.position.set(-0.4, 6.02, -5.22);
  const mInf = new THREE.Mesh(new THREE.BoxGeometry(6.7, 0.18, 0.22), matMarco); mInf.position.set(-0.4, 2.38, -5.22);
  const mIzq = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.8, 0.22), matMarco); mIzq.position.set(-3.65, 4.2, -5.22);
  const mDer = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.8, 0.22), matMarco); mDer.position.set(2.85, 4.2, -5.22);
  const mCentV = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.6, 0.18), matMarco); mCentV.position.set(-0.4, 4.2, -5.22);
  const mCentH = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.12, 0.18), matMarco); mCentH.position.set(-0.4, 4.2, -5.22);
  grupo.add(mSup, mInf, mIzq, mDer, mCentV, mCentH);

  // Cuadro enmarcado y estantería con libros 3D
  const cuadro = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.32, 0.08), matMarco);
  cuadro.position.set(4.1, 4.5, -5.24);
  const lienzo = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.14), new THREE.MeshBasicMaterial({ map: crearTexturaCuadro(semilla) }));
  lienzo.position.set(4.1, 4.5, -5.19);
  grupo.add(cuadro, lienzo);

  const estante = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.9, 0.65), new THREE.MeshStandardMaterial({ map: texMadera, roughness: 0.72 }));
  estante.position.set(4.1, 1.45, -4.9);
  grupo.add(estante);
  const colLibros = [0xd95d39, 0x2ec4b6, 0xffbe0b, 0x3a86ff];
  for (let i = 0; i < 4; i += 1) {
    const libro = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, 0.45), crearMaterialEstilizado({ color: colLibros[i] }));
    libro.position.set(3.45 + i * 0.42, 2.4, -4.7);
    grupo.add(libro);
  }

  // Escritorio 3D texturizado con sombra de contacto + monitor con dashboard UI real + taza
  const tablero = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.14, 1.55),
    new THREE.MeshStandardMaterial({ map: texMadera, bumpMap: texMadera, bumpScale: 0.02, roughness: 0.62 })
  );
  tablero.position.set(0, 0.78, -2.1);
  tablero.castShadow = true;
  tablero.receiveShadow = true;
  agregarTinta(tablero, { color: 0x1c1824, grosor: 1.015, opacidad: 0.45 });
  const sombraEsc = crearSombraContacto3D({ radioX: 2.1, radioZ: 1.0, opacidad: 0.36 });
  sombraEsc.position.set(0, 0.012, -2.1);
  grupo.add(tablero, sombraEsc);
  for (const px of [-1.65, 1.65]) {
    for (const pz of [-2.72, -1.48]) {
      const pata = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.78, 0.11), matMarco);
      pata.position.set(px, 0.39, pz);
      grupo.add(pata);
    }
  }

  // Monitor con pantalla UI pintada y halo suave
  const monitor = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.8, 0.08), matMarco);
  monitor.position.set(0.85, 1.42, -2.25);
  const pantalla = new THREE.Mesh(
    new THREE.PlaneGeometry(1.16, 0.68),
    new THREE.MeshBasicMaterial({ map: crearTexturaMonitorUI() })
  );
  pantalla.position.set(0.85, 1.42, -2.2);
  const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.32, 10), matMarco);
  pie.position.set(0.85, 0.96, -2.25);
  // Taza de café sobre escritorio
  const taza = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.18, 12), crearMaterialEstilizado({ color: 0xf4a261 }));
  taza.position.set(-0.95, 0.94, -1.8);
  grupo.add(monitor, pantalla, pie, taza);

  // Planta 3D en maceta a la izquierda
  const maceta = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.56, 12), crearMaterialEstilizado({ color: 0xc96a42 }));
  maceta.position.set(-2.65, 0.28, -3.5);
  grupo.add(maceta);
  const matHoja = crearMaterialEstilizado({ color: 0x2d8a5e, rugosidad: 0.72 });
  for (let i = 0; i < 5; i += 1) {
    const ang = (i / 5) * Math.PI * 2;
    const hoja = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), matHoja);
    hoja.scale.set(0.65, 1.45, 0.35);
    hoja.position.set(-2.65 + Math.cos(ang) * 0.22, 0.82 + (i % 2) * 0.16, -3.5 + Math.sin(ang) * 0.22);
    hoja.rotation.z = Math.cos(ang) * 0.45;
    grupo.add(hoja);
  }

  // Haces de luz solar entrando por la ventana + polvo flotante
  const fx = crearEfectosAtmosfera3D({ tipo: 'polvo_dorado', cantidad: 34, area: [8, 5.5, 6], color: 0xfff0be, conRayos: true, semilla });
  grupo.add(fx.grupo);

  return {
    grupo,
    tipo: 'oficina_3d',
    fx,
    actualizar(t = 0) {
      fx.actualizar(t);
    },
  };
}

/** 3. Escenario 3D habitable: Sala de hogar texturizada con sofá, cojines, cuadro, lámpara con halo y luz cálida. */
export function crearEscenarioSalaHogar3D({ semilla = 3 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'escenario_sala_hogar_3d';

  const texMadera = crearTexturaPintada('madera', { colorBase: '#8c5d3c', semilla, repetir: [3, 3] });
  const piso = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshStandardMaterial({ map: texMadera, bumpMap: texMadera, bumpScale: 0.03, roughness: 0.78 })
  );
  piso.rotation.x = -Math.PI / 2;
  piso.receiveShadow = true;
  grupo.add(piso);

  const texPared = crearTexturaFachada('#f5e6d3', '#e2cdb3', semilla + 11);
  const pared = new THREE.Mesh(new THREE.BoxGeometry(22, 9, 0.4), new THREE.MeshStandardMaterial({ map: texPared, roughness: 0.88 }));
  pared.position.set(0, 4.5, -5.2);
  grupo.add(pared);

  const alfombra = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.04, 3.8), crearMaterialEstilizado({ color: 0x2c7873, rugosidad: 0.95 }));
  alfombra.position.set(0, 0.02, -0.8);
  grupo.add(alfombra);

  // Sofá 3D estilizado + cojines + sombra de contacto
  const matSofa = crearMaterialEstilizado({ color: 0xd9683b, rugosidad: 0.85 });
  const baseSofa = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.46, 1.15), matSofa); baseSofa.position.set(0, 0.23, -3.1);
  const respaldo = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.65, 0.28), matSofa); respaldo.position.set(0, 0.68, -3.56);
  const brazoIzq = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.66, 1.15), matSofa); brazoIzq.position.set(-1.58, 0.36, -3.1);
  const brazoDer = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.66, 1.15), matSofa); brazoDer.position.set(1.58, 0.36, -3.1);
  const cojinA = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.18), crearMaterialEstilizado({ color: 0xffd166 }));
  cojinA.position.set(-0.95, 0.62, -3.28); cojinA.rotation.z = 0.15;
  const cojinB = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.18), crearMaterialEstilizado({ color: 0x2ec4b6 }));
  cojinB.position.set(0.95, 0.62, -3.28); cojinB.rotation.z = -0.15;
  const sombraSofa = crearSombraContacto3D({ radioX: 1.9, radioZ: 0.85, opacidad: 0.38 });
  sombraSofa.position.set(0, 0.015, -3.1);
  grupo.add(baseSofa, respaldo, brazoIzq, brazoDer, cojinA, cojinB, sombraSofa);

  // Cuadro artístico sobre el sofá
  const cuadro = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.45, 0.08), crearMaterialEstilizado({ color: 0x3a2a24 }));
  cuadro.position.set(0, 2.45, -4.96);
  const lienzo = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.25), new THREE.MeshBasicMaterial({ map: crearTexturaCuadro(semilla + 1) }));
  lienzo.position.set(0, 2.45, -4.91);
  grupo.add(cuadro, lienzo);

  // Lámpara de pie cálida con halo y PointLight real
  const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.2, 8), crearMaterialEstilizado({ color: 0x262124 }));
  palo.position.set(2.35, 1.1, -3.2);
  const pantallaLamp = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.52, 16, 1, true),
    crearMaterialEstilizado({ color: 0xffe6a3, emisivo: 0xffc864, intensidadEmisivo: 1.0, lado: THREE.DoubleSide })
  );
  pantallaLamp.position.set(2.35, 2.22, -3.2);
  const haloLamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: crearTexturaHalo('#fff9df', '#ffbd59'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85 }));
  haloLamp.position.set(2.35, 2.15, -3.15);
  haloLamp.scale.set(2.2, 2.2, 1);
  const luzLamp = new THREE.PointLight(0xffcf77, 2.0, 8.5, 1.5);
  luzLamp.position.set(2.35, 2.05, -2.9);
  grupo.add(palo, pantallaLamp, haloLamp, luzLamp);

  const fx = crearEfectosAtmosfera3D({ tipo: 'polvo_dorado', cantidad: 30, area: [8, 5, 6], color: 0xffe4a0, conRayos: true, semilla });
  grupo.add(fx.grupo);

  return {
    grupo,
    tipo: 'sala_hogar_3d',
    fx,
    actualizar(t = 0) {
      fx.actualizar(t);
    },
  };
}
