// Iluminación cinematográfica, cielos pintados, terrenos, vegetación y arquitectura de feria 3D.
import * as THREE from 'three';
import { crearTexturaLienzo } from '@libreria/texturasCanvas.js';
import { crearRng, oscilar } from './nucleo.js';
import { crearMaterialEstilizado, crearTexturaPintada, agregarTinta, PALETAS_3D } from './materiales3d.js';

function colorAHexCss(valor, respaldo = '#ffffff') {
  if (typeof valor === 'string') return valor;
  if (typeof valor === 'number' && Number.isFinite(valor)) {
    return '#' + (valor >>> 0).toString(16).padStart(6, '0').slice(-6);
  }
  return respaldo;
}

function matEstilizadoSeguro(opciones = {}) {
  try {
    if (typeof crearMaterialEstilizado === 'function') {
      const m = crearMaterialEstilizado(opciones);
      if (m) return m;
    }
  } catch (_) {
    // Respaldo estándar calibrado si cambia alguna opción
  }
  return new THREE.MeshStandardMaterial({
    color: opciones.color ?? 0xffffff,
    map: opciones.map ?? null,
    roughness: opciones.roughness ?? 0.72,
    metalness: opciones.metalness ?? 0.05,
    emissive: opciones.emissive ?? 0x000000,
    emissiveIntensity: opciones.emissiveIntensity ?? 0,
    side: opciones.side ?? THREE.FrontSide,
    transparent: Boolean(opciones.transparent),
    opacity: opciones.opacity ?? 1,
    flatShading: Boolean(opciones.flatShading),
  });
}

function tintaSegura(malla, opciones = {}) {
  try {
    if (typeof agregarTinta === 'function') {
      return agregarTinta(malla, opciones);
    }
  } catch (_) {
    // Si falla el helper externo, la malla sigue siendo válida sin lanzar
  }
  return malla;
}

const PRESETS_ILUMINACION = {
  dia_soleado: {
    fondo: 0x87c8f8,
    nieblaColor: 0xc8e7ff,
    nieblaCerca: 48,
    nieblaLejos: 185,
    solColor: 0xfff3d4,
    solIntensidad: 1.95,
    solPos: [26, 44, 22],
    hemiCielo: 0x9fd8ff,
    hemiSuelo: 0x62824d,
    hemiIntensidad: 0.88,
    recorteColor: 0xffe8b6,
    recorteIntensidad: 0.72,
    recortePos: [-24, 18, -26],
  },
  noche_lunar: {
    fondo: 0x0c142c,
    nieblaColor: 0x132042,
    nieblaCerca: 34,
    nieblaLejos: 150,
    solColor: 0xa7ccff,
    solIntensidad: 1.08,
    solPos: [-24, 38, -20],
    hemiCielo: 0x35508c,
    hemiSuelo: 0x141a2b,
    hemiIntensidad: 0.58,
    recorteColor: 0x68bdff,
    recorteIntensidad: 0.95,
    recortePos: [22, 14, -22],
  },
  atardecer: {
    fondo: 0xf1946b,
    nieblaColor: 0xf4ae85,
    nieblaCerca: 40,
    nieblaLejos: 165,
    solColor: 0xffaa5c,
    solIntensidad: 2.15,
    solPos: [-36, 15, -18],
    hemiCielo: 0xffc39e,
    hemiSuelo: 0x573a50,
    hemiIntensidad: 0.85,
    recorteColor: 0xffd28a,
    recorteIntensidad: 1.05,
    recortePos: [24, 16, 20],
  },
  interior_taller: {
    fondo: 0x26201c,
    nieblaColor: 0x2e2621,
    nieblaCerca: 22,
    nieblaLejos: 96,
    solColor: 0xffe0b2,
    solIntensidad: 1.65,
    solPos: [12, 24, 14],
    hemiCielo: 0xdcc5a4,
    hemiSuelo: 0x3a2e28,
    hemiIntensidad: 0.76,
    recorteColor: 0x8dbce8,
    recorteIntensidad: 0.88,
    recortePos: [-16, 12, -16],
  },
  estudio_limpio: {
    fondo: 0xeaf0f6,
    nieblaColor: 0xeaf0f6,
    nieblaCerca: 65,
    nieblaLejos: 230,
    solColor: 0xffffff,
    solIntensidad: 1.75,
    solPos: [20, 34, 24],
    hemiCielo: 0xffffff,
    hemiSuelo: 0xb7c4d6,
    hemiIntensidad: 0.96,
    recorteColor: 0xd8ecff,
    recorteIntensidad: 0.8,
    recortePos: [-22, 18, -20],
  },
};

/**
 * Configura iluminación de estudio de 3 puntos (sol/clave, hemisférica y luz de recorte),
 * fondo y niebla atmosférica de forma determinista según el preset.
 *
 * @param {object} ctx Contexto 3D con `scene` (o `escena`).
 * @param {'dia_soleado'|'noche_lunar'|'atardecer'|'interior_taller'|'estudio_limpio'} [preset='dia_soleado']
 */
export function aplicarIluminacionCine(ctx, preset = 'dia_soleado') {
  const escena = ctx?.scene || ctx?.escena;
  if (!escena) return null;

  const cfg = PRESETS_ILUMINACION[preset] || PRESETS_ILUMINACION.dia_soleado;

  escena.background = new THREE.Color(cfg.fondo);
  escena.fog = new THREE.Fog(cfg.nieblaColor, cfg.nieblaCerca, cfg.nieblaLejos);

  // Luz principal (sol / clave)
  let luzSol = ctx.luzSol || escena.getObjectByName('estudio3d_luzSol');
  if (!luzSol) {
    luzSol = new THREE.DirectionalLight(cfg.solColor, cfg.solIntensidad);
    luzSol.name = 'estudio3d_luzSol';
    luzSol.castShadow = true;
    luzSol.shadow.mapSize.set(2048, 2048);
    luzSol.shadow.camera.near = 2;
    luzSol.shadow.camera.far = 140;
    luzSol.shadow.camera.left = -36;
    luzSol.shadow.camera.right = 36;
    luzSol.shadow.camera.top = 36;
    luzSol.shadow.camera.bottom = -36;
    luzSol.shadow.bias = -0.0005;
    escena.add(luzSol);
  }
  luzSol.color.setHex(cfg.solColor);
  luzSol.intensity = cfg.solIntensidad;
  luzSol.position.set(cfg.solPos[0], cfg.solPos[1], cfg.solPos[2]);

  // Luz hemisférica ambiental
  let luzHemi = ctx.luzHemi || escena.getObjectByName('estudio3d_luzHemi');
  if (!luzHemi) {
    luzHemi = new THREE.HemisphereLight(cfg.hemiCielo, cfg.hemiSuelo, cfg.hemiIntensidad);
    luzHemi.name = 'estudio3d_luzHemi';
    escena.add(luzHemi);
  }
  luzHemi.color.setHex(cfg.hemiCielo);
  luzHemi.groundColor.setHex(cfg.hemiSuelo);
  luzHemi.intensity = cfg.hemiIntensidad;

  // Luz de recorte (rim light) para separar siluetas del fondo
  let luzRecorte = ctx.luzRecorte || escena.getObjectByName('estudio3d_luzRecorte');
  if (!luzRecorte) {
    luzRecorte = new THREE.DirectionalLight(cfg.recorteColor, cfg.recorteIntensidad);
    luzRecorte.name = 'estudio3d_luzRecorte';
    escena.add(luzRecorte);
  }
  luzRecorte.color.setHex(cfg.recorteColor);
  luzRecorte.intensity = cfg.recorteIntensidad;
  luzRecorte.position.set(cfg.recortePos[0], cfg.recortePos[1], cfg.recortePos[2]);

  ctx.luzSol = luzSol;
  ctx.luzHemi = luzHemi;
  ctx.luzRecorte = luzRecorte;
  ctx.presetIluminacion = preset;

  return { luzSol, luzHemi, luzRecorte, preset };
}

