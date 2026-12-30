// Catálogo sin DOM del Laboratorio 2D (@libreria/laboratorio2d/catalogo.js).
// Lo importan tanto la librería como los scripts de Node (esquema, ritmo).
import { FICHAS } from '../personajes2d/index.js';
import { LUGARES, OBJETOS } from '../escenarios2d/index.js';

export const PLANTILLAS_LAB = Object.freeze(['objeto', 'dato', 'ficha', 'comparacion', 'mecanismo', 'particulas']);

/** Planos que compone cada plantilla (corte seco A→B y, si cabe, reencuadre C). */
export const PLANOS_POR_PLANTILLA_LAB = Object.freeze({
  objeto: 2,
  dato: 3,
  ficha: 3,
  comparacion: 3,
  mecanismo: 2,
  particulas: 2,
});

export const OBJETOS_LAB = Object.freeze([
  'celular',
  'tarjeta',
  'billetes',
  'moneda',
  'contrato',
  'caja_fuerte',
  'candado',
  'casa',
  'banco',
  'cronometro',
  'calendario',
  'reloj_arena',
  'balanza',
  'alcancia',
  'persona',
  'cadena',
  'lupa',
  'cajero_corte',
  'tapa',
  'ladron',
  'tarjeta_reverso',
  'bandeja',
  'foto',
  'contador',
  'engranajes',
  'termometro',
  'bateria',
  'cerebro',
  'tuberia',
  'auto',
  'avion',
  'cohete',
  'barco',
  'arbol',
  'perro',
  'gato',
  'planeta',
  'piramide',
  'corazon',
  'libro',
  'trofeo',
]);

export const FONDOS_LAB = Object.freeze(['noche', 'rejilla', 'profundo', 'papel']);
export const ACENTOS_NOMBRES_LAB = Object.freeze(['naranja', 'azul', 'ambar', 'lila', 'lima', 'verde']);
export const FIGURAS_LAB = Object.freeze(['circulo', 'casa', 'dolar', 'corazon', 'flecha_baja']);

/* ------------------------------------------------------------------------------------------
 * Director de plano secuencia (escenas/2): un solo mundo continuo para todo el video.
 * El modelo declara ACTORES y ACCIONES atadas a palabras de la voz; el motor coloca, encuadra
 * y mueve la cámara sin cortes (seguir, alejar, acercar, transformar).
 * ---------------------------------------------------------------------------------------- */
export const VERSION_ESCENAS_DIRECTOR = 'escenas/2';

/** La biblioteca 2D (personajes2d, escenarios2d) por su nombre: lo nuevo que entre allí se puede pedir aquí sin tocar nada. */
export const PERSONAJE = Object.freeze({
  quien: Object.keys(FICHAS),
  hace: ['parado', 'camina', 'telefono', 'brazos_cruzados', 'manos_a_la_cabeza', 'senalar', 'explicar', 'dudar', 'celebrar', 'rechazar', 'aplaudir', 'sentado', 'estira', 'sentadilla', 'lagartija', 'abdominal', 'acostado', 'gatea'],
  gesto: ['calma', 'alegre', 'triste', 'enojo', 'susto', 'habla', 'duda', 'sorpresa', 'pensativo', 'picaro', 'cansado'],
  plano: ['cuerpo', 'cara'],
  mira: ['frente', 'izquierda', 'derecha'],
});
export const LUGAR = Object.freeze({ lugar: Object.keys(LUGARES), hora: ['amanecer', 'dia', 'atardecer', 'noche'], clima: ['despejado', 'nublado', 'lluvia', 'tormenta', 'nieve', 'niebla'], marco: ['tarjeta', 'lleno'] });
export const COSA = Object.freeze({ cosa: [...Object.keys(OBJETOS), 'billete', 'fajo', 'boligrafo', 'cinta_metrica'] });
/** Valores admitidos por campo en los actores de la biblioteca. */
export const VALORES_BIBLIOTECA = Object.freeze({ personaje: { ...PERSONAJE, al_accionar: [...PERSONAJE.gesto, ...PERSONAJE.hace] }, lugar: LUGAR, cosa: COSA });
export const OBLIGATORIO_BIBLIOTECA = Object.freeze({ personaje: 'quien', lugar: 'lugar', cosa: 'cosa' });

