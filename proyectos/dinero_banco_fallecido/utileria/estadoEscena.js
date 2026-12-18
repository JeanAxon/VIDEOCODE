// Reinicio determinista de visibilidad y transformaciones de toda la utilería.
// Se llama al inicio de cada beat para que ningún prop quede "pegado" del beat anterior
// (también al hacer scrub hacia atrás en el visor interactivo).

export function reiniciarEscena(ctx) {
  ctx.hud.limpiarEtiquetas3D();
  const obj = ctx.objetos;

  const escenaBanco = obj.escenaBanco;
  if (escenaBanco?.grupos) {
    for (const grupo of escenaBanco.grupos) {
      if (!grupo) continue;
      grupo.visible = false;
      grupo.scale.set(1, 1, 1);
    }
  }

  const edificio = escenaBanco?.edificio;
  if (edificio) {
    // Sin esto, el cartel "NO SE LO QUEDA" del beat 02 quedaba pegado en los beats siguientes.
    if (edificio.placaAviso) edificio.placaAviso.visible = false;
    if (edificio.brazos) {
      edificio.brazos.izquierdo.rotation.z = 0.5;
      edificio.brazos.derecho.rotation.z = -0.5;
    }
  }

  const boveda = escenaBanco?.boveda;
  if (boveda) {
    boveda.volante.rotation.z = 0;
    if (boveda.detalle) boveda.detalle.visible = true;
    if (boveda.letrero) boveda.letrero.visible = true;
  }

  const mesa = escenaBanco?.mesa;
  if (mesa) {
    if (mesa.selloFlotante) {
      mesa.selloFlotante.visible = false;
      mesa.selloFlotante.position.set(0.15, 1.7, 0.4);
      mesa.selloFlotante.rotation.set(0, 0, -0.16);
      mesa.selloFlotante.scale.setScalar(1);
    }
    if (mesa.sello) {
      mesa.sello.position.set(0.15, 1.2, 0.35);
      mesa.sello.rotation.set(0, 0, 0);
      mesa.sello.scale.setScalar(1);
    }
  }

  const familia = escenaBanco?.familia;
  if (familia) {
    if (familia.globo) {
      familia.globo.material.opacity = 1;
      familia.globo.position.set(0, 1.9, 0.2);
    }
    for (const figura of familia.figuras || []) {
      figura.scale.setScalar(1);
      figura.rotation.set(0, 0, 0);
      figura.position.y = 0;
    }
  }

  for (const puesto of escenaBanco?.fila?.puestos || []) puesto.figura.scale.setScalar(1);

  for (const hoja of escenaBanco?.documentos?.hojas || []) {
    hoja.visible = true;
    hoja.scale.setScalar(1);
    hoja.rotation.set(0, 0, 0);
  }

  for (const moneda of escenaBanco?.monedas?.grupo?.children || []) moneda.visible = true;

  if (escenaBanco?.checklist) escenaBanco.checklist.fijarEstado(0, 'normal');
  if (escenaBanco?.calendario?.fijarAnio) escenaBanco.calendario.fijarAnio(0);
  if (escenaBanco?.relojArena?.fijarArena) escenaBanco.relojArena.fijarArena(1, 0.1);

  if (escenaBanco?.prohibido?.etiqueta) escenaBanco.prohibido.etiqueta.position.set(0, -0.88, 0.1);
  if (escenaBanco?.prohibido?.grupo) escenaBanco.prohibido.grupo.rotation.set(0, 0, 0);

  if (escenaBanco?.signoPregunta) escenaBanco.signoPregunta.rotation.set(0, 0, 0);
  if (escenaBanco?.flujo?.grupo) escenaBanco.flujo.grupo.rotation.set(0, 0, 0);

  const tarjeta = obj.tarjeta;
  if (tarjeta?.grupo) {
    tarjeta.grupo.visible = false;
    tarjeta.grupo.position.set(0, 0, 0);
    tarjeta.grupo.rotation.set(0, 0, 0);
    tarjeta.grupo.scale.set(1, 1, 1);
    tarjeta.capaHielo.visible = false;
    tarjeta.capaHielo.material.opacity = 0;
    tarjeta.candado.visible = false;
    tarjeta.cartelBloqueo.visible = false;
    tarjeta.cartelDocumentos.visible = false;
    tarjeta.selloHerencia.visible = false;
    tarjeta.etiquetaEjemplo.visible = false;
  }

  const etiquetas = obj.etiquetas;
  if (etiquetas?.grupo) {
    etiquetas.grupo.visible = false;
    for (const placa of etiquetas.lista) {
      placa.visible = false;
      placa.position.set(0, 0, 0);
      placa.rotation.set(0, 0, 0);
      placa.scale.set(1, 1, 1);
      placa.material.opacity = 1;
    }
  }

  if (obj.flujo?.grupo) obj.flujo.grupo.visible = false;
  if (obj.flecha?.grupo) obj.flecha.grupo.visible = false;

  const fila = escenaBanco?.fila;
  if (fila?.alerta) fila.alerta.visible = false;

  const barras = escenaBanco?.barras;
  if (barras) {
    barras.pichincha.scale.y = 1;
    barras.guayaquil.scale.y = 1;
  }
}
