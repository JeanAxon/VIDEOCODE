// Telemetría compartida por los scripts de render de VIDEOCODE.
// Muestrea CPU/RAM del proceso y del sistema cada 1 s, consulta nvidia-smi
// cuando está disponible y escribe métricas explícitas sin sobrescritura:
//   - Completo: salida/<proyecto>/metricas_<tipo>.json
//   - Por beat: salida/<proyecto>/beats/<beat>_metricas_<tipo>.json

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { resolverRutasProyecto, rutaRelativaRepo } from './nucleo_proyectos.mjs';

const UNIDAD_MB = 1024 * 1024;
const ANCHO_VALOR_TABLA = 68;
const ANCHO_POR_DEFECTO = 720;
const ALTO_POR_DEFECTO = 1280;

function redondear(valor, decimales = 2) {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) return null;
  const factor = 10 ** decimales;
  return Math.round(valor * factor) / factor;
}

function acortar(texto, limite) {
  const limpio = String(texto ?? '—').replace(/\s+/g, ' ').trim();
  return limpio.length > limite ? `${limpio.slice(0, limite - 3)}...` : limpio;
}

/** Imprime una tabla ASCII limpia con dos columnas: métrica y valor. */
export function imprimirTabla(titulo, filas, escribir = console.log) {
  const etiquetas = filas.map(([etiqueta]) => acortar(etiqueta, 40));
  const valores = filas.map(([, valor]) => acortar(valor, ANCHO_VALOR_TABLA));
  const anchoEtiqueta = Math.max('Métrica'.length, ...etiquetas.map((e) => e.length));
  const anchoValor = Math.min(
    ANCHO_VALOR_TABLA,
    Math.max('Valor'.length, ...valores.map((v) => v.length))
  );
  const separador = `+${'-'.repeat(anchoEtiqueta + 2)}+${'-'.repeat(anchoValor + 2)}+`;

  escribir(`\n${titulo}`);
  escribir(separador);
  escribir(
    `| ${'Métrica'.padEnd(anchoEtiqueta)} | ${'Valor'.padEnd(anchoValor)} |`
  );
  escribir(separador);
  for (let i = 0; i < filas.length; i++) {
    escribir(`| ${etiquetas[i].padEnd(anchoEtiqueta)} | ${valores[i].padEnd(anchoValor)} |`);
  }
  escribir(separador);
}

function porcento(valor) {
  return valor === null ? '—' : `${valor.toFixed(1)}%`;
}

export function formatearMB(valor) {
  return valor === null ? '—' : `${valor.toFixed(2)} MB`;
}

/** Consulta el renderer WebGL real que está usando Chromium. */
export async function detectarWebGL(pagina) {
  try {
    return await pagina.evaluate(() => {
      try {
        const lienzo = document.createElement('canvas');
        const gl =
          lienzo.getContext('webgl2') ||
          lienzo.getContext('webgl') ||
          lienzo.getContext('experimental-webgl');
        if (!gl) {
          return {
            disponible: false,
            renderer: 'WebGL no disponible en Chromium',
            vendor: '',
            version: '',
            debugInfo: false,
          };
        }
        let renderer = String(gl.getParameter(gl.RENDERER) || '');
        let vendor = String(gl.getParameter(gl.VENDOR) || '');
        const extension = gl.getExtension('WEBGL_debug_renderer_info');
        if (extension) {
          renderer =
            String(gl.getParameter(extension.UNMASKED_RENDERER_WEBGL) || '') || renderer;
          vendor =
            String(gl.getParameter(extension.UNMASKED_VENDOR_WEBGL) || '') || vendor;
        }
        return {
          disponible: true,
          renderer,
          vendor,
          version: String(gl.getParameter(gl.VERSION) || ''),
          debugInfo: Boolean(extension),
        };
      } catch (error) {
        return {
          disponible: false,
          renderer: `Error al consultar WebGL: ${error.message}`,
          vendor: '',
          version: '',
          debugInfo: false,
        };
      }
    });
  } catch (error) {
    return {
      disponible: false,
      renderer: `Error al consultar WebGL: ${error.message}`,
      vendor: '',
      version: '',
      debugInfo: false,
    };
  }
}

