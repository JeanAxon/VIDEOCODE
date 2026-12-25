// 03 · Cruzamos la pantalla: el que llama se pone la voz del hijo como si fuera su suéter.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, mezclar, onda } from '../utileria/animar.js';
import { posarConTelefono, PECHO, CARAS, OREJA_CAPUCHA } from '../utileria/elenco.js';
import { sostener, MOSTRAR } from '../utileria/telefono.js';
import { MESA } from '../utileria/lado_gris.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, puerta, COLORES, ELLA } from '../utileria/actores.js';

const w = palabras('beat_03'); const CRUZA = 0.66; const TEJE = w('computadora') + 0.05; const PIES = w('subió');
const abajoI = { loc: true, en: [0.40, 0.02, 0.10], dedos: [0, -1, 0.15], palma: [-1, 0, 0.1], pose: 'relajada', codo: [0.4, -0.3, -1] };
const mangaI = { loc: true, en: [0.50, 0.46, 0.46], dedos: [0.25, 0.25, 1], palma: [-0.3, -1, 0.2], pose: 'abierta', codo: [0.8, -0.9, -0.2] };
export function crear(e) {
  const plano = planoCon(e); const O = e.otro;
  /** El hombre, su mesa y su pantalla, siempre en el mismo sitio. */
  const cuarto = (t, { brazo = 0, mira = 0, boca = {} } = {}) => {
    e.lado('gris'); e.mesa.visible = e.monitor.visible = true; e.mesa.position.set(0.98, 0, -0.25); e.mesa.rotation.y = -0.35; e.monitor.position.set(0.86, MESA.alto, -0.25); e.monitor.rotation.y = -0.35;
    posarConTelefono(O, t, { pos: [-0.52, 0], giro: 0.30, cabeza: [0.02 + 0.20 * mira, 0.06 + 0.42 * mira, 0.02 + 0.05 * mira], cara: { boca: 0.35, ancho: 0.066, linea: 1, ...boca }, manoI: mezclar(abajoI, mangaI, brazo) }, { oreja: e.suyo, ajuste: OREJA_CAPUCHA, fase: 0.6 });
  };
  const enciende = (k, t = 0) => { e.monitor.cristal.material.color.setScalar(0.05 + 0.95 * k); e.lGris.pantalla.position.set(0.7, 1.9, 1.3); e.lGris.pantalla.intensity = 1.2 * k; e.video.avance(0.05 + 0.08 * sube(t, w('segundos') - 0.3, 1.0), Math.floor(t * 8) % 8); };
  return armarBeat({
    id: 'beat_03', construir: construirCon(e), ambiente: 0.20,
    rotulos: [{ texto: 'SU VOZ', de: TEJE + 0.10, a: w('segundos') - 0.08, y: 150, px: 74, ...COLORES.amarillo }],
    planos: [
      { ...plano({ tipo: 'PD', en: 'Esa' }, (camara, t) => {
        e.lado('dia', { madre: true, celular: true }); puerta(e, 1); e.pantalla.reloj(21 + t); const c = V3(0.40, 2.10, -0.60); posarConTelefono(e.madre, t, { pos: [ELLA[0] + 0.33, -0.10], giro: Math.PI - 0.10, cara: CARAS.duda, manoI: PECHO }, { manos: () => ({ manoD: sostener(e.madre, -1, e.celular, { centro: c, mira: [0, 0, 1], arriba: [0, 1, 0], angulo: 1.15, baja: 0.075, q: [0.010, -0.052, 0.098], pose: MOSTRAR, codo: [0.5, -1, 0.2] }) }) });
        e.madre.cabeza.visible = e.madre.torso.visible = false; const k = lim(t / CRUZA) ** 1.7; const d = mez(1.35, 0.476, k); camara([c.x + 0.02 * (1 - k), c.y + 0.03 * (1 - k), c.z + d], [c.x, c.y, c.z], 34);
      }), ambiente: 0.34 },
      plano({ tipo: 'PM', en: 'Esa' }, (camara, t) => {
      const teje = lim((t - TEJE) / (w('programa') + 0.25 - TEJE)); const mira = gesto(t, w('programa') - 0.05, 0.5, 0.4); cuarto(t, { brazo: gesto(t, w('programa') - 0.15, 0.5, 0.5), mira, boca: { boca: mez(0.2, 0.85, mira), ancho: mez(0.055, 0.082, mira) } }); enciende(sube(t, w('computadora') - 0.05, 0.16), t);
      e.sueter.poner({ torso: teje, mangas: [lim(teje * 1.08 - 0.10), lim(teje * 1.12 - 0.12)] }); e.hilo.visible = teje > 0 && teje < 1;
      if (e.hilo.visible) { const a = e.monitor.punto(0.42, 0.62, 0.004); const b = e.sueter.punta(0.75); e.hilo.poner([a, a.clone().add(V3(-0.05, 0.03, 0.14)), a.clone().lerp(b, 0.5).add(V3(0, 0.10 + 0.03 * onda(t, 0.7), 0.24)), b.clone().add(V3(0.06, 0.0, 0.05)), b]); }
      const az = mez(-0.62, 0, sube(t, w('copia') - 0.2, 1.35)); const R = mez(9.6, 8.1, sube(t, CRUZA - 0.35, 1.7)); const cx = mez(-0.40, 0.06, sube(t, 1.0, 1.2)); const c = camara([cx + Math.sin(az) * R, mez(2.0, 2.15, sube(t, 1, 1)), Math.cos(az) * R], [cx, mez(1.62, 1.78, sube(t, 1, 1)), 0], 34);
      const sale = sube(t, w('copia') + 0.12, 0.75); e.marco.visible = sale < 1; if (e.marco.visible) { e.pantalla.reloj(21 + CRUZA); e.marco.ajustar(c, 1 + 0.42 * sale, e.pantalla, 1 - sube(t, CRUZA, 0.16)); }
    }, { antes: w('Esa') - CRUZA }),
      plano({ tipo: 'PD', en: 'segundos' }, (camara, t) => {
        cuarto(t, { brazo: 0, mira: 0.3, boca: { boca: 0.8, ancho: 0.080 } }); enciende(1, t); e.sueter.poner({ torso: 1, mangas: [1, 1] }); const s = sube(t, PIES - 0.12, 0.85);
        const a = e.monitor.punto(0.42, 0.62, 0.004); const f = O.grupo.position; const hilo = [a, a.clone().add(V3(-0.03, 0.03, 0.16)), V3(0.42, 1.36, 0.52), V3(0.30, 0.62, 0.62), V3(0.26, 0.05, 0.72), V3(0.02, 0.014, 0.86), V3(-0.20, 0.014, 0.62), V3(f.x + 0.18, 0.022, 0.44), V3(f.x - 0.05, 0.014, 0.66), V3(f.x - 0.34, 0.014, 0.46)]; e.hilo.visible = true; e.hilo.poner(hilo);
        const m = e.monitor.punto(0.46, 0.50); const n = V3(-0.33, 0, 0.94);
        if (s <= 0) { const k = sube(t, w('segundos') - 0.1, 1.3); camara(m.clone().addScaledVector(n, 2.75 - 0.25 * k).add(V3(0, 0.10, 0)).toArray(), m.toArray(), 34); } else { const q = [m.clone().addScaledVector(n, 2.50).add(V3(0, 0.10, 0)).toArray(), m.toArray(), 34]; camara(...viaje(t, [[PIES - 0.12, ...q], [PIES + 0.28, [0.30, 1.35, 2.75], [0.26, 0.72, 0.5], 34], [PIES + 0.78, [-0.30, 0.62, 2.35], [f.x + 0.10, 0.24, 0.2], 34], [w.fin, [-0.32, 0.60, 2.20], [f.x + 0.08, 0.24, 0.2], 34]])); }
      }),
    ],
  });
}
