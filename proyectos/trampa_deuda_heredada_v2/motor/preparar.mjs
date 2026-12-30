// Se ejecuta en Colab: genera las formas 3D (una vez), monta main.js y convierte la voz.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const aqui = new URL('./', import.meta.url);
const ruta = (f) => fileURLToPath(new URL(f, aqui));
const propio = ruta('../../../.venv_qwen3/bin/python');
const py = (f) => execFileSync(fs.existsSync(propio) ? propio : 'python3', [ruta(f)], { cwd: ruta('.'), stdio: 'inherit' });

if (!fs.existsSync(ruta('web/m/man.json'))) py('mesh.py');
fs.writeFileSync(ruta('web/main.js'), `${fs.readFileSync(ruta('web/base.js'), 'utf8')}\n${fs.readFileSync(ruta('web/comun.js'), 'utf8')}\n${fs.readFileSync(ruta('web/camara.js'), 'utf8')}\n${fs.readFileSync(ruta('web/piezas.js'), 'utf8')}\n${fs.readFileSync(ruta('web/gestos.js'), 'utf8')}\n${fs.existsSync(ruta('web/director.js')) ? fs.readFileSync(ruta('web/director.js'), 'utf8') : ''}\n${fs.readFileSync(ruta('escenas.js'), 'utf8')}\niniciar().catch((e) => { window.frame = window.irAFrame = window.revisar = () => { throw e; }; window.duracion = 1; window.__VIDEOCODE_LISTO__ = true; });\n`);
py('voz.py');
