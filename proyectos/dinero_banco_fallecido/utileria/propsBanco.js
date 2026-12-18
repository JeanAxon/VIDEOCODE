// FÃ¡brica de utilerÃ­a 3D cel-shaded para dinero_banco_fallecido.
// Cuarta pared abierta: todos los props se leen de frente, sin muros entre cÃ¡mara y sujeto.
import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import { crearFlujoObjetosArco } from '@libreria/graficosDatos.js';
import { crearFlecha3D } from '@libreria/diagramas.js';
import {
  crearTexturaPlaca,
  crearTexturaEtiqueta,
  crearTexturaDocumento,
  crearTexturaSello,
  crearTexturaFilaChecklist,
  crearTexturaLienzo,
  rectRedondeado,
  FUENTE,
} from './texturas.js';

// Paleta v2.1 (direccion_arte_v2.md): acentos semÃ¡nticos + tinta/blanco.
const BLANCO = 0xffffff;
const VERDE_DINERO = 0x19d46b;
const VIOLETA_ESTADO = 0x5b2eff;
const VIOLETA_CLARO = 0x7c5cff;
const ROJO_PELIGRO = 0xff3b30;
const NARANJA_FAMILIA = 0xff9f1c;
const TINTA = 0x14121f;
// ARENA retirada (paleta v2.1).
// Solo tarjeta de cuenta Pichincha (no paleta general).
const AMARILLO_PICHINCHA = 0xffdd00;
const AZUL_PICHINCHA = 0x0f265c;

function placa(textura, ancho, alto, { x = 0, y = 0, z = 0, rotZ = 0, rotY = 0, rotX = 0 } = {}) {
  const malla = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshBasicMaterial({ map: textura, transparent: true, depthWrite: false })
  );
  malla.position.set(x, y, z);
  malla.rotation.set(rotX, rotY, rotZ);
  malla.userData.sinContorno = true;
  return malla;
}

function caja(ancho, alto, profundo, color, { x = 0, y = 0, z = 0, aristas = true, umbral = 28 } = {}) {
  const malla = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, profundo), crearMaterialToon(color));
  malla.position.set(x, y, z);
  malla.castShadow = true;
  malla.receiveShadow = true;
  if (aristas) agregarAristasNegras(malla, { anguloUmbral: umbral });
  return malla;
}

function cilindro(radio, alto, color, { x = 0, y = 0, z = 0, lados = 20, rotX = 0 } = {}) {
  const malla = new THREE.Mesh(new THREE.CylinderGeometry(radio, radio, alto, lados), crearMaterialToon(color));
  malla.position.set(x, y, z);
  malla.rotation.x = rotX;
  malla.castShadow = true;
  agregarAristasNegras(malla, { anguloUmbral: 26 });
  return malla;
}

function crearFigura(color, escala = 1) {
  const grupo = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.22 * escala, 0.5 * escala, 6, 12), crearMaterialToon(color));
  cuerpo.position.y = 0.62 * escala;
  cuerpo.castShadow = true;
  agregarAristasNegras(cuerpo, { anguloUmbral: 26 });
  grupo.add(cuerpo);

  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.2 * escala, 16, 12), crearMaterialToon(color));
  cabeza.position.y = 1.14 * escala;
  cabeza.castShadow = true;
  agregarAristasNegras(cabeza, { anguloUmbral: 26 });
  grupo.add(cabeza);

  const brazoIzq = caja(0.1 * escala, 0.42 * escala, 0.12 * escala, color, {
    x: -0.28 * escala,
    y: 0.72 * escala,
  });
  const brazoDer = caja(0.1 * escala, 0.42 * escala, 0.12 * escala, color, {
    x: 0.28 * escala,
    y: 0.72 * escala,
  });
  grupo.add(brazoIzq, brazoDer);
  grupo.userData.brazos = [brazoIzq, brazoDer];
  return grupo;
}

function crearEdificio() {
  const grupo = new THREE.Group();
  grupo.name = 'edificio_banco';

  const base = caja(3.0, 0.24, 1.3, 0xffffff, { y: 0.12 });
  grupo.add(base);

  const cuerpo = caja(2.5, 2.2, 1.05, 0xffffff, { y: 1.34 });
  grupo.add(cuerpo);

  const techo = caja(2.8, 0.28, 1.2, VIOLETA_ESTADO, { y: 2.58 });
  grupo.add(techo);

  // El frontÃ³n se escala en un grupo contenedor para que el aplastamiento se aplique
  // DESPUÃ‰S de la rotaciÃ³n de 45Â° y la pirÃ¡mide no quede torcida (defecto visual).
  const frontonGrupo = new THREE.Group();
  const fronton = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 1.42, 0.55, 4),
    crearMaterialToon(VIOLETA_CLARO)
  );
  fronton.rotation.y = Math.PI / 4;
  fronton.castShadow = true;
  agregarAristasNegras(fronton, { anguloUmbral: 24 });
  frontonGrupo.add(fronton);
  frontonGrupo.scale.set(1.25, 1, 0.82);
  frontonGrupo.position.y = 2.98;
  grupo.add(frontonGrupo);

  // Solo columnas laterales: la columna central tapaba el letrero "BANCO".
  for (const x of [-0.95, 0.95]) {
    grupo.add(cilindro(0.1, 1.9, 0xfdfbf4, { x, y: 1.3, z: 0.56, lados: 14 }));
  }

  const puerta = caja(0.66, 1.0, 0.08, 0x5b2eff, { y: 0.66, z: 0.55 });
  grupo.add(puerta);

  const letrero = placa(
    crearTexturaPlaca({
      ancho: 900,
      alto: 260,
      fondo: '#5B2EFF',
      borde: '#14121F',
      titulo: 'BANCO',
      colorTitulo: '#FFFFFF',
      tamTitulo: 150,
      radio: 24,
    }),
    1.9,
    0.55,
    { y: 2.16, z: 0.57 }
  );
  grupo.add(letrero);

  const placaAviso = placa(
    crearTexturaEtiqueta({ texto: 'NO SE LO QUEDA', fondo: '#FFFFFF', colorTexto: '#5B2EFF' }),
    1.7,
    0.5,
    { y: 3.4, z: 0.2 }
  );
  placaAviso.visible = false;
  grupo.add(placaAviso);

  const brazoIzq = new THREE.Group();
  brazoIzq.position.set(-1.28, 1.72, 0.5);
  const brazoIzqMalla = caja(0.14, 0.72, 0.16, 0xf2b27a, { y: 0.3 });
  brazoIzq.add(brazoIzqMalla);
  brazoIzq.rotation.z = 0.5;

  const brazoDer = new THREE.Group();
  brazoDer.position.set(1.28, 1.72, 0.5);
  const brazoDerMalla = caja(0.14, 0.72, 0.16, 0xf2b27a, { y: 0.3 });
  brazoDer.add(brazoDerMalla);
  brazoDer.rotation.z = -0.5;

  grupo.add(brazoIzq, brazoDer);

  return { grupo, brazos: { izquierdo: brazoIzq, derecho: brazoDer }, letrero, placaAviso };
}