/** Tipos de actor y sus campos de datos permitidos. */
export const ACTORES_DIRECTOR = Object.freeze({
  objeto: ['objeto', 'texto', 'subtexto', 'valor', 'hasta', 'app', 'acento', 'acento2', 'tamano', 'mayor'],
  cifra: ['valor', 'desde', 'prefijo', 'sufijo', 'decimales', 'etiqueta', 'acento', 'tamano'],
  etiqueta: ['texto', 'acento', 'tamano'],
  titular: ['texto', 'resaltar', 'acento', 'tamano'],
  puntos: ['cantidad', 'maximo', 'forma', 'columnas', 'figura', 'acento', 'tamano'],
  pantalla: ['app', 'filas', 'acento', 'tamano'],
  cajero: ['app', 'filas', 'acento', 'tamano'],
  documento: ['titulo', 'subtitulo', 'filas', 'acento', 'tamano'],
  linea_tiempo: ['desde', 'hasta', 'paso', 'unidad', 'acento', 'tamano'],
  barra: ['valor', 'desde', 'maximo', 'prefijo', 'sufijo', 'etiqueta', 'figura', 'acento', 'tamano'],
  deslizador: ['izquierda', 'derecha', 'valor', 'etiqueta', 'acento', 'tamano'],
  personaje: ['quien', 'hace', 'gesto', 'al_accionar', 'plano', 'mira', 'peinado', 'lentes', 'acento', 'tamano'],
  lugar: ['lugar', 'hora', 'clima', 'marco', 'tamano'],
  cosa: ['cosa', 'tamano'],
});
export const TIPOS_ACTOR_DIRECTOR = Object.freeze(Object.keys(ACTORES_DIRECTOR));

/** Verbos: qué le pasa a un actor cuando se dice la palabra `en`. */
export const VERBOS_DIRECTOR = Object.freeze([
  'aparecer', // entra al mundo (con relación opcional a otro actor)
  'salir', // se va
  'mover', // se desplaza a una nueva relación con otro actor
  'transformar', // el actor se convierte en otro (`a`) en el mismo lugar: continuidad por forma
  'contar', // cifra/barra hasta `valor`
  'valor', // deslizador/barra a `valor`
  'marcar', // puntos: colorea `cantidad` puntos con el acento
  'sumar', // puntos: entran `cantidad` puntos
  'restar', // puntos: salen `cantidad` puntos
  'reorganizar', // puntos: cambian de `forma`
  'viajar', // puntos: `cantidad` puntos vuelan hasta el actor `a`
  'resaltar', // pulso + anillo
  'tachar', // raya de corrección sobre el actor
  'accionar', // acción propia del objeto (abrir, cerrar, contar...)
  'dibujar', // linea_tiempo: avanza hasta `valor` (o hasta el final)
  'conectar', // flecha con flujo desde el actor hasta `a` (con `texto` opcional)
  'crecer', // el actor crece (`factor`, por defecto 1,4): algo engorda, se agranda
  'encoger', // el actor se achica (`factor`, por defecto 0,7): algo pierde valor
  'sacudir', // temblor de alarma (golpe, error, susto)
  'tocar', // pantalla: un dedo toca la fila-botón `fila` (queda confirmado)
  'cambiar', // pantalla/documento: la fila `fila` pasa a `valor` (cuenta si es número)
  'subrayar', // pantalla/documento: marcador sobre la fila `fila` (la cámara se acerca a leerla)
  'mostrar', // pantalla/documento: aparece la fila oculta `fila` (mensaje que llega, línea nueva)
]);

/** Relaciones de colocación (sin coordenadas: el motor resuelve dónde). */
export const RELACIONES_DIRECTOR = Object.freeze(['junto_a', 'a_la_izquierda_de', 'debajo_de', 'encima_de', 'sobre', 'en_lugar_de']);

/** Formas de un grupo de puntos. */
export const FORMAS_PUNTOS = Object.freeze(['rejilla', 'fila', 'columna', 'barra', 'circulo', 'disperso']);

/** Tamaños relativos de actor. */
export const TAMANOS_DIRECTOR = Object.freeze({ chico: 0.6, normal: 1, grande: 1.5, gigante: 2.4 });

/** Intención de cámara opcional por acción (si falta, el motor decide). */
export const CAMARAS_DIRECTOR = Object.freeze(['auto', 'seguir', 'acercar', 'macro', 'inclinada', 'alejar', 'fija']);

/** Modos de subtítulo. */
export const SUBTITULOS_DIRECTOR = Object.freeze(['completos', 'ninguno']);
