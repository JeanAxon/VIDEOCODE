// Muestra «Cómic 2D»: la ruptura contada como discusión de pareja, viñeta a viñeta.
import { crear, cuerpo, movil, calleNoche, brillo, actor, sv, mz, golpe, parpadea, temblor, borroso } from '@libreria/personajes2d/index.js';
import { planeta, espacio, globo, maleta } from './planeta.js';

const vecino = crear({ base: 'hombre', nombre: 'tu', colores: { ropa: '#ff7a3d', ropaOsc: '#c9501c', puno: '#e0622a' } });
const flota = (t, f = 0, a = 7) => Math.sin(t * 2.1 + f) * a;
const mirandoCelular = (t) => ({
  guinada: 32,
  brazos: [{ flex: 4, abd: 9, dobla: 14, mano: { cierre: 0.5, abre: 0.1 } }, { meta: [34, -150, 130], polo: [0.8, 0.8, -0.1], mano: { cierre: 0.5, abre: 0.15 }, objeto: { svg: movil(0, true), agarre: 'pinza', plano: 'camara' } }],
  cabeza: { gira: 12, cabecea: 24, my: 0.4, ojo: 0.85 * parpadea(t, 0.6), boca: 'calma' },
});

export const PLANOS = { beat_01: [
  // La Luna lo suelta sin mirarla; la Tierra, detrás, todavía sonríe.
  { en: 'inicio', svg: (t) => {
    const dice = sv(t, 0.02, 0.2), cae = sv(t, 1.05, 1.3);
    return espacio(t, { semilla: 3 })
      + planeta('tierra', { x: 178, y: 668 + flota(t), r: 160, gira: 1.35 + t * 0.12, mira: [0.16, -0.2], gesto: { ojo: mz(1, 1.18, cae), ceja: mz(0.6, 1, cae), pena: mz(0.2, 0.8, cae), rubor: 0.55 * (1 - cae), boca: { curva: mz(1, -0.5, cae), abre: mz(0.55, 0.12, cae), ancho: mz(0.24, 0.12, cae) } } })
      + planeta('luna', { x: 496, y: 462 + flota(t, 2, 5), r: 200, mira: [0.36 - 0.12 * dice, 0.1], ladeo: 5, gesto: { ojo: 0.5 * parpadea(t, 0.85), cae: 0.35, ceja: 0.2, cejaD: 0.7, pena: 0.55, boca: { curva: -0.5, abre: 0.5 * Math.abs(Math.sin(t * 9)) * dice * (1 - sv(t, 1.1, 1.3)), ancho: 0.13 } } })
      + maleta(560, 672 + flota(t, 1), 0.95, 8 + Math.sin(t * 3) * 3)
      + globo(['Necesito', 'espacio.'], { x: 235, y: 235, fs: 56, cola: [372, 332], t, en: -0.2 });
  } },
  // Se le cae la cara a la Tierra.
  { en: 'a', svg: (t) => {
    const s = Math.min(1.15, golpe(t, 0, 0.25));
    return espacio(t, { a: '#e11d48', b: '#7c1d6f', c: '#1b1464', semilla: 8 })
      + planeta('tierra', { x: 360 + temblor(t, 3), y: 556, r: 254 + 14 * s, gira: 1.2, mira: [0.1, -0.04], ladeo: -4, estira: -0.03 * (1 - Math.min(1, s)), gesto: { ojo: 1 + 0.28 * s, ojoD: 1 + 0.16 * s, ceja: 0.7, pena: 1, boca: { abre: 0.95 * s, curva: -0.5, ancho: 0.17 } } })
      + globo(['¿¿MÁS espacio??'], { x: 360, y: 190, fs: 62, cola: [420, 295], t, en: 0.08, tiembla: 2 });
  } },
  // Se va con su maleta y la Tierra se queda en primer término.
  { en: 'ya', svg: (t, v) => {
    const p = sv(t, 0, v.dur), r = mz(128, 66, p), x = mz(500, 610, p), y = mz(400, 225, p) + flota(t * 2, 0, 5);
    let estela = '';
    for (let i = 1; i < 9; i += 1) { const q = i / 9; estela += `<circle cx="${mz(330, x - r, q).toFixed(1)}" cy="${mz(540, y + r * 0.7, q).toFixed(1)}" r="${mz(9, 5, q).toFixed(1)}" fill="#fff" opacity="${(0.75 * p).toFixed(2)}"/>`; }
    return espacio(t, { a: '#7e22ce', b: '#1e2f97', c: '#0a1c5e', semilla: 5, corre: 22 }) + estela
      + maleta(x + r * 0.2, y + r * 1.15, r / 150, 14 + Math.sin(t * 9) * 6)
      + planeta('luna', { x, y, r, mira: [0.55, -0.18], ladeo: 8, gesto: { ojo: 0.45, cae: 0.2, ceja: 0.5, pena: 0.2, boca: { curva: -0.3, ancho: 0.11 } } })
      + planeta('tierra', { x: 205, y: 690, r: 238, gira: 1.1 + t * 0.1, mira: [0.5, -0.32], ladeo: temblor(t, 0.6, 5), luz: [0.4, -0.6], gesto: { ojo: 1.08, cae: 0.35, ceja: 0.8, pena: 1, boca: { abre: 0.35 + 0.35 * Math.abs(Math.sin(t * 8)), curva: -0.8, ancho: 0.17 } } })
      + globo(['¡Si vivimos', 'en el espacio!'], { x: 248, y: 215, fs: 46, cola: [250, 440], t, en: 0.12 });
  } },
  // Tú, abajo, con el celular; ella pasa por encima de los techos.
  { en: 'Tú', svg: (t) => {
    const pasos = Math.floor(t / 0.3) + sv(t % 0.3, 0, 0.18), brinco = Math.sin(pasos * Math.PI), x = 330 + pasos * 42, y = 200 - Math.abs(brinco) * 20;
    return calleNoche(960, false) + brillo(x, y, 300, 0.7)
      + maleta(x - 132, y + 28, 0.62, brinco * 12)
      + planeta('luna', { x, y, r: 104, mira: [0.45, 0.12], ladeo: 6 * brinco, gesto: { ojo: 0.8, ceja: 0.6, pena: 0.5, boca: { dientes: 0.9, ancho: 0.15 } } })
      + actor('tu', cuerpo(vecino, mirandoCelular(t), { x: 225, y: 1012, e: 0.72, t }))
      + globo(['pasito…', 'pasito…'], { x: 535, y: 440, fs: 42, cola: [x + 30, y + 112], t, en: 0.25 });
  } },
  // La pillamos: mira a quien ve el video.
  { en: 'y#2', svg: (t, v) => {
    const s = sv(t, 0.1, 0.32), pestaneo = parpadea(t, 0.75);
    return borroso(calleNoche(960, false), 6) + brillo(360, 540, 520, 0.6)
      + maleta(118, 690 + flota(t), 1.05, -10)
      + planeta('luna', { x: 390, y: 555, r: 252 + 10 * v.p, mira: [mz(0.75, -0.04, s), mz(0.1, 0.02, s)], ladeo: mz(9, -3, s), gesto: { ojo: mz(0.8, 1.12, s) * pestaneo, ojoD: mz(0.8, 0.95, s) * pestaneo, ceja: 1, cejaD: 0.3, pena: 0.7, boca: { dientes: 1, ancho: 0.21, x: 0.02 } } })
      + `<path d="M602 402q-25 40 0 54q25 -14 0 -54Z" transform="translate(0 ${(t * 26).toFixed(1)})" fill="#8fe0ff" stroke="#0d0a16" stroke-width="6" opacity="${s.toFixed(2)}"/>`
      + globo(['Tú no viste nada.'], { x: 360, y: 190, fs: 58, cola: [400, 300], t, en: 0.34 });
  } },
] };
