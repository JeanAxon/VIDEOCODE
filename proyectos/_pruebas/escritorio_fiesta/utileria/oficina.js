import * as THREE from 'three';
import {
  crearAleatorio,
  crearMaterialToon,
  agregarAristasNegras,
} from '@motor/materiales.js';
import { crearTexturaMadera } from '@libreria/madera.js';

/**
 * Crea un entorno de oficina en esquina tipo diorama limpio (sin techo)
 * para cámara ortográfica: piso de duela cálida clara, dos paredes en L,
 * zócalo, ventana con vista de cielo/noche, cuadro minimalista y planta toon.
 *
 * @param {object} [opciones]
 * @param {number} [opciones.semilla=404]
 * @returns {{ grupo: THREE.Group, cambiarModoFiesta: (activo: boolean) => void }}
 */
export function crearEntornoOficina({ semilla = 404 } = {}) {
  const rng = crearAleatorio(semilla);
  const grupo = new THREE.Group();
  grupo.name = 'entorno_oficina';

  const tamanoPiso = 7.4;
  const mitadPiso = tamanoPiso / 2; // 3.7
  const grosorPiso = 0.24;
  const grosorPared = 0.24;
  const alturaPared = 5.0;
  const caraParedInterior = -mitadPiso + grosorPared; // -3.46

  // 1. Piso de duela cálida clara (tope exactamente en y = 0)
  const texturaDuela = crearTexturaMadera({
    ancho: 1024,
    alto: 512,
    semilla: Math.floor(semilla + 17),
    colorBase: 0xd8b890,
    colorVeta: 0xbf9768,
    colorVetaSuave: 0xe6cca8,
  });
  texturaDuela.wrapS = THREE.RepeatWrapping;
  texturaDuela.wrapT = THREE.RepeatWrapping;
  texturaDuela.repeat.set(3, 5);

  const matPiso = crearMaterialToon(0xffffff, texturaDuela);
  const piso = new THREE.Mesh(
    new THREE.BoxGeometry(tamanoPiso, grosorPiso, tamanoPiso),
    matPiso
  );
  piso.name = 'piso_duela';
  piso.position.set(0, -grosorPiso / 2, 0);
  piso.receiveShadow = true;
  agregarAristasNegras(piso, { anguloUmbral: 30, opacidad: 0.75 });
  grupo.add(piso);

  // Líneas sutiles de tablones de duela sobre el piso (sin ruido de bordes)
  const matJuntaDuela = crearMaterialToon(0xb99264);
  const numTablones = 9;
  const pasoTablon = (tamanoPiso - grosorPared) / numTablones;
  for (let i = 1; i < numTablones; i++) {
    const zPos = caraParedInterior + i * pasoTablon;
    const junta = new THREE.Mesh(
      new THREE.BoxGeometry(tamanoPiso - grosorPared - 0.04, 0.004, 0.016),
      matJuntaDuela
    );
    junta.position.set(grosorPared / 2, 0.002, zPos);
    junta.receiveShadow = true;
    grupo.add(junta);
  }

  // 2. Dos paredes en L (beige/gris suave mate, sin techo)
  const matParedFondo = crearMaterialToon(0xe6dfd3);
  const matParedIzq = crearMaterialToon(0xdcd4c6);

  const paredFondo = new THREE.Mesh(
    new THREE.BoxGeometry(tamanoPiso, alturaPared, grosorPared),
    matParedFondo
  );
  paredFondo.name = 'pared_fondo';
  paredFondo.position.set(0, alturaPared / 2, -mitadPiso + grosorPared / 2);
  paredFondo.receiveShadow = true;
  paredFondo.castShadow = true;
  agregarAristasNegras(paredFondo, { anguloUmbral: 30, opacidad: 0.85 });
  grupo.add(paredFondo);

  const paredIzq = new THREE.Mesh(
    new THREE.BoxGeometry(grosorPared, alturaPared, tamanoPiso - grosorPared),
    matParedIzq
  );
  paredIzq.name = 'pared_izquierda';
  paredIzq.position.set(
    -mitadPiso + grosorPared / 2,
    alturaPared / 2,
    grosorPared / 2
  );
  paredIzq.receiveShadow = true;
  paredIzq.castShadow = true;
  agregarAristasNegras(paredIzq, { anguloUmbral: 30, opacidad: 0.85 });
  grupo.add(paredIzq);

  // 3. Zócalo limpio en ambas paredes
  const matZocalo = crearMaterialToon(0xf2eee6);
  const alturaZocalo = 0.22;
  const grosorZocalo = 0.055;
  const largoZocalo = tamanoPiso - grosorPared;

  const zocaloFondo = new THREE.Mesh(
    new THREE.BoxGeometry(largoZocalo, alturaZocalo, grosorZocalo),
    matZocalo
  );
  zocaloFondo.position.set(
    grosorPared / 2,
    alturaZocalo / 2,
    caraParedInterior + grosorZocalo / 2
  );
  zocaloFondo.receiveShadow = true;
  agregarAristasNegras(zocaloFondo, { anguloUmbral: 28, opacidad: 0.75 });
  grupo.add(zocaloFondo);

  const zocaloIzq = new THREE.Mesh(
    new THREE.BoxGeometry(grosorZocalo, alturaZocalo, largoZocalo),
    matZocalo
  );
  zocaloIzq.position.set(
    caraParedInterior + grosorZocalo / 2,
    alturaZocalo / 2,
    grosorPared / 2
  );
  zocaloIzq.receiveShadow = true;
  agregarAristasNegras(zocaloIzq, { anguloUmbral: 28, opacidad: 0.75 });
  grupo.add(zocaloIzq);

  // 4. Ventana con marco y vista de cielo / noche (en pared de fondo)
  const grupoVentana = new THREE.Group();
  grupoVentana.name = 'ventana_oficina';
  grupoVentana.position.set(0.95, 2.75, caraParedInterior + 0.015);
  grupo.add(grupoVentana);

  const anchoVentana = 2.25;
  const altoVentana = 1.85;
  const marcoGrosor = 0.11;
  const marcoFondo = 0.12;

  const colorCieloDia = new THREE.Color(0x8ec1e6);
  const colorCieloNoche = new THREE.Color(0x0b1636);

  const matCieloVentana = new THREE.MeshBasicMaterial({
    color: colorCieloDia.clone(),
  });
  const planoCielo = new THREE.Mesh(
    new THREE.PlaneGeometry(anchoVentana - marcoGrosor, altoVentana - marcoGrosor),
    matCieloVentana
  );
  planoCielo.position.set(0, 0, 0.01);
  grupoVentana.add(planoCielo);

  // Nubes estilizadas (visibles de día)
  const grupoNubes = new THREE.Group();
  const matNube = new THREE.MeshBasicMaterial({ color: 0xf7fbff });
  const datosNubes = [
    { x: -0.46, y: 0.32, s: 1.0 },
    { x: 0.44, y: -0.1, s: 0.82 },
  ];
  for (const n of datosNubes) {
    const nube = new THREE.Group();
    nube.position.set(n.x, n.y, 0.02);
    nube.scale.setScalar(n.s);

    const b1 = new THREE.Mesh(new THREE.CircleGeometry(0.18, 16), matNube);
    const b2 = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), matNube);
    b2.position.set(-0.15, -0.04, 0);
    const b3 = new THREE.Mesh(new THREE.CircleGeometry(0.13, 16), matNube);
    b3.position.set(0.16, -0.05, 0);
    const base = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.14), matNube);
    base.position.set(0, -0.11, 0);

    nube.add(b1, b2, b3, base);
    grupoNubes.add(nube);
  }
  grupoVentana.add(grupoNubes);

  // Estrellas y luna (visibles en modo fiesta / noche)
  const grupoNoche = new THREE.Group();
  grupoNoche.visible = false;
  const matEstrella = new THREE.MeshBasicMaterial({ color: 0xfff4c2 });
  for (let i = 0; i < 16; i++) {
    const sx = (rng() - 0.5) * (anchoVentana - 0.42);
    const sy = (rng() - 0.5) * (altoVentana - 0.42);
    const radioEstrella = 0.018 + rng() * 0.022;
    const estrella = new THREE.Mesh(
      new THREE.CircleGeometry(radioEstrella, 5),
      matEstrella
    );
    estrella.position.set(sx, sy, 0.022);
    grupoNoche.add(estrella);
  }
  const luna = new THREE.Mesh(
    new THREE.CircleGeometry(0.16, 20),
    new THREE.MeshBasicMaterial({ color: 0xfef3b5 })
  );
  luna.position.set(0.55, 0.42, 0.025);
  grupoNoche.add(luna);
  grupoVentana.add(grupoNoche);

  // Marco y travesaños de la ventana
  const matMarcoVentana = crearMaterialToon(0xf4f1ea);
  const piezasMarco = [
    // Superior e inferior
    { w: anchoVentana, h: marcoGrosor, d: marcoFondo, x: 0, y: altoVentana / 2 - marcoGrosor / 2, z: marcoFondo / 2 },
    { w: anchoVentana, h: marcoGrosor, d: marcoFondo, x: 0, y: -altoVentana / 2 + marcoGrosor / 2, z: marcoFondo / 2 },
    // Laterales
    { w: marcoGrosor, h: altoVentana - marcoGrosor * 2, d: marcoFondo, x: -anchoVentana / 2 + marcoGrosor / 2, y: 0, z: marcoFondo / 2 },
    { w: marcoGrosor, h: altoVentana - marcoGrosor * 2, d: marcoFondo, x: anchoVentana / 2 - marcoGrosor / 2, y: 0, z: marcoFondo / 2 },
    // Cruz central (parteluces)
    { w: 0.055, h: altoVentana - marcoGrosor * 2, d: 0.06, x: 0, y: 0, z: 0.05 },
    { w: anchoVentana - marcoGrosor * 2, h: 0.055, d: 0.06, x: 0, y: 0.06, z: 0.05 },
    // Alféizar inferior saliente
    { w: anchoVentana + 0.16, h: 0.08, d: 0.22, x: 0, y: -altoVentana / 2 - 0.02, z: 0.09 },
  ];

  for (const p of piezasMarco) {
    const malla = new THREE.Mesh(new THREE.BoxGeometry(p.w, p.h, p.d), matMarcoVentana);
    malla.position.set(p.x, p.y, p.z);
    malla.castShadow = true;
    malla.receiveShadow = true;
    agregarAristasNegras(malla, { anguloUmbral: 25 });
    grupoVentana.add(malla);
  }

  // 5. Cuadro minimalista en la pared izquierda
  const grupoCuadro = new THREE.Group();
  grupoCuadro.name = 'cuadro_minimalista';
  grupoCuadro.position.set(caraParedInterior + 0.035, 2.75, -0.25);
  grupoCuadro.rotation.y = Math.PI / 2;
  grupo.add(grupoCuadro);

  const anchoCuadro = 1.28;
  const altoCuadro = 1.62;
  const matMarcoCuadro = crearMaterialToon(0x28282b);
  const marcoCuadro = new THREE.Mesh(
    new THREE.BoxGeometry(anchoCuadro, altoCuadro, 0.06),
    matMarcoCuadro
  );
  marcoCuadro.castShadow = true;
  marcoCuadro.receiveShadow = true;
  agregarAristasNegras(marcoCuadro, { anguloUmbral: 25 });
  grupoCuadro.add(marcoCuadro);

  const lienzo = new THREE.Mesh(
    new THREE.PlaneGeometry(anchoCuadro - 0.14, altoCuadro - 0.14),
    crearMaterialToon(0xf7f2e8)
  );
  lienzo.position.z = 0.032;
  grupoCuadro.add(lienzo);

  // Composición geométrica minimalista dentro del lienzo
  const arco = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.72),
    crearMaterialToon(0x2a5b6a)
  );
  arco.position.set(-0.18, -0.16, 0.036);
  grupoCuadro.add(arco);

  const circulo = new THREE.Mesh(
    new THREE.CircleGeometry(0.24, 24),
    crearMaterialToon(0xd96b43)
  );
  circulo.position.set(0.17, 0.24, 0.039);
  grupoCuadro.add(circulo);

  const acento = new THREE.Mesh(
    new THREE.CircleGeometry(0.11, 20),
    crearMaterialToon(0xe3b23c)
  );
  acento.position.set(0.22, -0.34, 0.041);
  grupoCuadro.add(acento);

  // 6. Maceta con planta toon en la esquina interior
  const grupoPlanta = new THREE.Group();
  grupoPlanta.name = 'maceta_planta';
  grupoPlanta.position.set(caraParedInterior + 0.78, 0, caraParedInterior + 0.78);
  grupo.add(grupoPlanta);

  const matMaceta = crearMaterialToon(0xc86d4b);
  const cuerpoMaceta = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.23, 0.56, 16),
    matMaceta
  );
  cuerpoMaceta.position.y = 0.28;
  cuerpoMaceta.castShadow = true;
  cuerpoMaceta.receiveShadow = true;
  agregarAristasNegras(cuerpoMaceta, { anguloUmbral: 28 });
  grupoPlanta.add(cuerpoMaceta);

  const bordeMaceta = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.34, 0.09, 16),
    crearMaterialToon(0xd67c5a)
  );
  bordeMaceta.position.y = 0.54;
  bordeMaceta.castShadow = true;
  agregarAristasNegras(bordeMaceta, { anguloUmbral: 28 });
  grupoPlanta.add(bordeMaceta);

  const tierra = new THREE.Mesh(
    new THREE.CylinderGeometry(0.30, 0.30, 0.04, 16),
    crearMaterialToon(0x4a3525)
  );
  tierra.position.y = 0.55;
  grupoPlanta.add(tierra);

  // Hojas estilizadas toon con distribución determinista
  const paletaHojas = [0x4c8c50, 0x5ea35c, 0x3b7242];
  const matTallo = crearMaterialToon(0x3a6b3e);
  const cantidadHojas = 8;

  for (let i = 0; i < cantidadHojas; i++) {
    const angulo = (i / cantidadHojas) * Math.PI * 2 + (rng() - 0.5) * 0.35;
    const alturaTallo = 0.55 + rng() * 0.52;
    const inclinacion = 0.24 + rng() * 0.36;

    const pivoteHoja = new THREE.Group();
    pivoteHoja.position.set(0, 0.54, 0);
    pivoteHoja.rotation.y = angulo;
    pivoteHoja.rotation.z = inclinacion;

    const tallo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.022, alturaTallo, 8),
      matTallo
    );
    tallo.position.y = alturaTallo / 2;
    tallo.castShadow = true;
    pivoteHoja.add(tallo);

    const matHoja = crearMaterialToon(paletaHojas[i % paletaHojas.length]);
    const hoja = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), matHoja);
    hoja.scale.set(0.85, 1.35, 0.22);
    hoja.position.set(0, alturaTallo + 0.12, 0);
    hoja.rotation.x = 0.38;
    hoja.castShadow = true;
    hoja.receiveShadow = true;
    agregarAristasNegras(hoja, { anguloUmbral: 32, opacidad: 0.65 });
    pivoteHoja.add(hoja);

    grupoPlanta.add(pivoteHoja);
  }

  /**
   * Alterna la ventana entre luz de día y noche azul profundo para el modo fiesta.
   * @param {boolean} activo
   */
  function cambiarModoFiesta(activo) {
    const esFiesta = Boolean(activo);
    matCieloVentana.color.copy(esFiesta ? colorCieloNoche : colorCieloDia);
    grupoNubes.visible = !esFiesta;
    grupoNoche.visible = esFiesta;
  }

  return {
    grupo,
    cambiarModoFiesta,
  };
}
