// Mano anatómica continua sin costuras en Estudio 3D (superficie implícita SDF suave + 3 falanges articuladas
// con nudillos y yemas + eminencia tenar y membranas interdigitales continuas + uñas + antebrazo opcional).
// Reposo local: muñeca en (0, 0, 0), dedos hacia +Z, palma mirando a -Y, pulgar en +X (mano derecha; izquierda espeja).
import * as THREE from 'three';
import { V3, crearTubo, malla, mate, mez, pielSSS } from './malla.js';

// Dedo: [flexión nudillo MCP, flexión media PIP, flexión punta DIP, separación lateral]
const REC = [1.45, 1.72, 0.92, 0];

export const POSES_MANO = {
  relajada: {
    d: [[0.22, 0.38, 0.25, 0.06], [0.28, 0.42, 0.28, 0.01], [0.34, 0.46, 0.30, -0.05], [0.40, 0.50, 0.30, -0.12]],
    p: [[0.58, -0.36, 0.72], [0.28, -0.28, 0.92]],
  },
  abierta: {
    d: [[0.02, 0.10, 0.06, 0.18], [0.00, 0.08, 0.05, 0.03], [0.02, 0.10, 0.06, -0.10], [0.06, 0.14, 0.08, -0.26]],
    p: [[0.84, -0.12, 0.52], [0.70, -0.10, 0.70]],
  },
  // Pinza anatómica calibrada a R = 0.0157 m en (0.024, y, 0.107):
  // pulgar (derecha) e índice (izquierda) sujetan en pinza el hombro superior del frasco (0 mm interpenetración),
  // dedo medio apoya suavemente debajo del índice sobre la pared del frasco, anular y meñique recogidos en escalera.
  pinza_gotero: {
    d: [
      [0.28, 0.74, 0.95, -0.05],
      [0.72, 0.64, 0.60, -0.02],
      [1.46, 1.62, 1.05, -0.08],
      [1.58, 1.68, 1.08, -0.16],
    ],
    p: [[0.455, -0.455, 0.755], [-0.340, -0.505, 0.780]],
  },
  // Pinza firme al presionar el frasco (contacto limpio sin penetrar la pared)
  pinza_apretar: {
    d: [
      [0.285, 0.752, 0.958, -0.05],
      [0.726, 0.650, 0.608, -0.02],
      [1.50, 1.65, 1.07, -0.08],
      [1.62, 1.70, 1.10, -0.16],
    ],
    p: [[0.448, -0.458, 0.758], [-0.352, -0.508, 0.774]],
  },
  frotar_parpado: {
    d: [
      [0.52, 0.66, 0.44, 0.04],
      [0.54, 0.68, 0.46, -0.01],
      [0.72, 0.86, 0.56, -0.05],
      [0.92, 1.05, 0.66, -0.10],
    ],
    p: [[0.38, -0.52, 0.76], [0.10, -0.42, 0.90]],
  },
  copa: {
    d: [[0.26, 0.34, 0.24, 0.03], [0.24, 0.34, 0.24, 0.0], [0.26, 0.36, 0.24, -0.03], [0.32, 0.40, 0.26, -0.08]],
    p: [[0.50, -0.40, 0.78], [0.20, -0.32, 0.93]],
  },
  uno: {
    d: [[0.0, 0.05, 0.04, 0.02], REC, REC, REC],
    p: [[0.10, -0.86, 0.50], [-0.90, -0.30, 0.32]],
  },
  puño: {
    d: [REC, REC, REC, REC],
    p: [[0.10, -0.86, 0.50], [-0.90, -0.30, 0.32]],
  },
};

const BASE = [
  [0.0305, 0.001, 0.091],
  [0.0102, 0.003, 0.097],
  [-0.0104, 0.002, 0.093],
  [-0.0302, -0.001, 0.084],
];
const LARGO = [0.078, 0.086, 0.079, 0.062];
const RAD = [0.0092, 0.0095, 0.0090, 0.0078];

// Unión suave polinómica C¹ para fundir palma, eminencia tenar, muñeca y nudillos sin costura
function smin(a, b, k) {
  const d = a - b;
  const h = Math.max(k - Math.abs(d), 0);
  return Math.min(a, b) - (h * h * 0.25) / k;
}

