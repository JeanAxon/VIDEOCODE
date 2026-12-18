import * as THREE from 'three';
import { crearMaterialToon } from '@motor/materiales.js';
import { hash01 } from '@libreria/papel2d/index.js';
import {
  PALETA_OBRA,
  CASA,
  ACOPIO,
  crearTexturaLadrillo,
  crearTexturaConcreto,
  crearTexturaLote,
  crearTexturaPasto,
  crearTexturaConcretoPoroso,
  crearTexturaVarillaCorrugada,
  crearTexturaGrietasReales,
  evaluarTrayectoriaArco,
  simularCaidaGravedad,
  simularVolteoGravedad,
} from './paletaObra.js';
import { crearConstructorLadrillos, crearSistemaFracturaTecho } from './construccionLego.js';
import { crearPersonajeObra } from './personajeObra.js';

function crearMalla(geo, mat, { sombra = true, recibe = true, sinContorno = false, nombre = '' } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = sombra;
  m.receiveShadow = recibe;
  if (sinContorno) m.userData.sinContorno = true;
  if (nombre) m.name = nombre;
  return m;
}

/**
 * Construye una armadura de columna (4 varillas verticales + 7 estribos).
 * Si `protagonista === true`, los estribos centrales tienen bisagra oculta al frente y
 * la varilla protagonista puede oxidarse, hincharse (+45%) y empujar pedazos reales de concreto.
 */
function crearArmaduraColumna({ alto = CASA.altoMuro, protagonista = false } = {}) {
  const grupo = new THREE.Group();
  const matAcero = crearMaterialToon(PALETA_OBRA.acero);
  const offset = 0.12;
  const esquinas = [
    [-offset, offset],
    [offset, offset],
    [-offset, -offset],
    [offset, -offset],
  ];

  for (const [vx, vz] of esquinas) {
    const varilla = crearMalla(new THREE.CylinderGeometry(0.020, 0.020, alto, 10), matAcero);
    varilla.position.set(vx, alto * 0.5, vz);
    grupo.add(varilla);
  }

  let varillaProt = null;
  let mangaOxido = null;
  let matMangaOxido = null;
  const costrasOxido = [];
  const escombrosOxido = [];
  if (protagonista) {
    // Varilla corrugada real de acero con textura metálica + 26 resaltes diagonales 3D
    const texAceroCorr = crearTexturaVarillaCorrugada(false);
    const texOxidoCorr = crearTexturaVarillaCorrugada(true);
    const matVarillaAcero = crearMaterialToon(0xFFFFFF, texAceroCorr);
    matMangaOxido = crearMaterialToon(0xFFFFFF, texOxidoCorr, { transparent: true, opacity: 0 });

    varillaProt = new THREE.Group();
    varillaProt.position.set(0, alto * 0.48, 0.045);

    const barraAcero = crearMalla(new THREE.CylinderGeometry(0.028, 0.028, alto * 0.94, 16), matVarillaAcero);
    varillaProt.add(barraAcero);

    // 26 costillas corrugadas reales inclinadas a 22° a lo largo de toda la varilla
    const geoCostilla = new THREE.TorusGeometry(0.030, 0.0048, 6, 12);
    for (let k = 0; k < 26; k++) {
      const yR = -alto * 0.44 + (k / 25) * (alto * 0.88);
      const costilla = crearMalla(geoCostilla, matVarillaAcero, { sombra: false });
      costilla.position.y = yR;
      costilla.rotation.set(Math.PI * 0.5 + 0.36, 0, (k % 2) * 0.2);
      varillaProt.add(costilla);
    }

    // Manga rugosa de óxido expansivo que recubre e hincha la varilla al corroerse (Beat 09)
    mangaOxido = crearMalla(new THREE.CylinderGeometry(0.033, 0.033, alto * 0.92, 16), matMangaOxido, { sombra: false });
    mangaOxido.visible = false;
    varillaProt.add(mangaOxido);

    // 18 costras irregulares 3D de óxido ferroso brotando y escamándose sobre la varilla
    const matCostraOsc = crearMaterialToon(0x7A2A12);
    const matCostraNar = crearMaterialToon(0xC25222);
    const geoCostra = new THREE.DodecahedronGeometry(0.022, 0);
    for (let c = 0; c < 18; c++) {
      const ang = hash01(c * 17 + 3) * Math.PI * 2;
      const yC = -alto * 0.36 + (c / 17) * (alto * 0.72);
      const costra = crearMalla(geoCostra, c % 2 === 0 ? matCostraOsc : matCostraNar, { sombra: false });
      costra.position.set(Math.cos(ang) * 0.030, yC, Math.sin(ang) * 0.030);
      costra.scale.setScalar(0.001);
      costra.visible = false;
      costra.userData = {
        umbral: hash01(c * 29 + 5) * 0.55,
        sx: 0.9 + hash01(c * 11) * 0.8,
        sy: 1.2 + hash01(c * 23) * 1.1,
        sz: 0.9 + hash01(c * 37) * 0.8,
      };
      varillaProt.add(costra);
      costrasOxido.push(costra);
    }
    grupo.add(varillaProt);

    // Lascas reales de concreto duro que saltan hacia afuera al hincharse el óxido (Beat 09)
    const matConcretoTrozo = crearMaterialToon(PALETA_OBRA.concreto);
    const matGrietaInt = crearMaterialToon(PALETA_OBRA.oxido);
    for (let i = 0; i < 10; i++) {
      const m = i % 3 === 0 ? matGrietaInt : matConcretoTrozo;
      const sx = 0.045 + hash01(i * 11 + 3) * 0.055;
      const sy = 0.060 + hash01(i * 19 + 5) * 0.075;
      const trozo = crearMalla(new THREE.BoxGeometry(sx, sy, 0.048), m);
      const yBase = 0.72 + (i / 10) * 0.92;
      const xBase = (hash01(i * 23 + 7) - 0.5) * 0.18;
      trozo.userData.base = {
        x: xBase,
        y: yBase,
        z: 0.12,
        dx: xBase * 1.4 + (i % 2 === 0 ? -0.10 : 0.10),
        dy: (hash01(i * 31 + 2) - 0.35) * 0.14,
        dz: 0.18 + hash01(i * 41 + 9) * 0.16,
        rx: (hash01(i * 13 + 1) - 0.5) * 1.2,
        ry: (hash01(i * 17 + 4) - 0.5) * 1.2,
      };
      trozo.visible = false;
      grupo.add(trozo);
      escombrosOxido.push(trozo);
    }
  }

  const bisagrasEstribos = [];
  const niveles = 7;
  for (let i = 0; i < niveles; i++) {
    const y = 0.18 + (i / (niveles - 1)) * (alto - 0.36);
    const esCentral = protagonista && (i === 2 || i === 3 || i === 4);
    if (!esCentral) {
      const marco = new THREE.Group();
      marco.position.y = y;
      const lado = 0.27;
      const gH = new THREE.BoxGeometry(lado, 0.022, 0.022);
      const gV = new THREE.BoxGeometry(0.022, 0.022, lado);
      const f = crearMalla(gH, matAcero);
      f.position.z = lado * 0.5;
      const a = crearMalla(gH, matAcero);
      a.position.z = -lado * 0.5;
      const izq = crearMalla(gV, matAcero);
      izq.position.x = -lado * 0.5;
      const der = crearMalla(gV, matAcero);
      der.position.x = lado * 0.5;
      marco.add(f, a, izq, der);
      grupo.add(marco);
    } else {
      const marco = new THREE.Group();
      marco.position.y = y;
      const lado = 0.27;
      const a = crearMalla(new THREE.BoxGeometry(lado, 0.024, 0.024), matAcero);
      a.position.z = -lado * 0.5;
      const izq = crearMalla(new THREE.BoxGeometry(0.024, 0.024, lado), matAcero);
      izq.position.x = -lado * 0.5;
      const der = crearMalla(new THREE.BoxGeometry(0.024, 0.024, lado), matAcero);
      der.position.x = lado * 0.5;

      const pivoteIzq = new THREE.Group();
      pivoteIzq.position.set(-lado * 0.5, 0, lado * 0.5);
      const segIzq = crearMalla(new THREE.BoxGeometry(lado * 0.52, 0.025, 0.025), matAcero);
      segIzq.position.x = lado * 0.25;
      pivoteIzq.add(segIzq);

      const pivoteDer = new THREE.Group();
      pivoteDer.position.set(lado * 0.5, 0, lado * 0.5);
      const segDer = crearMalla(new THREE.BoxGeometry(lado * 0.52, 0.025, 0.025), matAcero);
      segDer.position.x = -lado * 0.25;
      pivoteDer.add(segDer);

      marco.add(a, izq, der, pivoteIzq, pivoteDer);
      grupo.add(marco);
      bisagrasEstribos.push({ pivoteIzq, pivoteDer, y });
    }
  }

  return { grupo, varillaProt, mangaOxido, matMangaOxido, costrasOxido, escombrosOxido, bisagrasEstribos };
}

/**
 * Crea geometría de cuña con plano de corte diagonal real a ~28° para partir la columna sin línea falsa.
 */
function crearBloqueColumnaPartido({ esSuperior = false, alto = CASA.altoMuro, matFrente, matCorte }) {
  const g = new THREE.Group();
  const yCorteIzq = alto * 0.41;
  const yCorteDer = alto * 0.57;

  const shape = new THREE.Shape();
  if (!esSuperior) {
    shape.moveTo(-0.22, 0);
    shape.lineTo(0.22, 0);
    shape.lineTo(0.22, yCorteDer);
    shape.lineTo(-0.22, yCorteIzq);
    shape.closePath();
  } else {
    shape.moveTo(-0.22, yCorteIzq);
    shape.lineTo(0.22, yCorteDer);
    shape.lineTo(0.22, alto);
    shape.lineTo(-0.22, alto);
    shape.closePath();
  }

  // Pared trasera del bloque U
  const geoFondo = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: false });
  const mFondo = crearMalla(geoFondo, matCorte);
  mFondo.position.z = -0.22;
  g.add(mFondo);

  // Aletas laterales izquierda y derecha sin traslape coplanar con mFondo (z=-0.06..+0.16)
  const geoAleta = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: false });
  // Escalamos X para aletas angostas (0.08 de 0.44 = 0.1818)
  const aletaIzq = crearMalla(geoAleta, matFrente);
  aletaIzq.scale.x = 0.182;
  aletaIzq.position.set(-0.18, 0, -0.06);
  const aletaDer = crearMalla(geoAleta, matFrente);
  aletaDer.scale.x = 0.182;
  aletaDer.position.set(0.18, 0, -0.06);
  g.add(aletaIzq, aletaDer);

  return g;
}

/**
 * Construye el mundo único continuo de la obra de construcción.
 */
