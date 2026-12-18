// Resolución portable del intérprete Python para audio y faster_whisper.
// Funciona en Windows y Linux: prioriza VIDEOCODE_PYTHON_TTS, luego un venv
// .venv_qwen3 (o .venv) dentro del repo (bin/ en Linux, Scripts/ en Windows),
// y por último python3 (POSIX) o python (Windows).
// Ya no hay venv heredado de VIDEO_RITMO: el entorno vive en VIDEOCODE/.venv_qwen3.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..');

export function resolverPythonTts() {
  const candidatos = [
    process.env.VIDEOCODE_PYTHON_TTS,
    path.join(RAIZ, '.venv_qwen3', 'bin', 'python'),
    path.join(RAIZ, '.venv_qwen3', 'Scripts', 'python.exe'),
    path.join(RAIZ, '.venv', 'bin', 'python'),
    path.join(RAIZ, '.venv', 'Scripts', 'python.exe'),
  ].filter(Boolean);

  for (const candidato of candidatos) {
    try {
      if (!path.isAbsolute(candidato) || fs.existsSync(candidato)) return candidato;
    } catch {
      // continuar con el siguiente candidato
    }
  }
  return process.platform === 'win32' ? 'python' : 'python3';
}