export class MonitorTelemetria {
  constructor({ raiz, proyecto, tipo, beat = null, alcance = null, archivo, fpsObjetivo, video = {}, workers = null, formatoCaptura = null, camposExtra = {}, modoJson = false }) {
    this.raiz = raiz;
    this.proyecto = proyecto;
    this.tipo = tipo;
    this.beat = beat ? String(beat) : null;
    this.alcance = alcance || (this.beat ? 'beat' : 'completo');
    this.archivo = archivo;
    this.modoJson = modoJson;
    this.fpsObjetivo = fpsObjetivo;
    this.videoInfo = { ...video };
    this.workers = workers;
    this.formatoCaptura = formatoCaptura;
    this.camposExtra = { ...camposExtra };

    this.inicio = performance.now();
    this.inicioCaptura = null;
    this.finCaptura = null;
    this.frames = 0;
    this.muestras = [];
    this.webgl = {
      disponible: false,
      renderer: 'No consultado',
      vendor: '',
      version: '',
      debugInfo: false,
    };
    this.nvidia = { activo: true, comando: null };

    this.cpuAnterior = null;
    this.procesoAnterior = null;
    this.instanteAnterior = this.inicio;

    // Muestra inicial (sin deltas de CPU) y muestreo cada 1 segundo.
    this._tomarMuestra();
    this.intervalo = setInterval(() => this._tomarMuestra(), 1000);
    if (typeof this.intervalo.unref === 'function') this.intervalo.unref();
  }

  registrarVideo(info) {
    this.videoInfo = { ...this.videoInfo, ...info };
  }

  registrarRender({ workers, formatoCaptura, ...extra } = {}) {
    if (workers !== undefined) this.workers = workers;
    if (formatoCaptura !== undefined) this.formatoCaptura = formatoCaptura;
    this.camposExtra = { ...this.camposExtra, ...extra };
  }

  registrarWebGL(info) {
    this.webgl = { ...this.webgl, ...(info || {}) };
  }

  marcarInicioCaptura() {
    this.inicioCaptura = performance.now();
  }

  marcarFinCaptura() {
    this.finCaptura = performance.now();
  }

  registrarFrames(cantidad) {
    this.frames += cantidad;
  }

  _numero(texto) {
    const valor = Number.parseFloat(String(texto ?? '').replace(/[^\d.\-]/g, ''));
    return Number.isFinite(valor) ? valor : null;
  }

  _consultarNvidia() {
    if (!this.nvidia.activo) return null;

    const argumentos = [
      '--query-gpu=index,name,utilization.gpu,memory.used,temperature.gpu',
      '--format=csv,noheader,nounits',
    ];
    const raizSistema = process.env.SystemRoot || 'C:\\Windows';
    const comandos = this.nvidia.comando
      ? [this.nvidia.comando]
      : [
          'nvidia-smi',
          'nvidia-smi.exe',
          path.join(raizSistema, 'System32', 'nvidia-smi.exe'),
        ];

    for (const comando of comandos) {
      let respuesta;
      try {
        respuesta = spawnSync(comando, argumentos, {
          encoding: 'utf8',
          timeout: 2500,
          windowsHide: true,
        });
      } catch {
        continue;
      }
      if (respuesta.error || respuesta.status !== 0) continue;

      const datos = this._parsearNvidia(respuesta.stdout || '');
      if (datos) {
        this.nvidia.comando = comando;
        return datos;
      }
    }

    // nvidia-smi no disponible: dejar de intentarlo para no penalizar el render.
    this.nvidia.activo = false;
    return null;
  }

