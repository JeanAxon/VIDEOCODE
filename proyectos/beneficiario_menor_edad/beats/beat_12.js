// Beat ★ estrella 12 (`custom`): bisagra narrativa con Avatar del autor en primer plano.
import {
  componerBeatPapel2D,
  crearAvatarAutorEstilizado,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { tramo, ease } from '@libreria/papel2d/fx2d.js';
import { crearSincronizadorAnclas } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const S = crearSincronizadorAnclas(ANCLAS, 12);

export const beat12 = componerBeatPapel2D({
  numero: 12,
  id: 'beat_12',
  anclas: ANCLAS,
  fondo: '#FBF6EE',
  titular: {
    texto: 'LA SOLUCIÓN REAL',
    palabraAcento: 'SOLUCIÓN',
    colorAcento: '#15803D',
  },
  bomba: {
    texto: '3 PASOS',
    fondo: '#15803D',
    color: '#FFFFFF',
  },
  construir({ capas }) {
    // Fondo medio: tarjeta de ruta "3 PASOS" que el avatar señala
    const ruta = document.createElement('div');
    ruta.style.cssText =
      'position:absolute;left:76px;top:382px;width:568px;height:190px;border-radius:20px;' +
      'background:#FFFFFF;border:4px solid #1C1917;box-shadow:8px 8px 0 rgba(28,25,23,0.16);' +
      'display:flex;align-items:center;justify-content:space-around;padding:0 18px;' +
      'font-family:"Inter",sans-serif;font-weight:800;color:#1C1917;';
    ruta.innerHTML =
      '<div style="text-align:center;"><div style="font-size:34px;color:#15803D;">1</div><div style="font-size:18px;">ADULTO</div></div>' +
      '<div style="font-size:28px;color:#78716C;">&rarr;</div>' +
      '<div style="text-align:center;"><div style="font-size:34px;color:#15803D;">2</div><div style="font-size:18px;">RESPALDO</div></div>' +
      '<div style="font-size:28px;color:#78716C;">&rarr;</div>' +
      '<div style="text-align:center;"><div style="font-size:34px;color:#15803D;">3</div><div style="font-size:18px;">REVISAR</div></div>';
    capas.medio.appendChild(ruta);

    // Héroe/Frente: Avatar del autor en primer plano
    const avatar = crearAvatarAutorEstilizado(capas.heroe, undefined, {
      primerPlano: true,
    });
    avatar.poner({ x: 360, y: 745, s: 1.12, op: 1 });

    // Anillo de pulso bajo el paso señalado (no tapa los números 1/2/3)
    const destello = document.createElement('div');
    destello.style.cssText =
      'position:absolute;left:336px;top:526px;width:48px;height:48px;border-radius:50%;' +
      'border:4px solid #15803D;opacity:0;pointer-events:none;';
    capas.frente.appendChild(destello);

    return { ruta, avatar, destello, fx: null };
  },
  render(o, t, ctx) {
    const _pClave = S.palabra('clave');
    const _pPlanear = S.palabra('planear');
    const tClave = _pClave.encontrada ? _pClave.t0 : 4.72;
    const tPlanear = _pPlanear.encontrada ? _pPlanear.t0 : 6.22;

    if (!o.fx && ctx?.escena?.ctx) {
      o.fx = crearFXPantalla(null, { ctx: ctx.escena.ctx });
    }

    // Entrada con peso de la tarjeta 3 pasos
    const pRuta = ease.llegadaConPeso(tramo(t, 0.1, 0.85), 0.1);
    o.ruta.style.opacity = String(Math.min(1, pRuta * 1.15));
    o.ruta.style.transform = `translateY(${(1 - pRuta) * -28 + Math.sin(t * 2.2) * 3}px) scale(${0.92 + 0.08 * pRuta})`;

    // Lip-sync determinista basado en palabras reales de ANCLAS.beat_12
    const palabras = ANCLAS.beat_12?.palabras || [];
    const hablando = palabras.some((w) => t >= w.t0 && t <= w.t1);
    const pulsoBomba = t >= tClave && t <= tClave + 0.55 ? 1 - (t - tClave) / 0.55 : 0;

    // Gesto de puntero hacia los 3 pasos (Fase A -> B -> C)
    let focoX = 210;
    if (t >= 2.2 && t < tPlanear) focoX = 360;
    else if (t >= tPlanear) focoX = 510;
    const senalar = t >= 1.1 ? 1 : tramo(t, 0.4, 1.1);

    o.avatar.actualizar({
      x: 360 + Math.sin(t * 1.4) * 6,
      y: 745 + Math.sin(t * 2.5) * 4,
      s: 1.12 + pulsoBomba * 0.04,
      t,
      dir: focoX >= 360 ? 1 : -1,
      caminando: false,
      focoX,
      focoY: 472,
      senalar,
      modo: t >= tClave ? 'explicar' : 'alerta',
      hablando,
      pulsoBomba,
      inerciaViaje: 0,
      op: 1,
    });

    // Destello bajo el paso señalado (sin tapar dígitos)
    const pDest = (t * 1.4) % 1;
    o.destello.style.left = `${focoX - 24}px`;
    o.destello.style.top = '526px';
    o.destello.style.opacity = String(0.55 * (1 - pDest) * senalar);
    o.destello.style.transform = `scale(${0.7 + pDest * 0.9})`;

    // FX de pantalla: whipPan suave + flash en el giro de "clave"
    if (o.fx) {
      o.fx.whipPan(tramo(t, 0.0, 0.28), { intensidad: 0.35 });
      o.fx.flash(tramo(t, tClave, tClave + 0.16), { color: '#FFFFFF', opacidad: 0.22 });
    }
  },
});
