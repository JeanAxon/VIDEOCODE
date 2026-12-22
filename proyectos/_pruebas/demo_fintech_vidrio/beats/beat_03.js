import { crearGloboRutas3D, crearTitularBrilloMetalicoDOM } from '@libreria/estudioFintech.js';
import { crearEnjambreFisico3D, crearEstelaLuminosa3D } from '@libreria/vfxMovimiento.js';
import { aplicarActitudCamara, calcularActitudOrganica } from '@motor/camaraPlanos.js';

let estado = null;

function asegurar(ctx) {
  if (estado) return estado;
  const globo = crearGloboRutas3D({
    radio: 1.95,
    origenLatLon: [-0.1807, -78.4678],
    destinoLatLon: [40.4168, -3.7038],
    alturaArco: 0.78,
  });
  globo.grupo.position.set(0, -0.35, 0);
  globo.grupo.visible = false;
  ctx.escena.add(globo.grupo);

  const estela = crearEstelaLuminosa3D({ segmentos: 36, anchoCinta: 0.22, ventanaSeg: 0.35 });
  estela.malla.position.copy(globo.grupo.position);
  estela.malla.visible = false;
  ctx.escena.add(estela.malla);

  const enjambre = crearEnjambreFisico3D({
    cantidad: 280,
    forma: 'esfera',
    radioEsfera: 2.35,
    duracion: 2.0,
    tLiberar: 1.25,
    tamParticula: 0.048,
  });
  enjambre.malla.position.copy(globo.grupo.position);
  enjambre.malla.visible = false;
  ctx.escena.add(enjambre.malla);

  const overlay = document.createElement('div');
  Object.assign(overlay.style, {
    position: 'absolute',
    inset: '0',
    display: 'none',
    flexDirection: 'column',
    alignItems: 'center',
    paddingTop: '112px',
    pointerEvents: 'none',
    zIndex: '40',
  });
  const titular = crearTitularBrilloMetalicoDOM('SIN FRONTERAS', { tamPx: 62 });
  overlay.appendChild(titular.elemento);
  document.getElementById('app')?.appendChild(overlay);

  estado = { globo, estela, enjambre, overlay, titular };
  return estado;
}

export const beat03 = {
  id: 'beat_03',
  duracion: 2.0,
  entrar(ctx) {
    const e = asegurar(ctx);
    e.globo.grupo.visible = true;
    e.estela.malla.visible = true;
    e.enjambre.malla.visible = true;
    e.overlay.style.display = 'flex';
  },
  actualizar(ctx, tLocal, progreso) {
    window.__DEMO_OCULTAR_TODOS__?.('beat_03');
    const e = asegurar(ctx);
    e.globo.grupo.visible = true;
    e.estela.malla.visible = true;
    e.enjambre.malla.visible = true;
    e.overlay.style.display = 'flex';

    e.globo.grupo.rotation.y = 1.15 + progreso * 0.55;
    e.globo.actualizar(progreso, tLocal);

    e.estela.malla.rotation.copy(e.globo.grupo.rotation);
    e.estela.actualizar(
      tLocal,
      (tp) => e.globo.puntoEnRuta(Math.max(0, Math.min(1, tp / 2.0))),
      0.95
    );
    e.enjambre.actualizar(tLocal);

    ctx.camara.position.set(0, 0.3, 9.2 - progreso * 0.8);
    ctx.camara.lookAt(0, -0.3, 0);
    aplicarActitudCamara(ctx.camara, calcularActitudOrganica(tLocal, { amplitudPx: 12, rollGrados: 0.6 }), 8.8);

    e.titular.actualizar(tLocal, 0.08);
  },
  salir() {
    if (!estado) return;
    estado.globo.grupo.visible = false;
    estado.estela.malla.visible = false;
    estado.enjambre.malla.visible = false;
    estado.overlay.style.display = 'none';
  },
};
