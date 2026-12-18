import * as THREE from 'three';
import {
  crearMaterialToon,
  crearMaterialFantasma,
  agregarAristasNegras,
  crearAleatorio,
} from '@motor/materiales.js';

// Paleta arquitectónica cálida y original (tienda/local comercial de esquina)
// Distinta a la casa verde menta de Stupy Doo para identidad 100% nueva
export const PALETA_LOCAL = {
  paredCrema: 0xf1e6d2,
  paredInterior: 0xe9dec8,
  terracota: 0xd4784d,
  pizarraOscura: 0x354759,
  marcoPuerta: 0x2c3a47,
  puertaMadera: 0xb97b49,
  mostrador: 0xc99460,
  pisoBaldosa: 0xe6dccb,
  pisoAcento: 0xd8cbb5,
  acera: 0xc8c3b8,
  asfalto: 0x4b535c,
  cesped: 0x8db368,
  cespedOscuro: 0x769c52,
  vidrio: 0xaad8ec,
  toldoA: 0xd4553d,
  toldoB: 0xf6efe2,
  rackMadera: 0xc48b55,
  chasisMetal: 0x3c4b5a,
  cableNegro: 0x1e242b,
  ledRojo: 0xff2b2b,
  ledVerde: 0x22c55e,
  ledAzul: 0x38bdf8,
  ledAmbar: 0xf59e0b,
  calorIR: 0xff6b35,
  filtroIR: 0xd946ef,
  intrusoCuerpo: 0x262d36,
  intrusoGorro: 0xc93b3b,
};

function mallaConAristas(geo, mat, nombre = '', umbral = 26) {
  const m = new THREE.Mesh(geo, mat);
  if (nombre) m.name = nombre;
  m.castShadow = true;
  m.receiveShadow = true;
  agregarAristasNegras(m, { umbralGrados: umbral });
  return m;
}

/**
 * Construye el diorama 3D del local comercial de esquina con techo recortado,
 * puerta frontal pivotable, ventana lateral rompible en fragmentos, mostrador,
 * acera, calle, césped y sistema de lluvia determinista.
 */
