// Pruebas unitarias puras (sin Colab real, sin red ni Chromium) para pre-calentamiento
// de Colab (`calentar_colab.mjs`, `en_colab.mjs`) y caché persistente en `colab_remoto.py`.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parsearArgs, calentarColab } from './calentar_colab.mjs';
import { PAQUETES_WHISPER, archivosNucleo } from './en_colab.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RUTA_COLAB_REMOTO_PY = path.join(__dirname, 'colab_remoto.py');

test('parsearArgs aplica valores por defecto, acepta banderas válidas y rechaza opciones desconocidas', () => {
  assert.deepEqual(parsearArgs([]), {
    conWhisper: true,
    sinNucleo: false,
    cacheDir: null,
    intentosGpu: 1,
    json: false,
    ayuda: false,
  });

  assert.deepEqual(
    parsearArgs([
      '--sin-whisper',
      '--sin-nucleo',
      '--cache-dir=/content/drive/MyDrive/mi_cache',
      '--intentos-gpu=3',
      '--json',
    ]),
    {
      conWhisper: false,
      sinNucleo: true,
      cacheDir: '/content/drive/MyDrive/mi_cache',
      intentosGpu: 3,
      json: true,
      ayuda: false,
    }
  );

  assert.deepEqual(parsearArgs(['--cache-dir', '/tmp/cache_alt', '--intentos-gpu', '2']), {
    conWhisper: true,
    sinNucleo: false,
    cacheDir: '/tmp/cache_alt',
    intentosGpu: 2,
    json: false,
    ayuda: false,
  });

  assert.throws(() => parsearArgs(['--opcion-inexistente']), /Opción desconocida/);
  assert.throws(() => parsearArgs(['--intentos-gpu=0']), /entero positivo/);
  assert.throws(() => parsearArgs(['--intentos-gpu=abc']), /entero positivo/);
  assert.throws(() => parsearArgs(['--cache-dir=']), /ruta válida/);
});

test('calentarColab omite limpiamente en Colab o modo local y delega cuando la PC está protegida', async () => {
  let invocado = false;
  const resLocal = await calentarColab({}, {
    enColab: () => false,
    pcProtegida: () => false,
    calentarSesionColab: async () => { invocado = true; return {}; },
  });
  assert.equal(invocado, false);
  assert.equal(resLocal.omitido, true);
  assert.equal(resLocal.motivo, 'modo_local');

  const resColab = await calentarColab({}, {
    enColab: () => true,
    pcProtegida: () => true,
    calentarSesionColab: async () => { invocado = true; return {}; },
  });
  assert.equal(invocado, false);
  assert.equal(resColab.omitido, true);
  assert.equal(resColab.motivo, 'en_colab');

  let argumentosRecibidos = null;
  const resProtegida = await calentarColab(
    { conWhisper: false, sinNucleo: true, cacheDir: '/content/drive/MyDrive/.vc', intentosGpu: 2 },
    {
      enColab: () => false,
      pcProtegida: () => true,
      calentarSesionColab: async (opts) => {
        argumentosRecibidos = opts;
        return {
          sesion: 'videocode',
          nuevo: true,
          cacheDir: opts.cacheDir,
          conWhisper: opts.conWhisper,
          duracionSeg: 1.5,
        };
      },
    }
  );
  assert.deepEqual(argumentosRecibidos, {
    conWhisper: false,
    sinNucleo: true,
    cacheDir: '/content/drive/MyDrive/.vc',
    intentosGpu: 2,
  });
  assert.equal(resProtegida.omitido, false);
  assert.equal(resProtegida.sesion, 'videocode');
  assert.equal(resProtegida.nuevo, true);
});

test('PAQUETES_WHISPER y archivosNucleo exponen solo el núcleo sin proyectos ni salidas', () => {
  assert.deepEqual(PAQUETES_WHISPER, ['faster-whisper==1.2.1', 'av==18.1.0', 'ctranslate2==4.8.5']);
  const nucleo = archivosNucleo();
  assert.ok(nucleo.includes('package.json'));
  assert.ok(nucleo.includes('package-lock.json'));
  assert.ok(nucleo.every((f) => !f.startsWith('proyectos/') && !f.startsWith('salida/')));
  assert.ok(nucleo.every((f) => !f.startsWith('libreria/audio/modelos/') && !f.startsWith('libreria/audio/musica/')));
});

