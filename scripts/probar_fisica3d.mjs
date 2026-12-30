import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  extraerCajasCompuestas,
  asentarSobre,
  separarSinTraspasar,
  auditarTraspasos,
  crearMundoFisico,
  simularEscenaFisica,
} from '../libreria/fisica3d.js';
import * as fisicaEstudio from '../libreria/estudio3d/fisicaEstudio3d.js';

function crearMesaDePrueba() {
  const mesa = new THREE.Group();
  mesa.name = 'mesa';
  const mat = new THREE.MeshStandardMaterial();
  // Tapa de 1.2 x 0.06 x 0.8 con cara superior en y = 0.80
  const tapa = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.8), mat);
  tapa.position.set(0, 0.77, 0);
  mesa.add(tapa);
  // 4 patas de 0.06 x 0.74 x 0.06 apoyadas en y = 0
  const coords = [
    [-0.54, 0.37, -0.34],
    [0.54, 0.37, -0.34],
    [-0.54, 0.37, 0.34],
    [0.54, 0.37, 0.34],
  ];
  for (const [x, y, z] of coords) {
    const pata = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.74, 0.06), mat);
    pata.position.set(x, y, z);
    mesa.add(pata);
  }
  return mesa;
}

function crearCajaBase(ancho, alto, fondo, nombre = 'caja') {
  const grupo = new THREE.Group();
  grupo.name = nombre;
  const malla = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, alto, fondo),
    new THREE.MeshStandardMaterial()
  );
  // Origen en la base (y = 0)
  malla.position.y = alto / 2;
  grupo.add(malla);
  return grupo;
}

test('cajas compuestas distinguen el hueco debajo de una mesa', () => {
  const mesa = crearMesaDePrueba();
  const cajas = extraerCajasCompuestas(mesa);
  assert.equal(cajas.length, 5, 'La mesa debe descomponerse en 1 tapa + 4 patas');

  // Caja puesta en el suelo, justo debajo de la mesa y entre sus patas
  const cajaAbajo = crearCajaBase(0.3, 0.3, 0.3, 'caja_abajo');
  cajaAbajo.position.set(0, 0, 0);

  const auditoria = auditarTraspasos([mesa, cajaAbajo]);
  assert.equal(auditoria.ok, true, 'No debe reportar falso choque en el hueco entre patas');
});

test('asentarSobre y separarSinTraspasar dejan 0 flotación y 0 traspasos', () => {
  const mesa = crearMesaDePrueba();
  const vaso = crearCajaBase(0.1, 0.16, 0.1, 'vaso');
  vaso.position.set(0, 0.2, 0);

  const resApoyo = asentarSobre(vaso, mesa);
  assert.equal(resApoyo.movido, true);
  assert.ok(Math.abs(vaso.position.y - 0.8) < 1e-4, `Esperaba y=0.80, obtuvo ${vaso.position.y}`);

  // Otro objeto encimado con el vaso sobre la misma mesa
  const libro = crearCajaBase(0.24, 0.05, 0.18, 'libro');
  libro.position.set(0.03, 0.8, 0.02);
  assert.equal(auditarTraspasos([vaso, libro]).ok, false, 'Debe detectar el encime inicial');

  const resSep = separarSinTraspasar(libro, [vaso, mesa], { margen: 0.02, ejes: 'xz' });
  assert.equal(resSep.movido, true);
  assert.equal(resSep.sinTraspasos, true);
  assert.equal(auditarTraspasos([vaso, libro, mesa]).ok, true, 'Tras separar debe haber 0 traspasos');
});

test('Rapier3D pre-simulado: un objeto cae sobre la mesa sin atravesarla y registra el golpe', async () => {
  const mesa = crearMesaDePrueba();
  const caja = crearCajaBase(0.2, 0.2, 0.2, 'caja_cae');

  const sim = await simularEscenaFisica({
    piso: 0,
    estaticos: [{ obj: mesa, nombre: 'mesa' }],
    dinamicos: [{ obj: caja, de: [0, 1.5, 0], material: 'madera', nombre: 'caja_cae' }],
    duracion: 2.5,
  });

  try {
    sim.poner(2.4);
    assert.ok(
      caja.position.y >= 0.78 && caja.position.y <= 0.83,
      `La caja debía reposar sobre la mesa (y≈0.80), quedó en y=${caja.position.y.toFixed(4)}`
    );
    assert.ok(sim.golpes.length >= 1, 'Debe registrar al menos un golpe para SFX');
    assert.equal(sim.golpes[0].contra, 'mesa');
  } finally {
    sim.liberar();
  }
});