function crearCajero() {
  const grupo = new THREE.Group();
  grupo.name = 'cajero_automatico';

  grupo.add(caja(1.15, 1.9, 0.62, VIOLETA_ESTADO, { y: 0.95 }));
  grupo.add(caja(1.3, 0.14, 0.74, 0x5b2eff, { y: 1.94 }));

  const pantalla = placa(
    crearTexturaPlaca({
      ancho: 640,
      alto: 420,
      fondo: '#F3EEFF',
      borde: '#14121F',
      titulo: 'RETIRO',
      subtitulo: 'INGRESE SU CLAVE',
      colorTitulo: '#5B2EFF',
      tamTitulo: 92,
      tamSubtitulo: 42,
      radio: 20,
    }),
    0.78,
    0.52,
    { y: 1.48, z: 0.32 }
  );
  grupo.add(pantalla);

  for (let fila = 0; fila < 3; fila++) {
    for (let col = 0; col < 3; col++) {
      grupo.add(
        caja(0.13, 0.09, 0.05, 0xf8fafc, {
          x: -0.2 + col * 0.2,
          y: 1.02 - fila * 0.14,
          z: 0.33,
          aristas: false,
        })
      );
    }
  }

  grupo.add(caja(0.62, 0.06, 0.12, 0x141414, { y: 0.62, z: 0.33, aristas: false }));

  const tarjeta = placa(
    crearTexturaEtiqueta({ texto: 'TARJETA', fondo: '#FFFFFF', colorTexto: '#14121F' }),
    0.5,
    0.2,
    { x: 0.0, y: 0.78, z: 0.34, rotZ: 0.1 }
  );
  grupo.add(tarjeta);

  const etiqueta = placa(
    crearTexturaEtiqueta({ texto: 'CAJERO', fondo: '#FFFFFF', colorTexto: '#5B2EFF' }),
    0.9,
    0.3,
    { y: 2.22, z: 0.1 }
  );
  grupo.add(etiqueta);

  return { grupo, pantalla, tarjeta };
}

function crearFilaCobro() {
  const grupo = new THREE.Group();
  grupo.name = 'fila_cobro';

  grupo.add(caja(4.2, 0.12, 1.4, 0xffffff, { y: 0.06 }));
  grupo.add(caja(4.2, 0.14, 0.1, VIOLETA_CLARO, { y: 0.13, z: 0.66, aristas: false }));

  // Paleta v2.1 (direccion_arte_v2.md): rojo coral = peligro, violeta = impuesto/Estado, Ã¡mbar = familia.
  const etiquetas = [
    { texto: '1Âº DEUDAS', fondo: '#FF3B30', color: '#FFFFFF' },
    { texto: '2Âº SRI', fondo: '#5B2EFF', color: '#FFFFFF' },
    { texto: '3Âº FAMILIA', fondo: '#FF9F1C', color: '#14121F' },
  ];
  const coloresFigura = [0xc9c3b4, 0xb9c6d8, 0xf2b27a];

  const puestos = [];
  etiquetas.forEach((item, i) => {
    const x = -1.35 + i * 1.35;
    const plataforma = caja(1.1, 0.24, 0.9, 0xfdfbf4, { x, y: 0.24 });
    grupo.add(plataforma);

    const figura = crearFigura(coloresFigura[i], 0.92);
    figura.position.set(x, 0.36, -0.12);
    grupo.add(figura);

    // Cartel por encima de la cabeza (la cabeza llega a ~1.59; antes pisaba a las figuras).
    const cartel = placa(
      crearTexturaEtiqueta({ texto: item.texto, fondo: item.fondo, colorTexto: item.color }),
      1.05,
      0.34,
      { x, y: 1.95, z: 0.55 }
    );
    grupo.add(cartel);
    puestos.push({ plataforma, figura, cartel });
  });

  const alerta = new THREE.Group();
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 8, 24), crearMaterialToon(ROJO_PELIGRO));
  aro.castShadow = true;
  alerta.add(aro);
  const signo = placa(
    crearTexturaEtiqueta({ texto: 'Â¡ALERTA!', fondo: '#FF3B30', colorTexto: '#FFFFFF' }),
    1.0,
    0.32,
    { y: 0.52, z: 0.02 }
  );
  alerta.add(signo);
  alerta.position.set(1.35, 1.15, 0.55);
  alerta.visible = false;
  grupo.add(alerta);

  return { grupo, puestos, alerta };
}

function crearMesaNotarial() {
  const grupo = new THREE.Group();
  grupo.name = 'mesa_notarial';

  grupo.add(caja(3.0, 0.14, 1.5, 0xc99d6b, { y: 1.0 }));
  for (const x of [-1.3, 1.3]) {
    for (const z of [-0.55, 0.55]) {
      grupo.add(caja(0.14, 1.0, 0.14, 0x8f6b45, { x, y: 0.5, z }));
    }
  }

  const documentos = [];
  const titulos = [
    { cabecera: 'NOTARÃA', titulo: 'POSESIÃ“N EFECTIVA', sello: 'HERENCIA' },
    { cabecera: 'SRI', titulo: 'IMPUESTO A LA HERENCIA', sello: 'PAGADO' },
  ];
  titulos.forEach((item, i) => {
    const hoja = placa(crearTexturaDocumento({ ...item, renglones: 4 }), 0.86, 1.12, {
      x: -0.5 + i * 1.0,
      y: 1.11,
      z: 0.02,
      rotX: -Math.PI / 2,
      rotZ: 0.05 - i * 0.1,
    });
    grupo.add(hoja);
    documentos.push(hoja);
  });

  const sello = new THREE.Group();
  const mango = cilindro(0.09, 0.5, 0x8f6b45, { y: 0.32, lados: 12 });
  const baseSello = caja(0.5, 0.12, 0.4, VIOLETA_ESTADO, { y: 0.06 });
  sello.add(mango, baseSello);
  sello.position.set(0.15, 1.2, 0.35);
  grupo.add(sello);

  const selloFlotante = placa(
    crearTexturaSello({ texto: 'HERENCIA', subtexto: 'NOTARÃA' }),
    1.1,
    1.1,
    { x: 0.15, y: 1.7, z: 0.4, rotZ: -0.16 }
  );
  selloFlotante.visible = false;
  grupo.add(selloFlotante);

  return { grupo, documentos, sello, selloFlotante };
}

