import * as THREE from 'three';
import { crearRevisor, etiquetar } from '../motor/revisor.js';

let fallos = 0;
function assert(condicion, mensaje) {
  if (condicion) {
    console.log(`  ✓ ${mensaje}`);
  } else {
    console.log(`  ✗ ${mensaje}`);
    fallos++;
  }
}

// --- Renderizador mock que devuelve píxeles sintéticos ---
function crearRenderizadorMock(ancho, alto, pixelesRGBA) {
  return {
    domElement: { width: ancho, height: alto },
    getRenderTarget: () => null,
    readPixels: (x, y, w, h, buffer) => {
      // Copiar píxeles sintéticos al buffer
      for (let i = 0; i < buffer.length; i++) buffer[i] = pixelesRGBA[i % pixelesRGBA.length];
    },
  };
}

const escena = new THREE.Scene();
const camara = new THREE.PerspectiveCamera(34, 720/1280, 0.2, 160);
camara.position.set(0, 3, 10);
camara.lookAt(0, 0, 0); // sin esto la cámara mira al vacío (-Z) y todo sujeto sale "recortado"

// Test 1: etiquetar sólido
console.log('Probando crearRevisor + etiquetar...');
const solido = new THREE.Mesh(new THREE.BoxGeometry(1,1,1));
solido.name = 'muro_fondo';
etiquetar(solido, { solido: true });
escena.add(solido);
assert(solido.userData.solido === true, 'etiquetar marca solido=true');

// Test 2: etiquetar pared
const pared = new THREE.Mesh(new THREE.BoxGeometry(1,1,1));
pared.name = 'pared_trasera';
etiquetar(pared, { solido: 'pared_trasera', pared: true });
escena.add(pared);
assert(pared.userData.pared === true, 'etiquetar marca pared=true');
assert(pared.userData.solido === 'pared_trasera', 'etiquetar guarda nombre de solido');

// Test 3: etiquetar objeto móvil
const objeto = new THREE.Mesh(new THREE.SphereGeometry(0.5));
objeto.name = 'bola';
etiquetar(objeto, { objeto: true });
escena.add(objeto);
assert(objeto.userData.objeto === true, 'etiquetar marca objeto=true');

// Test 4: revisarFotograma sin avisos (cámara válida, fondo gris)
const revisor = crearRevisor(escena, camara, crearRenderizadorMock(720, 1280, [128, 128, 128, 255]));
const informe1 = revisor.revisarFotograma(0, {});
assert(informe1.avisos.length === 0, 'sin avisos cuando cámara está en posición válida');
assert(informe1.luz.negra === false, 'luz no es negra con fondo gris');

// Test 5: cámara dentro de sólido
camara.position.copy(solido.position);
const informe2 = revisor.revisarFotograma(0, {});
const tieneCamaraDentro = informe2.avisos.some(a => a.tipo === 'camara_dentro_solido');
assert(tieneCamaraDentro, 'detecta cámara dentro de sólido');

// Test 6: luz negra
const informe3 = revisor.revisarFotograma(0, {}, crearRenderizadorMock(720, 1280, [10, 10, 10, 255]));
// Nota: revisor usa su propio renderizador, no se puede inyectar por llamada.
// Vamos a probar directamente medirLuz con diferentes píxeles
const revisor2 = crearRevisor(escena, camara, crearRenderizadorMock(720, 1280, [10, 10, 10, 255]));
const informeNegro = revisor2.revisarFotograma(0, {});
const tieneLuzNegra = informeNegro.avisos.some(a => a.tipo === 'luz_negra');
assert(tieneLuzNegra, 'detecta escena casi negra');

// Test 7: luz quemada
const revisor3 = crearRevisor(escena, camara, crearRenderizadorMock(720, 1280, [250, 250, 250, 255]));
const informeQuemado = revisor3.revisarFotograma(0, {});
const tieneLuzQuemada = informeQuemado.avisos.some(a => a.tipo === 'luz_quemada');
assert(tieneLuzQuemada, 'detecta luz quemada');

// Test 8: sujeto fuera de cuadro
camara.position.set(0, 3, 10);
camara.lookAt(0, 1.15, 0);
const revisor4 = crearRevisor(escena, camara, crearRenderizadorMock(720, 1280, [128, 128, 128, 255]));
const informeSujeto = revisor4.revisarFotograma(0, {
  sujeto: { nombre: 'actor', posicion: new THREE.Vector3(100, 0, 0) }
});
const tieneSujetoFuera = informeSujeto.avisos.some(a => a.tipo === 'sujeto_fuera_cuadro');
assert(tieneSujetoFuera, 'detecta sujeto fuera del cuadro');

// Test 9: sujeto dentro del área héroe (sin avisos)
// En el punto de mira de la cámara (proyectado al centro de pantalla)
const informeOk = revisor4.revisarFotograma(0, {
  sujeto: { nombre: 'actor', posicion: new THREE.Vector3(0, 1.15, 0) }
});
assert(informeOk.avisos.length === 0, 'sin avisos cuando sujeto está dentro del cuadro');

// Test 10: atravesamiento de sólidos
const cajaA = new THREE.Mesh(new THREE.BoxGeometry(1,1,1));
cajaA.name = 'caja_A';
cajaA.position.set(0, 0, 0);
etiquetar(cajaA, { solido: 'caja_A' });
escena.add(cajaA);

const cajaB = new THREE.Mesh(new THREE.BoxGeometry(1,1,1));
cajaB.name = 'caja_B';
cajaB.position.set(0.5, 0, 0);
etiquetar(cajaB, { solido: 'caja_B' });
escena.add(cajaB);

const informeColision = revisor4.revisarFotograma(0, {});
const tieneAtraviesa = informeColision.avisos.some(a => a.tipo === 'atraviesa');
assert(tieneAtraviesa, 'detecta atravesamiento entre sólidos');

// Test 11: sin atravesamiento cuando sólidos están separados
escena.remove(cajaB);
const cajaC = new THREE.Mesh(new THREE.BoxGeometry(1,1,1));
cajaC.name = 'caja_C';
cajaC.position.set(5, 0, 0); // lejos
etiquetar(cajaC, { solido: 'caja_C' });
escena.add(cajaC);
const informeSinColision = revisor4.revisarFotograma(0, {});
const tieneAtraviesa2 = informeSinColision.avisos.some(a => a.tipo === 'atraviesa');
assert(!tieneAtraviesa2, 'no detecta atravesamiento cuando sólidos están separados');

console.log(`\nResultado: ${fallos === 0 ? 'TODOS LOS TESTS PASARON' : fallos + ' TEST(S) FALLARON'}`);
process.exitCode = fallos > 0 ? 1 : 0;
