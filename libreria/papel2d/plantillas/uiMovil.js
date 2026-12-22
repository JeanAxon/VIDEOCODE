// Plantilla 10: `ui_movil` (@libreria/papel2d/plantillas/uiMovil.js).
// Smartphone centrado con pantalla modular: `'notificacion'`, `'interruptor'` (1–3 toggles) o `'boton_accion'`.
import { C, FUENTE, objeto } from '../papel2d.js';
import { ease, tramo, mezcla, llegadaConPeso, respirarSutil, crearAnillo } from '../fx2d.js';
import {
  crearPropFabrica,
  crearEtiquetaCapsula,
  aplicarEntradaDeclarativa,
  resolverTiempoEvento,
} from './utilesPlantilla.js';

function crearTarjetaNotificacion(padre, { remitente = 'BANCO', mensaje = 'Código: 482 910', etiqueta = 'AHORA', paleta }) {
  const ancho = 460;
  const alto = 136;
  const html = `<div style="width:${ancho}px;height:${alto}px;box-sizing:border-box;background:${paleta.papel};border:6px solid ${paleta.borde};border-radius:24px;padding:16px 22px;display:flex;flex-direction:column;justify-content:center;gap:8px;font-family:${FUENTE}">
    <div style="display:flex;justify-content:space-between;align-items:center">
      <span style="font-size:20px;font-weight:900;color:${paleta.alerta};letter-spacing:0.04em">${remitente}</span>
      <span style="font-size:16px;font-weight:800;color:${paleta.tintaSuave}">${etiqueta}</span>
    </div>
    <div style="font-size:28px;font-weight:900;color:${paleta.tinta};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${mensaje}</div>
  </div>`;
  return objeto(padre, html, ancho, alto, { sombra: 8, colorSombra: paleta.borde });
}

