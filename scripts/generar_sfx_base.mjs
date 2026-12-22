// Generador de efectos de sonido base para VIDEOCODE.
// Sintetiza 8 WAV limpios (48000 Hz, 16-bit, estéreo) sin instalar paquetes npm.
// Uso: node scripts/generar_sfx_base.mjs [--forzar]
// La función generarSfxBase() también puede importarse desde otros scripts.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FRECUENCIA_MUESTREO = 48000;
const CANALES = 2;
const BITS = 16;
const PICO_OBJETIVO = 0.79; // ≈ -2,05 dBFS: margen para evitar saturación sin superar el límite.
const DOS_PI = Math.PI * 2;

const RUTA_SCRIPTS = path.dirname(fileURLToPath(import.meta.url));
const RUTA_PROYECTO = path.resolve(RUTA_SCRIPTS, '..');
const DIRECTORIO_SFX = path.join(RUTA_PROYECTO, 'libreria', 'audio', 'sfx');

// Generador de ruido determinista: el mismo efecto suena idéntico en cada ejecución.
function crearRuido(semillaInicial = 0x5eed1234) {
  let semilla = semillaInicial >>> 0;
  return () => {
    semilla = (Math.imul(semilla, 1664525) + 1013904223) >>> 0;
    return (semilla / 4294967296) * 2 - 1;
  };
}

// Filtro paso de banda simple (Chamberlin), con frecuencia variable por muestra.
function crearFiltroBanda(q = 1.6) {
  let bajo = 0;
  let banda = 0;
  return (entrada, frecuenciaCorte) => {
    const corte = Math.min(frecuenciaCorte, FRECUENCIA_MUESTREO * 0.45);
    const f = 2 * Math.sin((Math.PI * corte) / FRECUENCIA_MUESTREO);
    bajo += f * banda;
    banda += f * (entrada - bajo - q * banda);
    return banda;
  };
}

const ataque = (t, segundos) => 1 - Math.exp(-t / segundos);

// Mezcla todos los parciales de una campana/metal con sus propios decaimientos.
function sumarParciales(parciales, t, faseComun = null) {
  let total = 0;
  for (const { frecuencia, amplitud, decaimiento, desfase = 0 } of parciales) {
    const fase = faseComun === null ? DOS_PI * frecuencia * t + desfase : faseComun;
    total += amplitud * Math.sin(fase) * Math.exp(-t / decaimiento);
  }
  return total;
}

// Pop corto y redondo para titulares: tono descendente muy rápido + chasquido inicial.
function sintetizarPop(t, duracion, estado) {
  const frecuencia = 170 + 650 * Math.exp(-t / 0.032);
  estado.fase += (DOS_PI * frecuencia) / FRECUENCIA_MUESTREO;
  const envolvente = ataque(t, 0.0012) * Math.exp(-t / 0.043);
  const cuerpo = Math.sin(estado.fase) * envolvente;
  const armonico =
    0.26 * Math.sin(2 * estado.fase) * ataque(t, 0.001) * Math.exp(-t / 0.016);
  const chasquido = estado.ruido() * 0.12 * Math.exp(-t / 0.0035);
  return cuerpo + armonico + chasquido;
}

// Barrido de aire suave: ruido filtrado cuya banda sube y baja en forma de arco.
function sintetizarWhoosh(t, duracion, estado) {
  const u = t / duracion;
  const corte = 320 + 2500 * Math.sin(Math.PI * u);
  const aire = estado.filtro(estado.ruido(), corte);
  const envolvente = Math.pow(Math.sin(Math.PI * u), 1.6);
  const cuerpo = 0.07 * Math.sin(DOS_PI * 130 * t) * Math.exp(-t / 0.12);
  return (aire * 0.9 + cuerpo) * envolvente;
}

