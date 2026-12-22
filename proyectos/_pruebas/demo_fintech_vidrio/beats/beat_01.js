import * as THREE from 'three';
import {
  crearAbanicoTarjetas3D,
  crearIluminacionDinamica,
  crearTitularBrilloMetalicoDOM,
} from '@libreria/estudioFintech.js';
import { aplicarActitudCamara, calcularActitudOrganica } from '@motor/camaraPlanos.js';

let estado = null;

function asegurar(ctx) {
  if (estado) return estado;
  const abanico = crearAbanicoTarjetas3D({ aperturaGrados: 26, separacionZ: 0.24 });
  abanico.grupo.position.set(0, -0.25, 0);
  ctx.escena.add(abanico.grupo);

  // Luz direccional suave que barre el ángulo sin crear "bombilla" circular quemada
  const luzBarrido = new THREE.DirectionalLight(0xeef6ff, 1.75);
  luzBarrido.position.set(-5.0, 4.0, 6.0);
  ctx.escena.add(luzBarrido);

  const ilum = crearIluminacionDinamica([
    [0.0, '#071022', '#68A4FF', '#F4F9FF', '#4FD1FF'],
    [2.0, '#0E1438', '#90B8FF', '#FFF1E6', '#FF613D'],
  ]);

  const overlay = document.createElement('div');
  Object.assign(overlay.style, {
    position: 'absolute',
    inset: '0',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    paddingTop: '112px',
    pointerEvents: 'none',
    zIndex: '40',
  });
  const titular = crearTitularBrilloMetalicoDOM('FINTECH VIDRIO LÍQUIDO', { tamPx: 56 });
  overlay.appendChild(titular.elemento);
  document.getElementById('app')?.appendChild(overlay);

  estado = { abanico, luzBarrido, ilum, overlay, titular };
  return estado;
}

export const beat01 = {
  id: 'beat_01',
  duracion: 2.0,
  entrar(ctx) {
    const e = asegurar(ctx);
    e.abanico.grupo.visible = true;
    e.overlay.style.display = 'flex';
  },
  actualizar(ctx, tLocal, progreso) {
    window.__DEMO_OCULTAR_TODOS__?.('beat_01');
    const e = asegurar(ctx);
    e.abanico.grupo.visible = true;
    e.luzBarrido.visible = true;
    e.overlay.style.display = 'flex';
    e.abanico.animar(Math.min(1, progreso * 1.25), tLocal);
    e.luzBarrido.position.set(-5.5 + progreso * 11.0, 4.2 - Math.sin(progreso * Math.PI) * 1.4, 6.0);
    e.ilum.aplicarABase(window.__VIDEOCODE_BASE__, tLocal);

    ctx.camara.position.set(0, 0.15, 10.6 - progreso * 0.8);
    ctx.camara.lookAt(0, -0.2, 0);
    aplicarActitudCamara(ctx.camara, calcularActitudOrganica(tLocal, { amplitudPx: 14, rollGrados: 0.7 }), 10.0);

    e.titular.actualizar(tLocal, 0.05);
  },
  salir() {
    if (!estado) return;
    estado.abanico.grupo.visible = false;
    estado.luzBarrido.visible = false;
    estado.overlay.style.display = 'none';
  },
};
