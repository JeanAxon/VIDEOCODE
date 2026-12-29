// Casa típica de EE. UU. (estilo Colonial / Craftsman suburbano de 2 pisos) 100% procedural y modular.
// Permite armarla pieza a pieza desde la cimentación hasta el techo, o separarla en vista explosionada (despiece).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { azar, lienzo, lim, mate, paso, mez, sombraApoyo } from './malla.js';

/** Lista ordenada de las capas/piezas de la casa, de abajo hacia arriba. */
export const PIEZAS_CASA_USA = [
  { id: 'terreno', nombre: 'Terreno y entrada', orden: 0, dx: 0, dy: -0.9, dz: 0 },
  { id: 'cimentacion', nombre: 'Cimentación', orden: 1, dx: 0, dy: 0.0, dz: 0 },
  { id: 'estructura_pb', nombre: 'Estructura PB (madera)', orden: 2, dx: -1.8, dy: 0.85, dz: 0 },
  { id: 'piso_pb', nombre: 'Piso e interior PB', orden: 3, dx: 0, dy: 0.45, dz: -0.9 },
  { id: 'paredes_pb', nombre: 'Fachada PB (siding)', orden: 4, dx: 0, dy: 1.0, dz: 0 },
  { id: 'porche', nombre: 'Porche frontal', orden: 5, dx: -0.4, dy: 1.0, dz: 2.3 },
  { id: 'garaje', nombre: 'Garaje lateral', orden: 6, dx: 2.9, dy: 0.9, dz: 0.2 },
  { id: 'entrepiso', nombre: 'Entrepiso y viguetas', orden: 7, dx: 0, dy: 2.2, dz: 0 },
  { id: 'estructura_pa', nombre: 'Estructura PA (madera)', orden: 8, dx: -1.8, dy: 3.3, dz: 0 },
  { id: 'paredes_pa', nombre: 'Fachada PA (siding)', orden: 9, dx: 0, dy: 3.5, dz: 0 },
  { id: 'techo', nombre: 'Techo, buhardillas y chimenea', orden: 10, dx: 0, dy: 5.7, dz: 0 },
  { id: 'detalles', nombre: 'Jardín, luces y buzón', orden: 11, dx: 0, dy: 0.2, dz: 1.4 },
];

// Dimensiones base en metros (1 unidad = 1 m).
const M = {
  // Cuerpo principal centrado en x = -1.2, z = -0.3
  cx: -1.2,
  cz: -0.3,
  W: 6.2,
  D: 5.2,
  WT: 0.16,
  // Cimentación
  Y0: 0.42,
  // Planta baja
  H1: 2.65,
  // Entrepiso
  HT: 0.18,
  // Planta alta
  H2: 2.45,
  // Techo
  cumbreraH: 2.05,
  aleroZ: 0.42,
  aleroX: 0.36,
  // Porche
  porcheD: 1.48,
  // Garaje (pegado a la derecha)
  GW: 3.2,
  GD: 4.5,
  GH: 2.58,
  G_Y0: 0.16,
  G_CUMBRERA: 1.38,
};
M.x0 = M.cx - M.W / 2; // -4.3
M.x1 = M.cx + M.W / 2; // +1.9
M.z0 = M.cz - M.D / 2; // -2.9
M.z1 = M.cz + M.D / 2; // +2.3
M.Y1 = M.Y0 + M.H1; // 3.07 (tope de PB)
M.Y2 = M.Y1 + M.HT; // 3.25 (piso de PA)
M.Y3 = M.Y2 + M.H2; // 5.70 (alero principal)
M.gx = M.x1 + M.GW / 2; // +3.5
M.gz = M.z1 - M.GD / 2; // +0.05

// --- Texturas procedurales deterministas ---