function crearBarras() {
  const grupo = new THREE.Group();
  grupo.name = 'barras_comparativas';

  grupo.add(caja(3.4, 0.12, 1.3, 0xffffff, { y: 0.06 }));

  function barra(x, altura, color) {
    const geo = new THREE.BoxGeometry(0.9, altura, 0.8);
    geo.translate(0, altura / 2, 0);
    const malla = new THREE.Mesh(geo, crearMaterialToon(color));
    malla.position.set(x, 0.12, 0);
    malla.castShadow = true;
    agregarAristasNegras(malla, { anguloUmbral: 28 });
    malla.scale.y = 0.02;
    return malla;
  }

  // Alturas proporcionales al lÃ­mite real: $1.500 frente a $500 (relaciÃ³n 3:1).
  const pichincha = barra(-0.85, 1.7, VERDE_DINERO);
  const guayaquil = barra(0.85, 0.57, VIOLETA_CLARO);
  grupo.add(pichincha, guayaquil);

  function cartel(textoCabecera, colorCabecera, titulo, x, y) {
    const malla = placa(
      crearTexturaPlaca({
        ancho: 760,
        alto: 300,
        fondo: '#FFFFFF',
        borde: '#14121F',
        cabecera: textoCabecera,
        colorCabecera,
        titulo,
        colorTitulo: '#14121F',
        tamTitulo: 92,
        radio: 22,
      }),
      1.9,
      0.75,
      { x, y, z: 0.1 }
    );
    grupo.add(malla);
    return malla;
  }

  const cartelA = cartel('BANCO PICHINCHA', '#0F265C', 'HASTA $1.500', -0.85, 2.32);
  const cartelB = cartel('BANCO GUAYAQUIL', '#7C5CFF', 'HASTA $500', 0.85, 1.18);

  return { grupo, pichincha, guayaquil, cartelA, cartelB };
}

function crearCalendario() {
  const grupo = new THREE.Group();
  grupo.name = 'calendario';

  grupo.add(caja(1.9, 2.1, 0.14, 0xfdfbf4, { y: 1.55 }));
  grupo.add(caja(1.9, 0.42, 0.18, ROJO_PELIGRO, { y: 2.5 }));
  const titulo = placa(
    crearTexturaEtiqueta({ texto: 'AÃ‘OS', fondo: '#FF3B30', colorTexto: '#FFFFFF' }),
    1.5,
    0.34,
    { y: 2.5, z: 0.1 }
  );
  grupo.add(titulo);

  for (const x of [-0.62, 0.62]) {
    const anillo = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 16), crearMaterialToon(0x9ca3af));
    anillo.position.set(x, 2.7, 0.05);
    grupo.add(anillo);
  }

  const hojas = [];
  const colores = [0xffffff, 0xf7f4ea, 0xffffff, 0xf7f4ea, 0xffffff, 0xf7f4ea];
  colores.forEach((color, i) => {
    const pivote = new THREE.Group();
    pivote.position.set(0, 2.3, 0.1 + i * 0.012);
    const hoja = caja(1.6, 0.28, 0.03, color, { y: -0.14, aristas: false });
    hoja.userData.sinContorno = false;
    pivote.add(hoja);
    pivote.rotation.x = 0;
    grupo.add(pivote);
    hojas.push({ pivote, hoja });
  });

  // Una textura por aÃ±o: el contador avanza cada vez que arranca una hoja.
  const texturasAnios = [];
  for (let anio = 1; anio <= 7; anio++) {
    texturasAnios.push(crearTexturaEtiqueta({ texto: `AÃ‘O ${anio}`, fondo: '#19D46B', colorTexto: '#14121F' }));
  }
  const mes = placa(texturasAnios[0], 1.4, 0.4, { y: 1.85, z: 0.1 });
  grupo.add(mes);

  function fijarAnio(indice) {
    const textura = texturasAnios[Math.max(0, Math.min(texturasAnios.length - 1, indice))];
    // Solo se refresca el material cuando la textura cambia (evita trabajo por frame).
    if (mes.material.map !== textura) {
      mes.material.map = textura;
      mes.material.needsUpdate = true;
    }
  }

  return { grupo, hojas, mes, fijarAnio };
}

