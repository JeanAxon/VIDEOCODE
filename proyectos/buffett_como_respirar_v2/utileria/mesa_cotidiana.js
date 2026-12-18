// Prop 5: Mesa cotidiana donde se empuja la caja confusa y aterrizan chocolate, botella y cartera
import * as THREE from 'three';
import { PALETA_BUFFETT, crearPiezaToon, crearPlacaCartel, sujetar } from './paleta.js';

function crearChocolate() {
  const grupo = new THREE.Group();
  // Envoltura mostaza en la mitad inferior
  const envoltura = crearPiezaToon(
    new THREE.BoxGeometry(0.62, 0.14, 0.56),
    PALETA_BUFFETT.mostaza
  );
  envoltura.position.set(0, 0.07, 0.22);
  grupo.add(envoltura);

  // Tableta marrón asomando arriba
  const baseChoc = crearPiezaToon(
    new THREE.BoxGeometry(0.56, 0.11, 0.48),
    PALETA_BUFFETT.chocolate
  );
  baseChoc.position.set(0, 0.06, -0.22);
  grupo.add(baseChoc);

  // Cuadrícula de 6 cuadritos en relieve
  for (let ix = -1; ix <= 1; ix++) {
    for (let iz = 0; iz <= 1; iz++) {
      const cuadro = crearPiezaToon(
        new THREE.BoxGeometry(0.15, 0.045, 0.17),
        PALETA_BUFFETT.chocolate,
        { conAristas: false }
      );
      cuadro.position.set(ix * 0.17, 0.13, -0.13 - iz * 0.19);
      grupo.add(cuadro);
    }
  }
  return grupo;
}

function crearBotellaSimple() {
  const grupo = new THREE.Group();
  const puntos = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.20, 0.0),
    new THREE.Vector2(0.21, 0.45),
    new THREE.Vector2(0.14, 0.72),
    new THREE.Vector2(0.09, 0.92),
    new THREE.Vector2(0.09, 1.04),
    new THREE.Vector2(0.0, 1.04),
  ];
  const vidrio = crearPiezaToon(
    new THREE.LatheGeometry(puntos, 16),
    PALETA_BUFFETT.verdeArbol,
    { anguloAristas: 32 }
  );
  grupo.add(vidrio);

  const etiqueta = crearPiezaToon(
    new THREE.CylinderGeometry(0.215, 0.215, 0.22, 16),
    PALETA_BUFFETT.terracota,
    { conAristas: false }
  );
  etiqueta.position.y = 0.38;
  grupo.add(etiqueta);

  const tapa = crearPiezaToon(
    new THREE.CylinderGeometry(0.10, 0.10, 0.06, 12),
    PALETA_BUFFETT.mostazaLuz
  );
  tapa.position.y = 1.06;
  grupo.add(tapa);
  return grupo;
}

function crearCarteraCuero() {
  const grupo = new THREE.Group();
  const cuerpo = crearPiezaToon(
    new THREE.BoxGeometry(0.68, 0.18, 0.48),
    PALETA_BUFFETT.cuero
  );
  cuerpo.position.y = 0.09;
  grupo.add(cuerpo);

  // Billete verde asomando por arriba
  const billete = crearPiezaToon(
    new THREE.BoxGeometry(0.54, 0.04, 0.32),
    PALETA_BUFFETT.verdeArbol
  );
  billete.position.set(0.04, 0.17, -0.06);
  billete.rotation.y = 0.14;
  grupo.add(billete);

  // Broche dorado
  const broche = crearPiezaToon(
    new THREE.BoxGeometry(0.14, 0.06, 0.18),
    PALETA_BUFFETT.mostazaLuz
  );
  broche.position.set(0, 0.14, 0.22);
  grupo.add(broche);

  return grupo;
}