function pintarTexturaCielo(modo, semilla) {
  const rng = crearRng(semilla * 97 + (modo === 'noche' ? 31 : modo === 'atardecer' ? 53 : 11));
  return crearTexturaLienzo(1024, 512, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h);
    if (modo === 'noche') {
      grad.addColorStop(0.0, '#070c1f');
      grad.addColorStop(0.38, '#101d42');
      grad.addColorStop(0.56, '#1f3566');
      grad.addColorStop(0.74, '#13203d');
      grad.addColorStop(1.0, '#090e1c');
    } else if (modo === 'atardecer') {
      grad.addColorStop(0.0, '#2c3e75');
      grad.addColorStop(0.28, '#8a4c78');
      grad.addColorStop(0.47, '#eb7a59');
      grad.addColorStop(0.58, '#ffd089');
      grad.addColorStop(0.75, '#e89b6d');
      grad.addColorStop(1.0, '#5a3a4a');
    } else if (modo === 'estudio') {
      grad.addColorStop(0.0, '#d5e2f0');
      grad.addColorStop(0.5, '#eef3f8');
      grad.addColorStop(1.0, '#dce5ef');
    } else {
      grad.addColorStop(0.0, '#3a8ee6');
      grad.addColorStop(0.32, '#73bef7');
      grad.addColorStop(0.54, '#c7e9ff');
      grad.addColorStop(0.66, '#e6f5ff');
      grad.addColorStop(1.0, '#85b37c');
    }
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);

    // Campo de estrellas y sutil vía láctea en modo noche
    if (modo === 'noche') {
      const neb = c.createLinearGradient(0, h * 0.08, w, h * 0.42);
      neb.addColorStop(0, 'rgba(92, 138, 224, 0)');
      neb.addColorStop(0.5, 'rgba(122, 168, 255, 0.14)');
      neb.addColorStop(1, 'rgba(92, 138, 224, 0)');
      c.fillStyle = neb;
      c.fillRect(0, 0, w, h * 0.52);

      for (let i = 0; i < 260; i += 1) {
        const sx = rng() * w;
        const sy = rng() * h * 0.5;
        const radio = 0.6 + rng() * 1.9;
        const alfa = 0.35 + rng() * 0.65;
        c.fillStyle = i % 7 === 0 ? `rgba(255, 241, 198, ${alfa})` : `rgba(225, 240, 255, ${alfa})`;
        c.beginPath();
        c.arc(sx, sy, radio, 0, Math.PI * 2);
        c.fill();
      }
    }

    // Nubes pintadas suaves en el hemisferio superior
    if (modo !== 'estudio') {
      const cantidadNubes = modo === 'noche' ? 14 : 22;
      for (let i = 0; i < cantidadNubes; i += 1) {
        const cx = rng() * w;
        const cy = h * (0.24 + rng() * 0.25);
        const escalaN = 0.65 + rng() * 1.1;
        const bolitas = 4 + Math.floor(rng() * 4);
        const colorSombra =
          modo === 'noche'
            ? 'rgba(28, 45, 86, 0.32)'
            : modo === 'atardecer'
              ? 'rgba(181, 88, 102, 0.38)'
              : 'rgba(148, 189, 224, 0.34)';
        const colorLuz =
          modo === 'noche'
            ? 'rgba(142, 178, 232, 0.22)'
            : modo === 'atardecer'
              ? 'rgba(255, 222, 173, 0.68)'
              : 'rgba(255, 255, 255, 0.78)';

        for (let b = 0; b < bolitas; b += 1) {
          const dx = (b - (bolitas - 1) * 0.5) * 26 * escalaN + (rng() - 0.5) * 10;
          const dy = (rng() - 0.5) * 10 * escalaN;
          const rx = (22 + rng() * 24) * escalaN;
          const ry = (11 + rng() * 11) * escalaN;

          c.fillStyle = colorSombra;
          c.beginPath();
          c.ellipse(cx + dx, cy + dy + 5 * escalaN, rx * 1.02, ry * 0.85, 0, 0, Math.PI * 2);
          c.fill();

          c.fillStyle = colorLuz;
          c.beginPath();
          c.ellipse(cx + dx, cy + dy, rx, ry, 0, 0, Math.PI * 2);
          c.fill();
        }
      }
    }
  });
}