function crearRelojes() {
  const grupo = new THREE.Group();
  grupo.name = 'relojes_temporales';

  function reloj(x, etiqueta, color) {
    const sub = new THREE.Group();
    // El cuerpo se crea en x = 0 y se traslada con el grupo: asÃ­ cada esfera queda
    // centrada sobre su propio cuerpo (antes los dos cuerpos quedaban superpuestos en el centro).
    sub.position.x = x;
    const cuerpo = cilindro(0.66, 0.18, color, { y: 1.8, lados: 32, rotX: Math.PI / 2 });
    sub.add(cuerpo);

    const esfera = new THREE.Mesh(
      new THREE.CircleGeometry(0.56, 32),
      new THREE.MeshBasicMaterial({
        map: crearTexturaLienzo(512, 512, (c, w, h) => {
          c.fillStyle = '#FFFFFF';
          c.beginPath();
          c.arc(w / 2, h / 2, 250, 0, Math.PI * 2);
          c.fill();
          c.lineWidth = 14;
          c.strokeStyle = '#14121F';
          c.stroke();
          for (let i = 0; i < 12; i++) {
            const ang = (i / 12) * Math.PI * 2;
            c.lineWidth = i % 3 === 0 ? 12 : 6;
            c.beginPath();
            c.moveTo(w / 2 + Math.sin(ang) * 210, h / 2 - Math.cos(ang) * 210);
            c.lineTo(w / 2 + Math.sin(ang) * 236, h / 2 - Math.cos(ang) * 236);
            c.stroke();
          }
          // NÃºmeros de los cuartos: el reloj se lee como reloj aunque las manecillas giren.
          c.fillStyle = '#5B2EFF';
          c.font = `900 46px ${FUENTE}`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          for (const [numero, grados] of [[12, 0], [3, 90], [6, 180], [9, 270]]) {
            const rad = (grados * Math.PI) / 180;
            c.fillText(String(numero), w / 2 + Math.sin(rad) * 176, h / 2 - Math.cos(rad) * 176);
          }
          c.beginPath();
          c.arc(w / 2, h / 2, 14, 0, Math.PI * 2);
          c.fillStyle = '#14121F';
          c.fill();
        }),
      })
    );
    esfera.position.set(0, 1.8, 0.1);
    sub.add(esfera);

    // Manecillas con pivote en el eje del reloj (antes giraban alrededor de un punto 0.15 por encima).
    function manecilla(largo, ancho, color, z) {
      const geo = new THREE.BoxGeometry(ancho, largo + 0.08, 0.03);
      geo.translate(0, largo / 2 - 0.04, 0);
      const malla = new THREE.Mesh(geo, crearMaterialToon(color));
      malla.position.set(0, 1.8, z);
      return malla;
    }
    const manecillaHora = manecilla(0.27, 0.07, TINTA, 0.125);
    const manecillaMin = manecilla(0.38, 0.05, VIOLETA_ESTADO, 0.14);
    sub.add(manecillaHora, manecillaMin);

    const etiquetaMalla = placa(
      crearTexturaEtiqueta({ texto: etiqueta, fondo: '#FFFFFF', colorTexto: '#14121F' }),
      1.15,
      0.4,
      { y: 0.88, z: 0.1 }
    );
    sub.add(etiquetaMalla);

    return { grupo: sub, manecillaHora, manecillaMin };
  }

  const cinco = reloj(-1.05, '5 AÃ‘OS', NARANJA_FAMILIA);
  const diez = reloj(1.05, '10 AÃ‘OS', VIOLETA_CLARO);
  grupo.add(cinco.grupo, diez.grupo);

  const nota = placa(
    crearTexturaPlaca({
      ancho: 900,
      alto: 260,
      fondo: '#FFFFFF',
      borde: '#14121F',
      titulo: 'Â¼ DE SUELDO BÃSICO',
      subtitulo: 'EL LÃMITE CAMBIA EL PLAZO',
      colorSubtitulo: '#5B2EFF',
      tamTitulo: 78,
      tamSubtitulo: 60,
      radio: 24,
    }),
    3.0,
    0.87,
    { y: 2.95, z: 0.1 }
  );
  grupo.add(nota);

  return { grupo, cinco, diez };
}

function crearBoveda() {
  const grupo = new THREE.Group();
  grupo.name = 'boveda_estado';

  // Paleta v2.1: violeta elÃ©ctrico = ESTADO (direccion_arte_v2.md).
  grupo.add(caja(2.9, 2.3, 1.2, 0x5B2EFF, { y: 1.2 }));
  grupo.add(caja(3.1, 0.2, 1.35, 0x7c5cff, { y: 2.4 }));

  const puerta = cilindro(0.78, 0.2, 0x7c5cff, { y: 1.25, z: 0.62, lados: 40, rotX: Math.PI / 2 });
  grupo.add(puerta);

  const volante = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 10, 24), crearMaterialToon(0x19D46B));
  volante.position.set(0, 1.25, 0.78);
  volante.castShadow = true;
  agregarAristasNegras(volante, { anguloUmbral: 24 });
  grupo.add(volante);

  // Los radios cuelgan del volante para girar con Ã©l (antes solo daba vueltas el aro).
  for (let i = 0; i < 4; i++) {
    const radio = caja(0.7, 0.05, 0.05, 0x19D46B, { aristas: false });
    radio.rotation.z = (i / 4) * Math.PI;
    volante.add(radio);
  }

  // Letrero sobre la franja superior, fuera del alcance de los sobres que entran por la puerta.
  const letrero = placa(
    crearTexturaPlaca({
      ancho: 900,
      alto: 280,
      fondo: '#19D46B',
      borde: '#14121F',
      titulo: 'ESTADO',
      colorTitulo: '#14121F',
      tamTitulo: 130,
      radio: 24,
    }),
    1.9,
    0.6,
    { y: 2.42, z: 0.7 }
  );
  grupo.add(letrero);

  // Pill al frente de la puerta (z=0.73 > frente de puerta 0.72): visible y sin que la tarima la rasgue.
  const detalle = placa(
    crearTexturaEtiqueta({ texto: 'CUENTA ÃšNICA DEL TESORO', fondo: '#FFFFFF', colorTexto: '#5B2EFF' }),
    2.6,
    0.42,
    { y: 0.55, z: 0.73 }
  );
  grupo.add(detalle);

  return { grupo, volante, letrero, detalle };
}

function crearMapa() {
  const grupo = new THREE.Group();
  grupo.name = 'mapa_latam';

  grupo.add(caja(4.0, 0.14, 2.4, 0xfdfbf4, { y: 0.07 }));
  grupo.add(caja(3.7, 0.04, 2.1, 0xe7eef7, { y: 0.15, aristas: false }));

  const pines = [];
  const datos = [
    { x: -1.25, z: 0.55, etiqueta: 'MÃ‰XICO', color: NARANJA_FAMILIA },
    { x: -0.7, z: -0.6, etiqueta: 'EE. UU.', color: VIOLETA_CLARO },
    { x: 0.85, z: 0.4, etiqueta: 'LATAM', color: 0x8bbf5a },
  ];
  datos.forEach((d) => {
    const pin = new THREE.Group();
    const punta = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 12), crearMaterialToon(d.color));
    punta.position.y = 0.3;
    punta.rotation.x = Math.PI;
    agregarAristasNegras(punta, { anguloUmbral: 26 });
    const bola = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), crearMaterialToon(d.color));
    bola.position.y = 0.56;
    agregarAristasNegras(bola, { anguloUmbral: 26 });
    pin.add(punta, bola);
    pin.position.set(d.x, 0.16, d.z);
    grupo.add(pin);

    const etiqueta = placa(
      crearTexturaEtiqueta({ texto: d.etiqueta, fondo: '#FFFFFF', colorTexto: '#14121F' }),
      1.15,
      0.36,
      { x: d.x, y: 1.0, z: d.z + 0.06 }
    );
    grupo.add(etiqueta);
    pines.push({ grupo: pin, etiqueta, datos: d });
  });

  const lupa = new THREE.Group();
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 10, 24), crearMaterialToon(VIOLETA_ESTADO));
  aro.castShadow = true;
  const cristal = new THREE.Mesh(
    new THREE.CircleGeometry(0.3, 24),
    new THREE.MeshBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.55 })
  );
  cristal.position.z = 0.01;
  const mangoLupa = caja(0.09, 0.5, 0.09, 0x8f6b45, { x: 0.34, y: -0.38, aristas: true });
  mangoLupa.rotation.z = -0.7;
  lupa.add(aro, cristal, mangoLupa);
  lupa.position.set(0, 1.15, 0.35);
  grupo.add(lupa);

  return { grupo, pines, lupa };
}

