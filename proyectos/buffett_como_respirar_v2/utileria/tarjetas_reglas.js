// Prop 3D v2: 4 tarjetas de papel kraft en cuadrícula 2x2 con candado interactivo en la tarjeta 4
import * as THREE from 'three';
import { PALETA_BUFFETT, crearPiezaToon, crearPlacaCartel, sujetar, easeOutQuart } from './paleta.js';

export function crearTarjetasReglas() {
  const grupo = new THREE.Group();
  grupo.name = 'tarjetas_4_reglas';

  const specs = [
    {
      num: 'REGLA 1',
      sub: 'PANADERÍA',
      fondo: '#F2B33D',
      texto: '#14161A',
      pos: { x: -1.18, y: 2.35, z: 0 },
    },
    {
      num: 'REGLA 2',
      sub: 'VECINO',
      fondo: '#1FA463',
      texto: '#FFFFFF',
      pos: { x: 1.18, y: 2.35, z: 0 },
    },
    {
      num: 'REGLA 3',
      sub: 'LO QUE ENTIENDES',
      fondo: '#3B6EA5',
      texto: '#FFFFFF',
      pos: { x: -1.18, y: 0.65, z: 0 },
    },
    {
      num: 'REGLA 4',
      sub: '???',
      fondo: '#23262E',
      texto: '#E5372B',
      pos: { x: 1.18, y: 0.65, z: 0 },
    },
  ];

  const tarjetas = specs.map((sp, i) => {
    const pivote = new THREE.Group();
    const placa = crearPlacaCartel(sp.num, {
      ancho: 2.05,
      alto: 1.48,
      grosor: 0.14,
      fondoHex: sp.fondo,
      textoHex: sp.texto,
      bordeHex: '#14161A',
      subtexto: sp.sub,
      tamFuente: 82,
      colorCanto: PALETA_BUFFETT.papelSombra,
    });
    pivote.add(placa);

    // Marco interior decorativo superior
    const pin = crearPiezaToon(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 14), PALETA_BUFFETT.amarilloTitular);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(0, 0.62, 0.08);
    pivote.add(pin);

    pivote.position.set(sp.pos.x, sp.pos.y, sp.pos.z);
    grupo.add(pivote);
    return { pivote, base: sp.pos, indice: i };
  });

  // Candado 3D opaco sobre la Tarjeta 4
  const candado = new THREE.Group();
  const cuerpoCandado = crearPiezaToon(new THREE.BoxGeometry(0.68, 0.56, 0.24), PALETA_BUFFETT.amarilloTitular);
  cuerpoCandado.position.set(0, -0.14, 0.18);
  candado.add(cuerpoCandado);

  const cerradura = crearPiezaToon(new THREE.CylinderGeometry(0.07, 0.09, 0.28, 12), PALETA_BUFFETT.tinta);
  cerradura.rotation.x = Math.PI / 2;
  cerradura.position.set(0, -0.14, 0.19);
  candado.add(cerradura);

  const arcoCandado = new THREE.Group();
  const arcoMesh = crearPiezaToon(
    new THREE.TorusGeometry(0.22, 0.065, 10, 20, Math.PI),
    PALETA_BUFFETT.papelSombra
  );
  arcoCandado.add(arcoMesh);
  arcoCandado.position.set(0, 0.12, 0.18);
  candado.add(arcoCandado);

  // Aro rojo pulsante de alerta alrededor del candado
  const aroAlerta = crearPiezaToon(new THREE.TorusGeometry(0.66, 0.055, 10, 28), PALETA_BUFFETT.rojoAlerta);
  aroAlerta.position.set(0, -0.02, 0.12);
  candado.add(aroAlerta);

  // Llave dorada que abre el candado en L7
  const llave = new THREE.Group();
  const anilloLlave = crearPiezaToon(new THREE.TorusGeometry(0.18, 0.05, 8, 18), PALETA_BUFFETT.amarilloTitular);
  anilloLlave.position.x = -0.34;
  llave.add(anilloLlave);
  const cuerpoLlave = crearPiezaToon(new THREE.BoxGeometry(0.45, 0.08, 0.06), PALETA_BUFFETT.amarilloTitular);
  llave.add(cuerpoLlave);
  const diente = crearPiezaToon(new THREE.BoxGeometry(0.08, 0.14, 0.06), PALETA_BUFFETT.amarilloTitular);
  diente.position.set(0.16, -0.08, 0);
  llave.add(diente);
  llave.position.set(0.95, -0.14, 0.34);
  llave.visible = false;
  candado.add(llave);

  tarjetas[3].pivote.add(candado);

  // Placa revelada de Regla 4 (se muestra al abrir el candado)
  const placa4Revelada = crearPlacaCartel('REGLA 4', {
    ancho: 2.05,
    alto: 1.48,
    grosor: 0.15,
    fondoHex: '#E0A43B',
    textoHex: '#14161A',
    bordeHex: '#14161A',
    subtexto: 'EL TIEMPO',
    tamFuente: 82,
    colorCanto: PALETA_BUFFETT.mostazaOscuro,
  });
  placa4Revelada.position.z = 0.02;
  placa4Revelada.visible = false;
  tarjetas[3].pivote.add(placa4Revelada);

  function actualizar(
    tLocal,
    {
      progresoEntrada = 1.0,
      vibrarCandado = 0.0,
      expandirTarjeta1 = 0.0,
      soloTarjeta4 = false,
      progresoAbrirCandado = 0.0,
    } = {}
  ) {
    if (soloTarjeta4) {
      for (let i = 0; i < 3; i += 1) {
        tarjetas[i].pivote.visible = false;
      }
      const t4 = tarjetas[3].pivote;
      t4.visible = true;
      t4.position.set(0, 1.55, 0);
      const esc = 1.35 + easeOutQuart(progresoAbrirCandado) * 0.45;
      t4.scale.setScalar(esc);
      t4.rotation.set(0, 0, Math.sin(tLocal * 2.2) * 0.02);

      const pAbrir = sujetar(progresoAbrirCandado, 0, 1);
      llave.visible = pAbrir > 0.05 && pAbrir < 0.88;
      llave.position.x = 1.15 - easeOutQuart(sujetar(pAbrir * 2.0, 0, 1)) * 0.95;
      llave.rotation.z = pAbrir > 0.45 ? (pAbrir - 0.45) * 4.2 : 0;

      arcoCandado.position.y = 0.12 + easeOutQuart(sujetar((pAbrir - 0.45) * 2.5, 0, 1)) * 0.28;
      arcoCandado.rotation.z = -easeOutQuart(sujetar((pAbrir - 0.45) * 2.5, 0, 1)) * 0.55;
      candado.position.y = -easeOutQuart(sujetar((pAbrir - 0.65) * 3.0, 0, 1)) * 1.4;
      candado.scale.setScalar(Math.max(0.001, 1 - sujetar((pAbrir - 0.72) * 3.5, 0, 1)));
      aroAlerta.visible = pAbrir < 0.5;
      placa4Revelada.visible = pAbrir >= 0.55;
      return;
    }

    // Modo cuadrícula 2x2 (Beat 3)
    placa4Revelada.visible = false;
    llave.visible = false;
    candado.position.set(0, 0, 0);
    candado.scale.setScalar(1);
    arcoCandado.position.set(0, 0.12, 0.18);
    arcoCandado.rotation.set(0, 0, 0);

    for (let i = 0; i < tarjetas.length; i += 1) {
      const item = tarjetas[i];
      item.pivote.visible = true;
      const inicio = i * 0.14;
      const local = sujetar((progresoEntrada - inicio) / 0.34, 0, 1);
      const e = easeOutQuart(local);
      const yOffset = (1 - e) * -4.2;
      const zRot = (1 - e) * (i % 2 === 0 ? -0.25 : 0.25);

      item.pivote.position.set(item.base.x, item.base.y + yOffset, item.base.z);
      item.pivote.rotation.set(0, 0, zRot + Math.sin(tLocal * 2.4 + i) * 0.015);
      item.pivote.scale.setScalar(Math.max(0.001, 0.4 + 0.6 * e));
    }

    // Vibración y pulso rojo en tarjeta 4
    const vib = sujetar(vibrarCandado, 0, 1);
    if (vib > 0.01) {
      const shakeX = Math.sin(tLocal * 58) * 0.09 * vib;
      const shakeZ = Math.cos(tLocal * 46) * 0.07 * vib;
      tarjetas[3].pivote.position.x += shakeX;
      tarjetas[3].pivote.rotation.z += shakeZ;
      aroAlerta.visible = true;
      aroAlerta.scale.setScalar(1.0 + Math.sin(tLocal * 18) * 0.12 * vib);
    } else {
      aroAlerta.visible = true;
      aroAlerta.scale.setScalar(0.95 + Math.sin(tLocal * 6) * 0.04);
    }

    // Expansión match-cut de tarjeta 1 al final de Beat 3
    if (expandirTarjeta1 > 0.01) {
      const exp = easeOutQuart(expandirTarjeta1);
      tarjetas[0].pivote.position.set(
        tarjetas[0].base.x * (1 - exp),
        tarjetas[0].base.y * (1 - exp) + 1.5 * exp,
        exp * 2.2
      );
      tarjetas[0].pivote.scale.setScalar(1 + exp * 4.5);
    }
  }

  return { grupo, actualizar };
}
