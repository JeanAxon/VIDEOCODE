// Utilidad de limpieza y reinicio determinista de visibilidad entre beats (v2)
export function ocultarTodosLosProps(ctx) {
  const o = ctx.objetos;
  const lista = [
    o.arbolReloj,
    o.cajaRefrescos,
    o.panaderia,
    o.casaVecino,
    o.mesaCotidiana,
    o.colinaNieve,
    o.escenaPaciencia,
    o.buffett,
    o.tarjetasReglas,
    o.balanza,
    o.chocolateria1972,
    o.siluetasEspejo,
    o.periodico2008,
    o.burbujaPuntocom,
    o.calendario11,
    o.fxFormulas,
    o.fxChispas,
    o.fxNubes,
    o.fxOndas,
    o.fxNieve,
    o.fxLluvia,
  ];
  for (const item of lista) {
    if (item && item.grupo) item.grupo.visible = false;
  }
  ctx.hud.limpiarEtiquetas3D();
  // Ocultar titular estándar del HUD base para usar la capa editorial v2 de alto contraste
  if (ctx.hud && ctx.hud.ocultarTitular) {
    ctx.hud.ocultarTitular();
  }
  if (o.editorial && o.editorial.reiniciarOverlays) {
    o.editorial.reiniciarOverlays();
  }
}