function crearDocumentos() {
  const grupo = new THREE.Group();
  grupo.name = 'documentos_heredad';

  const items = [
    { cabecera: 'REGISTRO CIVIL', titulo: 'PARTIDA DE DEFUNCIÃ“N', sello: 'VÃLIDA' },
    { cabecera: 'REGISTRO CIVIL', titulo: 'CÃ‰DULAS DE HEREDEROS', sello: '' },
    { cabecera: 'HEREDEROS', titulo: 'CARTA FIRMADA POR TODOS', sello: 'FIRMADA' },
  ];
  const hojas = [];
  items.forEach((item, i) => {
    const hoja = new THREE.Group();
    const papel = placa(crearTexturaDocumento({ ...item, renglones: 5, firma: i > 0 }), 1.0, 1.32, {
      rotX: -0.18,
    });
    hoja.add(papel);
    hoja.position.set(-1.25 + i * 1.25, 1.05, 0.1 - i * 0.12);
    hoja.rotation.y = (i - 1) * 0.16;
    grupo.add(hoja);
    hojas.push(hoja);
  });

  return { grupo, hojas };
}

function crearFamilia() {
  const grupo = new THREE.Group();
  grupo.name = 'familia_herederos';

  const colores = [0xf2b27a, 0xe8c9a8, 0xd9b48f];
  const figuras = colores.map((color, i) => {
    const f = crearFigura(color, 0.95);
    f.position.set(-1.0 + i * 1.0, 0, 0);
    f.rotation.y = (i - 1) * -0.18;
    grupo.add(f);
    return f;
  });

  const globo = placa(
    crearTexturaEtiqueta({ texto: 'Â¿QUIÃ‰N COBRA?', fondo: '#FF9F1C', colorTexto: '#14121F' }),
    2.0,
    0.52,
    { y: 1.9, z: 0.2 }
  );
  grupo.add(globo);

  return { grupo, figuras, globo };
}

