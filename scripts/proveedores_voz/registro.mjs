/**
 * Registro de proveedores TTS enchufables para VIDEOCODE (`scripts/proveedores_voz/registro.mjs`).
 *
 * Centraliza los motores de síntesis vocal soportados bajo el mismo protocolo JSONL
 * (`--entrada <lote.json>`, logs en stderr, eventos `inicio`/`beat_ok`/`beat_error` en stdout).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(__dirname, '..', '..');

/** Carga variables de `.env.local` en la raíz del repo sin sobrescribir variables ya exportadas. */
export function cargarEnvLocal() {
  const ruta = path.join(RAIZ, '.env.local');
  if (!fs.existsSync(ruta)) return;
  try {
    const contenido = fs.readFileSync(ruta, 'utf8');
    for (const lineaCruda of contenido.split(/\r?\n/)) {
      const linea = lineaCruda.trim();
      if (!linea || linea.startsWith('#')) continue;
      const idx = linea.indexOf('=');
      if (idx <= 0) continue;
      const clave = linea.slice(0, idx).trim();
      let valor = linea.slice(idx + 1).trim();
      if (
        (valor.startsWith('"') && valor.endsWith('"')) ||
        (valor.startsWith("'") && valor.endsWith("'"))
      ) {
        valor = valor.slice(1, -1);
      }
      if (clave && process.env[clave] === undefined) {
        process.env[clave] = valor;
      }
    }
  } catch {
    // Si .env.local no se puede leer, continuar con process.env
  }
}

cargarEnvLocal();

export const MOTOR_VOZ_DEFECTO = 'qwen3tts';

/**
 * Perfiles declarativos de voz recomendados para reutilizar en proyectos nuevos
 * (no modifican los valores por defecto de proyectos existentes).
 */
export const PERFILES_VOZ_RECOMENDADOS = Object.freeze({
  reel_qwen3_natural: Object.freeze({
    motor: 'qwen3tts',
    sintetizarPorFrase: false,
    recortarSilencio: true,
    semilla: 'auto',
    velocidadVoz: 1.0,
  }),
  reel_qwen3_colab: Object.freeze({
    motor: 'qwen3tts_colab',
    sintetizarPorFrase: false,
    recortarSilencio: true,
    semilla: 'auto',
    velocidadVoz: 1.0,
  }),
  borrador_rapido_kokoro: Object.freeze({
    motor: 'kokoro',
    vozKokoro: 'em_alex',
    velocidadBase: 1.05,
    recortarSilencio: true,
    velocidadVoz: 1.0,
  }),
});

export const PROVEEDORES_VOZ = Object.freeze({
  qwen3tts: Object.freeze({
    id: 'qwen3tts',
    nombre: 'Qwen3-TTS',
    descripcion: 'Clonación de voz por referencia en GPU CUDA (con respaldo CPU) usando Qwen3-TTS.',
    script: 'scripts/tts_qwen3.py',
    rutaScript: path.join(RAIZ, 'scripts', 'tts_qwen3.py'),
    requiereReferencia: true,
    soportaClonacion: true,
    idiomas: Object.freeze(['es', 'en']),
    parametrosOpcionales: Object.freeze([
      'semilla',
      'temperatura',
      'topP',
      'penalizacionRepeticion',
      'maxTokens',
      'recortarSilencio',
    ]),
  }),
  qwen3tts_colab: Object.freeze({
    id: 'qwen3tts_colab',
    nombre: 'Qwen3-TTS (Colab GPU)',
    descripcion: 'Clonación de voz remota en GPU de Google Colab vía túnel HTTPS (cero uso de GPU local).',
    script: 'scripts/tts_qwen3_colab.py',
    rutaScript: path.join(RAIZ, 'scripts', 'tts_qwen3_colab.py'),
    requiereReferencia: true,
    soportaClonacion: true,
    idiomas: Object.freeze(['es', 'en']),
    parametrosOpcionales: Object.freeze([
      'semilla',
      'temperatura',
      'topP',
      'penalizacionRepeticion',
      'maxTokens',
      'recortarSilencio',
    ]),
  }),
  kokoro: Object.freeze({
    id: 'kokoro',
    nombre: 'Kokoro ONNX',
    descripcion: 'Motor TTS ONNX local ligero y rápido sin clonación por referencia.',
    script: 'scripts/tts_kokoro.py',
    rutaScript: path.join(RAIZ, 'scripts', 'tts_kokoro.py'),
    requiereReferencia: false,
    soportaClonacion: false,
    idiomas: Object.freeze(['es', 'en']),
    vocesPorDefecto: Object.freeze({
      es: Object.freeze(['em_alex', 'ef_dora', 'em_santa']),
      en: Object.freeze(['af_heart', 'am_michael']),
    }),
    parametrosOpcionales: Object.freeze([
      'vozKokoro',
      'velocidadBase',
      'rutaModeloKokoro',
      'recortarSilencio',
    ]),
  }),
});

/**
 * Devuelve la lista resumida de proveedores de voz registrados.
 */
export function listarProveedoresVoz() {
  return Object.values(PROVEEDORES_VOZ).map((p) => ({
    id: p.id,
    nombre: p.nombre,
    descripcion: p.descripcion,
    script: p.script,
    requiereReferencia: p.requiereReferencia,
    soportaClonacion: p.soportaClonacion,
    idiomas: [...p.idiomas],
    parametrosOpcionales: [...p.parametrosOpcionales],
    ...(p.vocesPorDefecto
      ? {
          vocesPorDefecto: {
            es: [...p.vocesPorDefecto.es],
            en: [...p.vocesPorDefecto.en],
          },
        }
      : {}),
  }));
}

/**
 * Obtiene la definición de un proveedor de voz por ID.
 * Lanza un error claro listando los motores válidos si no existe.
 *
 * @param {string} [motor=MOTOR_VOZ_DEFECTO]
 */
export function obtenerProveedorVoz(motor = MOTOR_VOZ_DEFECTO) {
  const clave = String(motor || MOTOR_VOZ_DEFECTO).trim().toLowerCase();
  const proveedor = PROVEEDORES_VOZ[clave];
  if (!proveedor) {
    const validos = Object.keys(PROVEEDORES_VOZ).join(', ');
    throw new Error(`Motor de voz desconocido: "${motor}". Motores válidos: ${validos}.`);
  }
  return proveedor;
}

/**
 * Resuelve el proveedor de voz a partir del bloque `voz` de `guion.json` (o cadena directa).
 *
 * @param {object|string|null|undefined} configVoz
 */
export function resolverMotorVoz(configVoz, motorOverride = null) {
  cargarEnvLocal();
  if (motorOverride && String(motorOverride).trim()) {
    return obtenerProveedorVoz(String(motorOverride).trim());
  }
  const motorEnv = (process.env.VIDEOCODE_TTS_MOTOR || '').trim();
  if (motorEnv) {
    return obtenerProveedorVoz(motorEnv);
  }
  if (typeof configVoz === 'string') {
    return obtenerProveedorVoz(configVoz);
  }
  const motor = configVoz && typeof configVoz === 'object' ? configVoz.motor : null;
  return obtenerProveedorVoz(motor || MOTOR_VOZ_DEFECTO);
}
