import {
  crearCelularFintech3D,
  crearCursorFintechDOM,
  crearNotificacionVidrioDOM,
} from '@libreria/estudioFintech.js';
import { crearSplineC2, aplicarActitudCamara, calcularActitudOrganica } from '@motor/camaraPlanos.js';

const rutaCursor = crearSplineC2([
  [0.0, 560, 1020],
  [0.45, 420, 920],
  [0.75, 360, 880],
  [1.4, 360, 880],
  [2.0, 520, 960],
]);

let estado = null;

function asegurar(ctx) {
  if (estado) return estado;
  const celular = crearCelularFintech3D({
    pantalla: {
      tituloApp: 'VIDEOCODE PAY',
      saldo: '$ 14,820.00',
      destinatario: 'Envío instantáneo · €100',
      etiquetaAccion: 'Confirmar envío',
    },
  });
  celular.grupo.position.set(0, -0.15, 0);
  celular.grupo.visible = false;
  ctx.escena.add(celular.grupo);

  const overlay = document.createElement('div');
  Object.assign(overlay.style, {
    position: 'absolute',
    inset: '0',
    pointerEvents: 'none',
    zIndex: '40',
    display: 'none',
  });

  const notif = crearNotificacionVidrioDOM({
    app: 'VIDEOCODE PAY',
    tiempo: 'ahora',
    mensaje: 'Transferencia recibida',
    monto: '€ 100.00',
    anchoPx: 590,
  });
  notif.elemento.style.position = 'absolute';
  notif.elemento.style.left = '65px';
  notif.elemento.style.top = '128px';

  const cursor = crearCursorFintechDOM({ tamPx: 58 });
  overlay.append(notif.elemento, cursor.elemento);
  document.getElementById('app')?.appendChild(overlay);

  estado = { celular, overlay, notif, cursor };
  return estado;
}

export const beat02 = {
  id: 'beat_02',
  duracion: 2.0,
  entrar(ctx) {
    const e = asegurar(ctx);
    e.celular.grupo.visible = true;
    e.overlay.style.display = 'block';
  },
  actualizar(ctx, tLocal, progreso) {
    window.__DEMO_OCULTAR_TODOS__?.('beat_02');
    const e = asegurar(ctx);
    e.celular.grupo.visible = true;
    e.overlay.style.display = 'block';
    e.celular.grupo.rotation.y = -0.22 + progreso * 0.42;
    e.celular.grupo.rotation.x = 0.08 - progreso * 0.1;
    e.celular.actualizar(tLocal, [{ t: 0.72, x: 201, y: 720, intensidad: 0.85 }]);

    ctx.camara.position.set(0, 0.05, 8.6 - progreso * 0.5);
    ctx.camara.lookAt(0, -0.1, 0);
    aplicarActitudCamara(ctx.camara, calcularActitudOrganica(tLocal, { amplitudPx: 10, rollGrados: 0.5 }), 8.2);

    const [cx, cy] = rutaCursor(tLocal);
    const presion = tLocal >= 0.68 && tLocal <= 0.88 ? Math.sin(((tLocal - 0.68) / 0.2) * Math.PI) : 0;
    e.cursor.actualizar(cx, cy, presion, -8);
    e.notif.actualizar(tLocal, 0.92);
  },
  salir() {
    if (!estado) return;
    estado.celular.grupo.visible = false;
    estado.overlay.style.display = 'none';
  },
};
