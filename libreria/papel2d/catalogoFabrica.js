// Catálogo puro compartido del Modo Fábrica (@libreria/papel2d/catalogoFabrica.js).
// Sin dependencias de DOM (`document`/`window`): importable tanto en Vite como en Node CLI.

export const VERSION_ESQUEMA_ESCENAS = 'escenas/1';
export const VERSION_FABRICA_PAPEL2D = '1.3.0';

export const MOTORES_DECLARATIVOS = Object.freeze([
  'papel2d',
  'editorial2d',
  'estudio3d',
]);

export const MOTORES_ACTIVOS = Object.freeze(['papel2d']);

/** Catálogo completo de 11 plantillas declarativas + `custom` en Modo Fábrica `papel2d`. */
export const PLANTILLAS_PAPEL2D = Object.freeze([
  'portada_gancho',
  'documento_sello',
  'cadena_pasos',
  'mito_tachado',
  'cierre_resumen',
  'paso_candado',
  'balanza_debate',
  'mapa_pines',
  'medidor_impacto',
  'ui_movil',
  'escena_editorial',
  // Planos maestros (fase 2): composición a sangre resuelta por el motor (planosMaestros.js)
  'situacion_cercana',
  'objeto_heroe',
  'dos_personas',
  'comparacion',
  'dato_grande',
  'lugar',
  'custom',
]);

/** Plantillas que son planos maestros (componerEscenaCine, 2 planos con corte, franja de subtítulo reservada). */
export const PLANOS_MAESTROS_PAPEL2D = Object.freeze(['situacion_cercana', 'objeto_heroe', 'dos_personas', 'comparacion', 'dato_grande', 'lugar']);

/** Plantillas clásicas que ya no se aceptan en proyectos nuevos (componen sobre fondo plano/pizarra). */
export const PLANTILLAS_CLASICAS_PAPEL2D = Object.freeze([
  'portada_gancho', 'documento_sello', 'cadena_pasos', 'mito_tachado', 'cierre_resumen',
  'paso_candado', 'balanza_debate', 'mapa_pines', 'medidor_impacto', 'ui_movil', 'escena_editorial',
]);

export const ESCENARIOS_PLANO_MAESTRO = Object.freeze(['sala', 'oficina', 'calle', 'tienda', 'clinica', 'carretera']);

export const ACCIONES_PLANO_MAESTRO = Object.freeze(['reaccionar', 'hablar', 'senalar', 'pensar', 'celebrar', 'frustrarse']);

export const PROPS_PLANO_MAESTRO = Object.freeze([
  'celular_pro', 'laptop_pro', 'auto_urbano', 'casa_moderna', 'contrato_legal', 'billetera_monedas',
  'llave_casa', 'caja_paquete', 'bolsa_compras', 'reloj_pared', 'semaforo', 'pastilla_salud',
]);

/** Objetos que se pueden sostener con las manos (vista subjetiva de `objeto_heroe`). */
export const PROPS_DE_MANO_PLANO = Object.freeze([
  'celular_pro', 'billetera_monedas', 'llave_casa', 'contrato_legal', 'pastilla_salud', 'caja_paquete', 'bolsa_compras',
]);

/** Franja vertical (px) del subtítulo: copia de reglas/limites_duros.json → zonas.subtitulos (fuente única). */
export const FRANJA_SUBTITULO_PLANO = Object.freeze({ yMin: 872, yMax: 960 });

/** Todas las plantillas de Fase 2 ya fueron promovidas a `PLANTILLAS_PAPEL2D`. */
export const PLANTILLAS_RESERVADAS_F2 = Object.freeze([]);

/** Presets deterministas de fondos ambientales de 4 capas. */
export const FONDOS_AMBIENTALES = Object.freeze([
  'estudio_limpio',
  'rejilla_tecnica',
  'papel_editorial',
  'alerta_nocturna',
]);