test('colab_remoto.py resuelve caché persistente (hf/entorno), reutiliza PIP_INSTALADOS en preparar y exporta HF_HOME en lanzar', (t) => {
  const dirTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vc_calentar_colab_py_'));
  t.after(() => fs.rmSync(dirTmp, { recursive: true, force: true }));

  const scriptPruebaPy = `
import hashlib, importlib.util, json, os, sys, tarfile, time

spec = importlib.util.spec_from_file_location("colab_remoto", ${JSON.stringify(RUTA_COLAB_REMOTO_PY)})
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

base = ${JSON.stringify(dirTmp)}
mod.RAIZ = os.path.join(base, "raiz")
mod.TRABAJOS = os.path.join(base, "trabajos")
mod.PIP_INSTALADOS = os.path.join(base, "pip_instalados.json")
mod.CACHE_LOCAL_DEFECTO = os.path.join(base, "vc_cache_local")
mod.CACHE_MATERIALES = os.path.join(base, "vc_materiales")
mod.DRIVE_MONTADO = os.path.join(base, "drive_inexistente")
os.environ.pop("VIDEOCODE_COLAB_CACHE_DIR", None)

os.makedirs(mod.RAIZ, exist_ok=True)
lock_bytes = b'{"name":"demo","lockfileVersion":3}\\n'
lock_path = os.path.join(mod.RAIZ, "package-lock.json")
with open(lock_path, "wb") as f:
    f.write(lock_bytes)
version = hashlib.sha256(lock_bytes).hexdigest()

# 1) Sin Drive ni cache_dir -> usa CACHE_LOCAL_DEFECTO y crea subcarpeta hf (sin entorno).
cache_local = mod.resolver_cache_persistente()
assert cache_local == mod.CACHE_LOCAL_DEFECTO
assert os.path.isdir(os.path.join(cache_local, "hf"))
assert not os.path.isdir(os.path.join(cache_local, "entorno"))

# 2) Con Drive montado -> usa <DRIVE_MONTADO>/.videocode_cache y crea hf + entorno.
drive_falso = os.path.join(base, "MyDrive")
os.makedirs(drive_falso, exist_ok=True)
mod.DRIVE_MONTADO = drive_falso
cache_drive = mod.resolver_cache_persistente()
assert cache_drive == os.path.join(drive_falso, ".videocode_cache")
assert os.path.isdir(os.path.join(cache_drive, "hf"))
assert os.path.isdir(os.path.join(cache_drive, "entorno"))

# 3) Con cache_dir explícito -> tiene máxima prioridad sobre Drive y env.
cache_explicito = os.path.join(base, "cache_explicito")
assert mod.resolver_cache_persistente({"cache_dir": cache_explicito}) == cache_explicito
assert os.path.isdir(os.path.join(cache_explicito, "hf"))
assert os.path.isdir(os.path.join(cache_explicito, "entorno"))

respuestas = []
mod.responder = lambda d: respuestas.append(d)

# 4) preparar con .preparado vigente y paquetes ya en PIP_INSTALADOS los reutiliza en caché.
with open(os.path.join(mod.RAIZ, ".preparado"), "w", encoding="utf-8") as f:
    f.write(version)
with open(mod.PIP_INSTALADOS, "w", encoding="utf-8") as f:
    json.dump(["faster-whisper==1.2.1", "av==18.1.0", "ctranslate2==4.8.5"], f)

mod.preparar({
    "paquetes": ["faster-whisper==1.2.1", "av==18.1.0", "ctranslate2==4.8.5"],
    "cache_dir": cache_explicito,
})
res_prep = respuestas.pop()
assert res_prep["nuevo"] is False
assert res_prep["cacheDir"] == cache_explicito
assert res_prep["paquetes"] == {"ok": True, "cache": True}

# 5) preparar restaura node_modules desde entorno_<lockhash12>.tgz en caché externo sin correr npm ci.
os.remove(os.path.join(mod.RAIZ, ".preparado"))
nm_origen = os.path.join(base, "nm_tmp", "node_modules")
os.makedirs(nm_origen, exist_ok=True)
with open(os.path.join(nm_origen, "centinela.txt"), "w", encoding="utf-8") as f:
    f.write("restaurado_desde_drive")
tar_entorno = os.path.join(cache_explicito, "entorno", f"entorno_{version[:12]}.tgz")
with tarfile.open(tar_entorno, "w:gz") as t:
    t.add(nm_origen, arcname="node_modules")

ordenes_ejecutadas = []
mod._correr_comando = lambda orden, **k: ordenes_ejecutadas.append(orden)
mod.preparar({"paquetes": ["faster-whisper==1.2.1"], "cache_dir": cache_explicito})
res_rest = respuestas.pop()
assert res_rest["nuevo"] is True
assert res_rest["paquetes"] == {"ok": True, "cache": True}
assert os.path.isfile(os.path.join(mod.RAIZ, "node_modules", "centinela.txt"))
assert not any(isinstance(o, list) and o[:2] == ["npm", "ci"] for o in ordenes_ejecutadas)

# 6) lanzar exporta HF_HOME y HUGGINGFACE_HUB_CACHE apuntando a <cache_dir>/hf al subproceso.
os.environ["VIDEOCODE_COLAB_CACHE_DIR"] = cache_explicito
hf_esperado = os.path.join(cache_explicito, "hf")
mod.lanzar({
    "id": "prueba_hf",
    "comando": [
        sys.executable,
        "-c",
        "import json, os; print(json.dumps({'HF_HOME': os.environ.get('HF_HOME'), 'HUGGINGFACE_HUB_CACHE': os.environ.get('HUGGINGFACE_HUB_CACHE')}))",
    ],
    "devolver": [],
})
assert respuestas.pop() == {"ok": True}

dir_t = os.path.join(mod.TRABAJOS, "prueba_hf")
archivo_codigo = os.path.join(dir_t, "codigo")
limite = time.time() + 10
while not os.path.isfile(archivo_codigo) and time.time() < limite:
    time.sleep(0.05)
assert os.path.isfile(archivo_codigo), "El subproceso lanzado no terminó a tiempo"
with open(archivo_codigo, encoding="utf-8") as f:
    assert int(f.read().strip()) == 0
with open(os.path.join(dir_t, "salida.log"), encoding="utf-8") as f:
    env_hijo = json.loads(f.read().strip())
assert env_hijo["HF_HOME"] == hf_esperado
assert env_hijo["HUGGINGFACE_HUB_CACHE"] == hf_esperado
print("OK_CALENTAR_PY")
`;

  const res = spawnSync('python3', ['-c', scriptPruebaPy], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /OK_CALENTAR_PY/);
});
