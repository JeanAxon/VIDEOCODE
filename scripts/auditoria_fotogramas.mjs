#!/usr/bin/env node
// Detector de fotogramas dañados en el MP4: Chrome a veces entrega la foto a medio pintar y quedan bloques
// negros puros o zonas descolocadas que duran de uno a tres fotogramas y luego desaparecen.
// Decodifica a 270×480 y compara cada tramo corto con el fotograma de antes y el de después.
//   - bloque negro: aparecen ventanas negras puras que no estaban ni antes ni después.
//   - salto aislado: una zona entera difiere de ambos vecinos mientras los vecinos se parecen entre sí.
//
// Uso:
//   node scripts/auditoria_fotogramas.mjs --proyecto=<id> [--movimiento-reducido]
//   node scripts/auditoria_fotogramas.mjs --video=<ruta.mp4>
//   Flags: [--json] [--sin-guardar] [--detalle] (mide todos los fotogramas, para calibrar)
//
// Límites en reglas/limites_duros.json (fotogramasDanados). Guarda salida/<id>/auditoria_fotogramas.json
// y sale con código 1 si hay fotogramas dañados.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolverRutasProyecto, rutaRelativaRepo as rutaRelativa } from './nucleo_proyectos.mjs';
import { cargarLimitesDuros } from './limites_duros.mjs';

/** Posiciones donde cabe una ventana lado×lado con todos los canales <= canalMax. */
export function contarVentanasNegras(rgb, ancho, alto, lado, canalMax) {
  const fila = new Uint16Array(ancho + 1);
  let total = 0;
  for (let y = 0, p = 0; y < alto; y += 1) {
    let diagonal = 0;
    for (let x = 1; x <= ancho; x += 1, p += 3) {
      const arriba = fila[x];
      if (rgb[p] <= canalMax && rgb[p + 1] <= canalMax && rgb[p + 2] <= canalMax) {
        const cuadro = 1 + Math.min(arriba, fila[x - 1], diagonal);
        fila[x] = cuadro;
        if (cuadro >= lado) total += 1;
      } else fila[x] = 0;
      diagonal = arriba;
    }
  }
  return total;
}

/**
 * Mayor fracción cambiada dentro de una ventana lado×lado. Un píxel cambia si difiere de ambos vecinos donde los
 * vecinos se parecen. Medir por ventana y no en todo el cuadro distingue una baldosa mal puesta (llena su zona)
 * de una sacudida de cámara o un aro rápido (solo mueven bordes finos).
 */
export function medirSalto(antes, actual, despues, { ancho, alto, difSaltoMin, difVecinosMax, ladoVentanaSalto: lado }) {
  const paso = ancho + 1;
  const suma = new Int32Array(paso * (alto + 1)); // imagen integral de píxeles cambiados
  let cambiados = 0;
  let aclarados = 0;
  for (let y = 0, p = 0; y < alto; y += 1) {
    let fila = 0;
    for (let x = 0; x < ancho; x += 1, p += 3) {
      let vecinos = 0;
      let conAntes = 0;
      let conDespues = 0;
      let signo = 0;
      for (let c = p; c < p + 3; c += 1) {
        const a = antes[c];
        const b = actual[c];
        const d = despues[c];
        vecinos = Math.max(vecinos, Math.abs(a - d));
        conAntes = Math.max(conAntes, Math.abs(b - a));
        conDespues = Math.max(conDespues, Math.abs(b - d));
        signo += b - a;
      }
      if (vecinos < difVecinosMax && conAntes > difSaltoMin && conDespues > difSaltoMin) {
        fila += 1;
        cambiados += 1;
        if (signo > 0) aclarados += 1;
      }
      suma[(y + 1) * paso + x + 1] = suma[y * paso + x + 1] + fila;
    }
  }
  let mayor = 0;
  for (let y = lado; y <= alto; y += 2) {
    for (let x = lado; x <= ancho; x += 2) {
      const i = y * paso + x;
      mayor = Math.max(mayor, suma[i] - suma[i - lado] - suma[i - lado * paso] + suma[i - lado * paso - lado]);
    }
  }
  return { fraccion: mayor / (lado * lado), aclarados: cambiados ? aclarados / cambiados : 0 };
}

