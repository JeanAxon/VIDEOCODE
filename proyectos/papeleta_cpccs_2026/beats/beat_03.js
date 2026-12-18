// Beat 03 — Memes virales ("ganar tu propia rifa") y ola de votos nulos/en blanco.
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { reiniciarEscena } from '../utileria/estadoEscena.js';

export const beat03 = {
  id: 'beat_03',
  duracion: 6.1,
  actualizar(ctx, tLocal, progreso) {
    reiniciarEscena(ctx);
    ctx.configurarEntorno({ preset: 'estudio_claro', fondoHex: 0xf4d2ae, mostrarCesped: false });

    const { diorama, selloNulo, lluviaPapeletas, visorMemes } = ctx.objetos;
    diorama.grupo.visible = true;
    lluviaPapeletas.malla.visible = true;
    lluviaPapeletas.actualizar(progreso * 3.1 + 1.2);

    selloNulo.grupo.visible = true;
    const pSello = progresoTramo(progreso, 0.54, 0.8, easing.easeOutBounce);
    selloNulo.grupo.position.set(1.65, mezclar(1.5, 0.08, pSello), 0.7);
    selloNulo.grupo.rotation.set(0, -0.35, 0);

    // 1) Meme La Posta ("Yo ganando la rifa...") — tramo 0.04..0.58
    visorMemes.animarTarjetaEnTramo('meme_rifa', progreso, 0.04, 0.58, {
      x: 350,
      y: 635,
      ancho: 470,
      alto: 600,
      rotacionDeg: 2.2,
      ajuste: 'cover',
      focoY: 55,
      mostrarEtiqueta: false,
      zOrden: 2,
    });

    // 2) Foto real de papeleta anulada con X — tramo 0.48..0.99
    visorMemes.animarTarjetaEnTramo('papeleta_anulada', progreso, 0.48, 0.99, {
      x: 365,
      y: 625,
      ancho: 560,
      alto: 440,
      rotacionDeg: -1.6,
      zoomImagen: 1.05,
      colorBorde: '#e5392e',
      etiqueta: 'OLA DE VOTOS NULOS Y EN BLANCO',
      sello: 'NULO',
      colorSello: '#e5392e',
      zOrden: 3,
    });

    ctx.camaraRig.posicion.set(3.8, 4.4, 5.9);
    ctx.camaraRig.objetivo.set(0, 1.25, 0);
    ctx.camaraRig.zoom = 1.04;
    ctx.camaraRig.derivaSutil(ctx.tGlobal, 0.85);
    ctx.camaraRig.aplicar();

    ctx.hud.mostrarTitularPop('MEMES Y VOTOS NULOS', 'negro', tLocal, 0.12);
  },
};
