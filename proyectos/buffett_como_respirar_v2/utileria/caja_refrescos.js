// Prop 2: Caja de madera de 6 refrescos con botellas LatheGeometry y monedas de 25¢ y 5¢
import * as THREE from 'three';
import { PALETA_BUFFETT, crearPiezaToon, crearPlacaCartel, sujetar } from './paleta.js';

function crearBotellaRefresco() {
  const grupo = new THREE.Group();
  const puntos = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.16, 0.0),
    new THREE.Vector2(0.175, 0.12),
    new THREE.Vector2(0.165, 0.36),
    new THREE.Vector2(0.18, 0.50),
    new THREE.Vector2(0.12, 0.65),
    new THREE.Vector2(0.075, 0.78),
    new THREE.Vector2(0.085, 0.86),
    new THREE.Vector2(0.065, 0.90),
    new THREE.Vector2(0.0, 0.90),
  ];
  const cuerpo = crearPiezaToon(
    new THREE.LatheGeometry(puntos, 16),
    PALETA_BUFFETT.verdeArbol,
    { anguloAristas: 32, nombre: 'botella_vidrio' }
  );
  grupo.add(cuerpo);

  // Etiqueta crema rodeando el centro
  const etiqueta = crearPiezaToon(
    new THREE.CylinderGeometry(0.178, 0.174, 0.18, 16),
    PALETA_BUFFETT.papelLuz,
    { conAristas: false }
  );
  etiqueta.position.y = 0.36;
  grupo.add(etiqueta);

  // Corcholata roja (#D45542)
  const tapa = crearPiezaToon(
    new THREE.CylinderGeometry(0.085, 0.09, 0.055, 14),
    PALETA_BUFFETT.terracota,
    { nombre: 'corcholata_roja' }
  );
  tapa.position.y = 0.91;
  grupo.add(tapa);

  return grupo;
}