// Golpe metálico: parciales inarmónicos de decaimiento corto + transitorio de ruido.
function sintetizarClank(t, duracion, estado) {
  const parciales = [
    { frecuencia: 524, amplitud: 1.0, decaimiento: 0.12 },
    { frecuencia: 781, amplitud: 0.72, decaimiento: 0.085, desfase: 0.6 },
    { frecuencia: 1133, amplitud: 0.5, decaimiento: 0.055, desfase: 1.2 },
    { frecuencia: 1697, amplitud: 0.34, decaimiento: 0.035, desfase: 2.0 },
    { frecuencia: 2431, amplitud: 0.18, decaimiento: 0.022, desfase: 0.3 },
  ];
  const metal = sumarParciales(parciales, t) * ataque(t, 0.0008);
  const transitorio = estado.ruido() * 0.3 * Math.exp(-t / 0.005);
  return metal + transitorio;
}

// Matraca de tuerca: tres clics secos, cada uno con chasquido, tono alto y golpe bajo.
function sintetizarApriete(t, duracion, estado) {
  const inicios = [0, 0.105, 0.21];
  let total = 0;
  for (let i = 0; i < inicios.length; i++) {
    const dt = t - inicios[i];
    if (dt < 0 || dt > 0.09) continue;
    const fuerza = 1 - i * 0.07;
    const ruidoClic = estado.ruido() * 0.45 * Math.exp(-dt / 0.0028);
    const tonoAlto =
      0.55 * Math.sin(DOS_PI * (1480 + i * 95) * dt) * Math.exp(-dt / 0.011);
    const tonoBajo =
      0.24 * Math.sin(DOS_PI * (370 + i * 18) * dt) * Math.exp(-dt / 0.019);
    total += (ruidoClic + tonoAlto + tonoBajo) * fuerza * ataque(dt, 0.0005);
  }
  return total;
}

// Golpe grave limpio: seno que cae de frecuencia con un toque de cuerpo y chasquido.
function sintetizarImpacto(t, duracion, estado) {
  const frecuencia = 72 + 115 * Math.exp(-t / 0.042);
  estado.fase += (DOS_PI * frecuencia) / FRECUENCIA_MUESTREO;
  const envolvente = ataque(t, 0.001) * Math.exp(-t / 0.062);
  const cuerpo = Math.sin(estado.fase) * envolvente;
  const armonico =
    0.28 * Math.sin(2 * estado.fase) * ataque(t, 0.001) * Math.exp(-t / 0.028);
  const chasquido = estado.ruido() * 0.07 * Math.exp(-t / 0.004);
  return cuerpo + armonico + chasquido;
}

// Campanilla suave para etiquetas: fundamental con parciales musicales y ataque amable.
function sintetizarPing(t, duracion, estado) {
  const parciales = [
    { frecuencia: 880, amplitud: 1.0, decaimiento: 0.21 },
    { frecuencia: 1763, amplitud: 0.34, decaimiento: 0.12, desfase: 0.4 },
    { frecuencia: 2647, amplitud: 0.14, decaimiento: 0.07, desfase: 1.1 },
    { frecuencia: 440, amplitud: 0.16, decaimiento: 0.26, desfase: 2.2 },
  ];
  return sumarParciales(parciales, t) * ataque(t, 0.004);
}

// Efecto cómico de disco: silbidito descendente, aterrizaje y tres destellos brillantes.
function sintetizarDiscoDrop(t, duracion, estado) {
  let total = 0;

  // Silbido que cae con un leve vibrato; se apaga justo antes del aterrizaje.
  if (t < 0.42) {
    const base = 105 + 900 * Math.exp(-t / 0.15);
    const frecuencia = base * (1 + 0.012 * Math.sin(DOS_PI * 17 * t));
    estado.fase += (DOS_PI * frecuencia) / FRECUENCIA_MUESTREO;
    const apagado = 1 - Math.min(1, Math.max(0, (t - 0.3) / 0.11));
    total +=
      0.72 * Math.sin(estado.fase) * ataque(t, 0.006) * apagado * Math.exp(-t / 0.5);
  } else {
    estado.fase += (DOS_PI * 100) / FRECUENCIA_MUESTREO;
  }

  // Aterrizaje: golpe redondo con un chasquido breve.
  const dtGolpe = t - 0.4;
  if (dtGolpe >= 0 && dtGolpe < 0.2) {
    const frecuencia = 85 + 95 * Math.exp(-dtGolpe / 0.035);
    estado.faseGolpe += (DOS_PI * frecuencia) / FRECUENCIA_MUESTREO;
    total +=
      0.7 * Math.sin(estado.faseGolpe) * ataque(dtGolpe, 0.001) * Math.exp(-dtGolpe / 0.06);
    total += estado.ruido() * 0.09 * Math.exp(-dtGolpe / 0.004);
  }

  // Destellos: tres blips agudos escalonados que dan brillo al final.
  const destellos = [
    { inicio: 0.47, frecuencia: 1480, decaimiento: 0.055, amplitud: 0.34 },
    { inicio: 0.54, frecuencia: 1980, decaimiento: 0.05, amplitud: 0.28 },
    { inicio: 0.59, frecuencia: 2640, decaimiento: 0.045, amplitud: 0.22 },
  ];
  for (const brillo of destellos) {
    const dt = t - brillo.inicio;
    if (dt >= 0 && dt < 0.09) {
      total +=
        brillo.amplitud *
        Math.sin(DOS_PI * brillo.frecuencia * dt) *
        ataque(dt, 0.0015) *
        Math.exp(-dt / brillo.decaimiento);
    }
  }
  return total;
}

