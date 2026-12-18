// Utilidad determinista para reiniciar la visibilidad de todos los módulos de escena en cada beat.

export function reiniciarEscena(ctx) {
  ctx.hud.limpiarEtiquetas3D();
  const obj = ctx.objetos;

  if (obj.visorMemes) obj.visorMemes.ocultarTodo();

  const gruposOpcionales = [
    obj.diorama?.grupo,
    obj.urna?.grupo,
    obj.papeleta3D?.grupo,
    obj.selloTrampa?.grupo,
    obj.selloNulo?.grupo,
    obj.matriz40?.grupo,
    obj.mazoTCE?.grupo,
    obj.barrasCPCCS?.grupo,
    obj.escenaBio?.grupo,
    obj.diplomas?.grupo,
    obj.lineaTiempo?.grupo,
    obj.libroCodigo?.grupo,
    obj.balanza?.grupo,
    obj.diagramaSuplente?.grupo,
    obj.flechaA?.grupo,
    obj.flechaB?.grupo,
    obj.polvoCentro?.grupo,
    obj.lluviaPapeletas?.malla,
  ];

  for (const g of gruposOpcionales) {
    if (g) g.visible = false;
  }
}
