// Parte 7: el fajo del recibo se escapa billete a billete; la cámara retrocede y se ve la casa entera: el gasto estaba en los cuartos.
import { parte } from '../utileria/montaje.js';
import { prepararSala, crearClima, crearPila, crearVelos, SITIO_PILA, SITIO_FAJO } from '../utileria/prop_b05.js';
import { crearBilletes, BILLETE } from '../utileria/dinero.js';
import { va, cae, mez, camino, lim, toma } from '../utileria/ritmo.js';

const N = 100; const SE_VAN = 16; const G = Math.PI / 2;
export default parte('beat_07', (m) => {
  const s = prepararSala(m); const q = crearClima(m); crearPila(m, 30, SITIO_PILA, -0.06); const fajo = crearPila(m, N, SITIO_FAJO, G); const sueltos = crearBilletes(SE_VAN); m.grupo.add(sueltos); const velos = crearVelos(m);
  return (t, w) => {
    const c1 = w('dentro') + 0.10; const n = toma(t, [{ tipo: 'PG', hasta: c1 }, { tipo: 'PD' }]); s.calma(t); s.deco.encender(0); const a = w('dinero') - 0.04; const paso = 0.115; let idos = 0;
    // Cada billete resbala del fajo, cae por el frente de la mesa y corre por el piso hasta meterse bajo el mueble.
    for (let i = 0; i < SE_VAN; i += 1) {
      const u = t - a - i * paso; const y0 = SITIO_FAJO[1] + BILLETE.grueso * (N - 1 - i + 0.5); if (u <= 0) { sueltos.colocar(i, { y: -5, escala: 0.001 }); continue; } idos += 1;
      const sale = cae(u, 0, 0.30); const cayo = cae(u, 0.24, 0.62); const vuelo = Math.sin(Math.PI * lim((u - 0.2) / 0.45)); const v = Math.max(0, u - 0.52); const lado = Math.sin(i * 2.4); const corre = 0.75 * v * v / (v + 0.18) + 0.45 * v;
      const x = SITIO_FAJO[0] + 0.02 * lado * lim(u / 0.5) + corre; const piso = 0.0022 + 0.0006 * i; sueltos.colocar(i, { x, y: mez(y0, piso, cayo) + 0.006 * vuelo, z: SITIO_FAJO[2] + 0.235 * sale - 0.20 * va(corre, 0.1, 1.1) + 0.015 * lado, rx: 0, ry: G * (1 - va(u, 0.45, 0.85)) + 0.12 * lado, rz: 0.75 * vuelo * (1 - cayo) });
    }
    sueltos.listo(); fajo.mostrar(N - idos).listo();
    const calor = va(t, w('calor') - 0.05, w('calor') + 0.2); const frio = va(t, w('frío') - 0.05, w('frío') + 0.2); const deja = 1 - va(t, w('frío') - 0.1, w('frío') + 0.15); const C = m.casa.cuartos; const noche = va(t, 3.8, 4.4);
    C.recamara.luz(0.45 + 3.4 * calor * (0.35 + 0.65 * deja), calor > 0.02 ? '#FF9A3D' : null); C.sala.luz(0.45 + 3.6 * frio, frio > 0.02 ? '#5FA8FF' : null); C.cocina.luz(0.45 - 0.2 * noche); C.lavadero.luz(0.45 - 0.2 * noche); q.calef.calentar(t, calor * deja).girar(calor * deja); q.aire.abrir(frio).piloto(frio).soplar(t, frio); q.calen.calentar(t, 0); q.fAire.actualizar(t, { fuerza: frio }); q.fCalef.actualizar(t, { fuerza: calor * deja }); q.fCalen.actualizar(t, { fuerza: 0 });
    const fuera = va(t, 3.9, 4.35); velos.poner('recamara', '#FF8A2A', 0.34 * calor * (0.45 + 0.55 * deja)); velos.poner('sala', '#2F86FF', 0.32 * frio); velos.poner('cocina', '#14244A', 0.34 * fuera); velos.poner('lavadero', '#14244A', 0.34 * fuera); if (n === 1) for (const id of ['recamara', 'sala', 'cocina', 'lavadero']) velos.poner(id, '#14244A', 0);
    const h = Math.max(0, t - w('dentro')); m.casa.medidor.poner(t * 0.45 + 1.1 * h * h);
    const casa = [[-0.32, 3.0, 23.4], [-0.32, 1.80, 1]];
    if (n === 1) camino(m, t, [[c1, [-3.20, 1.54, 3.95], [-3.27, 1.42, 2.85], 32], [6.63, [-3.235, 1.51, 3.55], [-3.27, 1.42, 2.88], 32]]);
    else camino(m, t, [[0, [-0.45, 0.88, 1.33], [-0.335, 0.385, 0.365], 35], [0.52, [-1.90, 0.94, 1.52], [-1.725, 0.585, 0.32], 36], [1.65, [-1.88, 0.92, 1.42], [-1.725, 0.585, 0.32], 36], [2.45, [-1.74, 1.02, 2.30], [-1.60, 0.22, 0.36], 38], [3.5, [-1.56, 1.00, 2.50], [-1.42, 0.17, 0.36], 38], [4.4, casa[0], casa[1], 37], [c1, [casa[0][0], 3.0, 22.4], casa[1], 37]]);
    if (t < 3.62) { const e = va(t, 0, 0.45); const f = va(t, 1.7, 2.5); m.luz.enfocar(mez(mez([-0.33, 0.42, 0.36], [-1.76, 0.62, 0.32], e), [-1.45, 0.3, 0.4], f), mez(mez(0.33, 0.3, e), 0.72, f)); } else if (n === 0) m.luz.enfocar([0, 2.8, 1.5], mez(1.4, 4.4, va(t, 3.62, 3.95)), { noche: 0.8 * noche, fuerza: 1 - 0.3 * noche }); else m.luz.enfocar([-3.25, 1.42, 2.85], 0.42, { noche: 0.2 });
  };
});