/**
 * Mapa de 27 props declarativos:
 * - 12 existentes en `libreria/papel2d/componentes.js`
 * - 3 ligeros propios de Fase 1 (`escudo`, `enchufe`, `alerta`)
 * - 12 paramétricos/animables en `libreria/papel2d/propsFabrica.js`
 */
export const PROPS_FABRICA = Object.freeze({
  // 12 props base de componentes.js
  silueta: Object.freeze({ origen: 'componentes', fabrica: 'crearSilueta', ancho: 136, alto: 240 }),
  billete: Object.freeze({ origen: 'componentes', fabrica: 'crearBillete', ancho: 220, alto: 110 }),
  ticket: Object.freeze({ origen: 'componentes', fabrica: 'crearTicket', ancho: 520, alto: 150 }),
  candado: Object.freeze({ origen: 'componentes', fabrica: 'crearCandado', ancho: 200, alto: 250 }),
  documento: Object.freeze({ origen: 'componentes', fabrica: 'crearDocumento', ancho: 260, alto: 316 }),
  barra_limite: Object.freeze({ origen: 'componentes', fabrica: 'crearBarraLimite', ancho: 180, alto: 320 }),
  sello: Object.freeze({ origen: 'componentes', fabrica: 'crearSelloCircular', ancho: 360, alto: 126 }),
  calendario: Object.freeze({ origen: 'componentes', fabrica: 'crearCalendario', ancho: 240, alto: 260 }),
  reloj_arena: Object.freeze({ origen: 'componentes', fabrica: 'crearRelojArena', ancho: 220, alto: 310 }),
  lupa: Object.freeze({ origen: 'componentes', fabrica: 'crearLupa', ancho: 220, alto: 220 }),
  barra_busqueda: Object.freeze({ origen: 'componentes', fabrica: 'crearBarraBusqueda', ancho: 580, alto: 86 }),
  pin: Object.freeze({ origen: 'componentes', fabrica: 'crearPin', ancho: 68, alto: 88 }),
  // 3 props ligeros de Fase 1
  escudo: Object.freeze({ origen: 'fabrica', fabrica: 'crearEscudo', ancho: 220, alto: 250 }),
  enchufe: Object.freeze({ origen: 'fabrica', fabrica: 'crearEnchufe', ancho: 200, alto: 210 }),
  alerta: Object.freeze({ origen: 'fabrica', fabrica: 'crearAlertaTriangulo', ancho: 220, alto: 200 }),
  // 12 props paramétricos/animables de Fase 2 (propsFabrica.js)
  smartphone: Object.freeze({ origen: 'propsFabrica', fabrica: 'crearSmartphone', ancho: 270, alto: 480 }),
  banco_edificio: Object.freeze({ origen: 'propsFabrica', fabrica: 'crearBancoEdificio', ancho: 340, alto: 290 }),
  balanza: Object.freeze({ origen: 'propsFabrica', fabrica: 'crearBalanza', ancho: 440, alto: 320 }),
  mapa_america: Object.freeze({ origen: 'propsFabrica', fabrica: 'crearMapaAmerica', ancho: 420, alto: 480 }),
  cronometro: Object.freeze({ origen: 'propsFabrica', fabrica: 'crearCronometro', ancho: 260, alto: 300 }),
  velocimetro: Object.freeze({ origen: 'propsFabrica', fabrica: 'crearVelocimetro', ancho: 380, alto: 250 }),
  interruptor: Object.freeze({ origen: 'propsFabrica', fabrica: 'crearInterruptor', ancho: 220, alto: 96 }),
  tarjeta_banco: Object.freeze({ origen: 'propsFabrica', fabrica: 'crearTarjetaBanco', ancho: 340, alto: 215 }),
  nevera: Object.freeze({ origen: 'propsFabrica', fabrica: 'crearNevera', ancho: 230, alto: 380 }),
  regleta: Object.freeze({ origen: 'propsFabrica', fabrica: 'crearRegleta', ancho: 360, alto: 120 }),
  rayo_energia: Object.freeze({ origen: 'propsFabrica', fabrica: 'crearRayoEnergia', ancho: 180, alto: 240 }),
  candado_articulado: Object.freeze({ origen: 'propsFabrica', fabrica: 'crearCandadoArticulado', ancho: 220, alto: 270 }),
});