function crearTexturaTituloListado(texto) {
  return crearTexturaLienzo(900, 150, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#FFFFFF';
    c.font = `900 78px ${FUENTE}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(texto, w / 2, h / 2 + 4);
  });
}

function crearChecklist() {
  const grupo = new THREE.Group();
  grupo.name = 'checklist_pasos';

  grupo.add(caja(3.0, 3.3, 0.1, 0xfdfbf4, { y: 1.7 }));
  grupo.add(caja(3.0, 0.46, 0.12, VIOLETA_ESTADO, { y: 3.5 }));

  const titulo = placa(crearTexturaTituloListado('RUTA PARA COBRAR'), 2.3, 0.383, { y: 3.5, z: 0.08 });
  grupo.add(titulo);

  const textos = [
    'Partida de defunciÃ³n',
    'Certificado de saldos',
    'Carta firmada por todos',
    'PosesiÃ³n con notario',
    'Paciencia: dÃ­as o meses',
  ];

  const filas = textos.map((texto, i) => {
    const y = 3.0 - i * 0.56;
    const estados = {
      normal: crearTexturaFilaChecklist({ texto, activo: false, hecho: false }),
      activo: crearTexturaFilaChecklist({ texto, activo: true, hecho: false }),
      hecho: crearTexturaFilaChecklist({ texto, activo: false, hecho: true }),
    };
    const malla = placa(estados.normal, 2.7, 0.5, { y, z: 0.07 });
    grupo.add(malla);
    return { malla, estados };
  });

  function fijarEstado(indice, estado) {
    filas.forEach((fila, i) => {
      const clave = i < indice ? 'hecho' : i === indice ? estado : 'normal';
      // Solo se refresca el material cuando la textura cambia (evita trabajo por frame).
      if (fila.malla.material.map !== fila.estados[clave]) {
        fila.malla.material.map = fila.estados[clave];
        fila.malla.material.needsUpdate = true;
      }
    });
  }

  return { grupo, filas, fijarEstado };
}

function crearFirmas() {
  const grupo = new THREE.Group();
  grupo.name = 'firmas_herederos';

  grupo.add(caja(3.0, 0.1, 1.5, 0xc99d6b, { y: 0.98 }));

  // Carta vertical tendida sobre la mesa, con el encabezado al fondo (cabe entera en la mesa).
  const carta = placa(
    crearTexturaDocumento({ cabecera: 'HEREDEROS', titulo: 'CARTA DE RETIRO', renglones: 5, firma: true }),
    1.25,
    1.64,
    { y: 1.035, z: 0.02, rotX: -Math.PI / 2 }
  );
  grupo.add(carta);

  // LÃ¡pices inclinados escribiendo sobre la carta (antes flotaban verticales como antenas).
  const lapices = [];
  for (let i = 0; i < 3; i++) {
    const lapiz = new THREE.Group();
    lapiz.add(caja(0.05, 0.7, 0.05, VIOLETA_CLARO, { y: 0.35, aristas: false }));
    const punta = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 8), crearMaterialToon(0xf2b27a));
    punta.position.y = -0.07;
    punta.rotation.x = Math.PI;
    lapiz.add(punta);
    lapiz.position.set(-0.4 + i * 0.4, 1.12, 0.1);
    lapiz.rotation.set(-0.95, 0, 0.22 - i * 0.22);
    grupo.add(lapiz);
    lapices.push(lapiz);
  }

  return { grupo, lapices, carta };
}

function crearRelojArena() {
  const grupo = new THREE.Group();
  grupo.name = 'reloj_arena';

  grupo.add(caja(0.9, 0.12, 0.5, 0xc99d6b, { y: 0.08 }));
  grupo.add(caja(0.9, 0.08, 0.5, 0xc99d6b, { y: 1.9 }));

  // Vidrio translÃºcido: la arena de adentro tiene que verse.
  const materialVidrio = new THREE.MeshBasicMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });
  const superior = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.62, 16), materialVidrio);
  superior.position.y = 1.55;
  superior.rotation.x = Math.PI;
  const inferior = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.62, 16), materialVidrio);
  inferior.position.y = 0.92;
  agregarAristasNegras(superior, { anguloUmbral: 24 });
  agregarAristasNegras(inferior, { anguloUmbral: 24 });
  grupo.add(superior, inferior);

  // Arena cÃ³nica (misma forma que el vidrio) + chorro que cae por el cuello.
  const materialArena = crearMaterialToon(NARANJA_FAMILIA);
  const arenaSup = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.52, 16), materialArena);
  arenaSup.rotation.x = Math.PI;
  const arenaInf = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 16), materialArena);
  const hilo = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 6), materialArena);
  grupo.add(arenaSup, arenaInf, hilo);

  // Postes apoyados en la base y en la tapa (antes flotaban desde la mitad).
  for (const x of [-0.42, 0.42]) {
    grupo.add(caja(0.06, 1.76, 0.06, 0x8f6b45, { x, y: 1.02 }));
  }

  const pocos = placa(
    crearTexturaEtiqueta({ texto: 'POCOS DÃAS', fondo: '#19D46B', colorTexto: '#14121F' }),
    1.25,
    0.4,
    { x: -0.95, y: 2.32, z: 0.1 }
  );
  const meses = placa(
    crearTexturaEtiqueta({ texto: 'MESES', fondo: '#5B2EFF', colorTexto: '#FFFFFF' }),
    1.05,
    0.4,
    { x: 0.95, y: 2.32, z: 0.1 }
  );
  grupo.add(pocos, meses);

  /**
   * Reparte la arena entre los dos bulbos.
   * `fraccionSup` es lo que queda arriba (1 = lleno) y `fraccionInf` lo acumulado abajo.
   */
  function fijarArena(fraccionSup, fraccionInf) {
    const arriba = Math.max(0, Math.min(1, fraccionSup));
    const abajo = Math.max(0, Math.min(1, fraccionInf));
    arenaSup.visible = arriba > 0.06;
    arenaSup.scale.setScalar(Math.max(0.001, arriba));
    arenaSup.position.y = 1.84 - 0.26 * arriba;
    arenaInf.visible = abajo > 0.02;
    arenaInf.scale.setScalar(Math.max(0.001, abajo));
    arenaInf.position.y = 0.64 + 0.25 * abajo;
    const tope = 0.64 + 0.5 * abajo;
    hilo.visible = arriba > 0.06;
    hilo.scale.y = Math.max(0.001, 1.25 - tope);
    hilo.position.y = (1.25 + tope) / 2;
  }
  fijarArena(1, 0.1);

  return { grupo, arenaSup, arenaInf, fijarArena, pocos, meses };
}

function crearProhibido() {
  const grupo = new THREE.Group();
  grupo.name = 'prohibido_utilidades';

  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.09, 10, 28), crearMaterialToon(ROJO_PELIGRO));
  aro.castShadow = true;
  const barra = caja(1.16, 0.13, 0.08, ROJO_PELIGRO, { aristas: false });
  barra.rotation.z = Math.PI / 4;
  grupo.add(aro, barra);

  const etiqueta = placa(
    crearTexturaEtiqueta({ texto: 'NO ES DEL BANCO', fondo: '#FFFFFF', colorTexto: '#FF3B30' }),
    2.0,
    0.5,
    { y: -0.88, z: 0.1 }
  );
  grupo.add(etiqueta);

  return { grupo, aro, barra, etiqueta };
}

function crearPolvo() {
  const grupo = new THREE.Group();
  grupo.name = 'polvo_telarana';

  // Motas de polvo alrededor de la cuenta abandonada (quedan detrÃ¡s de la tarjeta).
  const puntos = [
    [-1.35, 1.15, 0.2], [1.25, 0.95, 0.25], [-0.75, 0.5, 0.3], [0.85, 1.45, 0.2],
    [-1.6, 1.8, 0.15], [1.55, 2.0, 0.2], [-0.35, 2.35, 0.25], [1.05, 0.45, 0.3],
    [-1.05, 2.6, 0.2], [1.75, 1.25, 0.15],
  ];
  for (const [x, y, z] of puntos) {
    const mota = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xb8b2a4, transparent: true, opacity: 0.7 })
    );
    mota.position.set(x, y, z);
    mota.userData.sinContorno = true;
    grupo.add(mota);
  }

  /**
   * TelaraÃ±a de esquina: radios que nacen en el anclaje e hilos que se aflojan entre radios.
   * `anguloBase` y `abertura` (en radianes) definen el abanico que cubre.
   */
  function telarana(anclaje, radio, vueltas, anguloBase, abertura) {
    const posicion = [];
    const radios = 7;
    const anguloDe = (r) => anguloBase + (r / (radios - 1)) * abertura;
    for (let r = 0; r < radios; r++) {
      posicion.push(anclaje.x, anclaje.y, anclaje.z);
      posicion.push(
        anclaje.x + Math.cos(anguloDe(r)) * radio,
        anclaje.y + Math.sin(anguloDe(r)) * radio,
        anclaje.z
      );
    }
    for (let v = 1; v <= vueltas; v++) {
      const fraccion = v / vueltas;
      for (let r = 0; r < radios - 1; r++) {
        let previa = null;
        for (let s = 0; s <= 4; s++) {
          const t = s / 4;
          const ang = anguloDe(r) + (anguloDe(r + 1) - anguloDe(r)) * t;
          const alcance = radio * fraccion * (1 - Math.sin(t * Math.PI) * 0.1);
          const punto = [
            anclaje.x + Math.cos(ang) * alcance,
            anclaje.y + Math.sin(ang) * alcance,
            anclaje.z,
          ];
          if (previa) posicion.push(...previa, ...punto);
          previa = punto;
        }
      }
    }
    const geometria = new THREE.BufferGeometry();
    geometria.setAttribute('position', new THREE.Float32BufferAttribute(posicion, 3));
    const hilo = new THREE.LineSegments(
      geometria,
      new THREE.LineBasicMaterial({ color: 0x9ca3af, transparent: true, opacity: 0.5 })
    );
    hilo.userData.sinContorno = true;
    return hilo;
  }

  // Esquinas superiores izquierda y derecha: nunca delante del texto de la tarjeta.
  grupo.add(telarana({ x: -2.15, y: 3.75, z: 0.2 }, 1.05, 5, -Math.PI / 2 + 0.12, Math.PI / 2 - 0.24));
  grupo.add(telarana({ x: 2.15, y: 3.75, z: 0.2 }, 1.05, 5, Math.PI + 0.12, Math.PI / 2 - 0.24));

  return { grupo };
}

function crearMonedas() {
  const grupo = new THREE.Group();
  grupo.name = 'monedas';
  // Altura de reposo = superficie de la tarima (y = 0.08) + medio grosor de la moneda.
  const posiciones = [
    [-0.9, 0.115, 0.6], [-0.4, 0.115, 0.9], [0.2, 0.115, 0.75], [0.7, 0.115, 0.95],
    [1.0, 0.115, 0.5], [-1.2, 0.115, 0.2], [0.45, 0.18, 0.35], [-0.15, 0.18, 0.45],
  ];
  posiciones.forEach(([x, y, z], i) => {
    const moneda = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 18), crearMaterialToon(VERDE_DINERO));
    moneda.position.set(x, y, z);
    moneda.rotation.y = i * 0.4;
    moneda.castShadow = true;
    agregarAristasNegras(moneda, { anguloUmbral: 24 });
    moneda.userData.alturaReposo = y;
    grupo.add(moneda);
  });
  return { grupo };
}

function crearTarjetasBancos(logos = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'tarjetas_bancos_mexico';

  const bancos = [
    { nombre: 'BBVA', clave: 'bbva', color: '#5B2EFF', x: -1.15 },
    { nombre: 'BANORTE', clave: 'banorte', color: '#7C5CFF', x: 0 },
    { nombre: 'BANAMEX', clave: 'banamex', color: '#19D46B', x: 1.15 },
  ];

  const tarjetas = bancos.map((banco) => {
    const malla = placa(
      crearTexturaPlaca({
        ancho: 640,
        alto: 460,
        fondo: '#FFFFFF',
        borde: '#14121F',
        cabecera: logos?.[banco.clave]?.image ? ' ' : banco.nombre,
        logo: logos?.[banco.clave]?.image || null,
        colorCabecera: banco.color,
        titulo: 'BENEFICIARIOS',
        subtitulo: 'SE DESIGNAN AL ABRIR LA CUENTA',
        colorSubtitulo: '#5B2EFF',
        tamTitulo: 70,
        tamSubtitulo: 28,
        radio: 22,
      }),
      1.1,
      0.8,
      { x: banco.x, y: 1.5, z: 0.2, rotZ: (banco.x / 1.15) * 0.05 }
    );
    grupo.add(malla);
    return malla;
  });

  const check = placa(
    crearTexturaEtiqueta({ texto: 'BENEFICIARIO ASIGNADO', fondo: '#19D46B', colorTexto: '#14121F' }),
    1.9,
    0.42,
    { y: 0.82, z: 0.3 }
  );
  grupo.add(check);

  return { grupo, tarjetas, check };
}

// Textura de la lista de bancos: cabecera, renglones con viÃ±eta y pie.
function crearTexturaListaBancos() {
  return crearTexturaLienzo(760, 640, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    rectRedondeado(c, 6, 6, w - 12, h - 12, 28);
    c.fillStyle = '#FFFFFF';
    c.fill();
    c.lineWidth = 14;
    c.strokeStyle = '#14121F';
    c.stroke();

    c.save();
    rectRedondeado(c, 6, 6, w - 12, h - 12, 28);
    c.clip();
    c.fillStyle = '#5B2EFF';
    c.fillRect(0, 0, w, 128);
    c.restore();

    c.fillStyle = '#FFFFFF';
    c.font = `900 72px ${FUENTE}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('MIS BANCOS', w / 2, 68);

    const renglones = ['BANCO PICHINCHA', 'BANCO GUAYAQUIL', 'CUENTA DE AHORROS'];
    c.textAlign = 'left';
    renglones.forEach((nombre, i) => {
      const y = 212 + i * 96;
      rectRedondeado(c, 64, y - 17, 34, 34, 8);
      c.fillStyle = '#19D46B';
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = '#14121F';
      c.stroke();
      c.fillStyle = '#14121F';
      c.font = `900 44px ${FUENTE}`;
      c.fillText(nombre, 122, y);
    });

    c.fillStyle = '#5B2EFF';
    c.textAlign = 'center';
    c.font = `900 38px ${FUENTE}`;
    c.fillText('LISTA PARA LA FAMILIA', w / 2, 552);
  });
}