function crearMoneda(valorTexto, radio = 0.24, colorHex = PALETA_BUFFETT.mostaza) {
  const grupo = new THREE.Group();
  const disco = crearPiezaToon(
    new THREE.CylinderGeometry(radio, radio, 0.07, 24),
    colorHex,
    { nombre: `moneda_${valorTexto}` }
  );
  disco.position.y = 0.035;
  grupo.add(disco);

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const c = canvas.getContext('2d');
  c.fillStyle = colorHex === PALETA_BUFFETT.mostazaLuz ? '#F7C462' : '#E0A43B';
  c.beginPath();
  c.arc(64, 64, 62, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#1A1B1E';
  c.lineWidth = 6;
  c.beginPath();
  c.arc(64, 64, 54, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = '#1A1B1E';
  c.font = '900 44px "Bahnschrift", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(valorTexto, 64, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const cara = new THREE.Mesh(
    new THREE.CircleGeometry(radio * 0.92, 24),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  cara.rotation.x = -Math.PI / 2;
  cara.position.y = 0.073;
  cara.userData.sinContorno = true;
  grupo.add(cara);

  return grupo;
}

export function crearCajaRefrescos() {
  const grupo = new THREE.Group();
  grupo.name = 'prop_caja_refrescos';

  // Grupo de la caja de madera (apoyada en y = 0)
  const grupoCaja = new THREE.Group();
  grupoCaja.position.set(-0.55, 0, 0);
  grupo.add(grupoCaja);

  const ancho = 1.72;
  const alto = 0.72;
  const prof = 1.16;
  const espesor = 0.09;

  // Base sólida
  const fondo = crearPiezaToon(
    new THREE.BoxGeometry(ancho, espesor, prof),
    PALETA_BUFFETT.maderaOscura
  );
  fondo.position.y = espesor / 2;
  grupoCaja.add(fondo);

  // Paredes laterales y frontales
  const paredFrente = crearPiezaToon(
    new THREE.BoxGeometry(ancho, alto, espesor),
    PALETA_BUFFETT.madera
  );
  paredFrente.position.set(0, alto / 2, prof / 2 - espesor / 2);
  grupoCaja.add(paredFrente);

  const paredAtras = crearPiezaToon(
    new THREE.BoxGeometry(ancho, alto, espesor),
    PALETA_BUFFETT.madera
  );
  paredAtras.position.set(0, alto / 2, -prof / 2 + espesor / 2);
  grupoCaja.add(paredAtras);

  const paredIzq = crearPiezaToon(
    new THREE.BoxGeometry(espesor, alto, prof - espesor * 2),
    PALETA_BUFFETT.maderaLuz
  );
  paredIzq.position.set(-ancho / 2 + espesor / 2, alto / 2, 0);
  grupoCaja.add(paredIzq);

  const paredDer = crearPiezaToon(
    new THREE.BoxGeometry(espesor, alto, prof - espesor * 2),
    PALETA_BUFFETT.maderaLuz
  );
  paredDer.position.set(ancho / 2 - espesor / 2, alto / 2, 0);
  grupoCaja.add(paredDer);

  // Divisores internos (3x2 compartimentos)
  const divCentral = crearPiezaToon(
    new THREE.BoxGeometry(ancho - espesor * 2, alto * 0.75, 0.04),
    PALETA_BUFFETT.maderaOscura
  );
  divCentral.position.set(0, alto * 0.42, 0);
  grupoCaja.add(divCentral);

  for (const dx of [-0.26, 0.26]) {
    const divCross = crearPiezaToon(
      new THREE.BoxGeometry(0.04, alto * 0.75, prof - espesor * 2),
      PALETA_BUFFETT.maderaOscura
    );
    divCross.position.set(dx, alto * 0.42, 0);
    grupoCaja.add(divCross);
  }

  // Placa frontal de precio en la caja: "6 x 25¢"
  const placaPrecio = crearPlacaCartel('25¢', {
    ancho: 0.72,
    alto: 0.36,
    grosor: 0.05,
    fondoHex: '#FFFBF2',
    textoHex: '#1A1B1E',
    tamFuente: 96,
  });
  placaPrecio.position.set(0, 0.36, prof / 2 + 0.025);
  grupoCaja.add(placaPrecio);

  // 6 botellas dentro de los compartimentos
  const posicionesBase = [
    [-0.52, -0.27],
    [0.0, -0.27],
    [0.52, -0.27],
    [-0.52, 0.27],
    [0.0, 0.27],
    [0.52, 0.27],
  ];
  const botellas = [];
  for (let i = 0; i < 6; i++) {
    const b = crearBotellaRefresco();
    const [bx, bz] = posicionesBase[i];
    b.position.set(bx, 0.09, bz);
    grupoCaja.add(b);
    botellas.push({ malla: b, bx, bz });
  }

  // Moneda grande de 25¢ a la izquierda frontal
  const moneda25 = crearMoneda('25¢', 0.34, PALETA_BUFFETT.mostazaOscuro);
  moneda25.position.set(-1.35, 0, 0.85);
  grupo.add(moneda25);

  // 6 monedas de 5¢ apiladas a la derecha (la sexta es la ganancia destacada)
  const monedas5 = [];
  for (let i = 0; i < 6; i++) {
    const esGanancia = i === 5;
    const m = crearMoneda('5¢', esGanancia ? 0.27 : 0.23, esGanancia ? PALETA_BUFFETT.mostazaLuz : PALETA_BUFFETT.mostaza);
    m.position.set(1.15, i * 0.078, 0.15);
    m.visible = false;
    grupo.add(m);
    monedas5.push(m);
  }

  // Letrero de ganancia "+5¢"
  const placaGanancia = crearPlacaCartel('+5¢', {
    ancho: 0.85,
    alto: 0.42,
    grosor: 0.06,
    fondoHex: '#2E8B57',
    textoHex: '#FFFBF2',
    tamFuente: 94,
  });
  placaGanancia.position.set(1.15, 1.18, 0.15);
  placaGanancia.visible = false;
  grupo.add(placaGanancia);

  function actualizar(t, estado = {}) {
    const {
      botellasVendidas = 0, // 0..6 continuo
      mostrarMoneda25 = 1,
      mostrarGanancia = 0, // 0..1
    } = estado;

    moneda25.visible = mostrarMoneda25 > 0.01;
    moneda25.scale.setScalar(Math.max(0.001, mostrarMoneda25));

    // Animar cada botella saliendo en arco hacia la derecha
    for (let i = 0; i < 6; i++) {
      const b = botellas[i];
      const p = sujetar(botellasVendidas - i, 0, 1);
      if (p <= 0) {
        b.malla.position.set(b.bx, 0.09, b.bz);
        b.malla.rotation.set(0, 0, 0);
        b.malla.scale.setScalar(1);
        b.malla.visible = true;
      } else if (p < 1) {
        // Sube y sale en arco limpio hacia afuera
        b.malla.position.set(
          b.bx + p * 1.4,
          0.09 + Math.sin(p * Math.PI) * 1.45 + p * 0.35,
          b.bz + p * 0.25
        );
        b.malla.rotation.z = -p * 0.42;
        b.malla.scale.setScalar(Math.max(0.001, 1 - Math.max(0, (p - 0.72) / 0.28)));
        b.malla.visible = true;
      } else {
        b.malla.visible = false;
      }

      // Moneda de 5¢ correspondiente cae en la pila
      const m = monedas5[i];
      const pm = sujetar((botellasVendidas - i - 0.35) / 0.55, 0, 1);
      if (pm <= 0) {
        m.visible = false;
      } else {
        m.visible = true;
        const baseY = i * 0.078;
        const caida = (1 - pm) * (1 - pm) * 1.45;
        let saltoGanancia = 0;
        if (i === 5 && mostrarGanancia > 0) {
          saltoGanancia = 0.22 + Math.abs(Math.sin(t * 4.5)) * 0.14 * mostrarGanancia;
        }
        m.position.set(1.15, baseY + caida + saltoGanancia, 0.15);
        m.rotation.y = (1 - pm) * 2.2 + (i === 5 ? t * 1.6 : 0);
      }
    }

    if (mostrarGanancia > 0.02) {
      placaGanancia.visible = true;
      placaGanancia.scale.setScalar(Math.max(0.001, mostrarGanancia));
      placaGanancia.position.y = 1.15 + Math.sin(t * 4.0) * 0.06;
    } else {
      placaGanancia.visible = false;
    }
  }

  return { grupo, actualizar };
}
