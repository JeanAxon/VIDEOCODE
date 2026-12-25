// 04 · El experimento: se cuentan VECES, no personas. Unas 300 escucharon clips cortos.
// @modo infografico
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, actuar } from '../utileria/animar.js';
import { enPie } from '../utileria/elenco.js';
import { lim } from '../utileria/malla.js';
import { planoCon, construirCon, COLORES } from '../utileria/actores.js';

const w = palabras('beat_04'); const EXP = w('experimento');
export function crear(e) {
  const plano = planoCon(e); const caeEtiqueta = (n) => w('Ocho') + 0.02 + n * 0.135;
  return armarBeat({
    id: 'beat_04', construir: construirCon(e), ambiente: 0.34,
    rotulos: [
      { texto: 'UNAS 300 PERSONAS', de: w('trescientas'), a: w('compararon') - 0.10, y: 150, px: 52, ...COLORES.azul },
      { texto: 'EXPERIMENTO · UNAS 300|PERSONAS · CLIPS CORTOS', de: EXP + 0.05, y: 206, px: 30, ...COLORES.azul },
      { texto: '8 DE CADA 10 VECES', de: w('veces') - 0.05, y: 110, px: 54, ...COLORES.amarillo },
    ],
    planos: [
      plano({ tipo: 'PG', en: 'Unas' }, (camara, t) => {
        e.lado('prueba'); const s = e.sala(); const R = 1.2 + 17 * sube(t, -0.25, 1.35); s.ver(['gente', 'piso'], { area: 17, centro: [0, 0, 0] }); s.gente.poner((d) => gesto(R - d, 0, 1.6, 1.2));
        const y = viaje(t, [[0, [10], [0]], [w('compararon'), [49.5], [0]]])[0][0]; camara([0.02, y, 0.9], [0, 0, 0], 34);
      }),
      plano({ tipo: 'OTS', en: 'compararon' }, (camara, t) => {
        e.lado('prueba'); const s = e.sala(); s.ver(['oyente', 'fondo', 'barra', 'par'], { area: 3 }); const O = s.oyente; const cruza = sube(t, w('con') - 0.05, 0.62); const g = -Math.PI * cruza; const y = 3.42; s.barra.position.set(0, y, -1.75);
        const mira = Math.sin(Math.PI * lim((t - 1.5) / 1.1)) * 0.22 * (1 - cruza); actuar(O, t, [{ pos: [0.62, enPie(O), -0.10], giro: Math.PI + 0.30, cabeza: [-0.02, 0.10 + mira, 0.05 + 0.10 * cruza] }], { fase: 0.2 });
        s.par.forEach((q, i) => { const lado = i ? 1 : -1; const a = lado * 0.50; q.scale.setScalar(1.0); q.position.set(a * Math.cos(g) - 0.10, y + 0.012, -1.75 + 0.42 * lado * Math.sin(g)); q.rotation.y = 0.55 * Math.sin(Math.PI * cruza) * lado; q.rotation.z = 0.05 * Math.sin(Math.PI * cruza * 2) * lado; });
        const nom = [w('voces'), w('reales') + 0.10]; const cambio = sube(t, w('copias') + 0.02, 0.26); s.rotulo.forEach((r, i) => { const k = gesto(t, nom[i], 0.30, 1.6); r.visible = k > 0.01 && cambio < 0.5; const d = s.duda[i]; d.visible = cambio >= 0.5; const q = s.par[i].position; for (const o of [r, d]) { o.position.set(q.x, q.y - 0.36, q.z + 0.20); o.scale.set(Math.max(0.01, k) * Math.max(0.02, Math.abs(Math.cos(Math.PI * cambio))), Math.max(0.01, k), 1); o.rotation.z = 0.10 * Math.sin(lim((t - nom[i]) / 0.7) * Math.PI * 2) * (1 - lim((t - nom[i]) / 0.7)); } });
        camara(...viaje(t, [[w('compararon'), [0.02, 2.62, 4.75], [-0.06, 2.42, -1.75], 34], [EXP, [0.0, 2.60, 4.35], [-0.08, 2.46, -1.75], 34]]));
      }),
      plano({ tipo: 'PG', en: 'experimento' }, (camara, t) => {
        e.lado('prueba'); const s = e.sala(); s.ver(['perchero', 'fondo'], { area: 3.2, centro: [0, 2, 0] });
        s.perchero.pares.forEach((p, n) => { const jun = gesto(t, w('misma') - 0.02 + n * 0.03, 0.36, 1.0); s.perchero.juntar(n, n < 8 ? jun : 0); p.par.rotation.z = 0; if (!p.etiqueta) return; const a = caeEtiqueta(n); const k = lim((t - a) / 0.20); p.etiqueta.visible = k > 0; p.etiqueta.position.set(p.x, p.y + 0.55 * (1 - k * k), 0.20); const q = lim((t - a - 0.2) / 0.5); p.etiqueta.rotation.z = 0.16 * Math.sin(q * Math.PI * 3) * (1 - q) * (n % 2 ? 1 : -1); });
        camara(...viaje(t, [[EXP - 0.06, [-0.95, 3.30, 3.9], [-0.85, 3.10, 0], 34], [w('Ocho') - 0.05, [0, 2.62, 8.5], [0, 2.52, 0], 34], [w('veces'), [0, 2.62, 8.5], [0, 2.52, 0], 34], [w('hablaba'), [0, 2.60, 8.25], [0, 2.52, 0], 34]]));
      }),
    ],
  });
}