function crearSobreLista(logos = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'carpeta_bancos';

  // Carpeta amarilla con el papel centrado y margen de bolsillo abajo.
  grupo.add(caja(2.5, 1.95, 0.12, NARANJA_FAMILIA, { y: 1.1 }));
  const papel = placa(crearTexturaListaBancos(), 1.86, 1.566, { y: 1.16, z: 0.09 });
  grupo.add(papel);

  // Cinta fina en el margen izquierdo (nunca sobre el texto) y sello de cera en la esquina.
  grupo.add(caja(0.16, 2.1, 0.05, ROJO_PELIGRO, { x: -1.09, y: 1.1, z: 0.1, aristas: false }));
  grupo.add(cilindro(0.15, 0.07, ROJO_PELIGRO, { x: 1.08, y: 0.3, z: 0.1, lados: 18, rotX: Math.PI / 2 }));

  return { grupo, papel };
}

/**
 * Construye toda la utilerÃ­a del banco y devuelve referencias por prop.
 */
export function crearEscenaBanco({ logos = {} } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'escena_banco';

  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(48, 48), crearMaterialToon(0xf7f4ef));
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  suelo.userData.sinContorno = true;
  grupo.add(suelo);

  const tarima = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.08, 56), crearMaterialToon(0xfbf8ef));
  tarima.position.y = 0.04;
  tarima.receiveShadow = true;
  agregarAristasNegras(tarima, { anguloUmbral: 34, opacidad: 0.35 });
  grupo.add(tarima);

  const aroTarima = new THREE.Mesh(new THREE.TorusGeometry(3.46, 0.04, 8, 56), crearMaterialToon(VIOLETA_CLARO));
  aroTarima.rotation.x = Math.PI / 2;
  aroTarima.position.y = 0.085;
  grupo.add(aroTarima);

  const edificio = crearEdificio();
  edificio.grupo.position.set(-0.55, 0, -1.55);
  grupo.add(edificio.grupo);

  const cajero = crearCajero();
  cajero.grupo.position.set(1.55, 0, -0.35);
  grupo.add(cajero.grupo);

  const fila = crearFilaCobro();
  fila.grupo.position.set(0, 0, 0.9);
  grupo.add(fila.grupo);

  const mesa = crearMesaNotarial();
  mesa.grupo.position.set(0, 0, 0.55);
  grupo.add(mesa.grupo);

  const barras = crearBarras();
  barras.grupo.position.set(0, 0, 0.4);
  grupo.add(barras.grupo);

  const calendario = crearCalendario();
  calendario.grupo.position.set(0, 0, 0.15);
  grupo.add(calendario.grupo);

  const relojes = crearRelojes();
  relojes.grupo.position.set(0, 0, 0.2);
  grupo.add(relojes.grupo);

  const boveda = crearBoveda();
  boveda.grupo.position.set(0.75, 0, -1.5);
  grupo.add(boveda.grupo);

  const mapa = crearMapa();
  mapa.grupo.position.set(0, 0, 0.3);
  grupo.add(mapa.grupo);

  const documentos = crearDocumentos();
  documentos.grupo.position.set(0, 0, 0.3);
  grupo.add(documentos.grupo);

  const familia = crearFamilia();
  familia.grupo.position.set(0, 0, 0.85);
  grupo.add(familia.grupo);

  const checklist = crearChecklist();
  checklist.grupo.position.set(0, 0, -0.2);
  grupo.add(checklist.grupo);

  const firmas = crearFirmas();
  firmas.grupo.position.set(0, 0, 0.4);
  grupo.add(firmas.grupo);

  const relojArena = crearRelojArena();
  relojArena.grupo.position.set(0, 0, 0.3);
  grupo.add(relojArena.grupo);

  const prohibido = crearProhibido();
  prohibido.grupo.position.set(0.1, 1.75, 0.5);
  grupo.add(prohibido.grupo);

  const polvo = crearPolvo();
  polvo.grupo.position.set(0, 0, 0.4);
  grupo.add(polvo.grupo);

  const monedas = crearMonedas();
  monedas.grupo.position.set(0, 0, 0.3);
  grupo.add(monedas.grupo);

  const tarjetasBancos = crearTarjetasBancos(logos);
  tarjetasBancos.grupo.position.set(0, 0, 0.3);
  grupo.add(tarjetasBancos.grupo);

  const sobre = crearSobreLista(logos);
  sobre.grupo.position.set(0, 0, 0.4);
  grupo.add(sobre.grupo);

  const signo = placa(
    crearTexturaLienzo(512, 512, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.beginPath();
      c.moveTo(48, 12);
      c.lineTo(w - 48, 12);
      c.quadraticCurveTo(w - 12, 12, w - 12, 48);
      c.lineTo(w - 12, h - 48);
      c.quadraticCurveTo(w - 12, h - 12, w - 48, h - 12);
      c.lineTo(48, h - 12);
      c.quadraticCurveTo(12, h - 12, 12, h - 48);
      c.lineTo(12, 48);
      c.quadraticCurveTo(12, 12, 48, 12);
      c.closePath();
      c.fillStyle = '#19D46B';
      c.fill();
      c.lineWidth = 18;
      c.strokeStyle = '#14121F';
      c.stroke();
      c.fillStyle = '#14121F';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `900 330px ${FUENTE}`;
      c.fillText('?', w / 2, h / 2 + 16);
    }),
    0.86,
    0.86,
    { y: 1.9, z: 0.4 }
  );
  const signoPregunta = new THREE.Group();
  signoPregunta.add(signo);
  signoPregunta.position.set(0.7, 0.2, -0.5);
  grupo.add(signoPregunta);

  // Coordenadas en el sistema local del flujo: el beat 16 inclina el grupo (rotation.x = Ï€/4)
  // para que los sobres viajen de pie, de cara a cÃ¡mara, siguiendo un arco visible.
  const flujo = crearFlujoObjetosArco({
    origen: new THREE.Vector3(-1.3, 1.7, -0.99),
    destino: new THREE.Vector3(0.95, 0.74, -0.74),
    alturaArco: 1.5,
    colorAcento: 0x19d46b,
    cantidad: 6,
    velocidad: 0.34,
  });

  grupo.add(flujo.grupo);

  const flecha = crearFlecha3D({ colorHex: 0x5b2eff, grosor: 0.07 });
  grupo.add(flecha.grupo);

  const grupos = [
    edificio.grupo,
    cajero.grupo,
    fila.grupo,
    mesa.grupo,
    barras.grupo,
    calendario.grupo,
    relojes.grupo,
    boveda.grupo,
    mapa.grupo,
    documentos.grupo,
    familia.grupo,
    checklist.grupo,
    firmas.grupo,
    relojArena.grupo,
    prohibido.grupo,
    polvo.grupo,
    monedas.grupo,
    tarjetasBancos.grupo,
    sobre.grupo,
    signoPregunta,
    flujo.grupo,
    flecha.grupo,
  ];

  for (const g of grupos) g.visible = false;

  return {
    grupo,
    grupos,
    suelo,
    tarima,
    edificio,
    cajero,
    fila,
    mesa,
    barras,
    calendario,
    relojes,
    boveda,
    mapa,
    documentos,
    familia,
    checklist,
    firmas,
    relojArena,
    prohibido,
    polvo,
    monedas,
    tarjetasBancos,
    sobre,
    signoPregunta,
    flujo,
    flecha,
    logos,
  };
}