// Precalcula una cápsula cónica para evaluación ultrarrápida en miles de vóxeles
function prepCap(a, b, ra, rb) {
  const bax = b.x - a.x;
  const bay = b.y - a.y;
  const baz = b.z - a.z;
  const invL2 = 1 / Math.max(bax * bax + bay * bay + baz * baz, 1e-10);
  return { ax: a.x, ay: a.y, az: a.z, bax, bay, baz, invL2, ra, dr: rb - ra };
}

function evalCap(c, px, py, pz) {
  const pax = px - c.ax;
  const pay = py - c.ay;
  const paz = pz - c.az;
  let h = (pax * c.bax + pay * c.bay + paz * c.baz) * c.invL2;
  if (h < 0) h = 0;
  else if (h > 1) h = 1;
  const dx = pax - c.bax * h;
  const dy = pay - c.bay * h;
  const dz = paz - c.baz * h;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - (c.ra + c.dr * h);
}

function sdEsfera(px, py, pz, cx, cy, cz, r) {
  const dx = px - cx;
  const dy = py - cy;
  const dz = pz - cz;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) - r;
}

function sdElipsoide(px, py, pz, cx, cy, cz, rx, ry, rz) {
  const qx = (px - cx) / rx;
  const qy = (py - cy) / ry;
  const qz = (pz - cz) / rz;
  const k0 = Math.sqrt(qx * qx + qy * qy + qz * qz);
  if (k0 < 1e-8) return -Math.min(rx, ry, rz);
  const ux = qx / rx;
  const uy = qy / ry;
  const uz = qz / rz;
  const k1 = Math.sqrt(ux * ux + uy * uy + uz * uz);
  return (k0 * (k0 - 1.0)) / k1;
}