export function crearMaquetaCasa() {
  const raiz = new THREE.Group();
  raiz.name = 'maqueta_obra_unica';

  const texLadrillo = crearTexturaLadrillo(101);
  const texConcreto = crearTexturaConcreto('#B8BDC2', '#959CA3', 202);
  const texConcretoFresco = crearTexturaConcreto('#8F98A1', '#757E87', 252);
  const texConcretoCorte = crearTexturaConcreto('#858C94', '#6E747B', 303);
  const texLosa = crearTexturaConcreto('#B8BDC2', '#9AA1A8', 404);
  const texLote = crearTexturaLote();
  const texPasto = crearTexturaPasto(505);
  const texPoroso = crearTexturaConcretoPoroso(707);
  const texGrietas1 = crearTexturaGrietasReales(909);
  const texGrietas2 = crearTexturaGrietasReales(1427);

  const matLadrillo = crearMaterialToon(0xFFFFFF, texLadrillo);
  const matConcreto = crearMaterialToon(0xFFFFFF, texConcreto);
  const matConcretoFresco = crearMaterialToon(0xFFFFFF, texConcretoFresco);
  const matConcretoCorte = crearMaterialToon(0xFFFFFF, texConcretoCorte);
  const matConcretoDucto = crearMaterialToon(PALETA_OBRA.concretoDucto);
  const matLosa = crearMaterialToon(0xFFFFFF, texLosa);
  const matAcero = crearMaterialToon(PALETA_OBRA.acero);
  const matGalv = crearMaterialToon(PALETA_OBRA.aceroGalvanizado);
  const matPVC = crearMaterialToon(PALETA_OBRA.pvc, null, { transparent: true, opacity: 1.0 });
  const matTinta = crearMaterialToon(PALETA_OBRA.tinta);
  const matAgua = crearMaterialToon(PALETA_OBRA.agua);
  const matVerde = crearMaterialToon(PALETA_OBRA.verde);
  const matAlerta = crearMaterialToon(PALETA_OBRA.alerta);
  const matSol = crearMaterialToon(PALETA_OBRA.sol);
  const matMetalClaro = crearMaterialToon(0xC5CCD3);

  // =========================================================================
  // 1) ENTORNO NATURAL (PASTO CONTINUO, COLINAS, ÁRBOLES, CERCA, NUBES) + LOTE
  // =========================================================================
  const loteGrupo = new THREE.Group();

  // Pasto continuo hasta el horizonte (elimina cualquier vacío blanco alrededor del lote)
  const matPasto = crearMaterialToon(0xFFFFFF, texPasto);
  const pradera = crearMalla(new THREE.PlaneGeometry(210, 210), matPasto, {
    sombra: false,
    recibe: true,
    sinContorno: true,
  });
  pradera.rotation.x = -Math.PI * 0.5;
  pradera.position.set(0, -0.025, -8);
  loteGrupo.add(pradera);

  // Colinas suaves y bajas en el horizonte para dejar cielo despejado donde brilla el sol
  const matColina1 = crearMaterialToon(PALETA_OBRA.pradoColina);
  const matColina2 = crearMaterialToon(PALETA_OBRA.pradoFondo);
  const colinasSpecs = [
    [-46, -42, 24, 3.2, 18, matColina1],
    [-18, -50, 28, 3.8, 20, matColina1],
    [16, -54, 30, 3.6, 22, matColina2],
    [48, -44, 26, 3.4, 19, matColina1],
    [-58, -12, 24, 3.0, 22, matColina2],
    [58, -14, 24, 3.2, 22, matColina2],
    [-2, -68, 38, 4.4, 24, matColina2],
    [32, -66, 34, 4.0, 22, matColina2],
  ];
  colinasSpecs.forEach(([cx, cz, rx, ry, rz, mat]) => {
    const colina = crearMalla(new THREE.SphereGeometry(1, 18, 12), mat, {
      sombra: false,
      recibe: false,
      sinContorno: true,
    });
    colina.scale.set(rx, ry, rz);
    colina.position.set(cx, -0.8, cz);
    loteGrupo.add(colina);
  });

  // Cerca baja de madera detrás del lote y costado izquierdo para profundidad y escala real
  const matPoste = crearMaterialToon(0x9E7B56);
  const cercaGrupo = new THREE.Group();
  for (let x = -14; x <= 16; x += 2.5) {
    const poste = crearMalla(new THREE.BoxGeometry(0.11, 0.82, 0.11), matPoste, { sombra: false, sinContorno: true });
    poste.position.set(x, 0.40, -7.2);
    cercaGrupo.add(poste);
  }
  const rielSup = crearMalla(new THREE.BoxGeometry(30.4, 0.08, 0.06), matPoste, { sombra: false, sinContorno: true });
  rielSup.position.set(1.0, 0.66, -7.2);
  const rielInf = crearMalla(new THREE.BoxGeometry(30.4, 0.08, 0.06), matPoste, { sombra: false, sinContorno: true });
  rielInf.position.set(1.0, 0.34, -7.2);
  cercaGrupo.add(rielSup, rielInf);
  loteGrupo.add(cercaGrupo);

  // Árboles estilizados y arbustos distribuidos fuera de la trayectoria de cámara
  const matTronco = crearMaterialToon(PALETA_OBRA.tronco);
  const matsCopa = [
    crearMaterialToon(PALETA_OBRA.copaOscura),
    crearMaterialToon(PALETA_OBRA.copaMedia),
    crearMaterialToon(PALETA_OBRA.copaClara),
  ];
  const arbolesPos = [
    [-9.8, -5.2, 1.05], [-13.2, 0.8, 1.18], [-8.6, -11.5, 1.25],
    [-2.8, -14.2, 1.15], [3.6, -15.0, 1.30], [9.4, -12.4, 1.18],
    [11.8, -6.2, 1.08], [13.0, 1.2, 1.12], [-16.2, -9.8, 1.35],
    [15.8, -10.5, 1.28], [-6.2, -21.0, 1.45], [7.2, -20.5, 1.40],
  ];
  arbolesPos.forEach(([ax, az, esc], idx) => {
    const arb = new THREE.Group();
    const lejos = Math.hypot(ax, az) > 13.5;
    const tronco = crearMalla(new THREE.CylinderGeometry(0.14, 0.22, 1.55, 8), matTronco, {
      sombra: !lejos,
      sinContorno: lejos,
    });
    tronco.position.y = 0.78;
    const c1 = crearMalla(new THREE.DodecahedronGeometry(0.95, 1), matsCopa[idx % 3], {
      sombra: !lejos,
      sinContorno: lejos,
    });
    c1.position.set(0, 2.05, 0);
    const c2 = crearMalla(new THREE.DodecahedronGeometry(0.68, 1), matsCopa[(idx + 1) % 3], {
      sombra: false,
      sinContorno: lejos,
    });
    c2.position.set(0.55, 1.78, 0.22);
    const c3 = crearMalla(new THREE.DodecahedronGeometry(0.62, 1), matsCopa[(idx + 2) % 3], {
      sombra: false,
      sinContorno: lejos,
    });
    c3.position.set(-0.52, 1.85, -0.18);
    arb.add(tronco, c1, c2, c3);
    arb.position.set(ax, -0.02, az);
    arb.scale.setScalar(esc);
    loteGrupo.add(arb);
  });

  // Arbustos bajos bordeando el perímetro del lote (visibles incluso en planos cerrados)
  const arbustosPos = [
    [-7.4, -4.4, 0.65], [-7.8, -0.8, 0.58], [-7.6, 2.8, 0.62],
    [-4.8, -6.7, 0.55], [-0.5, -6.8, 0.60], [3.8, -6.7, 0.64],
    [8.8, -5.2, 0.62], [9.4, -1.2, 0.56], [9.2, 2.6, 0.60],
    [-10.4, 3.2, 0.72], [-11.0, -2.5, 0.68], [11.2, -3.2, 0.70],
  ];
  arbustosPos.forEach(([bx, bz, esc], idx) => {
    const m = crearMalla(new THREE.DodecahedronGeometry(0.65, 1), matsCopa[idx % 3], {
      sombra: false,
      sinContorno: true,
    });
    m.scale.set(esc * 1.35, esc * 0.85, esc * 1.15);
    m.position.set(bx, esc * 0.34, bz);
    loteGrupo.add(m);
  });

  // Nubes suaves estilizadas en el cielo alto
  const nubesGrupo = new THREE.Group();
  const matNube = crearMaterialToon(0xFFFFFF);
  const nubesItems = [];
  const nubesSpecs = [
    [-26, 17, -58, 1.25], [-6, 21, -64, 1.45], [18, 18, -60, 1.30],
    [38, 16, -54, 1.15], [-42, 14, -48, 1.10], [2, 14, -72, 1.50],
  ];
  nubesSpecs.forEach(([nx, ny, nz, esc], idx) => {
    const nube = new THREE.Group();
    const p1 = crearMalla(new THREE.SphereGeometry(2.8, 12, 10), matNube, { sombra: false, sinContorno: true });
    const p2 = crearMalla(new THREE.SphereGeometry(2.1, 12, 10), matNube, { sombra: false, sinContorno: true });
    p2.position.set(-2.4, -0.35, 0.2);
    const p3 = crearMalla(new THREE.SphereGeometry(2.2, 12, 10), matNube, { sombra: false, sinContorno: true });
    p3.position.set(2.3, -0.25, -0.2);
    nube.add(p1, p2, p3);
    nube.scale.set(esc * 1.25, esc * 0.62, esc * 0.75);
    nube.position.set(nx, ny, nz);
    nubesGrupo.add(nube);
    nubesItems.push({ nube, xBase: nx, vel: 0.28 + (idx % 3) * 0.08 });
  });
  loteGrupo.add(nubesGrupo);

  // Lote de obra compactado dentro de la pradera verde
  const lote = crearMalla(new THREE.BoxGeometry(14.5, 0.36, 12.5), crearMaterialToon(0xFFFFFF, texLote), {
    sombra: false,
    recibe: true,
    sinContorno: true,
  });
  lote.position.set(0.9, -0.18, 0);
  loteGrupo.add(lote);

  const matTarima = crearMaterialToon(PALETA_OBRA.maderaTarima);
  const tarimaAcopio = crearMalla(new THREE.BoxGeometry(2.7, 0.06, 3.8), matTarima, {
    sombra: true,
    recibe: true,
  });
  tarimaAcopio.position.set(3.95, 0.03, 0.65);
  loteGrupo.add(tarimaAcopio);

  const matEstaca = crearMaterialToon(0xD46A44);
  for (const [ex, ez] of [[-3.1, 2.75], [6.2, 2.75]]) {
    const estaca = crearMalla(new THREE.CylinderGeometry(0.05, 0.05, 0.26, 8), matEstaca);
    estaca.position.set(ex, 0.13, ez);
    loteGrupo.add(estaca);
  }
  raiz.add(loteGrupo);

  // =========================================================================
  // 2) CASA EN EL CENTRO DEL LOTE (4 muros con pivote en base + techo + pedazos)
  // =========================================================================
  const casaGrupo = new THREE.Group();
  raiz.add(casaGrupo);

  const esp = CASA.espesorMuro;
  const hM = CASA.altoMuro;
  const wC = CASA.ancho;
  const pC = CASA.prof;
  const largoH = wC - CASA.anchoCol * 1.65;
  const largoV = pC - CASA.anchoCol * 1.65;

  // Muro frontal (z = +pC/2) con vano de puerta centrado
  const muroFrente = new THREE.Group();
  muroFrente.position.set(0, 0, pC * 0.5 - esp * 0.5);
  const anchoJamba = (largoH - 0.88) * 0.5;
  const fIzq = crearMalla(new THREE.BoxGeometry(anchoJamba, hM, esp), matLadrillo);
  fIzq.position.set(-(0.44 + anchoJamba * 0.5), hM * 0.5, 0);
  const fDer = crearMalla(new THREE.BoxGeometry(anchoJamba, hM, esp), matLadrillo);
  fDer.position.set(0.44 + anchoJamba * 0.5, hM * 0.5, 0);
  const fDintel = crearMalla(new THREE.BoxGeometry(0.88, hM - 1.55, esp), matLadrillo);
  fDintel.position.set(0, 1.55 + (hM - 1.55) * 0.5, 0);
  muroFrente.add(fIzq, fDer, fDintel);

  // Muro trasero (z = -pC/2) con ventana centrada
  const muroAtras = new THREE.Group();
  muroAtras.position.set(0, 0, -pC * 0.5 + esp * 0.5);
  const aIzq = crearMalla(new THREE.BoxGeometry(anchoJamba, hM, esp), matLadrillo);
  aIzq.position.set(-(0.44 + anchoJamba * 0.5), hM * 0.5, 0);
  const aDer = crearMalla(new THREE.BoxGeometry(anchoJamba, hM, esp), matLadrillo);
  aDer.position.set(0.44 + anchoJamba * 0.5, hM * 0.5, 0);
  const aAntepecho = crearMalla(new THREE.BoxGeometry(0.88, 0.85, esp), matLadrillo);
  aAntepecho.position.set(0, 0.425, 0);
  const aDintel = crearMalla(new THREE.BoxGeometry(0.88, 0.55, esp), matLadrillo);
  aDintel.position.set(0, hM - 0.275, 0);
  muroAtras.add(aIzq, aDer, aAntepecho, aDintel);

  // Muro izquierdo (x = -wC/2) con ventana alta
  const muroIzq = new THREE.Group();
  muroIzq.position.set(-wC * 0.5 + esp * 0.5, 0, 0);
  const anchoJambaV = (largoV - 0.80) * 0.5;
  const iF = crearMalla(new THREE.BoxGeometry(esp, hM, anchoJambaV), matLadrillo);
  iF.position.set(0, hM * 0.5, 0.40 + anchoJambaV * 0.5);
  const iA = crearMalla(new THREE.BoxGeometry(esp, hM, anchoJambaV), matLadrillo);
  iA.position.set(0, hM * 0.5, -(0.40 + anchoJambaV * 0.5));
  const iAnt = crearMalla(new THREE.BoxGeometry(esp, 0.90, 0.80), matLadrillo);
  iAnt.position.set(0, 0.45, 0);
  const iDin = crearMalla(new THREE.BoxGeometry(esp, 0.55, 0.80), matLadrillo);
  iDin.position.set(0, hM - 0.275, 0);
  muroIzq.add(iF, iA, iAnt, iDin);

  // Muro derecho (x = +wC/2) con ventana amplia
  const muroDer = new THREE.Group();
  muroDer.position.set(wC * 0.5 - esp * 0.5, 0, 0);
  const dF = crearMalla(new THREE.BoxGeometry(esp, hM, anchoJambaV), matLadrillo);
  dF.position.set(0, hM * 0.5, 0.40 + anchoJambaV * 0.5);
  const dA = crearMalla(new THREE.BoxGeometry(esp, hM, anchoJambaV), matLadrillo);
  dA.position.set(0, hM * 0.5, -(0.40 + anchoJambaV * 0.5));
  const dAnt = crearMalla(new THREE.BoxGeometry(esp, 0.85, 0.80), matLadrillo);
  dAnt.position.set(0, 0.425, 0);
  const dDin = crearMalla(new THREE.BoxGeometry(esp, 0.55, 0.80), matLadrillo);
  dDin.position.set(0, hM - 0.275, 0);
  muroDer.add(dF, dA, dAnt, dDin);

  // Esquinas provisionales de ladrillo con pivote en base (Beats 01-02; tumban con los muros en sismo)
  const esquinasLadrillo = [];
  for (const [ex, ez] of CASA.esquinas) {
    const piv = new THREE.Group();
    piv.position.set(ex, 0, ez);
    const esq = crearMalla(new THREE.BoxGeometry(0.32, hM, 0.32), matLadrillo);
    esq.position.y = hM * 0.5;
    piv.add(esq);
    piv.userData = { ex, ez, malla: esq };
    casaGrupo.add(piv);
    esquinasLadrillo.push(piv);
  }

  casaGrupo.add(muroFrente, muroAtras, muroIzq, muroDer);

  const pisoCasa = crearMalla(new THREE.BoxGeometry(wC - 0.1, 0.06, pC - 0.1), matConcretoDucto, {
    sombra: false,
    recibe: true,
  });
  pisoCasa.position.set(0, 0.03, 0);
  casaGrupo.add(pisoCasa);

  // Losa entera + Losa fragmentada en 6 pedazos reales para el derrumbe del Beat 02
  const losaGrupo = new THREE.Group();
  const yLosaBase = hM + CASA.altoLosa * 0.5;
  losaGrupo.position.set(0, yLosaBase, 0);

  const anchoLosa = wC + CASA.salienteLosa * 2;
  const profLosa = pC + CASA.salienteLosa * 2;
  const losaMalla = crearMalla(
    new THREE.BoxGeometry(anchoLosa, CASA.altoLosa, profLosa),
    matLosa
  );
  losaGrupo.add(losaMalla);

  // Borde sutil solo en el filo superior (revela junta real de retracción sin teñir de negro el frente de la losa)
  const matRetraccion = crearMaterialToon(0x565D66);
  const bordeRetraccion = crearMalla(
    new THREE.BoxGeometry(anchoLosa - 0.008, 0.016, profLosa - 0.008),
    matRetraccion,
    { sombra: false, sinContorno: true }
  );
  bordeRetraccion.position.y = CASA.altoLosa * 0.5 - 0.010;
  bordeRetraccion.visible = false;
  losaGrupo.add(bordeRetraccion);

  // Constructor Lego ladrillo-por-ladrillo (Beats 01 y 03) + Personaje gracioso de la casa
  const constructorLadrillos = crearConstructorLadrillos(CASA);
  casaGrupo.add(constructorLadrillos.grupo);

  const personajeObra = crearPersonajeObra();
  personajeObra.grupo.visible = false;
  raiz.add(personajeObra.grupo);

  // Sistema pluvial coherente para LOSA DE CONCRETO (sin techo marrón salido de la nada):
  // sutil pendiente de drenaje de mortero + pretil bajo + canaletas perimetrales de acero galvanizado
  const cubiertaPendiente = new THREE.Group();
  const hwT = anchoLosa * 0.5;
  const hpT = profLosa * 0.5;
  const yBaseT = CASA.altoLosa * 0.5;

  // Ligero entortado de mortero con caída hacia el bajante izquierdo (-X)
  const matPendienteConcreto = crearMaterialToon(0xC2C8CE);
  const pendienteLosa = crearMalla(new THREE.BoxGeometry(anchoLosa - 0.14, 0.055, profLosa - 0.14), matPendienteConcreto);
  pendienteLosa.position.set(0, yBaseT + 0.025, 0);
  pendienteLosa.rotation.z = 0.022;
  // Pretil perimetral bajo (bordillo de azotea real) abierto hacia la gárgola/canaleta izquierda
  const pretilF = crearMalla(new THREE.BoxGeometry(anchoLosa, 0.095, 0.08), matConcreto);
  pretilF.position.set(0, yBaseT + 0.048, hpT - 0.04);
  const pretilA = crearMalla(new THREE.BoxGeometry(anchoLosa, 0.095, 0.08), matConcreto);
  pretilA.position.set(0, yBaseT + 0.048, -hpT + 0.04);
  const pretilD = crearMalla(new THREE.BoxGeometry(0.08, 0.095, profLosa), matConcreto);
  pretilD.position.set(hwT - 0.04, yBaseT + 0.048, 0);
  const embudoIzq = crearMalla(new THREE.BoxGeometry(0.16, 0.075, 0.24), matGalv);
  embudoIzq.position.set(-hwT - 0.06, yBaseT + 0.015, CASA.bajanteZ);

  // Gotas y escurrimientos de lluvia deslizándose por la losa hacia la canaleta y el bajante izquierdo
  const flujoTecho = new THREE.Group();
  const matAguaTecho = crearMaterialToon(PALETA_OBRA.agua, null, { transparent: true, opacity: 0.82 });
  const gotasTecho = [];
  const geoVenaTecho = new THREE.SphereGeometry(0.038, 8, 8);
  for (let i = 0; i < 24; i++) {
    const zBase = (hash01(i * 19 + 5) - 0.5) * (profLosa - 0.45);
    const fase = hash01(i * 37 + 11);
    const m = crearMalla(geoVenaTecho, matAguaTecho, { sombra: false, sinContorno: true });
    m.scale.set(2.4, 0.35, 0.85);
    flujoTecho.add(m);
    gotasTecho.push({ m, zBase, fase });
  }
  cubiertaPendiente.add(pendienteLosa, pretilF, pretilA, pretilD, embudoIzq, flujoTecho);
  cubiertaPendiente.visible = false;
  losaGrupo.add(cubiertaPendiente);

  // Grietas fotorrealistas fractales de retracción plástica sobre la losa (2 capas progresivas 1024x1024)
  const grietasLosa = new THREE.Group();
  const matGrietaReal1 = new THREE.MeshBasicMaterial({
    map: texGrietas1,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const matGrietaReal2 = new THREE.MeshBasicMaterial({
    map: texGrietas2,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const planoGrietas1 = crearMalla(
    new THREE.PlaneGeometry(anchoLosa * 0.94, profLosa * 0.94),
    matGrietaReal1,
    { sombra: false, recibe: false, sinContorno: true }
  );
  planoGrietas1.rotation.x = -Math.PI * 0.5;
  planoGrietas1.position.y = CASA.altoLosa * 0.5 + 0.005;
  const planoGrietas2 = crearMalla(
    new THREE.PlaneGeometry(anchoLosa * 0.90, profLosa * 0.90),
    matGrietaReal2,
    { sombra: false, recibe: false, sinContorno: true }
  );
  planoGrietas2.rotation.x = -Math.PI * 0.5;
  planoGrietas2.rotation.z = 0.25;
  planoGrietas2.position.y = CASA.altoLosa * 0.5 + 0.007;
  grietasLosa.add(planoGrietas1, planoGrietas2);
  grietasLosa.visible = false;
  losaGrupo.add(grietasLosa);

  // Película radial realista de agua de curado expandiéndose desde el riego (Beat 13)
  const texHumedad = (() => {
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 256;
    const c = cv.getContext('2d');
    const grad = c.createRadialGradient(128, 128, 14, 128, 128, 124);
    grad.addColorStop(0, 'rgba(72, 144, 198, 0.72)');
    grad.addColorStop(0.68, 'rgba(78, 148, 202, 0.56)');
    grad.addColorStop(1, 'rgba(90, 152, 200, 0.0)');
    c.fillStyle = grad;
    c.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const matHumedadLosa = new THREE.MeshBasicMaterial({
    map: texHumedad,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const humedadLosa = crearMalla(
    new THREE.PlaneGeometry(anchoLosa * 1.06, profLosa * 1.06),
    matHumedadLosa,
    { sombra: false, recibe: false, sinContorno: true }
  );
  humedadLosa.rotation.x = -Math.PI * 0.5;
  humedadLosa.position.y = CASA.altoLosa * 0.5 + 0.010;
  humedadLosa.visible = false;
  losaGrupo.add(humedadLosa);

  // Sistema de fractura irregular real de la losa (grietas previas + 5 polígonos rotos + 16 esquirlas)
  const fracturaTecho = crearSistemaFracturaTecho({
    anchoLosa,
    profLosa,
    altoLosa: CASA.altoLosa,
    yLosaBase,
    matLosa,
    matCorte: matConcretoCorte,
  });
  losaGrupo.add(fracturaTecho.grietasQuiebre);
  casaGrupo.add(losaGrupo);
  const pedazosGrupo = fracturaTecho.pedazosGrupo;
  raiz.add(pedazosGrupo);

  // =========================================================================
  // 3) ESQUELETO DE ACERO Y CONCRETO (4 columnas + 4 vigas de amarre)
  // =========================================================================
  const armaduras = [];
  const concretosSecundarios = [];
  for (let i = 0; i < 4; i++) {
    const esProt = i === 0;
    const arm = crearArmaduraColumna({ alto: hM, protagonista: esProt });
    arm.grupo.position.set(ACOPIO.armaduras[0] + (i % 2) * 0.42, ACOPIO.armaduras[1], ACOPIO.armaduras[2] + Math.floor(i / 2) * 0.44);
    arm.grupo.rotation.z = Math.PI * 0.5;
    arm.grupo.scale.setScalar(0.55);
    raiz.add(arm.grupo);
    armaduras.push(arm);

    if (!esProt) {
      const colConcreto = crearMalla(
        new THREE.BoxGeometry(CASA.anchoCol, hM, CASA.anchoCol),
        matConcreto
      );
      colConcreto.position.set(CASA.esquinas[i][0], hM * 0.5, CASA.esquinas[i][1]);
      colConcreto.scale.y = 0.001;
      colConcreto.visible = false;
      casaGrupo.add(colConcreto);
      concretosSecundarios.push(colConcreto);
    }
  }

  const vigasAcero = [];
  const vigasConcreto = [];
  const largoVigaX = wC - CASA.anchoCol * 1.48;
  const largoVigaZ = pC - CASA.anchoCol * 1.48;
  const specsVigas = [
    { pos: [0, hM - 0.13, pC * 0.5 - 0.15], largo: largoVigaX, ejeX: true },
    { pos: [0, hM - 0.13, -pC * 0.5 + 0.15], largo: largoVigaX, ejeX: true },
    { pos: [-wC * 0.5 + 0.15, hM - 0.13, 0], largo: largoVigaZ, ejeX: false },
    { pos: [wC * 0.5 - 0.15, hM - 0.13, 0], largo: largoVigaZ, ejeX: false },
  ];
  specsVigas.forEach((sv, idx) => {
    const gV = sv.ejeX
      ? new THREE.BoxGeometry(sv.largo, 0.24, 0.28)
      : new THREE.BoxGeometry(0.28, 0.24, sv.largo);
    const vAcero = crearMalla(
      sv.ejeX ? new THREE.BoxGeometry(sv.largo * 0.92, 0.14, 0.16) : new THREE.BoxGeometry(0.16, 0.14, sv.largo * 0.92),
      matAcero
    );
    vAcero.position.set(ACOPIO.vigas[0] + idx * 0.22, ACOPIO.vigas[1] + 0.08, ACOPIO.vigas[2]);
    vAcero.scale.setScalar(0.45);
    raiz.add(vAcero);
    vigasAcero.push({ malla: vAcero, destino: sv.pos });

    const vConcreto = crearMalla(gV, matConcreto);
    vConcreto.position.set(...sv.pos);
    vConcreto.visible = false;
    casaGrupo.add(vConcreto);
    vigasConcreto.push(vConcreto);
  });

  // =========================================================================
  // 4) COLUMNA PROTAGONISTA PARTIDA EN DIAGONAL REAL + POROS + MICROGRIETAS + TAPA
  // =========================================================================
  const colProtGrupo = new THREE.Group();
  colProtGrupo.position.set(CASA.colProtX, 0, CASA.colProtZ);
  casaGrupo.add(colProtGrupo);

  const bloqueColInf = crearBloqueColumnaPartido({ esSuperior: false, alto: hM, matFrente: matConcreto, matCorte: matConcretoCorte });
  const bloqueColSup = crearBloqueColumnaPartido({ esSuperior: true, alto: hM, matFrente: matConcreto, matCorte: matConcretoCorte });
  colProtGrupo.add(bloqueColInf, bloqueColSup);

  // Relleno de concreto fresco + capa realista de concreto esponjoso con túneles capilares (Beats 07-10)
  const matRelleno = crearMaterialToon(PALETA_OBRA.concretoFresco);
  const rellenoColumna = crearMalla(new THREE.BoxGeometry(0.28, hM * 0.94, 0.12), matRelleno, { sombra: false });
  rellenoColumna.position.set(0, hM * 0.47, -0.02);
  rellenoColumna.scale.y = 0.001;
  rellenoColumna.visible = false;
  colProtGrupo.add(rellenoColumna);

  // Menisco húmedo superior de concreto fresco que sube por la columna durante el vaciado (Beat 07)
  const meniscoConcreto = crearMalla(new THREE.BoxGeometry(0.29, 0.045, 0.14), matConcretoFresco, { sombra: false });
  meniscoConcreto.position.set(0, 0.1, -0.01);
  meniscoConcreto.visible = false;
  colProtGrupo.add(meniscoConcreto);

  // Superficie esponjosa de alta resolución con cientos de poros y canales capilares (reemplaza bolitas negras)
  const matPoroso = crearMaterialToon(0xFFFFFF, texPoroso, { transparent: true, opacity: 0 });
  const capaPorosa = crearMalla(new THREE.PlaneGeometry(0.27, hM * 0.92), matPoroso, {
    sombra: false,
    recibe: false,
    sinContorno: true,
  });
  capaPorosa.position.set(0, hM * 0.47, 0.044);
  capaPorosa.visible = false;
  colProtGrupo.add(capaPorosa);

  // Tapa sólida frontal independiente (capaz de volverse transparente en Beat 09!)
  const matTapa = crearMaterialToon(0xFFFFFF, texConcreto, { transparent: true, opacity: 1.0 });
  const tapaColumna = crearMalla(new THREE.BoxGeometry(0.44, hM, 0.16), matTapa, {
    sinContorno: false,
    nombre: 'tapa_columna',
  });
  tapaColumna.position.set(CASA.colProtX, hM * 0.5, CASA.colProtZ + 0.15);
  tapaColumna.visible = false;
  raiz.add(tapaColumna);

  // =========================================================================
  // 5) SISTEMA PLUVIAL REAL DE ACERO (canaletas envolventes + bajante atrás con abrazaderas + descarga)
  // =========================================================================
  // Canaletas perimetrales de acero galvanizado abrazando el borde exacto de la LOSA (sin solapar columnas)
  const canaletasGrupo = new THREE.Group();
  const yCan = yBaseT - 0.05;
  const gCanalH = new THREE.BoxGeometry(hwT * 2 + 0.24, 0.095, 0.12);
  const gCanalV = new THREE.BoxGeometry(0.12, 0.095, hpT * 2 + 0.24);
  const cF = crearMalla(gCanalH, matGalv); cF.position.set(0, yCan, hpT + 0.06);
  const cA = crearMalla(gCanalH, matGalv); cA.position.set(0, yCan, -hpT - 0.06);
  const cI = crearMalla(gCanalV, matGalv); cI.position.set(-hwT - 0.06, yCan, 0);
  const cD = crearMalla(gCanalV, matGalv); cD.position.set(hwT + 0.06, yCan, 0);
  // Flujos de agua azul dentro de las 4 canaletas al llover
  const matAguaFlujo = crearMaterialToon(PALETA_OBRA.agua, null, { transparent: true, opacity: 0.92 });
  const flujoCanF = crearMalla(new THREE.BoxGeometry(hwT * 2 + 0.16, 0.05, 0.085), matAguaFlujo, { sombra: false, sinContorno: true });
  flujoCanF.position.set(0, yCan + 0.04, hpT + 0.06);
  const flujoCanI = crearMalla(new THREE.BoxGeometry(0.085, 0.05, hpT * 2 + 0.16), matAguaFlujo, { sombra: false, sinContorno: true });
  flujoCanI.position.set(-hwT - 0.06, yCan + 0.04, 0);
  const flujoCanA = crearMalla(new THREE.BoxGeometry(hwT * 2 + 0.16, 0.05, 0.085), matAguaFlujo, { sombra: false, sinContorno: true });
  flujoCanA.position.set(0, yCan + 0.04, -hpT - 0.06);
  const flujoCanD = crearMalla(new THREE.BoxGeometry(0.085, 0.05, hpT * 2 + 0.16), matAguaFlujo, { sombra: false, sinContorno: true });
  flujoCanD.position.set(hwT + 0.06, yCan + 0.04, 0);
  canaletasGrupo.add(cF, cA, cI, cD, flujoCanF, flujoCanI, flujoCanA, flujoCanD);
  canaletasGrupo.visible = false;
  cubiertaPendiente.add(canaletasGrupo);

  // Bajante pluvial real de acero galvanizado separado 0.22 m del muro izquierdo (cero solape con columna/viga!)
  const ductoAcero = new THREE.Group();
  const rielAcero = crearMalla(new THREE.BoxGeometry(0.04, hM - 0.10, 0.14), matAcero);
  rielAcero.position.set(0.20, (hM - 0.10) * 0.5 + 0.08, 0);
  const tuboDuctoAcero = crearMalla(new THREE.CylinderGeometry(0.072, 0.072, hM - 0.04, 16), matGalv);
  tuboDuctoAcero.position.set(0, (hM - 0.04) * 0.5 + 0.14, 0);
  ductoAcero.add(rielAcero, tuboDuctoAcero);
  for (let i = 0; i < 4; i++) {
    const yAb = 0.38 + i * 0.54;
    const abrazadera = crearMalla(new THREE.TorusGeometry(0.084, 0.015, 8, 16), matAcero);
    abrazadera.rotation.x = Math.PI * 0.5;
    abrazadera.position.set(0, yAb, 0);
    // Brazo separador rígido que une el bajante exterior al muro sin tocar la columna trasera
    const brazo = crearMalla(new THREE.BoxGeometry(0.14, 0.045, 0.06), matAcero);
    brazo.position.set(0.13, yAb, 0);
    ductoAcero.add(abrazadera, brazo);
  }
  // Tolva colectora superior exactamente debajo de la canaleta izquierda (nunca sobresale hacia arriba)
  const codoSup = crearMalla(new THREE.CylinderGeometry(0.11, 0.075, 0.16, 12), matGalv);
  codoSup.position.set(0.0, hM + 0.14, 0);
  const codoInf = crearMalla(new THREE.CylinderGeometry(0.072, 0.072, 0.26, 12), matGalv);
  codoInf.position.set(-0.08, 0.11, 0);
  codoInf.rotation.z = 0.85;
  ductoAcero.add(codoSup, codoInf);
  ductoAcero.position.set(...ACOPIO.ductoAcero);
  ductoAcero.scale.setScalar(0.55);
  raiz.add(ductoAcero);

  // =========================================================================
  // 6) TUBO PVC CON SALIDA Y FLUJO DE AGUA, BALDE/PROBETA CON LABIO REAL, TOLVA COMPLETA
  // =========================================================================
  // Tubo PVC delgado (r=0.066) con codo de salida inferior al exterior y agua circulando dentro (Beat 04)
  const tuboPVC = new THREE.Group();
  const cuerpoPVC = crearMalla(new THREE.CylinderGeometry(0.066, 0.066, hM * 0.96, 16), matPVC);
  cuerpoPVC.position.y = hM * 0.48;
  const matHuecoPVC = crearMaterialToon(0x28323D);
  const bocaSupPVC = crearMalla(new THREE.CylinderGeometry(0.050, 0.050, 0.06, 14), matHuecoPVC, { sombra: false });
  bocaSupPVC.position.y = hM * 0.96 - 0.02;
  const nucleoHuecoPVC = crearMalla(new THREE.CylinderGeometry(0.046, 0.046, hM * 0.94, 12), matHuecoPVC, { sombra: false });
  nucleoHuecoPVC.position.y = hM * 0.48;
  const anilloCampana = crearMalla(new THREE.CylinderGeometry(0.080, 0.080, 0.11, 16), matPVC);
  anilloCampana.position.y = hM * 0.91;
  // Codo de salida 90° en la base hacia afuera (-X) para mostrar la descarga real del drenaje
  const codoSalidaPVC = crearMalla(new THREE.CylinderGeometry(0.058, 0.058, 0.34, 12), matPVC);
  codoSalidaPVC.rotation.z = Math.PI * 0.5;
  codoSalidaPVC.position.set(-0.19, 0.09, 0);
  codoSalidaPVC.visible = false;

  // Agua entrando arriba, cayendo dentro del tubo transparente y saliendo por el codo inferior (Beat 04)
  const aguaEnPVC = new THREE.Group();
  const chorroEntradaPVC = crearMalla(new THREE.CylinderGeometry(0.036, 0.042, 0.45, 10), matAgua, { sombra: false, sinContorno: true });
  chorroEntradaPVC.position.set(0, hM + 0.16, 0);
  const columnaAguaPVC = crearMalla(new THREE.CylinderGeometry(0.050, 0.050, hM * 0.92, 12), matAguaFlujo, { sombra: false, sinContorno: true });
  columnaAguaPVC.position.set(0, hM * 0.47, 0);
  const gotasIntPVC = [];
  const geoGotaPVC = new THREE.CylinderGeometry(0.052, 0.052, 0.055, 12);
  const matEspumaPVC = crearMaterialToon(0xB8EAFF);
  for (let g = 0; g < 12; g++) {
    const gt = crearMalla(geoGotaPVC, matEspumaPVC, { sombra: false, sinContorno: true });
    aguaEnPVC.add(gt);
    gotasIntPVC.push({ gt, fase: g / 12 });
  }
  const chorroSalidaPVC = crearMalla(new THREE.CylinderGeometry(0.032, 0.048, 0.32, 10), matAgua, { sombra: false, sinContorno: true });
  chorroSalidaPVC.rotation.z = 1.05;
  chorroSalidaPVC.position.set(-0.44, 0.05, 0);
  const charcoPVC = crearMalla(new THREE.CylinderGeometry(0.28, 0.30, 0.015, 14), matAguaFlujo, { sombra: false, sinContorno: true });
  charcoPVC.position.set(-0.62, 0.012, 0);
  aguaEnPVC.add(chorroEntradaPVC, columnaAguaPVC, chorroSalidaPVC, charcoPVC);
  aguaEnPVC.visible = false;

  tuboPVC.add(nucleoHuecoPVC, cuerpoPVC, bocaSupPVC, anilloCampana, codoSalidaPVC, aguaEnPVC);
  tuboPVC.position.set(...ACOPIO.tuboPVC);
  tuboPVC.rotation.z = Math.PI * 0.5;
  tuboPVC.scale.setScalar(0.68);
  raiz.add(tuboPVC);

  // Balde Extra (hueco real con marcador exacto en el labio vertedor)
  const puntosBalde = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.15, 0.0),
    new THREE.Vector2(0.20, 0.34),
    new THREE.Vector2(0.185, 0.34),
    new THREE.Vector2(0.135, 0.02),
    new THREE.Vector2(0.0, 0.02),
  ];
  const baldeExtra = new THREE.Group();
  const cuerpoBalde = crearMalla(new THREE.LatheGeometry(puntosBalde, 18), matMetalClaro);
  const bandaBalde = crearMalla(new THREE.CylinderGeometry(0.206, 0.198, 0.055, 18, 1, true), matAlerta);
  bandaBalde.position.y = 0.27;
  const aguaEnBalde = crearMalla(new THREE.CylinderGeometry(0.17, 0.14, 0.18, 14), matAgua, { sombra: false });
  aguaEnBalde.position.y = 0.15;
  const labioBalde = new THREE.Object3D();
  labioBalde.position.set(-0.19, 0.34, 0);
  baldeExtra.add(cuerpoBalde, bandaBalde, aguaEnBalde, labioBalde);
  baldeExtra.position.set(...ACOPIO.baldeExtra);
  raiz.add(baldeExtra);

  // Probeta graduada transparente con marcador exacto en el labio vertedor (Beat 10)
  const probetaExacta = new THREE.Group();
  const matCristal = crearMaterialToon(0xE8F6FF, null, { transparent: true, opacity: 0.45 });
  const tuboProbeta = crearMalla(new THREE.CylinderGeometry(0.13, 0.13, 0.44, 16), matCristal);
  tuboProbeta.position.y = 0.22;
  const aguaProbeta = crearMalla(new THREE.CylinderGeometry(0.115, 0.115, 0.22, 14), matAgua, { sombra: false });
  aguaProbeta.position.y = 0.13;
  const labioProbeta = new THREE.Object3D();
  labioProbeta.position.set(-0.128, 0.44, 0);
  probetaExacta.add(aguaProbeta, tuboProbeta, labioProbeta);
  for (let m = 0; m < 4; m++) {
    const marca = crearMalla(new THREE.BoxGeometry(0.10, 0.015, 0.02), m === 2 ? matVerde : matTinta, { sombra: false });
    marca.position.set(0, 0.10 + m * 0.085, 0.132);
    probetaExacta.add(marca);
  }
  probetaExacta.position.set(...ACOPIO.probetaExacta);
  raiz.add(probetaExacta);

  // Chorro balístico real de 28 gotas enlazadas naciendo EXACTAMENTE en el labio al voltearse (Beats 07 y 10)
  const chorroAgua = new THREE.Group();
  const gotasChorroAgua = [];
  const geoGotaChorro = new THREE.SphereGeometry(0.044, 10, 10);
  for (let i = 0; i < 28; i++) {
    const g = crearMalla(geoGotaChorro, matAgua, { sombra: false, sinContorno: true });
    chorroAgua.add(g);
    gotasChorroAgua.push({ g, fase: i / 28 });
  }
  chorroAgua.visible = false;
  raiz.add(chorroAgua);
  const posLabio = new THREE.Vector3();

  // Canaleta metálica en U completa de vaciado de concreto fresco con mezcla corriendo y glóbulos cayendo (Beat 07)
  const tolvaConcreto = new THREE.Group();
  const chuteBase = crearMalla(new THREE.BoxGeometry(0.74, 0.045, 0.28), matAcero);
  const chuteParedF = crearMalla(new THREE.BoxGeometry(0.74, 0.15, 0.03), matAcero);
  chuteParedF.position.set(0, 0.08, 0.135);
  const chuteParedA = crearMalla(new THREE.BoxGeometry(0.74, 0.15, 0.03), matAcero);
  chuteParedA.position.set(0, 0.08, -0.135);
  const mezclaEnChute = crearMalla(new THREE.BoxGeometry(0.70, 0.075, 0.22), matConcretoFresco, { sombra: false });
  mezclaEnChute.position.set(0, 0.06, 0);
  const canalInclinado = new THREE.Group();
  canalInclinado.add(chuteBase, chuteParedF, chuteParedA, mezclaEnChute);
  canalInclinado.rotation.z = 0.44;
  canalInclinado.position.set(0.18, 0.16, 0);

  // 14 glóbulos pesados de concreto fresco cayendo con gravedad desde la boca de la canaleta adentro de la columna
  const bolasConcreto = [];
  const geoBolaConc = new THREE.DodecahedronGeometry(0.056, 1);
  for (let i = 0; i < 14; i++) {
    const b = crearMalla(geoBolaConc, matConcretoFresco, { sombra: false });
    tolvaConcreto.add(b);
    bolasConcreto.push({
      b,
      fase: i / 14,
      ox: (hash01(i * 19 + 3) - 0.5) * 0.06,
      oz: (hash01(i * 31 + 7) - 0.5) * 0.06,
    });
  }
  tolvaConcreto.add(canalInclinado);
  tolvaConcreto.position.set(CASA.colProtX + 0.18, hM + 0.34, CASA.colProtZ);
  tolvaConcreto.visible = false;
  raiz.add(tolvaConcreto);

  // Vibrador de concreto con ondas de compactación y burbujas de aire saliendo
  const vibrador = new THREE.Group();
  const cabezalVib = crearMalla(new THREE.BoxGeometry(0.22, 0.16, 0.16), matSol);
  cabezalVib.position.y = 0.08;
  const agujaVib = crearMalla(new THREE.CylinderGeometry(0.032, 0.024, 0.95, 10), matAcero);
  agujaVib.position.set(0, -0.45, 0);
  vibrador.add(cabezalVib, agujaVib);
  vibrador.position.set(...ACOPIO.vibrador);
  raiz.add(vibrador);

  const ondasVibrador = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const aro = crearMalla(new THREE.TorusGeometry(0.08 + i * 0.05, 0.010, 6, 16), matAgua, { sombra: false, sinContorno: true });
    aro.rotation.x = Math.PI * 0.5;
    ondasVibrador.add(aro);
  }
  ondasVibrador.position.set(CASA.colProtX, hM - 0.10, CASA.colProtZ + 0.04);
  ondasVibrador.visible = false;
  raiz.add(ondasVibrador);

  // Regadera verde de obra con asa trasera y boquilla orientada para regar directo a la losa (Beat 13)
  const regadera = new THREE.Group();
  const cuerpoReg = crearMalla(new THREE.CylinderGeometry(0.17, 0.19, 0.32, 14), matVerde);
  cuerpoReg.position.y = 0.16;
  const asaReg = crearMalla(new THREE.TorusGeometry(0.11, 0.022, 8, 14, Math.PI), matVerde);
  asaReg.position.set(0.17, 0.18, 0);
  asaReg.rotation.z = -Math.PI * 0.5;
  const picoReg = crearMalla(new THREE.CylinderGeometry(0.026, 0.044, 0.42, 10), matVerde);
  picoReg.position.set(-0.23, 0.25, 0);
  picoReg.rotation.z = 0.72;
  const rosetaReg = crearMalla(new THREE.CylinderGeometry(0.078, 0.040, 0.055, 12), matMetalClaro);
  rosetaReg.position.set(-0.37, 0.40, 0);
  rosetaReg.rotation.z = 0.72;
  regadera.add(cuerpoReg, asaReg, picoReg, rosetaReg);
  regadera.position.set(...ACOPIO.regadera);
  raiz.add(regadera);
  const posBoquilla = new THREE.Vector3();

  // Sol real en el horizonte lejano (disco solar cálido + halos atmosféricos sobre las colinas verdes)
  const solMaqueta = new THREE.Group();
  const matSolCore = new THREE.MeshBasicMaterial({ color: 0xFFEA7A, fog: false });
  const matSolHalo1 = new THREE.MeshBasicMaterial({ color: 0xFFC947, transparent: true, opacity: 0.44, depthWrite: false, fog: false });
  const matSolHalo2 = new THREE.MeshBasicMaterial({ color: 0xFF9F2E, transparent: true, opacity: 0.22, depthWrite: false, fog: false });
  const esferaSol = crearMalla(new THREE.SphereGeometry(4.4, 24, 24), matSolCore, { sombra: false, recibe: false, sinContorno: true });
  const haloSol1 = crearMalla(new THREE.SphereGeometry(6.6, 20, 20), matSolHalo1, { sombra: false, recibe: false, sinContorno: true });
  const haloSol2 = crearMalla(new THREE.SphereGeometry(9.8, 20, 20), matSolHalo2, { sombra: false, recibe: false, sinContorno: true });
  solMaqueta.add(esferaSol, haloSol1, haloSol2);
  solMaqueta.position.set(21.5, -12, -72);
  solMaqueta.visible = false;
  raiz.add(solMaqueta);

  // =========================================================================
  // 7) PARTÍCULAS Y EFECTOS DE LLUVIA / DESCARGA PLUVIAL / VAPOR / POLVO
  // =========================================================================
  function crearNubeParticulas(cantidad, radio, colorHex) {
    const g = new THREE.Group();
    const mat = crearMaterialToon(colorHex);
    const geo = new THREE.SphereGeometry(radio, 8, 8);
    const items = [];
    for (let i = 0; i < cantidad; i++) {
      const m = crearMalla(geo, mat, { sombra: false, sinContorno: true });
      g.add(m);
      items.push({
        m,
        fase: hash01(i * 37 + 11),
        ox: (hash01(i * 17 + 5) - 0.5) * 2,
        oz: (hash01(i * 29 + 9) - 0.5) * 2,
      });
    }
    g.visible = false;
    raiz.add(g);
    return { g, items };
  }

  const polvoLosa = crearNubeParticulas(22, 0.13, 0xEFE8D8);
  const polvoDerrumbe = crearNubeParticulas(30, 0.24, 0xEAE1CE);
  const particulasVaporPoros = crearNubeParticulas(22, 0.022, PALETA_OBRA.agua);
  const burbujasVibrado = crearNubeParticulas(14, 0.024, 0xFFFFFF);
  const particulasVaporLosa = crearNubeParticulas(24, 0.072, 0xFFFFFF);
  const gotasRiego = crearNubeParticulas(32, 0.028, PALETA_OBRA.agua);

  // Lluvia + chorro de descarga pluvial al piso (Beat 06 y Beat 14)
  const lluviaPluvial = new THREE.Group();
  const geoGotaLluvia = new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6);
  const itemsLluvia = [];
  for (let i = 0; i < 34; i++) {
    const g = crearMalla(geoGotaLluvia, matAgua, { sombra: false, sinContorno: true });
    g.rotation.z = 0.14;
    lluviaPluvial.add(g);
    itemsLluvia.push({
      g,
      x: (hash01(i * 19 + 3) - 0.5) * 4.4,
      z: (hash01(i * 23 + 7) - 0.5) * 3.8,
      fase: hash01(i * 41 + 11),
    });
  }
  lluviaPluvial.visible = false;
  raiz.add(lluviaPluvial);

  const chorroPluvialPiso = crearMalla(new THREE.CylinderGeometry(0.040, 0.065, 0.40, 10), matAgua, {
    sombra: false,
    sinContorno: true,
  });
  chorroPluvialPiso.position.set(CASA.bajanteX - 0.22, 0.06, CASA.bajanteZ);
  chorroPluvialPiso.rotation.z = 0.95;
  chorroPluvialPiso.visible = false;
  raiz.add(chorroPluvialPiso);

  const charcoPluvial = crearMalla(new THREE.CylinderGeometry(0.36, 0.38, 0.018, 16), matAguaFlujo, {
    sombra: false,
    sinContorno: true,
  });
  charcoPluvial.position.set(CASA.bajanteX - 0.42, 0.012, CASA.bajanteZ);
  charcoPluvial.visible = false;
  raiz.add(charcoPluvial);

  // =========================================================================
  // 8) APLICACIÓN DE ESTADO PURO DETERMINISTA POR BEAT + PROGRESO
  // =========================================================================
  function aplicarEstado({
    tGlobal = 0,
    // Construcción rápida Lego inicial (Beat 01 y Beat 03)
    progresoPilares = 1,
    progresoParedes = 1,
    // Casa general / demolición / reconstrucción
    yLosa = yLosaBase,
    losaRotZ = 0,
    losaRetiradaProgreso = 0,
    grietasQuiebreEscala = 0, // 0..1 grietas de falla sobre la losa ANTES de quebrarse (Beat 02)
    losaDestrozadaProgreso = 0, // respaldo legacy; usar losaDestrozadaSeg para gravedad real
    losaDestrozadaSeg = -1, // segundos reales desde el quiebre del techo (caída con g=26 m/s²)
    mostrarTechoPendiente = false,
    techoDescensoY = 0, // caída vertical gravitacional del sistema pluvial de azotea sobre la losa (Beat 14)
    mostrarCanaletas = false,
    lluviaActiva = 0,
    escalaLosa = 1,
    inclinacionMuros = 0, // 0..1.46 rad (1.46 caen por completo al piso)
    mostrarEsquinasLadrillo = true,
    armadurasInstaladas = 0,
    vigasInstaladas = 0,
    concretoSecundario = 0,
    escalaColProt = 1,
    colapsoEstructura = 0,
    colapsoSeg = -1, // segundos reales de colapso gravitacional (Beat 05)
    // Columna protagonista
    mostrarColumnaProt = false,
    aperturaTapa = 0,
    opacidadTapa = 1.0,
    posPVC = 'acopio',
    progresoPVC = 0,
    transparenciaPVC = 0, // 0 = sólido naranja, 1 = transparente viendo flujo interno
    flujoAguaPVC = 0, // 0..1 agua entrando arriba, bajando por el tubo transparente y saliendo por el codo inferior
    aperturaEstribos = 0,
    fracturaSismica = 0, // 0..1 parte la columna en su plano diagonal real
    posDucto = 'acopio', // 'acopio' | 'viajando' | 'instalado'
    progresoDucto = 0,
    tolvaConcretoActiva = 0,
    nivelRelleno = 0,
    colorRellenoAgua = 0,
    porosEscala = 0,
    microGrietasEscala = 0,
    oxidacionVarilla = 0,
    escombrosOxidoProgreso = 0,
    escombrosOxidoSeg = -1, // segundos reales de proyección balística con gravedad (Beat 09)
    // Baldes, probeta y vibrador (estricta causalidad: primero inclina, luego vierte desde el labio!)
    baldeExtraProgreso = 0,
    baldeExtraInclinacion = 0,
    chorroExtraSeg = -1,
    chorroExtraActivo = 0, // respaldo legacy
    probetaExactaProgreso = 0,
    probetaExactaInclinacion = 0,
    chorroExactoSeg = -1,
    chorroExactoActivo = 0, // respaldo legacy
    vibradorActivo = 0,
    // Azotea y curado
    solActivo = 0,
    losaFrescaProgreso = 0, // 0 = gris seco/normal, 1 = concreto recién colado húmedo oscuro
    losaResecaProgreso = 0, // 0 = concreto normal, 1 = reseco pálido
    grietasLosaEscala = 0,
    humedadLosaOp = 0,
    regaderaProgreso = 0,
    // Partículas
    polvoLosaProgreso = 0,
    polvoDerrumbeProgreso = 0,
    vaporPorosActivo = 0,
    vaporLosaActivo = 0,
    riegoActivo = 0,
    // Personaje gracioso de la obra
    personaje = null,
  } = {}) {
    // 0. Nubes vivas y clima del horizonte
    nubesItems.forEach((it) => {
      it.nube.position.x = it.xBase + ((tGlobal * it.vel) % 24) - 12;
    });
    const cNubeSol = new THREE.Color(0xFFFFFF);
    const cNubeLluvia = new THREE.Color(0xC6D4E0);
    matNube.color.lerpColors(cNubeSol, cNubeLluvia, Math.min(1, lluviaActiva));

    // 1. Construcción Lego ladrillo-por-ladrillo (Beats 01/03) o muros completos listos para caer (Beat 02+)
    const pPared = Math.max(0, Math.min(1, progresoParedes));
    const pPilar = Math.max(0, Math.min(1, progresoPilares));
    const usarLegoPilares = mostrarEsquinasLadrillo && pPilar > 0.01 && pPilar < 0.995 && inclinacionMuros < 0.01;
    const usarLegoParedes = pPared > 0.01 && pPared < 0.995 && inclinacionMuros < 0.01;
    constructorLadrillos.actualizar({
      progresoPilares: pPilar,
      progresoParedes: pPared,
      mostrarPilares: usarLegoPilares,
      mostrarParedes: usarLegoParedes,
    });

    const mostrarSolidasParedes = pPared >= 0.995 || (inclinacionMuros >= 0.01 && pPared > 0.02);
    [muroFrente, muroAtras, muroIzq, muroDer].forEach((m) => {
      m.visible = mostrarSolidasParedes;
      m.scale.set(1, 1, 1);
    });
    muroFrente.rotation.set(inclinacionMuros, 0, 0);
    muroAtras.rotation.set(-inclinacionMuros, 0, 0);
    muroIzq.rotation.set(0, 0, inclinacionMuros);
    muroDer.rotation.set(0, 0, -inclinacionMuros);

    const mostrarSolidasPilares = mostrarEsquinasLadrillo && (pPilar >= 0.995 || (inclinacionMuros >= 0.01 && pPilar > 0.02));
    for (const piv of esquinasLadrillo) {
      piv.visible = mostrarSolidasPilares;
      if (piv.visible) {
        const { ex, ez, malla } = piv.userData;
        malla.scale.set(1, 1, 1);
        malla.position.y = hM * 0.5;
        const inc = Math.min(1.45, inclinacionMuros);
        piv.rotation.set(Math.sign(ez) * inc * 0.85, 0, -Math.sign(ex) * inc * 0.85);
      }
    }

    // 2. Losa entera, grietas previas al quiebre, sistema pluvial de losa, o fractura en 5 bloques irregulares
    const estaDestrozada = losaDestrozadaSeg >= 0 || losaDestrozadaProgreso > 0.01;
    losaGrupo.visible = !estaDestrozada && yLosa > -5;

    if (losaGrupo.visible) {
      if (losaRetiradaProgreso <= 0.001) {
        losaGrupo.position.set(0, yLosa, 0);
        losaGrupo.rotation.set(0, 0, losaRotZ);
        losaGrupo.scale.setScalar(1);
      } else if (losaRetiradaProgreso >= 0.999) {
        losaGrupo.position.set(...ACOPIO.losaRetirada);
        losaGrupo.rotation.set(0, 0, 0);
        losaGrupo.scale.setScalar(0.55);
      } else {
        const pL = evaluarTrayectoriaArco([0, yLosa, 0], ACOPIO.losaRetirada, losaRetiradaProgreso, 1.85);
        losaGrupo.position.copy(pL);
        losaGrupo.rotation.set(0, 0, losaRotZ * (1 - losaRetiradaProgreso));
        losaGrupo.scale.setScalar(1 - 0.45 * losaRetiradaProgreso);
      }
      losaMalla.scale.set(escalaLosa, 1, escalaLosa);
      bordeRetraccion.visible = escalaLosa < 0.995 && losaRetiradaProgreso <= 0.01;

      // Grietas quebradas previas al colapso del techo (se abren por las costuras exactas antes de partirse!)
      fracturaTecho.grietasQuiebre.visible = grietasQuiebreEscala > 0.02;
      if (fracturaTecho.grietasQuiebre.visible) {
        const nC = fracturaTecho.grietasQuiebre.children.length;
        fracturaTecho.grietasQuiebre.children.forEach((linea, idx) => {
          const uL = Math.max(0, Math.min(1, (grietasQuiebreEscala * 1.35 - (idx / nC) * 0.42) / 0.58));
          linea.visible = uL > 0.02;
          if (linea.visible) linea.scale.set(uL, 1, 0.72 + 0.58 * uL);
        });
      }

      // Tono realista de concreto: fresco oscuro (#88929B) -> normal (#FFFFFF) -> reseco pálido (#E4E2DA)
      const cFresco = new THREE.Color(0x88929B);
      const cNormal = new THREE.Color(0xFFFFFF);
      const cReseco = new THREE.Color(0xE4E2DA);
      matLosa.color.copy(cNormal);
      if (losaFrescaProgreso > 0.01) matLosa.color.lerp(cFresco, Math.min(1, losaFrescaProgreso));
      if (losaResecaProgreso > 0.01) matLosa.color.lerp(cReseco, Math.min(1, losaResecaProgreso));

      cubiertaPendiente.visible = mostrarTechoPendiente;
      cubiertaPendiente.position.y = Math.max(0, techoDescensoY);
      canaletasGrupo.visible = mostrarCanaletas;

      // Grietas fotorrealistas fractales de retracción plástica sobre la losa (sin salir del borde!)
      grietasLosa.visible = grietasLosaEscala > 0.01;
      grietasLosa.scale.set(escalaLosa, 1, escalaLosa);
      if (grietasLosa.visible) {
        matGrietaReal1.opacity = Math.min(1, grietasLosaEscala * 1.38);
        matGrietaReal2.opacity = Math.max(0, Math.min(1, (grietasLosaEscala - 0.28) / 0.65));
      }

      // Película radial húmeda realista creciendo desde el centro durante el curado
      humedadLosa.visible = humedadLosaOp > 0.02;
      if (humedadLosa.visible) {
        const scHum = 0.28 + 0.72 * Math.min(1, humedadLosaOp);
        humedadLosa.scale.set(scHum * escalaLosa, scHum * escalaLosa, 1);
        matHumedadLosa.opacity = Math.min(0.62, humedadLosaOp * 0.62);
      }
    }

    if (estaDestrozada) {
      const tFrac = losaDestrozadaSeg >= 0 ? losaDestrozadaSeg : losaDestrozadaProgreso * 0.9;
      fracturaTecho.actualizarFractura(tFrac);
    } else {
      fracturaTecho.actualizarFractura(-1);
    }

    // Flujo de agua por la pendiente de la losa de concreto -> canaletas -> bajante exterior -> piso
    const hayLluvia = lluviaActiva > 0.05;
    lluviaPluvial.visible = hayLluvia;
    chorroPluvialPiso.visible = hayLluvia;
    charcoPluvial.visible = hayLluvia;
    flujoTecho.visible = hayLluvia && mostrarTechoPendiente;
    if (hayLluvia) {
      itemsLluvia.forEach((it) => {
        const c = (tGlobal * 2.6 + it.fase) % 1;
        it.g.position.set(it.x - c * 0.45, 4.4 - c * 4.2, it.z);
        it.g.scale.setScalar(lluviaActiva);
      });
      if (flujoTecho.visible) {
        gotasTecho.forEach(({ m, zBase, fase }) => {
          const c = (tGlobal * 1.35 + fase) % 1;
          const xS = (hwT - 0.16) - c * (anchoLosa - 0.18);
          const zS = zBase + (CASA.bajanteZ - zBase) * (c * 0.42);
          const yS = yBaseT + 0.068 + xS * 0.022;
          m.position.set(xS, yS, zS);
          m.rotation.set(0, 0, 0.022);
          m.scale.set(2.3 * lluviaActiva, 0.32 * lluviaActiva, 0.85 * lluviaActiva);
        });
      }
      const pulFlujo = 0.7 + Math.sin(tGlobal * 18) * 0.3;
      flujoCanF.visible = true;
      flujoCanI.visible = true;
      flujoCanA.visible = true;
      flujoCanD.visible = true;
      flujoCanF.scale.y = pulFlujo;
      flujoCanI.scale.y = pulFlujo;
      flujoCanD.scale.y = pulFlujo;
      chorroPluvialPiso.scale.set(pulFlujo, lluviaActiva, pulFlujo);
      charcoPluvial.scale.setScalar(0.5 + 0.5 * Math.min(1, lluviaActiva));
    } else {
      flujoCanF.visible = false;
      flujoCanI.visible = false;
      flujoCanA.visible = false;
      flujoCanD.visible = false;
    }

    // 3. Armaduras, vigas (sin doble colocación en 0:13!) y concreto estructural
    const vInst = vigasInstaladas;
    for (let i = 0; i < 4; i++) {
      const arm = armaduras[i];
      const dest = [CASA.esquinas[i][0], 0, CASA.esquinas[i][1]];
      if (armadurasInstaladas <= 0.001) {
        arm.grupo.position.set(ACOPIO.armaduras[0] + (i % 2) * 0.42, ACOPIO.armaduras[1], ACOPIO.armaduras[2] + Math.floor(i / 2) * 0.44);
        arm.grupo.rotation.set(0, 0, Math.PI * 0.5);
        arm.grupo.scale.setScalar(0.55);
      } else if (armadurasInstaladas >= 0.999) {
        arm.grupo.position.set(...dest);
        arm.grupo.rotation.set(0, 0, 0);
        arm.grupo.scale.setScalar(1);
      } else {
        const origen = [ACOPIO.armaduras[0] + (i % 2) * 0.42, ACOPIO.armaduras[1], ACOPIO.armaduras[2] + Math.floor(i / 2) * 0.44];
        const pLocal = Math.max(0, Math.min(1, (armadurasInstaladas - i * 0.12) / 0.64));
        const p = evaluarTrayectoriaArco(origen, dest, pLocal, 1.1);
        arm.grupo.position.copy(p);
        arm.grupo.rotation.set(0, 0, Math.PI * 0.5 * (1 - pLocal));
        arm.grupo.scale.setScalar(0.55 + 0.45 * pLocal);
      }
    }

    for (const cSec of concretosSecundarios) {
      cSec.visible = concretoSecundario > 0.02;
      cSec.scale.y = Math.max(0.01, concretoSecundario);
      cSec.position.y = hM * 0.5 * cSec.scale.y;
    }

    vigasAcero.forEach((va, idx) => {
      const pV = Math.max(0, Math.min(1, (vInst - idx * 0.08) / 0.65));
      if (concretoSecundario >= 0.92) {
        va.malla.visible = false;
      } else if (vInst <= 0.001 || pV <= 0.001) {
        va.malla.visible = true;
        va.malla.position.set(ACOPIO.vigas[0] + idx * 0.22, ACOPIO.vigas[1] + 0.08, ACOPIO.vigas[2]);
        va.malla.scale.setScalar(0.45);
      } else {
        va.malla.visible = true;
        const orig = [ACOPIO.vigas[0] + idx * 0.22, ACOPIO.vigas[1] + 0.08, ACOPIO.vigas[2]];
        const pos = evaluarTrayectoriaArco(orig, va.destino, pV, 1.2);
        va.malla.position.copy(pos);
        va.malla.scale.setScalar(0.45 + 0.55 * pV);
      }
    });

    for (const vc of vigasConcreto) {
      vc.visible = concretoSecundario > 0.45;
      if (vc.visible) {
        const s = Math.min(1, (concretoSecundario - 0.45) / 0.55);
        vc.scale.set(1, Math.max(0.05, s), 1);
      }
    }

    // Colapso total de estructura con aceleración gravitacional real (Beat 05)
    const usaGravedadColapso = colapsoSeg >= 0;
    const fCol = usaGravedadColapso
      ? Math.min(1, simularVolteoGravedad(colapsoSeg, 0.62, 0, 1).ang)
      : Math.max(0, Math.min(1, colapsoEstructura));
    if (fCol > 0.005 || usaGravedadColapso) {
      concretosSecundarios.forEach((cSec, idx) => {
        const signX = idx % 2 === 0 ? -1 : 1;
        const signZ = idx === 0 ? 1 : -1;
        const vSim = usaGravedadColapso ? simularVolteoGravedad(Math.max(0, colapsoSeg - idx * 0.04), 0.58, 0, 1) : { ang: fCol };
        const aC = vSim.ang;
        const ySim = usaGravedadColapso
          ? simularCaidaGravedad(Math.max(0, colapsoSeg - idx * 0.04), hM * 0.5, 0.24, { g: 22, rebote: 0.03 }).y
          : Math.max(0.24, hM * 0.5 * (1 - aC * aC * 0.80));
        cSec.rotation.set(signZ * aC * 1.15, 0, signX * aC * 1.05);
        cSec.position.y = ySim;
      });
      for (let i = 1; i < 4; i++) {
        if (armadurasInstaladas >= 0.999) {
          const signX = i === 2 ? -1 : 1;
          const signZ = i === 1 ? 1 : -1;
          const aC = usaGravedadColapso ? simularVolteoGravedad(Math.max(0, colapsoSeg - (i - 1) * 0.04), 0.58, 0, 1).ang : fCol;
          armaduras[i].grupo.rotation.set(signZ * aC * 1.15, 0, signX * aC * 1.05);
        }
      }
      vigasConcreto.forEach((vc, idx) => {
        const sv = specsVigas[idx];
        const tV = usaGravedadColapso ? Math.max(0, colapsoSeg - idx * 0.045) : 0;
        const simV = usaGravedadColapso
          ? simularCaidaGravedad(tV, sv.pos[1], 0.16, { g: 24, rebote: 0.04, durRebote: 0.08 })
          : { y: Math.max(0.18, sv.pos[1] * (1 - fCol * fCol * 0.88)), progresoCaida: fCol };
        const fV = simV.progresoCaida;
        vc.position.set(
          sv.pos[0] + (idx === 2 ? -0.38 : idx === 3 ? 0.28 : 0) * fV,
          simV.y,
          sv.pos[2] + (idx === 0 ? 0.38 : idx === 1 ? -0.28 : 0) * fV
        );
        vc.rotation.set(
          (idx === 0 ? 0.44 : idx === 1 ? -0.36 : 0.24) * fV,
          (idx - 1.5) * 0.16 * fV,
          (idx === 2 ? 0.52 : idx === 3 ? -0.40 : 0.32) * fV
        );
      });
    } else {
      concretosSecundarios.forEach((cSec) => cSec.rotation.set(0, 0, 0));
      vigasConcreto.forEach((vc, idx) => {
        vc.position.set(...specsVigas[idx].pos);
        vc.rotation.set(0, 0, 0);
      });
    }

    // 4. Columna protagonista y fractura sísmica real en diagonal (sin línea roja falsa!)
    colProtGrupo.visible = mostrarColumnaProt;
    colProtGrupo.scale.set(1, Math.max(0.01, escalaColProt), 1);
    bloqueColInf.position.set(0, 0, 0);
    const simBloqSup = usaGravedadColapso
      ? simularCaidaGravedad(colapsoSeg, -fracturaSismica * 0.15, -1.18, { g: 24, rebote: 0.035 })
      : { y: -fracturaSismica * 0.15 - fCol * fCol * 1.05, progresoCaida: fCol };
    const fSup = simBloqSup.progresoCaida;
    bloqueColSup.position.set(
      -fracturaSismica * 0.28 - fSup * 0.42,
      simBloqSup.y,
      fracturaSismica * 0.10 + fSup * 0.26
    );
    bloqueColSup.rotation.set(fSup * 0.48, 0, fracturaSismica * 0.18 + fSup * 0.96);

    // En colapso total (Beat 05), la jaula protagonista cae pesada con la columna
    if (fCol > 0.005) {
      armaduras[0].grupo.position.set(
        CASA.colProtX - fSup * 0.18,
        -fSup * 0.18,
        CASA.colProtZ + fSup * 0.16
      );
      armaduras[0].grupo.rotation.set(fSup * 0.44, 0, fSup * 0.88);
    } else if (armadurasInstaladas >= 0.999) {
      armaduras[0].grupo.rotation.set(0, 0, 0);
    }

    // Tapa removible con transparencia controlada (Beat 09 muestra por fuera duro -> transparente)
    tapaColumna.visible = mostrarColumnaProt;
    matTapa.opacity = opacidadTapa;
    armaduras[0].grupo.visible = !mostrarColumnaProt || aperturaTapa > 0.01 || opacidadTapa < 0.95 || concretoSecundario < 0.70;
    if (mostrarColumnaProt) {
      const posCerrada = [CASA.colProtX, hM * 0.5, CASA.colProtZ + 0.15];
      if (aperturaTapa <= 0.01) {
        tapaColumna.position.set(...posCerrada);
        tapaColumna.rotation.set(0, 0, 0);
        tapaColumna.userData.sinContorno = opacidadTapa < 0.95;
      } else if (aperturaTapa >= 0.99) {
        tapaColumna.position.set(ACOPIO.tapaColumnaSuelo[0], 0.08, ACOPIO.tapaColumnaSuelo[2]);
        tapaColumna.rotation.set(Math.PI * 0.5, 0, 0.25);
        tapaColumna.userData.sinContorno = false;
      } else {
        const p = evaluarTrayectoriaArco(posCerrada, [ACOPIO.tapaColumnaSuelo[0], 0.08, ACOPIO.tapaColumnaSuelo[2]], aperturaTapa, 0.45);
        tapaColumna.position.copy(p);
        tapaColumna.rotation.set(Math.PI * 0.5 * aperturaTapa, 0, 0.25 * aperturaTapa);
        tapaColumna.userData.sinContorno = false;
      }
    }

    // Estribos bisagra + varilla corrugada 3D con costras de óxido reales y lascas balísticas (Beat 09)
    const armProt = armaduras[0];
    for (const b of armProt.bisagrasEstribos) {
      b.pivoteIzq.rotation.y = aperturaEstribos * 1.15;
      b.pivoteDer.rotation.y = -aperturaEstribos * 1.15;
    }
    if (armProt.varillaProt) {
      // Ocultar la varilla corrugada central cuando el tubo PVC ocupa el núcleo (Beats 04-05) para lectura 100% limpia del agua
      const pvcEnCol = posPVC === 'en_columna' || posPVC === 'viajando_a_col' || posPVC === 'saliendo_a_ducto';
      armProt.varillaProt.visible = !pvcEnCol;
      const ox = Math.max(0, Math.min(1, oxidacionVarilla));
      const diametro = 1 + ox * 0.48;
      armProt.varillaProt.scale.set(diametro, 1, diametro);

      if (armProt.mangaOxido && armProt.matMangaOxido) {
        armProt.mangaOxido.visible = ox > 0.03;
        armProt.matMangaOxido.opacity = Math.min(1, ox * 1.25);
        const sManga = 0.96 + ox * 0.14;
        armProt.mangaOxido.scale.set(sManga, 1, sManga);
      }
      if (armProt.costrasOxido) {
        armProt.costrasOxido.forEach((costra) => {
          const u = Math.max(0, Math.min(1, (ox - costra.userData.umbral) / 0.42));
          costra.visible = u > 0.03;
          if (costra.visible) {
            costra.scale.set(costra.userData.sx * u, costra.userData.sy * u, costra.userData.sz * u);
          }
        });
      }

      const retardosEstalla = [0.0, 0.14, 0.30, 0.48, 0.78, 1.12, 1.46, 1.78, 2.12, 2.45];
      armProt.escombrosOxido.forEach((trozo, idx) => {
        const b = trozo.userData.base;
        if (escombrosOxidoSeg >= 0) {
          const tLoc = escombrosOxidoSeg - (retardosEstalla[idx] ?? idx * 0.22);
          trozo.visible = tLoc > 0.005;
          if (trozo.visible) {
            const vx = b.dx * 1.65;
            const vz = b.dz * 2.10;
            const vy0 = 0.85 + Math.abs(b.dy) * 3.5;
            const gT = 18.0;
            const yLibre = b.y + vy0 * tLoc - 0.5 * gT * tLoc * tLoc;
            const ySuelo = 0.04;
            if (yLibre > ySuelo) {
              trozo.position.set(b.x + vx * tLoc, yLibre, b.z + vz * tLoc);
              trozo.rotation.set(b.rx * tLoc * 4.5, b.ry * tLoc * 4.5, tLoc * 3.2);
            } else {
              const tSuelo = (vy0 + Math.sqrt(vy0 * vy0 + 2 * gT * Math.max(0.01, b.y - ySuelo))) / gT;
              const dtS = Math.max(0, tLoc - tSuelo);
              const reb = dtS < 0.10 ? Math.sin((dtS / 0.10) * Math.PI) * 0.08 * (1 - dtS / 0.10) : 0;
              const desliz = Math.min(0.18, dtS * 0.45);
              trozo.position.set(b.x + vx * (tSuelo + desliz), ySuelo + reb, b.z + vz * (tSuelo + desliz));
              trozo.rotation.set(b.rx * tSuelo * 4.5, b.ry * tSuelo * 4.5, tSuelo * 3.2);
            }
          }
        } else {
          trozo.visible = escombrosOxidoProgreso > 0.04;
          if (trozo.visible) {
            const e = escombrosOxidoProgreso;
            trozo.position.set(b.x + b.dx * e, Math.max(0.04, b.y + b.dy * e - e * e * 0.65), b.z + b.dz * e);
            trozo.rotation.set(b.rx * e, b.ry * e, 0);
          }
        }
      });
    }

    // Relleno de concreto fresco + menisco móvil + capa esponjosa de alta resolución (Beats 07-10)
    rellenoColumna.visible = nivelRelleno > 0.02;
    meniscoConcreto.visible = nivelRelleno > 0.03 && nivelRelleno < 0.98 && (tolvaConcretoActiva > 0.05 || colorRellenoAgua > 0.02);
    if (rellenoColumna.visible) {
      rellenoColumna.scale.y = Math.max(0.01, nivelRelleno);
      rellenoColumna.position.y = hM * 0.47 * rellenoColumna.scale.y;
      const cFresco = new THREE.Color(PALETA_OBRA.concretoFresco);
      const cAguado = new THREE.Color(0x5E8299);
      matRelleno.color.lerpColors(cFresco, cAguado, colorRellenoAgua);
      if (meniscoConcreto.visible) {
        const yTope = hM * 0.94 * rellenoColumna.scale.y;
        meniscoConcreto.position.set(0, yTope, -0.005);
        const ondaM = 1 + Math.sin(tGlobal * 14) * 0.06;
        meniscoConcreto.scale.set(1, ondaM, 1);
      }
    }
    const nivelPoros = Math.max(porosEscala, microGrietasEscala);
    capaPorosa.visible = nivelPoros > 0.02;
    if (capaPorosa.visible) {
      matPoroso.opacity = Math.min(0.96, nivelPoros * 0.96);
    }

    // 5. Bajante pluvial de acero por fuera (ruta trasera despejada, cero solape en 0:36!) + Tubo PVC con flujo real
    const destDucto = [CASA.bajanteX, 0, CASA.bajanteZ];
    if (posDucto === 'acopio') {
      ductoAcero.position.set(...ACOPIO.ductoAcero);
      ductoAcero.scale.setScalar(0.55);
    } else if (posDucto === 'viajando') {
      // Rodea limpiamente por detrás y afuera del lote antes de acoplarse en la pared izquierda
      const pD = Math.max(0, Math.min(1, progresoDucto));
      const pPre = [CASA.bajanteX - 0.55, 0.45, CASA.bajanteZ - 1.25];
      if (pD < 0.68) {
        const u = pD / 0.68;
        const posArc = evaluarTrayectoriaArco(ACOPIO.ductoAcero, pPre, u, 1.35);
        // Desvío hacia atrás (-Z) para nunca cruzar por encima ni por dentro de la casa/columnas
        posArc.z -= Math.sin(u * Math.PI) * 2.45;
        ductoAcero.position.copy(posArc);
        ductoAcero.scale.setScalar(0.55 + 0.45 * u);
      } else {
        const u = (pD - 0.68) / 0.32;
        const su = u * u * (3 - 2 * u);
        ductoAcero.position.set(
          pPre[0] + (destDucto[0] - pPre[0]) * su,
          pPre[1] + (destDucto[1] - pPre[1]) * su,
          pPre[2] + (destDucto[2] - pPre[2]) * su
        );
        ductoAcero.scale.setScalar(1);
      }
    } else {
      ductoAcero.position.set(...destDucto);
      ductoAcero.scale.setScalar(1);
    }

    const destPVCCol = [CASA.colProtX, 0.04, CASA.colProtZ + 0.02];
    const destPVCBajante = [CASA.bajanteX, 0.16, CASA.bajanteZ];
    matPVC.opacity = 1 - transparenciaPVC * 0.78;
    matPVC.depthWrite = transparenciaPVC < 0.05;
    tuboPVC.visible = posPVC !== 'en_ducto';
    if (posPVC === 'acopio') {
      tuboPVC.position.set(...ACOPIO.tuboPVC);
      tuboPVC.rotation.set(0, 0, Math.PI * 0.5);
      tuboPVC.scale.setScalar(0.68);
    } else if (posPVC === 'viajando_a_col') {
      const pV = Math.min(1, progresoPVC);
      if (pV < 0.60) {
        const u = pV / 0.60;
        const p = evaluarTrayectoriaArco(ACOPIO.tuboPVC, [destPVCCol[0], 2.55, destPVCCol[2]], u, 1.4);
        tuboPVC.position.copy(p);
        tuboPVC.rotation.set(0, 0, Math.PI * 0.5 * (1 - u));
        tuboPVC.scale.setScalar(0.68 + 0.32 * u);
      } else {
        const u = (pV - 0.60) / 0.40;
        tuboPVC.position.set(destPVCCol[0], 2.55 + (destPVCCol[1] - 2.55) * u, destPVCCol[2]);
        tuboPVC.rotation.set(0, 0, 0);
        tuboPVC.scale.setScalar(1);
      }
    } else if (posPVC === 'en_columna') {
      tuboPVC.position.set(
        destPVCCol[0] - fracturaSismica * 0.12 - fCol * 0.20,
        destPVCCol[1] - fracturaSismica * 0.05 - fCol * 0.16,
        destPVCCol[2] + fracturaSismica * 0.04 + fCol * 0.14
      );
      tuboPVC.rotation.set(fCol * 0.42, 0, fracturaSismica * 0.08 + fCol * 0.85);
      tuboPVC.scale.setScalar(1);
    } else if (posPVC === 'saliendo_a_ducto') {
      const pS = Math.min(1, progresoPVC);
      if (pS < 0.35) {
        const u = pS / 0.35;
        tuboPVC.position.set(destPVCCol[0], destPVCCol[1] + u * 2.50, destPVCCol[2]);
        tuboPVC.scale.setScalar(1);
      } else if (pS < 0.68) {
        const u = (pS - 0.35) / 0.33;
        tuboPVC.position.set(
          destPVCCol[0] + (destPVCBajante[0] - destPVCCol[0]) * u,
          destPVCCol[1] + 2.50,
          destPVCCol[2] + (destPVCBajante[2] - destPVCCol[2]) * u
        );
        tuboPVC.scale.setScalar(1);
      } else {
        const u = (pS - 0.68) / 0.32;
        tuboPVC.position.set(destPVCBajante[0], destPVCCol[1] + 2.50 * (1 - u) + destPVCBajante[1] * u, destPVCBajante[2]);
        tuboPVC.scale.setScalar(1 - u * 0.35);
      }
      tuboPVC.rotation.set(0, 0, 0);
    } else {
      tuboPVC.position.set(...destPVCBajante);
      tuboPVC.rotation.set(0, 0, 0);
      tuboPVC.scale.setScalar(0.5);
    }

    // Codo de salida inferior + agua entrando arriba, bajando dentro del PVC y descargando afuera (Beat 04)
    codoSalidaPVC.visible = posPVC === 'en_columna' && (flujoAguaPVC > 0.01 || transparenciaPVC > 0.12);
    aguaEnPVC.visible = posPVC === 'en_columna' && flujoAguaPVC > 0.04;
    nucleoHuecoPVC.visible = !aguaEnPVC.visible;
    if (aguaEnPVC.visible) {
      const fA = Math.min(1, flujoAguaPVC);
      const pEnt = Math.min(1, fA / 0.28);
      const pCol = Math.max(0, Math.min(1, (fA - 0.10) / 0.42));
      const pSal = Math.max(0, Math.min(1, (fA - 0.38) / 0.35));

      chorroEntradaPVC.visible = pEnt > 0.02;
      const pulEnt = 0.85 + Math.sin(tGlobal * 22) * 0.15;
      chorroEntradaPVC.scale.set(pulEnt, pEnt, pulEnt);

      columnaAguaPVC.visible = pCol > 0.02;
      columnaAguaPVC.scale.set(1, Math.max(0.02, pCol), 1);
      columnaAguaPVC.position.y = hM * 0.94 - (hM * 0.92 * pCol) * 0.5;

      const yTopeInf = hM * 0.94 - hM * 0.92 * pCol;
      gotasIntPVC.forEach(({ gt, fase }) => {
        const c = (tGlobal * 2.1 + fase) % 1;
        const yG = hM * 0.94 - c * (hM * 0.86);
        gt.visible = pCol > 0.05 && yG >= yTopeInf;
        gt.position.set(0, yG, 0);
        gt.scale.set(1, 0.75 + Math.sin(c * Math.PI) * 0.55, 1);
      });

      chorroSalidaPVC.visible = pSal > 0.02;
      const pulSal = 0.85 + Math.sin(tGlobal * 20) * 0.15;
      chorroSalidaPVC.scale.set(pulSal, pSal, pulSal);
      charcoPVC.visible = pSal > 0.12;
      charcoPVC.scale.setScalar(0.25 + 0.75 * pSal);
    }

    // 6. Canaleta de concreto con glóbulos cayendo + Balde/Probeta con causalidad estricta (inclinar -> verter)
    tolvaConcreto.visible = tolvaConcretoActiva > 0.05;
    if (tolvaConcreto.visible) {
      const scT = Math.min(1, tolvaConcretoActiva);
      tolvaConcreto.scale.setScalar(scT);
      const yTopeConcreto = Math.max(0.08, hM * 0.94 * nivelRelleno);
      const caidaMax = Math.max(0.18, (hM + 0.34) - yTopeConcreto);
      bolasConcreto.forEach(({ b, fase, ox, oz }) => {
        const c = (tGlobal * 2.4 + fase) % 1;
        const bx = -0.15 - c * 0.04 + ox;
        const by = 0.01 - (c * c) * caidaMax;
        b.position.set(bx, by, oz);
        const sB = (0.75 + Math.sin(c * Math.PI) * 0.45) * scT;
        b.scale.set(sB * 1.15, sB * 0.95, sB);
        b.rotation.set(c * 4.2, c * 3.1, 0);
      });
    }

    const incBalde = baldeExtraInclinacion > 0 ? baldeExtraInclinacion : chorroExtraActivo;
    const destBalde = [CASA.colProtX + 0.42, hM + 0.38, CASA.colProtZ + 0.04];
    if (baldeExtraProgreso <= 0.001) {
      baldeExtra.position.set(...ACOPIO.baldeExtra);
      baldeExtra.rotation.set(0, 0, 0);
      aguaEnBalde.scale.y = 1;
    } else {
      const pViaje = Math.min(1, baldeExtraProgreso);
      const pPos = evaluarTrayectoriaArco(ACOPIO.baldeExtra, destBalde, pViaje, 1.45);
      baldeExtra.position.copy(pPos);
      // Solo se inclina cuando ya llegó sobre la columna
      const rotB = pViaje >= 0.98 ? incBalde * 1.24 : 0;
      baldeExtra.rotation.set(0, 0, rotB);
      const vacioB = chorroExtraSeg >= 0 ? Math.min(1, chorroExtraSeg / 1.45) : (incBalde >= 0.72 ? (incBalde - 0.72) / 0.28 : 0);
      aguaEnBalde.scale.y = Math.max(0.12, 1 - vacioB * 0.85);
    }

    const incProbeta = probetaExactaInclinacion > 0 ? probetaExactaInclinacion : chorroExactoActivo;
    const destProbeta = [CASA.colProtX + 0.48, hM + 0.28, CASA.colProtZ + 0.04];
    if (probetaExactaProgreso <= 0.001) {
      probetaExacta.position.set(...ACOPIO.probetaExacta);
      probetaExacta.rotation.set(0, 0, 0);
      aguaProbeta.scale.y = 1;
    } else {
      const pViaje = Math.min(1, probetaExactaProgreso);
      const pPos = evaluarTrayectoriaArco(ACOPIO.probetaExacta, destProbeta, pViaje, 1.35);
      probetaExacta.position.copy(pPos);
      const rotP = pViaje >= 0.98 ? incProbeta * 1.18 : 0;
      probetaExacta.rotation.set(0, 0, rotP);
      const vacioP = chorroExactoSeg >= 0 ? Math.min(1, chorroExactoSeg / 0.95) : (incProbeta >= 0.72 ? (incProbeta - 0.72) / 0.28 : 0);
      aguaProbeta.scale.y = Math.max(0.22, 1 - vacioP * 0.70);
    }

    // Chorro balístico real: JAMÁS cae antes de voltearse el recipiente (>= 0.72) y nace exacto en su labio!
    const baldeVertiendo = baldeExtraProgreso >= 0.98 && incBalde >= 0.72 && (chorroExtraSeg >= 0 || chorroExtraActivo >= 0.72);
    const probetaVertiendo = probetaExactaProgreso >= 0.98 && incProbeta >= 0.72 && (chorroExactoSeg >= 0 || chorroExactoActivo >= 0.72);
    chorroAgua.visible = baldeVertiendo || probetaVertiendo;
    if (chorroAgua.visible) {
      let tChorro = 1.0;
      let radioEsc = 1.0;
      let vxChorro = -0.16;
      if (baldeVertiendo) {
        baldeExtra.updateMatrixWorld(true);
        labioBalde.getWorldPosition(posLabio);
        tChorro = chorroExtraSeg >= 0 ? chorroExtraSeg : 1.0;
        radioEsc = 1.02;
        vxChorro = -0.16;
      } else {
        probetaExacta.updateMatrixWorld(true);
        labioProbeta.getWorldPosition(posLabio);
        tChorro = chorroExactoSeg >= 0 ? chorroExactoSeg : 1.0;
        radioEsc = 0.60;
        vxChorro = -0.12;
      }
      const yDestino = Math.max(0.25, hM * 0.94 * Math.max(0.15, nivelRelleno));
      const gAgua = 16.5;
      const vy0 = -0.35;
      const dh = Math.max(0.15, posLabio.y - yDestino);
      const tTotal = (vy0 + Math.sqrt(vy0 * vy0 + 2 * gAgua * dh)) / gAgua;
      gotasChorroAgua.forEach(({ g, fase }) => {
        const dt = ((tGlobal * 2.8 + fase) % 1) * tTotal;
        // Solo muestra gotas cuyo tiempo de vuelo ya fue alcanzado desde que empezó a verter!
        g.visible = dt <= tChorro;
        if (g.visible) {
          const gx = posLabio.x + vxChorro * dt;
          const gy = Math.max(yDestino, posLabio.y + vy0 * dt - 0.5 * gAgua * dt * dt);
          const gz = posLabio.z + Math.sin(fase * 24 + tGlobal * 10) * 0.008;
          g.position.set(gx, gy, gz);
          g.scale.set(radioEsc * 0.85, radioEsc * (1.25 + dt * 3.2), radioEsc * 0.85);
        }
      });
    }

    if (vibradorActivo <= 0.01) {
      vibrador.position.set(...ACOPIO.vibrador);
      vibrador.rotation.set(0, 0, 0);
      ondasVibrador.visible = false;
      burbujasVibrado.g.visible = false;
    } else {
      // Cabezal amarillo queda arriba del remate de columna mientras la aguja penetra adentro
      const yVib = hM + 0.90 - vibradorActivo * 0.56;
      const temblorX = Math.sin(tGlobal * 56) * 0.024;
      const temblorZ = Math.cos(tGlobal * 51) * 0.024;
      vibrador.position.set(CASA.colProtX + temblorX, yVib, CASA.colProtZ + 0.04 + temblorZ);
      ondasVibrador.position.y = hM - 0.03;
      ondasVibrador.visible = true;
      ondasVibrador.children.forEach((aro, i) => {
        const c = (tGlobal * 2.5 + i * 0.33) % 1;
        aro.scale.setScalar(0.5 + c * 1.15);
        aro.position.y = -0.02 + c * 0.14;
      });
      burbujasVibrado.g.visible = true;
      burbujasVibrado.items.forEach((it) => {
        const c = (tGlobal * 1.8 + it.fase) % 1;
        it.m.position.set(CASA.colProtX + it.ox * 0.12, hM - 0.55 + c * 0.72, CASA.colProtZ + 0.06 + it.oz * 0.08);
        it.m.scale.setScalar(Math.max(0.01, Math.sin(c * Math.PI) * vibradorActivo));
      });
    }

    // 7. Sol real en el horizonte lejano (sale detrás de las colinas verdes cuando corresponde) y regadera
    solMaqueta.visible = solActivo > 0.01;
    if (solMaqueta.visible) {
      // Asoma sobre la cresta de las colinas (y=+0.5 -> +5.4) para verse entero y radiante en el horizonte
      const ySol = 0.2 + Math.min(1, solActivo) * 5.2;
      solMaqueta.position.set(21.5, ySol, -72.0);
      const pulSol = 1 + Math.sin(tGlobal * 2.4) * 0.04;
      haloSol1.scale.setScalar(pulSol);
      haloSol2.scale.setScalar(1 + Math.cos(tGlobal * 1.9) * 0.06);
    }
    // Iluminación cálida sutil cuando brilla el sol intenso en Beats 11-12
    const baseGlobal = typeof window !== 'undefined' ? window.__VIDEOCODE_BASE__ : null;
    if (baseGlobal?.luzSol) {
      const cDia = new THREE.Color(0xFFF5E4);
      const cSol = new THREE.Color(0xFFE0A3);
      baseGlobal.luzSol.color.lerpColors(cDia, cSol, Math.min(1, solActivo));
      baseGlobal.luzSol.intensity = 1.62 + Math.min(1, solActivo) * 0.22;
    }

    if (regaderaProgreso <= 0.001) {
      regadera.position.set(...ACOPIO.regadera);
      regadera.rotation.set(0, 0, 0);
    } else {
      const ang = tGlobal * 1.35;
      // Órbita limpia sobre la mitad frontal/central de la losa sin ocultarse detrás del medidor superior
      const destReg = [Math.cos(ang) * 0.65 + 0.42, hM + 0.88, Math.sin(ang) * 0.35 + 0.38];
      const pReg = evaluarTrayectoriaArco(ACOPIO.regadera, destReg, Math.min(1, regaderaProgreso), 1.0);
      regadera.position.copy(pReg);
      // Inclinación real hacia adelante-izquierda para que la boquilla apunte hacia abajo sobre la losa
      regadera.rotation.set(0, 0.22, riegoActivo > 0.1 ? 1.24 : 0.25);
    }

    // 8. Partículas deterministas
    polvoLosa.g.visible = polvoLosaProgreso > 0.02 && polvoLosaProgreso < 0.98;
    if (polvoLosa.g.visible) {
      const r = 1.6 + polvoLosaProgreso * 1.1;
      const esc = Math.sin(polvoLosaProgreso * Math.PI);
      polvoLosa.items.forEach((it, idx) => {
        const a = (idx / polvoLosa.items.length) * Math.PI * 2;
        it.m.position.set(Math.cos(a) * r, hM + 0.06 + polvoLosaProgreso * 0.35, Math.sin(a) * (r * 0.88));
        it.m.scale.setScalar(Math.max(0.01, esc));
      });
    }

    polvoDerrumbe.g.visible = polvoDerrumbeProgreso > 0.02 && polvoDerrumbeProgreso < 0.98;
    if (polvoDerrumbe.g.visible) {
      const r = 0.95 + polvoDerrumbeProgreso * 2.05;
      const esc = Math.sin(polvoDerrumbeProgreso * Math.PI) * 1.45;
      polvoDerrumbe.items.forEach((it, idx) => {
        const a = (idx / polvoDerrumbe.items.length) * Math.PI * 2;
        it.m.position.set(
          Math.cos(a) * r + it.ox * 0.45,
          0.18 + polvoDerrumbeProgreso * 0.88 + Math.abs(it.ox) * 0.18,
          Math.sin(a) * r + it.oz * 0.45
        );
        it.m.scale.setScalar(Math.max(0.01, esc * (0.75 + (idx % 3) * 0.22)));
      });
    }

    particulasVaporPoros.g.visible = vaporPorosActivo > 0.02;
    if (particulasVaporPoros.g.visible) {
      particulasVaporPoros.items.forEach((it) => {
        const c = (tGlobal * 0.85 + it.fase) % 1;
        it.m.position.set(
          CASA.colProtX + it.ox * 0.16,
          0.35 + c * 2.0,
          CASA.colProtZ + 0.08 + it.oz * 0.12
        );
        it.m.scale.setScalar(Math.max(0.01, Math.sin(c * Math.PI) * vaporPorosActivo));
      });
    }

    particulasVaporLosa.g.visible = vaporLosaActivo > 0.02;
    if (particulasVaporLosa.g.visible) {
      particulasVaporLosa.items.forEach((it) => {
        const c = (tGlobal * 0.65 + it.fase) % 1;
        it.m.position.set(
          it.ox * 1.45,
          hM + CASA.altoLosa + c * 1.25,
          it.oz * 1.25
        );
        it.m.scale.setScalar(Math.max(0.01, Math.sin(c * Math.PI) * vaporLosaActivo));
      });
    }

    gotasRiego.g.visible = riegoActivo > 0.02;
    if (gotasRiego.g.visible) {
      // Calcula la posición real de la boquilla metálica (rosetaReg) y dispara chorro parabólico con gravedad
      regadera.updateMatrixWorld(true);
      rosetaReg.getWorldPosition(posBoquilla);
      const yLosaSup = hM + CASA.altoLosa + 0.01;
      gotasRiego.items.forEach((it) => {
        const c = (tGlobal * 2.4 + it.fase) % 1;
        const dt = c * 0.34;
        const gx = posBoquilla.x - 0.85 * dt + it.ox * 0.22 * c;
        const gy = Math.max(yLosaSup, posBoquilla.y - 0.55 * dt - 0.5 * 16.0 * dt * dt);
        const gz = posBoquilla.z + it.oz * 0.22 * c;
        it.m.position.set(gx, gy, gz);
        it.m.scale.setScalar(Math.max(0.01, riegoActivo * (1 - c * 0.25)));
      });
    }

    // 9. Personaje gracioso de la casa (sale orgulloso, huye del sismo, celebra al final)
    personajeObra.actualizar(personaje || { visible: false });
  }

  return {
    grupo: raiz,
    losaGrupo,
    colProtGrupo,
    tapaColumna,
    tuboPVC,
    ductoAcero,
    solMaqueta,
    regadera,
    personajeObra,
    constructorLadrillos,
    aplicarEstado,
  };
}