// Tic de interfaz: ruido microscópico y un tono alto casi instantáneo.
function sintetizarClick(t, duracion, estado) {
  const chasquido = estado.ruido() * 0.6 * Math.exp(-t / 0.0014);
  const tono =
    0.5 * Math.sin(DOS_PI * 2100 * t) * ataque(t, 0.0004) * Math.exp(-t / 0.008);
  return chasquido + tono;
}

// Toque cristalino Liquid Glass: gota vítrea con parciales limpios y ataque ultra-suave.
function sintetizarVidrioToque(t, duracion, estado) {
  const fDrop = 920 + 780 * Math.exp(-t / 0.016);
  estado.fase += (DOS_PI * fDrop) / FRECUENCIA_MUESTREO;
  const gota = Math.sin(estado.fase) * ataque(t, 0.001) * Math.exp(-t / 0.032) * 0.55;
  const parciales = [
    { frecuencia: 2480, amplitud: 0.42, decaimiento: 0.045 },
    { frecuencia: 3720, amplitud: 0.28, decaimiento: 0.032, desfase: 0.5 },
    { frecuencia: 5180, amplitud: 0.14, decaimiento: 0.02, desfase: 1.1 },
  ];
  const cristal = sumarParciales(parciales, t) * ataque(t, 0.0008);
  const aire = estado.ruido() * 0.08 * Math.exp(-t / 0.0025);
  return gota + cristal + aire;
}

// Notificación vítrea de transferencia recibida: díada cristalina ascendente (C6 -> G6).
function sintetizarVidrioNotificacion(t) {
  const notas = [
    { inicio: 0.0, f: 1046.5, amp: 0.72, dec: 0.22 },
    { inicio: 0.085, f: 1567.98, amp: 0.85, dec: 0.34 },
  ];
  let total = 0;
  for (const n of notas) {
    const dt = t - n.inicio;
    if (dt < 0) continue;
    const env = ataque(dt, 0.003) * Math.exp(-dt / n.dec);
    const fundamental = Math.sin(DOS_PI * n.f * dt);
    const brillo = 0.28 * Math.sin(DOS_PI * n.f * 2.0 * dt) * Math.exp(-dt / (n.dec * 0.55));
    const aireCristal = 0.12 * Math.sin(DOS_PI * n.f * 3.01 * dt) * Math.exp(-dt / (n.dec * 0.35));
    total += n.amp * env * (fundamental + brillo + aireCristal);
  }
  return total;
}

// Deslizamiento metálico fino de tarjetas en abanico: micro-roces escalonados + brillo agudo.
function sintetizarMetalAbanico(t, duracion, estado) {
  const cartas = [0.0, 0.048, 0.095, 0.142];
  let total = 0;
  for (let i = 0; i < cartas.length; i++) {
    const dt = t - cartas[i];
    if (dt < 0 || dt > 0.12) continue;
    const corte = 2200 + i * 520 + 1800 * Math.exp(-dt / 0.02);
    const roce = estado.filtro(estado.ruido(), corte) * Math.exp(-dt / 0.022) * 0.55;
    const ping =
      0.32 *
      Math.sin(DOS_PI * (3100 + i * 410) * dt) *
      ataque(dt, 0.0008) *
      Math.exp(-dt / 0.028);
    total += (roce + ping) * (0.75 + i * 0.08);
  }
  return total;
}