  _parsearNvidia(texto) {
    const lineas = texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let nombre = null;
    let usoPico = null;
    let vramPico = null;
    let temperaturaPico = null;

    for (const linea of lineas) {
      const partes = linea.split(',').map((p) => p.trim());
      if (partes.length < 5) continue;
      const uso = this._numero(partes[2]);
      const vram = this._numero(partes[3]);
      const temperatura = this._numero(partes[4]);
      if (nombre === null) nombre = partes[1] || 'GPU NVIDIA';
      if (uso !== null && (usoPico === null || uso > usoPico)) usoPico = uso;
      if (vram !== null && (vramPico === null || vram > vramPico)) vramPico = vram;
      if (
        temperatura !== null &&
        (temperaturaPico === null || temperatura > temperaturaPico)
      ) {
        temperaturaPico = temperatura;
      }
    }

    if (nombre === null && usoPico === null && vramPico === null) return null;
    return { nombre, usoPct: usoPico, vramMB: vramPico, tempC: temperaturaPico };
  }

  _tomarMuestra() {
    const ahora = performance.now();
    const cpus = os.cpus();
    const cpuProceso = process.cpuUsage();

    let cpuSistemaPct = null;
    let cpuProcesoPct = null;

    if (this.cpuAnterior) {
      let total = 0;
      let ocupado = 0;
      for (let i = 0; i < cpus.length; i++) {
        const anterior = this.cpuAnterior[i]?.times;
        const actual = cpus[i]?.times;
        if (!anterior || !actual) continue;
        const deltaTotal =
          actual.user - anterior.user +
          actual.nice - anterior.nice +
          actual.sys - anterior.sys +
          actual.idle - anterior.idle +
          actual.irq - anterior.irq;
        const deltaOcupado = deltaTotal - (actual.idle - anterior.idle);
        total += deltaTotal;
        ocupado += deltaOcupado;
      }
      if (total > 0) cpuSistemaPct = (ocupado / total) * 100;

      const deltaMicrosegundos =
        cpuProceso.user - this.procesoAnterior.user +
        cpuProceso.system - this.procesoAnterior.system;
      const intervaloMicrosegundos = (ahora - this.instanteAnterior) * 1000;
      if (intervaloMicrosegundos > 0) {
        cpuProcesoPct = (deltaMicrosegundos / intervaloMicrosegundos) * 100;
      }
    }

    this.cpuAnterior = cpus;
    this.procesoAnterior = cpuProceso;
    this.instanteAnterior = ahora;

    const memoriaProceso = process.memoryUsage();
    const memoriaSistemaTotal = os.totalmem();
    const memoriaSistemaLibre = os.freemem();

    this.muestras.push({
      instante: Date.now(),
      cpuSistemaPct,
      cpuProcesoPct,
      ramProcesoMB: memoriaProceso.rss / UNIDAD_MB,
      ramHeapMB: memoriaProceso.heapUsed / UNIDAD_MB,
      ramSistemaUsadaMB: (memoriaSistemaTotal - memoriaSistemaLibre) / UNIDAD_MB,
      ramSistemaTotalMB: memoriaSistemaTotal / UNIDAD_MB,
      gpu: this._consultarNvidia(),
    });
  }