function pintarTexturaHalo(colorCentro, colorBorde) {
  return crearTexturaLienzo(256, 256, (c, w, h) => {
    const g = c.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.5);
    g.addColorStop(0.0, colorCentro);
    g.addColorStop(0.35, colorBorde);
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
}

/**
 * Crea un domo esférico de cielo pintado con nubes suaves, estrellas opcionales,
 * sol o luna con halo radial y nubes 3D de paralaje.
 *
 * @param {{ modo?: 'dia'|'noche'|'atardecer'|'estudio', semilla?: number }} [opciones]
 */
export function crearDomoCielo3D({ modo = 'dia', semilla = 1 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'estudio3d_domoCielo';

  const geoDomo = new THREE.SphereGeometry(165, 32, 24);
  const matDomo = new THREE.MeshBasicMaterial({
    map: pintarTexturaCielo(modo, semilla),
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const mallaDomo = new THREE.Mesh(geoDomo, matDomo);
  grupo.add(mallaDomo);

  // Astro (Sol o Luna) + Halo radial
  const astroGrupo = new THREE.Group();
  const geoAstro = new THREE.SphereGeometry(6.2, 20, 16);
  const matAstro = new THREE.MeshBasicMaterial({ color: 0xfff7d6, fog: false });
  const mallaAstro = new THREE.Mesh(geoAstro, matAstro);
  astroGrupo.add(mallaAstro);

  const geoHalo = new THREE.PlaneGeometry(36, 36);
  const matHalo = new THREE.MeshBasicMaterial({
    map: pintarTexturaHalo('rgba(255,248,214,0.85)', 'rgba(255,220,140,0.28)'),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const mallaHalo = new THREE.Mesh(geoHalo, matHalo);
  astroGrupo.add(mallaHalo);
  grupo.add(astroGrupo);

  // Anillo de nubes 3D suaves para profundidad real en cámara
  const nubes3D = new THREE.Group();
  const rng = crearRng(semilla * 131 + 7);
  const matNube3D = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0.0,
    transparent: true,
    opacity: 0.92,
  });
  const geoBolaNube = new THREE.SphereGeometry(1, 12, 10);

  for (let i = 0; i < 10; i += 1) {
    const nube = new THREE.Group();
    const ang = (i / 10) * Math.PI * 2 + rng() * 0.4;
    const dist = 68 + rng() * 36;
    const alt = 28 + rng() * 18;
    nube.position.set(Math.cos(ang) * dist, alt, Math.sin(ang) * dist);
    nube.userData = { angBase: ang, dist, alt, vel: 0.008 + rng() * 0.008 };

    const puffs = 3 + Math.floor(rng() * 3);
    for (let j = 0; j < puffs; j += 1) {
      const m = new THREE.Mesh(geoBolaNube, matNube3D);
      const sx = 3.2 + rng() * 2.8;
      const sy = 1.6 + rng() * 1.4;
      const sz = 2.4 + rng() * 2.0;
      m.scale.set(sx, sy, sz);
      m.position.set((j - (puffs - 1) * 0.5) * 3.2, (rng() - 0.5) * 1.1, (rng() - 0.5) * 1.4);
      nube.add(m);
    }
    nubes3D.add(nube);
  }
  grupo.add(nubes3D);

  function configurarAstro(modoActual) {
    if (modoActual === 'estudio') {
      astroGrupo.visible = false;
      nubes3D.visible = false;
      return;
    }
    astroGrupo.visible = true;
    nubes3D.visible = true;

    if (modoActual === 'noche') {
      astroGrupo.position.set(-54, 62, -78);
      matAstro.color.setHex(0xeaf2ff);
      matHalo.map = pintarTexturaHalo('rgba(205,228,255,0.72)', 'rgba(118,168,255,0.22)');
      matHalo.needsUpdate = true;
      matNube3D.color.setHex(0x4b6396);
      matNube3D.opacity = 0.55;
    } else if (modoActual === 'atardecer') {
      astroGrupo.position.set(-88, 24, -64);
      matAstro.color.setHex(0xffe09c);
      matHalo.map = pintarTexturaHalo('rgba(255,222,150,0.9)', 'rgba(255,134,82,0.34)');
      matHalo.needsUpdate = true;
      matNube3D.color.setHex(0xffd2b8);
      matNube3D.opacity = 0.85;
    } else {
      astroGrupo.position.set(62, 68, -74);
      matAstro.color.setHex(0xfff9db);
      matHalo.map = pintarTexturaHalo('rgba(255,250,214,0.88)', 'rgba(255,226,145,0.3)');
      matHalo.needsUpdate = true;
      matNube3D.color.setHex(0xffffff);
      matNube3D.opacity = 0.92;
    }
    mallaHalo.lookAt(0, 0, 0);
  }

  configurarAstro(modo);

  grupo.cambiarModo = function cambiarModo(nuevoModo) {
    if (matDomo.map) matDomo.map.dispose();
    matDomo.map = pintarTexturaCielo(nuevoModo, semilla);
    matDomo.needsUpdate = true;
    configurarAstro(nuevoModo);
  };

  grupo.actualizar = function actualizar(t = 0) {
    mallaDomo.rotation.y = t * 0.004;
    const pulso = 1 + oscilar(t, { frecuencia: 0.25, amplitud: 0.05 });
    mallaHalo.scale.set(pulso, pulso, 1);

    for (let i = 0; i < nubes3D.children.length; i += 1) {
      const nube = nubes3D.children[i];
      const { angBase, dist, alt, vel } = nube.userData;
      const ang = angBase + t * vel;
      nube.position.set(
        Math.cos(ang) * dist,
        alt + oscilar(t, { frecuencia: 0.12, amplitud: 0.45, fase: i }),
        Math.sin(ang) * dist,
      );
      nube.lookAt(0, alt, 0);
    }
  };

  return grupo;
}

function pintarTexturaTerreno(tipoTextura, modoNoche, semilla) {
  // Intentar reutilizar crearTexturaPintada si coincide con un preset nativo en modo día
  if (!modoNoche && typeof crearTexturaPintada === 'function' && tipoTextura === 'personalizada_externa') {
    try {
      const tex = crearTexturaPintada(tipoTextura, { semilla });
      if (tex) return tex;
    } catch (_) {
      // Continuar con generador Canvas 2D dedicado
    }
  }

  const rng = crearRng(semilla * 211 + (modoNoche ? 19 : 3));
  const tex = crearTexturaLienzo(512, 512, (c, w, h) => {
    if (tipoTextura === 'tierra') {
      c.fillStyle = modoNoche ? '#3a322c' : '#c99b6d';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 180; i += 1) {
        c.fillStyle =
          i % 2 === 0
            ? modoNoche
              ? 'rgba(42,35,30,0.32)'
              : 'rgba(166,120,76,0.28)'
            : modoNoche
              ? 'rgba(84,72,62,0.25)'
              : 'rgba(224,185,140,0.3)';
        c.beginPath();
        c.ellipse(rng() * w, rng() * h, 8 + rng() * 26, 6 + rng() * 18, rng() * Math.PI, 0, Math.PI * 2);
        c.fill();
      }
      for (let i = 0; i < 90; i += 1) {
        c.fillStyle = modoNoche ? 'rgba(95,86,78,0.4)' : 'rgba(138,102,68,0.45)';
        c.beginPath();
        c.arc(rng() * w, rng() * h, 1.5 + rng() * 3.5, 0, Math.PI * 2);
        c.fill();
      }
    } else if (tipoTextura === 'adoquin' || tipoTextura === 'plaza') {
      c.fillStyle = modoNoche ? '#353e52' : '#cfc9be';
      c.fillRect(0, 0, w, h);
      const filas = 8;
      const cols = 8;
      const cw = w / cols;
      const ch = h / filas;
      for (let f = 0; f < filas; f += 1) {
        const desfase = (f % 2) * (cw * 0.5);
        for (let col = -1; col <= cols; col += 1) {
          const x = col * cw + desfase + 3;
          const y = f * ch + 3;
          const v = Math.floor((rng() - 0.5) * 18);
          c.fillStyle = modoNoche
            ? `rgb(${68 + v}, ${77 + v}, ${96 + v})`
            : `rgb(${218 + v}, ${210 + v}, ${196 + v})`;
          c.beginPath();
          c.roundRect?.(x, y, cw - 6, ch - 6, 8);
          if (!c.roundRect) c.rect(x, y, cw - 6, ch - 6);
          c.fill();
        }
      }
    } else if (tipoTextura === 'estudio') {
      c.fillStyle = '#dde5ee';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(120, 142, 168, 0.16)';
      c.lineWidth = 2;
      for (let i = 0; i <= 8; i += 1) {
        const p = (i / 8) * w;
        c.beginPath();
        c.moveTo(p, 0);
        c.lineTo(p, h);
        c.stroke();
        c.beginPath();
        c.moveTo(0, p);
        c.lineTo(w, p);
        c.stroke();
      }
    } else {
      // Césped estilizado Pixar con manchas orgánicas, briznas y micro-flores
      c.fillStyle = modoNoche ? '#1e3836' : '#6db852';
      c.fillRect(0, 0, w, h);

      for (let i = 0; i < 160; i += 1) {
        const claro = i % 2 === 0;
        c.fillStyle = modoNoche
          ? claro
            ? 'rgba(42, 74, 72, 0.34)'
            : 'rgba(18, 38, 42, 0.36)'
          : claro
            ? 'rgba(138, 206, 88, 0.34)'
            : 'rgba(78, 148, 56, 0.32)';
        c.beginPath();
        c.ellipse(rng() * w, rng() * h, 14 + rng() * 34, 10 + rng() * 24, rng() * Math.PI, 0, Math.PI * 2);
        c.fill();
      }

      // Briznas pintadas suaves
      c.lineWidth = 2;
      for (let i = 0; i < 240; i += 1) {
        const bx = rng() * w;
        const by = rng() * h;
        c.strokeStyle = modoNoche ? 'rgba(62, 108, 98, 0.45)' : 'rgba(164, 224, 104, 0.55)';
        c.beginPath();
        c.moveTo(bx, by);
        c.quadraticCurveTo(bx + (rng() - 0.5) * 6, by - 5, bx + (rng() - 0.5) * 8, by - 10);
        c.stroke();
      }

      // Pequeñas florecillas sutiles
      for (let i = 0; i < 24; i += 1) {
        c.fillStyle =
          i % 3 === 0
            ? modoNoche
              ? 'rgba(170,196,230,0.45)'
              : 'rgba(255,244,176,0.8)'
            : modoNoche
              ? 'rgba(150,180,220,0.35)'
              : 'rgba(255,255,255,0.75)';
        c.beginPath();
        c.arc(rng() * w, rng() * h, 2 + rng() * 2, 0, Math.PI * 2);
        c.fill();
      }
    }
  });

  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Crea un terreno ondulado con centro plano para personajes, textura pintada,
 * parche central opcional y anillo de colinas en el horizonte.
 */
export function crearTerrenoOndulado({
  ancho = 220,
  profundidad = 220,
  tipoTextura = 'cesped',
  modoNoche = false,
  parcheCentro = null,
  colinas = true,
  semilla = 1,
} = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'estudio3d_terreno';

  const geo = new THREE.PlaneGeometry(ancho, profundidad, 48, 48);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    // Zona central completamente plana (r < 18) para que pies y props apoyen en y = 0
    const factor = Math.max(0, Math.min(1, (r - 18) / 42));
    const suave = factor * factor * (3 - 2 * factor);
    const onda =
      Math.sin(x * 0.045 + semilla) * 2.2 +
      Math.cos(z * 0.038 + semilla * 1.7) * 1.9 +
      Math.sin((x + z) * 0.025) * 1.5;
    pos.setY(i, suave * Math.max(-0.4, onda + 1.2));
  }
  geo.computeVertexNormals();

  const texturaBase = pintarTexturaTerreno(tipoTextura, modoNoche, semilla);
  const matSuelo = matEstilizadoSeguro({
    color: 0xffffff,
    map: texturaBase,
    roughness: 0.92,
    metalness: 0.02,
  });

  const mallaSuelo = new THREE.Mesh(geo, matSuelo);
  mallaSuelo.receiveShadow = true;
  grupo.add(mallaSuelo);

  // Parche central opcional (tierra, plaza o adoquín) con borde alfa orgánico
  if (parcheCentro) {
    const tipoParche = typeof parcheCentro === 'string' ? parcheCentro : parcheCentro.tipo || 'tierra';
    const radioParche = typeof parcheCentro === 'object' && parcheCentro.radio ? parcheCentro.radio : 13;
    const rngP = crearRng(semilla * 59 + 13);

    const texParche = crearTexturaLienzo(512, 512, (c, w, h) => {
      c.save();
      const gradMasc = c.createRadialGradient(w * 0.5, h * 0.5, w * 0.28, w * 0.5, h * 0.5, w * 0.49);
      gradMasc.addColorStop(
        0,
        tipoParche === 'plaza' || tipoParche === 'adoquin'
          ? modoNoche
            ? '#3c4559'
            : '#d6cfc2'
          : modoNoche
            ? '#473d34'
            : '#d4a977',
      );
      gradMasc.addColorStop(
        0.78,
        tipoParche === 'plaza' || tipoParche === 'adoquin'
          ? modoNoche
            ? 'rgba(60,69,89,0.92)'
            : 'rgba(214,207,194,0.92)'
          : modoNoche
            ? 'rgba(71,61,52,0.9)'
            : 'rgba(212,169,119,0.9)',
      );
      gradMasc.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gradMasc;
      c.fillRect(0, 0, w, h);

      // Detalle interno pintado
      for (let i = 0; i < 140; i += 1) {
        const ang = rngP() * Math.PI * 2;
        const rad = Math.sqrt(rngP()) * w * 0.39;
        const px = w * 0.5 + Math.cos(ang) * rad;
        const py = h * 0.5 + Math.sin(ang) * rad;
        c.fillStyle =
          tipoParche === 'plaza' || tipoParche === 'adoquin'
            ? modoNoche
              ? 'rgba(92,102,126,0.28)'
              : 'rgba(245,240,230,0.36)'
            : modoNoche
              ? 'rgba(96,82,70,0.28)'
              : 'rgba(176,128,82,0.28)';
        c.beginPath();
        c.ellipse(px, py, 6 + rngP() * 14, 5 + rngP() * 10, rngP() * Math.PI, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    });

    const geoParche = new THREE.CircleGeometry(radioParche, 40);
    geoParche.rotateX(-Math.PI / 2);
    const matParche = matEstilizadoSeguro({
      color: 0xffffff,
      map: texParche,
      roughness: 0.94,
      transparent: true,
    });
    const mallaParche = new THREE.Mesh(geoParche, matParche);
    mallaParche.position.y = 0.03;
    mallaParche.receiveShadow = true;
    grupo.add(mallaParche);
  }

  // Colinas suaves en el horizonte para silueta de diorama
  const grupoColinas = new THREE.Group();
  if (colinas) {
    const rngC = crearRng(semilla * 313 + 5);
    const geoColina = new THREE.SphereGeometry(1, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const coloresDia = [0x5ea64b, 0x4f9648, 0x6cb557];
    const coloresNoche = [0x172b36, 0x1c3442, 0x142430];

    for (let i = 0; i < 12; i += 1) {
      const ang = (i / 12) * Math.PI * 2 + (rngC() - 0.5) * 0.25;
      const dist = 74 + rngC() * 26;
      const rx = 24 + rngC() * 20;
      const ry = 8 + rngC() * 11;
      const rz = 20 + rngC() * 18;

      const matCol = matEstilizadoSeguro({
        color: (modoNoche ? coloresNoche : coloresDia)[i % 3],
        roughness: 0.95,
      });
      const col = new THREE.Mesh(geoColina, matCol);
      col.scale.set(rx, ry, rz);
      col.position.set(Math.cos(ang) * dist, -0.8, Math.sin(ang) * dist);
      col.receiveShadow = true;
      col.userData = { indiceColor: i % 3 };
      grupoColinas.add(col);
    }
    grupo.add(grupoColinas);
  }

  grupo.cambiarModoNoche = function cambiarModoNoche(esNoche) {
    if (matSuelo.map) matSuelo.map.dispose();
    matSuelo.map = pintarTexturaTerreno(tipoTextura, esNoche, semilla);
    matSuelo.needsUpdate = true;

    const coloresDia = [0x5ea64b, 0x4f9648, 0x6cb557];
    const coloresNoche = [0x172b36, 0x1c3442, 0x142430];
    for (let i = 0; i < grupoColinas.children.length; i += 1) {
      const col = grupoColinas.children[i];
      col.material.color.setHex((esNoche ? coloresNoche : coloresDia)[col.userData.indiceColor || 0]);
    }
  };

  return grupo;
}

function pintarTexturaCorteza(semilla) {
  const rng = crearRng(semilla * 43 + 9);
  return crearTexturaLienzo(256, 256, (c, w, h) => {
    c.fillStyle = '#734b32';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 42; i += 1) {
      c.fillStyle = i % 2 === 0 ? 'rgba(84, 52, 34, 0.45)' : 'rgba(142, 96, 66, 0.35)';
      c.fillRect(rng() * w, 0, 4 + rng() * 12, h);
    }
    for (let i = 0; i < 24; i += 1) {
      c.strokeStyle = 'rgba(54, 32, 20, 0.45)';
      c.lineWidth = 2;
      const x = rng() * w;
      const y = rng() * h;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + (rng() - 0.5) * 14, y + 20, x, y + 42);
      c.stroke();
    }
  });
}

function pintarTexturaFollaje(colorBase, colorLuz, semilla) {
  const rng = crearRng(semilla * 71 + 17);
  return crearTexturaLienzo(256, 256, (c, w, h) => {
    c.fillStyle = colorBase;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i += 1) {
      c.fillStyle = i % 3 === 0 ? colorLuz : 'rgba(30, 82, 36, 0.28)';
      c.beginPath();
      c.ellipse(rng() * w, rng() * h, 10 + rng() * 16, 7 + rng() * 12, rng() * Math.PI, 0, Math.PI * 2);
      c.fill();
    }
  });
}

/**
 * Crea un árbol o arbusto estilizado con texturas pintadas y contornos limpios.
 *
 * @param {{ tipo?: 'frondoso'|'pino'|'arbusto', escala?: number, semilla?: number }} [opciones]
 */
export function crearArbolEstilizado({ tipo = 'frondoso', escala = 1, semilla = 1 } = {}) {
  const rng = crearRng(semilla * 173 + (tipo === 'pino' ? 29 : tipo === 'arbusto' ? 53 : 7));
  const grupo = new THREE.Group();
  grupo.name = `estudio3d_arbol_${tipo}`;

  const pivoteCopa = new THREE.Group();
  const paletaHojas = PALETAS_3D?.naturaleza || {};

  if (tipo === 'arbusto') {
    const texFollaje = pintarTexturaFollaje(
      colorAHexCss(paletaHojas.hojaMedia, '#4da644'),
      'rgba(156, 224, 104, 0.48)',
      semilla,
    );
    const matHojas = matEstilizadoSeguro({ color: 0xffffff, map: texFollaje, roughness: 0.85 });
    const geoBola = new THREE.IcosahedronGeometry(0.65, 2);

    const cantidad = 5;
    for (let i = 0; i < cantidad; i += 1) {
      const m = new THREE.Mesh(geoBola, matHojas);
      const ang = (i / cantidad) * Math.PI * 2 + rng() * 0.5;
      const dist = i === 0 ? 0 : 0.48 + rng() * 0.25;
      const s = i === 0 ? 1.05 : 0.72 + rng() * 0.32;
      m.scale.set(s * 1.08, s * 0.88, s);
      m.position.set(Math.cos(ang) * dist, s * 0.45, Math.sin(ang) * dist);
      m.castShadow = true;
      m.receiveShadow = true;
      tintaSegura(m, { grosor: 0.03, color: 0x1b331b });
      pivoteCopa.add(m);
    }

    // Pequeñas bayas cálidas de acento
    const matBaya = matEstilizadoSeguro({ color: 0xff6b57, roughness: 0.45 });
    const geoBaya = new THREE.SphereGeometry(0.08, 8, 8);
    for (let i = 0; i < 5; i += 1) {
      const b = new THREE.Mesh(geoBaya, matBaya);
      const a = rng() * Math.PI * 2;
      b.position.set(Math.cos(a) * 0.65, 0.55 + rng() * 0.35, Math.sin(a) * 0.65);
      pivoteCopa.add(b);
    }

    grupo.add(pivoteCopa);
  } else {
    // Tronco pintado
    const matCorteza = matEstilizadoSeguro({
      color: 0xffffff,
      map: pintarTexturaCorteza(semilla),
      roughness: 0.9,
    });
    const alturaTronco = tipo === 'pino' ? 2.4 : 2.8 + rng() * 0.6;
    const geoTronco = new THREE.CylinderGeometry(0.24, 0.44, alturaTronco, 10);
    const tronco = new THREE.Mesh(geoTronco, matCorteza);
    tronco.position.y = alturaTronco * 0.5;
    tronco.castShadow = true;
    tronco.receiveShadow = true;
    tintaSegura(tronco, { grosor: 0.028, color: 0x2a1a12 });
    grupo.add(tronco);

    pivoteCopa.position.y = alturaTronco * 0.86;
    grupo.add(pivoteCopa);

    if (tipo === 'pino') {
      const texPino = pintarTexturaFollaje('#2d7a47', 'rgba(98, 178, 108, 0.42)', semilla);
      const matPino = matEstilizadoSeguro({ color: 0xffffff, map: texPino, roughness: 0.85 });

      const niveles = [
        { r: 1.75, h: 2.1, y: 0.85 },
        { r: 1.38, h: 1.9, y: 2.1 },
        { r: 0.92, h: 1.65, y: 3.25 },
      ];
      for (let i = 0; i < niveles.length; i += 1) {
        const n = niveles[i];
        const cono = new THREE.Mesh(new THREE.ConeGeometry(n.r, n.h, 11), matPino);
        cono.position.y = n.y;
        cono.rotation.y = i * 0.6 + rng() * 0.4;
        cono.castShadow = true;
        cono.receiveShadow = true;
        tintaSegura(cono, { grosor: 0.03, color: 0x163622 });
        pivoteCopa.add(cono);
      }
    } else {
      // Árbol frondoso de copa orgánica en racimos
      const texCopa = pintarTexturaFollaje(
        colorAHexCss(paletaHojas.hojaClara, '#55b248'),
        'rgba(170, 232, 108, 0.5)',
        semilla,
      );
      const matCopa = matEstilizadoSeguro({ color: 0xffffff, map: texCopa, roughness: 0.82 });
      const geoCopa = new THREE.IcosahedronGeometry(1.15, 2);

      const racimos = [
        { pos: [0, 1.45, 0], s: [1.35, 1.15, 1.3] },
        { pos: [0.95, 0.85, 0.35], s: [0.95, 0.85, 0.9] },
        { pos: [-0.9, 0.95, -0.25], s: [1.0, 0.88, 0.95] },
        { pos: [0.15, 0.9, -0.88], s: [0.92, 0.84, 0.9] },
        { pos: [-0.2, 0.8, 0.9], s: [0.88, 0.8, 0.88] },
      ];

      for (let i = 0; i < racimos.length; i += 1) {
        const r = racimos[i];
        const m = new THREE.Mesh(geoCopa, matCopa);
        m.position.set(
          r.pos[0] + (rng() - 0.5) * 0.2,
          r.pos[1] + (rng() - 0.5) * 0.15,
          r.pos[2] + (rng() - 0.5) * 0.2,
        );
        m.scale.set(r.s[0], r.s[1], r.s[2]);
        m.castShadow = true;
        m.receiveShadow = true;
        tintaSegura(m, { grosor: 0.03, color: 0x1c3b1a });
        pivoteCopa.add(m);
      }
    }
  }

  grupo.scale.setScalar(escala);
  const faseViento = rng() * Math.PI * 2;
  grupo.actualizar = function actualizar(t = 0) {
    pivoteCopa.rotation.z = oscilar(t, { frecuencia: 0.28, amplitud: 0.025, fase: faseViento });
    pivoteCopa.rotation.x = oscilar(t, { frecuencia: 0.21, amplitud: 0.016, fase: faseViento + 1.1 });
  };

  return grupo;
}

/**
 * Crea una noria de feria 3D detallada con 16 cabinas coloridas que siempre se
 * mantienen verticales al girar (`actualizar(t)`).
 *
 * @param {{ radio?: number, alturaEje?: number }} [opciones]
 */
export function crearNoria3D({ radio = 10, alturaEje = 12 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'estudio3d_noria';

  const matEstructura = matEstilizadoSeguro({ color: 0xf4f6f9, roughness: 0.42, metalness: 0.25 });
  const matDorado = matEstilizadoSeguro({ color: 0xf7c948, roughness: 0.35, metalness: 0.45 });
  const matRojo = matEstilizadoSeguro({ color: 0xe64539, roughness: 0.48 });

  // Base y 4 patas en A (2 adelante, 2 atrás)
  const sepZ = 2.1;
  const aperturaX = radio * 0.55;
  const largoPata = Math.hypot(aperturaX, alturaEje);
  const angPata = Math.atan2(aperturaX, alturaEje);
  const geoPata = new THREE.CylinderGeometry(0.24, 0.34, largoPata, 10);

  [-sepZ, sepZ].forEach((z) => {
    [-1, 1].forEach((lado) => {
      const pata = new THREE.Mesh(geoPata, matEstructura);
      pata.position.set(lado * aperturaX * 0.5, alturaEje * 0.5, z);
      pata.rotation.z = lado * angPata;
      pata.castShadow = true;
      tintaSegura(pata, { grosor: 0.025, color: 0x222630 });
      grupo.add(pata);
    });
  });

  // Plataforma inferior
  const base = new THREE.Mesh(new THREE.BoxGeometry(aperturaX * 2.2, 0.55, sepZ * 2.8), matRojo);
  base.position.y = 0.275;
  base.receiveShadow = true;
  base.castShadow = true;
  grupo.add(base);

  // Eje central + rosetón decorativo
  const eje = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, sepZ * 2.4, 16), matDorado);
  eje.rotation.x = Math.PI / 2;
  eje.position.y = alturaEje;
  grupo.add(eje);

  // Rueda giratoria
  const rueda = new THREE.Group();
  rueda.position.y = alturaEje;
  grupo.add(rueda);

  const anchoRueda = 1.65;
  [-anchoRueda * 0.5, anchoRueda * 0.5].forEach((z) => {
    const aroExt = new THREE.Mesh(new THREE.TorusGeometry(radio, 0.16, 10, 48), matEstructura);
    aroExt.position.z = z;
    rueda.add(aroExt);

    const aroInt = new THREE.Mesh(new THREE.TorusGeometry(radio * 0.62, 0.1, 8, 36), matDorado);
    aroInt.position.z = z;
    rueda.add(aroInt);
  });

  // 16 radios + 16 cabinas coloridas + bombillas cálidas
  const coloresCabina = [0xef476f, 0xffd166, 0x118ab2, 0x06d6a0];
  const cabinas = [];
  const bombillas = [];
  const geoRadio = new THREE.CylinderGeometry(0.075, 0.075, radio, 8);
  const geoTravesano = new THREE.CylinderGeometry(0.08, 0.08, anchoRueda + 0.35, 8);
  const geoBombilla = new THREE.SphereGeometry(0.16, 8, 8);

  const texVentana = crearTexturaLienzo(128, 128, (c, w, h) => {
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#a7e2ff';
    c.fillRect(16, 22, w - 32, h * 0.44);
    c.strokeStyle = '#1f2937';
    c.lineWidth = 6;
    c.strokeRect(16, 22, w - 32, h * 0.44);
  });

  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const cx = Math.cos(ang) * radio;
    const cy = Math.sin(ang) * radio;

    // Radios dobles
    [-anchoRueda * 0.5, anchoRueda * 0.5].forEach((z) => {
      const rMesh = new THREE.Mesh(geoRadio, matEstructura);
      rMesh.position.set(cx * 0.5, cy * 0.5, z);
      rMesh.rotation.z = ang - Math.PI / 2;
      rueda.add(rMesh);
    });

    // Travesaño donde cuelga la cabina
    const trav = new THREE.Mesh(geoTravesano, matDorado);
    trav.rotation.x = Math.PI / 2;
    trav.position.set(cx, cy, 0);
    rueda.add(trav);

    // Bombillas en ambos aros
    const matBomb = new THREE.MeshStandardMaterial({
      color: 0xfff3c4,
      emissive: 0xffc857,
      emissiveIntensity: 1.2,
      roughness: 0.25,
    });
    const bMesh = new THREE.Mesh(geoBombilla, matBomb);
    bMesh.position.set(Math.cos(ang) * (radio + 0.24), Math.sin(ang) * (radio + 0.24), anchoRueda * 0.5 + 0.1);
    rueda.add(bMesh);
    bombillas.push(matBomb);

    // Pivote de cabina que contra-rota para permanecer siempre vertical
    const pivoteCabina = new THREE.Group();
    pivoteCabina.position.set(cx, cy, 0);
    rueda.add(pivoteCabina);

    const matCab = matEstilizadoSeguro({
      color: coloresCabina[i % coloresCabina.length],
      map: texVentana,
      roughness: 0.45,
    });

    const barraColgar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 6), matEstructura);
    barraColgar.position.y = -0.42;
    pivoteCabina.add(barraColgar);

    const techo = new THREE.Mesh(new THREE.ConeGeometry(0.82, 0.42, 8), matDorado);
    techo.position.y = -0.78;
    pivoteCabina.add(techo);

    const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.56, 1.05, 10), matCab);
    cuerpo.position.y = -1.45;
    cuerpo.castShadow = true;
    tintaSegura(cuerpo, { grosor: 0.025, color: 0x1e2028 });
    pivoteCabina.add(cuerpo);

    cabinas.push(pivoteCabina);
  }

  grupo.actualizar = function actualizar(t = 0, velocidad = 0.24) {
    const angRueda = t * velocidad;
    rueda.rotation.z = angRueda;

    for (let i = 0; i < cabinas.length; i += 1) {
      // Mantiene cada cabina vertical con un levísimo balanceo pendular determinista
      const vaiven = oscilar(t, { frecuencia: 0.32, amplitud: 0.03, fase: i * 0.7 });
      cabinas[i].rotation.z = -angRueda + vaiven;
    }

    for (let i = 0; i < bombillas.length; i += 1) {
      const ola = 0.5 + 0.5 * Math.sin(t * 4.2 - i * 0.75);
      bombillas[i].emissiveIntensity = 0.55 + ola * 1.45;
    }
  };

  return grupo;
}

