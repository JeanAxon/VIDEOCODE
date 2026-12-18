// Utilería avanzada 3D para animaciones detalladas y coherentes en cpccs_verdad_oculta_2026.
// Reutiliza @libreria/mecanismos.js, @libreria/graficosDatos.js y @libreria/fx.js.
import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras, crearAleatorio } from '@motor/materiales.js';
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { crearEngranaje } from '@libreria/mecanismos.js';
import { crearPastelPiso3D, crearFlujoObjetosArco } from '@libreria/graficosDatos.js';
import { crearLluviaObjetos } from '@libreria/fx.js';
import { crearTexturaPlaca } from './escenaCPCCS.js';

/**
 * 1. Lluvia de monedas doradas cel-shaded para beats de sueldo y presupuesto.
 */
export function crearLluviaMonedas() {
  const geo = new THREE.CylinderGeometry(0.18, 0.18, 0.055, 16);
  const mat = crearMaterialToon(0xfacc15);
  return crearLluviaObjetos(geo, mat, {
    cantidad: 34,
    tInicio: 0,
    ventanaAparicion: 2.4,
    alturaMin: 2.8,
    alturaMax: 4.8,
    radioX: 2.4,
    radioZ: 1.9,
    alturaSuelo: 0.12,
    semilla: 4283,
  });
}

/**
 * 2. Comparativa 3D: 9 bloques de salario básico ($470) apilándose vs 1 torre CPCCS ($4.283).
 */
export function crearComparativa9SBU() {
  const grupo = new THREE.Group();
  const bloquesSBU = [];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.28, 0.84), crearMaterialToon(0x22c55e));
    m.castShadow = true;
    agregarAristasNegras(m);
    m.position.set(-1.15, 0.22 + i * 0.30, 0);
    grupo.add(m);
    bloquesSBU.push(m);
  }

  const torreCPCCS = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.74, 0.92), crearMaterialToon(0xea580c));
  torreCPCCS.position.set(1.15, 1.45, 0);
  torreCPCCS.castShadow = true;
  agregarAristasNegras(torreCPCCS);
  grupo.add(torreCPCCS);

  const placaCPCCS = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 0.85),
    new THREE.MeshBasicMaterial({
      map: crearTexturaPlaca({
        ancho: 384,
        alto: 256,
        fondo: '#ea580c',
        textoPrincipal: '$4.283',
        textoSecundario: '1 MES CPCCS',
        colorTexto: '#ffffff',
        tamPrincipal: 78,
        tamSecundario: 34,
      }),
    })
  );
  placaCPCCS.userData.sinContorno = true;
  placaCPCCS.position.set(1.15, 1.95, 0.48);
  grupo.add(placaCPCCS);

  const placaSBU = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 0.56),
    new THREE.MeshBasicMaterial({
      map: crearTexturaPlaca({
        ancho: 384,
        alto: 192,
        fondo: '#15803d',
        textoPrincipal: '9 × SBU',
        colorTexto: '#ffffff',
        tamPrincipal: 70,
      }),
    })
  );
  placaSBU.userData.sinContorno = true;
  placaSBU.position.set(-1.15, 0.65, 0.44);
  grupo.add(placaSBU);

  function actualizar(progreso) {
    bloquesSBU.forEach((m, i) => {
      const p = progresoTramo(progreso, i * 0.07, 0.22 + i * 0.07, easing.easeOutBounce);
      m.position.y = mezclar(3.6, 0.22 + i * 0.30, p);
      m.visible = p > 0.01;
    });
    const pT = progresoTramo(progreso, 0.15, 0.65, easing.easeOutCubic);
    torreCPCCS.scale.y = Math.max(0.05, pT);
    torreCPCCS.position.y = 0.08 + 1.37 * Math.max(0.05, pT);
    placaCPCCS.visible = pT > 0.4;
  }

  return { grupo, actualizar };
}

