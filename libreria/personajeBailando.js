import * as THREE from 'three';
import {
  crearMaterialToon,
  agregarAristasNegras,
} from '../motor/materiales.js';

/**
 * Crea un personaje femenino caricaturesco 3D estilizado (chibi articulado limpio)
 * con pivotes reales en hombros, codos, caderas, rodillas y coleta, y baile
 * alegre 100% determinista a ~120 BPM.
 *
 * Los pies descansan en y = 0 del grupo raíz.
 * Interfaz estricta `{ grupo, actualizar(tLocal) }` para permitir reemplazo por `.glb`.
 *
 * @param {object} [opciones]
 * @param {number} [opciones.escala=1.0]
 * @returns {{ grupo: THREE.Group, actualizar: (tLocal: number) => void }}
 */
export function crearPersonajeBailando({ escala = 1.0 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'personaje_bailando';
  grupo.scale.setScalar(escala);

  // Paleta estilizada toon
  const matPiel = crearMaterialToon(0xffd4b5);
  const matVestido = crearMaterialToon(0xe91e63); // fucsia/rojo vibrante de fiesta
  const matVestidoDetalle = crearMaterialToon(0xffd60a); // cinturón / liga amarilla
  const matCabello = crearMaterialToon(0x2c1b2e); // castaño oscuro/ciruela
  const matZapato = crearMaterialToon(0x1f2229);
  const matSuela = crearMaterialToon(0xf5f5f5);
  const matOjo = crearMaterialToon(0x141418);
  const matBrilloOjo = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const matRubor = crearMaterialToon(0xff8fab);
  const matBoca = crearMaterialToon(0x9b2242);

  // Contenedor raíz de movimiento corporal (rebote vertical y vaivén)
  const pivoteCuerpo = new THREE.Group();
  pivoteCuerpo.name = 'pivote_cuerpo';
  grupo.add(pivoteCuerpo);

  // --- CADERA Y FALDA DEL VESTIDO ---
  const pivoteCadera = new THREE.Group();
  pivoteCadera.name = 'pivote_cadera';
  pivoteCadera.position.set(0, 0.56, 0);
  pivoteCuerpo.add(pivoteCadera);

  const falda = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.30, 0.34, 18),
    matVestido
  );
  falda.position.y = -0.05;
  falda.castShadow = true;
  falda.receiveShadow = true;
  agregarAristasNegras(falda, { anguloUmbral: 26 });
  pivoteCadera.add(falda);

  const cinturon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.155, 0.05, 18),
    matVestidoDetalle
  );
  cinturon.position.y = 0.11;
  agregarAristasNegras(cinturon, { anguloUmbral: 28 });
  pivoteCadera.add(cinturon);

  // --- TORSO ---
  const pivoteTorso = new THREE.Group();
  pivoteTorso.name = 'pivote_torso';
  pivoteTorso.position.set(0, 0.13, 0);
  pivoteCadera.add(pivoteTorso);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.135, 0.30, 16),
    matVestido
  );
  torso.position.y = 0.15;
  torso.castShadow = true;
  torso.receiveShadow = true;
  agregarAristasNegras(torso, { anguloUmbral: 26 });
  pivoteTorso.add(torso);

  const cuello = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.065, 0.09, 12),
    matPiel
  );
  cuello.position.y = 0.33;
  pivoteTorso.add(cuello);

  // --- CABEZA, EXPRESIÓN TOON Y COLETA ---
  const pivoteCabeza = new THREE.Group();
  pivoteCabeza.name = 'pivote_cabeza';
  pivoteCabeza.position.set(0, 0.38, 0);
  pivoteTorso.add(pivoteCabeza);

  const radioCabeza = 0.215;
  const cabeza = new THREE.Mesh(
    new THREE.SphereGeometry(radioCabeza, 18, 14),
    matPiel
  );
  cabeza.position.y = radioCabeza * 0.92;
  cabeza.castShadow = true;
  cabeza.receiveShadow = true;
  agregarAristasNegras(cabeza, { anguloUmbral: 35, opacidad: 0.5 });
  pivoteCabeza.add(cabeza);

  // Casco de cabello + flequillo estilizado
  const cabelloBase = new THREE.Mesh(
    new THREE.SphereGeometry(radioCabeza * 1.06, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    matCabello
  );
  cabelloBase.position.set(0, radioCabeza * 0.96, -0.02);
  cabelloBase.rotation.x = -0.18;
  cabelloBase.castShadow = true;
  pivoteCabeza.add(cabelloBase);

  const flequilloIzq = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 12, 10),
    matCabello
  );
  flequilloIzq.scale.set(1.25, 0.72, 0.7);
  flequilloIzq.position.set(-0.095, radioCabeza * 1.48, 0.145);
  pivoteCabeza.add(flequilloIzq);

  const flequilloDer = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 12, 10),
    matCabello
  );
  flequilloDer.scale.set(1.25, 0.72, 0.7);
  flequilloDer.position.set(0.095, radioCabeza * 1.48, 0.145);
  pivoteCabeza.add(flequilloDer);

  // Coleta con pivote independiente para rebote sincronizado
  const pivoteColeta = new THREE.Group();
  pivoteColeta.name = 'pivote_coleta';
  pivoteColeta.position.set(0, radioCabeza * 1.42, -radioCabeza * 0.92);
  pivoteCabeza.add(pivoteColeta);

  const liga = new THREE.Mesh(
    new THREE.TorusGeometry(0.052, 0.018, 8, 14),
    matVestidoDetalle
  );
  liga.rotation.x = Math.PI / 2;
  pivoteColeta.add(liga);

  const coletaSup = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 12, 10),
    matCabello
  );
  coletaSup.scale.set(0.85, 1.45, 0.85);
  coletaSup.position.set(0, -0.09, -0.08);
  coletaSup.rotation.x = 0.55;
  coletaSup.castShadow = true;
  pivoteColeta.add(coletaSup);

  const coletaPunta = new THREE.Mesh(
    new THREE.ConeGeometry(0.075, 0.22, 12),
    matCabello
  );
  coletaPunta.position.set(0, -0.24, -0.16);
  coletaPunta.rotation.x = Math.PI + 0.35;
  coletaPunta.castShadow = true;
  pivoteColeta.add(coletaPunta);

  // Ojos, brillos, rubor y sonrisa toon
  for (const signoX of [-1, 1]) {
    const ojo = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), matOjo);
    ojo.scale.set(0.9, 1.15, 0.6);
    ojo.position.set(signoX * 0.075, radioCabeza * 0.98, radioCabeza * 0.92);
    pivoteCabeza.add(ojo);

    const brillo = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), matBrilloOjo);
    brillo.position.set(
      signoX * 0.075 + 0.008,
      radioCabeza * 1.03,
      radioCabeza * 0.99
    );
    pivoteCabeza.add(brillo);

    const rubor = new THREE.Mesh(new THREE.CircleGeometry(0.028, 12), matRubor);
    rubor.position.set(signoX * 0.115, radioCabeza * 0.80, radioCabeza * 0.89);
    rubor.rotation.y = signoX * 0.35;
    pivoteCabeza.add(rubor);
  }

  const sonrisa = new THREE.Mesh(
    new THREE.TorusGeometry(0.042, 0.009, 8, 14, Math.PI),
    matBoca
  );
  sonrisa.position.set(0, radioCabeza * 0.76, radioCabeza * 0.94);
  sonrisa.rotation.z = Math.PI;
  pivoteCabeza.add(sonrisa);

  // --- BRAZOS ARTICULADOS (Hombro -> Codo -> Mano) ---
  function crearBrazo(signoX) {
    const hombro = new THREE.Group();
    hombro.name = signoX < 0 ? 'pivote_hombro_izq' : 'pivote_hombro_der';
    hombro.position.set(signoX * 0.185, 0.27, 0);

    const esferaHombro = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 10, 8),
      matVestido
    );
    hombro.add(esferaHombro);

    const brazoSup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.032, 0.21, 10),
      matPiel
    );
    brazoSup.position.y = -0.105;
    brazoSup.castShadow = true;
    agregarAristasNegras(brazoSup, { anguloUmbral: 32, opacidad: 0.45 });
    hombro.add(brazoSup);

    const codo = new THREE.Group();
    codo.name = signoX < 0 ? 'pivote_codo_izq' : 'pivote_codo_der';
    codo.position.set(0, -0.21, 0);
    hombro.add(codo);

    const antebrazo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.031, 0.027, 0.20, 10),
      matPiel
    );
    antebrazo.position.y = -0.10;
    antebrazo.castShadow = true;
    agregarAristasNegras(antebrazo, { anguloUmbral: 32, opacidad: 0.45 });
    codo.add(antebrazo);

    const mano = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), matPiel);
    mano.position.y = -0.21;
    mano.castShadow = true;
    codo.add(mano);

    pivoteTorso.add(hombro);
    return { hombro, codo };
  }

  const brazoIzq = crearBrazo(-1);
  const brazoDer = crearBrazo(1);

  // --- PIERNAS ARTICULADAS (Cadera -> Rodilla -> Zapato) ---
  function crearPierna(signoX) {
    const cadera = new THREE.Group();
    cadera.name = signoX < 0 ? 'pivote_cadera_izq' : 'pivote_cadera_der';
    cadera.position.set(signoX * 0.092, -0.06, 0);

    const muslo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.042, 0.24, 10),
      matPiel
    );
    muslo.position.y = -0.12;
    muslo.castShadow = true;
    cadera.add(muslo);

    const rodilla = new THREE.Group();
    rodilla.name = signoX < 0 ? 'pivote_rodilla_izq' : 'pivote_rodilla_der';
    rodilla.position.set(0, -0.24, 0);
    cadera.add(rodilla);

    const pantorrilla = new THREE.Mesh(
      new THREE.CylinderGeometry(0.040, 0.033, 0.22, 10),
      matPiel
    );
    pantorrilla.position.y = -0.11;
    pantorrilla.castShadow = true;
    rodilla.add(pantorrilla);

    const zapato = new THREE.Mesh(
      new THREE.BoxGeometry(0.088, 0.065, 0.155),
      matZapato
    );
    zapato.position.set(0, -0.225, 0.032);
    zapato.castShadow = true;
    agregarAristasNegras(zapato, { anguloUmbral: 26 });
    rodilla.add(zapato);

    const suela = new THREE.Mesh(
      new THREE.BoxGeometry(0.092, 0.018, 0.16),
      matSuela
    );
    suela.position.set(0, -0.258, 0.032);
    rodilla.add(suela);

    pivoteCadera.add(cadera);
    return { cadera, rodilla };
  }

  const piernaIzq = crearPierna(-1);
  const piernaDer = crearPierna(1);

  /**
   * Actualiza la animación de baile 100% determinista a ~120 BPM (2 beats/s).
   * @param {number} tLocal Tiempo local en segundos
   */
  function actualizar(tLocal) {
    // 120 BPM => 2 pulsos por segundo
    const pulsos = tLocal * 2.0;
    const fasePulso = pulsos * Math.PI; // medio ciclo por pulso
    const faseGroove = pulsos * Math.PI * 0.5; // alternancia izquierda/derecha cada 2 pulsos

    // Rebote alegre de cadera y rodillas sincronizado al beat
    const rebote = Math.abs(Math.sin(fasePulso));
    const flexion = 1.0 - rebote; // pico de flexión justo en cada golpe del beat

    pivoteCuerpo.position.y = -0.042 * flexion;
    pivoteCuerpo.position.x = Math.sin(faseGroove) * 0.065;

    // Balanceo de cadera y giro del torso
    const vaiven = Math.sin(faseGroove);
    pivoteCadera.rotation.z = vaiven * 0.09;
    pivoteTorso.rotation.y = vaiven * 0.26;
    pivoteTorso.rotation.z = -vaiven * 0.07;

    // Cabeza animada y coleta rebotando con leve desfase secundario
    pivoteCabeza.rotation.z = Math.sin(faseGroove + 0.35) * 0.11;
    pivoteCabeza.rotation.x = 0.055 * Math.sin(fasePulso * 2.0);
    pivoteColeta.rotation.x = -0.22 + 0.34 * Math.sin(fasePulso * 2.0 - 0.55);
    pivoteColeta.rotation.z = Math.sin(faseGroove - 0.45) * 0.18;

    // Brazos alternando arriba celebrando y abiertos a los lados
    const mezclaIzq = 0.5 + 0.5 * Math.sin(faseGroove);
    const mezclaDer = 1.0 - mezclaIzq;
    const bombeo = 0.14 * Math.sin(fasePulso * 2.0);

    // Brazo izquierdo
    brazoIzq.hombro.rotation.z = -(1.15 + mezclaIzq * 1.45 + bombeo);
    brazoIzq.hombro.rotation.x = -0.18 * mezclaIzq;
    brazoIzq.codo.rotation.z = -(0.35 + (1 - mezclaIzq) * 0.55);
    brazoIzq.codo.rotation.x = -0.28;

    // Brazo derecho
    brazoDer.hombro.rotation.z = 1.15 + mezclaDer * 1.45 + bombeo;
    brazoDer.hombro.rotation.x = -0.18 * mezclaDer;
    brazoDer.codo.rotation.z = 0.35 + (1 - mezclaDer) * 0.55;
    brazoDer.codo.rotation.x = -0.28;

    // Piernas flexionando rítmicamente con cambio de peso
    const pasoIzq = Math.max(0, vaiven);
    const pasoDer = Math.max(0, -vaiven);

    piernaIzq.cadera.rotation.x = -0.18 * flexion - 0.16 * pasoIzq;
    piernaIzq.rodilla.rotation.x = 0.34 * flexion + 0.24 * pasoIzq;

    piernaDer.cadera.rotation.x = -0.18 * flexion - 0.16 * pasoDer;
    piernaDer.rodilla.rotation.x = 0.34 * flexion + 0.24 * pasoDer;
  }

  // Pose inicial en t = 0
  actualizar(0);

  return {
    grupo,
    actualizar,
  };
}
