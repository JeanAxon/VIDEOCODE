// Tarjeta/pantalla de cuenta bancaria estilo app (ejemplo ficticio inspirado en Banco Pichincha).
// Incluye candado azul 3D, carteles de bloqueo y sello de herencia.
import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import { crearTexturaTarjeta, crearTexturaPlaca, crearTexturaSello, crearTexturaEtiqueta } from './texturas.js';

const BANCOS = ['pichincha', 'guayaquil', 'bbva', 'banorte', 'banamex'];
const EXT_LOGO = {
  pichincha: 'svg',
  guayaquil: 'png',
  bbva: 'svg',
  banorte: 'svg',
  banamex: 'svg',
};

/**
 * Intenta cargar los logos desde proyectos/dinero_banco_fallecido/assets/logos/.
 * Si el archivo no existe devuelve null y la tarjeta usa el nombre en texto (decisión #134).
 */
export async function precargarLogos() {
  const cargador = new THREE.TextureLoader();
  const mapa = {};
  await Promise.all(
    BANCOS.map(async (banco) => {
      mapa[banco] = null;
      const ext = EXT_LOGO[banco];
      const candidatos = ext ? [ext] : ['png', 'webp', 'svg'];
      for (const e of candidatos) {
        const url = `./assets/logos/${banco}.${e}`;
        try {
          const respuesta = await fetch(url, { method: 'HEAD' });
          if (!respuesta.ok) continue;
          const textura = await cargador.loadAsync(url);
          textura.colorSpace = THREE.SRGBColorSpace;
          mapa[banco] = textura;
          return;
        } catch (_) {
          // Sin archivo: se continúa con el marcador de texto.
        }
      }
    })
  );
  return mapa;
}

function placa(textura, ancho, alto, { x = 0, y = 0, z = 0, rotZ = 0, rotY = 0 } = {}) {
  const malla = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshBasicMaterial({ map: textura, transparent: true, depthWrite: false })
  );
  malla.position.set(x, y, z);
  malla.rotation.set(0, rotY, rotZ);
  malla.userData.sinContorno = true;
  return malla;
}

function caja(ancho, alto, profundo, color, { x = 0, y = 0, z = 0, aristas = true } = {}) {
  const malla = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, profundo), crearMaterialToon(color));
  malla.position.set(x, y, z);
  malla.castShadow = true;
  malla.receiveShadow = true;
  if (aristas) agregarAristasNegras(malla, { anguloUmbral: 28 });
  return malla;
}

/** Crea la tarjeta de cuenta con todos sus aditamentos (candado, carteles y sello). */
export function crearTarjetaCuenta({ logos = {} } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'tarjeta_cuenta';

  const logotipo = logos?.pichincha?.image || null;
  const textura = crearTexturaTarjeta({ logotipo });

  const cuerpo = caja(3.3, 2.0, 0.14, 0xffffff);
  grupo.add(cuerpo);

  const frente = placa(textura, 3.2, 1.94, { z: 0.075 });
  grupo.add(frente);

  const reverso = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.94),
    crearMaterialToon(0xf7f4ea)
  );
  reverso.position.z = -0.075;
  reverso.rotation.y = Math.PI;
  grupo.add(reverso);

  // Capa de "congelamiento" que aparece cuando el banco bloquea la cuenta.
  const capaHielo = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.94),
    new THREE.MeshBasicMaterial({ color: 0xcfe3f7, transparent: true, opacity: 0.0, depthWrite: false })
  );
  capaHielo.position.z = 0.086;
  capaHielo.visible = false;
  capaHielo.userData.sinContorno = true;
  grupo.add(capaHielo);

  // Candado azul 3D.
  const candado = new THREE.Group();
  candado.name = 'candado';
  const cuerpoCandado = caja(0.78, 0.62, 0.3, 0x0f265c);
  candado.add(cuerpoCandado);
  const arco = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.062, 8, 20, Math.PI),
    crearMaterialToon(0x5b2eff)
  );
  arco.position.y = 0.31;
  arco.rotation.z = 0;
  agregarAristasNegras(arco, { anguloUmbral: 24 });
  candado.add(arco);
  const ojo = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 12), crearMaterialToon(0xffdd00));
  ojo.rotation.x = Math.PI / 2;
  ojo.position.set(0, -0.02, 0.18);
  candado.add(ojo);
  candado.visible = false;
  grupo.add(candado);

  const cartelBloqueo = placa(
    crearTexturaPlaca({
      ancho: 900,
      alto: 220,
      fondo: '#FF3B30',
      borde: '#14121F',
      titulo: 'CUENTA BLOQUEADA',
      colorTitulo: '#FFFFFF',
      tamTitulo: 112,
      radio: 30,
    }),
    2.7,
    0.66,
    { y: -1.42, z: 0.2 }
  );
  cartelBloqueo.visible = false;
  grupo.add(cartelBloqueo);

  const cartelDocumentos = placa(
    crearTexturaPlaca({
      ancho: 900,
      alto: 220,
      fondo: '#FFFFFF',
      borde: '#FF3B30',
      titulo: 'FALTAN DOCUMENTOS',
      colorTitulo: '#FF3B30',
      tamTitulo: 104,
      radio: 30,
    }),
    2.5,
    0.62,
    { y: -1.44, z: 0.22 }
  );
  cartelDocumentos.visible = false;
  grupo.add(cartelDocumentos);

  const selloHerencia = placa(crearTexturaSello({ texto: 'HERENCIA', subtexto: 'DINERO DE TODOS' }), 1.35, 1.35, {
    x: 1.0,
    y: 0.52,
    z: 0.12,
    rotZ: -0.22,
  });
  selloHerencia.visible = false;
  grupo.add(selloHerencia);

  const etiquetaEjemplo = placa(
    crearTexturaEtiqueta({ texto: 'EJEMPLO FICTICIO', fondo: '#FFDD00', colorTexto: '#14121F' }),
    1.9,
    0.6,
    { x: -0.55, y: 1.22, z: 0.12, rotZ: -0.04 }
  );
  etiquetaEjemplo.visible = false;
  grupo.add(etiquetaEjemplo);

  const brillo = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 2.3),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false })
  );
  brillo.position.z = -0.11;
  brillo.userData.sinContorno = true;
  grupo.add(brillo);

  return {
    grupo,
    cuerpo,
    frente,
    capaHielo,
    candado,
    cartelBloqueo,
    cartelDocumentos,
    selloHerencia,
    etiquetaEjemplo,
  };
}