/**
 * 3. Pastel 3D en piso: 85% nómina/sueldos vs 15% gestión operativa ($7,45M).
 */
export function crearPastelPresupuesto() {
  const grupo = new THREE.Group();
  const pastel = crearPastelPiso3D({
    tajadas: [
      { porcentaje: 0.85, colorHex: 0xea580c, separacion: 0.06 },
      { porcentaje: 0.15, colorHex: 0x3b82f6, separacion: 0.14 },
    ],
    radio: 2.15,
    altura: 0.38,
    anguloInicial: 0.2,
    nombre: 'pastel_presupuesto_cpccs',
  });
  pastel.grupo.position.y = 0.08;
  grupo.add(pastel.grupo);

  const cartel = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 1.15),
    new THREE.MeshBasicMaterial({
      map: crearTexturaPlaca({
        ancho: 512,
        alto: 240,
        fondo: '#fff7ed',
        colorCabecera: '#ea580c',
        textoCabecera: 'PRESUPUESTO $7,45 M',
        textoPrincipal: '~85% NÓMINA',
        colorTexto: '#111111',
        tamPrincipal: 64,
      }),
    })
  );
  cartel.userData.sinContorno = true;
  cartel.position.set(0, 1.65, -0.3);
  grupo.add(cartel);

  return { grupo };
}

/**
 * 4. Red de poder 3D: flujos en arco saliendo desde el núcleo CPCCS hacia los árbitros del Estado.
 */
export function crearRedPoderCPCCS() {
  const grupo = new THREE.Group();
  const centro = new THREE.Vector3(0, 0.8, 0.9);

  const nucleo = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.76, 0.82, 24), crearMaterialToon(0xf97316));
  nucleo.position.set(0, 0.49, 0.9);
  nucleo.castShadow = true;
  agregarAristasNegras(nucleo);
  grupo.add(nucleo);

  const destinos = [
    { pos: new THREE.Vector3(-1.8, 1.2, -0.8), color: 0xdc2626 },
    { pos: new THREE.Vector3(0.0, 1.4, -1.1), color: 0x2563eb },
    { pos: new THREE.Vector3(1.8, 1.2, -0.8), color: 0x7c3aed },
  ];

  const flujos = destinos.map((d, i) => {
    const f = crearFlujoObjetosArco({
      origen: centro,
      destino: d.pos,
      alturaArco: 1.25,
      colorAcento: d.color,
      cantidad: 5,
      velocidad: 0.65,
      nombre: `flujo_poder_${i}`,
    });
    grupo.add(f.grupo);
    return f;
  });

  function actualizar(progreso) {
    flujos.forEach((f, i) => f.actualizar(progreso * 1.5 + i * 0.2));
  }

  return { grupo, actualizar };
}

/**
 * 5. Engranajes mecánicos 3D trabados por una cuña roja (CNE prorrogado y concursos congelados).
 */
export function crearEngranajesTrabados() {
  const grupo = new THREE.Group();
  const g1 = crearEngranaje({ dientes: 12, radioPrimitivo: 0.95, grosor: 0.28, colorHex: 0x3b82f6, nombre: 'eng_1' });
  g1.grupo.position.set(-0.92, 1.45, 0);
  grupo.add(g1.grupo);

  const g2 = crearEngranaje({ dientes: 10, radioPrimitivo: 0.78, grosor: 0.28, colorHex: 0xf97316, nombre: 'eng_2' });
  g2.grupo.position.set(0.88, 1.45, 0);
  grupo.add(g2.grupo);

  // Cuña roja que cae y traba ambos engranajes
  const cuna = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 4), crearMaterialToon(0xe5392e));
  cuna.rotation.z = Math.PI;
  cuna.castShadow = true;
  agregarAristasNegras(cuna);
  grupo.add(cuna);

  function actualizar(progreso) {
    // 0..0.38 giran; 0.38..0.52 cae la cuña roja; 0.52..1.0 vibran trabados sin avanzar
    const pCuna = progresoTramo(progreso, 0.32, 0.50, easing.easeOutBounce);
    cuna.position.set(0.02, mezclar(3.4, 2.02, pCuna), 0);

    if (progreso < 0.48) {
      const ang = progreso * 4.5;
      g1.fijarAngulo(ang);
      g2.fijarAngulo(-ang * (12 / 10));
    } else {
      const traba = Math.sin((progreso - 0.48) * 38) * 0.055;
      g1.fijarAngulo(0.48 * 4.5 + traba);
      g2.fijarAngulo(-0.48 * 4.5 * (12 / 10) - traba);
    }
  }

  return { grupo, actualizar };
}

