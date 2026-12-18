// Prop 6: Colina nevada con carteles de edad (11, 30, 50 AÑOS, 80+) y bola de nieve exponencial
import * as THREE from 'three';
import { PALETA_BUFFETT, crearPiezaToon, crearPlacaCartel, sujetar } from './paleta.js';

export function crearColinaNieve() {
  const grupo = new THREE.Group();
  grupo.name = 'prop_colina_nieve';

  // Función exacta de la superficie de la colina para x en [-2.7, +2.7]
  // Empieza alta a la izquierda (-2.5, y=2.65) y baja suavemente a la derecha (+2.6, y=0.25)
  function alturaEnX(x) {
    const u = sujetar((x + 2.7) / 5.4, 0, 1);
    return 0.22 + 2.45 * Math.pow(1 - u, 1.38);
  }

  // Perfil extruido de la base rocosa azul (#4A7BA7) + capa superior de nieve (#FFFBF2)
  const formaRoca = new THREE.Shape();
  formaRoca.moveTo(-2.7, 0);
  for (let i = 0; i <= 24; i++) {
    const x = -2.7 + (5.4 * i) / 24;
    formaRoca.lineTo(x, alturaEnX(x) - 0.16);
  }
  formaRoca.lineTo(2.7, 0);
  formaRoca.closePath();

  const geoRoca = new THREE.ExtrudeGeometry(formaRoca, { depth: 2.1, bevelEnabled: false });
  geoRoca.translate(0, 0, -1.05);
  const roca = crearPiezaToon(geoRoca, PALETA_BUFFETT.azulInvierno, {
    nombre: 'base_rocosa_colina',
  });
  grupo.add(roca);

  const formaNieve = new THREE.Shape();
  formaNieve.moveTo(-2.7, alturaEnX(-2.7) - 0.18);
  for (let i = 0; i <= 24; i++) {
    const x = -2.7 + (5.4 * i) / 24;
    formaNieve.lineTo(x, alturaEnX(x));
  }
  for (let i = 24; i >= 0; i--) {
    const x = -2.7 + (5.4 * i) / 24;
    formaNieve.lineTo(x, Math.max(0.02, alturaEnX(x) - 0.19));
  }
  formaNieve.closePath();

  const geoNieve = new THREE.ExtrudeGeometry(formaNieve, { depth: 2.22, bevelEnabled: false });
  geoNieve.translate(0, 0, -1.11);
  const capaNieve = crearPiezaToon(geoNieve, PALETA_BUFFETT.papelLuz, {
    nombre: 'capa_nieve_colina',
  });
  grupo.add(capaNieve);

  // 4 cartelitos de edad clavados en la parte trasera de la pendiente
  const hitos = [
    { texto: '11', x: -2.2, dorado: false },
    { texto: '30', x: -0.9, dorado: false },
    { texto: '50 AÑOS', x: 0.45, dorado: true },
    { texto: '80+', x: 2.05, dorado: false },
  ];
  const carteles = [];
  for (const h of hitos) {
    const gCartel = new THREE.Group();
    const yBase = alturaEnX(h.x);
    gCartel.position.set(h.x, yBase, -0.75);

    const palo = crearPiezaToon(
      new THREE.CylinderGeometry(0.035, 0.045, 0.65, 8),
      PALETA_BUFFETT.maderaOscura
    );
    palo.position.y = 0.30;
    gCartel.add(palo);

    const placa = crearPlacaCartel(h.texto, {
      ancho: h.dorado ? 1.05 : 0.62,
      alto: h.dorado ? 0.44 : 0.36,
      grosor: 0.06,
      fondoHex: h.dorado ? '#E0A43B' : '#FFFBF2',
      textoHex: '#1A1B1E',
      tamFuente: h.dorado ? 72 : 90,
    });
    placa.position.y = 0.72;
    gCartel.add(placa);

    grupo.add(gCartel);
    carteles.push({ grupo: gCartel, dorado: h.dorado, x: h.x });
  }

  // Bola de nieve facetada escalable dinámicamente
  const grupoBola = new THREE.Group();
  const bola = crearPiezaToon(
    new THREE.IcosahedronGeometry(0.22, 1),
    PALETA_BUFFETT.papelLuz,
    { nombre: 'bola_de_nieve' }
  );
  grupoBola.add(bola);
  grupo.add(grupoBola);

  const posBola = new THREE.Vector3();
  let radioActual = 0.1;

  function actualizar(t, estado = {}) {
    const { progresoBajada = 0 } = estado;
    const p = sujetar(progresoBajada, 0, 1);

    const x = -2.35 + p * 4.55;
    const escala = 0.35 + 4.2 * Math.pow(p, 2.8);
    radioActual = 0.22 * escala;
    const ySup = alturaEnX(x);

    posBola.set(x, ySup + radioActual * 0.92, 0.15);
    grupoBola.position.copy(posBola);
    grupoBola.scale.setScalar(escala);
    bola.rotation.z = -p * Math.PI * 10;
    bola.rotation.x = p * 2.2;

    // Resaltar el cartel dorado de 50 AÑOS cuando la bola lo cruza
    for (const c of carteles) {
      if (c.dorado) {
        const cerca = x > c.x - 0.35 ? 1 : 0;
        const pulso = cerca ? 1.12 + Math.sin(t * 7) * 0.05 : 1.0;
        c.grupo.scale.setScalar(pulso);
      }
    }
  }

  function obtenerEstadoBola() {
    return { pos: posBola, radio: radioActual };
  }

  return { grupo, actualizar, obtenerEstadoBola };
}