// Barrido aerodinámico fintech: curva de banda amplia con zumbido limpio de velocidad.
function sintetizarVueloWhooshFintech(t, duracion, estado) {
  const u = t / duracion;
  const campana = Math.pow(Math.sin(Math.PI * u), 1.35);
  const corte = 240 + 4200 * Math.pow(Math.sin(Math.PI * u), 1.8);
  const aire = estado.filtro(estado.ruido(), corte);
  const fSub = 95 + 160 * Math.sin(Math.PI * u);
  estado.fase += (DOS_PI * fSub) / FRECUENCIA_MUESTREO;
  const turbina = 0.18 * Math.sin(estado.fase) + 0.08 * Math.sin(2 * estado.fase);
  return (aire * 0.85 + turbina) * campana;
}

// Impacto holográfico: sub-golpe profundo + destello cristalino de materialización.
function sintetizarHologramaImpacto(t, duracion, estado) {
  const fSub = 48 + 135 * Math.exp(-t / 0.036);
  estado.fase += (DOS_PI * fSub) / FRECUENCIA_MUESTREO;
  const sub = Math.sin(estado.fase) * ataque(t, 0.0012) * Math.exp(-t / 0.14) * 0.9;
  const parciales = [
    { frecuencia: 1318.5, amplitud: 0.34, decaimiento: 0.18 },
    { frecuencia: 1975.5, amplitud: 0.24, decaimiento: 0.13, desfase: 0.8 },
    { frecuencia: 2637.0, amplitud: 0.18, decaimiento: 0.09, desfase: 1.4 },
    { frecuencia: 3951.1, amplitud: 0.1, decaimiento: 0.055, desfase: 2.1 },
  ];
  const destello = sumarParciales(parciales, t) * ataque(t, 0.004);
  const trans = estado.ruido() * 0.14 * Math.exp(-t / 0.006);
  return sub + destello + trans;
}

// Definición de efectos base + pack fintech: nombre, duración y sintetizador.
const EFECTOS = [
  { nombre: 'pop_titulo.wav', duracion: 0.16, sintetizar: sintetizarPop },
  { nombre: 'whoosh_entrada.wav', duracion: 0.28, sintetizar: sintetizarWhoosh },
  { nombre: 'clank_metal.wav', duracion: 0.24, sintetizar: sintetizarClank },
  { nombre: 'apriete_tuerca.wav', duracion: 0.3, sintetizar: sintetizarApriete },
  { nombre: 'impacto_suave.wav', duracion: 0.22, sintetizar: sintetizarImpacto },
  { nombre: 'alerta_ping.wav', duracion: 0.35, sintetizar: sintetizarPing },
  { nombre: 'disco_drop.wav', duracion: 0.65, sintetizar: sintetizarDiscoDrop },
  { nombre: 'click_ui.wav', duracion: 0.06, sintetizar: sintetizarClick },
  { nombre: 'vidrio_toque.wav', duracion: 0.14, sintetizar: sintetizarVidrioToque },
  { nombre: 'vidrio_notificacion.wav', duracion: 0.52, sintetizar: sintetizarVidrioNotificacion },
  { nombre: 'metal_abanico.wav', duracion: 0.32, sintetizar: sintetizarMetalAbanico },
  { nombre: 'vuelo_whoosh_fintech.wav', duracion: 0.42, sintetizar: sintetizarVueloWhooshFintech },
  { nombre: 'holograma_impacto.wav', duracion: 0.48, sintetizar: sintetizarHologramaImpacto },
];

// Normaliza a PICO_OBJETIVO y aplica fundidos suaves para evitar clics y saturación.
function prepararMuestras(muestras, duracion) {
  const total = muestras.length;
  let pico = 0;
  for (let i = 0; i < total; i++) pico = Math.max(pico, Math.abs(muestras[i]));
  const escala = pico > 0 ? PICO_OBJETIVO / pico : 1;

  const resultado = new Float64Array(total);
  for (let i = 0; i < total; i++) {
    const t = i / FRECUENCIA_MUESTREO;
    const entrada = Math.min(1, t / 0.0015);
    const salida = Math.min(1, (duracion - t) / 0.009);
    resultado[i] = Math.max(-1, Math.min(1, muestras[i] * escala * entrada * salida));
  }
  return resultado;
}

