// Pruebas unitarias puras (sin navegador, sin Vite, sin FFmpeg ni Colab real)
// de las optimizaciones de caché incremental por beat, filtro de entrega y transporte Colab.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  filtroEntrega,
  resolverDependenciasBeat,
  calcularHashComunProyecto,
  calcularHashBeatRender,
} from './render_video.mjs';
import {
  archivosNecesarios,
  calcularHuellasLocales,
  diferencias,
  filtrarArchivosSincronizacion,
  debeConservarRemoto,
} from './en_colab.mjs';
import { resolverRutasProyecto } from './nucleo_proyectos.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RUTA_COLAB_REMOTO_PY = path.join(__dirname, 'colab_remoto.py');

function crearRepositorioTemporal(t) {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_opt_render_colab_'));
  t.after(() => fs.rmSync(raiz, { recursive: true, force: true }));

  fs.mkdirSync(path.join(raiz, 'motor'), { recursive: true });
  fs.mkdirSync(path.join(raiz, 'libreria', 'papel2d'), { recursive: true });
  fs.mkdirSync(path.join(raiz, 'proyectos', 'demo', 'beats'), { recursive: true });
  fs.mkdirSync(path.join(raiz, 'proyectos', 'demo', 'utileria'), { recursive: true });
  fs.mkdirSync(path.join(raiz, 'salida', 'demo'), { recursive: true });

  fs.writeFileSync(path.join(raiz, 'motor', 'escenaBase.js'), 'export const crearEscenaBase = () => ({});\n');
  fs.writeFileSync(
    path.join(raiz, 'libreria', 'papel2d', 'index.js'),
    'export function sfxEn(a, n) { return a[`beat_${String(n).padStart(2, "0")}`]; }\n' +
      'export function tiempoPalabra(a, n) { return a[`beat_${String(n).padStart(2, "0")}`]; }\n'
  );

  fs.writeFileSync(path.join(raiz, 'proyectos', 'demo', 'index.html'), '<!doctype html><div id="app"></div>\n');
  fs.writeFileSync(
    path.join(raiz, 'proyectos', 'demo', 'proyecto.json'),
    JSON.stringify({ id: 'demo', fps: 30 }, null, 2)
  );
  fs.writeFileSync(
    path.join(raiz, 'proyectos', 'demo', 'utileria', 'comun.js'),
    'export const COLOR_FONDO = 0x112233;\n'
  );
  fs.writeFileSync(
    path.join(raiz, 'proyectos', 'demo', 'utileria', 'prop_b01.js'),
    'export const crearProp01 = () => "prop_01_v1";\n'
  );
  fs.writeFileSync(
    path.join(raiz, 'proyectos', 'demo', 'utileria', 'sub_b02.js'),
    'export const DETALLE_B02 = 10;\n'
  );
  fs.writeFileSync(
    path.join(raiz, 'proyectos', 'demo', 'utileria', 'prop_b02.js'),
    'import { DETALLE_B02 } from "./sub_b02.js";\nexport const crearProp02 = () => DETALLE_B02;\n'
  );

  escribirAnclas(raiz, {
    beat_01: {
      duracion: 4.0,
      titular: 'GANCHO UNO',
      sfx: { golpe: [1.2] },
      palabras: [{ txt: 'hola', t0: 0.2, t1: 0.5 }],
    },
    beat_02: {
      duracion: 5.0,
      titular: 'DESARROLLO DOS',
      sfx: { golpe: [2.1] },
      palabras: [{ txt: 'mundo', t0: 0.4, t1: 0.9 }],
    },
  });

  fs.writeFileSync(
    path.join(raiz, 'proyectos', 'demo', 'proyecto.js'),
    [
      'import { crearEscenaBase } from "@motor/escenaBase.js";',
      'import { COLOR_FONDO } from "./utileria/comun.js";',
      'import { beat01 } from "./beats/beat_01.js";',
      'import { beat02 } from "./beats/beat_02.js";',
      'export const iniciar = () => ({ crearEscenaBase, COLOR_FONDO, beat01, beat02 });',
    ].join('\n') + '\n'
  );

  fs.writeFileSync(
    path.join(raiz, 'proyectos', 'demo', 'beats', 'beat_01.js'),
    [
      'import { sfxEn, tiempoPalabra } from "@libreria/papel2d/index.js";',
      'import { crearProp01 } from "../utileria/prop_b01.js";',
      'import { ANCLAS } from "../utileria/anclasPalabras.js";',
      'const A = ANCLAS.beat_01;',
      'const S = sfxEn(ANCLAS, 1);',
      'export const beat01 = { id: "beat_01", duracion: A.duracion, actualizar: () => [crearProp01(), S, tiempoPalabra(ANCLAS, 1, "hola")] };',
    ].join('\n') + '\n'
  );

  fs.writeFileSync(
    path.join(raiz, 'proyectos', 'demo', 'beats', 'beat_02.js'),
    [
      'import { crearProp02 } from "../utileria/prop_b02.js";',
      'import { ANCLAS } from "../utileria/anclasPalabras.js";',
      'const A = ANCLAS["beat_02"];',
      'export const beat02 = { id: "beat_02", duracion: A.duracion, actualizar: () => crearProp02() };',
    ].join('\n') + '\n'
  );

  return raiz;
}