/** Construye el evaluador SDF anatómico precomputado (con poda AABB por dedo) de la mano completa. */
function crearEvaluadorMano(artDedos, artPulgar, incluirAntebrazo) {
  const cMetacarp = prepCap(V3(-0.026, -0.001, 0.082), V3(0.027, 0.000, 0.086), 0.0135, 0.0145);
  const cMuneca = prepCap(V3(0.0, -0.0015, 0.014), V3(0.0, -0.003, -0.085), 0.0225, 0.0255);

  const [tp0, tp1, tp2, tp3] = artPulgar.pts;
  const nP = artPulgar.arriba;
  const cPulMeta = prepCap(tp0, tp1, 0.0155, 0.0120);
  const cPulProx = prepCap(tp1, tp2, 0.0112, 0.0094);
  const cPulDist = prepCap(tp2, tp3, 0.0092, 0.0074);
  const pulIP = [tp2.x + nP.x * 0.0005, tp2.y + nP.y * 0.0005, tp2.z + nP.z * 0.0005, 0.0095];
  const pulYema = [tp3.x - nP.x * 0.0014, tp3.y - nP.y * 0.0014, tp3.z - nP.z * 0.0014, 0.0080];
  const pPad = 0.026;
  const pMinX = Math.min(tp0.x, tp1.x, tp2.x, tp3.x) - pPad;
  const pMaxX = Math.max(tp0.x, tp1.x, tp2.x, tp3.x) + pPad;
  const pMinY = Math.min(tp0.y, tp1.y, tp2.y, tp3.y) - pPad;
  const pMaxY = Math.max(tp0.y, tp1.y, tp2.y, tp3.y) + pPad;
  const pMinZ = Math.min(tp0.z, tp1.z, tp2.z, tp3.z) - pPad;
  const pMaxZ = Math.max(tp0.z, tp1.z, tp2.z, tp3.z) + pPad;

  const dArr = artDedos.map(({ pts, nors, rad }) => {
    const [p0, p1, p2, p3] = pts;
    const [n0, n1, n2] = nors;
    const pad = rad + 0.018;
    return {
      minX: Math.min(p0.x, p1.x, p2.x, p3.x) - pad,
      maxX: Math.max(p0.x, p1.x, p2.x, p3.x) + pad,
      minY: Math.min(p0.y, p1.y, p2.y, p3.y) - pad,
      maxY: Math.max(p0.y, p1.y, p2.y, p3.y) + pad,
      minZ: Math.min(p0.z, p1.z, p2.z, p3.z) - pad,
      maxZ: Math.max(p0.z, p1.z, p2.z, p3.z) + pad,
      mcp: [p0.x, p0.y + 0.0008, p0.z - 0.002, rad * 0.99],
      cProx: prepCap(p0, p1, rad * 0.96, rad * 0.83),
      pip: [p1.x + n0.x * 0.0005, p1.y + n0.y * 0.0005, p1.z + n0.z * 0.0005, rad * 0.85],
      cMed: prepCap(p1, p2, rad * 0.82, rad * 0.74),
      dip: [p2.x + n1.x * 0.0004, p2.y + n1.y * 0.0004, p2.z + n1.z * 0.0004, rad * 0.75],
      cDist: prepCap(p2, p3, rad * 0.74, rad * 0.59),
      yema: [p3.x - n2.x * 0.0014, p3.y - n2.y * 0.0014, p3.z - n2.z * 0.0014, rad * 0.67],
    };
  });

  return function evalMano(x, y, z) {
    // 1. Palma esculpida continua + arco palmar + hipotenar + muñeca integrada
    const ky = z <= 0 ? 0 : z >= 0.095 ? 1 : z / 0.095;
    const xN = x * 23.8095;
    const yRel = y + 0.0028 * xN * xN * (0.4 + 0.6 * ky);

    let dPalma = sdElipsoide(x, yRel, z, 0.0, -0.0008, 0.048, 0.0395, 0.0155, 0.049);
    const dMetacarp = evalCap(cMetacarp, x, yRel, z);
    dPalma = smin(dPalma, dMetacarp, 0.012);

    if (x < 0.005) {
      const dHipo = sdElipsoide(x, y, z, -0.024, -0.006, 0.044, 0.016, 0.0135, 0.032);
      dPalma = smin(dPalma, dHipo, 0.010);
    }

    if (z < 0.040) {
      const dMuneca = incluirAntebrazo
        ? evalCap(cMuneca, x, y, z)
        : sdElipsoide(x, y, z, 0.0, -0.001, 0.006, 0.026, 0.017, 0.018);
      dPalma = smin(dPalma, dMuneca, incluirAntebrazo ? 0.016 : 0.012);
    }

    // 2. Eminencia tenar + pulgar articulado (solo se evalúa dentro de su AABB)
    let dTotal = dPalma;
    if (x > -0.012 && x < pMaxX && y > pMinY && y < pMaxY && z > -0.010 && z < pMaxZ) {
      const dTenar = sdElipsoide(x, y, z, 0.024, -0.011, 0.034, 0.021, 0.0165, 0.028);
      const dPulMeta = evalCap(cPulMeta, x, y, z);
      const dPulProx = evalCap(cPulProx, x, y, z);
      const dPulIP = sdEsfera(x, y, z, pulIP[0], pulIP[1], pulIP[2], pulIP[3]);
      const dPulDist = evalCap(cPulDist, x, y, z);
      const dPulYema = sdEsfera(x, y, z, pulYema[0], pulYema[1], pulYema[2], pulYema[3]);

      const dPalmaTenar = smin(smin(dPalma, dTenar, 0.015), dPulMeta, 0.014);
      const dPulgarCuerpo = smin(smin(dPulProx, dPulIP, 0.0036), smin(dPulDist, dPulYema, 0.0034), 0.0034);
      dTotal = Math.min(smin(dPalmaTenar, dPulProx, 0.0072), dPulgarCuerpo);
    }

    // 3. Cuatro dedos articulados con poda AABB por dedo (membrana interdigital sin fusión entre dedos vecinos)
    for (let i = 0; i < 4; i += 1) {
      const f = dArr[i];
      if (x < f.minX || x > f.maxX || y < f.minY || y > f.maxY || z < f.minZ || z > f.maxZ) continue;
      const dMCP = sdEsfera(x, y, z, f.mcp[0], f.mcp[1], f.mcp[2], f.mcp[3]);
      const dProx = evalCap(f.cProx, x, y, z);
      const dPIP = sdEsfera(x, y, z, f.pip[0], f.pip[1], f.pip[2], f.pip[3]);
      const dMed = evalCap(f.cMed, x, y, z);
      const dDIP = sdEsfera(x, y, z, f.dip[0], f.dip[1], f.dip[2], f.dip[3]);
      const dDist = evalCap(f.cDist, x, y, z);
      const dYema = sdEsfera(x, y, z, f.yema[0], f.yema[1], f.yema[2], f.yema[3]);

      const dBaseDedo = smin(dMCP, dProx, 0.0038);
      const dRaizEnPalma = smin(dPalma, dBaseDedo, 0.0076);
      const dArt1 = smin(dBaseDedo, dPIP, 0.0034);
      const dArt2 = smin(dMed, dDIP, 0.0032);
      const dArt3 = smin(dDist, dYema, 0.0032);
      const dDedo = smin(smin(dArt1, dArt2, 0.0034), dArt3, 0.0030);

      if (dRaizEnPalma < dTotal) dTotal = dRaizEnPalma;
      if (dDedo < dTotal) dTotal = dDedo;
    }
    return dTotal;
  };
}

