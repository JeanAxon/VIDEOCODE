// Objetos de uso diario de la librería: computadora, tele, mesas, sillas, luces, baño y cocina. Se corrigen en `libreria/objetos3d/`, no aquí.
//   Miden lo real en metros, con el frente hacia +Z. `poner({ ... })` da su estado completo; opciones y pantallas en libreria/objetos3d/GUIA.md.
import { crearObjeto, crearPuestoPC as puesto } from '@libreria/objetos3d/index.js';

/** Computadora de escritorio (PC, torre, gabinete, ordenador) con tapa de cristal, ventiladores y piezas por dentro: poner({ encendido, abre, t }). familia: computadora */
export function crearPC(o = {}) { return crearObjeto('pc', o); }
/** Monitor de computadora (pantalla): crearMonitor({ pulgadas, pantalla: 'codigo' }); poner({ encendido, t }). familia: monitor */
export function crearMonitor(o = {}) { return crearObjeto('monitor', o); }
/** Teclado de computadora en español; cada tecla baja: poner({ teclea, tecla: 'a', t }); punto('f') para los dedos. familia: teclado */
export function crearTeclado(o = {}) { return crearObjeto('teclado', o); }
/** Ratón de computadora (mouse) con rueda: poner({ rueda }); punto('izquierdo'). familia: raton */
export function crearRaton(o = {}) { return crearObjeto('raton', o); }
/** Laptop (computadora portátil, notebook) que abre y cierra: poner({ abre, encendido, teclea, t }). familia: laptop */
export function crearLaptop(o = {}) { return crearObjeto('laptop', o); }
/** Celular (telefono, movil) a medida real: crearCelular({ pantalla: 'llamada' | 'mensaje' | 'deposito' }); poner({ encendido }). familia: celular */
export function crearCelular(o = {}) { return crearObjeto('celular', o); }
/** Tableta (tablet) de pie o acostada: crearTableta({ acostada, pantalla }); poner({ encendido }). familia: tableta */
export function crearTableta(o = {}) { return crearObjeto('tableta', o); }
/** Televisor (tele, televisión, tv) de mesa o de pared: crearTelevisor({ pulgadas, montaje: 'pared', pantalla: 'noticias' }); poner({ encendido, t }). familia: televisor */
export function crearTelevisor(o = {}) { return crearObjeto('tv', o); }
/** Control remoto de la tele (mando); punto('boton'). familia: control */
export function crearControlRemoto(o = {}) { return crearObjeto('control', o); }
/** Bocina (altavoz, parlante) de madera. familia: bocina */
export function crearBocina(o = {}) { return crearObjeto('bocina', o); }
/** Impresora que saca una hoja: poner({ imprime, encendido }). familia: impresora */
export function crearImpresora(o = {}) { return crearObjeto('impresora', o); }
/** Horno de microondas con puerta, plato que gira y reloj: poner({ abre, encendido, t }). familia: microondas */
export function crearMicroondas(o = {}) { return crearObjeto('microondas', o); }
/** Escritorio con computadora completa y silla: PC, monitor, teclado, ratón y lámpara; poner({ encendido, teclea, t }), sitio() para sentarse, punto('teclado.f'). familia: escritorio */
export function crearPuestoPC(o = {}) { return puesto(o); }
/** Escritorio (mesa de trabajo) de madera y metal: encima(objeto, x, z). familia: escritorio */
export function crearEscritorio(o = {}) { return crearObjeto('escritorio', o); }
/** Mesa rectangular de madera: crearMesaComedor({ ancho, fondo, alto }); encima(objeto, x, z). familia: mesa */
export function crearMesaComedor(o = {}) { return crearObjeto('mesa', o); }
/** Mesa redonda de un pie, de comedor o cafetería: encima(objeto, x, z). familia: mesa */
export function crearMesaRedonda(o = {}) { return crearObjeto('mesaRedonda', o); }
/** Silla de madera con cojín: poner({ aparta }), sitio() para sentarse. familia: silla */
export function crearSillaMadera(o = {}) { return crearObjeto('silla', o); }
/** Silla de oficina con ruedas y brazos: poner({ gira }), sitio() para sentarse. familia: silla */
export function crearSillaOficina(o = {}) { return crearObjeto('sillaOficina', o); }
/** Taburete (banco, banquillo) de barra: sitio() para sentarse. familia: taburete */
export function crearTaburete(o = {}) { return crearObjeto('taburete', o); }
/** Sofá de tres plazas con cojines: sitio() para sentarse. familia: sofa */
export function crearSofa(o = {}) { return crearObjeto('sofa', o); }
/** Sillón de una plaza: sitio() para sentarse. familia: sillon */
export function crearSillon(o = {}) { return crearObjeto('sillon', o); }
/** Foco (bombilla, bombillo) colgado del techo, o suelto: crearFoco({ largo, suelto }); poner({ encendido }) alumbra de verdad. familia: foco */
export function crearFoco(o = {}) { return crearObjeto('foco', o); }
/** Lámpara colgante de techo con campana: poner({ encendido }) alumbra de verdad. familia: lampara */
export function crearLamparaColgante(o = {}) { return crearObjeto('lamparaColgante', o); }
/** Plafón, luz de techo redonda: poner({ encendido }). familia: lampara */
export function crearPlafon(o = {}) { return crearObjeto('plafon', o); }
/** Tubo de luz fluorescente de techo: poner({ encendido }). familia: lampara */
export function crearTuboLuz(o = {}) { return crearObjeto('tuboLuz', o); }
/** Lámpara de mesa o de buró: poner({ encendido }) alumbra de verdad. familia: lampara */
export function crearLamparaMesa(o = {}) { return crearObjeto('lamparaMesa', o); }
/** Lámpara de pie de sala: poner({ encendido }). familia: lampara */
export function crearLamparaPie(o = {}) { return crearObjeto('lamparaPie', o); }
/** Lámpara de escritorio con brazo (flexo): poner({ encendido }). familia: lampara */
export function crearLamparaEscritorio(o = {}) { return crearObjeto('flexo', o); }
/** Apagador de luz de pared (interruptor): poner({ encendido }); punto('tecla'). familia: apagador */
export function crearApagador(o = {}) { return crearObjeto('apagador', o); }
/** Enchufe de pared (tomacorriente, contacto) con clavija: poner({ conecta }). familia: enchufe */
export function crearEnchufe(o = {}) { return crearObjeto('enchufe', o); }
/** Lavabo de pedestal (lavamanos) con llave que echa agua: poner({ agua, llena, t }). familia: lavabo */
export function crearLavaboPedestal(o = {}) { return crearObjeto('lavaboPedestal', o); }
/** Lavabo con mueble (lavamanos) y llave que echa agua: poner({ agua, t }). familia: lavabo */
export function crearLavaboMueble(o = {}) { return crearObjeto('lavabo', o); }
/** Inodoro (taza de baño, retrete, excusado) con tapa que abre: poner({ abre }), sitio() para sentarse. familia: inodoro */
export function crearInodoro(o = {}) { return crearObjeto('inodoro', o); }
/** Ducha (regadera) con mampara, muro de azulejo y agua que cae: poner({ agua, abre, t }). familia: ducha */
export function crearDucha(o = {}) { return crearObjeto('ducha', o); }
/** Tina de baño (bañera) que se llena: poner({ agua, llena, t }). familia: tina */
export function crearTina(o = {}) { return crearObjeto('tina', o); }
/** Refrigerador (refri, nevera) con comida dentro: poner({ abre, congelador }). familia: refrigerador */
export function crearRefrigerador(o = {}) { return crearObjeto('refri', o); }
/** Estufa (cocina) con horno, campana y alacenas: poner({ hornilla, abre, alacena, t }). familia: estufa */
export function crearEstufa(o = {}) { return crearObjeto('estufa', o); }
/** Fregadero de cocina con encimera y cajón: poner({ agua, cajon, t }). familia: fregadero */
export function crearFregadero(o = {}) { return crearObjeto('fregadero', o); }
/** Lavadora de ropa de carga frontal: poner({ abre, gira }). familia: lavadora */
export function crearLavadora(o = {}) { return crearObjeto('lavadora', o); }
/** Billete grande con su cantidad: crearBilleteTexto({ texto: '$900', color: 'verde' }). familia: billete */
export function crearBilleteTexto(o = {}) { return crearObjeto('billete', o); }
/** Tarjeta o cuenta de banco con texto y candado: crearTarjetaTexto({ texto: 'OTRA CUENTA', color }); poner({ bloquea }). familia: tarjeta */
export function crearTarjetaTexto(o = {}) { return crearObjeto('tarjeta', o); }
/** Placa con un nombre: crearPlacaNombre({ texto: 'TÚ', color }). familia: placa */
export function crearPlacaNombre(o = {}) { return crearObjeto('placa', o); }
/** Carpeta de investigación (expediente) con foto y sello: crearCarpetaExpediente({ texto, nombre, foto, sello }); poner({ sella }). familia: carpeta */
export function crearCarpetaExpediente(o = {}) { return crearObjeto('carpeta', o); }
/** Hoja escrita (denuncia, contrato, recibo): crearHojaTexto({ texto, lineas, firma }). familia: hoja */
export function crearHojaTexto(o = {}) { return crearObjeto('hoja', o); }
/** Frasco de ahorros con billetes y etiqueta: crearFrascoTexto({ texto: 'TUYO' }). familia: frasco */
export function crearFrascoTexto(o = {}) { return crearObjeto('frasco', o); }