test('Rapier3D CCD: proyectil rápido no atraviesa una pared delgada', async () => {
  const pared = crearCajaBase(0.08, 2.0, 2.0, 'pared');
  pared.position.set(1.0, 0, 0);

  const bola = crearCajaBase(0.16, 0.16, 0.16, 'proyectil');

  const sim = await simularEscenaFisica({
    piso: 0,
    estaticos: [{ obj: pared, nombre: 'pared' }],
    dinamicos: [
      {
        obj: bola,
        de: [0, 0.5, 0],
        velocidad: [25, 0, 0],
        forma: 'esfera',
        material: 'goma',
        ccd: true,
        nombre: 'proyectil',
      },
    ],
    duracion: 1.0,
  });

  try {
    // Revisa varios instantes durante el vuelo y rebote: nunca debe cruzar x = 1.0
    for (let t = 0; t <= 1.0; t += 0.02) {
      sim.poner(t);
      assert.ok(
        bola.position.x < 0.98,
        `El proyectil atravesó la pared en t=${t.toFixed(2)}: x=${bola.position.x.toFixed(3)}`
      );
    }
  } finally {
    sim.liberar();
  }
});

test('Rapier3D determinismo y apilamiento: dos cajas se apilan sin traspasarse y poner(t) es exacto', async () => {
  const cajaA = crearCajaBase(0.3, 0.3, 0.3, 'cajaA');
  const cajaB = crearCajaBase(0.24, 0.24, 0.24, 'cajaB');

  const mundo = await crearMundoFisico({ piso: 0, paso: 1 / 60 });
  mundo.agregarDinamico(cajaA, { de: [0, 0.01, 0], material: 'madera', nombre: 'cajaA' });
  mundo.agregarDinamico(cajaB, { de: [0, 0.8, 0], material: 'madera', nombre: 'cajaB' });
  mundo.simular(2.0);

  try {
    mundo.poner(1.8);
    const pos1 = cajaB.position.clone();
    const quat1 = cajaB.quaternion.clone();

    // cajaB debe descansar sobre cajaA (y ≈ 0.30)
    assert.ok(
      pos1.y >= 0.28 && pos1.y <= 0.33,
      `cajaB debía reposar sobre cajaA (y≈0.30), quedó en y=${pos1.y.toFixed(4)}`
    );
    assert.equal(auditarTraspasos([cajaA, cajaB], { tolerancia: 0.02 }).ok, true);

    // Salto atrás y regreso al mismo instante: resultado idéntico bit a bit
    mundo.poner(0.15);
    mundo.poner(1.8);
    assert.equal(cajaB.position.x, pos1.x);
    assert.equal(cajaB.position.y, pos1.y);
    assert.equal(cajaB.position.z, pos1.z);
    assert.equal(cajaB.quaternion.x, quat1.x);
    assert.equal(cajaB.quaternion.y, quat1.y);
    assert.equal(cajaB.quaternion.z, quat1.z);
    assert.equal(cajaB.quaternion.w, quat1.w);
  } finally {
    mundo.liberar();
  }
});

test('fisicaEstudio3d re-exporta las nuevas funciones sin romper las anteriores', () => {
  assert.equal(typeof fisicaEstudio.auditarColisiones3D, 'function');
  assert.equal(typeof fisicaEstudio.separarSinTraspasar3D, 'function');
  assert.equal(typeof fisicaEstudio.apoyarSobreSuperficie3D, 'function');
  assert.equal(typeof fisicaEstudio.crearMundoFisico, 'function');
  assert.equal(typeof fisicaEstudio.simularEscenaFisica, 'function');
  assert.equal(typeof fisicaEstudio.asentarSobre, 'function');
  assert.equal(typeof fisicaEstudio.separarSinTraspasar, 'function');
  assert.equal(typeof fisicaEstudio.auditarTraspasos, 'function');
});

test('Una pieza que aún no se ve choca con su forma, no con un cubo inventado', async () => {
  const caer = async (visible) => {
    const caja = crearCajaBase(0.4, 0.6, 0.4, 'caja_alta');
    caja.visible = visible;
    const sim = await simularEscenaFisica({ piso: 0, dinamicos: [{ obj: caja, de: [0, 1.2, 0], nombre: 'caja' }], duracion: 3 });
    sim.poner(3);
    assert.equal(caja.visible, visible);
    sim.liberar();
    return caja.position.y;
  };
  assert.equal(await caer(false), await caer(true));
});

test('Un objeto sin mallas se detiene con su nombre', async () => {
  const vacio = new THREE.Group();
  vacio.name = 'jarra';
  await assert.rejects(simularEscenaFisica({ dinamicos: [{ obj: vacio }] }), /«jarra» no tiene ninguna malla/);
});
