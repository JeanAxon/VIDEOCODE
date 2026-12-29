// Parte 8: aire, calefactor y calentador, uno tras otro; sus tres chorros bajan al fajo y se llevan 40 billetes de 100.
import { parte } from '../utileria/montaje.js';
import { prepararSala, crearClima, crearRepartos, crearPila, crearVelos, SITIO_PILA, SITIO_FAJO } from '../utileria/prop_b05.js';
import { BILLETE } from '../utileria/dinero.js';
import { va, llega, mez, camino, toma } from '../utileria/ritmo.js';

const N = 100; const PARTE = 40; const G = Math.PI / 2;
export default parte('beat_08', (m) => {
  const s = prepararSala(m); const q = crearClima(m); crearPila(m, 30, SITIO_PILA, -0.06); const fajo = crearPila(m, N, SITIO_FAJO, G); const lejos = crearRepartos(m, q, 4); const cerca = crearRepartos(m, q, 1); const velos = crearVelos(m);
  return (t, w) => {
    const c1 = w('pueden') + 0.12; const K = w('calefacción'); const E = w('el'); const n = toma(t, [{ tipo: 'PM', hasta: K }, { tipo: 'PM', hasta: E }, { tipo: 'PG', hasta: c1 }, { tipo: 'PD' }]); const ancho = n < 3; s.calma(t); s.deco.encender(0); const C = m.casa.cuartos;
    // Uno se apaga antes de que empiece el otro.
    const aire = va(t, 0.12, 0.45) * (1 - va(t, 1.22, 1.42)); const calor = va(t, K, K + 0.22) * (1 - va(t, E - 0.10, E - 0.02)); const agua = va(t, E + 0.02, E + 0.30); const abre = va(t, w('dominan') + 0.05, w('dominan') + 0.7);
    q.aire.abrir(aire).piloto(aire).soplar(t, aire); q.calef.calentar(t, calor).girar(calor); q.calen.calentar(t, agua); q.fAire.actualizar(t, { fuerza: Math.max(va(t, 0.35, 0.6) * (1 - va(t, 1.25, 1.45)), 0) }); q.fCalef.actualizar(t, { fuerza: calor }); q.fCalen.actualizar(t, { fuerza: agua });
    C.sala.luz(0.45 + 0.8 * aire + 2.4 * abre * (ancho ? 1 : 0), aire > 0.02 || (abre > 0 && ancho) ? '#7DB6FF' : null); C.recamara.luz(0.45 + 1.0 * calor + 2.0 * abre * (ancho ? 1 : 0), calor > 0.02 || abre > 0 ? '#FF9F48' : null); C.lavadero.luz(0.55 + 0.4 * agua + 1.6 * abre * (ancho ? 1 : 0), agua > 0.02 ? '#FFB066' : null);
    const v = ancho ? abre : 0; velos.poner('sala', '#2F86FF', 0.24 * v); velos.poner('recamara', '#FF8A2A', 0.24 * v); velos.poner('lavadero', '#FF8A2A', 0.22 * v); velos.poner('cocina', '#14244A', 0.38 * v);
    lejos.forEach((f, i) => f.actualizar(t, { fuerza: ancho ? 1 : 0, corte: 1 - va(t, w('eléctrico') - 0.55 + i * 0.32, w('tres') + 0.1 + i * 0.12) })); cerca.forEach((f) => f.actualizar(t, { fuerza: ancho ? 0 : 1, latido: 0.5 }));
    // De 100 se apartan 40, en bloque: suben, pasan a la izquierda y se posan.
    const tira = va(t, w('llevarse') - 0.1, w('llevarse') + 0.3); const sube = llega(t, w('cerca') + 0.02, w('cerca') + 0.24); const pasa = va(t, w('cerca') + 0.14, 6.86); const baja = va(t, 6.80, 7.02); const alto = BILLETE.grueso * (N - PARTE); const tiembla = tira * (1 - sube) * 0.0012 * Math.sin(t * 46);
    for (let i = 0; i < N; i += 1) { const p = fajo.sitio(i); if (i < N - PARTE) fajo.colocar(i, p); else fajo.colocar(i, { ...p, x: p.x + tiembla, y: p.y + 0.035 * sube * (1 - baja) - alto * baja + 0.004 * tira * (1 - sube), z: p.z - 0.088 * pasa }); }
    fajo.listo(); m.rotulo.poner('Cerca del 40 %', va(t, w('cuarenta') - 0.06, w('cuarenta') + 0.2), { color: 'gasto' });
    if (ancho) {
      // Cada aparato en su toma: del uno al otro la cámara cruzaba la pared y solo se veía pared.
      if (n === 0) camino(m, t, [[0, [-0.34, 1.70, 3.60], [0.09, 1.98, 0.1], 33], [K, [-0.27, 1.72, 3.40], [0.09, 1.96, 0.1], 33]]);
      else if (n === 1) camino(m, t, [[K, [-0.98, 3.30, 3.25], [-0.52, 2.95, 0.2], 34], [E, [-0.90, 3.27, 3.02], [-0.52, 2.95, 0.2], 34]]);
      else camino(m, t, [[E, [1.34, 3.56, 3.62], [1.70, 3.34, 0.25], 35], [2.98, [1.38, 3.54, 3.42], [1.70, 3.38, 0.25], 35], [3.75, [-0.08, 2.9, 15.6], [-0.08, 1.95, 0.6], 37], [c1, [-0.12, 2.8, 14.6], [-0.12, 1.95, 0.6], 37]]);
      if (n === 0) m.luz.enfocar([0.05, 2.05, 0.12], 0.62); else if (n === 1) m.luz.enfocar([-0.56, 2.95, 0.22], 0.55); else if (t < 3.05) m.luz.enfocar([1.7, 3.35, 0.3], 0.95); else m.luz.enfocar([0, 2.6, 1.3], mez(1.2, 4.2, va(t, 3.05, 3.4)), { noche: 0.5 * abre });
    } else {
      camino(m, t, [[c1, [-2.36, 1.08, 1.30], [-1.86, 0.555, 0.26], 34], [6.9, [-2.30, 1.05, 1.18], [-1.875, 0.545, 0.27], 34], [9.3, [-2.26, 1.00, 1.08], [-1.875, 0.543, 0.28], 34]]); m.luz.enfocar([-1.85, 0.6, 0.28], 0.3);
    }
  };
});