/**
 * 6. Rejas 3D de escándalo que caen sobre el sillón (Caso Tuárez 2019).
 */
export function crearRejasEscandalo() {
  const grupo = new THREE.Group();
  const matBarra = crearMaterialToon(0x1f2937);
  for (let i = -3; i <= 3; i++) {
    const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.4, 10), matBarra);
    barra.position.set(i * 0.48, 1.28, 0.65);
    barra.castShadow = true;
    grupo.add(barra);
  }
  const travesano = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.14, 0.16), matBarra);
  travesano.position.set(0, 2.42, 0.65);
  agregarAristasNegras(travesano);
  grupo.add(travesano);
  return { grupo };
}

/**
 * 7. Simulador 3D de la trampa matemática del voto nulo:
 *    100 cubos votantes -> 60 se vuelven grises y caen (anulados) -> 15 cubos naranjas organizados ganan!
 */
export function crearMatriz100Votantes() {
  const grupo = new THREE.Group();
  const rng = crearAleatorio(100);
  const cubos = [];
  const geo = new THREE.BoxGeometry(0.30, 0.36, 0.30);

  for (let i = 0; i < 100; i++) {
    const fila = Math.floor(i / 10);
    const col = i % 10;
    const x = (col - 4.5) * 0.40;
    const z = (fila - 4.5) * 0.40;
    // 60 anulados (i < 60), 25 dispersos (60..84), 15 maquinaria organizada (85..99)
    const tipo = i < 60 ? 'nulo' : i < 85 ? 'disperso' : 'maquinaria';
    const colorBase = tipo === 'maquinaria' ? 0xea580c : 0x3b82f6;
    const mat = crearMaterialToon(colorBase);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    agregarAristasNegras(m, { opacidad: 0.55 });
    grupo.add(m);
    cubos.push({ m, mat, x, z, tipo, r: rng() * 0.25 });
  }

  function actualizar(progreso) {
    const pNulo = progresoTramo(progreso, 0.12, 0.52, easing.easeInOutCubic);
    const pGana = progresoTramo(progreso, 0.56, 0.92, easing.easeOutBack);

    for (const c of cubos) {
      if (c.tipo === 'nulo') {
        const pn = progresoTramo(progreso, 0.10 + c.r, 0.36 + c.r, easing.easeInOutCubic);
        c.mat.color.setHex(pn > 0.1 ? 0x94a3b8 : 0x3b82f6);
        c.m.position.set(c.x, mezclar(0.26, 0.10, pn), c.z);
        c.m.scale.set(1, mezclar(1, 0.25, pn), 1);
      } else if (c.tipo === 'disperso') {
        c.mat.color.setHex(0x60a5fa);
        c.m.position.set(c.x, 0.26, c.z);
        c.m.scale.setScalar(1);
      } else {
        // Los 15 votos organizados de maquinaria se elevan en bloque ganador
        c.mat.color.setHex(0xea580c);
        c.m.position.set(c.x, 0.26 + mezclar(0, 0.72, pGana), c.z);
        c.m.scale.set(1.08, mezclar(1.0, 2.2, pGana), 1.08);
      }
    }
  }

  return { grupo, actualizar };
}