function escribirAnclas(raiz, objetoAnclas) {
  const ruta = path.join(raiz, 'proyectos', 'demo', 'utileria', 'anclasPalabras.js');
  const contenido = `// AUTOGENERADO por scripts/generar_anclas_palabras.mjs\nexport const ANCLAS = ${JSON.stringify(objetoAnclas, null, 2)};\n`;
  fs.writeFileSync(ruta, contenido, 'utf8');
}

function calcularHashesDemo(raiz) {
  const rutas = resolverRutasProyecto('demo', raiz);
  const hashComun = calcularHashComunProyecto(rutas, 'jpeg', 'nvenc', 30, 1.5);
  const hashBeat01 = calcularHashBeatRender({
    rutas,
    idBeat: 'beat_01',
    hashComun,
    frameInicio: 0,
    frameFin: 120,
  });
  const hashBeat02 = calcularHashBeatRender({
    rutas,
    idBeat: 'beat_02',
    hashComun,
    frameInicio: 120,
    frameFin: 270,
  });
  return { hashComun, hashBeat01, hashBeat02 };
}

test('filtroEntrega usa flags=neighbor a escala 1.5 (1080x1920) y conserva flags=lanczos a escala 1', () => {
  const filtro1080 = filtroEntrega(1.5);
  assert.match(filtro1080, /scale=1080:1920:flags=neighbor:in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709/);
  assert.doesNotMatch(filtro1080, /flags=lanczos/);
  assert.equal(filtroEntrega(), filtro1080);

  const filtro720 = filtroEntrega(1);
  assert.match(filtro720, /scale=1080:1920:flags=lanczos:in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709/);
  assert.doesNotMatch(filtro720, /flags=neighbor/);
});