function crearTexSiding(colorBase = '#dde3e8', rx = 2, ry = 4) {
  const cBase = new THREE.Color(colorBase);
  const t = lienzo(256, 256, (g, w, h) => {
    g.fillStyle = `#${cBase.getHexString()}`;
    g.fillRect(0, 0, w, h);
    const tablas = 8;
    const alto = h / tablas;
    for (let i = 0; i < tablas; i += 1) {
      const y = i * alto;
      const brillo = (azar(i * 17 + 3) - 0.5) * 0.05;
      const col = cBase.clone().offsetHSL(0, 0, brillo);
      g.fillStyle = `#${col.getHexString()}`;
      g.fillRect(0, y, w, alto);
      // Gradiente suave simulando el traslape horizontal (clapboard)
      const grad = g.createLinearGradient(0, y, 0, y + alto);
      grad.addColorStop(0, 'rgba(255,255,255,0.12)');
      grad.addColorStop(0.78, 'rgba(0,0,0,0.03)');
      grad.addColorStop(0.92, 'rgba(15,22,30,0.22)');
      grad.addColorStop(1, 'rgba(10,16,24,0.34)');
      g.fillStyle = grad;
      g.fillRect(0, y, w, alto);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

function crearTexTejas(colorBase = '#323942', rx = 4, ry = 4) {
  const cBase = new THREE.Color(colorBase);
  const t = lienzo(256, 256, (g, w, h) => {
    g.fillStyle = `#${cBase.clone().multiplyScalar(0.72).getHexString()}`;
    g.fillRect(0, 0, w, h);
    const filas = 8;
    const cols = 6;
    const fh = h / filas;
    const fw = w / cols;
    for (let r = 0; r < filas; r += 1) {
      const off = (r % 2) * (fw * 0.5);
      for (let c = -1; c <= cols; c += 1) {
        const x = c * fw + off;
        const y = r * fh;
        const v = (azar(r * 31 + c * 11 + 7) - 0.5) * 0.08;
        const col = cBase.clone().offsetHSL(0, 0, v);
        g.fillStyle = `#${col.getHexString()}`;
        g.fillRect(x + 1, y + 1, fw - 2, fh - 2);
        // Sombra inferior de cada teja
        g.fillStyle = 'rgba(0,0,0,0.28)';
        g.fillRect(x, y + fh - 3, fw, 3);
      }
    }
    // Granulado asfáltico fino
    for (let i = 0; i < 1600; i += 1) {
      const px = azar(i * 3 + 1) * w;
      const py = azar(i * 5 + 2) * h;
      g.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';
      g.fillRect(px, py, 2, 2);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

function crearTexLadrillo(colorBase = '#944332', rx = 1.5, ry = 3) {
  const cBase = new THREE.Color(colorBase);
  const t = lienzo(256, 256, (g, w, h) => {
    g.fillStyle = '#c8c0b4'; // mortero
    g.fillRect(0, 0, w, h);
    const filas = 10;
    const cols = 4;
    const fh = h / filas;
    const fw = w / cols;
    for (let r = 0; r < filas; r += 1) {
      const off = (r % 2) * (fw * 0.5);
      for (let c = -1; c <= cols; c += 1) {
        const v = (azar(r * 19 + c * 29 + 5) - 0.5) * 0.1;
        const col = cBase.clone().offsetHSL(v * 0.15, 0, v);
        g.fillStyle = `#${col.getHexString()}`;
        g.fillRect(c * fw + off + 2, r * fh + 2, fw - 4, fh - 4);
      }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

function crearTexConcreto(colorBase = '#b8b5ad', rx = 3, ry = 3) {
  const t = lienzo(256, 256, (g, w, h) => {
    g.fillStyle = colorBase;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2200; i += 1) {
      const px = azar(i * 7 + 1) * w;
      const py = azar(i * 11 + 3) * h;
      const s = 1 + azar(i * 13) * 3;
      g.fillStyle = i % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(30,28,24,0.07)';
      g.fillRect(px, py, s, s);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

function crearTexCesped() {
  const t = lienzo(256, 256, (g, w, h) => {
    g.fillStyle = '#4e7c3e';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i += 1) {
      const px = azar(i * 13 + 2) * w;
      const py = azar(i * 17 + 5) * h;
      g.fillStyle = i % 3 === 0 ? 'rgba(130,175,85,0.20)' : i % 3 === 1 ? 'rgba(42,74,30,0.22)' : 'rgba(105,150,70,0.16)';
      g.fillRect(px, py, 2 + azar(i) * 3, 2 + azar(i + 9) * 3);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 4);
  return t;
}

function crearTexMaderaTablas(colorBase = '#c9a679', rx = 2, ry = 2) {
  const cBase = new THREE.Color(colorBase);
  const t = lienzo(256, 256, (g, w, h) => {
    const bandas = 8;
    const bw = h / bandas;
    for (let i = 0; i < bandas; i += 1) {
      const col = cBase.clone().offsetHSL(0, 0, (azar(i * 23) - 0.5) * 0.08);
      g.fillStyle = `#${col.getHexString()}`;
      g.fillRect(0, i * bw, w, bw);
      g.fillStyle = 'rgba(55,32,14,0.22)';
      g.fillRect(0, (i + 1) * bw - 1.5, w, 1.5);
      for (let s = 0; s < 14; s += 1) {
        g.fillStyle = s % 2 ? 'rgba(70,40,16,0.08)' : 'rgba(255,230,190,0.08)';
        g.fillRect(0, i * bw + azar(i * 50 + s) * (bw - 2), w, 1.5);
      }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

// --- Helpers de geometría ---

function bloque(w, h, d, mat, x = 0, y = 0, z = 0, r = 0.012) {
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w * 0.4, h * 0.4, d * 0.4)) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Construye una pared con huecos reales (usando THREE.Shape + ExtrudeGeometry). */
function paredConHuecos(ancho, alto, espesor, huecos, mat, uEscala = 0.45, vEscala = 0.45) {
  const s = new THREE.Shape();
  s.moveTo(-ancho / 2, 0);
  s.lineTo(ancho / 2, 0);
  s.lineTo(ancho / 2, alto);
  s.lineTo(-ancho / 2, alto);
  s.closePath();

  for (const h of huecos) {
    const p = new THREE.Path();
    const x0 = h.x - h.w / 2;
    const x1 = h.x + h.w / 2;
    const y0 = h.y;
    const y1 = h.y + h.h;
    p.moveTo(x0, y0);
    p.lineTo(x1, y0);
    p.lineTo(x1, y1);
    p.lineTo(x0, y1);
    p.closePath();
    s.holes.push(p);
  }

  const geo = new THREE.ExtrudeGeometry(s, { depth: espesor, bevelEnabled: false });
  geo.translate(0, 0, -espesor / 2);
  // Ajustar UVs para que el siding siempre corra horizontal a escala constante.
  const uv = geo.attributes.uv;
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    uv.setXY(i, pos.getX(i) * uEscala, pos.getY(i) * vEscala);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Tímpano triangular extruido (pared lateral bajo el techo a dos aguas). */
function timpano(ancho, alto, espesor, mat, uEscala = 0.45, vEscala = 0.45) {
  const s = new THREE.Shape();
  s.moveTo(-ancho / 2, 0);
  s.lineTo(ancho / 2, 0);
  s.lineTo(0, alto);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: espesor, bevelEnabled: false });
  geo.translate(0, 0, -espesor / 2);
  const uv = geo.attributes.uv;
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    uv.setXY(i, pos.getX(i) * uEscala, pos.getY(i) * vEscala);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Ventana doble guillotina americana con moldura blanca, parteluz, vidrio cálido y contraventanas. */
function crearVentana(w, h, mats, { shutters = true, profundidad = 0.19 } = {}) {
  const g = new THREE.Group();
  const marco = 0.065;
  // Caja perimetral blanca
  g.add(bloque(w + marco * 1.4, marco, profundidad + 0.04, mats.trim, 0, h / 2, 0.015, 0.008)); // dintel
  g.add(bloque(w + marco * 1.8, marco * 1.15, profundidad + 0.08, mats.trim, 0, -h / 2, 0.03, 0.008)); // alféizar
  g.add(bloque(marco, h, profundidad + 0.03, mats.trim, -w / 2 - marco * 0.25, 0, 0.01, 0.006));
  g.add(bloque(marco, h, profundidad + 0.03, mats.trim, w / 2 + marco * 0.25, 0, 0.01, 0.006));

  // Fondo interior cálido para que se sienta habitada desde cualquier ángulo
  g.add(bloque(w - 0.02, h - 0.02, 0.02, mats.interiorLuz, 0, 0, -0.02, 0));
  // Vidrio reflexivo
  g.add(bloque(w - 0.01, h - 0.01, 0.016, mats.vidrio, 0, 0, 0.015, 0));

  // Parteluces (muntins)
  g.add(bloque(w - 0.02, 0.038, 0.04, mats.trim, 0, 0, 0.022, 0.004)); // barra central
  g.add(bloque(0.02, h - 0.02, 0.03, mats.trim, 0, 0, 0.022, 0.002));
  g.add(bloque(w - 0.02, 0.018, 0.03, mats.trim, 0, h * 0.25, 0.022, 0.002));
  g.add(bloque(w - 0.02, 0.018, 0.03, mats.trim, 0, -h * 0.25, 0.022, 0.002));

  // Contraventanas (shutters) con relieve de listones
  if (shutters) {
    const sw = Math.min(0.30, w * 0.28);
    for (const lado of [-1, 1]) {
      const sx = lado * (w / 2 + marco * 0.8 + sw / 2 + 0.02);
      const sg = new THREE.Group();
      sg.position.set(sx, 0, profundidad * 0.5 + 0.015);
      sg.add(bloque(sw, h + 0.02, 0.035, mats.shutter, 0, 0, 0, 0.006));
      for (let i = -3; i <= 3; i += 1) {
        if (i === 0) continue;
        sg.add(bloque(sw - 0.06, 0.022, 0.012, mats.shutterOscuro, 0, i * (h * 0.12), 0.018, 0.003));
      }
      g.add(sg);
    }
  }
  return g;
}

/** Entramado de madera (wall framing) de un tramo recto. */
function tramoFraming(largo, alto, espesor, matMadera, { huecos = [], pasoMontante = 0.62 } = {}) {
  const g = new THREE.Group();
  const sAncho = 0.055;
  // Solera inferior y doble solera superior
  g.add(bloque(largo, 0.06, espesor, matMadera, 0, 0.03, 0, 0.004));
  g.add(bloque(largo, 0.09, espesor, matMadera, 0, alto - 0.045, 0, 0.004));

  const n = Math.max(2, Math.round(largo / pasoMontante));
  for (let i = 0; i <= n; i += 1) {
    const x = -largo / 2 + (largo * i) / n;
    const choca = huecos.find((h) => x > h.x - h.w / 2 + 0.04 && x < h.x + h.w / 2 - 0.04);
    if (!choca) {
      g.add(bloque(sAncho, alto - 0.15, espesor, matMadera, x, alto / 2 - 0.015, 0, 0.004));
    } else {
      // Cripple studs arriba/abajo del hueco
      if (choca.y > 0.16) {
        g.add(bloque(sAncho, choca.y - 0.06, espesor, matMadera, x, 0.06 + (choca.y - 0.06) / 2, 0, 0.004));
      }
      const altoResto = alto - 0.09 - (choca.y + choca.h + 0.08);
      if (altoResto > 0.08) {
        g.add(bloque(sAncho, altoResto, espesor, matMadera, x, choca.y + choca.h + 0.08 + altoResto / 2, 0, 0.004));
      }
    }
  }
  // Cabezales y jambas de cada hueco
  for (const h of huecos) {
    g.add(bloque(h.w + 0.14, 0.12, espesor + 0.005, matMadera, h.x, h.y + h.h + 0.06, 0, 0.004)); // header
    if (h.y > 0.1) g.add(bloque(h.w + 0.10, 0.06, espesor, matMadera, h.x, h.y - 0.03, 0, 0.004)); // sill
    g.add(bloque(0.06, h.h + 0.06, espesor, matMadera, h.x - h.w / 2 - 0.03, h.y + h.h / 2, 0, 0.004));
    g.add(bloque(0.06, h.h + 0.06, espesor, matMadera, h.x + h.w / 2 + 0.03, h.y + h.h / 2, 0, 0.004));
  }
  return g;
}

/**
 * Crea una casa típica de EE. UU. modular con despiece y armado pieza a pieza.
 */
export function crearCasaUSA({
  colorSiding = '#d9e0e6',
  colorTecho = '#303740',
  colorPuerta = '#a62c2b',
  colorShutter = '#263849',
  colorLadrillo = '#944332',
  colorTrim = '#f4f2ec',
} = {}) {
  const raiz = new THREE.Group();
  raiz.name = 'casa_usa';

  const mats = {
    cesped: mate('#ffffff', { map: crearTexCesped(), roughness: 0.92 }),
    concreto: mate('#ffffff', { map: crearTexConcreto('#b8b5ad', 2.5, 2.5), roughness: 0.88 }),
    concretoOscuro: mate('#ffffff', { map: crearTexConcreto('#8c8982', 2, 1), roughness: 0.9 }),
    asfalto: mate('#ffffff', { map: crearTexConcreto('#9d9b94', 2, 3), roughness: 0.92 }),
    siding: mate('#ffffff', { map: crearTexSiding(colorSiding, 1, 1), roughness: 0.68 }),
    trim: mate(colorTrim, { roughness: 0.42 }),
    techo: mate('#ffffff', { map: crearTexTejas(colorTecho, 3.5, 2.4), roughness: 0.86 }),
    techoChico: mate('#ffffff', { map: crearTexTejas(colorTecho, 2.2, 1.2), roughness: 0.86 }),
    ladrillo: mate('#ffffff', { map: crearTexLadrillo(colorLadrillo, 1.2, 4.5), roughness: 0.85 }),
    ladrilloBase: mate('#ffffff', { map: crearTexLadrillo(colorLadrillo, 0.8, 0.9), roughness: 0.86 }),
    maderaEstructura: mate('#ffffff', { map: crearTexMaderaTablas('#cfab76', 1, 1), roughness: 0.78 }),
    maderaPiso: mate('#ffffff', { map: crearTexMaderaTablas('#a67546', 2.5, 2.5), roughness: 0.55 }),
    porchePiso: mate('#8b7d6b', { roughness: 0.72 }),
    puerta: mate(colorPuerta, { roughness: 0.36 }),
    shutter: mate(colorShutter, { roughness: 0.55 }),
    shutterOscuro: mate(new THREE.Color(colorShutter).multiplyScalar(0.76), { roughness: 0.6 }),
    vidrio: new THREE.MeshPhysicalMaterial({ color: '#8ab4d6', roughness: 0.08, metalness: 0.1, transmission: 0.25, transparent: true, opacity: 0.68, reflectivity: 0.9 }),
    interiorLuz: new THREE.MeshStandardMaterial({ color: '#ffdfa8', emissive: '#ffbc6b', emissiveIntensity: 0.52, roughness: 0.9 }),
    paredInterior: mate('#ece6da', { roughness: 0.88 }),
    laton: new THREE.MeshStandardMaterial({ color: '#d7b25f', metalness: 0.88, roughness: 0.24 }),
    aluminio: new THREE.MeshStandardMaterial({ color: '#dfe3e8', metalness: 0.62, roughness: 0.35 }),
    negro: mate('#22262b', { roughness: 0.48 }),
    buzon: new THREE.MeshStandardMaterial({ color: '#2b323b', metalness: 0.5, roughness: 0.42 }),
    banderaRoja: mate('#d1352b', { roughness: 0.45 }),
    follaje1: mate('#3f6e38', { roughness: 0.88 }),
    follaje2: mate('#528342', { roughness: 0.85 }),
    tronco: mate('#5d432e', { roughness: 0.92 }),
    luzFarol: new THREE.MeshStandardMaterial({ color: '#fff1c9', emissive: '#ffcf70', emissiveIntensity: 1.6, roughness: 0.2 }),
  };

  // --- Contenedores de cada pieza ---
  const piezas = {};
  for (const def of PIEZAS_CASA_USA) {
    const g = new THREE.Group();
    g.name = def.id;
    raiz.add(g);
    piezas[def.id] = { grupo: g, def };
  }

  // =========================================================
  // 1. TERRENO Y ENTRADA
  // =========================================================
  {
    const g = piezas.terreno.grupo;
    g.add(bloque(13.6, 0.30, 11.4, mats.cesped, 0.4, -0.15, 0.4, 0.04));
    // Borde sutil de tierra/corte de maqueta
    const sombra = sombraApoyo(6.2, 0.28);
    sombra.position.set(0.1, 0.005, 0.0);
    g.add(sombra);
    // Acera frontal
    g.add(bloque(13.6, 0.05, 0.82, mats.concreto, 0.4, 0.025, 5.15, 0.01));
    // Driveway del garaje
    g.add(bloque(2.95, 0.055, 3.05, mats.asfalto, M.gx, 0.0275, 3.82, 0.01));
    // Camino del porche hacia la acera
    g.add(bloque(1.38, 0.045, 0.86, mats.concreto, M.cx, 0.0225, 4.78, 0.01));
  }

  // =========================================================
  // 2. CIMENTACIÓN
  // =========================================================
  {
    const g = piezas.cimentacion.grupo;
    // Losa principal elevada (estilo basement / crawlspace)
    g.add(bloque(M.W + 0.14, M.Y0, M.D + 0.14, mats.concretoOscuro, M.cx, M.Y0 / 2, M.cz, 0.015));
    // Murete de piedra/concreto frontal con borde superior
    g.add(bloque(M.W + 0.24, 0.06, M.D + 0.24, mats.concreto, M.cx, M.Y0 - 0.03, M.cz, 0.01));
    // Losa del garaje
    g.add(bloque(M.GW + 0.12, M.G_Y0, M.GD + 0.12, mats.concretoOscuro, M.gx, M.G_Y0 / 2, M.gz, 0.012));
    // Pequeñas ventilaciones de sótano en fachada lateral
    for (const zOff of [-1.2, 0.9]) {
      g.add(bloque(0.06, 0.18, 0.48, mats.negro, M.x0 - 0.06, 0.21, M.cz + zOff, 0.005));
    }
  }

  // =========================================================
  // 3. ESTRUCTURA PB (FRAMING DE MADERA)
  // =========================================================
  const huecosPB_F = [
    { x: 0, y: 0.02, w: 1.04, h: 2.16 }, // puerta
    { x: -1.9, y: 0.78, w: 1.16, h: 1.38 },
    { x: 1.9, y: 0.78, w: 1.16, h: 1.38 },
  ];
  const huecosPB_B = [
    { x: -1.5, y: 0.78, w: 1.16, h: 1.38 },
    { x: 1.4, y: 0.04, w: 1.55, h: 2.08 }, // puerta patio trasera
  ];
  const huecosPB_L = [
    { x: -1.1, y: 0.78, w: 1.08, h: 1.32 },
    { x: 1.1, y: 0.78, w: 1.08, h: 1.32 },
  ];
  {
    const g = piezas.estructura_pb.grupo;
    const fF = tramoFraming(M.W - 0.16, M.H1, 0.11, mats.maderaEstructura, { huecos: huecosPB_F });
    fF.position.set(M.cx, M.Y0, M.z1 - 0.14);
    g.add(fF);
    const fB = tramoFraming(M.W - 0.16, M.H1, 0.11, mats.maderaEstructura, { huecos: huecosPB_B });
    fB.position.set(M.cx, M.Y0, M.z0 + 0.14);
    g.add(fB);
    const fL = tramoFraming(M.D - 0.28, M.H1, 0.11, mats.maderaEstructura, { huecos: huecosPB_L });
    fL.rotation.y = Math.PI / 2;
    fL.position.set(M.x0 + 0.14, M.Y0, M.cz);
    g.add(fL);
    const fR = tramoFraming(M.D - 0.28, M.H1, 0.11, mats.maderaEstructura, { huecos: [] });
    fR.rotation.y = Math.PI / 2;
    fR.position.set(M.x1 - 0.14, M.Y0, M.cz);
    g.add(fR);
  }

  // =========================================================
  // 4. PISO E INTERIOR PB
  // =========================================================
  {
    const g = piezas.piso_pb.grupo;
    g.add(bloque(M.W - 0.24, 0.08, M.D - 0.24, mats.maderaPiso, M.cx, M.Y0 + 0.04, M.cz, 0.008));
    // Muro divisor interior parcial (da realismo al desarmar)
    g.add(bloque(0.11, M.H1 - 0.08, 2.75, mats.paredInterior, M.cx - 0.65, M.Y0 + (M.H1 - 0.08) / 2, M.z0 + 1.5, 0.006));
    // Escalera interior de madera hacia planta alta
    const escalones = 10;
    for (let i = 0; i < escalones; i += 1) {
      const sy = M.Y0 + 0.18 + i * ((M.H1 + M.HT) / escalones);
      const sx = M.cx - 2.3 + i * 0.26;
      g.add(bloque(0.28, 0.07, 0.92, mats.maderaPiso, sx, sy, M.z0 + 0.88, 0.006));
    }
    // Pequeña isla de cocina
    g.add(bloque(1.35, 0.86, 0.72, mats.trim, M.cx + 1.35, M.Y0 + 0.47, M.z0 + 1.15, 0.01));
    g.add(bloque(1.42, 0.05, 0.80, mats.concretoOscuro, M.cx + 1.35, M.Y0 + 0.91, M.z0 + 1.15, 0.008));
  }

  // =========================================================
  // 5. PAREDES EXTERIORES PB (SIDING)
  // =========================================================
  {
    const g = piezas.paredes_pb.grupo;
    const pF = paredConHuecos(M.W, M.H1, M.WT, huecosPB_F, mats.siding);
    pF.position.set(M.cx, M.Y0, M.z1 - M.WT / 2);
    g.add(pF);
    const pB = paredConHuecos(M.W, M.H1, M.WT, huecosPB_B, mats.siding);
    pB.position.set(M.cx, M.Y0, M.z0 + M.WT / 2);
    g.add(pB);
    const pL = paredConHuecos(M.D - M.WT * 2, M.H1, M.WT, huecosPB_L, mats.siding);
    pL.rotation.y = Math.PI / 2;
    pL.position.set(M.x0 + M.WT / 2, M.Y0, M.cz);
    g.add(pL);
    const pR = paredConHuecos(M.D - M.WT * 2, M.H1, M.WT, [], mats.siding);
    pR.rotation.y = Math.PI / 2;
    pR.position.set(M.x1 - M.WT / 2, M.Y0, M.cz);
    g.add(pR);

    // Molduras blancas de esquina (corner boards)
    for (const sx of [M.x0 + 0.04, M.x1 - 0.04]) {
      for (const sz of [M.z0 + 0.04, M.z1 - 0.04]) {
        g.add(bloque(0.14, M.H1 + 0.02, 0.14, mats.trim, sx, M.Y0 + M.H1 / 2, sz, 0.008));
      }
    }
    // Ventanas frontales PB
    for (const wx of [-1.9, 1.9]) {
      const v = crearVentana(1.16, 1.38, mats, { shutters: true });
      v.position.set(M.cx + wx, M.Y0 + 0.78 + 1.38 / 2, M.z1 - 0.06);
      g.add(v);
    }
    // Ventanas laterales izquierda
    for (const wz of [-1.1, 1.1]) {
      const v = crearVentana(1.08, 1.32, mats, { shutters: true });
      v.rotation.y = -Math.PI / 2;
      v.position.set(M.x0 + 0.06, M.Y0 + 0.78 + 1.32 / 2, M.cz + wz);
      g.add(v);
    }
    // Ventana trasera y puerta corrediza de patio
    const vt = crearVentana(1.16, 1.38, mats, { shutters: true });
    vt.rotation.y = Math.PI;
    vt.position.set(M.cx - 1.5, M.Y0 + 0.78 + 1.38 / 2, M.z0 + 0.06);
    g.add(vt);
    const vp = crearVentana(1.55, 2.08, mats, { shutters: false });
    vp.rotation.y = Math.PI;
    vp.position.set(M.cx + 1.4, M.Y0 + 0.04 + 2.08 / 2, M.z0 + 0.06);
    g.add(vp);
  }

  // =========================================================
  // 6. PORCHE FRONTAL + PUERTA PRINCIPAL ROJA
  // =========================================================
  {
    const g = piezas.porche.grupo;
    const zP = M.z1 + M.porcheD;
    // Plataforma y faldón del porche
    g.add(bloque(M.W + 0.14, M.Y0, M.porcheD + 0.06, mats.concretoOscuro, M.cx, M.Y0 / 2, M.z1 + M.porcheD / 2, 0.015));
    g.add(bloque(M.W + 0.22, 0.06, M.porcheD + 0.12, mats.porchePiso, M.cx, M.Y0 - 0.02, M.z1 + M.porcheD / 2, 0.01));
    // Escalones frontales centrados
    for (let i = 0; i < 3; i += 1) {
      const h = (M.Y0 / 3) * (3 - i);
      g.add(bloque(1.62, M.Y0 / 3, 0.28, mats.concreto, M.cx, h - M.Y0 / 6, zP + 0.14 + i * 0.26, 0.01));
    }
    // 4 columnas Craftsman sobre pedestales de ladrillo
    const colXs = [M.x0 + 0.26, M.cx - 0.92, M.cx + 0.92, M.x1 - 0.26];
    for (const cx of colXs) {
      const zc = zP - 0.16;
      // Pedestal de ladrillo
      g.add(bloque(0.34, 0.86, 0.34, mats.ladrilloBase, cx, M.Y0 + 0.43, zc, 0.012));
      g.add(bloque(0.40, 0.07, 0.40, mats.concreto, cx, M.Y0 + 0.88, zc, 0.01));
      // Fuste blanco ahusado
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.115, 1.54, 4), mats.trim);
      col.rotation.y = Math.PI / 4;
      col.position.set(cx, M.Y0 + 0.91 + 0.77, zc);
      col.castShadow = true;
      col.receiveShadow = true;
      g.add(col);
      // Capitel
      g.add(bloque(0.24, 0.08, 0.24, mats.trim, cx, M.Y0 + 2.45, zc, 0.008));
    }
    // Barandales laterales entre columnas externas
    const tramosBarandal = [
      [colXs[0], colXs[1]],
      [colXs[2], colXs[3]],
    ];
    for (const [xa, xb] of tramosBarandal) {
      const mid = (xa + xb) / 2;
      const len = xb - xa - 0.28;
      const zc = zP - 0.16;
      g.add(bloque(len, 0.06, 0.08, mats.trim, mid, M.Y0 + 0.84, zc, 0.006));
      g.add(bloque(len, 0.05, 0.07, mats.trim, mid, M.Y0 + 0.12, zc, 0.006));
      const nB = Math.max(4, Math.floor(len / 0.16));
      for (let i = 1; i < nB; i += 1) {
        const bx = xa + 0.14 + (len * i) / nB;
        g.add(bloque(0.032, 0.72, 0.032, mats.trim, bx, M.Y0 + 0.48, zc, 0.003));
      }
    }
    // Viga frontal del porche y techo inclinado con tejas
    g.add(bloque(M.W + 0.22, 0.22, 0.22, mats.trim, M.cx, M.Y0 + 2.55, zP - 0.16, 0.01));
    const profTecho = M.porcheD + 0.26;
    const pTecho = bloque(M.W + 0.44, 0.12, profTecho, mats.techoChico, M.cx, M.Y0 + 2.84, M.z1 + profTecho / 2 - 0.04, 0.01);
    pTecho.rotation.x = 0.21;
    g.add(pTecho);
    // Fascia blanca frontal del techo del porche
    g.add(bloque(M.W + 0.46, 0.14, 0.05, mats.trim, M.cx, M.Y0 + 2.66, zP + 0.18, 0.006));

    // Puerta principal roja clásica con marco blanco hueco (sin tapar la hoja), vidrio superior y perilla de latón
    const dg = new THREE.Group();
    dg.position.set(M.cx, M.Y0 + 1.10, M.z1 - 0.04);
    // Marco perimetral de 3 lados + umbral (antes era una caja sólida que cubría la hoja roja)
    dg.add(bloque(1.22, 0.10, 0.18, mats.trim, 0, 1.10, 0.01, 0.006)); // dintel
    dg.add(bloque(0.10, 2.22, 0.18, mats.trim, -0.56, 0.01, 0.01, 0.006)); // jamba izq
    dg.add(bloque(0.10, 2.22, 0.18, mats.trim, 0.56, 0.01, 0.01, 0.006)); // jamba der
    dg.add(bloque(1.16, 0.05, 0.22, mats.concreto, 0, -1.08, 0.03, 0.005)); // umbral
    dg.add(bloque(1.02, 2.13, 0.08, mats.puerta, 0, -0.01, 0.02, 0.006)); // hoja roja
    // Ventanilla superior en puerta
    dg.add(bloque(0.62, 0.56, 0.025, mats.interiorLuz, 0, 0.52, 0.06, 0.004));
    dg.add(bloque(0.62, 0.028, 0.034, mats.trim, 0, 0.52, 0.065, 0.002));
    dg.add(bloque(0.028, 0.56, 0.034, mats.trim, 0, 0.52, 0.065, 0.002));
    // Paneles bajos en relieve
    for (const px of [-0.22, 0.22]) {
      dg.add(bloque(0.32, 0.62, 0.022, mats.puerta, px, -0.34, 0.062, 0.005));
    }
    // Perilla de latón
    const perilla = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 12), mats.laton);
    perilla.position.set(0.37, -0.05, 0.095);
    dg.add(perilla);
    g.add(dg);

    // Faroles cálidos adheridos junto a la puerta principal (viajan con el porche)
    for (const lx of [-0.78, 0.78]) {
      const fx = M.cx + lx;
      const fy = M.Y0 + 1.56;
      const fz = M.z1 + 0.06;
      g.add(bloque(0.08, 0.24, 0.09, mats.negro, fx, fy, fz, 0.008));
      g.add(bloque(0.12, 0.16, 0.12, mats.luzFarol, fx, fy, fz + 0.05, 0.01));
      g.add(bloque(0.16, 0.04, 0.16, mats.negro, fx, fy + 0.09, fz + 0.05, 0.006));
    }
  }

  // =========================================================
  // 7. GARAJE LATERAL ADJUNTO
  // =========================================================
  {
    const g = piezas.garaje.grupo;
    const hG = M.GH;
    const yG = M.G_Y0;
    const zF = M.gz + M.GD / 2;
    const zB = M.gz - M.GD / 2;
    const huecosG = [{ x: 0, y: 0.0, w: 2.52, h: 2.08 }];
    const gF = paredConHuecos(M.GW, hG, M.WT, huecosG, mats.siding);
    gF.position.set(M.gx, yG, zF - M.WT / 2);
    g.add(gF);
    const gB = paredConHuecos(M.GW, hG, M.WT, [], mats.siding);
    gB.position.set(M.gx, yG, zB + M.WT / 2);
    g.add(gB);
    const gR = paredConHuecos(M.GD - M.WT * 2, hG, M.WT, [{ x: 0, y: 0.95, w: 0.95, h: 0.95 }], mats.siding);
    gR.rotation.y = Math.PI / 2;
    gR.position.set(M.x1 + M.GW - M.WT / 2, yG, M.gz);
    g.add(gR);

    // Molduras blancas de esquina del garaje
    g.add(bloque(0.13, hG, 0.13, mats.trim, M.x1 + M.GW - 0.04, yG + hG / 2, zF - 0.04, 0.008));
    g.add(bloque(0.13, hG, 0.13, mats.trim, M.x1 + M.GW - 0.04, yG + hG / 2, zB + 0.04, 0.008));
    // Ventana lateral garaje
    const vg = crearVentana(0.95, 0.95, mats, { shutters: false });
    vg.rotation.y = Math.PI / 2;
    vg.position.set(M.x1 + M.GW - 0.05, yG + 0.95 + 0.475, M.gz);
    g.add(vg);

    // Portón seccional de paneles con marco hueco y fila superior de ventanillas
    g.add(bloque(2.74, 0.12, 0.16, mats.trim, M.gx, yG + 2.14, zF - 0.02, 0.006)); // dintel
    g.add(bloque(0.11, 2.14, 0.16, mats.trim, M.gx - 1.31, yG + 1.07, zF - 0.02, 0.006)); // jamba izq
    g.add(bloque(0.11, 2.14, 0.16, mats.trim, M.gx + 1.31, yG + 1.07, zF - 0.02, 0.006)); // jamba der
    g.add(bloque(2.54, 2.08, 0.06, mats.trim, M.gx, yG + 1.04, zF - 0.05, 0.004)); // hoja
    // Líneas horizontales entre secciones del portón
    for (let row = 1; row <= 3; row += 1) {
      g.add(bloque(2.52, 0.018, 0.02, mats.concretoOscuro, M.gx, yG + row * 0.51, zF - 0.01, 0.002));
    }
    for (let row = 0; row < 4; row += 1) {
      const ry = yG + 0.26 + row * 0.51;
      for (let col = 0; col < 4; col += 1) {
        const rx = M.gx - 0.92 + col * 0.613;
        if (row === 3) {
          g.add(bloque(0.46, 0.26, 0.026, mats.vidrio, rx, ry, zF - 0.012, 0.004));
          g.add(bloque(0.46, 0.26, 0.014, mats.interiorLuz, rx, ry, zF - 0.022, 0));
        } else {
          g.add(bloque(0.48, 0.36, 0.024, mats.siding, rx, ry, zF - 0.012, 0.006));
        }
      }
    }
    // Farol adherido al garaje (viaja con el garaje)
    g.add(bloque(0.10, 0.22, 0.12, mats.negro, M.gx - 1.44, M.G_Y0 + 1.98, zF + 0.04, 0.008));
    g.add(bloque(0.13, 0.15, 0.13, mats.luzFarol, M.gx - 1.44, M.G_Y0 + 1.98, zF + 0.08, 0.01));

    // Tímpano frontal y trasero del techo del garaje
    const tF = timpano(M.GW, M.G_CUMBRERA, M.WT, mats.siding);
    tF.position.set(M.gx, yG + hG, zF - M.WT / 2);
    g.add(tF);
    const tB = timpano(M.GW, M.G_CUMBRERA, M.WT, mats.siding);
    tB.position.set(M.gx, yG + hG, zB + M.WT / 2);
    g.add(tB);
    // Faldones del techo a dos aguas del garaje
    const medioW = M.GW / 2 + 0.28;
    const largoF = Math.hypot(medioW, M.G_CUMBRERA);
    const ang = Math.atan2(M.G_CUMBRERA, medioW);
    for (const lado of [-1, 1]) {
      const f = bloque(largoF, 0.14, M.GD + 0.56, mats.techoChico, M.gx + lado * (medioW * 0.5), yG + hG + M.G_CUMBRERA * 0.5 + 0.03, M.gz, 0.012);
      f.rotation.z = -lado * ang;
      g.add(f);
      // Fascia lateral
      g.add(bloque(0.05, 0.16, M.GD + 0.58, mats.trim, M.gx + lado * (medioW + 0.02), yG + hG - 0.05, M.gz, 0.006));
    }
    // Remate de cumbrera
    g.add(bloque(0.22, 0.12, M.GD + 0.60, mats.negro, M.gx, yG + hG + M.G_CUMBRERA + 0.11, M.gz, 0.01));
  }

  // =========================================================
  // 8. ENTREPISO Y VIGUETAS
  // =========================================================
  {
    const g = piezas.entrepiso.grupo;
    const nVig = 11;
    for (let i = 0; i < nVig; i += 1) {
      const vx = M.x0 + 0.18 + ((M.W - 0.36) * i) / (nVig - 1);
      g.add(bloque(0.07, 0.12, M.D - 0.22, mats.maderaEstructura, vx, M.Y1 + 0.06, M.cz, 0.004));
    }
    // Tablero OSB/subfloor superior
    g.add(bloque(M.W - 0.14, 0.06, M.D - 0.14, mats.maderaPiso, M.cx, M.Y1 + 0.15, M.cz, 0.006));
  }

  // =========================================================
  // 9. ESTRUCTURA PA (FRAMING DEL 2° PISO)
  // =========================================================
  const huecosPA_F = [
    { x: -1.9, y: 0.72, w: 1.12, h: 1.24 },
    { x: 0, y: 0.72, w: 1.12, h: 1.24 },
    { x: 1.9, y: 0.72, w: 1.12, h: 1.24 },
  ];
  const huecosPA_B = [
    { x: -1.65, y: 0.72, w: 1.12, h: 1.24 },
    { x: 1.65, y: 0.72, w: 1.12, h: 1.24 },
  ];
  const huecosPA_L = [{ x: 0, y: 0.72, w: 1.1, h: 1.24 }];
  {
    const g = piezas.estructura_pa.grupo;
    const fF = tramoFraming(M.W - 0.16, M.H2, 0.11, mats.maderaEstructura, { huecos: huecosPA_F });
    fF.position.set(M.cx, M.Y2, M.z1 - 0.14);
    g.add(fF);
    const fB = tramoFraming(M.W - 0.16, M.H2, 0.11, mats.maderaEstructura, { huecos: huecosPA_B });
    fB.position.set(M.cx, M.Y2, M.z0 + 0.14);
    g.add(fB);
    const fL = tramoFraming(M.D - 0.28, M.H2, 0.11, mats.maderaEstructura, { huecos: huecosPA_L });
    fL.rotation.y = Math.PI / 2;
    fL.position.set(M.x0 + 0.14, M.Y2, M.cz);
    g.add(fL);
    const fR = tramoFraming(M.D - 0.28, M.H2, 0.11, mats.maderaEstructura, { huecos: [] });
    fR.rotation.y = Math.PI / 2;
    fR.position.set(M.x1 - 0.14, M.Y2, M.cz);
    g.add(fR);
  }

  // =========================================================
  // 10. PAREDES PA (SIDING + TÍMPANOS + VENTANAS)
  // =========================================================
  {
    const g = piezas.paredes_pa.grupo;
    const pF = paredConHuecos(M.W, M.H2, M.WT, huecosPA_F, mats.siding);
    pF.position.set(M.cx, M.Y2, M.z1 - M.WT / 2);
    g.add(pF);
    const pB = paredConHuecos(M.W, M.H2, M.WT, huecosPA_B, mats.siding);
    pB.position.set(M.cx, M.Y2, M.z0 + M.WT / 2);
    g.add(pB);
    const pL = paredConHuecos(M.D - M.WT * 2, M.H2, M.WT, huecosPA_L, mats.siding);
    pL.rotation.y = Math.PI / 2;
    pL.position.set(M.x0 + M.WT / 2, M.Y2, M.cz);
    g.add(pL);
    const pR = paredConHuecos(M.D - M.WT * 2, M.H2, M.WT, [], mats.siding);
    pR.rotation.y = Math.PI / 2;
    pR.position.set(M.x1 - M.WT / 2, M.Y2, M.cz);
    g.add(pR);

    // Tímpanos triangulares laterales bajo el techo principal
    for (const sx of [M.x0 + M.WT / 2, M.x1 - M.WT / 2]) {
      const t = timpano(M.D, M.cumbreraH, M.WT, mats.siding);
      t.rotation.y = Math.PI / 2;
      t.position.set(sx, M.Y3, M.cz);
      g.add(t);
    }
    // Molduras blancas de esquina PA + faja divisoria entre pisos
    for (const sx of [M.x0 + 0.04, M.x1 - 0.04]) {
      for (const sz of [M.z0 + 0.04, M.z1 - 0.04]) {
        g.add(bloque(0.14, M.H2 + 0.02, 0.14, mats.trim, sx, M.Y2 + M.H2 / 2, sz, 0.008));
      }
    }
    // Faja horizontal blanca (band board) en el entrepiso
    g.add(bloque(M.W + 0.12, 0.16, 0.06, mats.trim, M.cx, M.Y1 + 0.09, M.z1 + 0.02, 0.006));
    g.add(bloque(M.W + 0.12, 0.16, 0.06, mats.trim, M.cx, M.Y1 + 0.09, M.z0 - 0.02, 0.006));

    // 3 ventanas frontales PA
    for (const wx of [-1.9, 0, 1.9]) {
      const v = crearVentana(1.12, 1.24, mats, { shutters: true });
      v.position.set(M.cx + wx, M.Y2 + 0.72 + 0.62, M.z1 - 0.06);
      g.add(v);
    }
    // Ventanas traseras PA
    for (const wx of [-1.65, 1.65]) {
      const v = crearVentana(1.12, 1.24, mats, { shutters: true });
      v.rotation.y = Math.PI;
      v.position.set(M.cx + wx, M.Y2 + 0.72 + 0.62, M.z0 + 0.06);
      g.add(v);
    }
    // Ventana lateral izquierda PA
    const vl = crearVentana(1.1, 1.24, mats, { shutters: true });
    vl.rotation.y = -Math.PI / 2;
    vl.position.set(M.x0 + 0.06, M.Y2 + 0.72 + 0.62, M.cz);
    g.add(vl);
  }

  // =========================================================
  // 11. TECHO, CERCHAS, 2 BUHARDILLAS Y CHIMENEA
  // =========================================================
  {
    const g = piezas.techo.grupo;
    const medioD = M.D / 2 + M.aleroZ;
    const largoF = Math.hypot(medioD, M.cumbreraH);
    const ang = Math.atan2(M.cumbreraH, medioD);
    const anchoT = M.W + M.aleroX * 2;

    // Cerchas internas de madera (visibles al desarmar o desde abajo)
    for (let i = 0; i < 7; i += 1) {
      const rx = M.x0 + 0.28 + ((M.W - 0.56) * i) / 6;
      for (const lado of [-1, 1]) {
        const rafter = bloque(0.08, 0.14, largoF - 0.18, mats.maderaEstructura, rx, M.Y3 + M.cumbreraH * 0.5 - 0.08, M.cz + lado * (medioD * 0.5), 0.004);
        rafter.rotation.x = lado * ang;
        g.add(rafter);
      }
      // Tirante inferior de la cercha
      g.add(bloque(0.08, 0.10, M.D - 0.3, mats.maderaEstructura, rx, M.Y3 + 0.02, M.cz, 0.004));
    }
    // Viga cumbrera
    g.add(bloque(anchoT - 0.1, 0.16, 0.12, mats.maderaEstructura, M.cx, M.Y3 + M.cumbreraH - 0.06, M.cz, 0.005));

    // Faldones de tejas asfálticas
    for (const lado of [-1, 1]) {
      const f = bloque(anchoT, 0.15, largoF + 0.16, mats.techo, M.cx, M.Y3 + M.cumbreraH * 0.5 + 0.03, M.cz + lado * (medioD * 0.5), 0.015);
      f.rotation.x = lado * ang;
      g.add(f);
      // Fascia blanca + canaleta (gutter) alineada exactamente al borde del alero
      const zEave = M.cz + lado * (medioD - 0.04);
      const yEave = M.Y3 - 0.14;
      g.add(bloque(anchoT, 0.16, 0.05, mats.trim, M.cx, yEave, zEave, 0.006));
      g.add(bloque(anchoT, 0.08, 0.10, mats.aluminio, M.cx, yEave - 0.04, zEave + lado * 0.06, 0.01));
    }
    // Cumbrera oscura superior
    g.add(bloque(anchoT + 0.06, 0.12, 0.24, mats.negro, M.cx, M.Y3 + M.cumbreraH + 0.13, M.cz, 0.015));

    // 2 Buhardillas frontales (Dormer Windows) — rasgo clásico USA
    for (const dx of [-1.7, 1.7]) {
      const dm = new THREE.Group();
      dm.position.set(M.cx + dx, M.Y3 + 0.88, M.cz + 1.38);
      dm.add(bloque(1.06, 1.02, 1.25, mats.siding, 0, 0.0, -0.15, 0.008));
      // Ventana de buhardilla
      const dv = crearVentana(0.68, 0.72, mats, { shutters: false, profundidad: 0.10 });
      dv.position.set(0, 0.02, 0.48);
      dm.add(dv);
      // Techito a dos aguas de la buhardilla
      for (const l of [-1, 1]) {
        const dt = bloque(0.76, 0.09, 1.50, mats.techoChico, l * 0.31, 0.66, -0.05, 0.008);
        dt.rotation.z = -l * 0.48;
        dm.add(dt);
      }
      g.add(dm);
    }

    // Chimenea de ladrillo rojo en el costado izquierdo
    const chX = M.x0 - 0.26;
    const chH = M.Y3 + M.cumbreraH + 0.68;
    g.add(bloque(0.66, chH, 0.82, mats.ladrillo, chX, chH / 2, M.cz, 0.015));
    // Remate de concreto y tubo de terracota
    g.add(bloque(0.80, 0.10, 0.96, mats.concreto, chX, chH + 0.05, M.cz, 0.01));
    const flue = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.28, 12), mate('#a6543e', { roughness: 0.85 }));
    flue.position.set(chX, chH + 0.22, M.cz);
    flue.castShadow = true;
    g.add(flue);
  }

  // =========================================================
  // 12. DETALLES EXTERIORES (BUZÓN, FAROLES, ARBUSTOS, ÁRBOL)
  // =========================================================
  {
    const g = piezas.detalles.grupo;
    // Faroles y luces ahora viajan con sus paredes respectivas (porche y garaje).
    // Buzón americano típico (poste blanco + caja negra curva + banderita roja)
    const mb = new THREE.Group();
    mb.position.set(M.cx + 1.15, 0, 4.48);
    mb.add(bloque(0.09, 1.06, 0.09, mats.trim, 0, 0.53, 0, 0.006));
    mb.add(bloque(0.10, 0.08, 0.36, mats.trim, 0, 1.00, 0.12, 0.006));
    mb.add(bloque(0.22, 0.20, 0.44, mats.buzon, 0, 1.14, 0.14, 0.04));
    // Banderita roja
    mb.add(bloque(0.02, 0.20, 0.02, mats.banderaRoja, 0.125, 1.24, 0.12, 0.002));
    mb.add(bloque(0.02, 0.08, 0.10, mats.banderaRoja, 0.125, 1.32, 0.07, 0.002));
    g.add(mb);

    // Arbustos esculpidos frente al porche (grupos de esferas orgánicas)
    const setos = [
      [M.x0 + 0.85, 4.08, 0.46],
      [M.x0 + 1.55, 4.12, 0.38],
      [M.x1 - 0.62, 4.08, 0.44],
      [M.x1 + 0.05, 3.05, 0.36],
    ];
    for (let i = 0; i < setos.length; i += 1) {
      const [sx, sz, r] = setos[i];
      const matF = i % 2 ? mats.follaje2 : mats.follaje1;
      const b1 = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), matF);
      b1.position.set(sx, r * 0.72, sz);
      b1.scale.set(1.18, 0.85, 0.96);
      b1.castShadow = true;
      b1.receiveShadow = true;
      g.add(b1);
      const b2 = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 0.7, 2), mats.follaje2);
      b2.position.set(sx + r * 0.55, r * 0.58, sz + 0.1);
      b2.castShadow = true;
      g.add(b2);
    }

    // Árbol ornamental en el jardín izquierdo (enmarca la silueta sin tapar la fachada)
    const arbol = new THREE.Group();
    arbol.position.set(-5.35, 0, 2.25);
    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.05, 10), mats.tronco);
    tronco.position.y = 1.02;
    tronco.castShadow = true;
    tronco.receiveShadow = true;
    arbol.add(tronco);
    const copa = [
      [0, 2.75, 0, 1.15, mats.follaje1],
      [-0.65, 2.35, 0.35, 0.82, mats.follaje2],
      [0.62, 2.45, -0.25, 0.85, mats.follaje1],
      [0.12, 3.45, 0.15, 0.78, mats.follaje2],
    ];
    for (const [cx, cy, cz, cr, m] of copa) {
      const f = new THREE.Mesh(new THREE.IcosahedronGeometry(cr, 2), m);
      f.position.set(cx, cy, cz);
      f.castShadow = true;
      f.receiveShadow = true;
      arbol.add(f);
    }
    g.add(arbol);
  }

  // --- Control de armado y despiece (0..1) ---

  /**
   * Posiciona una pieza individual.
   * @param {string} id - ID de PIEZAS_CASA_USA
   * @param {{ progreso?: number, explosion?: number, visible?: boolean }} opts
   */
  function ponerPieza(id, { progreso = 1, explosion = 0, visible = true } = {}) {
    const entry = piezas[id];
    if (!entry) return;
    const { grupo, def } = entry;
    const p = lim(progreso, 0, 1);
    const e = lim(explosion, 0, 1);
    grupo.visible = visible && p > 0.002;
    if (!grupo.visible) return;
    // Al armarse baja suavemente desde arriba con leve asentamiento.
    const cae = (1 - p) * (id === 'terreno' ? -1.4 : 2.8);
    grupo.position.set(def.dx * e, def.dy * e + cae, def.dz * e);
    const s = 0.82 + 0.18 * p;
    grupo.scale.setScalar(mez(s, 1, p > 0.99 ? 1 : p));
  }

  /** Arma la casa completa pieza por pieza (k: 0 = vacía, 1 = armada). */
  function armar(k = 1) {
    const n = PIEZAS_CASA_USA.length;
    for (const def of PIEZAS_CASA_USA) {
      const a = (def.orden / n) * 0.82;
      const b = a + 0.22;
      const p = paso(k, a, b);
      ponerPieza(def.id, { progreso: p, explosion: 0, visible: p > 0.001 });
    }
  }

  /** Separa todas las piezas en vista explosionada (k: 0 = armada, 1 = despiece total). */
  function explorar(k = 0) {
    for (const def of PIEZAS_CASA_USA) {
      ponerPieza(def.id, { progreso: 1, explosion: k, visible: true });
    }
  }

  /** Muestra solo las piezas indicadas (útil para explicar framing, cimentación o techo). */
  function solo(ids = [], { explosion = 0 } = {}) {
    const set = new Set(ids);
    for (const def of PIEZAS_CASA_USA) {
      ponerPieza(def.id, { progreso: 1, explosion, visible: set.has(def.id) });
    }
  }

  armar(1);

  return {
    grupo: raiz,
    piezas,
    PIEZAS: PIEZAS_CASA_USA,
    armar,
    explorar,
    solo,
    ponerPieza,
    medidas: M,
  };
}

/**
 * Crea un entorno suburbano estadounidense amplio alrededor de la casa principal (opcional).
 * Incluye cielo con degradado y nubes suaves, calle de asfalto con marcas, aceras en ambos lados,
 * hidrante rojo, farola de calle, cerca blanca (picket fence), casas vecinas simplificadas y árboles.
 * Se puede ocultar o desvanecer cuando se usa la casa en modo maqueta/despiece.
 */
export function crearEntornoSuburbioUSA({
  mostrarVecinos = true,
  mostrarCerca = true,
  mostrarCielo = true,
} = {}) {
  const g = new THREE.Group();
  g.name = 'entorno_suburbio_usa';

  const matCespedExt = mate('#ffffff', { map: crearTexCesped(), roughness: 0.96 });
  matCespedExt.map.repeat.set(18, 18);
  const matAsfalto = mate('#3e434a', { roughness: 0.92 });
  const matLineaAmarilla = mate('#e2b842', { roughness: 0.78 });
  const matConcreto = mate('#ffffff', { map: crearTexConcreto('#c2bfb7', 6, 2), roughness: 0.88 });
  const matTrim = mate('#f2efe8', { roughness: 0.48 });
  const matHidrante = mate('#c6332a', { roughness: 0.38, metalness: 0.25 });
  const matPoste = mate('#2b3036', { roughness: 0.42, metalness: 0.65 });
  const matLuz = new THREE.MeshStandardMaterial({ color: '#fff3d0', emissive: '#ffcf72', emissiveIntensity: 1.4, roughness: 0.2 });
  const matTronco = mate('#5d432e', { roughness: 0.92 });
  const matFollajeA = mate('#3d6a37', { roughness: 0.88 });
  const matFollajeB = mate('#518242', { roughness: 0.86 });
  const matTechoVec = mate('#394048', { roughness: 0.88 });
  const matVentanaVec = mate('#7ea3c4', { roughness: 0.25, metalness: 0.15 });

  // Plano de terreno amplio (110 × 110 m) ligeramente por debajo del lote principal (y = -0.025)
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), matCespedExt);
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.set(0, -0.025, 0);
  suelo.receiveShadow = true;
  g.add(suelo);

  // Calle suburbana frontal (corre de X = -55 a +55, centrada en Z = +9.2, ancho 7.2 m)
  const zCalle = 9.2;
  const anchoCalle = 7.2;
  const calle = new THREE.Mesh(new THREE.PlaneGeometry(110, anchoCalle), matAsfalto);
  calle.rotation.x = -Math.PI / 2;
  calle.position.set(0, 0.008, zCalle);
  calle.receiveShadow = true;
  g.add(calle);

  // Extensión del driveway desde el lote principal hasta el bordillo de la calle
  g.add(bloque(2.95, 0.044, 0.65, matConcreto, M.gx, 0.022, 5.32, 0.008));

  // Doble línea central amarilla discontinua
  for (let x = -48; x <= 48; x += 4.2) {
    const raya = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.14), matLineaAmarilla);
    raya.rotation.x = -Math.PI / 2;
    raya.position.set(x, 0.014, zCalle);
    g.add(raya);
  }

  // Bordillos y aceras continuas a lo largo de la cuadra (lado de la casa y lado opuesto)
  for (const lado of [-1, 1]) {
    const zBordillo = zCalle + lado * (anchoCalle / 2 + 0.12);
    g.add(bloque(110, 0.10, 0.24, matConcreto, 0, 0.05, zBordillo, 0.01));
    // Acera extendida al otro lado de la calle (el lado de la casa ya tiene acera en `terreno`)
    if (lado === 1) {
      g.add(bloque(110, 0.06, 1.35, matConcreto, 0, 0.03, zBordillo + 1.65, 0.01));
    } else {
      // Continuación de acera a izquierda y derecha del lote principal (que va de x=-6.4 a +7.2)
      g.add(bloque(48, 0.05, 0.82, matConcreto, -30.4, 0.025, 5.15, 0.01));
      g.add(bloque(48, 0.05, 0.82, matConcreto, 31.2, 0.025, 5.15, 0.01));
    }
  }

  // Cerca blanca típica (picket fence) en ambos costados del patio
  if (mostrarCerca) {
    const crearTramoCerca = (x, z0, z1) => {
      const len = z1 - z0;
      const mid = (z0 + z1) / 2;
      g.add(bloque(0.06, 0.06, len, matTrim, x, 0.72, mid, 0.004));
      g.add(bloque(0.06, 0.06, len, matTrim, x, 0.28, mid, 0.004));
      const n = Math.max(4, Math.floor(len / 0.24));
      for (let i = 0; i <= n; i += 1) {
        const zp = z0 + (len * i) / n;
        const esPoste = i === 0 || i === n || i % 8 === 0;
        g.add(bloque(esPoste ? 0.11 : 0.045, esPoste ? 1.06 : 0.92, esPoste ? 0.11 : 0.09, matTrim, x, esPoste ? 0.53 : 0.46, zp, 0.005));
      }
    };
    crearTramoCerca(-6.1, -4.4, 4.4);
    crearTramoCerca(6.9, -4.4, 4.4);
  }

  // Hidrante rojo clásico en la franja verde junto a la acera derecha
  {
    const h = new THREE.Group();
    h.position.set(6.2, 0, 5.85);
    const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.64, 12), matHidrante);
    cuerpo.position.y = 0.32;
    cuerpo.castShadow = true;
    h.add(cuerpo);
    const tapa = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), matHidrante);
    tapa.position.y = 0.64;
    h.add(tapa);
    const tuerca = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.10, 6), matHidrante);
    tuerca.position.y = 0.78;
    h.add(tuerca);
    for (const s of [-1, 1]) {
      const boca = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 10), matHidrante);
      boca.rotation.z = Math.PI / 2;
      boca.position.set(s * 0.16, 0.42, 0);
      h.add(boca);
    }
    g.add(h);
  }

  // Farola de calle americana a la izquierda del lote
  {
    const f = new THREE.Group();
    f.position.set(-7.6, 0, 5.85);
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 4.6, 10), matPoste);
    poste.position.y = 2.3;
    poste.castShadow = true;
    f.add(poste);
    f.add(bloque(0.95, 0.08, 0.08, matPoste, 0.42, 4.45, 0, 0.01));
    f.add(bloque(0.28, 0.12, 0.22, matPoste, 0.85, 4.38, 0, 0.01));
    f.add(bloque(0.22, 0.08, 0.16, matLuz, 0.85, 4.30, 0, 0.01));
    g.add(f);
  }

  // Casas vecinas simplificadas (contexto de barrio sin recargar polígonos)
  if (mostrarVecinos) {
    const crearCasaVecina = (x, z, rotY, colorSiding, ancho = 7.4, prof = 5.8, alto = 5.0) => {
      const v = new THREE.Group();
      v.position.set(x, 0, z);
      v.rotation.y = rotY;
      const matS = mate(colorSiding, { roughness: 0.72 });
      v.add(bloque(ancho, alto, prof, matS, 0, alto / 2, 0, 0.03));
      // Tímpanos y techo a dos aguas sencillo
      const cumbrera = 2.1;
      for (const sx of [-ancho / 2 + 0.08, ancho / 2 - 0.08]) {
        const tp = timpano(prof, cumbrera, 0.18, matS);
        tp.rotation.y = Math.PI / 2;
        tp.position.set(sx, alto, 0);
        v.add(tp);
      }
      const medio = prof / 2 + 0.35;
      const largo = Math.hypot(medio, cumbrera);
      const ang = Math.atan2(cumbrera, medio);
      for (const l of [-1, 1]) {
        const f = bloque(ancho + 0.65, 0.14, largo + 0.12, matTechoVec, 0, alto + cumbrera * 0.5, l * medio * 0.5, 0.015);
        f.rotation.x = l * ang;
        v.add(f);
      }
      // Ventanas y puerta sugeridas en el frente
      for (const wy of [1.6, 3.6]) {
        for (const wx of [-2.1, 0, 2.1]) {
          if (wy < 2 && wx === 0) {
            v.add(bloque(1.05, 2.1, 0.08, matTrim, 0, 1.05, prof / 2 + 0.03, 0.01));
            continue;
          }
          v.add(bloque(1.05, 1.15, 0.08, matTrim, wx, wy, prof / 2 + 0.02, 0.01));
          v.add(bloque(0.88, 0.98, 0.09, matVentanaVec, wx, wy, prof / 2 + 0.03, 0.005));
        }
      }
      g.add(v);
    };

    // Vecinas a la izquierda y derecha (misma acera)
    crearCasaVecina(-15.8, -0.6, 0, '#c8d1c2', 7.2, 5.4, 4.9); // salvia suave
    crearCasaVecina(16.6, -0.8, 0, '#dfd4c1', 7.6, 5.6, 5.1);  // beige cálido
    // Casas al otro lado de la calle (solo visibles cuando la cámara gira)
    crearCasaVecina(-12.5, 21.0, Math.PI, '#cbd5de', 7.4, 5.6, 4.8);
    crearCasaVecina(4.0, 21.4, Math.PI, '#d8c9ba', 7.8, 5.8, 5.2);
    crearCasaVecina(19.5, 20.8, Math.PI, '#bfc8d2', 7.2, 5.4, 4.8);
  }

  // Árboles perimetrales del barrio (marco orgánico en el fondo)
  const arbolesPos = [
    [-11.2, 1.8, 1.1],
    [10.8, 2.1, 0.95],
    [-21.0, -4.2, 1.25],
    [22.5, -3.5, 1.18],
    [-9.8, -11.5, 1.3],
    [1.8, -13.0, 1.4],
    [12.5, -12.0, 1.2],
    [-18.5, 15.2, 1.15],
    [13.5, 16.0, 1.1],
  ];
  for (let i = 0; i < arbolesPos.length; i += 1) {
    const [tx, tz, sc] = arbolesPos[i];
    const ag = new THREE.Group();
    ag.position.set(tx, 0, tz);
    ag.scale.setScalar(sc);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.4, 8), matTronco);
    tr.position.y = 1.2;
    tr.castShadow = true;
    ag.add(tr);
    const c1 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 2), i % 2 ? matFollajeA : matFollajeB);
    c1.position.set(0, 3.1, 0);
    c1.castShadow = true;
    ag.add(c1);
    const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 2), i % 2 ? matFollajeB : matFollajeA);
    c2.position.set(0.75, 2.7, 0.35);
    c2.castShadow = true;
    ag.add(c2);
    g.add(ag);
  }

  // Domo de cielo con degradado vertical natural y nubes suaves pintadas proceduralmente
  if (mostrarCielo) {
    const texCielo = lienzo(512, 256, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0.0, '#4f88c9');
      grad.addColorStop(0.42, '#88bce9');
      grad.addColorStop(0.56, '#cfe4f5');
      grad.addColorStop(1.0, '#d8e6f0');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Nubes suaves deterministas cerca de la banda del horizonte
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      for (let i = 0; i < 18; i += 1) {
        const cx = azar(i * 19 + 3) * w;
        const cy = h * (0.28 + azar(i * 23 + 7) * 0.22);
        const rx = 24 + azar(i * 31) * 52;
        const ry = 8 + azar(i * 37) * 14;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    const domo = new THREE.Mesh(
      new THREE.SphereGeometry(78, 28, 18),
      new THREE.MeshBasicMaterial({ map: texCielo, side: THREE.BackSide, fog: false })
    );
    domo.name = 'cielo_suburbio';
    g.add(domo);
  }

  return g;
}