export function plantillaUiMovil({ capas, beat, paleta, sincro }) {
  const cfg = beat.datos || {};
  const escena = cfg.escenaPantalla || 'notificacion';
  const telefono = crearPropFabrica(
    capas.heroe,
    'smartphone',
    {
      tituloPantalla: cfg.tituloPantalla || 'AJUSTES',
      subtituloPantalla: cfg.subtituloPantalla || '',
    },
    paleta
  );

  const anillo = crearAnillo(capas.medio, { color: paleta.acento, grosor: 6 });

  if (escena === 'interruptor') {
    const lista = Array.isArray(cfg.interruptores) && cfg.interruptores.length > 0
      ? cfg.interruptores.slice(0, 3)
      : [{ etiqueta: 'PIN SIM', estadoFinal: true }];

    const items = lista.map((it, idx) => {
      const toggle = crearPropFabrica(capas.frente, 'interruptor', { etiqueta: '' }, paleta);
      const label = crearEtiquetaCapsula(capas.frente, it.etiqueta || `OPCIÓN ${idx + 1}`, {
        fondo: paleta.tinta,
        color: '#FFFFFF',
        borde: paleta.borde,
        fs: 19,
        anchoMax: 230,
      });
      const frac = 0.28 + idx * (0.44 / Math.max(1, lista.length));
      const tCambio = resolverTiempoEvento(it.dispararEn || cfg.dispararEn || { fraccion: frac }, {
        sincro,
        duracion: sincro.duracion,
        tBomba: sincro.tBomba,
        respaldoFraccion: frac,
      });
      const estadoFinal = it.estadoFinal !== false;
      return { toggle, label, tCambio, estadoFinal, y: 485 + idx * 104 };
    });

    return {
      actualizar(t) {
        aplicarEntradaDeclarativa(telefono, t, 0.05, {
          animacion: 'peso',
          x: 360,
          y: 570,
          escala: 1.06,
          ampRespirar: 3,
        });
        for (let i = 0; i < items.length; i += 1) {
          const it = items[i];
          const q = tramo(t, it.tCambio, it.tCambio + 0.24, ease.inOut);
          it.toggle.ponerEstado(it.estadoFinal ? q : 1 - q);
          aplicarEntradaDeclarativa(it.label, t, 0.14 + i * 0.1, {
            animacion: 'deslizar_izq',
            x: 245,
            y: it.y,
            escala: 0.92,
            respirar: false,
          });
          aplicarEntradaDeclarativa(it.toggle, t, 0.16 + i * 0.1, {
            animacion: 'deslizar_der',
            x: 470,
            y: it.y,
            escala: 0.68,
            respirar: false,
          });
        }
        const ultimo = items[items.length - 1];
        anillo.poner(t, ultimo.tCambio, { x: 470, y: ultimo.y, r0: 24, r1: 145, dur: 0.42, col: paleta.exito });
      },
    };
  }

  if (escena === 'boton_accion') {
    const btnCfg = cfg.boton || {};
    const boton = crearEtiquetaCapsula(capas.frente, btnCfg.texto || 'CONFIRMAR', {
      fondo: btnCfg.color || paleta.alerta,
      color: '#FFFFFF',
      borde: paleta.borde,
      fs: 28,
      anchoMax: 320,
    });
    const tToque = resolverTiempoEvento(btnCfg.dispararEn || cfg.dispararEn || { en: 'bomba' }, {
      sincro,
      duracion: sincro.duracion,
      tBomba: sincro.tBomba,
      respaldoFraccion: 0.56,
    });

    return {
      actualizar(t) {
        aplicarEntradaDeclarativa(telefono, t, 0.05, {
          animacion: 'peso',
          x: 360,
          y: 570,
          escala: 1.08,
          ampRespirar: 3.5,
        });
        const dt = t - tToque;
        const escalaToque = dt >= 0 && dt < 0.24 ? 1 - 0.14 * Math.sin((dt / 0.24) * Math.PI) : 1;
        aplicarEntradaDeclarativa(boton, t, 0.2, {
          animacion: 'escala',
          x: 360,
          y: 625,
          escala: escalaToque,
          ampRespirar: 2.5,
        });
        anillo.poner(t, tToque, { x: 360, y: 625, r0: 32, r1: 210, dur: 0.45, col: btnCfg.color || paleta.alerta });
      },
    };
  }

  // Escena `'notificacion'` (por defecto)
  const notifCfg = cfg.notificacion || {};
  const notif = crearTarjetaNotificacion(capas.frente, {
    remitente: notifCfg.remitente || 'ALERTA BANCO',
    mensaje: notifCfg.mensaje || 'Código SMS: 482 910',
    etiqueta: notifCfg.etiqueta || 'AHORA',
    paleta,
  });
  const tNotif = resolverTiempoEvento(notifCfg.dispararEn || cfg.dispararEn || { en: 'bomba' }, {
    sincro,
    duracion: sincro.duracion,
    tBomba: sincro.tBomba,
    respaldoFraccion: 0.48,
  });

  return {
    actualizar(t) {
      aplicarEntradaDeclarativa(telefono, t, 0.05, {
        animacion: 'peso',
        x: 360,
        y: 575,
        escala: 1.06,
        ampRespirar: 3.5,
      });

      const qN = llegadaConPeso(tramo(t, tNotif - 0.06, tNotif + 0.3, ease.lineal), 0.16);
      const opN = tramo(t, tNotif - 0.06, tNotif + 0.04, ease.out);
      if (opN > 0.002) {
        notif.poner({
          x: 360,
          y: mezcla(320, 495, qN) + respirarSutil(t, 2.4, 3),
          s: 0.92 + 0.08 * qN,
          r: -1.5 + (t > tNotif ? Math.sin(t * 3.5) * 1.2 : 0),
          op: opN,
        });
      } else {
        notif.poner({ op: 0 });
      }
      anillo.poner(t, tNotif, { x: 360, y: 495, r0: 45, r1: 230, dur: 0.46, col: paleta.alerta });
    },
  };
}