test('resolverDependenciasBeat y hash por beat aíslan utilería y ANCLAS por beat sin invalidar otros beats', (t) => {
  const raiz = crearRepositorioTemporal(t);
  const carpetaProyecto = path.join(raiz, 'proyectos', 'demo');

  const depsB01 = resolverDependenciasBeat({ raiz, carpetaProyecto, idBeat: 'beat_01' });
  const depsB02 = resolverDependenciasBeat({ raiz, carpetaProyecto, idBeat: 'beat_02' });

  assert.equal(depsB01.importDinamico, false);
  assert.equal(depsB01.anclasSoloBeatActual, true);
  assert.ok(depsB01.archivosUtileria.some((r) => r.endsWith('prop_b01.js')));
  assert.ok(!depsB01.archivosUtileria.some((r) => r.endsWith('prop_b02.js')));

  assert.equal(depsB02.importDinamico, false);
  assert.equal(depsB02.anclasSoloBeatActual, true);
  assert.ok(depsB02.archivosUtileria.some((r) => r.endsWith('prop_b02.js')));
  assert.ok(depsB02.archivosUtileria.some((r) => r.endsWith('sub_b02.js')));
  assert.ok(!depsB02.archivosUtileria.some((r) => r.endsWith('prop_b01.js')));

  const inicial = calcularHashesDemo(raiz);

  // 1) Editar utileria/prop_b02.js (o su submódulo sub_b02.js) cambia beat_02 pero NO cambia beat_01.
  fs.writeFileSync(
    path.join(carpetaProyecto, 'utileria', 'prop_b02.js'),
    'import { DETALLE_B02 } from "./sub_b02.js";\nexport const crearProp02 = () => DETALLE_B02 + 99;\n'
  );
  const trasPropB02 = calcularHashesDemo(raiz);
  assert.equal(trasPropB02.hashComun, inicial.hashComun);
  assert.equal(trasPropB02.hashBeat01, inicial.hashBeat01);
  assert.notEqual(trasPropB02.hashBeat02, inicial.hashBeat02);

  // 2) Editar ANCLAS.beat_02 en anclasPalabras.js cambia beat_02 pero NO cambia beat_01.
  escribirAnclas(raiz, {
    beat_01: {
      duracion: 4.0,
      titular: 'GANCHO UNO',
      sfx: { golpe: [1.2] },
      palabras: [{ txt: 'hola', t0: 0.2, t1: 0.5 }],
    },
    beat_02: {
      duracion: 5.4,
      titular: 'DESARROLLO DOS EDITADO',
      sfx: { golpe: [2.45] },
      palabras: [{ txt: 'mundo', t0: 0.55, t1: 1.05 }],
    },
  });
  const trasAnclasB02 = calcularHashesDemo(raiz);
  assert.equal(trasAnclasB02.hashComun, trasPropB02.hashComun);
  assert.equal(trasAnclasB02.hashBeat01, trasPropB02.hashBeat01);
  assert.notEqual(trasAnclasB02.hashBeat02, trasPropB02.hashBeat02);

  // 3) Editar utileria/comun.js (importado desde proyecto.js) sí invalida el hash común y ambos beats.
  fs.writeFileSync(path.join(carpetaProyecto, 'utileria', 'comun.js'), 'export const COLOR_FONDO = 0x998877;\n');
  const trasComun = calcularHashesDemo(raiz);
  assert.notEqual(trasComun.hashComun, trasAnclasB02.hashComun);
  assert.notEqual(trasComun.hashBeat01, trasAnclasB02.hashBeat01);
  assert.notEqual(trasComun.hashBeat02, trasAnclasB02.hashBeat02);
});

test('fallback conservador ante import(variable) dinámico o acceso cruzado en ANCLAS', (t) => {
  const raiz = crearRepositorioTemporal(t);
  const carpetaProyecto = path.join(raiz, 'proyectos', 'demo');

  // Si beat_01 accede a ANCLAS.beat_02, desactiva el recorte por beat y hashea anclasPalabras.js entero.
  fs.writeFileSync(
    path.join(carpetaProyecto, 'beats', 'beat_01.js'),
    [
      'import { ANCLAS } from "../utileria/anclasPalabras.js";',
      'export const beat01 = { id: "beat_01", duracion: ANCLAS.beat_01.duracion, siguiente: ANCLAS.beat_02.titular };',
    ].join('\n') + '\n'
  );
  const depsCruzadas = resolverDependenciasBeat({ raiz, carpetaProyecto, idBeat: 'beat_01' });
  assert.equal(depsCruzadas.anclasSoloBeatActual, false);

  const antesAnclas = calcularHashesDemo(raiz);
  escribirAnclas(raiz, {
    beat_01: {
      duracion: 4.0,
      titular: 'GANCHO UNO',
      sfx: { golpe: [1.2] },
      palabras: [{ txt: 'hola', t0: 0.2, t1: 0.5 }],
    },
    beat_02: {
      duracion: 5.0,
      titular: 'CAMBIO QUE AHORA VE BEAT 01',
      sfx: { golpe: [2.1] },
      palabras: [{ txt: 'mundo', t0: 0.4, t1: 0.9 }],
    },
  });
  const despuesAnclas = calcularHashesDemo(raiz);
  assert.notEqual(despuesAnclas.hashBeat01, antesAnclas.hashBeat01);

  // Si un módulo usa import(variable) dinámico no literal, activa el fallback conservador sobre toda utileria/.
  fs.writeFileSync(
    path.join(carpetaProyecto, 'beats', 'beat_01.js'),
    [
      'export async function cargarExtra(rutaDinamica) { return import(rutaDinamica); }',
      'export const beat01 = { id: "beat_01", duracion: 4.0, actualizar() {} };',
    ].join('\n') + '\n'
  );
  const depsDinamicoBeat = resolverDependenciasBeat({ raiz, carpetaProyecto, idBeat: 'beat_01' });
  assert.equal(depsDinamicoBeat.importDinamico, true);

  const antesPropAjena = calcularHashesDemo(raiz);
  fs.writeFileSync(path.join(carpetaProyecto, 'utileria', 'prop_b02.js'), 'export const crearProp02 = () => 777;\n');
  const despuesPropAjena = calcularHashesDemo(raiz);
  assert.notEqual(despuesPropAjena.hashBeat01, antesPropAjena.hashBeat01);

  // Y si proyecto.js tiene import(variable) dinámico, calcularHashComunProyecto también hace fallback a toda utileria/.
  fs.writeFileSync(
    path.join(carpetaProyecto, 'proyecto.js'),
    [
      'export const cargar = (moduloVariable) => import(moduloVariable);',
    ].join('\n') + '\n'
  );
  const antesComunDin = calcularHashesDemo(raiz);
  fs.writeFileSync(path.join(carpetaProyecto, 'utileria', 'prop_b02.js'), 'export const crearProp02 = () => 888;\n');
  const despuesComunDin = calcularHashesDemo(raiz);
  assert.notEqual(despuesComunDin.hashComun, antesComunDin.hashComun);
});

