import * as THREE from 'three';
import { crearMaterialToon } from '@motor/materiales.js';
import { hash01 } from '@libreria/papel2d/index.js';
import { simularCaidaGravedad } from './paletaObra.js';

/**
 * Constructor Lego ladrillo-por-ladrillo (InstancedMesh rápido de 1 sola llamada WebGL por tono)
 * que arma pilares y paredes curso por curso dejando vanos exactos de puerta y ventanas.
 */
export function crearConstructorLadrillos(CASA) {
  const grupo = new THREE.Group();
  grupo.name = 'constructor_ladrillos_lego';

  const esp = CASA.espesorMuro;
  const hM = CASA.altoMuro;
  const wC = CASA.ancho;
  const pC = CASA.prof;
  const filas = 11;
  const hLad = hM / filas;

  const matA = crearMaterialToon(0xC66D49);
  const matB = crearMaterialToon(0xB45C3B);

  const listaPilares = [];
  const listaParedes = [];

  // 1) Pilares de esquina: ladrillos cuadrados apilándose hilada por hilada en las 4 esquinas
  for (let f = 0; f < filas; f++) {
    const y = (f + 0.5) * hLad;
    CASA.esquinas.forEach(([ex, ez], eIdx) => {
      listaPilares.push({
        x: ex,
        y,
        z: ez,
        sx: 0.315,
        sy: hLad * 0.92,
        sz: 0.315,
        orden: (f * 4 + eIdx) / (filas * 4),
        tono: (f + eIdx) % 2,
      });
    });
  }

  // 2) 4 Paredes de ladrillo en aparejo trabado respetando puerta frontal y ventanas laterales/trasera
  const lLad = 0.38;
  const xMin = -wC * 0.5 + 0.24;
  const xMax = wC * 0.5 - 0.24;
  const zMin = -pC * 0.5 + 0.24;
  const zMax = pC * 0.5 - 0.24;

  const agregarHiladaX = (zPos, f, esFrente) => {
    const y = (f + 0.5) * hLad;
    const desfase = (f % 2) * (lLad * 0.5);
    for (let x = xMin + desfase * 0.4; x <= xMax - 0.08; x += lLad) {
      const cx = Math.min(xMax - 0.12, x + lLad * 0.48);
      // Vano puerta frontal: |x| < 0.46 y < 1.56
      if (esFrente && Math.abs(cx) < 0.46 && y < 1.56) continue;
      // Vano ventana trasera: |x| < 0.46 y 0.84..1.82
      if (!esFrente && Math.abs(cx) < 0.46 && y > 0.84 && y < 1.82) continue;
      listaParedes.push({
        x: cx,
        y,
        z: zPos,
        sx: lLad * 0.94,
        sy: hLad * 0.90,
        sz: esp * 0.98,
        fila: f,
        tono: (f + Math.round(cx * 3) + (esFrente ? 0 : 1)) & 1,
      });
    }
  };

  const agregarHiladaZ = (xPos, f, esIzq) => {
    const y = (f + 0.5) * hLad;
    const desfase = (f % 2) * (lLad * 0.5);
    for (let z = zMin + desfase * 0.4; z <= zMax - 0.08; z += lLad) {
      const cz = Math.min(zMax - 0.12, z + lLad * 0.48);
      // Vano ventana lateral: |z| < 0.42 y 0.84..1.82
      if (Math.abs(cz) < 0.42 && y > 0.84 && y < 1.82) continue;
      listaParedes.push({
        x: xPos,
        y,
        z: cz,
        sx: esp * 0.98,
        sy: hLad * 0.90,
        sz: lLad * 0.94,
        fila: f,
        tono: (f + Math.round(cz * 3) + (esIzq ? 0 : 1)) & 1,
      });
    }
  };

  for (let f = 0; f < filas; f++) {
    agregarHiladaX(pC * 0.5 - esp * 0.5, f, true);
    agregarHiladaX(-pC * 0.5 + esp * 0.5, f, false);
    agregarHiladaZ(-wC * 0.5 + esp * 0.5, f, true);
    agregarHiladaZ(wC * 0.5 - esp * 0.5, f, false);
  }

  // Asignar orden hilada por hilada con leve variación determinista tipo Lego rápido
  const totalParedes = listaParedes.length;
  listaParedes.forEach((b, idx) => {
    b.orden = (b.fila + (idx % 19) / 22) / filas;
  });

  const geoBox = new THREE.BoxGeometry(1, 1, 1);
  const todos = [
    ...listaPilares.map((b) => ({ ...b, tipo: 'pilar' })),
    ...listaParedes.map((b) => ({ ...b, tipo: 'pared' })),
  ];
  const grupoA = todos.filter((b) => b.tono === 0);
  const grupoB = todos.filter((b) => b.tono === 1);

  const instA = new THREE.InstancedMesh(geoBox, matA, Math.max(1, grupoA.length));
  const instB = new THREE.InstancedMesh(geoBox, matB, Math.max(1, grupoB.length));
  instA.castShadow = true;
  instA.receiveShadow = true;
  instB.castShadow = true;
  instB.receiveShadow = true;
  grupo.add(instA, instB);

  const dummy = new THREE.Object3D();
  const actualizarLote = (inst, items, pPilares, pParedes, mostrarPilares, mostrarParedes) => {
    for (let i = 0; i < items.length; i++) {
      const b = items[i];
      const activo = b.tipo === 'pilar' ? mostrarPilares : mostrarParedes;
      const pGlobal = b.tipo === 'pilar' ? pPilares : pParedes;
      const ventana = 0.085;
      const u = activo ? (pGlobal - b.orden * (1 - ventana)) / ventana : 0;

      if (!activo || u <= 0.001) {
        dummy.position.set(0, -20, 0);
        dummy.scale.set(0.0001, 0.0001, 0.0001);
        dummy.rotation.set(0, 0, 0);
      } else if (u >= 1) {
        dummy.position.set(b.x, b.y, b.z);
        dummy.scale.set(b.sx, b.sy, b.sz);
        dummy.rotation.set(0, 0, 0);
      } else {
        // Caída rápida tipo encaje Lego con gravedad (t²) y leve clic al asentar
        const caida = 1 - u * u;
        const pop = u > 0.85 ? 1 + Math.sin(((u - 0.85) / 0.15) * Math.PI) * 0.08 : 0.72 + 0.28 * u;
        dummy.position.set(b.x, b.y + caida * 0.44, b.z);
        dummy.scale.set(b.sx * pop, b.sy * pop, b.sz * pop);
        dummy.rotation.set(0, (1 - u) * 0.18, 0);
      }
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  };

  function actualizar({ progresoPilares = 1, progresoParedes = 1, mostrarPilares = false, mostrarParedes = false } = {}) {
    const visibleAlgo = mostrarPilares || mostrarParedes;
    grupo.visible = visibleAlgo;
    if (!visibleAlgo) return;
    actualizarLote(instA, grupoA, progresoPilares, progresoParedes, mostrarPilares, mostrarParedes);
    actualizarLote(instB, grupoB, progresoPilares, progresoParedes, mostrarPilares, mostrarParedes);
  }

  return { grupo, actualizar, totalParedes };
}

/**
 * Construye 5 fragmentos poligonales IRREGULARES del techo (siguiendo grietas reales quebradas)
 * + sus líneas de fractura exactas previas a la rotura + 16 esquirlas de concreto volando al partirse.
 */
export function crearSistemaFracturaTecho({ anchoLosa, profLosa, altoLosa, yLosaBase, matLosa, matCorte }) {
  const hw = anchoLosa * 0.5;
  const hp = profLosa * 0.5;

  // Vértices internos quebrados de las líneas de falla que parten la losa en 5 fragmentos irregulares
  const nC = [0.06, -0.04]; // nodo central irregular
  const nI = [-0.62, 0.22]; // quiebre izquierdo
  const nD = [0.68, -0.26]; // quiebre derecho
  const bN = [0.22, -hp];   // borde trasero
  const bS = [-0.28, hp];   // borde delantero
  const bO = [-hw, -0.18];  // borde izquierdo
  const bE = [hw, 0.34];    // borde derecho

  // 5 polígonos 2D en plano XZ que cubren EXACTAMENTE el rectángulo [-hw..hw] x [-hp..hp]
  const specsPoligonos = [
    { pts: [[-hw, -hp], bN, nD, nC, nI, bO], destino: [-0.95, 0.18, -0.88], rot: [-0.38, -0.22, 0.42], bisagra: [0.35, -0.28], retardo: 0.00 },
    { pts: [bN, [hw, -hp], [hw, 0.34], nD], destino: [1.18, 0.24, -0.62], rot: [-0.32, 0.28, -0.46], bisagra: [-0.32, -0.35], retardo: 0.03 },
    { pts: [bO, nI, bS, [-hw, hp]], destino: [-1.12, 0.20, 0.92], rot: [0.44, 0.20, 0.36], bisagra: [0.28, 0.32], retardo: 0.05 },
    { pts: [nI, nC, nD, bE, [hw, hp], [0.42, hp], bS], destino: [0.45, 0.28, 0.85], rot: [0.36, -0.18, -0.34], bisagra: [-0.18, 0.40], retardo: 0.02 },
    // Fragmento central triangular-trapezoidal desprendido al centro
    { pts: [bS, [0.42, hp], [hw, hp], bE, nD, nC, nI], esDuplicado: true },
  ].slice(0, 4);

  // Refinamos los 4 grandes bloques irregulares + un 5to bloque frontal derecho limpio (sin traslape!)
  const polisFinales = [
    {
      pts: [[-hw, -hp], bN, nD, nC, nI, bO],
      destino: [-0.92, 0.18, -0.86],
      rot: [-0.36, -0.18, 0.42],
      bisagraX: -0.22,
      bisagraZ: 0.26,
      retardo: 0.00,
    },
    {
      pts: [bN, [hw, -hp], bE, nD],
      destino: [1.15, 0.22, -0.58],
      rot: [-0.28, 0.24, -0.44],
      bisagraX: -0.20,
      bisagraZ: -0.32,
      retardo: 0.04,
    },
    {
      pts: [bO, nI, bS, [-hw, hp]],
      destino: [-1.14, 0.20, 0.88],
      rot: [0.42, 0.20, 0.38],
      bisagraX: 0.26,
      bisagraZ: 0.24,
      retardo: 0.06,
    },
    {
      pts: [nI, nC, [0.32, hp], bS],
      destino: [-0.08, 0.26, 1.05],
      rot: [0.48, -0.14, 0.18],
      bisagraX: 0.38,
      bisagraZ: 0.06,
      retardo: 0.02,
    },
    {
      pts: [nC, nD, bE, [hw, hp], [0.32, hp]],
      destino: [1.02, 0.24, 0.82],
      rot: [0.34, -0.22, -0.42],
      bisagraX: 0.26,
      bisagraZ: -0.30,
      retardo: 0.05,
    },
  ];
  void specsPoligonos;

  const pedazosGrupo = new THREE.Group();
  const pedazos = [];

  polisFinales.forEach((sp) => {
    // Calculamos centroide del polígono para rotar alrededor de su propio centro de masa
    let cx = 0;
    let cz = 0;
    sp.pts.forEach(([px, pz]) => {
      cx += px;
      cz += pz;
    });
    cx /= sp.pts.length;
    cz /= sp.pts.length;

    const shape = new THREE.Shape();
    // Shape en XY -> luego rotamos +PI/2 en X para que quede en plano XZ (Y_shape = Z_mundo)
    sp.pts.forEach(([px, pz], i) => {
      const lx = px - cx;
      const ly = pz - cz;
      if (i === 0) shape.moveTo(lx, ly);
      else shape.lineTo(lx, ly);
    });
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: altoLosa, bevelEnabled: false });
    geo.rotateX(Math.PI * 0.5);
    geo.translate(0, altoLosa * 0.5, 0);

    // Materiales [cara superior/inferior, bordes fracturados rugosos]
    const malla = new THREE.Mesh(geo, [matLosa, matCorte]);
    malla.castShadow = true;
    malla.receiveShadow = true;
    malla.userData = {
      origen: [cx, yLosaBase, cz],
      destino: sp.destino,
      rot: sp.rot,
      bisagraX: sp.bisagraX,
      bisagraZ: sp.bisagraZ,
      retardo: sp.retardo,
    };
    pedazosGrupo.add(malla);
    pedazos.push(malla);
  });

  // 16 esquirlas irregulares de concreto que saltan de las grietas al quebrarse la losa
  const esquirlas = [];
  for (let i = 0; i < 16; i++) {
    const sx = 0.08 + hash01(i * 13 + 5) * 0.14;
    const sy = 0.06 + hash01(i * 29 + 3) * 0.10;
    const sz = 0.08 + hash01(i * 41 + 9) * 0.12;
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), matCorte);
    m.scale.set(sx * 10, sy * 10, sz * 10);
    m.castShadow = true;
    m.userData = {
      ox: (hash01(i * 17 + 1) - 0.5) * 1.6,
      oy: yLosaBase + 0.05,
      oz: (hash01(i * 31 + 2) - 0.5) * 1.4,
      vx: (hash01(i * 23 + 4) - 0.5) * 2.8,
      vy: 1.2 + hash01(i * 19 + 7) * 1.6,
      vz: (hash01(i * 37 + 6) - 0.5) * 2.8,
      rx: (hash01(i * 11) - 0.5) * 8,
      ry: (hash01(i * 43) - 0.5) * 8,
    };
    pedazosGrupo.add(m);
    esquirlas.push(m);
  }
  pedazosGrupo.visible = false;

  // Grietas de advertencia exactamente sobre las costuras internas ANTES de que la losa se parta
  const grietasQuiebre = new THREE.Group();
  const matGrieta = crearMaterialToon(0x1C1F24);
  const costuras = [
    [bO, nI], [nI, nC], [nC, nD], [nD, bE],
    [bN, nD], [nI, bS], [nC, [0.32, hp]],
  ];
  costuras.forEach(([p1, p2]) => {
    const dx = p2[0] - p1[0];
    const dz = p2[1] - p1[1];
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dz, dx);
    const linea = new THREE.Mesh(new THREE.BoxGeometry(len + 0.02, 0.016, 0.036), matGrieta);
    linea.position.set((p1[0] + p2[0]) * 0.5, altoLosa * 0.5 + 0.008, (p1[1] + p2[1]) * 0.5);
    linea.rotation.y = -ang;
    linea.userData.sinContorno = true;
    grietasQuiebre.add(linea);
  });
  grietasQuiebre.visible = false;

  function actualizarFractura(tSeg) {
    const activa = tSeg >= 0;
    pedazosGrupo.visible = activa;
    if (!activa) return;

    // 0.00..0.16 s: quiebre y pandeo agudo hacia el centro antes de desplomarse por gravedad real!
    const tPandeo = 0.16;
    pedazos.forEach((ped) => {
      const { origen, destino, rot, bisagraX, bisagraZ, retardo } = ped.userData;
      const tLoc = Math.max(0, tSeg - retardo);
      if (tLoc < tPandeo) {
        const u = tLoc / tPandeo;
        const u2 = u * u;
        ped.position.set(origen[0], origen[1] - u2 * 0.24, origen[2]);
        ped.rotation.set(bisagraX * u2, 0, bisagraZ * u2);
      } else {
        const tCaida = tLoc - tPandeo;
        const sim = simularCaidaGravedad(tCaida, origen[1] - 0.24, destino[1], { g: 26, rebote: 0.04, durRebote: 0.085 });
        const fH = Math.min(1, sim.tImpacto > 0 ? tCaida / sim.tImpacto : 1);
        ped.position.set(
          origen[0] + (destino[0] - origen[0]) * fH,
          sim.y,
          origen[2] + (destino[2] - origen[2]) * fH
        );
        ped.rotation.set(
          bisagraX + (rot[0] - bisagraX) * fH,
          rot[1] * fH,
          bisagraZ + (rot[2] - bisagraZ) * fH
        );
      }
    });

    // Esquirlas disparadas con física balística desde la grieta
    esquirlas.forEach((sq, idx) => {
      const u = sq.userData;
      const dt = Math.max(0, tSeg - (idx % 4) * 0.025);
      const yLibre = u.oy + u.vy * dt - 0.5 * 22 * dt * dt;
      if (yLibre > 0.06) {
        sq.position.set(u.ox + u.vx * dt, yLibre, u.oz + u.vz * dt);
        sq.rotation.set(u.rx * dt, u.ry * dt, dt * 4);
      } else {
        const tS = (u.vy + Math.sqrt(u.vy * u.vy + 2 * 22 * Math.max(0.01, u.oy - 0.06))) / 22;
        sq.position.set(u.ox + u.vx * tS, 0.06, u.oz + u.vz * tS);
        sq.rotation.set(u.rx * tS, u.ry * tS, tS * 4);
      }
    });
  }

  return { pedazosGrupo, grietasQuiebre, actualizarFractura };
}