function decodificar(rutaVideo, ancho, alto, alRecibir) {
  return new Promise((resolver, rechazar) => {
    const ffmpeg = spawn('ffmpeg', ['-v', 'error', '-i', rutaVideo, '-an', '-fps_mode', 'passthrough', '-vf', `scale=${ancho}:${alto}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'], { stdio: ['ignore', 'pipe', 'pipe'] });
    const tam = ancho * alto * 3;
    let cuadro = Buffer.allocUnsafe(tam);
    let lleno = 0;
    let errores = '';
    ffmpeg.stderr.on('data', (d) => { errores = (errores + d).slice(-2000); });
    ffmpeg.stdout.on('data', (trozo) => {
      for (let i = 0; i < trozo.length;) {
        const n = Math.min(tam - lleno, trozo.length - i);
        trozo.copy(cuadro, lleno, i, i + n);
        lleno += n;
        i += n;
        if (lleno === tam) {
          alRecibir(cuadro);
          cuadro = Buffer.allocUnsafe(tam);
          lleno = 0;
        }
      }
    });
    ffmpeg.on('error', (e) => rechazar(new Error(`No se pudo ejecutar ffmpeg: ${e.message}`)));
    ffmpeg.on('close', (codigo) => (codigo === 0 ? resolver() : rechazar(new Error(`ffmpeg falló (${codigo}): ${errores.trim()}`))));
  });
}

/** Analiza el MP4 completo. `limites` es el bloque fotogramasDanados de limites_duros.json. */
export async function analizarFotogramas(rutaVideo, limites, { detalle = false } = {}) {
  const { ancho, alto, ladoBloqueNegro, canalNegroMax, ventanasNegrasMin, fraccionVentanaMax, fraccionVentanaTramoMax, tramoMaxFotogramas, destelloAclaradosMin } = limites;
  const ventana = []; // últimos tramoMax + 2 fotogramas: { n, rgb, negras }
  const candidatos = [];
  const medidas = [];
  let total = 0;

  const revisar = (largo) => {
    // El tramo termina justo antes del último fotograma recibido.
    const fin = ventana.length - 1;
    const ini = fin - largo;
    if (ini < 1) return;
    const antes = ventana[ini - 1];
    const despues = ventana[fin];
    const tramo = ventana.slice(ini, fin);
    const negras = Math.min(...tramo.map((v) => v.negras)) - Math.max(antes.negras, despues.negras);
    const saltos = tramo.map((v) => medirSalto(antes.rgb, v.rgb, despues.rgb, limites));
    const salto = saltos.reduce((a, b) => (b.fraccion < a.fraccion ? b : a));
    const medida = { n: tramo[0].n, largo, negras: Math.max(0, negras), fraccion: +salto.fraccion.toFixed(3), aclarados: +salto.aclarados.toFixed(2) };
    if (detalle) medidas.push(medida);
    const destello = salto.aclarados >= destelloAclaradosMin;
    // Ir y volver en 2 o 3 fotogramas es un gesto normal: a esos tramos se les pide que la zona cambie casi entera.
    const tope = largo === 1 ? fraccionVentanaMax : fraccionVentanaTramoMax;
    if (negras >= ventanasNegrasMin) candidatos.push({ ...medida, tipo: 'bloque_negro' });
    else if (salto.fraccion > tope && !destello) candidatos.push({ ...medida, tipo: 'salto_aislado' });
  };

  await decodificar(rutaVideo, ancho, alto, (rgb) => {
    ventana.push({ n: total, rgb, negras: contarVentanasNegras(rgb, ancho, alto, ladoBloqueNegro, canalNegroMax) });
    total += 1;
    if (ventana.length > tramoMaxFotogramas + 2) ventana.shift();
    for (let largo = 1; largo <= tramoMaxFotogramas; largo += 1) revisar(largo);
  });
  if (total < 3) throw new Error('El video no produjo fotogramas suficientes para analizar.');

  // Primero los de un solo fotograma: un tramo bueno entre dos fotogramas dañados también "salta" y no debe contarse.
  const hallazgos = new Map();
  for (const c of candidatos.sort((a, b) => a.largo - b.largo || a.n - b.n)) {
    const numeros = Array.from({ length: c.largo }, (_, i) => c.n + i);
    if (c.largo > 1 && [c.n - 1, ...numeros, c.n + c.largo].some((n) => hallazgos.has(n))) continue;
    for (const n of numeros) hallazgos.set(n, { fotograma: n, tipo: c.tipo, fraccion: c.fraccion, ventanasNegras: c.negras });
  }
  const danados = [...hallazgos.values()].sort((a, b) => a.fotograma - b.fotograma);
  const aprobado = danados.length <= limites.maxFotogramasDanados;
  const lista = danados.slice(0, 20).map((d) => d.fotograma).join(', ');
  return {
    version: 'auditoria_fotogramas/1',
    limites,
    resumen: {
      aprobado,
      fotogramas: total,
      danados: danados.length,
      bloquesNegros: danados.filter((d) => d.tipo === 'bloque_negro').length,
      saltosAislados: danados.filter((d) => d.tipo === 'salto_aislado').length,
    },
    motivos: aprobado ? [] : [`${danados.length} fotograma(s) dañados (bloques negros o zonas descolocadas): ${lista}${danados.length > 20 ? '…' : ''}. Vuelve a renderizar con "capturaSegura": true en proyecto.json.`],
    danados,
    ...(detalle ? { medidas } : {}),
  };
}

async function main() {
  const valor = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3).trim() || null;
  const tiene = (n) => process.argv.includes(`--${n}`);
  const proyecto = valor('proyecto');
  const rutas = proyecto ? resolverRutasProyecto(proyecto) : null;
  const sufijo = tiene('movimiento-reducido') ? '_movimiento_reducido' : '';
  const rutaVideo = valor('video') || (rutas && (sufijo ? path.join(rutas.carpetaSalida, `${rutas.nombreBase}${sufijo}.mp4`) : rutas.archivoVideo));
  if (!rutaVideo) throw new Error('Indica --proyecto=<id> o --video=<ruta.mp4>.');
  if (!fs.existsSync(rutaVideo)) throw new Error(`No existe ${rutaRelativa(path.resolve(rutaVideo))}.`);

  const informe = {
    ...(await analizarFotogramas(rutaVideo, cargarLimitesDuros().fotogramasDanados, { detalle: tiene('detalle') })),
    proyecto,
    video: rutaRelativa(path.resolve(rutaVideo)),
    generadoEn: new Date().toISOString(),
  };
  if (rutas && !tiene('sin-guardar')) {
    fs.writeFileSync(path.join(rutas.carpetaSalida, `auditoria_fotogramas${sufijo}.json`), `${JSON.stringify(informe, null, 2)}\n`, 'utf8');
  }
  if (tiene('json')) console.log(JSON.stringify(informe));
  else {
    const r = informe.resumen;
    console.log(`[auditoria_fotogramas] ${r.aprobado ? 'OK' : 'FALLO'}: ${r.danados} dañado(s) de ${r.fotogramas} (${r.bloquesNegros} con bloques negros, ${r.saltosAislados} con zonas descolocadas)`);
    for (const m of informe.motivos) console.log(`- ${m}`);
  }
  if (!informe.resumen.aprobado) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(`[auditoria_fotogramas] Error: ${e.message}`);
    process.exit(1);
  });
}