export function crearEntornoLocal() {
  const grupo = new THREE.Group();
  grupo.name = 'entorno_local';

  // --- Terreno base: césped + calle frontal + acera ---
  const matCesped = crearMaterialToon(PALETA_LOCAL.cesped);
  const cesped = new THREE.Mesh(new THREE.BoxGeometry(36, 0.4, 36), matCesped);
  cesped.position.set(0, -0.2, 0);
  cesped.receiveShadow = true;
  cesped.userData.excluirContorno = true;
  grupo.add(cesped);

  // Asfalto frontal (Z positivo)
  const matAsfalto = crearMaterialToon(PALETA_LOCAL.asfalto);
  const calle = new THREE.Mesh(new THREE.BoxGeometry(36, 0.06, 5.2), matAsfalto);
  calle.position.set(0, 0.03, 6.8);
  calle.receiveShadow = true;
  calle.userData.excluirContorno = true;
  grupo.add(calle);

  // Líneas blancas de la calle
  const matBlanco = crearMaterialToon(0xf4f4f0);
  for (let i = -3; i <= 3; i++) {
    const linea = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.07, 0.16), matBlanco);
    linea.position.set(i * 3.4, 0.035, 6.8);
    linea.userData.excluirContorno = true;
    grupo.add(linea);
  }

  // Acera perimetral del local
  const matAcera = crearMaterialToon(PALETA_LOCAL.acera);
  const acera = mallaConAristas(new THREE.BoxGeometry(10.6, 0.14, 9.2), matAcera, 'acera', 32);
  acera.position.set(0, 0.07, 0.1);
  acera.castShadow = false;
  grupo.add(acera);

  // --- Estructura del local comercial (ancho X=7.2, fondo Z=5.6, alto Y=3.0) ---
  const local = new THREE.Group();
  local.name = 'edificio_local';
  local.position.set(0, 0.14, -0.3);
  grupo.add(local);

  const matPared = crearMaterialToon(PALETA_LOCAL.paredCrema);
  const matTerracota = crearMaterialToon(PALETA_LOCAL.terracota);
  const matPizarra = crearMaterialToon(PALETA_LOCAL.pizarraOscura);
  const matPiso = crearMaterialToon(PALETA_LOCAL.pisoBaldosa);
  const matPiso2 = crearMaterialToon(PALETA_LOCAL.pisoAcento);
  const matMostrador = crearMaterialToon(PALETA_LOCAL.mostrador);

  // Piso interior con patrón ajedrezado suave
  const pisoBase = mallaConAristas(new THREE.BoxGeometry(7.2, 0.12, 5.6), matPiso, 'piso_local', 30);
  pisoBase.position.set(0, 0.06, 0);
  pisoBase.castShadow = false;
  local.add(pisoBase);

  for (let ix = -3; ix <= 2; ix++) {
    for (let iz = -2; iz <= 1; iz++) {
      if ((ix + iz) % 2 === 0) {
        const losa = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.02, 1.05), matPiso2);
        losa.position.set(ix * 1.1 + 0.55, 0.13, iz * 1.1 + 0.55);
        losa.receiveShadow = true;
        losa.userData.excluirContorno = true;
        local.add(losa);
      }
    }
  }

  const hMuro = 2.85;
  const eMuro = 0.22;

  // Muro trasero (Z = -2.7)
  const muroTrasero = mallaConAristas(new THREE.BoxGeometry(7.2, hMuro, eMuro), matPared, 'muro_trasero');
  muroTrasero.position.set(0, hMuro / 2, -2.7);
  local.add(muroTrasero);

  // Muro izquierdo (X = -3.5)
  const muroIzq = mallaConAristas(new THREE.BoxGeometry(eMuro, hMuro, 5.6), matPared, 'muro_izq');
  muroIzq.position.set(-3.5, hMuro / 2, 0);
  local.add(muroIzq);

  // Muro frontal (Z = +2.7) dividido para dejar hueco de puerta en X = [-0.65, +0.65], Y = [0, 2.25]
  const frontalIzq = mallaConAristas(new THREE.BoxGeometry(2.95, hMuro, eMuro), matPared, 'frontal_izq');
  frontalIzq.position.set(-2.125, hMuro / 2, 2.7);
  local.add(frontalIzq);

  const frontalDer = mallaConAristas(new THREE.BoxGeometry(2.95, hMuro, eMuro), matPared, 'frontal_der');
  frontalDer.position.set(2.125, hMuro / 2, 2.7);
  local.add(frontalDer);

  const dintelPuerta = mallaConAristas(new THREE.BoxGeometry(1.3, 0.6, eMuro), matPared, 'dintel_puerta');
  dintelPuerta.position.set(0, 2.55, 2.7);
  local.add(dintelPuerta);

  // Franja decorativa terracota superior en fachada frontal
  const franjaFachada = mallaConAristas(new THREE.BoxGeometry(7.36, 0.34, 0.28), matTerracota, 'franja_fachada');
  franjaFachada.position.set(0, 2.88, 2.74);
  local.add(franjaFachada);

  // Toldo rayado sobre la entrada (identidad visual de tienda/local)
  const toldo = new THREE.Group();
  toldo.position.set(-2.0, 2.38, 3.12);
  toldo.rotation.x = 0.28;
  const matToldoA = crearMaterialToon(PALETA_LOCAL.toldoA);
  const matToldoB = crearMaterialToon(PALETA_LOCAL.toldoB);
  for (let i = 0; i < 6; i++) {
    const tira = mallaConAristas(
      new THREE.BoxGeometry(0.42, 0.08, 0.72),
      i % 2 === 0 ? matToldoA : matToldoB,
      `toldo_${i}`,
      30
    );
    tira.position.set((i - 2.5) * 0.42, 0, 0);
    toldo.add(tira);
  }
  local.add(toldo);

  // Marco y Puerta frontal pivotable (pivote en X = -0.62, Z = 2.7)
  const matMarco = crearMaterialToon(PALETA_LOCAL.marcoPuerta);
  const marcoIzq = mallaConAristas(new THREE.BoxGeometry(0.1, 2.25, 0.28), matMarco);
  marcoIzq.position.set(-0.62, 1.125, 2.7);
  local.add(marcoIzq);
  const marcoDer = mallaConAristas(new THREE.BoxGeometry(0.1, 2.25, 0.28), matMarco);
  marcoDer.position.set(0.62, 1.125, 2.7);
  local.add(marcoDer);

  const pivotePuerta = new THREE.Group();
  pivotePuerta.name = 'pivote_puerta';
  pivotePuerta.position.set(-0.58, 0.12, 2.7);
  local.add(pivotePuerta);

  const matPuerta = crearMaterialToon(PALETA_LOCAL.puertaMadera);
  const hojaPuerta = mallaConAristas(new THREE.BoxGeometry(1.14, 2.12, 0.12), matPuerta, 'hoja_puerta');
  hojaPuerta.position.set(0.57, 1.06, 0);
  pivotePuerta.add(hojaPuerta);

  const manija = mallaConAristas(new THREE.BoxGeometry(0.08, 0.24, 0.2), matPizarra, 'manija_puerta');
  manija.position.set(1.0, 1.0, 0.06);
  pivotePuerta.add(manija);

  // --- Muro derecho (X = +3.5) con hueco de ventana rompible en Z = [-0.9, +0.9], Y = [0.95, 2.25] ---
  const derAtras = mallaConAristas(new THREE.BoxGeometry(eMuro, hMuro, 1.9), matPared, 'der_atras');
  derAtras.position.set(3.5, hMuro / 2, -1.85);
  local.add(derAtras);

  const derFrente = mallaConAristas(new THREE.BoxGeometry(eMuro, hMuro, 1.9), matPared, 'der_frente');
  derFrente.position.set(3.5, hMuro / 2, 1.85);
  local.add(derFrente);

  const antepecho = mallaConAristas(new THREE.BoxGeometry(eMuro, 0.95, 1.8), matPared, 'antepecho_ventana');
  antepecho.position.set(3.5, 0.475, 0);
  local.add(antepecho);

  const dintelVentana = mallaConAristas(new THREE.BoxGeometry(eMuro, 0.6, 1.8), matPared, 'dintel_ventana');
  dintelVentana.position.set(3.5, 2.55, 0);
  local.add(dintelVentana);

  // Marco de ventana lateral
  const marcoVentanaSup = mallaConAristas(new THREE.BoxGeometry(0.28, 0.08, 1.84), matPizarra);
  marcoVentanaSup.position.set(3.5, 2.23, 0);
  local.add(marcoVentanaSup);
  const marcoVentanaInf = mallaConAristas(new THREE.BoxGeometry(0.28, 0.08, 1.84), matPizarra);
  marcoVentanaInf.position.set(3.5, 0.97, 0);
  local.add(marcoVentanaInf);

  // Vidrio intacto + fragmentos rompibles deterministas
  const matVidrio = crearMaterialFantasma(PALETA_LOCAL.vidrio, 0.42);
  const vidrioIntacto = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.2, 1.72), matVidrio);
  vidrioIntacto.position.set(3.5, 1.6, 0);
  local.add(vidrioIntacto);

  const fragmentosGrupo = new THREE.Group();
  fragmentosGrupo.name = 'fragmentos_vidrio';
  fragmentosGrupo.visible = false;
  local.add(fragmentosGrupo);

  const rngVidrio = crearAleatorio(9012);
  const fragmentos = [];
  for (let i = 0; i < 14; i++) {
    const w = 0.16 + rngVidrio() * 0.24;
    const h = 0.16 + rngVidrio() * 0.26;
    const frag = mallaConAristas(new THREE.BoxGeometry(0.04, h, w), matVidrio, `frag_${i}`, 20);
    const z0 = (rngVidrio() - 0.5) * 1.4;
    const y0 = 1.15 + rngVidrio() * 0.95;
    frag.position.set(3.5, y0, z0);
    fragmentosGrupo.add(frag);
    fragmentos.push({
      malla: frag,
      y0,
      z0,
      vx: -(1.2 + rngVidrio() * 2.2),
      vy: 0.4 + rngVidrio() * 1.3,
      vz: (rngVidrio() - 0.5) * 1.6,
      rx: (rngVidrio() - 0.5) * 8,
      ry: (rngVidrio() - 0.5) * 8,
    });
  }

  // --- Interior del local: mostrador, caja registradora, estantería trasera y pared divisoria ---
  const mostrador = mallaConAristas(new THREE.BoxGeometry(2.6, 0.98, 0.72), matMostrador, 'mostrador');
  mostrador.position.set(-1.3, 0.61, 0.55);
  local.add(mostrador);

  const cajaReg = mallaConAristas(new THREE.BoxGeometry(0.46, 0.34, 0.4), matPizarra, 'caja_registradora');
  cajaReg.position.set(-1.6, 1.27, 0.55);
  local.add(cajaReg);

  // Estantería con productos coloridos en la pared izquierda
  const estante = mallaConAristas(new THREE.BoxGeometry(0.55, 2.0, 2.6), matMostrador, 'estante_tienda');
  estante.position.set(-3.05, 1.12, -0.6);
  local.add(estante);

  const coloresCajas = [0xe05a47, 0x3b82f6, 0xf59e0b, 0x22c55e, 0xa855f7];
  for (let fila = 0; fila < 3; fila++) {
    for (let col = 0; col < 4; col++) {
      const caja = mallaConAristas(
        new THREE.BoxGeometry(0.32, 0.28, 0.42),
        crearMaterialToon(coloresCajas[(fila * 4 + col) % coloresCajas.length]),
        `prod_${fila}_${col}`,
        30
      );
      caja.position.set(-2.98, 0.56 + fila * 0.58, -1.5 + col * 0.6);
      local.add(caja);
    }
  }

  // Muro divisorio interno (cuarto trasero de oficina/control)
  const muroOficina = mallaConAristas(new THREE.BoxGeometry(2.8, hMuro, 0.16), matPared, 'muro_oficina');
  muroOficina.position.set(1.9, hMuro / 2, -0.95);
  local.add(muroOficina);

  // --- Lluvia determinista (para beat 12 tormenta/apagón) ---
  const lluviaGrupo = new THREE.Group();
  lluviaGrupo.name = 'lluvia_tormenta';
  lluviaGrupo.visible = false;
  grupo.add(lluviaGrupo);

  const matGota = new THREE.MeshBasicMaterial({
    color: 0xcbe8ff,
    transparent: true,
    opacity: 0.65,
  });
  const geoGota = new THREE.CylinderGeometry(0.014, 0.014, 0.55, 4);
  const rngLluvia = crearAleatorio(4401);
  const gotas = [];
  for (let i = 0; i < 65; i++) {
    const g = new THREE.Mesh(geoGota, matGota);
    g.userData.excluirContorno = true;
    const x = (rngLluvia() - 0.5) * 14;
    const z = (rngLluvia() - 0.5) * 12;
    const fase = rngLluvia();
    g.position.set(x, 1 + fase * 8, z);
    g.rotation.z = 0.14;
    lluviaGrupo.add(g);
    gotas.push({ malla: g, x, z, fase, vel: 1.4 + rngLluvia() * 0.8 });
  }

  // API pública del entorno
  return {
    grupo,
    local,
    pivotePuerta,
    fijarAperturaPuerta(radianes) {
      pivotePuerta.rotation.y = radianes;
    },
    fijarRoturaVentana(factorRotura) {
      // factorRotura = 0 intacto, > 0 fragmentos volando hacia adentro
      const f = Math.max(0, Math.min(1, factorRotura));
      vidrioIntacto.visible = f <= 0.02;
      fragmentosGrupo.visible = f > 0.02;
      if (f > 0.02) {
        const t = f;
        for (const fr of fragmentos) {
          const y = Math.max(0.18, fr.y0 + fr.vy * t - 3.6 * t * t);
          fr.malla.position.set(3.5 + fr.vx * t, y, fr.z0 + fr.vz * t);
          fr.malla.rotation.set(fr.rx * t, fr.ry * t, fr.rx * 0.5 * t);
        }
      }
    },
    fijarLluvia(activa, tiempoSeg = 0) {
      lluviaGrupo.visible = !!activa;
      if (!activa) return;
      for (const gt of gotas) {
        const p = (gt.fase + tiempoSeg * gt.vel) % 1;
        const y = 8.5 - p * 8.4;
        gt.malla.position.set(gt.x - p * 0.9, y, gt.z);
      }
    },
  };
}