  finalizar() {
    clearInterval(this.intervalo);
    this._tomarMuestra(); // muestra final, después de cerrar Chromium/Vite

    const fin = performance.now();
    const tiempoTotalSeg = (fin - this.inicio) / 1000;
    const tiempoCapturaSeg =
      this.inicioCaptura !== null && this.finCaptura !== null
        ? (this.finCaptura - this.inicioCaptura) / 1000
        : tiempoTotalSeg;
    const framesTotales = this.frames;
    const fpsRender = tiempoTotalSeg > 0 ? framesTotales / tiempoTotalSeg : 0;
    const fpsCaptura = tiempoCapturaSeg > 0 ? framesTotales / tiempoCapturaSeg : 0;
    const msPromedioPorFrame =
      framesTotales > 0 ? (tiempoCapturaSeg * 1000) / framesTotales : 0;

    const valores = (clave) =>
      this.muestras
        .map((muestra) => muestra[clave])
        .filter((valor) => typeof valor === 'number' && Number.isFinite(valor));
    const promedio = (lista) =>
      lista.length ? lista.reduce((suma, valor) => suma + valor, 0) / lista.length : null;
    const maximo = (lista) => (lista.length ? Math.max(...lista) : null);

    const cpuSistema = valores('cpuSistemaPct');
    const cpuProceso = valores('cpuProcesoPct');
    const ramProceso = valores('ramProcesoMB');
    const ramSistema = valores('ramSistemaUsadaMB');
    const ramSistemaTotal = valores('ramSistemaTotalMB');
    const muestrasGpu = this.muestras.map((m) => m.gpu).filter(Boolean);
    const gpuPico = (clave) =>
      maximo(
        muestrasGpu
          .map((gpu) => gpu[clave])
          .filter((valor) => typeof valor === 'number' && Number.isFinite(valor))
      );

    const rutaArchivo = fs.existsSync(this.archivo) ? this.archivo : null;
    const tamanoArchivoMB = rutaArchivo
      ? fs.statSync(rutaArchivo).size / UNIDAD_MB
      : null;

    const metricas = {
      proyecto: this.proyecto,
      tipo: this.tipo,
      alcance: this.alcance,
      beat: this.beat,
      generadoEn: new Date().toISOString(),
      archivo: rutaArchivo
        ? path.relative(this.raiz, rutaArchivo).split(path.sep).join('/')
        : null,
      archivoTamanoMB: redondear(tamanoArchivoMB),
      framesTotales,
      fpsObjetivo: this.fpsObjetivo,
      ...(this.workers !== null ? { workers: this.workers } : {}),
      ...(this.formatoCaptura !== null ? { formatoCaptura: this.formatoCaptura } : {}),
      ...this.camposExtra,
      tiempoTotalSeg: redondear(tiempoTotalSeg, 3),
      tiempoCapturaSeg: redondear(tiempoCapturaSeg, 3),
      fpsRender: redondear(fpsRender, 3),
      fpsCaptura: redondear(fpsCaptura, 3),
      msPromedioPorFrame: redondear(msPromedioPorFrame, 2),
      cpu: {
        sistemaPromedioPct: redondear(promedio(cpuSistema), 1),
        sistemaPicoPct: redondear(maximo(cpuSistema), 1),
        procesoPromedioPct: redondear(promedio(cpuProceso), 1),
        procesoPicoPct: redondear(maximo(cpuProceso), 1),
        muestras: cpuSistema.length,
      },
      ram: {
        procesoUsadaMB: redondear(ramProceso.at(-1) ?? null),
        procesoPicoMB: redondear(maximo(ramProceso)),
        sistemaUsadaMB: redondear(ramSistema.at(-1) ?? null),
        sistemaPicoMB: redondear(maximo(ramSistema)),
        sistemaTotalMB: redondear(ramSistemaTotal.at(-1) ?? null),
        sistemaPicoPct: redondear(
          maximo(ramSistema) && maximo(ramSistemaTotal)
            ? (maximo(ramSistema) / maximo(ramSistemaTotal)) * 100
            : null,
          1
        ),
        muestras: ramProceso.length,
      },
      gpu: {
        webglRenderer: this.webgl.renderer,
        webglVendor: this.webgl.vendor,
        webglVersion: this.webgl.version,
        webglDebugInfo: this.webgl.debugInfo,
        esNvidia: /nvidia|geforce|rtx|quadro/i.test(this.webgl.renderer || ''),
        nvidiaSmiDisponible: muestrasGpu.length > 0,
        nombre: muestrasGpu.at(-1)?.nombre || null,
        usoPicoPct: redondear(gpuPico('usoPct'), 1),
        vramPicoMB: redondear(gpuPico('vramMB')),
        temperaturaPicoC: redondear(gpuPico('tempC'), 1),
        muestras: muestrasGpu.length,
      },
      video: {
        resolucion: this.videoInfo.resolucion || `${ANCHO_POR_DEFECTO}x${ALTO_POR_DEFECTO}`,
        duracionSeg: redondear(this.videoInfo.duracionSeg ?? null, 3),
        beats: this.videoInfo.beats ?? null,
        beatIds: this.videoInfo.beatIds || [],
        fps: this.videoInfo.fps ?? this.fpsObjetivo,
      },
    };

    const rutas = resolverRutasProyecto(this.proyecto, this.raiz);
    const rutaJson = rutas.rutaMetricasRender(this.tipo, this.beat);
    const nombreRelativo = rutaRelativaRepo(rutaJson, this.raiz);
    fs.mkdirSync(path.dirname(rutaJson), { recursive: true });
    fs.writeFileSync(rutaJson, `${JSON.stringify(metricas, null, 2)}\n`, 'utf8');

    const gpuTexto = metricas.gpu.nvidiaSmiDisponible
      ? `${metricas.gpu.nombre || 'NVIDIA'} | uso pico ${porcento(metricas.gpu.usoPicoPct)} | VRAM pico ${formatearMB(metricas.gpu.vramPicoMB)} | ${metricas.gpu.temperaturaPicoC ?? '—'} °C`
      : 'nvidia-smi no disponible';

    const escribir = this.modoJson ? console.error : console.log;
    imprimirTabla(`[métricas] Resumen de render — ${this.proyecto} (${this.tipo})`, [
      ['Tiempo total de render', `${tiempoTotalSeg.toFixed(2)} s`],
      ['Frames renderizados', String(framesTotales)],
      ...(this.workers !== null ? [['Workers paralelos', String(this.workers)]] : []),
      ...(this.formatoCaptura !== null ? [['Formato de captura', String(this.formatoCaptura)]] : []),
      ...Object.entries(this.camposExtra).map(([clave, valor]) => [
        clave,
        Array.isArray(valor) ? valor.join(', ') : String(valor ?? '—'),
      ]),
      ['Velocidad real (fps)', `${fpsRender.toFixed(2)} fps`],
      ['Velocidad de captura', `${fpsCaptura.toFixed(2)} fps`],
      ['Ms promedio por frame', `${msPromedioPorFrame.toFixed(1)} ms`],
      ['Tamaño del archivo final', formatearMB(tamanoArchivoMB)],
      [
        'CPU sistema prom / pico',
        `${porcento(metricas.cpu.sistemaPromedioPct)} / ${porcento(metricas.cpu.sistemaPicoPct)}`,
      ],
      [
        'CPU proceso prom / pico',
        `${porcento(metricas.cpu.procesoPromedioPct)} / ${porcento(metricas.cpu.procesoPicoPct)}`,
      ],
      ['RAM proceso pico', formatearMB(metricas.ram.procesoPicoMB)],
      [
        'RAM sistema pico',
        `${formatearMB(metricas.ram.sistemaPicoMB)} de ${formatearMB(metricas.ram.sistemaTotalMB)} (${porcento(metricas.ram.sistemaPicoPct)})`,
      ],
      ['Renderer WebGL (real)', metricas.gpu.webglRenderer],
      ['NVIDIA (nvidia-smi)', gpuTexto],
      ['Muestras tomadas', `${metricas.cpu.muestras} CPU/RAM · ${metricas.gpu.muestras} GPU`],
      ['JSON guardado', nombreRelativo],
    ], escribir);

    escribir(`[métricas] Archivo escrito: ${nombreRelativo}`);
    return metricas;
  }
}