export const NOMBRES_PROPS_FABRICA = Object.freeze(Object.keys(PROPS_FABRICA));

export const ANIMACIONES_ENTRADA = Object.freeze([
  'peso',
  'escala',
  'deslizar_izq',
  'deslizar_der',
  'subir',
  'aparecer',
]);

/** Transiciones permitidas en `escenas/1` (`X5` está explícitamente prohibida). */
export const TRANSICIONES_PERMITIDAS = Object.freeze([
  'X1',
  'X2',
  'X3',
  'X4',
  'X6',
  'X6_INICIAL',
  null,
]);

export const MOMENTOS_NOMBRADOS = Object.freeze([
  'inicio',
  'bomba',
  'medio',
  'final',
]);

export const MODOS_MITO_TACHADO = Object.freeze([
  'tachon_x',
  'cortina_bloqueo',
]);

export const MODOS_BALANZA = Object.freeze([
  'balanza',
  'dos_columnas',
]);

export const INCLINACIONES_BALANZA = Object.freeze([
  'izquierda',
  'derecha',
  'equilibrio',
]);

export const TIPOS_MEDIDOR = Object.freeze([
  'odometro',
  'velocimetro',
  'cronometro',
]);

export const ESCENAS_UI_MOVIL = Object.freeze([
  'notificacion',
  'interruptor',
  'boton_accion',
]);

export const REGIONES_MAPA = Object.freeze([
  'eeuu',
  'mexico',
  'centroamerica',
  'colombia',
  'ecuador',
  'argentina',
  'latam',
]);

export const ACCIONES_CANDADO = Object.freeze([
  'abrir',
  'cerrar',
]);

export const TONOS_BOMBA = Object.freeze([
  'exito',
  'alerta',
  'acento',
  'oscuro',
]);

// --- Constantes de validación para Escenas Vivas (`escena_editorial` + cámara viva) ---
export const AMBIENTES_FABRICA = Object.freeze([
  'parque_dia',
  'calle_tarde',
  'interior_calido',
  'banco_oficina',
  'interior_noche',
]);

export const PRESETS_PERSONAJE_FABRICA = Object.freeze([
  'chica_editorial',
  'hombre_casual',
  'nino_casual',
  'ejecutivo_banco',
  'adulto_mayor',
]);

export const ACCIONES_PERSONAJE_FABRICA = Object.freeze([
  'caminar',
  'parado',
  'sentado',
  'saludar',
  'senalar',
  'firmar',
  'pensando',
  'mirar_celular',
  'hablar_gesto',
  'entregar',
]);

export const EXPRESIONES_PERSONAJE_FABRICA = Object.freeze([
  'alegre',
  'neutral',
  'sorpresa',
  'seria',
]);

export const PROPS_EDITORIAL_FABRICA = Object.freeze([
  'mesa',
  'silla',
  'mostrador',
  'casa',
  'arbol',
  'laptop',
]);

export const PROPS_MANO_FABRICA = Object.freeze([
  'documento',
  'celular',
  'carpeta',
  'llave',
  'billete',
]);

export const PLANOS_EDITORIAL_FABRICA = Object.freeze([
  'plano_general',
  'plano_americano',
  'plano_medio',
  'primer_plano',
]);

export const ATMOSFERAS_EDITORIAL_FABRICA = Object.freeze([
  'neutro',
  'calido',
  'atardecer',
  'tension',
  'frio',
]);

export const BARRIDOS_FRENTE_FABRICA = Object.freeze([
  'ninguno',
  'marco',
  'poste',
  'tronco',
]);

export const PRESETS_CAMARA_FABRICA = Object.freeze([
  'impulso',
  'acercamiento',
  'alejamiento',
  'dramatico',
  'fijo',
]);
