// Comparación de dos fotos del mismo fotograma para la captura segura de render_video.mjs.
import { spawn } from 'node:child_process';

/** La GPU redondea distinto al repintar (medido: hasta 5 niveles de 255 en unos pocos píxeles). Más que esto es un cambio real. */
export const TOLERANCIA_NIVELES = 8;

/** Ancho×alto de un JPEG o PNG leído de su cabecera. */
export function medidaFoto(b) {
  if (b[0] === 0x89) return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`;
  for (let p = 2; p + 9 < b.length; p += 2 + b.readUInt16BE(p + 2)) {
    if (b[p + 1] >= 0xc0 && b[p + 1] <= 0xc2) return `${b.readUInt16BE(p + 7)}x${b.readUInt16BE(p + 5)}`;
  }
  return 'desconocida';
}

function decodificarPar(a, b, formato) {
  return new Promise((resolver, rechazar) => {
    const ffmpeg = spawn('ffmpeg', ['-v', 'error', '-f', 'image2pipe', '-c:v', formato === 'png' ? 'png' : 'mjpeg', '-i', '-', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { stdio: ['pipe', 'pipe', 'pipe'] });
    const trozos = [];
    let errores = '';
    ffmpeg.stdout.on('data', (d) => trozos.push(d));
    ffmpeg.stderr.on('data', (d) => { errores += d; });
    ffmpeg.stdin.on('error', () => {});
    ffmpeg.on('error', rechazar);
    ffmpeg.on('close', (codigo) => (codigo === 0 ? resolver(Buffer.concat(trozos)) : rechazar(new Error(`No se pudieron comparar dos fotos: ${errores.trim()}`))));
    ffmpeg.stdin.end(Buffer.concat([a, b]));
  });
}

/** Mismo contenido salvo redondeo. Si los bytes coinciden no decodifica nada. */
export async function fotosIguales(a, b, formato = 'jpeg') {
  if (a.equals(b)) return true;
  const medida = medidaFoto(a);
  if (medida !== medidaFoto(b)) return false;
  const [ancho, alto] = medida.split('x').map(Number);
  const tam = ancho * alto * 3;
  const par = await decodificarPar(a, b, formato);
  if (par.length !== tam * 2) throw new Error(`No se pudieron comparar dos fotos de ${medida}.`);
  for (let i = 0; i < tam; i += 1) if (Math.abs(par[i] - par[i + tam]) > TOLERANCIA_NIVELES) return false;
  return true;
}
