// ============================================================================
// libreria/estudio3d/vfx3d.js
// Efectos visuales volumétricos 3D estilizados (Pixar / cartoon 3D)
// 100% determinista: sin estado acumulado por frame, cero Math.random/Date.now
// ============================================================================

import * as THREE from 'three';
import { crearRng, lim, curvas } from './nucleo.js';

const EJE_Y = new THREE.Vector3(0, 1, 0);
const cacheTexturas = new Map();

// ----------------------------------------------------------------------------
// Utilidades internas deterministas y texturas procedurales pintadas en Canvas
// ----------------------------------------------------------------------------

function evaluarCurva(nombre, x) {
  const t = lim(x, 0, 1);
  if (curvas && typeof curvas[nombre] === 'function') {
    return curvas[nombre](t);
  }
  if (nombre === 'outCubic') return 1 - Math.pow(1 - t, 3);
  if (nombre === 'inCubic') return t * t * t;
  if (nombre === 'outQuad') return 1 - (1 - t) * (1 - t);
  if (nombre === 'smootherstep') return t * t * t * (t * (t * 6 - 15) + 10);
  return t;
}

function crearCanvasTextura(clave, ancho, alto, pintor, opciones = {}) {
  if (cacheTexturas.has(clave)) {
    return cacheTexturas.get(clave);
  }
  let textura;
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    const canvas = document.createElement('canvas');
    canvas.width = ancho;
    canvas.height = alto;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      pintor(ctx, ancho, alto);
    }
    textura = new THREE.CanvasTexture(canvas);
  } else {
    // Respaldo seguro para entornos sin DOM (ej. pruebas de importación en Node)
    const datos = new Uint8Array(ancho * alto * 4);
    datos.fill(255);
    textura = new THREE.DataTexture(datos, ancho, alto, THREE.RGBAFormat);
  }
  textura.colorSpace = THREE.SRGBColorSpace;
  if (opciones.repetir) {
    textura.wrapS = THREE.RepeatWrapping;
    textura.wrapT = THREE.RepeatWrapping;
  } else {
    textura.wrapS = THREE.ClampToEdgeWrapping;
    textura.wrapT = THREE.ClampToEdgeWrapping;
  }
  textura.needsUpdate = true;
  cacheTexturas.set(clave, textura);
  return textura;
}

function obtenerTexturaHumo(semilla = 11) {
  return crearCanvasTextura(`humo_${semilla}`, 256, 256, (ctx, w, h) => {
    const rng = crearRng(semilla);
    ctx.clearRect(0, 0, w, h);

    // Base suave con volumen estilizado
    const gradBase = ctx.createRadialGradient(w * 0.44, h * 0.4, w * 0.08, w * 0.5, h * 0.5, w * 0.48);
    gradBase.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    gradBase.addColorStop(0.55, 'rgba(244, 246, 250, 0.92)');
    gradBase.addColorStop(0.82, 'rgba(220, 226, 236, 0.55)');
    gradBase.addColorStop(1, 'rgba(205, 214, 226, 0.0)');
    ctx.fillStyle = gradBase;
    ctx.fillRect(0, 0, w, h);

    // Pinceladas circulares orgánicas deterministas (estilo ilustración 3D)
    for (let i = 0; i < 18; i++) {
      const ang = rng() * Math.PI * 2;
      const dist = rng() * w * 0.24;
      const cx = w * 0.5 + Math.cos(ang) * dist;
      const cy = h * 0.5 + Math.sin(ang) * dist;
      const r = w * (0.12 + rng() * 0.14);
      const brillo = 232 + Math.floor(rng() * 23);
      const g = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.1, cx, cy, r);
      g.addColorStop(0, `rgba(${brillo}, ${brillo}, ${Math.min(255, brillo + 4)}, 0.42)`);
      g.addColorStop(1, `rgba(${brillo - 18}, ${brillo - 15}, ${brillo - 8}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function obtenerTexturaFuego(semilla = 23) {
  return crearCanvasTextura(`fuego_${semilla}`, 256, 256, (ctx, w, h) => {
    const rng = crearRng(semilla);
    const grad = ctx.createRadialGradient(w * 0.46, h * 0.42, w * 0.05, w * 0.5, h * 0.5, w * 0.5);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.24, '#fff3a1');
    grad.addColorStop(0.52, '#ff8c24');
    grad.addColorStop(0.8, '#d9381e');
    grad.addColorStop(1, '#5e1410');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Manchas calientes estilo cartoon volumétrico
    for (let i = 0; i < 22; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const r = 14 + rng() * 34;
      const esBrillo = rng() > 0.45;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      if (esBrillo) {
        g.addColorStop(0, 'rgba(255, 245, 175, 0.45)');
        g.addColorStop(1, 'rgba(255, 150, 30, 0)');
      } else {
        g.addColorStop(0, 'rgba(130, 22, 12, 0.32)');
        g.addColorStop(1, 'rgba(130, 22, 12, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function obtenerTexturaEstela(colorHex) {
  const clave = `estela_${colorHex}`;
  return crearCanvasTextura(
    clave,
    256,
    128,
    (ctx, w, h) => {
      const col = new THREE.Color(colorHex);
      const r = Math.round(col.r * 255);
      const g = Math.round(col.g * 255);
      const b = Math.round(col.b * 255);

      // Gradiente vertical con núcleo blanco-caliente
      const gradV = ctx.createLinearGradient(0, 0, 0, h);
      gradV.addColorStop(0.0, `rgba(${r}, ${g}, ${b}, 0.08)`);
      gradV.addColorStop(0.22, `rgba(${r}, ${g}, ${b}, 0.78)`);
      gradV.addColorStop(0.5, 'rgba(255, 255, 245, 1.0)');
      gradV.addColorStop(0.78, `rgba(${r}, ${g}, ${b}, 0.78)`);
      gradV.addColorStop(1.0, `rgba(${r}, ${g}, ${b}, 0.08)`);
      ctx.fillStyle = gradV;
      ctx.fillRect(0, 0, w, h);

      // Filamentos de energía repetibles en X
      const rng = crearRng(913);
      for (let i = 0; i < 16; i++) {
        const y = h * (0.18 + rng() * 0.64);
        const grosor = 2 + rng() * 7;
        const alfa = 0.22 + rng() * 0.45;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(255, 252, 220, ${alfa})`
          : `rgba(${r}, ${g}, ${b}, ${alfa})`;
        ctx.lineWidth = grosor;
        ctx.beginPath();
        const fase = rng() * Math.PI * 2;
        const amp = 3 + rng() * 9;
        for (let x = 0; x <= w; x += 8) {
          const yy = y + Math.sin((x / w) * Math.PI * 4 + fase) * amp;
          if (x === 0) ctx.moveTo(x, yy);
          else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
    },
    { repetir: true }
  );
}

function obtenerTexturaConfeti(semilla = 41) {
  return crearCanvasTextura(`confeti_${semilla}`, 128, 128, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.42, '#f7f7f7');
    grad.addColorStop(0.52, '#ffffff');
    grad.addColorStop(1, '#dcdcdc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Sutil borde satinado
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);
  });
}

