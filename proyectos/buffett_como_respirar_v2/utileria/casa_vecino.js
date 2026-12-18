// Prop 4: Casa tranquila + poste con letrero giratorio (verde/rojo) + megáfono nervioso + llave dorada
import * as THREE from 'three';
import { PALETA_BUFFETT, crearPiezaToon, crearPlacaCartel, sujetar } from './paleta.js';

export function crearCasaVecino() {
  const grupo = new THREE.Group();
  grupo.name = 'prop_casa_vecino';

  // 1. Casa acogedora e inmutable a la izquierda-centro (apoyada en y = 0)
  const grupoCasa = new THREE.Group();
  grupoCasa.position.set(-0.55, 0, -0.15);
  grupo.add(grupoCasa);

  const cuerpoCasa = crearPiezaToon(
    new THREE.BoxGeometry(1.9, 1.45, 1.6),
    PALETA_BUFFETT.papelLuz,
    { nombre: 'casa_crema' }
  );
  cuerpoCasa.position.y = 0.725;
  grupoCasa.add(cuerpoCasa);

  // Techo a dos aguas (ExtrudeGeometry triangular) en azul (#4A7BA7)
  const formaTecho = new THREE.Shape();
  formaTecho.moveTo(-1.12, 0);
  formaTecho.lineTo(0, 0.88);
  formaTecho.lineTo(1.12, 0);
  formaTecho.closePath();

  const geoTecho = new THREE.ExtrudeGeometry(formaTecho, {
    depth: 1.82,
    bevelEnabled: false,
  });
  geoTecho.translate(0, 0, -0.91);
  const techo = crearPiezaToon(geoTecho, PALETA_BUFFETT.azulInvierno, {
    nombre: 'techo_casa_azul',
  });
  techo.position.y = 1.44;
  grupoCasa.add(techo);

  // Puerta y 2 ventanas cálidas
  const puerta = crearPiezaToon(
    new THREE.BoxGeometry(0.45, 0.86, 0.08),
    PALETA_BUFFETT.madera
  );
  puerta.position.set(0, 0.43, 0.81);
  grupoCasa.add(puerta);

  for (const wx of [-0.56, 0.56]) {
    const marco = crearPiezaToon(
      new THREE.BoxGeometry(0.42, 0.42, 0.08),
      PALETA_BUFFETT.maderaOscura
    );
    marco.position.set(wx, 0.92, 0.81);
    grupoCasa.add(marco);

    const vidrio = crearPiezaToon(
      new THREE.BoxGeometry(0.32, 0.32, 0.09),
      PALETA_BUFFETT.mostazaLuz,
      { conAristas: false }
    );
    vidrio.position.set(wx, 0.92, 0.82);
    grupoCasa.add(vidrio);
  }

  // 2. Poste con letrero giratorio de 2 caras junto al jardín
  const grupoPoste = new THREE.Group();
  grupoPoste.position.set(1.22, 0, 0.35);
  grupo.add(grupoPoste);

  const poste = crearPiezaToon(
    new THREE.CylinderGeometry(0.065, 0.08, 1.85, 10),
    PALETA_BUFFETT.maderaOscura
  );
  poste.position.y = 0.925;
  grupoPoste.add(poste);

  const grupoCartel = new THREE.Group();
  grupoCartel.position.set(0, 1.56, 0);
  grupoPoste.add(grupoCartel);

  // Cara A (0°): Verde "HOY: $$$" / "EL DOBLE"
  const caraVerde = crearPlacaCartel('HOY: $$$', {
    ancho: 1.48,
    alto: 0.78,
    grosor: 0.07,
    fondoHex: '#2E8B57',
    textoHex: '#FFFBF2',
    subtexto: 'EL DOBLE',
    tamFuente: 82,
  });
  caraVerde.position.z = 0.036;
  grupoCartel.add(caraVerde);

  // Cara B (180°): Rojo "HOY: $" / "REGALADA"
  const caraRoja = crearPlacaCartel('HOY: $', {
    ancho: 1.48,
    alto: 0.78,
    grosor: 0.07,
    fondoHex: '#D45542',
    textoHex: '#FFFBF2',
    subtexto: 'REGALADA',
    tamFuente: 86,
  });
  caraRoja.position.z = -0.036;
  caraRoja.rotation.y = Math.PI;
  grupoCartel.add(caraRoja);

  // 3. Megáfono caricaturesco montado en brazo articulado que tiembla
  const grupoMegafono = new THREE.Group();
  grupoMegafono.position.set(1.55, 0.82, 0.55);
  grupo.add(grupoMegafono);

  const baseBrazo = crearPiezaToon(
    new THREE.CylinderGeometry(0.14, 0.18, 0.14, 12),
    PALETA_BUFFETT.tintaSuave
  );
  baseBrazo.position.y = -0.75;
  grupoMegafono.add(baseBrazo);

  const mastil = crearPiezaToon(
    new THREE.CylinderGeometry(0.035, 0.035, 0.75, 8),
    PALETA_BUFFETT.mostazaOscuro
  );
  mastil.position.y = -0.37;
  grupoMegafono.add(mastil);

  const conoMegafono = crearPiezaToon(
    new THREE.CylinderGeometry(0.32, 0.10, 0.58, 16),
    PALETA_BUFFETT.terracota,
    { nombre: 'cono_megafono' }
  );
  conoMegafono.rotation.z = Math.PI / 2;
  conoMegafono.position.x = -0.15;
  grupoMegafono.add(conoMegafono);

  const boquilla = crearPiezaToon(
    new THREE.CylinderGeometry(0.11, 0.11, 0.18, 12),
    PALETA_BUFFETT.mostazaLuz
  );
  boquilla.rotation.z = Math.PI / 2;
  boquilla.position.x = 0.18;
  grupoMegafono.add(boquilla);

  // 4. Bandeja de madera y llave dorada que cae en rebaja
  const bandeja = crearPiezaToon(
    new THREE.BoxGeometry(0.92, 0.08, 0.56),
    PALETA_BUFFETT.madera
  );
  bandeja.position.set(0.35, 0.04, 1.32);
  bandeja.visible = false;
  grupo.add(bandeja);

  const grupoLlave = new THREE.Group();
  const aroLlave = crearPiezaToon(
    new THREE.TorusGeometry(0.13, 0.04, 8, 16),
    PALETA_BUFFETT.mostazaLuz
  );
  aroLlave.rotation.x = Math.PI / 2;
  aroLlave.position.x = -0.18;
  grupoLlave.add(aroLlave);

  const vastagoLlave = crearPiezaToon(
    new THREE.BoxGeometry(0.36, 0.05, 0.06),
    PALETA_BUFFETT.mostazaLuz
  );
  vastagoLlave.position.x = 0.08;
  grupoLlave.add(vastagoLlave);

  const diente1 = crearPiezaToon(
    new THREE.BoxGeometry(0.05, 0.05, 0.11),
    PALETA_BUFFETT.mostazaLuz
  );
  diente1.position.set(0.16, 0, 0.06);
  grupoLlave.add(diente1);

  const diente2 = crearPiezaToon(
    new THREE.BoxGeometry(0.05, 0.05, 0.09),
    PALETA_BUFFETT.mostazaLuz
  );
  diente2.position.set(0.24, 0, 0.05);
  grupoLlave.add(diente2);

  grupoLlave.position.set(0.35, 1.5, 1.32);
  grupoLlave.visible = false;
  grupo.add(grupoLlave);

  function actualizar(t, estado = {}) {
    const {
      progresoGiro = 0, // 0 = verde, 1 = rojo
      vibracion = 0, // 0..1
      progresoLlave = 0, // 0..1
    } = estado;

    // Giro con pequeño sobreimpulso elástico
    const g = sujetar(progresoGiro, 0, 1);
    const s = 1.70158;
    const tInv = g - 1;
    const easeBack = 1 + (s + 1) * tInv * tInv * tInv + s * tInv * tInv;
    grupoCartel.rotation.y = Math.PI * (g === 0 ? 0 : g === 1 ? 1 : easeBack);

    // Vibración del megáfono
    const vib = Math.sin(t * 42.0) * 0.14 * vibracion;
    grupoMegafono.rotation.z = vib;
    grupoMegafono.rotation.y = Math.cos(t * 28.0) * 0.08 * vibracion;

    // Bandeja y caída de la llave dorada
    if (progresoLlave > 0.01) {
      bandeja.visible = true;
      grupoLlave.visible = true;
      const pl = sujetar(progresoLlave, 0, 1);
      bandeja.scale.setScalar(Math.min(1, pl * 3));
      const yCaida = 0.14 + (1 - pl) * (1 - pl) * 1.45;
      grupoLlave.position.set(0.35, yCaida, 1.32);
      grupoLlave.rotation.y = (1 - pl) * 2.4;
    } else {
      bandeja.visible = false;
      grupoLlave.visible = false;
    }
  }

  return { grupo, actualizar };
}
