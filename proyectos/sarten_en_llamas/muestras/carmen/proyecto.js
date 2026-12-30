// Muestra «carmen»: el gancho contado en su cara. Tres planos: ve el fuego, corre con la jarra y la inclina sobre las llamas.
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearCocina, crearRotulo, TROZOS } from '../../utileria/cocina_muestra.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x2a1c18, tipoCamara: 'perspectiva', fov: 44, grosorContorno: 0, desenfoqueOptico: { modoCine: true, activo: false, bloomIntensidad: 0.35, vinetaIntensidad: 0.6 } });
const { id, duracion } = manifiesto.beats[0];
const E = crearCocina(base), { A, casa, carmen, W } = E, rotulo = crearRotulo(contenedor, TROZOS);
const camara = base.camara, lim = (x) => Math.min(1, Math.max(0, x)), suave = (x) => { x = lim(x); return x * x * (3 - 2 * x); };
const mirar = (de, a, fov) => { camara.position.set(...de); camara.up.set(0, 1, 0); camara.fov = fov; camara.lookAt(...a); camara.updateProjectionMatrix(); camara.updateMatrixWorld(true); };
const mezcla = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const cerrar = (t, o) => { casa.ver(camara, carmen, { fijos: ['encimeraLado', 'encimera'] }); E.cocinar(t, o); };
const LUZ = { modo: 'noche', fuerza: 0.7 };

const gancho = {
  id, duracion,
  actualizar(ctx, t) {
    if (t < 1.45) A.plano(1, 0, (s, u) => { // se voltea y lo ve
      A.mundo({ luz: LUZ, ver: E.todo.slice(0, 4) }); const p = E.cocinar(t, { fuerza: 0.85 + 0.35 * lim(u / 1.2), humo: 0.6 });
      const en = W(-3.92, 0, -4.02), pie = [en[0], en[2]];
      A.gente(carmen, u, [{ en: pie, giro: -0.9, cara: A.cara('feliz'), cabeza: [0, 0.1, 0] }, { t: 0.12, d: 0.3, giro: -1.75, cara: A.cara('susto'), ve: p, inclina: -0.12 }]);
      mirar(mezcla(W(-4.12, 1.45, -1.6), W(-4.14, 1.42, -1.85), suave(u / 1.4)), W(-4.2, 1.2, -4.05), 50); cerrar(t, { fuerza: 0.85 + 0.35 * lim(u / 1.2), humo: 0.6 });
    }, t);
    else if (t < 2.75) A.plano(2, 1.45, (s, u) => { // corre hacia nosotros con la jarra
      A.mundo({ luz: LUZ, ver: E.todo }); E.cocinar(t, { brillo: 1.5, humo: 0.12, fuerza: 0.8 });
      const de = W(-1.75, 0, -3.35), a = W(-3.75, 0, -4.12), giro = Math.atan2(a[0] - de[0], a[2] - de[2]), k = lim((u + 0.35) / 1.75), x = de[0] + (a[0] - de[0]) * k, z = de[2] + (a[2] - de[2]) * k;
      const pone = (yy) => E.manosDeJarra({ en: [x + Math.sin(giro) * 0.36, yy, z + Math.cos(giro) * 0.36], inclina: 0.07 * Math.sin(u * 15), ola: 0.5 * Math.sin(u * 15) }, giro);
      A.camina(carmen, u, { de: [de[0], de[2]], a: [a[0], a[2]], t0: -0.35, ritmo: 1.3, ...pone(1.0 + 0.02 * Math.sin(u * 15)) }, A.cara('susto'));
      mirar(mezcla(W(-5.05, 1.42, -4.16), W(-5.05, 1.4, -4.12), suave(u / 1.3)), [x, 1.14, z], 52); cerrar(t, { brillo: 1.5, humo: 0.12, fuerza: 0.8 });
    }, t);
    else A.plano(3, 2.75, (s, u) => { // la levanta sobre el fuego: el agua llega al borde
      A.mundo({ luz: LUZ, ver: E.todo }); const p = E.cocinar(t, { fuerza: 1.15 });
      const en = W(-3.98, 0, -4.04), giro = -Math.PI / 2, sube = suave(u / 0.6), vuelca = suave((u - 0.45) / 0.8), F = [Math.sin(giro), Math.cos(giro)], d = 0.34 + 0.12 * sube;
      const manos = E.manosDeJarra({ en: [en[0] + F[0] * d, 1.02 + 0.20 * sube, en[2] + F[1] * d], inclina: 0.62 * vuelca, cae: u > 1.0 ? u - 1.45 : null }, giro);
      A.gente(carmen, u, [{ en: [en[0], en[2]], giro, cara: A.cara('preocupado'), ve: p, inclina: 0.06, ...manos }, { t: 0.75, d: 0.4, cara: A.cara('esperanza'), ve: p }]);
      mirar(mezcla(W(-4.98, 1.4, -3.0), W(-4.98, 1.38, -3.14), suave(u / 1.8)), W(-4.38, 1.24, -4.04), 58); cerrar(t, { fuerza: 1.15 });
    }, t);
    rotulo(t);
  },
};
crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