function obtenerTexturaLineaAccion() {
  return crearCanvasTextura('linea_accion_vfx', 64, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, 'rgba(255,255,255,0.0)');
    grad.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    grad.addColorStop(0.75, 'rgba(255,255,255,1.0)');
    grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
}

function deformarGeometriaBollo(geo, semilla, amplitud = 0.16) {
  const rng = crearRng(semilla);
  const f1 = 1.6 + rng() * 1.4;
  const f2 = 2.1 + rng() * 1.6;
  const fase1 = rng() * Math.PI * 2;
  const fase2 = rng() * Math.PI * 2;
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const onda =
      Math.sin(x * f1 + fase1) * Math.cos(y * f2 + fase2) +
      0.5 * Math.sin(z * (f1 + 0.7) - fase1);
    const factor = 1 + onda * amplitud;
    pos.setXYZ(i, x * factor, y * factor, z * factor);
  }
  geo.computeVertexNormals();
  return geo;
}

function leerVec3(v, destino) {
  if (!v) return destino.set(0, 0, 0);
  if (Array.isArray(v)) {
    return destino.set(v[0] ?? 0, v[1] ?? 0, v[2] ?? 0);
  }
  return destino.set(v.x ?? 0, v.y ?? 0, v.z ?? 0);
}

// ============================================================================
// 1. crearSistemaChispas3D
// ============================================================================

