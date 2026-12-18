// Prop 3D v2: Balanza de latón/madera (gráfico vs panadería) + Caja de chocolates 1972 (See's Candies, sin logos)
import * as THREE from 'three';
import { PALETA_BUFFETT, crearPiezaToon, crearPlacaCartel, sujetar, easeOutQuart } from './paleta.js';

export function crearBalanzaNegocio() {
  const grupo = new THREE.Group();
  grupo.name = 'balanza_negocio_real';

  // Base de madera y mástil de latón
  const base = crearPiezaToon(new THREE.CylinderGeometry(0.75, 0.92, 0.24, 20), PALETA_BUFFETT.maderaOscura);
  base.position.y = 0.12;
  grupo.add(base);

  const mastil = crearPiezaToon(new THREE.CylinderGeometry(0.11, 0.15, 2.2, 14), PALETA_BUFFETT.mostaza);
  mastil.position.y = 1.25;
  grupo.add(mastil);

  const remate = crearPiezaToon(new THREE.SphereGeometry(0.18, 16, 12), PALETA_BUFFETT.amarilloTitular);
  remate.position.y = 2.42;
  grupo.add(remate);

  // Brazo basculante
  const brazo = new THREE.Group();
  brazo.position.set(0, 2.25, 0);
  grupo.add(brazo);

  const barra = crearPiezaToon(new THREE.BoxGeometry(3.2, 0.14, 0.16), PALETA_BUFFETT.mostaza);
  brazo.add(barra);

  // Platillo izquierdo: pantallita diminuta con gráfico nervioso
  const platilloIzq = new THREE.Group();
  platilloIzq.position.set(-1.45, -0.75, 0);
  brazo.add(platilloIzq);

  const cuerdaIzq = crearPiezaToon(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 8), PALETA_BUFFETT.tinta);
  cuerdaIzq.position.y = 0.38;
  platilloIzq.add(cuerdaIzq);

  const discoIzq = crearPiezaToon(new THREE.CylinderGeometry(0.55, 0.42, 0.1, 18), PALETA_BUFFETT.papelSombra);
  platilloIzq.add(discoIzq);

  const pantallaMini = crearPiezaToon(new THREE.BoxGeometry(0.62, 0.44, 0.09), PALETA_BUFFETT.grisPantalla);
  pantallaMini.position.set(0, 0.30, 0);
  platilloIzq.add(pantallaMini);

  const barraRoja = crearPiezaToon(new THREE.BoxGeometry(0.12, 0.22, 0.11), PALETA_BUFFETT.rojoAlerta);
  barraRoja.position.set(-0.14, 0.28, 0.02);
  platilloIzq.add(barraRoja);

  const barraVerde = crearPiezaToon(new THREE.BoxGeometry(0.12, 0.14, 0.11), PALETA_BUFFETT.verdeDinero);
  barraVerde.position.set(0.12, 0.24, 0.02);
  platilloIzq.add(barraVerde);

  // Platillo derecho: panadería real pesada con techo de terracota
  const platilloDer = new THREE.Group();
  platilloDer.position.set(1.45, -0.75, 0);
  brazo.add(platilloDer);

  const cuerdaDer = crearPiezaToon(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 8), PALETA_BUFFETT.tinta);
  cuerdaDer.position.y = 0.38;
  platilloDer.add(cuerdaDer);

  const discoDer = crearPiezaToon(new THREE.CylinderGeometry(0.68, 0.54, 0.12, 18), PALETA_BUFFETT.mostazaLuz);
  platilloDer.add(discoDer);

  const casaPan = crearPiezaToon(new THREE.BoxGeometry(0.92, 0.68, 0.76), PALETA_BUFFETT.papelLuz);
  casaPan.position.set(0, 0.42, 0);
  platilloDer.add(casaPan);

  const techoPan = crearPiezaToon(new THREE.ConeGeometry(0.74, 0.45, 4), PALETA_BUFFETT.terracota);
  techoPan.rotation.y = Math.PI / 4;
  techoPan.position.set(0, 0.96, 0);
  platilloDer.add(techoPan);

  const puertaPan = crearPiezaToon(new THREE.BoxGeometry(0.24, 0.38, 0.06), PALETA_BUFFETT.maderaOscura);
  puertaPan.position.set(0, 0.26, 0.39);
  platilloDer.add(puertaPan);

  function actualizar(tLocal, { inclinacion = 0.0 } = {}) {
    const p = easeOutQuart(sujetar(inclinacion, 0, 1));
    const ang = -0.34 * p + Math.sin(tLocal * 3.0) * 0.02;
    brazo.rotation.z = ang;
    // Mantener platillos horizontales
    platilloIzq.rotation.z = -ang;
    platilloDer.rotation.z = -ang;
  }

  return { grupo, actualizar };
}