/** Extrae malla C² continua por Surface Nets con banda angosta, proyección exacta a f=0, normales analíticas y AO cálido. */
function extraerMallaSurfaceNets(evalFn, minB, maxB, h = 0.0030) {
  const nx = Math.ceil((maxB[0] - minB[0]) / h) + 2;
  const ny = Math.ceil((maxB[1] - minB[1]) / h) + 2;
  const nz = Math.ceil((maxB[2] - minB[2]) / h) + 2;
  const ox = minB[0] - h;
  const oy = minB[1] - h;
  const oz = minB[2] - h;

  const sy = nx;
  const sz = nx * ny;
  const totalNodos = nx * ny * nz;
  const vals = new Float32Array(totalNodos);
  vals.fill(1.0);

  // Pasada gruesa (2h) para saltar aire libre y evaluar el SDF fino solo en la banda angosta de la superficie
  const margenGrueso = h * 2.8;
  for (let iz = 0; iz < nz; iz += 2) {
    const z = oz + iz * h;
    for (let iy = 0; iy < ny; iy += 2) {
      const y = oy + iy * h;
      for (let ix = 0; ix < nx; ix += 2) {
        const x = ox + ix * h;
        const v = evalFn(x, y, z);
        vals[iz * sz + iy * sy + ix] = v;
      }
    }
  }

  for (let iz = 0; iz < nz - 1; iz += 2) {
    const izMax = Math.min(iz + 2, nz - 1);
    for (let iy = 0; iy < ny - 1; iy += 2) {
      const iyMax = Math.min(iy + 2, ny - 1);
      for (let ix = 0; ix < nx - 1; ix += 2) {
        const ixMax = Math.min(ix + 2, nx - 1);
        const c000 = vals[iz * sz + iy * sy + ix];
        const c100 = vals[iz * sz + iy * sy + ixMax];
        const c010 = vals[iz * sz + iyMax * sy + ix];
        const c110 = vals[iz * sz + iyMax * sy + ixMax];
        const c001 = vals[izMax * sz + iy * sy + ix];
        const c101 = vals[izMax * sz + iy * sy + ixMax];
        const c011 = vals[izMax * sz + iyMax * sy + ix];
        const c111 = vals[izMax * sz + iyMax * sy + ixMax];
        const vMin = Math.min(c000, c100, c010, c110, c001, c101, c011, c111);
        const vMax = Math.max(c000, c100, c010, c110, c001, c101, c011, c111);
        if (vMin > margenGrueso || vMax < -margenGrueso) continue;
        for (let k = iz; k <= izMax; k += 1) {
          const zk = oz + k * h;
          for (let j = iy; j <= iyMax; j += 1) {
            const yj = oy + j * h;
            for (let i = ix; i <= ixMax; i += 1) {
              if ((i & 1) === 0 && (j & 1) === 0 && (k & 1) === 0) continue;
              vals[k * sz + j * sy + i] = evalFn(ox + i * h, yj, zk);
            }
          }
        }
      }
    }
  }

  // Aristas de un cubo unitario (12 aristas)
  const ARISTAS = [
    [0, 1], [2, 3], [4, 5], [6, 7],
    [0, 2], [1, 3], [4, 6], [5, 7],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  const ESQ = [
    [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0],
    [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1],
  ];

  const celdaAVert = new Int32Array(totalNodos);
  celdaAVert.fill(-1);
  const posList = [];
  const cv = new Float32Array(8);

  for (let iz = 0; iz < nz - 1; iz += 1) {
    for (let iy = 0; iy < ny - 1; iy += 1) {
      for (let ix = 0; ix < nx - 1; ix += 1) {
        const base = iz * sz + iy * sy + ix;
        cv[0] = vals[base];
        cv[1] = vals[base + 1];
        cv[2] = vals[base + sy];
        cv[3] = vals[base + sy + 1];
        cv[4] = vals[base + sz];
        cv[5] = vals[base + sz + 1];
        cv[6] = vals[base + sz + sy];
        cv[7] = vals[base + sz + sy + 1];

        let mask = 0;
        for (let c = 0; c < 8; c += 1) {
          if (cv[c] < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) continue;

        let sx = 0;
        let syAcc = 0;
        let szAcc = 0;
        let cnt = 0;
        for (let e = 0; e < 12; e += 1) {
          const a = ARISTAS[e][0];
          const b = ARISTAS[e][1];
          const va = cv[a];
          const vb = cv[b];
          if ((va < 0) === (vb < 0)) continue;
          const t = va / (va - vb);
          sx += ESQ[a][0] + (ESQ[b][0] - ESQ[a][0]) * t;
          syAcc += ESQ[a][1] + (ESQ[b][1] - ESQ[a][1]) * t;
          szAcc += ESQ[a][2] + (ESQ[b][2] - ESQ[a][2]) * t;
          cnt += 1;
        }
        const vid = posList.length / 3;
        celdaAVert[base] = vid;
        posList.push(ox + (ix + sx / cnt) * h, oy + (iy + syAcc / cnt) * h, oz + (iz + szAcc / cnt) * h);
      }
    }
  }

  const nVerts = posList.length / 3;
  const pos = new Float32Array(posList);
  const inds = [];

  // Emisión de cuadriláteros en las 3 familias de aristas compartidas por 4 celdas vecinas
  const agregarQuad = (v0, v1, v2, v3, invertir) => {
    if (v0 < 0 || v1 < 0 || v2 < 0 || v3 < 0) return;
    if (invertir) {
      inds.push(v0, v3, v2, v0, v2, v1);
    } else {
      inds.push(v0, v1, v2, v0, v2, v3);
    }
  };

  for (let iz = 1; iz < nz - 1; iz += 1) {
    for (let iy = 1; iy < ny - 1; iy += 1) {
      for (let ix = 1; ix < nx - 1; ix += 1) {
        const idx = iz * sz + iy * sy + ix;
        const vA = vals[idx];
        // Arista +X (celdas en plano YZ alrededor de (iy, iz))
        const vX = vals[idx + 1];
        if ((vA < 0) !== (vX < 0)) {
          agregarQuad(
            celdaAVert[idx - sy - sz],
            celdaAVert[idx - sz],
            celdaAVert[idx],
            celdaAVert[idx - sy],
            vA < 0
          );
        }
        // Arista +Y
        const vY = vals[idx + sy];
        if ((vA < 0) !== (vY < 0)) {
          agregarQuad(
            celdaAVert[idx - 1 - sz],
            celdaAVert[idx - 1],
            celdaAVert[idx],
            celdaAVert[idx - sz],
            vA >= 0
          );
        }
        // Arista +Z
        const vZ = vals[idx + sz];
        if ((vA < 0) !== (vZ < 0)) {
          agregarQuad(
            celdaAVert[idx - 1 - sy],
            celdaAVert[idx - sy],
            celdaAVert[idx],
            celdaAVert[idx - 1],
            vA < 0
          );
        }
      }
    }
  }

  // Suavizado laplaciano ligero (1 pasada) + 2 proyecciones exactas de Newton sobre f(p) = 0 → C² impecable sin escalón
  const acc = new Float32Array(nVerts * 3);
  const deg = new Uint16Array(nVerts);
  for (let i = 0; i < inds.length; i += 3) {
    const a = inds[i];
    const b = inds[i + 1];
    const c = inds[i + 2];
    acc[a * 3] += pos[b * 3] + pos[c * 3];
    acc[a * 3 + 1] += pos[b * 3 + 1] + pos[c * 3 + 1];
    acc[a * 3 + 2] += pos[b * 3 + 2] + pos[c * 3 + 2];
    deg[a] += 2;
    acc[b * 3] += pos[a * 3] + pos[c * 3];
    acc[b * 3 + 1] += pos[a * 3 + 1] + pos[c * 3 + 1];
    acc[b * 3 + 2] += pos[a * 3 + 2] + pos[c * 3 + 2];
    deg[b] += 2;
    acc[c * 3] += pos[a * 3] + pos[b * 3];
    acc[c * 3 + 1] += pos[a * 3 + 1] + pos[b * 3 + 1];
    acc[c * 3 + 2] += pos[a * 3 + 2] + pos[b * 3 + 2];
    deg[c] += 2;
  }
  for (let i = 0; i < nVerts; i += 1) {
    if (deg[i] === 0) continue;
    const inv = 1 / deg[i];
    pos[i * 3] = mez(pos[i * 3], acc[i * 3] * inv, 0.36);
    pos[i * 3 + 1] = mez(pos[i * 3 + 1], acc[i * 3 + 1] * inv, 0.36);
    pos[i * 3 + 2] = mez(pos[i * 3 + 2], acc[i * 3 + 2] * inv, 0.36);
  }

  const nor = new Float32Array(nVerts * 3);
  const col = new Float32Array(nVerts * 3);
  const eps = 0.00075;

  for (let i = 0; i < nVerts; i += 1) {
    let px = pos[i * 3];
    let py = pos[i * 3 + 1];
    let pz = pos[i * 3 + 2];

    const f = evalFn(px, py, pz);
    const inv2e = 1 / (2 * eps);
    const gx = (evalFn(px + eps, py, pz) - evalFn(px - eps, py, pz)) * inv2e;
    const gy = (evalFn(px, py + eps, pz) - evalFn(px, py - eps, pz)) * inv2e;
    const gz = (evalFn(px, py, pz + eps) - evalFn(px, py, pz - eps)) * inv2e;
    const g2 = gx * gx + gy * gy + gz * gz;
    if (g2 > 1e-8) {
      const paso = Math.max(-h * 0.65, Math.min(h * 0.65, f / g2));
      px -= gx * paso;
      py -= gy * paso;
      pz -= gz * paso;
    }
    pos[i * 3] = px;
    pos[i * 3 + 1] = py;
    pos[i * 3 + 2] = pz;

    const gl = Math.hypot(gx, gy, gz) || 1;
    const nxv = gx / gl;
    const nyv = gy / gl;
    const nzv = gz / gl;
    nor[i * 3] = nxv;
    nor[i * 3 + 1] = nyv;
    nor[i * 3 + 2] = nzv;

    // AO cálido gratuito de 1 muestra por SDF (oscurece suavemente pliegues, palma y comisuras sin manchas)
    const dAo = evalFn(px + nxv * 0.0085, py + nyv * 0.0085, pz + nzv * 0.0085);
    const ao = Math.max(0, Math.min(1, dAo / 0.0085));
    const som = 1.0 - ao;
    // Leve rubor cálido en yemas y nudillos
    const ruborPunta = Math.max(0, Math.min(1, (pz - 0.095) / 0.055)) * 0.05;
    col[i * 3] = Math.max(0.70, 1.0 - som * 0.14);
    col[i * 3 + 1] = Math.max(0.58, 1.0 - som * 0.24 - ruborPunta * 0.85);
    col[i * 3 + 2] = Math.max(0.54, 1.0 - som * 0.28 - ruborPunta);
  }

  // Garantiza orientación saliente coherente con las normales analíticas en cada triángulo
  for (let i = 0; i < inds.length; i += 3) {
    const a = inds[i];
    const b = inds[i + 1];
    const c = inds[i + 2];
    const e1x = pos[b * 3] - pos[a * 3];
    const e1y = pos[b * 3 + 1] - pos[a * 3 + 1];
    const e1z = pos[b * 3 + 2] - pos[a * 3 + 2];
    const e2x = pos[c * 3] - pos[a * 3];
    const e2y = pos[c * 3 + 1] - pos[a * 3 + 1];
    const e2z = pos[c * 3 + 2] - pos[a * 3 + 2];
    const cx = e1y * e2z - e1z * e2y;
    const cy = e1z * e2x - e1x * e2z;
    const cz = e1x * e2y - e1y * e2x;
    const dot = cx * nor[a * 3] + cy * nor[a * 3 + 1] + cz * nor[a * 3 + 2];
    if (dot < 0) {
      inds[i + 1] = c;
      inds[i + 2] = b;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setIndex(inds);
  return geo;
}

export function crearMano(matPiel = pielSSS('#de946d', { roughness: 0.68, clearcoat: 0.0 }), {
  lado = 1,
  escala = 1,
  uñas = true,
  antebrazo = false,
  colorManga = '#2f6f86',
} = {}) {
  const raiz = new THREE.Group();
  const g = new THREE.Group();
  g.scale.set(lado * escala, escala, escala);
  raiz.add(g);

  // Material clonado con vertexColors cálidos para AO orgánico en pliegues y comisuras
  const matMano = matPiel.clone();
  matMano.vertexColors = true;
  matMano.sheenColor = new THREE.Color('#f4b792');

  const mallaMano = new THREE.Mesh(new THREE.BufferGeometry(), matMano);
  mallaMano.castShadow = true;
  mallaMano.receiveShadow = true;
  g.add(mallaMano);

  if (antebrazo) {
    const matManga = mate(colorManga, { roughness: 0.84, sheen: 0.30, sheenColor: new THREE.Color('#c8e8f2') });
    const manga = crearTubo(matManga, { seg: 24, lados: 26 }).poner(
      [V3(0, -0.003, -0.068), V3(0, -0.004, -0.138), V3(0, -0.006, -0.340)],
      [0.036, 0.042, 0.052]
    );
    g.add(manga);
  }

  // Uñas anatómicas delicadas y cálidas integradas en el lecho ungueal (sin reflejo blanco duro ni aspecto de pastilla)
  const matU = mate('#dfa58e', { roughness: 0.36, clearcoat: 0.24, clearcoatRoughness: 0.34 });
  const crearUna = (r, domo = 0.12) => {
    const m = malla(new THREE.SphereGeometry(1, 20, 14), matU);
    m.scale.set(r * 0.42, r * domo, r * 0.54);
    m.castShadow = false;
    m.visible = uñas;
    g.add(m);
    return m;
  };
  const us = RAD.map((r) => crearUna(r, 0.12));
  const uP = crearUna(0.0086, 0.16);

  const ponerUna = (m, a, b, arriba, r, avance = 0.48, alto = 0.80) => {
    const f = b.clone().sub(a).normalize();
    const n = arriba.clone().addScaledVector(f, -arriba.dot(f)).normalize();
    const x = n.clone().cross(f);
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, f));
    m.position.copy(b).addScaledVector(n, r * alto).addScaledVector(f, -r * avance);
  };

  let claveAnterior = '';
  const cacheGeo = new Map();

  raiz.poner = (a, b = null, k = 0) => {
    const A = typeof a === 'string' ? POSES_MANO[a] : a;
    const B = b ? (typeof b === 'string' ? POSES_MANO[b] : b) : A;

    const dedosQ = RAD.map((_, i) => A.d[i].map((v, j) => mez(v, B.d[i][j], k)));
    const pulgD = A.p.map((v, i) => V3(...v).lerp(V3(...B.p[i]), k).normalize());

    // Cuantiza clave (0.02 rad ≈ 1°) y cachea geometrías para animación fluida a 0 ms en poses repetidas
    const clave =
      dedosQ.map((q) => q.map((v) => Math.round(v * 50)).join(',')).join('|') +
      ';' +
      pulgD.map((v) => `${Math.round(v.x * 50)},${Math.round(v.y * 50)},${Math.round(v.z * 50)}`).join('|');
    if (clave === claveAnterior) return raiz;
    claveAnterior = clave;

    const minB = [-0.044, -0.032, antebrazo ? -0.090 : -0.012];
    const maxB = [0.050, 0.024, 0.105];
    const expandir = (pt, r) => {
      minB[0] = Math.min(minB[0], pt.x - r);
      minB[1] = Math.min(minB[1], pt.y - r);
      minB[2] = Math.min(minB[2], pt.z - r);
      maxB[0] = Math.max(maxB[0], pt.x + r);
      maxB[1] = Math.max(maxB[1], pt.y + r);
      maxB[2] = Math.max(maxB[2], pt.z + r);
    };

    const artDedos = [];
    const puntasLocal = [];
    for (let i = 0; i < 4; i += 1) {
      const q = dedosQ[i];
      let o = V3(...BASE[i]);
      const pts = [o.clone()];
      const nors = [];
      let ang = 0;
      const s = q[3];
      const fracs = [0.44, 0.31, 0.25];
      for (let idxF = 0; idxF < 3; idxF += 1) {
        ang += q[idxF];
        const dir = V3(Math.sin(s) * Math.cos(ang), -Math.sin(ang), Math.cos(s) * Math.cos(ang));
        const n = o.clone().addScaledVector(dir, LARGO[i] * fracs[idxF]);
        const nor = V3(Math.sin(s) * Math.sin(ang), Math.cos(ang), Math.cos(s) * Math.sin(ang));
        pts.push(n);
        nors.push(nor);
        expandir(n, RAD[i] + 0.008);
        o = n;
      }
      artDedos.push({ pts, nors, rad: RAD[i] });
      ponerUna(us[i], pts[2], pts[3], nors[2], RAD[i] * 0.72, 0.44, 0.73);
      puntasLocal.push(o.clone());
    }

    const t0 = V3(0.018, -0.008, 0.016);
    const t1 = V3(0.032, -0.010, 0.028);
    const t2 = t1.clone().addScaledVector(pulgD[0], 0.040);
    const t3 = t2.clone().addScaledVector(pulgD[1], 0.036);
    expandir(t2, 0.018);
    expandir(t3, 0.016);

    const arribaPulgar = V3(0.42, 0.78, -0.46).addScaledVector(pulgD[0], 0.15).normalize();
    ponerUna(uP, t2, t3, arribaPulgar, 0.0086, 0.46, 0.78);

    if (cacheGeo.has(clave)) {
      mallaMano.geometry = cacheGeo.get(clave);
    } else {
      const evalFn = crearEvaluadorMano(artDedos, { pts: [t0, t1, t2, t3], arriba: arribaPulgar }, antebrazo);
      const nuevaGeo = extraerMallaSurfaceNets(evalFn, minB, maxB, 0.0026);
      if (cacheGeo.size >= 14) {
        const kVieja = cacheGeo.keys().next().value;
        cacheGeo.get(kVieja).dispose();
        cacheGeo.delete(kVieja);
      }
      cacheGeo.set(clave, nuevaGeo);
      mallaMano.geometry = nuevaGeo;
    }

    raiz.puntasLocal = { pulgar: t3.clone(), indice: puntasLocal[0], medio: puntasLocal[1] };
    return raiz;
  };

  raiz.orientar = (dedosHacia, palmaHacia) => {
    const Z = dedosHacia.clone().normalize();
    const Y = palmaHacia.clone().multiplyScalar(-1);
    Y.addScaledVector(Z, -Y.dot(Z)).normalize();
    raiz.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z));
    return raiz;
  };

  raiz.interior = g;
  raiz.poner('relajada');
  return raiz;
}
