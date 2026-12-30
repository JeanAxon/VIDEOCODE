// Lugares, objetos y efectos de Estudio 3D (libreria/estudio3d), a la mano en cualquier modo. Se corrigen allí, no aquí: esto es solo la puerta de entrada.
//   Los que se mueven traen `actualizar(t)`: se llama en cada fotograma con el segundo del plano.
import * as T from 'three';
import { crearArbolEstilizado, crearCarpaFeria3D, crearEscenario3D, crearNoria3D } from '@libreria/estudio3d/escenarios3d.js';
import { crearEfectosAtmosfera3D, crearEscenarioCalleUrbana3D, crearEscenarioOficina3D, crearEscenarioSalaHogar3D } from '@libreria/estudio3d/escenariosCotidianos3d.js';
import { crearLetrero3D, crearPropEscena3D, crearVehiculo3D } from '@libreria/estudio3d/props3d.js';
import { crearConfeti3D, crearExplosionHongo3D, crearLineasAccion3D, crearNubeHumo3D, crearSistemaChispas3D } from '@libreria/estudio3d/vfx3d.js';
import { crearAguaCorriente3D, crearBandadaPajaros3D, crearCicloSolar3D, crearNubes3D, crearPerro3D, crearViento3D } from '@libreria/estudio3d/mundoVivo3d.js';

/** Oficina con piso de madera, muebles y polvo en la luz: crearOficina({ semilla }).actualizar(t). familia: oficina */
export function crearOficina(o = {}) { return crearEscenarioOficina3D(o); }
/** Sala de casa con piso de madera y muebles: crearSalaHogar({ semilla }).actualizar(t). familia: sala */
export function crearSalaHogar(o = {}) { return crearEscenarioSalaHogar3D(o); }
/** Calle de ciudad con fachadas y paso peatonal: crearCalleUrbana({ modo: 'dia' | 'tarde' | 'noche' }).actualizar(t). familia: calle */
export function crearCalleUrbana(o = {}) { return crearEscenarioCalleUrbana3D(o); }
/** Parque grande con cielo, terreno y árboles: crearParqueEntero({ preset: 'parque_dia' | 'parque_noche' | 'atardecer_colinas' }).actualizar(t). familia: parque */
export function crearParqueEntero({ preset = 'parque_dia', ...o } = {}) { return crearEscenario3D(preset, o); }
/** Feria con noria, carpas y faroles: crearFeria({ preset: 'feria_dia' | 'feria_noche' }).actualizar(t). familia: feria */
export function crearFeria({ preset = 'feria_dia', ...o } = {}) { return crearEscenario3D(preset, o); }

/** Noria de feria que gira: .actualizar(t, velocidad). familia: noria */
export function crearNoria(o = {}) { return crearNoria3D(o); }
/** Carpa de feria a rayas: crearCarpa({ color1, color2 }). familia: carpa */
export function crearCarpa(o = {}) { return crearCarpaFeria3D(o); }
/** Árbol de dibujo animado: crearArbolDibujo({ tipo: 'frondoso' | 'pino' | 'arbusto', escala }). familia: arboldibujo */
export function crearArbolDibujo(o = {}) { return crearArbolEstilizado(o); }
/** Coche de dibujo animado: crearCocheDibujo({ tipo: 'sedan_clasico' | 'hot_rod' | 'camioneta' | 'carrito_montana', color }). familia: autodibujo */
export function crearCocheDibujo({ tipo = 'sedan_clasico', ...o } = {}) { return crearVehiculo3D(tipo, o); }
/** Letrero con el texto que se le dé: crearLetreroTexto({ texto, estilo: 'colgante' | 'arco' | 'senal_vial' | 'blueprint' }). familia: letrero */
export function crearLetreroTexto({ texto = 'LETRERO', ...o } = {}) { return crearLetrero3D(texto, o); }
/** Telescopio junto a un farol. familia: telescopio */
export function crearTelescopioFarol(o = {}) { return crearPropEscena3D('telescopio_farol', o); }
/** Tocón de madera con un mazo. familia: tocon */
export function crearToconMazo(o = {}) { return crearPropEscena3D('tocon_mazo', o); }
/** Globo aerostático con canasta. familia: globo */
export function crearGloboAerostatico(o = {}) { return crearPropEscena3D('globo_flotante', o); }
/** Grúa de construcción. familia: grua */
export function crearGruaConstruccion(o = {}) { return crearPropEscena3D('grua_construccion', o); }
/** Andamio de madera. familia: andamio */
export function crearAndamioMadera(o = {}) { return crearPropEscena3D('andamio_madera', o); }
/** Estación con techo. familia: estacion */
export function crearEstacionTechada(o = {}) { return crearPropEscena3D('estacion_techada', o); }
/** Perro de dibujo animado: .actualizar(t, { accion: 'trotar', velocidad }). familia: perrodibujo */
export function crearPerroDibujo(o = {}) { return crearPerro3D(o); }

/** Bandada de pájaros que vuela en círculo: .actualizar(t). familia: pajaro */
export function crearBandada(o = {}) { const r = crearBandadaPajaros3D(o); r.actualizar(1); return r; }
/** Nubes que avanzan: .actualizar(t). familia: nube */
export function crearNubesQuePasan(o = {}) { return crearNubes3D(o); }
/** Hojas llevadas por el viento: .actualizar(t). familia: viento */
export function crearHojasAlViento(o = {}) { const r = crearViento3D(o); r.actualizar(1); return r; }
/** Río o canal que corre: crearCanalAgua({ ancho, largo }).actualizar(t). familia: rio */
export function crearCanalAgua(o = {}) { return crearAguaCorriente3D(o); }
/** Sol y luna que recorren el cielo: .actualizar(0 a 1). familia: sol */
export function crearSolYLuna(o = {}) { return crearCicloSolar3D(o); }
/** Aire con partículas: crearAtmosfera({ tipo: 'polvo_dorado' | 'lluvia_neon', area }).actualizar(t). familia: atmosfera */
export function crearAtmosfera(o = {}) { return crearEfectosAtmosfera3D(o); }
/** Confeti que cae: .actualizar(t). familia: confeti */
export function crearConfeti(o = {}) { return crearConfeti3D(o); }
/** Chispas de un golpe: .actualizar(0 a 1). familia: chispa */
export function crearChispas(o = {}) { const r = crearSistemaChispas3D(o); r.actualizar(0.3); return r; }
/** Nube de humo: .actualizar(new THREE.Vector3(x, y, z), intensidad, t). familia: humo */
export function crearHumoDenso(o = {}) { const r = crearNubeHumo3D(o); r.actualizar(new T.Vector3(), 1, 0.6); return r; }
/** Explosión con hongo: .actualizar(0 a 1). familia: explosion */
export function crearExplosion(o = {}) { const r = crearExplosionHongo3D(o); r.actualizar(0.45); return r; }
/** Rayas de acción hacia el centro del cuadro: .actualizar(t, intensidad). familia: raya */
export function crearRayasAccion(o = {}) { return crearLineasAccion3D(o); }
