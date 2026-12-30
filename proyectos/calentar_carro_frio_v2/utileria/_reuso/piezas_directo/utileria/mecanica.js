// Mecánica de la librería: motor que se abre, carro de taller, humo por avería, fugas, tablero, herramientas y taller. Se corrige en `libreria/mecanica3d/`, no aquí.
//   Medidas reales en metros. Opciones y secuencias (cambiar llanta, humo en el motor, pintar) en libreria/mecanica3d/GUIA.md.
import * as K from '@libreria/mecanica3d/index.js';

/** Motor de cuatro cilindros: poner({ giro, corte, explotar, varilla, correa }); con corte: 1 se ven pistones, válvulas y los cuatro tiempos. familia: motor */
export function crearMotorCarro(o = {}) { return K.crearMotor(o); }
/** Motor abierto por la mitad, tipo museo, con sus cuatro tiempos en color. familia: motor */
export function crearMotorAbierto(o = {}) { const m = K.crearMotor(o); m.poner({ corte: 1, giro: 0.7 }); return m; }
/** Carro de taller: vano del motor completo, cambio de llanta y pintura por capas. poner({ carro, vano, llanta, pintura }). familia: carro de taller */
export function crearCarroTaller(o = {}) { const c = K.crearCarroTaller(o); c.poner({ carro: { cofre: 1 } }); return c; }
/** Humo de avería: tipo vapor, blanco, azul, negro o gris. poner(t, { en, hacia, fuerza }). familia: humo */
export function crearHumoAveria(o = {}) { return K.crearHumoAveria(o); }
/** Niebla de pintura de una pistola o aerosol. poner(t, { en, hacia, fuerza }). familia: rocío */
export function crearRocio(o = {}) { return K.crearRocio(o); }
/** Gotera con charco: aceite, refrigerante, agua, frenos, transmision o gasolina. poner(t, { en, desde }). familia: fuga */
export function crearFuga(o = {}) { return K.crearFuga(o); }
/** Tablero del carro con temperatura, revoluciones y testigos encendidos. poner({ temperatura, rpm, testigos }). familia: tablero */
export function crearTableroAvisos(o = {}) { return K.crearTableroAvisos(o); }
/** Gato de tijera. poner({ alto }). familia: gato mecánico */
export function crearGatoTijera(o = {}) { return K.crearGatoTijera(o); }
/** Llave de cruz para las tuercas de la rueda. familia: llave de cruz */
export function crearLlaveCruz(o = {}) { return K.crearLlaveCruz(o); }
/** Llave combinada de boca y estrella. familia: llave inglesa */
export function crearLlaveFija(o = {}) { return K.crearLlaveFija(o); }
/** Matraca con dado y extensión. familia: matraca */
export function crearMatraca(o = {}) { return K.crearMatraca(o); }
/** Destornillador de cruz o plano. familia: destornillador */
export function crearDestornillador(o = {}) { return K.crearDestornillador(o); }
/** Alicate. poner({ abre }). familia: alicate */
export function crearAlicate(o = {}) { return K.crearAlicate(o); }
/** Torre de seguridad que sostiene el carro levantado. familia: torre */
export function crearTorre(o = {}) { return K.crearTorre(o); }
/** Triángulo de seguridad reflectante. familia: triángulo */
export function crearTriangulo(o = {}) { return K.crearTriangulo(o); }
/** Extintor de polvo. poner({ palanca }). familia: extintor */
export function crearExtintor(o = {}) { return K.crearExtintor(o); }
/** Cables para pasar corriente entre baterías. poner({ de, a, cuelga }). familia: cables de batería */
export function crearCablesCorriente(o = {}) { return K.crearCablesCorriente(o); }
/** Bidón de aceite de motor. familia: aceite de motor */
export function crearBidonAceite(o = {}) { return K.crearBidonAceite(o); }
/** Bidón de refrigerante. familia: refrigerante */
export function crearRefrigerante(o = {}) { return K.crearRefrigerante(o); }
/** Embudo. familia: embudo */
export function crearEmbudo(o = {}) { return K.crearEmbudo(o); }
/** Bandeja de aceite usado. poner({ lleno }). familia: bandeja */
export function crearBandejaAceite(o = {}) { return K.crearBandejaAceite(o); }
/** Caja de herramientas. poner({ abre }). familia: caja de herramientas */
export function crearCajaHerramientas(o = {}) { return K.crearCajaHerramientas(o); }
/** Compresor de aire con manguera. familia: compresor */
export function crearCompresor(o = {}) { return K.crearCompresor(o); }
/** Medidor de presión de llantas. poner({ psi }). familia: manómetro */
export function crearManometro(o = {}) { return K.crearManometro(o); }
/** Pistola de pintar carros. poner({ gatillo }). familia: pistola de pintura */
export function crearPistolaPintura(o = {}) { return K.crearPistolaPintura(o); }
/** Taco con lija. familia: lija */
export function crearTacoLija(o = {}) { return K.crearTacoLija(o); }
/** Espátula con masilla. familia: espátula */
export function crearEspatula(o = {}) { return K.crearEspatula(o); }
/** Lata de pintura en aerosol. familia: aerosol */
export function crearAerosol(o = {}) { return K.crearAerosol(o); }
/** Bujía. poner({ estado }): nueva, gastada o aceitada. familia: bujía */
export function crearBujia(o = {}) { return K.crearBujia(o); }
/** Taller mecánico con banco, tablero de herramientas y llantas. familia: taller */
export function crearTallerMecanico(o = {}) { return K.crearTaller(o); }
/** Elevador de dos columnas. poner({ alto }). familia: elevador */
export function crearElevadorAutos(o = {}) { return K.crearElevador(o); }
/** Pila de llantas usadas. familia: llantas */
export function crearPilaLlantas(o = {}) { return K.crearPilaLlantas(o); }
