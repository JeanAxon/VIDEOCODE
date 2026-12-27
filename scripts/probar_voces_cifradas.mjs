// Pruebas del respaldo cifrado de las voces, en una carpeta temporal y con una clave de prueba.
// Uso: node --test scripts/probar_voces_cifradas.mjs
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { RUTA_PAQUETE, abrirClave, cerrarClave, cifrar, descifrar, esGrabacionPrivada, guardar, recuperar } from './voces_cifradas.mjs';

const TOMA = 'referencias/Nueva Voz/toma 1.m4a';
const VOZ = 'libreria/audio/voces/voz_propia.wav';

function preparar(t) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc-voces-'));
  const anterior = process.env.VIDEOCODE_CLAVE_VOCES;
  process.env.VIDEOCODE_CLAVE_VOCES = path.join(raiz, 'clave', 'voces.clave');
  t.after(() => {
    if (anterior === undefined) delete process.env.VIDEOCODE_CLAVE_VOCES;
    else process.env.VIDEOCODE_CLAVE_VOCES = anterior;
    fs.rmSync(raiz, { recursive: true, force: true });
  });
  const datos = new Map([[TOMA, crypto.randomBytes(5000)], [VOZ, crypto.randomBytes(9000)]]);
  for (const [ruta, contenido] of datos) {
    fs.mkdirSync(path.dirname(path.join(raiz, ruta)), { recursive: true });
    fs.writeFileSync(path.join(raiz, ruta), contenido);
  }
  return { raiz, datos, paquete: path.join(raiz, RUTA_PAQUETE) };
}

test('las grabaciones vuelven idénticas y no se ven los nombres', (t) => {
  const { raiz, datos, paquete } = preparar(t);
  assert.equal(guardar(raiz).total, 2);
  assert.equal(fs.readFileSync(paquete).includes('voz_propia'), false);
  assert.equal(fs.statSync(process.env.VIDEOCODE_CLAVE_VOCES).mode & 0o777, 0o600);
  for (const ruta of datos.keys()) fs.rmSync(path.join(raiz, ruta));
  assert.equal(recuperar(raiz).escritas.length, 2);
  for (const [ruta, contenido] of datos) assert.ok(fs.readFileSync(path.join(raiz, ruta)).equals(contenido));
});

test('sin cambios no reescribe, y borrar una toma local no la quita del respaldo', (t) => {
  const { raiz, paquete } = preparar(t);
  guardar(raiz);
  const antes = fs.readFileSync(paquete);
  assert.equal(guardar(raiz).cambiadas.length, 0);
  assert.ok(fs.readFileSync(paquete).equals(antes));
  fs.rmSync(path.join(raiz, TOMA));
  fs.writeFileSync(path.join(raiz, VOZ), 'nueva');
  assert.equal(guardar(raiz).total, 2);
});

test('recuperar no pisa una grabación distinta sin permiso', (t) => {
  const { raiz, datos } = preparar(t);
  guardar(raiz);
  fs.writeFileSync(path.join(raiz, VOZ), 'otra');
  assert.deepEqual(recuperar(raiz).distintas, [VOZ]);
  assert.equal(fs.readFileSync(path.join(raiz, VOZ), 'utf8'), 'otra');
  recuperar(raiz, { reemplazar: true });
  assert.ok(fs.readFileSync(path.join(raiz, VOZ)).equals(datos.get(VOZ)));
});

test('con paquete y sin clave se detiene: no inventa una clave nueva', (t) => {
  const { raiz } = preparar(t);
  guardar(raiz);
  fs.rmSync(process.env.VIDEOCODE_CLAVE_VOCES);
  assert.throws(() => guardar(raiz), /Falta la clave/);
  assert.equal(fs.existsSync(process.env.VIDEOCODE_CLAVE_VOCES), false);
});

test('rechaza otra clave, un archivo alterado y rutas ajenas', () => {
  const clave = crypto.randomBytes(32);
  const paquete = cifrar(new Map([[VOZ, Buffer.from('voz')]]), clave);
  assert.throws(() => descifrar(paquete, crypto.randomBytes(32)), /No se pudo abrir/);
  const alterado = Buffer.from(paquete);
  alterado[alterado.length - 1] ^= 1;
  assert.throws(() => descifrar(alterado, clave), /No se pudo abrir/);
  const ajeno = cifrar(new Map([['referencias/Nueva Voz/../../x.wav', Buffer.from('x')]]), clave);
  assert.throws(() => descifrar(ajeno, clave), /Ruta no permitida/);
});

test('reconoce qué audio es privado', () => {
  assert.ok(esGrabacionPrivada(VOZ));
  assert.ok(esGrabacionPrivada('proyectos/_pruebas/voz_nueva/clones/a.wav'));
  assert.equal(esGrabacionPrivada('libreria/audio/voces/narrador_v2.wav'), false);
  assert.equal(esGrabacionPrivada('libreria/audio/voces/voz_propia.json'), false);
});

test('la contraseña abre la clave; otra, una corta o un archivo alterado no', () => {
  const clave = crypto.randomBytes(32);
  const cerrada = cerrarClave(clave, 'contraseña de prueba larga');
  assert.ok(abrirClave(cerrada, 'contraseña de prueba larga').equals(clave));
  assert.throws(() => abrirClave(cerrada, 'contraseña de prueba largo'), /incorrecta/);
  assert.throws(() => cerrarClave(clave, 'corta'), /al menos/);
  const alterada = Buffer.from(cerrada);
  alterada[alterada.length - 1] ^= 1;
  assert.throws(() => abrirClave(alterada, 'contraseña de prueba larga'), /incorrecta/);
});
