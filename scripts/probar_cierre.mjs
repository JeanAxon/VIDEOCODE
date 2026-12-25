// Pruebas rápidas del cierre mecánico (sin render ni navegador): npm run probar:cierre
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parsearArgs, resumirFallo, revisarDireccion } from './cerrar_video.mjs';
import { parsearArgs as parsearArgsAuditoriaVideo } from './auditoria_video.mjs';
import { parsearArgs as parsearArgsEstetica } from './medidor_estetico.mjs';
import { seleccionarBeatsEnCache, extraerErroresDomBeat } from './ver_beats.mjs';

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

test('parsearArgs de cerrar_video acepta las banderas válidas', () => {
  const args = parsearArgs(['--proyecto=demo_01', '--solo-previo', '--simular', '--desde-cero', '--mantener-colab']);
  assert.deepEqual(args, {
    proyecto: 'demo_01',
    soloPrevio: true,
    simular: true,
    desdeCero: true,
    mantenerColab: true,
  });
});

test('parsearArgs de auditoria_video y medidor_estetico soportan --reusar-contraste y --styleframes', () => {
  const av = parsearArgsAuditoriaVideo(['--proyecto=demo_01', '--solo=hoja,contraste', '--reusar-contraste', '--json']);
  assert.equal(av.proyecto, 'demo_01');
  assert.equal(av.solo, 'hoja,contraste');
  assert.equal(av.reusarContraste, true);
  assert.equal(av.json, true);

  const avDefecto = parsearArgsAuditoriaVideo(['--proyecto=demo_01']);
  assert.equal(avDefecto.reusarContraste, false);

  const me = parsearArgsEstetica(['--proyecto=demo_01', '--styleframes', '--sin-guardar']);
  assert.equal(me.proyecto, 'demo_01');
  assert.equal(me.styleframes, true);
  assert.equal(me.sinGuardar, true);
});

test('seleccionarBeatsEnCache reutiliza beats vigentes e invalida solo los modificados o con --forzar', () => {
  const dirTemp = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_prueba_cache_beats_'));
  const ps = [0.08, 0.25, 0.5, 0.75, 0.92];
  try {
    for (const id of ['beat_01', 'beat_02']) {
      for (const p of ps) {
        fs.writeFileSync(path.join(dirTemp, `${id}_${Math.round(p * 100)}.png`), Buffer.from('png_ficticio'));
      }
    }
    const domBeat1 = {
      id: 'beat_01',
      titular: { presente: true, ok: true, alertas: [] },
      velos: { presente: false, ok: true, errores: [] },
      bomba: { evaluada: false, ok: true, errores: [] },
    };
    const domBeat2ConError = {
      id: 'beat_02',
      titular: { presente: true, ok: false, alertas: ['beat_02: titular fuera de margen (ancho 650px > 620px)'] },
      velos: { presente: false, ok: true, errores: [] },
      bomba: { evaluada: false, ok: true, errores: [] },
    };
    const metaPrevio = {
      capturas: [
        {
          capturadoEn: '2026-12-25T05:00:00.000Z',
          hashUtileria: 'util_abc',
          hashesPorBeat: { beat_01: 'h1_vigente', beat_02: 'h2_vigente' },
        },
      ],
    };
    const congelamientoPrevio = {
      auditoriaDom: { porBeat: { beat_01: domBeat1, beat_02: domBeat2ConError } },
    };

    // 1) Todo vigente: 0 pendientes y conserva los errores DOM del beat cacheado.
    const todoCacheado = seleccionarBeatsEnCache({
      beatNums: [1, 2],
      dirTemp,
      ps,
      hashesActuales: { hashUtileria: 'util_abc', hashesPorBeat: { beat_01: 'h1_vigente', beat_02: 'h2_vigente' } },
      metaPrevio,
      congelamientoPrevio,
    });
    assert.deepEqual(todoCacheado.beatsPendientes, []);
    assert.equal(todoCacheado.cacheadosPorNum.size, 2);
    assert.deepEqual(extraerErroresDomBeat(domBeat2ConError), ['beat_02: titular fuera de margen (ancho 650px > 620px)']);
    assert.deepEqual(todoCacheado.cacheadosPorNum.get(2).errores, ['beat_02: titular fuera de margen (ancho 650px > 620px)']);

    // 2) Cambió solo beat_02: únicamente el beat 2 queda pendiente.
    const parcial = seleccionarBeatsEnCache({
      beatNums: [1, 2],
      dirTemp,
      ps,
      hashesActuales: { hashUtileria: 'util_abc', hashesPorBeat: { beat_01: 'h1_vigente', beat_02: 'h2_nuevo' } },
      metaPrevio,
      congelamientoPrevio,
    });
    assert.deepEqual(parcial.beatsPendientes, [2]);
    assert.equal(parcial.cacheadosPorNum.has(1), true);

    // 3) --forzar desactiva la caché por completo.
    const forzado = seleccionarBeatsEnCache({
      beatNums: [1, 2],
      dirTemp,
      ps,
      hashesActuales: { hashUtileria: 'util_abc', hashesPorBeat: { beat_01: 'h1_vigente', beat_02: 'h2_vigente' } },
      metaPrevio,
      congelamientoPrevio,
      forzar: true,
    });
    assert.deepEqual(forzado.beatsPendientes, [1, 2]);
    assert.equal(forzado.cacheadosPorNum.size, 0);
  } finally {
    fs.rmSync(dirTemp, { recursive: true, force: true });
  }
});
