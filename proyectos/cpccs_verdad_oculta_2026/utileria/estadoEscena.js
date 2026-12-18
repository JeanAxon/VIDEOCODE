// Reinicio determinista de visibilidad de todos los props en cpccs_verdad_oculta_2026.

export function reiniciarEscena(ctx) {
  ctx.hud.limpiarEtiquetas3D();
  const obj = ctx.objetos;

  if (obj.tarjetas2d) obj.tarjetas2d.ocultarTodo();
  if (obj.fxVisual) obj.fxVisual.ocultarTodo();

  const grupos = [
    obj.diorama?.grupo,
    obj.martha?.grupo,
    obj.urna?.grupo,
    obj.papeleta3D?.grupo,
    obj.cheque3D?.grupo,
    obj.pilasSueldo?.grupo,
    obj.edificioCPCCS?.grupo,
    obj.libro2008?.grupo,
    obj.cincoPoderes?.grupo,
    obj.panelAutoridades?.grupo,
    obj.lineaGobiernos?.grupo,
    obj.papeletaRef2023?.grupo,
    obj.escudoCorte?.grupo,
    obj.expedienteCrisis?.grupo,
    obj.sillasLigaAzul?.grupo,
    obj.relojProrroga?.grupo,
    obj.matriz40?.grupo,
    obj.barrasUmbral?.grupo,
    obj.balanza?.grupo,
    obj.calendario2031?.grupo,
    obj.selloRojo?.grupo,
    obj.lluviaMonedas?.malla,
    obj.comparativa9SBU?.grupo,
    obj.pastelPresupuesto?.grupo,
    obj.redPoder?.grupo,
    obj.engranajesTrabados?.grupo,
    obj.rejasEscandalo?.grupo,
    obj.matriz100?.grupo,
  ];

  for (const g of grupos) {
    if (g) {
      g.visible = false;
      g.scale.set(1, 1, 1);
    }
  }
}