export function crearMesaCotidiana() {
  const grupo = new THREE.Group();
  grupo.name = 'prop_mesa_cotidiana';

  // Mesa de madera apoyada en y = 0 (superficie superior en y = 0.96)
  const alturaSuperficie = 0.96;
  const tablero = crearPiezaToon(
    new THREE.BoxGeometry(3.8, 0.22, 2.3),
    PALETA_BUFFETT.madera,
    { nombre: 'tablero_mesa_cotidiana' }
  );
  tablero.position.y = alturaSuperficie - 0.11;
  grupo.add(tablero);

  // 4 patas de madera
  const posPatas = [
    [-1.65, -0.92],
    [1.65, -0.92],
    [-1.65, 0.92],
    [1.65, 0.92],
  ];
  for (const [px, pz] of posPatas) {
    const pata = crearPiezaToon(
      new THREE.BoxGeometry(0.18, alturaSuperficie - 0.22, 0.18),
      PALETA_BUFFETT.maderaOscura
    );
    pata.position.set(px, (alturaSuperficie - 0.22) / 2, pz);
    grupo.add(pata);
  }

  // Caja negra confusa con 3 aros torcidos y gran signo "?" rojo
  const grupoCajaConfusa = new THREE.Group();
  grupoCajaConfusa.position.set(0, alturaSuperficie, 0);
  grupo.add(grupoCajaConfusa);

  const cuboNegro = crearPiezaToon(
    new THREE.BoxGeometry(1.06, 1.06, 1.06),
    PALETA_BUFFETT.tinta,
    { nombre: 'caja_confusa' }
  );
  cuboNegro.position.y = 0.53;
  grupoCajaConfusa.add(cuboNegro);

  const aros = [];
  const inclinaciones = [
    [0.5, 0.2, 0.4],
    [-0.6, 0.5, -0.3],
    [0.2, -0.7, 0.8],
  ];
  for (let i = 0; i < 3; i++) {
    const aro = crearPiezaToon(
      new THREE.TorusGeometry(0.74 + i * 0.05, 0.045, 8, 22),
      i === 1 ? PALETA_BUFFETT.terracota : PALETA_BUFFETT.grisPantalla
    );
    aro.position.y = 0.55;
    aro.rotation.set(inclinaciones[i][0], inclinaciones[i][1], inclinaciones[i][2]);
    grupoCajaConfusa.add(aro);
    aros.push(aro);
  }

  const placaInterrogacion = crearPlacaCartel('?', {
    ancho: 0.62,
    alto: 0.62,
    grosor: 0.08,
    fondoHex: '#D45542',
    textoHex: '#FFFBF2',
    tamFuente: 120,
  });
  placaInterrogacion.position.set(0, 0.55, 0.56);
  grupoCajaConfusa.add(placaInterrogacion);

  // 3 objetos cotidianos claros
  const chocolate = crearChocolate();
  const botella = crearBotellaSimple();
  const cartera = crearCarteraCuero();

  const objetosClaros = [
    { malla: chocolate, x: -1.05, z: 0.15 },
    { malla: botella, x: 0.0, z: -0.10 },
    { malla: cartera, x: 1.05, z: 0.18 },
  ];

  for (const obj of objetosClaros) {
    obj.malla.position.set(obj.x, alturaSuperficie, obj.z);
    obj.malla.visible = false;
    grupo.add(obj.malla);
  }

  function actualizar(t, estado = {}) {
    const {
      empujarCaja = 0, // 0..1
      mostrarClaros = 0, // 0..1
    } = estado;

    // Caja confusa vibra antes de ser empujada fuera del borde izquierdo
    const pe = sujetar(empujarCaja, 0, 1);
    if (pe >= 1) {
      grupoCajaConfusa.visible = false;
    } else {
      grupoCajaConfusa.visible = true;
      const vib = pe < 0.05 ? Math.sin(t * 36) * 0.05 : 0;
      const xEmpuje = -pe * 3.8;
      const caida = pe > 0.52 ? Math.pow((pe - 0.52) / 0.48, 2) * 2.4 : 0;
      grupoCajaConfusa.position.set(xEmpuje + vib, alturaSuperficie - caida, 0);
      grupoCajaConfusa.rotation.z = pe > 0.48 ? (pe - 0.48) * 2.2 : vib * 1.4;
      for (let i = 0; i < aros.length; i++) {
        aros[i].rotation.z = inclinaciones[i][2] + t * (1.8 + i * 0.6);
      }
    }

    // 3 objetos claros aterrizan 1-2-3 con peso firme
    for (let i = 0; i < objetosClaros.length; i++) {
      const obj = objetosClaros[i];
      const p = sujetar((mostrarClaros - i * 0.25) / 0.45, 0, 1);
      if (p <= 0.01) {
        obj.malla.visible = false;
      } else {
        obj.malla.visible = true;
        const caidaY = (1 - p) * (1 - p) * 2.2;
        const rebote = p > 0.8 ? Math.sin(((p - 0.8) / 0.2) * Math.PI) * 0.1 : 0;
        obj.malla.position.set(obj.x, alturaSuperficie + caidaY + rebote, obj.z);
        obj.malla.scale.setScalar(Math.min(1, p * 2.2));
      }
    }
  }

  return { grupo, alturaSuperficie, actualizar };
}
