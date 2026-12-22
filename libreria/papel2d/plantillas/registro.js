// Registro completo de 11 plantillas declarativas (@libreria/papel2d/plantillas/registro.js).
import { plantillaPortadaGancho } from './portadaGancho.js';
import { plantillaDocumentoSello } from './documentoSello.js';
import { plantillaCadenaPasos } from './cadenaPasos.js';
import { plantillaMitoTachado } from './mitoTachado.js';
import { plantillaCierreResumen } from './cierreResumen.js';
import { plantillaPasoCandado } from './pasoCandado.js';
import { plantillaBalanzaDebate } from './balanzaDebate.js';
import { plantillaMapaPines } from './mapaPines.js';
import { plantillaMedidorImpacto } from './medidorImpacto.js';
import { plantillaUiMovil } from './uiMovil.js';
import { plantillaEscenaEditorial } from './escenaEditorial.js';

export const REGISTRO_PLANTILLAS_PAPEL2D = Object.freeze({
  portada_gancho: plantillaPortadaGancho,
  documento_sello: plantillaDocumentoSello,
  cadena_pasos: plantillaCadenaPasos,
  mito_tachado: plantillaMitoTachado,
  cierre_resumen: plantillaCierreResumen,
  paso_candado: plantillaPasoCandado,
  balanza_debate: plantillaBalanzaDebate,
  mapa_pines: plantillaMapaPines,
  medidor_impacto: plantillaMedidorImpacto,
  ui_movil: plantillaUiMovil,
  escena_editorial: plantillaEscenaEditorial,
});

export function obtenerPlantillaPapel2D(nombre) {
  return REGISTRO_PLANTILLAS_PAPEL2D[nombre] || null;
}

export { resolverTiempoEvento, crearPropFabrica, aplicarEntradaDeclarativa } from './utilesPlantilla.js';
