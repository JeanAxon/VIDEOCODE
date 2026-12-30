// npm test -- regresion_alcance — la revisión visual se pide solo si cambia algo que sus imágenes usan.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { queAfectan } from './regresion_alcance.mjs';
import { SET_DORADO } from './regresion_visual.mjs';
import { RAIZ_REPO } from './nucleo_proyectos.mjs';

const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'alcance-'));
test.after(() => fs.rmSync(raiz, { recursive: true, force: true }));
const pon = (f, t) => { fs.mkdirSync(path.dirname(path.join(raiz, f)), { recursive: true }); fs.writeFileSync(path.join(raiz, f), t); };
pon('proyectos/_pruebas/a/beats/b.js', "import { x } from '@libreria/uno/index.js';\nimport('@motor/base.js');");
pon('libreria/uno/index.js', "export * from './dos.js';\nexport { y } from './borrado.js';\nconst f = 'madera.png';");
pon('libreria/uno/dos.js', 'export const x = 1;');
pon('libreria/tres.js', '');
pon('motor/base.js', '');
const afecta = (...f) => queAfectan(f, ['_pruebas/a'], raiz);

test('pide la revisión por lo que se usa, directo o a través de otro módulo', () => {
  for (const f of ['libreria/uno/index.js', 'libreria/uno/dos.js', 'motor/base.js']) assert.deepEqual(afecta(f), [f]);
});
test('pide la revisión si se borra un módulo que aún se importa', () => assert.deepEqual(afecta('libreria/uno/borrado.js'), ['libreria/uno/borrado.js']));
test('fuentes y estilos siempre cuentan; una imagen, si algún módulo la nombra', () => {
  assert.deepEqual(afecta('libreria/t/base.css', 'libreria/t/madera.png', 'libreria/t/otra.png'), ['libreria/t/base.css', 'libreria/t/madera.png']);
});
test('no la pide por lo que nadie de ahí usa', () => assert.deepEqual(afecta('libreria/tres.js', 'scripts/x.mjs', 'libreria/m/carro.glb'), []));
test('en el repositorio: el 2D del set cuenta y una pieza 3D del carro no', () => {
  const p = SET_DORADO.map((g) => g.proyecto);
  assert.deepEqual(queAfectan(['libreria/papel2d/fx2d.js', 'motor/timeline.js', 'libreria/piezas3d/carro.js'], p, RAIZ_REPO), ['libreria/papel2d/fx2d.js', 'motor/timeline.js']);
});