/**
 * Crea una carpa de feria a rayas pintadas, con techo curvo, faldón festoneado,
 * entrada con cortinas, mástil dorado y banderín animado.
 *
 * @param {{ color1?: number|string, color2?: number|string }} [opciones]
 */
export function crearCarpaFeria3D({ color1 = 0xd93829, color2 = 0xfff8eb } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'estudio3d_carpaFeria';

  const c1 = colorAHexCss(color1, '#d93829');
  const c2 = colorAHexCss(color2, '#fff8eb');

  const texRayas = crearTexturaLienzo(512, 256, (c, w, h) => {
    const franjas = 16;
    const fw = w / franjas;
    for (let i = 0; i < franjas; i += 1) {
      c.fillStyle = i % 2 === 0 ? c1 : c2;
      c.fillRect(i * fw, 0, fw + 1, h);
      // Pliegue sutil de lona en los bordes de cada franja
      const g = c.createLinearGradient(i * fw, 0, (i + 1) * fw, 0);
      g.addColorStop(0, 'rgba(0,0,0,0.14)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.08)');
      g.addColorStop(1, 'rgba(0,0,0,0.14)');
      c.fillStyle = g;
      c.fillRect(i * fw, 0, fw, h);
    }
  });
  texRayas.wrapS = THREE.RepeatWrapping;
  texRayas.wrapT = THREE.ClampToEdgeWrapping;

  const matLona = matEstilizadoSeguro({
    color: 0xffffff,
    map: texRayas,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  const matDorado = matEstilizadoSeguro({ color: 0xf4c44e, roughness: 0.36, metalness: 0.42 });

  // Cuerpo cilíndrico de la carpa
  const pared = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.65, 2.7, 24, 1, true), matLona);
  pared.position.y = 1.35;
  pared.castShadow = true;
  pared.receiveShadow = true;
  grupo.add(pared);

  // Interior oscuro en la entrada frontal
  const entradaOscura = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x1a1314, roughness: 0.95 }),
  );
  entradaOscura.position.set(0, 1.1, 3.58);
  grupo.add(entradaOscura);

  // Cortinas recogidas a los lados de la entrada
  const matCortina = matEstilizadoSeguro({ color: color1, roughness: 0.75 });
  [-0.95, 0.95].forEach((x) => {
    const cortina = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 2.25, 10), matCortina);
    cortina.position.set(x, 1.12, 3.62);
    cortina.rotation.z = x > 0 ? -0.14 : 0.14;
    grupo.add(cortina);
  });

  // Techo curvo cóncavo (LatheGeometry) estilo circo Pixar
  const puntosTecho = [
    new THREE.Vector2(3.95, 2.55),
    new THREE.Vector2(3.15, 3.15),
    new THREE.Vector2(2.1, 3.9),
    new THREE.Vector2(1.05, 4.75),
    new THREE.Vector2(0.08, 5.75),
  ];
  const geoTecho = new THREE.LatheGeometry(puntosTecho, 24);
  const techo = new THREE.Mesh(geoTecho, matLona);
  techo.castShadow = true;
  techo.receiveShadow = true;
  tintaSegura(techo, { grosor: 0.03, color: 0x2a1414 });
  grupo.add(techo);

  // Aro dorado en el alero
  const aroAlero = new THREE.Mesh(new THREE.TorusGeometry(3.85, 0.1, 8, 32), matDorado);
  aroAlero.rotation.x = Math.PI / 2;
  aroAlero.position.y = 2.62;
  grupo.add(aroAlero);

  // Mástil central, bola dorada y banderín triangular
  const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.65, 8), matDorado);
  mastil.position.y = 6.35;
  grupo.add(mastil);

  const remate = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), matDorado);
  remate.position.y = 7.22;
  grupo.add(remate);

  const formaBand = new THREE.Shape();
  formaBand.moveTo(0, 0.28);
  formaBand.lineTo(1.35, 0);
  formaBand.lineTo(0, -0.28);
  formaBand.closePath();

  const banderin = new THREE.Mesh(
    new THREE.ShapeGeometry(formaBand),
    matEstilizadoSeguro({ color: color1, roughness: 0.65, side: THREE.DoubleSide }),
  );
  banderin.position.set(0.06, 6.82, 0);
  grupo.add(banderin);

  grupo.actualizar = function actualizar(t = 0) {
    banderin.rotation.y = oscilar(t, { frecuencia: 0.85, amplitud: 0.28 });
  };

  return grupo;
}

