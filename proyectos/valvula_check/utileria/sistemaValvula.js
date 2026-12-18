import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import { crearResorte, crearTuberiaCurva, crearValvula } from '@libreria/mecanismos.js';
import { crearFlecha3D, crearFlujoCurva } from '@libreria/diagramas.js';
import { crearCapa2D } from '@libreria/capas2d.js';

/**
 * Construye una sola vez toda la maqueta 3D+2D de la válvula antirretorno (check valve)
 * reutilizando primitivas de @libreria/mecanismos, @libreria/diagramas y @libreria/capas2d.
 */
export function asegurarSistemaValvula(ctx) {
  if (ctx.valvulaSys) return ctx.valvulaSys;

  const raiz = new THREE.Group();
  raiz.name = 'maqueta_valvula_check';
  raiz.position.set(0, -0.15, 0);

  // Base de maqueta cálida
  const basePlaca = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.24, 2.4),
    crearMaterialToon(0xe5dccb)
  );
  basePlaca.position.set(0, -1.65, 0);
  basePlaca.receiveShadow = true;
  agregarAristasNegras(basePlaca, { umbral: 30 });
  raiz.add(basePlaca);

  // Tubería principal horizontal semitransparente (para ver el flujo y mecanismo)
  const tuberia = crearTuberiaCurva({
    puntos: [
      new THREE.Vector3(-2.7, 0, 0),
      new THREE.Vector3(-0.9, 0, 0),
      new THREE.Vector3(0.9, 0, 0),
      new THREE.Vector3(2.7, 0, 0),
    ],
    radio: 0.42,
    colorHex: 0xcbd5e1,
    colorBrida: 0x475569,
    opacidad: 0.34,
    conBridas: true,
    nombre: 'tuberia_principal',
  });
  raiz.add(tuberia.grupo);

  // Cámara central ensanchada (cuerpo cristal de la válvula check)
  const camara = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.72, 1.95, 24),
    crearMaterialToon(0x93c5fd, null, { transparent: true, opacity: 0.26, depthWrite: false })
  );
  camara.rotation.z = Math.PI / 2;
  raiz.add(camara);

  // Anillos metálicos de sujeción de la cámara
  const matAnillo = crearMaterialToon(0x475569);
  for (const xPos of [-0.96, 0.96]) {
    const anillo = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.14, 24), matAnillo);
    anillo.rotation.z = Math.PI / 2;
    anillo.position.x = xPos;
    anillo.castShadow = true;
    agregarAristasNegras(anillo, { umbral: 26 });
    raiz.add(anillo);
  }

  // Asiento cónico izquierdo (donde se clava la bola al sellar)
  const asiento = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.56, 0.26, 22, 1, true),
    crearMaterialToon(0x334155, null, { side: THREE.DoubleSide })
  );
  asiento.rotation.z = Math.PI / 2;
  asiento.position.x = -0.68;
  raiz.add(asiento);

  // Tope trasero derecho del resorte
  const tope = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.95, 0.22),
    crearMaterialToon(0x475569)
  );
  tope.position.x = 0.84;
  tope.castShadow = true;
  agregarAristasNegras(tope, { umbral: 25 });
  raiz.add(tope);

  // Grupo interno (bola + resorte) para mostrar/ocultar en beat 2 ("sin la pieza")
  const mecanismoInterno = new THREE.Group();
  mecanismoInterno.name = 'mecanismo_interno';

  const bola = new THREE.Mesh(
    new THREE.SphereGeometry(0.41, 24, 18),
    crearMaterialToon(0xf59e0b)
  );
  bola.position.set(-0.34, 0, 0);
  bola.castShadow = true;
  agregarAristasNegras(bola, { umbral: 35 });
  mecanismoInterno.add(bola);

  // Resorte helicoidal anclado en el tope derecho (x = 0.80) apuntando hacia -X
  const resorte = crearResorte({
    vueltas: 7,
    radio: 0.24,
    radioAlambre: 0.045,
    longitudBase: 1.05,
    colorHex: 0x64748b,
    nombre: 'resorte_check',
  });
  resorte.grupo.rotation.z = Math.PI / 2; // +Y pasa a -X
  resorte.grupo.position.set(0.80, 0, 0);
  mecanismoInterno.add(resorte.grupo);
  raiz.add(mecanismoInterno);

  // Llave / válvula de entrada a la izquierda (para el gancho en beat 1)
  const llave = crearValvula({
    radioCuerpo: 0.34,
    colorCuerpo: 0x64748b,
    colorManija: 0xef4444,
    nombre: 'llave_entrada',
  });
  llave.grupo.position.set(-2.1, 0, 0);
  raiz.add(llave.grupo);

  // Flujo de agua limpia (izq -> der)
  const flujoLimpio = crearFlujoCurva(
    [
      new THREE.Vector3(-2.6, 0, 0),
      new THREE.Vector3(-0.7, 0.16, 0.14),
      new THREE.Vector3(0.4, 0.24, 0.16),
      new THREE.Vector3(2.6, 0, 0),
    ],
    { colorHex: 0x38bdf8, cantidad: 28, radio: 0.095, velocidad: 0.55, forma: 'capsula', nombre: 'flujo_limpio' }
  );
  raiz.add(flujoLimpio.malla);

  // Flujo de reflujo / agua sucia (der -> izq)
  const flujoSucio = crearFlujoCurva(
    [
      new THREE.Vector3(2.6, 0, 0),
      new THREE.Vector3(0.8, 0.06, 0),
      new THREE.Vector3(-0.8, -0.04, 0),
      new THREE.Vector3(-2.6, 0, 0),
    ],
    { colorHex: 0x84cc16, cantidad: 24, radio: 0.1, velocidad: 0.48, forma: 'esfera', nombre: 'flujo_sucio' }
  );
  flujoSucio.malla.visible = false;
  raiz.add(flujoSucio.malla);

  // Flechas 3D de presión
  const flechaAdelante = crearFlecha3D({
    origen: new THREE.Vector3(-2.1, 1.15, 0),
    destino: new THREE.Vector3(-0.4, 1.15, 0),
    colorHex: 0x0284c7,
    grosor: 0.085,
    nombre: 'flecha_adelante',
  });
  raiz.add(flechaAdelante.grupo);

  const flechaReflujo = crearFlecha3D({
    origen: new THREE.Vector3(2.1, 1.15, 0),
    destino: new THREE.Vector3(0.4, 1.15, 0),
    colorHex: 0xef4444,
    grosor: 0.085,
    nombre: 'flecha_reflujo',
  });
  flechaReflujo.grupo.visible = false;
  raiz.add(flechaReflujo.grupo);

  ctx.escena.add(raiz);

  // Capa 2D determinista para badges, tarjetas y medidor
  const capa2d = crearCapa2D();
  const badgeFlujo = capa2d.crearInsigniaEstado({ texto: 'FLUJO NORMAL', variante: 'info', x: 360, y: 270 });
  const badgePeligro = capa2d.crearInsigniaEstado({ texto: '¡REFLUJO CONTAMINADO!', variante: 'error', x: 360, y: 270 });
  const badgeSello = capa2d.crearInsigniaEstado({ texto: 'SELLO HERMÉTICO', variante: 'ok', x: 360, y: 270 });
  const tarjetaSello = capa2d.crearTarjetaDato({
    titulo: 'REFLUJO BLOQUEADO',
    valor: 100,
    sufijo: '%',
    subtitulo: 'Presión inversa + resorte',
    colorAcento: '#22c55e',
    x: 360,
    y: 970,
  });
  const medidorFinal = capa2d.crearMedidorCircular({
    etiqueta: 'FÍSICA PURA',
    porcentaje: 100,
    colorAcento: '#22c55e',
    x: 360,
    y: 950,
    radio: 76,
  });

  /** Posiciona la bola y comprime el resorte en función de apertura [0=sellado, 1=abierto]. */
  function fijarAperturaCheck(apertura01) {
    const a = Math.max(0, Math.min(1, Number(apertura01) || 0));
    const xBola = -0.36 + a * 0.62; // -0.36 sellada -> +0.26 abierta
    bola.position.x = xBola;
    // Compresión proporcional del resorte anclado en x=0.80
    const comp = a * 0.56;
    resorte.fijarCompresion(comp);
  }

  function reiniciarFrame() {
    capa2d.ocultarTodo();
    mecanismoInterno.visible = true;
    llave.grupo.visible = true;
    flujoLimpio.malla.visible = false;
    flujoSucio.malla.visible = false;
    flechaAdelante.grupo.visible = false;
    flechaReflujo.grupo.visible = false;
    raiz.rotation.set(0.18, -0.22, 0);
    raiz.scale.setScalar(1.0);
  }

  ctx.valvulaSys = {
    raiz,
    mecanismoInterno,
    bola,
    resorte,
    llave,
    flujoLimpio,
    flujoSucio,
    flechaAdelante,
    flechaReflujo,
    capa2d,
    badgeFlujo,
    badgePeligro,
    badgeSello,
    tarjetaSello,
    medidorFinal,
    fijarAperturaCheck,
    reiniciarFrame,
  };
  return ctx.valvulaSys;
}