export function crearSistemaChispas3D({
  cantidad = 20,
  color = 0xffe066,
  gravedad = 9.8,
  radio = 0.14,
  semilla = 1,
} = {}) {
  const rng = crearRng(semilla);
  const grupo = new THREE.Group();
  grupo.name = 'vfx_chispas_3d';

  const colorBase = new THREE.Color(color);
  const colorCaliente = new THREE.Color(0xffffff).lerp(colorBase, 0.25);
  const colorFrio = colorBase.clone().multiplyScalar(0.65).offsetHSL(-0.04, 0.1, -0.1);

  // Geometría afilada de chispa direccional (eje Y = dirección de vuelo)
  const geoChispa = new THREE.OctahedronGeometry(1, 0);
  geoChispa.scale(0.32, 1.0, 0.32);

  // Destello central de impacto
  const geoDestello = new THREE.IcosahedronGeometry(radio * 2.2, 1);
  const matDestello = new THREE.MeshBasicMaterial({
    color: colorCaliente,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const destello = new THREE.Mesh(geoDestello, matDestello);
  grupo.add(destello);

  const chispas = [];
  for (let i = 0; i < cantidad; i++) {
    const azimut = rng() * Math.PI * 2;
    const elevacion = 0.22 + rng() * 1.08;
    const rapidez = 3.2 + rng() * 6.8;
    const vx = Math.cos(azimut) * Math.cos(elevacion) * rapidez;
    const vy = Math.sin(elevacion) * rapidez + 1.4;
    const vz = Math.sin(azimut) * Math.cos(elevacion) * rapidez;

    const mat = new THREE.MeshBasicMaterial({
      color: colorBase.clone(),
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const malla = new THREE.Mesh(geoChispa, mat);
    grupo.add(malla);

    chispas.push({
      malla,
      mat,
      vx,
      vy,
      vz,
      y0: 0.04 + rng() * 0.16,
      retraso: rng() * 0.08,
      vida: 0.55 + rng() * 0.42,
      restitucion: 0.38 + rng() * 0.28,
      escalaBase: radio * (0.65 + rng() * 0.75),
      tinte: rng(),
    });
  }

  const velTmp = new THREE.Vector3();
  const colTmp = new THREE.Color();

  function actualizar(progresoGolpe) {
    const p = lim(progresoGolpe, 0, 1);
    if (p <= 0.0001 || p >= 0.9999) {
      grupo.visible = false;
      return;
    }
    grupo.visible = true;

    // Destello inicial rápido
    const pDestello = lim(1 - p / 0.22, 0, 1);
    destello.visible = pDestello > 0.01;
    if (destello.visible) {
      const escD = 0.5 + (1 - pDestello) * 1.45;
      destello.scale.setScalar(escD);
      matDestello.opacity = Math.pow(pDestello, 1.8) * 0.95;
    }

    const g = Math.max(0.5, gravedad);

    for (let i = 0; i < chispas.length; i++) {
      const c = chispas[i];
      const u = (p - c.retraso) / c.vida;
      if (u <= 0 || u >= 1) {
        c.malla.visible = false;
        continue;
      }
      c.malla.visible = true;

      const t = u * 1.05;
      // Tiempo analítico del primer impacto con el suelo y = 0
      const disc = c.vy * c.vy + 2 * g * c.y0;
      const tRebote1 = (c.vy + Math.sqrt(Math.max(0, disc))) / g;

      let x;
      let y;
      let z;
      let vxAct = c.vx;
      let vyAct = c.vy - g * t;
      let vzAct = c.vz;

      if (t <= tRebote1) {
        x = c.vx * t;
        y = c.y0 + c.vy * t - 0.5 * g * t * t;
        z = c.vz * t;
      } else {
        const dt1 = t - tRebote1;
        const x1 = c.vx * tRebote1;
        const z1 = c.vz * tRebote1;
        const vyImpacto = Math.abs(c.vy - g * tRebote1);
        const vy1 = vyImpacto * c.restitucion;
        const fric = 0.72;
        const vx1 = c.vx * fric;
        const vz1 = c.vz * fric;

        const tRebote2 = (2 * vy1) / g;
        if (dt1 <= tRebote2 || tRebote2 < 0.02) {
          x = x1 + vx1 * dt1;
          y = Math.max(0, vy1 * dt1 - 0.5 * g * dt1 * dt1);
          z = z1 + vz1 * dt1;
          vxAct = vx1;
          vyAct = vy1 - g * dt1;
          vzAct = vz1;
        } else {
          const dt2 = dt1 - tRebote2;
          const x2 = x1 + vx1 * tRebote2;
          const z2 = z1 + vz1 * tRebote2;
          const vy2 = vy1 * c.restitucion;
          const vx2 = vx1 * fric;
          const vz2 = vz1 * fric;
          x = x2 + vx2 * dt2;
          y = Math.max(0, vy2 * dt2 - 0.5 * g * dt2 * dt2);
          z = z2 + vz2 * dt2;
          vxAct = vx2;
          vyAct = vy2 - g * dt2;
          vzAct = vz2;
        }
      }

      c.malla.position.set(x, Math.max(0.01, y), z);

      velTmp.set(vxAct, vyAct, vzAct);
      const rapidezAct = velTmp.length();
      if (rapidezAct > 0.001) {
        velTmp.divideScalar(rapidezAct);
        c.malla.quaternion.setFromUnitVectors(EJE_Y, velTmp);
      }

      // Estiramiento por velocidad + encogimiento suave al morir
      const vidaRest = 1 - u;
      const grosor = c.escalaBase * (0.4 + 0.6 * Math.pow(vidaRest, 0.55));
      const largo = grosor * (1.8 + rapidezAct * 0.52);
      c.malla.scale.set(grosor, largo, grosor);

      // Enfriamiento cromático (blanco-caliente -> color -> brasa)
      if (u < 0.28) {
        colTmp.copy(colorCaliente).lerp(colorBase, u / 0.28);
      } else {
        colTmp.copy(colorBase).lerp(colorFrio, (u - 0.28) / 0.72);
      }
      c.mat.color.copy(colTmp);
      c.mat.opacity = Math.pow(vidaRest, 0.7);
    }
  }

  actualizar(0);
  return { grupo, actualizar };
}

// ============================================================================
// 2. crearNubeHumo3D
// ============================================================================

export function crearNubeHumo3D({
  cantidad = 16,
  color = 0xf0f2f5,
  tamano = 0.7,
  dispersion = 3.5,
  semilla = 2,
} = {}) {
  const rng = crearRng(semilla);
  const grupo = new THREE.Group();
  grupo.name = 'vfx_nube_humo_3d';

  const texHumo = obtenerTexturaHumo(100 + semilla);
  const colorBase = new THREE.Color(color);
  const bollos = [];

  // Reutilizamos 3 variantes de geometría esponjosa para variedad orgánica
  const variantesGeo = [
    deformarGeometriaBollo(new THREE.IcosahedronGeometry(1, 2), semilla * 13 + 1, 0.17),
    deformarGeometriaBollo(new THREE.IcosahedronGeometry(1, 2), semilla * 13 + 2, 0.2),
    deformarGeometriaBollo(new THREE.IcosahedronGeometry(1, 2), semilla * 13 + 3, 0.14),
  ];

  for (let i = 0; i < cantidad; i++) {
    const tinte = colorBase.clone().offsetHSL(
      (rng() - 0.5) * 0.02,
      (rng() - 0.5) * 0.04,
      (rng() - 0.5) * 0.08
    );
    const mat = new THREE.MeshStandardMaterial({
      color: tinte,
      map: texHumo,
      roughness: 0.92,
      metalness: 0.0,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const malla = new THREE.Mesh(variantesGeo[i % variantesGeo.length], mat);
    grupo.add(malla);

    const ang = rng() * Math.PI * 2;
    const radioRel = 0.25 + rng() * 0.75;
    bollos.push({
      malla,
      mat,
      fase: i / cantidad + rng() * (0.4 / cantidad),
      velCiclo: 0.42 + rng() * 0.28,
      dirX: Math.cos(ang) * radioRel,
      dirZ: Math.sin(ang) * radioRel,
      ascenso: 0.65 + rng() * 0.75,
      tamRel: 0.65 + rng() * 0.7,
      rotBase: [rng() * Math.PI * 2, rng() * Math.PI * 2, rng() * Math.PI * 2],
      velRot: [(rng() - 0.5) * 1.4, (rng() - 0.5) * 1.4, (rng() - 0.5) * 1.2],
      frecTurb: 1.5 + rng() * 2.2,
    });
  }

  const origenTmp = new THREE.Vector3();

  function actualizar(origenVec3, intensidad = 1, t = 0) {
    const intens = lim(intensidad ?? 1, 0, 2);
    if (intens <= 0.001) {
      grupo.visible = false;
      return;
    }
    grupo.visible = true;
    leerVec3(origenVec3, origenTmp);

    const tiempo = Number.isFinite(t) ? t : 0;

    for (let i = 0; i < bollos.length; i++) {
      const b = bollos[i];
      const raw = tiempo * b.velCiclo + b.fase;
      const ciclo = ((raw % 1) + 1) % 1;

      // Curva de vida: nace rápido con pop, se expande y se disipa suavemente
      const entrada = evaluarCurva('outCubic', lim(ciclo / 0.18, 0, 1));
      const salida = 1 - evaluarCurva('smootherstep', lim((ciclo - 0.48) / 0.52, 0, 1));

      const dist = dispersion * (0.12 + 0.88 * evaluarCurva('outQuad', ciclo)) * (0.65 + 0.35 * intens);
      const turbX = Math.sin(tiempo * b.frecTurb + b.fase * 12) * 0.18 * ciclo;
      const turbZ = Math.cos(tiempo * (b.frecTurb * 0.85) + b.fase * 9) * 0.18 * ciclo;

      b.malla.position.set(
        origenTmp.x + b.dirX * dist + turbX,
        origenTmp.y + b.ascenso * dispersion * 0.52 * ciclo + tamano * 0.25,
        origenTmp.z + b.dirZ * dist + turbZ
      );

      const esc = tamano * b.tamRel * (0.32 + 0.95 * entrada + 0.45 * ciclo) * (0.6 + 0.4 * intens);
      b.malla.scale.set(esc * 1.08, esc * 0.92, esc * 1.05);

      b.malla.rotation.set(
        b.rotBase[0] + b.velRot[0] * tiempo,
        b.rotBase[1] + b.velRot[1] * tiempo,
        b.rotBase[2] + b.velRot[2] * tiempo
      );

      b.mat.opacity = lim(0.84 * entrada * salida * Math.min(1.15, intens), 0, 0.92);
    }
  }

  actualizar(new THREE.Vector3(0, 0, 0), 1, 0);
  return { grupo, actualizar };
}

// ============================================================================
// 3. crearExplosionHongo3D
// ============================================================================

export function crearExplosionHongo3D({ escala = 1, semilla = 3 } = {}) {
  const rng = crearRng(semilla);
  const grupo = new THREE.Group();
  grupo.name = 'vfx_explosion_hongo_3d';
  grupo.scale.setScalar(escala);

  const texFuego = obtenerTexturaFuego(200 + semilla);
  const texHumo = obtenerTexturaHumo(300 + semilla);

  const geoBollo1 = deformarGeometriaBollo(new THREE.IcosahedronGeometry(1, 2), semilla * 31 + 1, 0.18);
  const geoBollo2 = deformarGeometriaBollo(new THREE.IcosahedronGeometry(1, 2), semilla * 31 + 2, 0.22);

  // 1) Núcleo blanco-amarillo cegador
  const matNucleo = new THREE.MeshBasicMaterial({
    color: 0xfffbe0,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const nucleo = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), matNucleo);
  grupo.add(nucleo);

  const matHalo = new THREE.MeshBasicMaterial({
    color: 0xffc83d,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.45, 16, 12), matHalo);
  grupo.add(halo);

  // 2) Bola de fuego naranja (9 lóbulos volumétricos)
  const lobulosFuego = [];
  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * Math.PI * 2 + rng() * 0.35;
    const mat = new THREE.MeshStandardMaterial({
      color: 0xff7b1c,
      map: texFuego,
      emissive: new THREE.Color(0xff5a00),
      emissiveIntensity: 1.6,
      roughness: 0.65,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const malla = new THREE.Mesh(i % 2 === 0 ? geoBollo1 : geoBollo2, mat);
    grupo.add(malla);
    lobulosFuego.push({
      malla,
      mat,
      dirX: Math.cos(ang) * (0.45 + rng() * 0.55),
      dirY: 0.35 + rng() * 0.85,
      dirZ: Math.sin(ang) * (0.45 + rng() * 0.55),
      tam: 0.65 + rng() * 0.55,
      velRot: (rng() - 0.5) * 2.4,
    });
  }

  // 3) Anillo de choque a ras de suelo
  const matAnillo = new THREE.MeshStandardMaterial({
    color: 0xffe4b5,
    map: texHumo,
    emissive: new THREE.Color(0xff9933),
    emissiveIntensity: 0.9,
    roughness: 0.85,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const anilloChoque = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.24, 12, 32), matAnillo);
  anilloChoque.rotation.x = Math.PI / 2;
  anilloChoque.position.y = 0.16;
  grupo.add(anilloChoque);

  // 4) Tallo ascendente (7 segmentos volumétricos)
  const talloSegmentos = [];
  for (let i = 0; i < 7; i++) {
    const frac = i / 6;
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x4b4649).lerp(new THREE.Color(0x7c6f6a), frac * 0.4),
      map: texHumo,
      emissive: new THREE.Color(0xff5a1f),
      emissiveIntensity: 0.8,
      roughness: 0.95,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const malla = new THREE.Mesh(i % 2 === 0 ? geoBollo1 : geoBollo2, mat);
    grupo.add(malla);
    talloSegmentos.push({
      malla,
      mat,
      frac,
      desfaseX: (rng() - 0.5) * 0.22,
      desfaseZ: (rng() - 0.5) * 0.22,
      faseRot: rng() * Math.PI * 2,
    });
  }

  // 5) Copa de hongo oscura (14 bollos + cuello inferior)
  const copaBollos = [];
  for (let i = 0; i < 14; i++) {
    const enBorde = i < 10;
    const ang = enBorde ? (i / 10) * Math.PI * 2 + rng() * 0.25 : ((i - 10) / 4) * Math.PI * 2;
    const radioB = enBorde ? 1.15 + rng() * 0.45 : 0.35 + rng() * 0.3;
    const alturaB = enBorde ? -0.15 + rng() * 0.38 : 0.45 + rng() * 0.4;
    const gris = 0.18 + rng() * 0.14;
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(gris, gris * 0.96, gris * 0.98),
      map: texHumo,
      emissive: new THREE.Color(0xd9480f),
      emissiveIntensity: 0.6,
      roughness: 0.95,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const malla = new THREE.Mesh(i % 2 === 0 ? geoBollo2 : geoBollo1, mat);
    grupo.add(malla);
    copaBollos.push({
      malla,
      mat,
      dirX: Math.cos(ang) * radioB,
      dirY: alturaB,
      dirZ: Math.sin(ang) * radioB,
      tam: enBorde ? 0.72 + rng() * 0.35 : 0.95 + rng() * 0.35,
      velRot: (rng() - 0.5) * 1.6,
      faseRot: rng() * Math.PI * 2,
    });
  }

  // 6) Escombros volando (16 fragmentos poliédricos)
  const geoEscombro = deformarGeometriaBollo(new THREE.DodecahedronGeometry(0.16, 0), semilla * 47, 0.26);
  const escombros = [];
  for (let i = 0; i < 16; i++) {
    const ang = rng() * Math.PI * 2;
    const elev = 0.38 + rng() * 0.88;
    const rap = 3.2 + rng() * 4.8;
    const mat = new THREE.MeshStandardMaterial({
      color: i % 3 === 0 ? 0x3b3532 : 0x574c44,
      emissive: new THREE.Color(0xff5400),
      emissiveIntensity: 0.5,
      roughness: 0.88,
      transparent: true,
      opacity: 0,
    });
    const malla = new THREE.Mesh(geoEscombro, mat);
    grupo.add(malla);
    escombros.push({
      malla,
      mat,
      vx: Math.cos(ang) * Math.cos(elev) * rap,
      vy: Math.sin(elev) * rap + 2.2,
      vz: Math.sin(ang) * Math.cos(elev) * rap,
      giro: [(rng() - 0.5) * 10, (rng() - 0.5) * 10, (rng() - 0.5) * 10],
      tam: 0.65 + rng() * 0.9,
      retraso: 0.03 + rng() * 0.07,
    });
  }

  function actualizar(progreso) {
    const p = lim(progreso, 0, 1);
    if (p <= 0.0001 || p >= 0.9999) {
      grupo.visible = false;
      return;
    }
    grupo.visible = true;

    const disipacionFinal = 1 - evaluarCurva('smootherstep', lim((p - 0.72) / 0.28, 0, 1));

    // --- Etapa 1: Núcleo blanco-amarillo cegador (0.00 -> 0.28)
    const pNuc = lim(p / 0.28, 0, 1);
    const visNuc = p < 0.28;
    nucleo.visible = visNuc;
    halo.visible = visNuc;
    if (visNuc) {
      const pico = pNuc < 0.25 ? evaluarCurva('outCubic', pNuc / 0.25) : 1 - evaluarCurva('inCubic', (pNuc - 0.25) / 0.75);
      const escN = 0.35 + evaluarCurva('outCubic', pNuc) * 1.95;
      nucleo.position.y = 0.55 + pNuc * 0.8;
      nucleo.scale.setScalar(escN);
      matNucleo.opacity = pico * 0.98;

      halo.position.y = nucleo.position.y;
      halo.scale.setScalar(escN * 1.35);
      matHalo.opacity = pico * 0.55;
    }

    // --- Etapa 2: Bola de fuego naranja (0.04 -> 0.62)
    const pFuego = lim((p - 0.04) / 0.58, 0, 1);
    const visFuego = p > 0.04 && p < 0.64;
    for (let i = 0; i < lobulosFuego.length; i++) {
      const l = lobulosFuego[i];
      l.malla.visible = visFuego;
      if (!visFuego) continue;
      const exp = evaluarCurva('outCubic', pFuego);
      const fade = 1 - evaluarCurva('smootherstep', lim((pFuego - 0.45) / 0.55, 0, 1));
      l.malla.position.set(
        l.dirX * exp * 1.85,
        0.55 + l.dirY * exp * 2.25,
        l.dirZ * exp * 1.85
      );
      const esc = l.tam * (0.4 + exp * 1.15);
      l.malla.scale.setScalar(esc);
      l.malla.rotation.y = l.velRot * pFuego * 2;
      l.mat.emissiveIntensity = 1.8 * fade;
      l.mat.opacity = 0.92 * fade;
    }

    // --- Etapa 3: Anillo de choque (0.03 -> 0.58)
    const pAnillo = lim((p - 0.03) / 0.55, 0, 1);
    anilloChoque.visible = p > 0.03 && p < 0.6;
    if (anilloChoque.visible) {
      const expA = evaluarCurva('outCubic', pAnillo);
      const escR = 0.45 + expA * 3.6;
      const escH = Math.max(0.18, 1.0 - pAnillo * 0.72);
      anilloChoque.scale.set(escR, escR, escH);
      matAnillo.emissiveIntensity = 1.1 * (1 - pAnillo);
      matAnillo.opacity = (1 - evaluarCurva('smootherstep', pAnillo)) * 0.85;
    }

    // --- Etapa 4: Tallo ascendente (0.12 -> 1.0)
    const pTallo = lim((p - 0.12) / 0.62, 0, 1);
    const visTallo = p > 0.12;
    const alturaTallo = evaluarCurva('outCubic', pTallo) * 3.8;
    const calorTallo = lim(1 - (p - 0.15) / 0.55, 0, 1);
    for (let i = 0; i < talloSegmentos.length; i++) {
      const s = talloSegmentos[i];
      s.malla.visible = visTallo;
      if (!visTallo) continue;
      const y = 0.35 + s.frac * alturaTallo;
      // Cintura estilizada (más ancho en base y copa, más angosto en medio)
      const cintura = 1 - 0.32 * Math.sin(s.frac * Math.PI);
      const esc = (0.48 + 0.42 * pTallo) * cintura;
      s.malla.position.set(s.desfaseX * (1 + pTallo), y, s.desfaseZ * (1 + pTallo));
      s.malla.scale.set(esc * 1.12, esc * 0.88, esc * 1.12);
      s.malla.rotation.y = s.faseRot + p * 1.8;
      s.mat.emissiveIntensity = calorTallo * (0.95 - s.frac * 0.3);
      s.mat.opacity = evaluarCurva('outCubic', lim(pTallo * 2.2, 0, 1)) * disipacionFinal * 0.92;
    }

    // --- Etapa 5: Copa de hongo oscura (0.18 -> 1.0)
    const pCopa = lim((p - 0.18) / 0.58, 0, 1);
    const visCopa = p > 0.18;
    const alturaCopa = 1.55 + evaluarCurva('outCubic', pCopa) * 2.85;
    const expCopa = 0.42 + evaluarCurva('outCubic', pCopa) * 1.35;
    const calorCopa = lim(1 - (p - 0.2) / 0.52, 0, 1);
    for (let i = 0; i < copaBollos.length; i++) {
      const c = copaBollos[i];
      c.malla.visible = visCopa;
      if (!visCopa) continue;
      c.malla.position.set(
        c.dirX * expCopa,
        alturaCopa + c.dirY * expCopa * 0.95,
        c.dirZ * expCopa
      );
      const esc = c.tam * (0.45 + expCopa * 0.65);
      c.malla.scale.set(esc * 1.12, esc * 0.86, esc * 1.12);
      c.malla.rotation.set(c.velRot * p, c.faseRot + p * 1.5, c.velRot * p * 0.6);
      c.mat.emissiveIntensity = calorCopa * 0.85;
      c.mat.opacity = evaluarCurva('outCubic', lim(pCopa * 2.4, 0, 1)) * disipacionFinal * 0.95;
    }

    // --- Etapa 6: Escombros volando (0.03 -> 0.96)
    const gEsc = 13.5;
    for (let i = 0; i < escombros.length; i++) {
      const e = escombros[i];
      const u = lim((p - e.retraso) / 0.9, 0, 1);
      if (u <= 0 || u >= 1) {
        e.malla.visible = false;
        continue;
      }
      e.malla.visible = true;
      const t = u * 1.15;
      const tImp = (e.vy + Math.sqrt(e.vy * e.vy + 2 * gEsc * 0.35)) / gEsc;
      let x;
      let y;
      let z;
      if (t <= tImp) {
        x = e.vx * t;
        y = 0.35 + e.vy * t - 0.5 * gEsc * t * t;
        z = e.vz * t;
      } else {
        const dt = t - tImp;
        const vyR = Math.abs(e.vy - gEsc * tImp) * 0.32;
        x = e.vx * tImp + e.vx * 0.55 * dt;
        y = Math.max(0.08, vyR * dt - 0.5 * gEsc * dt * dt);
        z = e.vz * tImp + e.vz * 0.55 * dt;
      }
      e.malla.position.set(x, y, z);
      e.malla.rotation.set(e.giro[0] * t, e.giro[1] * t, e.giro[2] * t);
      const fadeE = 1 - evaluarCurva('smootherstep', lim((u - 0.72) / 0.28, 0, 1));
      e.malla.scale.setScalar(e.tam * (0.4 + 0.6 * fadeE));
      e.mat.emissiveIntensity = Math.max(0, 1 - u * 2.2) * 0.9;
      e.mat.opacity = fadeE;
    }
  }

  actualizar(0);
  return { grupo, actualizar };
}

// ============================================================================
// 4. crearConfeti3D
// ============================================================================

export function crearConfeti3D({
  cantidad = 48,
  colores = [0xe63946, 0xffbe0b, 0x3a86ff, 0x2ec4b6, 0xff99c8],
  area = [8, 6, 8],
  semilla = 4,
} = {}) {
  const rng = crearRng(semilla);
  const grupo = new THREE.Group();
  grupo.name = 'vfx_confeti_3d';

  const ancho = area[0] ?? 8;
  const alto = area[1] ?? 6;
  const profundo = area[2] ?? 8;
  const paleta = Array.isArray(colores) && colores.length > 0 ? colores : [0xe63946, 0xffbe0b, 0x3a86ff];

  const texConfeti = obtenerTexturaConfeti(400 + semilla);

  // 2 geometrías con curvatura sutil para reflejos especulares naturales
  const geoRect = new THREE.PlaneGeometry(0.18, 0.1, 3, 1);
  {
    const pos = geoRect.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, Math.sin((x / 0.18) * Math.PI) * 0.022);
    }
    geoRect.computeVertexNormals();
  }
  const geoTira = new THREE.PlaneGeometry(0.24, 0.065, 4, 1);
  {
    const pos = geoTira.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, Math.cos((x / 0.24) * Math.PI * 1.5) * 0.028);
    }
    geoTira.computeVertexNormals();
  }

  const materiales = paleta.map((col) => new THREE.MeshStandardMaterial({
    color: col,
    map: texConfeti,
    roughness: 0.35,
    metalness: 0.18,
    side: THREE.DoubleSide,
  }));

  const piezas = [];
  for (let i = 0; i < cantidad; i++) {
    const geo = i % 3 === 0 ? geoTira : geoRect;
    const mat = materiales[i % materiales.length];
    const malla = new THREE.Mesh(geo, mat);
    grupo.add(malla);

    piezas.push({
      malla,
      x0: (rng() - 0.5) * ancho,
      y0: rng() * alto,
      z0: (rng() - 0.5) * profundo,
      velCaida: 0.85 + rng() * 1.15,
      ampX: 0.22 + rng() * 0.48,
      ampZ: 0.18 + rng() * 0.42,
      frecOsc: 1.4 + rng() * 2.4,
      fase: rng() * Math.PI * 2,
      rot0: [rng() * Math.PI * 2, rng() * Math.PI * 2, rng() * Math.PI * 2],
      velRot: [(rng() - 0.5) * 6.5, (rng() - 0.5) * 5.2, (rng() - 0.5) * 6.0],
      escala: 0.75 + rng() * 0.65,
    });
  }

  function actualizar(t = 0) {
    const tiempo = Number.isFinite(t) ? t : 0;
    const mitadAlto = alto * 0.5;

    for (let i = 0; i < piezas.length; i++) {
      const p = piezas[i];
      const recorrido = ((p.y0 + tiempo * p.velCaida) % alto + alto) % alto;
      const y = mitadAlto - recorrido;
      const uAlto = recorrido / alto;

      // Aparición y desaparición suave en bordes del bucle
      const bordeSup = lim(uAlto / 0.08, 0, 1);
      const bordeInf = lim((1 - uAlto) / 0.1, 0, 1);
      const esc = p.escala * Math.min(bordeSup, bordeInf);

      const x = p.x0 + Math.sin(tiempo * p.frecOsc + p.fase) * p.ampX;
      const z = p.z0 + Math.cos(tiempo * (p.frecOsc * 0.82) + p.fase * 1.3) * p.ampZ;

      p.malla.position.set(x, y, z);
      p.malla.rotation.set(
        p.rot0[0] + p.velRot[0] * tiempo,
        p.rot0[1] + p.velRot[1] * tiempo,
        p.rot0[2] + p.velRot[2] * tiempo
      );
      p.malla.scale.setScalar(esc);
    }
  }

  actualizar(0);
  return { grupo, actualizar };
}

// ============================================================================
// 5. crearEstelaLuminosa3D
// ============================================================================

export function crearEstelaLuminosa3D(
  curvaTHREE,
  {
    uInicio = 0,
    uFin = 1,
    color = 0xffc845,
    radio = 0.24,
    segmentos = 48,
  } = {}
) {
  const segs = Math.max(8, Math.floor(segmentos));
  const radiales = 10;
  const u0 = lim(uInicio, 0, 1);
  const u1 = lim(uFin, 0, 1);

  // Construimos sub-curva muestreada entre uInicio y uFin
  const puntos = [];
  for (let i = 0; i <= segs; i++) {
    const frac = i / segs;
    const u = u0 + (u1 - u0) * frac;
    const pt = curvaTHREE && typeof curvaTHREE.getPointAt === 'function'
      ? curvaTHREE.getPointAt(u)
      : new THREE.Vector3((frac - 0.5) * 4, 0, 0);
    puntos.push(pt.clone());
  }
  const subCurva = new THREE.CatmullRomCurve3(puntos);

  function construirTuboAfinado(radioTubo) {
    const geo = new THREE.TubeGeometry(subCurva, segs, radioTubo, radiales, false);
    const pos = geo.attributes.position;
    const centros = [];
    for (let i = 0; i <= segs; i++) {
      centros.push(subCurva.getPointAt(i / segs));
    }
    const anilloVerts = radiales + 1;
    for (let i = 0; i <= segs; i++) {
      const frac = i / segs;
      // Perfil afinado en las puntas (0 y 1)
      const perfil = Math.pow(Math.sin(frac * Math.PI), 0.45);
      const factor = Math.max(0.06, perfil);
      const c = centros[i];
      for (let j = 0; j < anilloVerts; j++) {
        const idx = i * anilloVerts + j;
        if (idx >= pos.count) break;
        const vx = pos.getX(idx) - c.x;
        const vy = pos.getY(idx) - c.y;
        const vz = pos.getZ(idx) - c.z;
        pos.setXYZ(idx, c.x + vx * factor, c.y + vy * factor, c.z + vz * factor);
      }
    }
    geo.computeVertexNormals();
    return geo;
  }

  const tex = obtenerTexturaEstela(color).clone();
  tex.needsUpdate = true;
  tex.repeat.set(3.0, 1.0);

  const geoExterior = construirTuboAfinado(radio);
  const matExterior = new THREE.MeshBasicMaterial({
    color,
    map: tex,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const malla = new THREE.Mesh(geoExterior, matExterior);
  malla.name = 'vfx_estela_luminosa_3d';

  // Núcleo interior blanco-incandescente emparentado para volumen luminoso
  const geoNucleo = construirTuboAfinado(radio * 0.42);
  const matNucleo = new THREE.MeshBasicMaterial({
    color: 0xfffbe8,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const nucleo = new THREE.Mesh(geoNucleo, matNucleo);
  malla.add(nucleo);

  const colorBase = new THREE.Color(color);
  const colorBrillo = new THREE.Color(0xffffff);

  function actualizar(t = 0, intensidad = 1) {
    const tiempo = Number.isFinite(t) ? t : 0;
    const intens = lim(intensidad ?? 1, 0, 2);

    if (intens <= 0.001) {
      malla.visible = false;
      return;
    }
    malla.visible = true;

    // Flujo de energía determinista a lo largo de la curva
    tex.offset.x = -(tiempo * 1.65) % 1;

    const pulso = 0.84 + 0.16 * (0.65 * Math.sin(tiempo * 8.5) + 0.35 * Math.cos(tiempo * 14.2));
    matExterior.opacity = lim(0.86 * pulso * intens, 0, 1);
    matExterior.color.copy(colorBase).lerp(colorBrillo, lim((intens - 0.8) * 0.35 + (pulso - 0.84), 0, 0.65));

    matNucleo.opacity = lim(0.92 * pulso * intens, 0, 1);
  }

  actualizar(0, 1);
  return { malla, actualizar };
}

// ============================================================================
// 6. crearLineasAccion3D
// ============================================================================

export function crearLineasAccion3D({
  color = 0xffffff,
  cantidad = 18,
  radio = 4.5,
  semilla = 5,
} = {}) {
  const rng = crearRng(semilla);
  const grupo = new THREE.Group();
  grupo.name = 'vfx_lineas_accion_3d';

  const texLinea = obtenerTexturaLineaAccion();
  // Cono estilizado muy fino y afilado orientado sobre el eje Y
  const geoLinea = new THREE.ConeGeometry(0.055, 1.0, 5, 1, true);

  const lineas = [];
  for (let i = 0; i < cantidad; i++) {
    const ang = (i / cantidad) * Math.PI * 2 + (rng() - 0.5) * (Math.PI / cantidad);
    const zProf = (rng() - 0.5) * (radio * 0.45);
    const largoBase = radio * (0.45 + rng() * 0.48);
    const grosorBase = 0.7 + rng() * 1.1;

    const mat = new THREE.MeshBasicMaterial({
      color,
      map: texLinea,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const malla = new THREE.Mesh(geoLinea, mat);
    grupo.add(malla);

    lineas.push({
      malla,
      mat,
      ang,
      zProf,
      radioRel: 0.72 + rng() * 0.38,
      largoBase,
      grosorBase,
      frec: 11 + rng() * 12,
      fase: rng() * Math.PI * 2,
    });
  }

  const dirRadial = new THREE.Vector3();

  function actualizar(t = 0, intensidad = 1) {
    const intens = lim(intensidad ?? 1, 0, 2);
    if (intens <= 0.001) {
      grupo.visible = false;
      return;
    }
    grupo.visible = true;

    const tiempo = Number.isFinite(t) ? t : 0;
    // Giro sutil determinista para dinamismo
    grupo.rotation.z = tiempo * 0.35;

    for (let i = 0; i < lineas.length; i++) {
      const l = lineas[i];
      const onda = 0.5 + 0.5 * Math.sin(tiempo * l.frec + l.fase);
      const pulso = 0.45 + 0.55 * onda;

      const distCentro = radio * l.radioRel * (0.88 + 0.24 * (1 - onda));
      const x = Math.cos(l.ang) * distCentro;
      const y = Math.sin(l.ang) * distCentro;

      l.malla.position.set(x, y, l.zProf);
      // Apuntar la punta del cono hacia el centro (foco del impacto)
      dirRadial.set(-Math.cos(l.ang), -Math.sin(l.ang), 0).normalize();
      l.malla.quaternion.setFromUnitVectors(EJE_Y, dirRadial);

      const largo = l.largoBase * (0.65 + 0.65 * pulso) * (0.6 + 0.4 * intens);
      const grosor = l.grosorBase * (0.7 + 0.45 * pulso) * Math.min(1.4, intens);
      l.malla.scale.set(grosor, largo, grosor);
      l.mat.opacity = lim(0.92 * pulso * intens, 0, 1);
    }
  }

  actualizar(0, 1);
  return { grupo, actualizar };
}