function crearFarolEstilizado() {
  const g = new THREE.Group();
  const matPoste = matEstilizadoSeguro({ color: 0x262c38, roughness: 0.5, metalness: 0.45 });
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 4.2, 8), matPoste);
  poste.position.y = 2.1;
  poste.castShadow = true;
  g.add(poste);

  const cabeza = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 12, 10),
    new THREE.MeshStandardMaterial({
      color: 0xfff4cf,
      emissive: 0xffc663,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    }),
  );
  cabeza.position.y = 4.35;
  g.add(cabeza);

  const sombrero = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.28, 8), matPoste);
  sombrero.position.y = 4.65;
  g.add(sombrero);
  return g;
}

/**
 * Ensambla un escenario completo listo para rodar (domo, terreno, árboles, colinas y
 * props temáticos según preset), con soporte de cambio de modo día/noche y animación.
 *
 * @param {'parque_dia'|'parque_noche'|'feria_dia'|'feria_noche'|'atardecer_colinas'|'estudio'} [preset='parque_dia']
 * @param {object} [opciones]
 */
export function crearEscenario3D(preset = 'parque_dia', opciones = {}) {
  const { semilla = 1, cantidadArboles = 16, parcheCentro } = opciones;
  const rng = crearRng(semilla * 401 + preset.length * 17);

  const esNocheInicial = preset === 'parque_noche' || preset === 'feria_noche';
  const esAtardecer = preset === 'atardecer_colinas';
  const esEstudio = preset === 'estudio';
  const esFeria = preset === 'feria_dia' || preset === 'feria_noche';

  const modoCieloInicial = esEstudio
    ? 'estudio'
    : esNocheInicial
      ? 'noche'
      : esAtardecer
        ? 'atardecer'
        : 'dia';

  const grupo = new THREE.Group();
  grupo.name = `estudio3d_escenario_${preset}`;

  const domo = crearDomoCielo3D({ modo: modoCieloInicial, semilla });
  grupo.add(domo);

  const terreno = crearTerrenoOndulado({
    ancho: 220,
    profundidad: 220,
    tipoTextura: esEstudio ? 'estudio' : 'cesped',
    modoNoche: esNocheInicial,
    parcheCentro: parcheCentro !== undefined ? parcheCentro : esFeria ? { tipo: 'tierra', radio: 15 } : esEstudio ? null : { tipo: 'plaza', radio: 11 },
    colinas: !esEstudio,
    semilla,
  });
  grupo.add(terreno);

  const animables = [];
  const props = { arboles: [], faroles: [], noria: null, carpas: [] };

  if (!esEstudio) {
    // Anillo orgánico de árboles y arbustos despejando la zona central de acción (r >= 17)
    for (let i = 0; i < cantidadArboles; i += 1) {
      const ang = (i / cantidadArboles) * Math.PI * 2 + (rng() - 0.5) * 0.35;
      // En feria dejamos un corredor visual al fondo (-Z) para la noria
      if (esFeria && Math.abs(Math.sin(ang + Math.PI * 0.5)) < 0.35 && Math.cos(ang + Math.PI * 0.5) < 0) {
        continue;
      }
      const radioDist = 17.5 + rng() * 26;
      const tipoArb =
        esAtardecer && i % 2 === 0
          ? 'pino'
          : i % 4 === 0
            ? 'arbusto'
            : i % 3 === 0
              ? 'pino'
              : 'frondoso';
      const esc = tipoArb === 'arbusto' ? 0.9 + rng() * 0.45 : 0.85 + rng() * 0.55;
      const arbol = crearArbolEstilizado({ tipo: tipoArb, escala: esc, semilla: semilla + i * 13 });
      arbol.position.set(Math.cos(ang) * radioDist, 0, Math.sin(ang) * radioDist);
      arbol.rotation.y = rng() * Math.PI * 2;
      grupo.add(arbol);
      props.arboles.push(arbol);
      animables.push(arbol);
    }

    // Faroles en perímetro para presets nocturnos o de feria
    if (esNocheInicial || esFeria) {
      const coordsFaroles = [
        [-11, -10],
        [11, -10],
        [-12, 8],
        [12, 8],
      ];
      for (let i = 0; i < coordsFaroles.length; i += 1) {
        const farol = crearFarolEstilizado();
        farol.position.set(coordsFaroles[i][0], 0, coordsFaroles[i][1]);
        grupo.add(farol);
        props.faroles.push(farol);
      }
    }

    // Noria y carpas en presets de feria
    if (esFeria) {
      const noria = crearNoria3D({ radio: 10.5, alturaEje: 12.5 });
      noria.position.set(0, 0, -34);
      grupo.add(noria);
      props.noria = noria;
      animables.push(noria);

      const carpaIzq = crearCarpaFeria3D({ color1: 0xd93829, color2: 0xfff8eb });
      carpaIzq.position.set(-16, 0, -20);
      carpaIzq.rotation.y = 0.45;
      grupo.add(carpaIzq);
      props.carpas.push(carpaIzq);
      animables.push(carpaIzq);

      const carpaDer = crearCarpaFeria3D({ color1: 0x1d70b8, color2: 0xfff5d6 });
      carpaDer.position.set(17, 0, -22);
      carpaDer.rotation.y = -0.52;
      grupo.add(carpaDer);
      props.carpas.push(carpaDer);
      animables.push(carpaDer);
    }
  }

  let modoActual = modoCieloInicial;

  function aplicarModo(ctx, modo = 'dia') {
    modoActual = modo;
    const presetLuz =
      modo === 'noche' || modo === 'noche_lunar'
        ? 'noche_lunar'
        : modo === 'atardecer'
          ? 'atardecer'
          : modo === 'interior_taller'
            ? 'interior_taller'
            : modo === 'estudio' || modo === 'estudio_limpio'
              ? 'estudio_limpio'
              : 'dia_soleado';

    if (ctx) aplicarIluminacionCine(ctx, presetLuz);

    const modoDomo =
      presetLuz === 'noche_lunar'
        ? 'noche'
        : presetLuz === 'atardecer'
          ? 'atardecer'
          : presetLuz === 'estudio_limpio'
            ? 'estudio'
            : 'dia';
    domo.cambiarModo(modoDomo);
    terreno.cambiarModoNoche(presetLuz === 'noche_lunar');
  }

  function actualizar(t = 0) {
    domo.actualizar(t);
    for (let i = 0; i < animables.length; i += 1) {
      if (typeof animables[i].actualizar === 'function') {
        animables[i].actualizar(t);
      }
    }
  }

  return {
    grupo,
    domo,
    terreno,
    props,
    get modoActual() {
      return modoActual;
    },
    aplicarModo,
    actualizar,
  };
}