/**
 * Prop Anexo D (L4): Caja de chocolates artesanal 1972 (See's Candies sin logos) + monedas acumuladas.
 */
export function crearChocolateria1972() {
  const grupo = new THREE.Group();
  grupo.name = 'chocolateria_1972';

  // Caja blanca y negra elegante estilo clásico
  const cajaBase = crearPiezaToon(new THREE.BoxGeometry(2.1, 0.68, 1.45), PALETA_BUFFETT.papelLuz);
  cajaBase.position.y = 0.34;
  grupo.add(cajaBase);

  const cintaH = crearPiezaToon(new THREE.BoxGeometry(2.16, 0.14, 0.22), PALETA_BUFFETT.amarilloTitular);
  cintaH.position.y = 0.69;
  grupo.add(cintaH);

  const cintaV = crearPiezaToon(new THREE.BoxGeometry(0.22, 0.14, 1.50), PALETA_BUFFETT.amarilloTitular);
  cintaV.position.y = 0.69;
  grupo.add(cintaV);

  // Tapa que se abre revelando bombones
  const tapa = new THREE.Group();
  tapa.position.set(0, 0.68, -0.72);
  const tapaMesh = crearPiezaToon(new THREE.BoxGeometry(2.18, 0.16, 1.52), PALETA_BUFFETT.tinta);
  tapaMesh.position.set(0, 0.08, 0.72);
  tapa.add(tapaMesh);
  grupo.add(tapa);

  // 8 bombones dentro
  for (let r = 0; r < 2; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      const bombon = crearPiezaToon(
        new THREE.CylinderGeometry(0.16, 0.19, 0.18, 12),
        (r + c) % 2 === 0 ? PALETA_BUFFETT.chocolate : PALETA_BUFFETT.maderaOscura
      );
      bombon.position.set(-0.68 + c * 0.45, 0.72, -0.26 + r * 0.52);
      grupo.add(bombon);
    }
  }

  // Cartel 1972
  const cartel = crearPlacaCartel('1972', {
    ancho: 1.45,
    alto: 0.62,
    fondoHex: '#FFD23F',
    textoHex: '#14161A',
    subtexto: 'CHOCOLATERÍA',
    tamFuente: 82,
  });
  cartel.position.set(0, 1.72, -0.45);
  grupo.add(cartel);

  // Pilas de monedas doradas que crecen al lado
  const pilas = [];
  for (let i = 0; i < 6; i += 1) {
    const moneda = crearPiezaToon(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 18), PALETA_BUFFETT.amarilloTitular);
    moneda.position.set(1.55, 0.08 + i * 0.14, 0.25);
    grupo.add(moneda);
    pilas.push(moneda);
  }

  function actualizar(tLocal, { abrirTapa = 0.0, monedas = 0.0 } = {}) {
    tapa.rotation.x = -easeOutQuart(sujetar(abrirTapa, 0, 1)) * 1.15;
    cartel.rotation.z = Math.sin(tLocal * 2.5) * 0.03;
    const nMon = monedas * pilas.length;
    for (let i = 0; i < pilas.length; i += 1) {
      const vis = sujetar(nMon - i, 0, 1);
      pilas[i].visible = vis > 0.02;
      pilas[i].scale.setScalar(Math.max(0.001, easeOutQuart(vis)));
    }
  }

  return { grupo, actualizar };
}
