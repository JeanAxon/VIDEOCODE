// Pruebas rápidas del cierre mecánico (sin render ni navegador): npm run probar:cierre
import test from 'node:test';
import assert from 'node:assert/strict';
import { clasificarFalloRender, leerSaldo, parsearArgs, resumirFallo, revisarDireccion } from './cerrar_video.mjs';

test('solo se reintentan cortes de red y falta de GPU', () => {
  assert.equal(clasificarFalloRender('[colab] Backend returned HTTP 503 while allocating T4.'), 'sin_gpu');
  assert.equal(clasificarFalloRender("Upload failed: ('Connection aborted.', TimeoutError('The write operation timed out'))"), 'red');
  assert.equal(clasificarFalloRender('[compuertas] render:colab bloqueado: timed out'), 'compuerta');
  assert.equal(clasificarFalloRender('RuntimeError: render_video.mjs terminó con código 1'), 'otro');
});

test('lee el saldo de Colab', () => {
  assert.equal(leerSaldo('Current balance: 200.00 compute units Usage rate: 0.00/hr'), 200);
  assert.equal(leerSaldo('Current balance: 0.00 compute units'), 0);
  assert.equal(leerSaldo('sin datos'), null);
});

test('el resumen de fallos es corto y no confunde "0 fallos" con un fallo', () => {
  const r = resumirFallo(`${'relleno\n'.repeat(500)}QA: 0 fallos\n✗ beat_02 vacío\n${'- motivo\n'.repeat(3)}`);
  assert.deepEqual(r, ['✗ beat_02 vacío', '- motivo']);
});

test('rechaza opciones desconocidas y --forzar', () => {
  assert.throws(() => parsearArgs(['--proyecto=x', '--forzar']));
  assert.throws(() => parsearArgs([]));
});

const completa = `# Dirección
## Enfoque propio
Frente a video_a, aquí la cara lleva la historia.
## Alternativas
| Frase | Idea A | Idea B | Idea C | Elegida y por qué |
|---|---|---|---|---|
| "uno" | a | b | c | A: se entiende |
| "dos" | a | b | — | B: sorprende |
| "tres" | a | b | c | C: emociona |
## Crítica visual
| Fotograma | Qué está flojo | Qué cambié |
|---|---|---|
| 1 | vacío abajo | subí la escala |
| 5 | cara tapada | moví el billete |
| 9 | igual al 8 | primer plano |
`;

test('la dirección completa pasa; la vacía o de relleno no', () => {
  assert.deepEqual(revisarDireccion(completa, ['video_a', 'actual'], 'actual'), []);
  assert.equal(revisarDireccion(null).length, 1);
  assert.equal(revisarDireccion('# nada', ['video_a']).length, 3);
  assert.equal(revisarDireccion(completa.replace('| b | c | A', '| — | — | A'), ['video_a']).length, 1);
  assert.equal(revisarDireccion(completa, ['actual'], 'actual').length, 1);
});