test('calcularHuellasLocales memoiza por mtime+size, actualiza al editar y respeta cache_render con sinAudio', (t) => {
  const dirTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_huellas_colab_'));
  t.after(() => fs.rmSync(dirTmp, { recursive: true, force: true }));

  const rutaCache = path.join(dirTmp, 'huellas_cache.json');
  fs.mkdirSync(path.join(dirTmp, 'libreria'), { recursive: true });
  fs.writeFileSync(path.join(dirTmp, 'libreria', 'a.js'), 'export const A = 1;\n');
  fs.writeFileSync(path.join(dirTmp, 'libreria', 'b.js'), 'export const B = 2;\n');

  const est1 = {};
  const h1 = calcularHuellasLocales(['libreria/a.js', 'libreria/b.js'], {
    raiz: dirTmp,
    rutaCache,
    estadisticas: est1,
  });
  assert.equal(est1.calculados, 2);
  assert.equal(est1.reutilizados || 0, 0);

  // Segunda pasada sin cambios: reutiliza 100 % por mtimeMs + size sin recalcular SHA-256.
  const est2 = {};
  const h2 = calcularHuellasLocales(['libreria/a.js', 'libreria/b.js'], {
    raiz: dirTmp,
    rutaCache,
    estadisticas: est2,
  });
  assert.deepEqual(h2, h1);
  assert.equal(est2.reutilizados, 2);
  assert.equal(est2.calculados || 0, 0);

  // Modificar libreria/b.js invalida únicamente su entrada y conserva libreria/a.js del caché.
  fs.writeFileSync(path.join(dirTmp, 'libreria', 'b.js'), 'export const B = 2026_999;\n');
  const est3 = {};
  const h3 = calcularHuellasLocales(['libreria/a.js', 'libreria/b.js'], {
    raiz: dirTmp,
    rutaCache,
    estadisticas: est3,
  });
  assert.equal(h3['libreria/a.js'], h1['libreria/a.js']);
  assert.notEqual(h3['libreria/b.js'], h1['libreria/b.js']);
  assert.equal(est3.reutilizados, 1);
  assert.equal(est3.calculados, 1);

  // Persistencia de cache_render: excluido/conservado en sinAudio=true, sincronizado en sinAudio=false.
  const candidatos = [
    'proyectos/demo/proyecto.js',
    'salida/demo/cache_render/hashes_render.json',
    'salida/demo/cache_render/beat_01.mp4',
    'salida/demo/mezcla_pro.wav',
  ];
  assert.deepEqual(filtrarArchivosSincronizacion(candidatos, ['demo'], true), ['proyectos/demo/proyecto.js']);
  assert.deepEqual(filtrarArchivosSincronizacion(candidatos, ['demo'], false), candidatos);

  const remotoConCache = {
    'proyectos/demo/proyecto.js': 'sha_proy',
    'salida/demo/cache_render/hashes_render.json': 'sha_hashes',
    'salida/demo/cache_render/beat_01.mp4': 'sha_b01',
    'salida/demo/cache_render/obsoleto.mp4': 'sha_viejo',
  };
  const diffSinAudio = diferencias(
    { 'proyectos/demo/proyecto.js': 'sha_proy' },
    remotoConCache,
    (f) => debeConservarRemoto(f, ['demo'], true)
  );
  assert.deepEqual(diffSinAudio, { subir: [], borrar: [] });

  const diffConAudio = diferencias(
    {
      'proyectos/demo/proyecto.js': 'sha_proy',
      'salida/demo/cache_render/hashes_render.json': 'sha_hashes_nuevo',
      'salida/demo/cache_render/beat_01.mp4': 'sha_b01',
    },
    remotoConCache,
    (f) => debeConservarRemoto(f, ['demo'], false)
  );
  assert.deepEqual(diffConAudio, {
    subir: ['salida/demo/cache_render/hashes_render.json'],
    borrar: ['salida/demo/cache_render/obsoleto.mp4'],
  });
});

