// Acorta lo que una orden devuelve al agente, sin quitarle nada que necesite. Lo usa guardian_lecturas.mjs después de cada Bash.
//   1) Texto repetido: un bloque que el agente ya recibió, igual y en el mismo orden, se cambia por una línea que lo dice.
//      Al repetir la MISMA orden sale entero: sirve si ya no lo tiene a la vista.
//   2) Registro largo de un proceso (npm, ffmpeg, pruebas…): se guarda completo en un archivo y el agente ve el principio,
//      las líneas de error o aviso y el final.
// Lo que el agente pide leer nunca se recorta por largo. Medido en 8 sesiones: una cuarta parte del texto recibido era repetido.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const BLOQUE_LINEAS = 8;
const BLOQUE_LETRAS = 800;
const FINAL_INTACTO = 5; // el final suele ser el resultado: siempre se ve
const REGISTRO_LARGO = 8_000; // letras
const REGISTROS_GUARDADOS = 60;
const PROCESO = /(?:^|[;&|(\n])\s*(?:\w+=\S*\s+)*(?:(?:timeout|nice|time)\s+(?:-\S+\s+)*(?:\d\S*\s+)?)*(?:npm (?:run|test|ci|i|install)\b|npx\b|ffmpeg\b|pip3?\b|colab\b|node --test\b)/;
const LEE = /(?:^|[;&|(\n])\s*(?:cat|sed|head|tail|grep|rg|awk|jq|ls|find|git)\b/;
const PROBLEMA = /error|fall[oóa]|fail|✖|✗|⚠|aviso|warn|exception|traceback|no se pudo|denied|rechaz/i;

const huella = (texto) => crypto.createHash('sha1').update(texto).digest('base64').slice(0, 9);

/** Cambia por una línea los bloques ya recibidos. `pares` son las huellas de cada pareja de líneas seguidas ya vistas. */
export function sinRepetidos(texto, pares) {
  const lineas = texto.split('\n');
  const claves = lineas.map((l, i) => (i ? huella(`${lineas[i - 1]}\n${l}`) : null));
  const salida = [];
  let ahorro = 0;
  for (let i = 0; i < lineas.length;) {
    let fin = i;
    while (fin + 1 < lineas.length - FINAL_INTACTO && pares.has(claves[fin + 1])) fin += 1;
    const bloque = lineas.slice(i, fin + 1);
    const letras = bloque.join('\n').length;
    if (bloque.length >= BLOQUE_LINEAS && letras >= BLOQUE_LETRAS) {
      const muestra = (l) => l.trim().slice(0, 70);
      const llenas = bloque.filter((l) => l.trim());
      const aviso = `[… ${bloque.length} líneas idénticas a las que ya recibiste, de «${muestra(llenas[0])}» a «${muestra(llenas.at(-1))}». Si no las tienes a la vista, repite la misma orden y saldrán enteras …]`;
      salida.push(aviso);
      ahorro += letras - aviso.length;
    } else salida.push(...bloque);
    i = fin + 1;
  }
  return { texto: salida.join('\n'), ahorro, claves: claves.slice(1) };
}

/** Deja el principio, los problemas y el final de un registro, y guarda el resto en `carpeta`. */
export function registroCorto(texto, carpeta) {
  const lineas = texto.split('\n').map((l) => (l.length > 400 ? `${l.slice(0, 400)}…` : l));
  if (lineas.length < 60) return null;
  const [inicio, medio, final] = [lineas.slice(0, 10), lineas.slice(10, -30), lineas.slice(-30)];
  const problemas = [...new Set(medio.filter((l) => PROBLEMA.test(l)))];
  fs.mkdirSync(carpeta, { recursive: true });
  const viejos = fs.readdirSync(carpeta).map((f) => path.join(carpeta, f)).map((f) => ({ f, t: fs.statSync(f).mtimeMs })).sort((a, b) => b.t - a.t).slice(REGISTROS_GUARDADOS);
  for (const { f } of viejos) fs.rmSync(f, { force: true });
  const archivo = path.join(carpeta, `${huella(texto).replace(/\W/g, '_')}.txt`);
  fs.writeFileSync(archivo, texto);
  const lista = problemas.length ? `\n[errores y avisos de esa parte${problemas.length > 30 ? `, 30 de ${problemas.length}` : ''}]\n${problemas.slice(0, 30).join('\n')}` : ' Ahí no hay errores ni avisos.';
  return [...inicio, `[… ${medio.length} líneas más en ${archivo}.${lista}`, '…]', ...final].join('\n');
}

/**
 * Salida acortada de una orden, o null si se deja como está. `memoria` es la del agente y se actualiza aquí.
 * `entera` indica que el agente repitió la orden para verla completa.
 */
export function recortar(orden, texto, memoria, { carpeta, entera = false } = {}) {
  const pares = new Set(memoria.pares || []);
  const clave = huella(orden);
  const repetida = entera || memoria.recortada === clave;
  const r = sinRepetidos(texto, pares);
  for (const c of r.claves) pares.add(c);
  memoria.pares = [...pares];
  memoria.recortada = null;
  if (repetida) return null;
  let corto = r.ahorro ? r.texto : null;
  if (carpeta && texto.length > REGISTRO_LARGO && PROCESO.test(orden) && !LEE.test(orden)) corto = registroCorto(texto, carpeta) ?? corto;
  if (corto === null || corto.length > texto.length * 0.9) return null;
  memoria.recortada = clave;
  return corto;
}
