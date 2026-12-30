// Muestra «sarten»: el gancho contado desde el aceite. Un solo plano pegado a las llamas; de Carmen solo llegan los brazos y la jarra.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearCocina, crearRotulo, TROZOS } from '../../utileria/cocina_muestra.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x120c0a, tipoCamara: 'perspectiva', fov: 36, grosorContorno: 0, desenfoqueOptico: { modoCine: true, activo: false, bloomIntensidad: 0.45, vinetaIntensidad: 0.9 } });
const { id, duracion } = manifiesto.beats[0];
base.exposicion = 0.62;
const E = crearCocina(base), { A, casa, carmen, W } = E, rotulo = crearRotulo(contenedor, TROZOS);
const camara = base.camara, lim = (x) => Math.min(1, Math.max(0, x)), suave = (x) => { x = lim(x); return x * x * (3 - 2 * x); };
const mirar = (de, a, fov) => { camara.position.set(...de); camara.up.set(0, 1, 0); camara.fov = fov; camara.lookAt(...a); camara.updateProjectionMatrix(); camara.updateMatrixWorld(true); };
const mezcla = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

const gancho = {
  id, duracion,
  actualizar(ctx, t) {
    A.plano(1, 0, (s, u) => {
      A.mundo({ luz: { modo: 'noche', fuerza: 0.35 }, ver: E.todo }); const o = { fuerza: 0.55 + 0.6 * suave(u / 1.3), humo: 0.7, brillo: 1.2 }, p = E.cocinar(t, o);
      const llega = suave((u - 1.3) / 1.1), vuelca = suave((u - 2.8) / 0.9), giro = -Math.PI / 2, cx = -3.35 - 0.62 * llega, en = W(cx, 0, -4.04), d = 0.40 + 0.08 * llega;
      const manos = E.manosDeJarra({ en: [en[0] - d, 1.12 + 0.12 * llega, en[2]], inclina: 0.62 * vuelca, cae: u > 3.4 ? u - 3.95 : null }, giro);
      A.gente(carmen, u, [{ en: [en[0], en[2]], giro, cara: A.cara('determinado'), ve: p, ...manos }]);
      mirar(mezcla(W(-4.5, 1.12, -3.42), W(-4.34, 1.24, -2.98), suave(u / 3)), mezcla(W(-4.66, 1.05, -4.05), W(-4.55, 1.17, -4.05), suave((u - 0.6) / 1.6)), 44);
      casa.ver(camara, W(-4.67, 1, -4.05), { fijos: ['encimeraLado', 'encimera'] }); E.cocinar(t, o);
    }, t);
    rotulo(t);
  },
};
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
