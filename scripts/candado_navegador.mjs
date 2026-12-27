// Candado del Chromium de VIDEOCODE (el que instala Playwright). En su lugar queda un portero que solo lo abre si la orden tiene
// el permiso del dueño (permiso_dueno.mjs), lo llame quien lo llame. No toca Chrome, Firefox ni ningún otro navegador del dueño.
//
//   npm run candado             → estado
//   npm run candado -- poner    → lo pone (el guardián lo repone solo si Playwright actualiza su Chromium)
//   npm run candado -- quitar   → lo quita, con permiso del dueño en su ventana
//
// Actúa únicamente si .env.local dice VIDEOCODE_RENDER_COLAB=1. En Colab no se instala.
// Solo usa módulos de Node: lo carga el guardián en cada acción.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { enColab, pcProtegida } from './equipo_local.mjs';
import { ENTORNO_DEDICADA } from './gpu_dedicada.mjs';
import { NO_INSISTAS, preguntar, rutaPermisos } from './permiso_dueno.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MARCA = '# VIDEOCODE-CANDADO';
export const ORIGINAL = '.original-videocode';
const cache = () => path.join(os.homedir(), '.cache', 'ms-playwright');
const comillas = (s) => `'${s.replace(/'/g, `'\\''`)}'`;

// Sin Node a propósito: tarda unos milisegundos y conserva las tuberías por las que Playwright habla con el navegador.
const portero = (real, raiz) => `#!/bin/sh
${MARCA}: lo pone scripts/candado_navegador.mjs. Se quita con «npm run candado -- quitar».
real=${comillas(real)}
raiz=${comillas(raiz)}
permisos=${comillas(rutaPermisos(raiz))}

protegida() { command -p grep -Eq "^[[:space:]]*VIDEOCODE_RENDER_COLAB[[:space:]]*=[[:space:]]*[\\"']?1" "$raiz/.env.local" 2>/dev/null; }

permitida() {
  p=$$
  while [ "\${p:-0}" -gt 1 ]; do
    IFS= read -r linea < "/proc/$p/stat" || return 1
    set -- \${linea##*) }
    if [ -f "$permisos/$p" ] && IFS= read -r inicio < "$permisos/$p" && [ "$inicio" = "\${20}" ]; then return 0; fi
    p=$2
  done
  return 1
}

if protegida && ! permitida; then
  echo '[candado] La PC del dueño no dibuja sin su permiso. Fotos: npm run fotos (Colab). Otro trabajo: npm run colab:correr. Si Colab no sirve, confírmalo en el chat y usa: npm run permiso:local -- --confirmado-en-chat --motivo="..." -- <orden>' >&2
  exit 77
fi

# Solo la gráfica dedicada: controladores de NVIDIA y, además, tapados los dispositivos de cualquier otra gráfica.
${Object.entries(ENTORNO_DEDICADA).map(([k, v]) => `export ${k}=${comillas(v)}`).join('\n')}
n=$#
for d in /sys/class/drm/card[0-9]* /sys/class/drm/renderD[0-9]*; do
  nodo=/dev/dri/\${d##*/}
  [ -c "$nodo" ] || continue # también descarta las salidas de vídeo (card1-eDP-1)
  [ "$(command -p stat -c %t:%T "$nodo")" = 1:3 ] && continue # ya lo tapó permiso_dueno.mjs
  marca=
  IFS= read -r marca < "$d/device/vendor"
  [ "$marca" = 0x10de ] || set -- "$@" --bind /dev/null "$nodo"
done
[ $# -eq $n ] && exec "$real" "$@"
# Los argumentos del navegador van delante: se pasan uno a uno detrás de los de bwrap. Si bwrap falla, no se abre nada.
set -- "$@" -- "$real"
while [ $n -gt 0 ]; do a=$1; shift; set -- "$@" "$a"; n=$((n - 1)); done
exec bwrap --die-with-parent --dev-bind / / "$@"
`;

/** Los ejecutables de Chromium ya instalados por Playwright. */
function ejecutables(base) {
  const listar = (d) => { try { return fs.readdirSync(d); } catch { return []; } };
  return listar(base).filter((d) => /^chromium/.test(d) && fs.existsSync(path.join(base, d, 'INSTALLATION_COMPLETE')))
    .flatMap((d) => listar(path.join(base, d)).filter((s) => /linux/.test(s)).flatMap((s) => ['chrome', 'chrome-headless-shell', 'headless_shell'].map((n) => path.join(base, d, s, n))))
    .filter((f) => fs.existsSync(f));
}

const contenido = (ruta) => (fs.statSync(ruta).size < 10000 ? fs.readFileSync(ruta, 'utf8') : ''); // el Chromium real pesa cientos de MB
const cerrado = (ruta) => contenido(ruta).includes(MARCA);

/** Pone el candado donde falte. Devuelve los ejecutables que cerró ahora. */
export function poner({ base = cache(), raiz = RAIZ } = {}) {
  if (process.platform !== 'linux' || enColab() || !pcProtegida(raiz)) return [];
  return ejecutables(base).filter((ruta) => {
    const real = ruta + ORIGINAL;
    const texto = portero(real, raiz);
    if (contenido(ruta) === texto) return false;
    const nuevo = `${ruta}.${process.pid}`;
    fs.writeFileSync(nuevo, texto, { mode: 0o755 });
    if (!cerrado(ruta)) fs.renameSync(ruta, real); // recién instalado o actualizado: el real pasa a ser el original
    fs.renameSync(nuevo, ruta);
    return true;
  });
}

export function quitar({ base = cache() } = {}) {
  return ejecutables(base).filter((ruta) => cerrado(ruta) && fs.existsSync(ruta + ORIGINAL)).map((ruta) => { fs.renameSync(ruta + ORIGINAL, ruta); return ruta; });
}

export const estado = ({ base = cache() } = {}) => ejecutables(base).map((ruta) => ({ ruta, cerrado: cerrado(ruta) }));

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const accion = process.argv[2] || 'estado';
  try {
    if (accion === 'poner') poner();
    else if (accion === 'quitar') {
      if (pcProtegida() && !process.argv.includes('--confirmado-en-chat')) throw new Error('[permiso] No se abren ventanas emergentes. Confirma con el dueño en el chat y ejecuta: npm run candado -- quitar --confirmado-en-chat');
      quitar();
    } else if (accion !== 'estado') throw new Error('Acciones: estado, poner, quitar.');
    const lista = estado();
    for (const e of lista) console.log(`[candado] ${e.cerrado ? 'puesto' : 'ABIERTO'} · ${e.ruta.replace(os.homedir(), '~')}`);
    if (!lista.length) console.log('[candado] No hay ningún Chromium de Playwright instalado.');
    if (accion === 'estado' && pcProtegida() && lista.some((e) => !e.cerrado)) process.exitCode = 1;
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