test('colab_remoto.py incluye cache_render, memoiza inventario, recuerda pip y empaqueta vuelta.tgz', (t) => {
  const dirTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_colab_py_'));
  t.after(() => fs.rmSync(dirTmp, { recursive: true, force: true }));

  const scriptPruebaPy = `
import base64, json, os, tarfile, importlib.util

spec = importlib.util.spec_from_file_location("colab_remoto", ${JSON.stringify(RUTA_COLAB_REMOTO_PY)})
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

base = ${JSON.stringify(dirTmp)}
mod.RAIZ = os.path.join(base, "raiz")
mod.TRABAJOS = os.path.join(base, "trabajos")
mod.CACHE_INVENTARIO = os.path.join(base, "inv_cache.json")
mod.PIP_INSTALADOS = os.path.join(base, "pip_cache.json")

os.makedirs(os.path.join(mod.RAIZ, "salida/demo/cache_render"), exist_ok=True)
with open(os.path.join(mod.RAIZ, "salida/demo/cache_render/beat_01.mp4"), "wb") as f:
    f.write(b"segmento_mp4_demo" * 20)

respuestas = []
mod.responder = lambda d: respuestas.append(d)

mod.inventario({"rutas": ["salida/demo"]})
inv1 = respuestas.pop()["archivos"]
assert "salida/demo/cache_render/beat_01.mp4" in inv1

with open(mod.CACHE_INVENTARIO, encoding="utf-8") as f:
    cache_disco = json.load(f)
entrada = cache_disco["salida/demo/cache_render/beat_01.mp4"]
cache_disco["salida/demo/cache_render/beat_01.mp4"] = [entrada[0], entrada[1], "centinela_cache_24_chars"]
with open(mod.CACHE_INVENTARIO, "w", encoding="utf-8") as f:
    json.dump(cache_disco, f)

mod.inventario({"rutas": ["salida/demo"]})
inv2 = respuestas.pop()["archivos"]
assert inv2["salida/demo/cache_render/beat_01.mp4"] == "centinela_cache_24_chars"

with open(mod.PIP_INSTALADOS, "w", encoding="utf-8") as f:
    json.dump(["faster-whisper", "soundfile"], f)
mod.instalar({"paquetes": ["faster-whisper"]})
resp_pip = respuestas.pop()
assert resp_pip == {"ok": True, "cache": True}

dir_t = os.path.join(mod.TRABAJOS, "t1")
os.makedirs(dir_t, exist_ok=True)
with open(os.path.join(dir_t, "antes.json"), "w", encoding="utf-8") as f:
    json.dump({"devolver": ["salida/demo"], "sellos": {}}, f)
mod.recoger({"id": "t1"})
rec = respuestas.pop()
assert rec["paquete"].endswith("vuelta.tgz")
with tarfile.open(rec["paquete"], "r:gz") as t:
    assert "salida/demo/cache_render/beat_01.mp4" in t.getnames()
print("OK_PY")
`;

  const res = spawnSync('python3', ['-c', scriptPruebaPy], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /OK_PY/);
});

test('Colab recibe todo lo que importan los scripts: si falta, el pre-vuelo falla allí y no en la PC', () => {
  const lista = new Set(archivosNecesarios([]));
  const raiz = path.join(__dirname, '..');
  for (const f of fs.readdirSync(__dirname).filter((n) => n.endsWith('.mjs'))) {
    for (const [, ruta] of fs.readFileSync(path.join(__dirname, f), 'utf8').matchAll(/(?:from|import\()\s*'(\.\.\/proyectos\/[^'`$]+)'/g)) {
      const rel = path.relative(raiz, path.join(__dirname, ruta)).split(path.sep).join('/');
      assert.ok(lista.has(rel), `${f} importa ${rel}`);
    }
  }
});