// Escribe un WAV PCM de 16-bit estéreo (el mono sintetizado se duplica en ambos canales).
function escribirWav(ruta, muestras) {
  const bytesDatos = muestras.length * CANALES * (BITS / 8);
  const archivo = Buffer.alloc(44 + bytesDatos);

  archivo.write('RIFF', 0, 'ascii');
  archivo.writeUInt32LE(36 + bytesDatos, 4);
  archivo.write('WAVE', 8, 'ascii');
  archivo.write('fmt ', 12, 'ascii');
  archivo.writeUInt32LE(16, 16);
  archivo.writeUInt16LE(1, 20); // PCM
  archivo.writeUInt16LE(CANALES, 22);
  archivo.writeUInt32LE(FRECUENCIA_MUESTREO, 24);
  archivo.writeUInt32LE(FRECUENCIA_MUESTREO * CANALES * (BITS / 8), 28);
  archivo.writeUInt16LE(CANALES * (BITS / 8), 32);
  archivo.writeUInt16LE(BITS, 34);
  archivo.write('data', 36, 'ascii');
  archivo.writeUInt32LE(bytesDatos, 40);

  let desplazamiento = 44;
  for (let i = 0; i < muestras.length; i++) {
    const valor = Math.round(muestras[i] * 32767);
    archivo.writeInt16LE(valor, desplazamiento);
    archivo.writeInt16LE(valor, desplazamiento + 2);
    desplazamiento += 4;
  }
  fs.writeFileSync(ruta, archivo);
}

function sintetizarEfecto(efecto, semilla) {
  const total = Math.round(efecto.duracion * FRECUENCIA_MUESTREO);
  const estado = {
    ruido: crearRuido(semilla),
    filtro: crearFiltroBanda(),
    fase: 0,
    faseGolpe: 0,
  };
  const crudo = new Float64Array(total);
  for (let i = 0; i < total; i++) {
    crudo[i] = efecto.sintetizar(i / FRECUENCIA_MUESTREO, efecto.duracion, estado);
  }
  return prepararMuestras(crudo, efecto.duracion);
}

/**
 * Genera los 8 efectos base en libreria/audio/sfx/.
 * @param {{ forzar?: boolean }} opciones Pasa forzar: true para sobrescribir archivos existentes.
 * @returns {{ directorio: string, generados: Array, omitidos: Array }}
 */
export function generarSfxBase({ forzar = false } = {}) {
  fs.mkdirSync(DIRECTORIO_SFX, { recursive: true });

  const generados = [];
  const omitidos = [];

  EFECTOS.forEach((efecto, indice) => {
    const ruta = path.join(DIRECTORIO_SFX, efecto.nombre);
    if (fs.existsSync(ruta) && !forzar) {
      omitidos.push({ nombre: efecto.nombre, ruta });
      console.log(`  OMITIDO  ${efecto.nombre} (ya existe; usa --forzar para reemplazarlo)`);
      return;
    }

    const muestras = sintetizarEfecto(efecto, 0x5eed1000 + indice * 7919);
    escribirWav(ruta, muestras);
    const duracion = muestras.length / FRECUENCIA_MUESTREO;
    generados.push({ nombre: efecto.nombre, ruta, duracion });
    console.log(
      `  GENERADO ${efecto.nombre.padEnd(22)} ${duracion.toFixed(3)} s | 48000 Hz | 16-bit | estéreo`
    );
  });

  console.log(
    `\nListo: ${generados.length} generados, ${omitidos.length} omitidos en ${DIRECTORIO_SFX}`
  );
  return { directorio: DIRECTORIO_SFX, generados, omitidos };
}

// Solo se ejecuta automáticamente cuando se invoca directamente como script.
const rutaInvocada = path.resolve(process.argv[1] ?? '');
if (rutaInvocada.toLowerCase() === fileURLToPath(import.meta.url).toLowerCase()) {
  generarSfxBase({ forzar: process.argv.includes('--forzar') });
}
