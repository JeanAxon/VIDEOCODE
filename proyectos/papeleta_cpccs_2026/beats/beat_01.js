// Beat 01 — Gancho: Una sola candidata en la papeleta naranja + foto real de la papeleta.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat01 = {
  id: 'beat_01',
  duracion: 4.6,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, urna, papeleta3D, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    urna.grupo.visible = true;
    papeleta3D.grupo.visible = true;
    papeleta3D.cruzGrupo.visible = false;

    // Urna centrada abajo, papeleta 3D emergiendo al inicio
    urna.grupo.position.set(0, 0, -0.3);
    urna.grupo.rotation.set(0, mezclar(-0.18, 0.12, progreso), 0);

    const pPap = progresoTramo(progreso, 0.04, 0.36, easing.easeOutBack);
    papeleta3D.grupo.position.set(0, mezclar(1.5, 2.55, pPap), 0.35);
    papeleta3D.grupo.rotation.set(-0.12, mezclar(-0.35, 0.1, pPap), 0);
    papeleta3D.grupo.scale.setScalar(Math.max(0.01, pPap));

    // Foto real de la papeleta naranja (tramo 0.28..0.98) con ligero zoom a P1
    const pZoom = progresoTramo(progreso, 0.45, 0.95, easing.easeInOutCubic);
    visorMemes.animarTarjetaEnTramo('papeleta_real', progreso, 0.26, 0.99, {
      x: 360,
      y: 625,
      ancho: 530,
      alto: 560,
      rotacionDeg: mezclar(-2.5, 0.8, pZoom),
      zoomImagen: mezclar(1.0, 1.24, pZoom),
      focoX: 54,
      focoY: 46,
      colorBorde: '#ea580c',
      etiqueta: 'PAPELETA REAL · CPCCS PUEBLOS',
      sello: 'SOLO 1',
      colorSello: '#ea580c',
    });

    visorMemes.mostrarFicha({
      titulo: '29 DE NOVIEMBRE · PAPELETA NARANJA',
      subtitulo: 'Casillero único P1: Martha Toapanta',
      colorAcento: '#ea580c',
      y: 1035,
      progreso: progresoTramo(progreso, 0.35, 0.62),
    });

    // Cámara 3/4 frontal con ligero acercamiento
    ctx.camaraRig.posicion.set(mezclar(4.8, 4.1, progreso), mezclar(5.2, 4.7, progreso), mezclar(6.4, 5.8, progreso));
    ctx.camaraRig.objetivo.set(0, 1.35, 0);
    ctx.camaraRig.zoom = mezclar(1.02, 1.1, progreso);
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('¿UNA SOLA CANDIDATA?', 'rojo', tLocal, 0.12);
  },
};
