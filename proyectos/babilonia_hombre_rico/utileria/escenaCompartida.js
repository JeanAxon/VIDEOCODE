// utileria/escenaCompartida.js
// Gestor único de la escena 3D de la Antigua Babilonia para los 18 beats,
// usando @libreria/estudio3d/index.js + @libreria/estadoEscena.js.

import * as THREE from 'three';
import { crearGestorEscena } from '@libreria/estadoEscena.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import {
  crearCamaraCine,
  crearSistemaChispas3D,
  crearConfeti3D,
  crearLineasAccion3D,
  crearLetrero3D,
} from '@libreria/estudio3d/index.js';
import {
  crearMundoBabilonia,
  crearTablillaArcilla,
  crearBolsaMonedas,
  crearPilasDeOro,
  crearJoyasFalsas,
  crearCofreTesoro,
  crearEscudoBronce,
  crearArbolOro,
  crearRepartoBabilonia,
  crearMesaEscriba,
  crearBancoPiedra,
} from './babilonia3d.js';
import { crearSubtitulosKaraoke } from './subtitulosKaraoke.js';
import { crearSombraContacto, prepararSombreado } from './puestaEnEscena.js';

/** Suelta una sombra de contacto bajo un personaje o prop ya anclado al suelo. */
function plantarConSombra(grupo, radio = 0.62, opacidad = 0.5) {
  if (!grupo) return;
  prepararSombreado(grupo);
  const sombra = crearSombraContacto(radio, opacidad);
  sombra.name = 'sombra_contacto';
  grupo.add(sombra);
}

export function obtenerEscenaBabilonia(ctx) {
  return crearGestorEscena(ctx, {
    clave: 'escenaBabilonia3D',
    construir(c, gs) {
      const mundo = crearMundoBabilonia();
      // El mundo y todos los props proyectan y reciben sombra real.
      prepararSombreado(mundo.grupo);
      // Luces cálidas de acento para los braseros de la plaza y la Puerta de Ishtar
      const luzBraseroPuerta = new THREE.PointLight(0xffa94d, 1.4, 24, 1.6);
      luzBraseroPuerta.position.set(0, 3.6, -11.2);
      mundo.grupo.add(luzBraseroPuerta);

      const luzBraseroPlaza = new THREE.PointLight(0xffb85c, 1.1, 20, 1.7);
      luzBraseroPlaza.position.set(0, 3.2, -1.8);
      mundo.grupo.add(luzBraseroPlaza);

      const establecerAtmosferaOriginal = mundo.establecerAtmosfera;
      mundo.establecerAtmosfera = (contexto, modo = 'dia') => {
        establecerAtmosferaOriginal(contexto, modo);
        const esNoche = modo === 'noche';
        const esAtardecer = modo === 'atardecer';
        luzBraseroPuerta.intensity = esNoche ? 4.2 : esAtardecer ? 2.6 : 1.1;
        luzBraseroPlaza.intensity = esNoche ? 3.4 : esAtardecer ? 2.1 : 0.85;
      };

      gs.registrar('mundo', mundo.grupo, { agregarAEscena: true });

      const { arkad, algamish, azmur } = crearRepartoBabilonia();
      plantarConSombra(arkad.grupo, 0.7, 0.55);
      plantarConSombra(algamish.grupo, 0.72, 0.55);
      plantarConSombra(azmur.grupo, 0.7, 0.55);
      gs.registrar('arkad', arkad.grupo, { agregarAEscena: true });
      gs.registrar('algamish', algamish.grupo, { agregarAEscena: true });
      gs.registrar('azmur', azmur.grupo, { agregarAEscena: true });

      const tablilla = crearTablillaArcilla('LEY IX · 10 %');
      gs.registrar('tablilla', tablilla, { agregarAEscena: true });

      const bolsa = crearBolsaMonedas();
      gs.registrar('bolsa', bolsa.grupo, { agregarAEscena: true });

      const pilas = crearPilasDeOro(5);
      gs.registrar('pilas', pilas.grupo, { agregarAEscena: true });

      const joyas = crearJoyasFalsas();
      gs.registrar('joyas', joyas.grupo, { agregarAEscena: true });

      const cofre = crearCofreTesoro();
      gs.registrar('cofre', cofre.grupo, { agregarAEscena: true });

      const escudo = crearEscudoBronce();
      gs.registrar('escudo', escudo, { agregarAEscena: true });

      const arbolOro = crearArbolOro();
      gs.registrar('arbolOro', arbolOro.grupo, { agregarAEscena: true });

      // Mobiliario: mesa baja de escriba y banco de piedra (para acciones creíbles).
      const mesa = crearMesaEscriba();
      gs.registrar('mesa', mesa.grupo, { agregarAEscena: true });

      const banco = crearBancoPiedra();
      gs.registrar('banco', banco.grupo, { agregarAEscena: true });

      const cartelOro = crearLetrero3D('REGLA DEL 10 %', {
        estilo: 'colgante',
        ancho: 3.4,
        alto: 0.78,
        fondo: '#fff6dc',
        colorTexto: '#8c5319',
        borde: '#d4a017',
      });
      gs.registrar('cartelOro', cartelOro.grupo, { agregarAEscena: true });

      // Todos los props proyectan sombra (cofres, pilas, joyas, escudo, árbol, tablilla, bolsa).
      [tablilla, bolsa.grupo, pilas.grupo, joyas.grupo, cofre.grupo, escudo, arbolOro.grupo, cartelOro.grupo, mesa.grupo, banco.grupo]
        .forEach((prop) => prepararSombreado(prop, { proyectar: true, recibir: true }));

      const chispas = crearSistemaChispas3D({ cantidad: 24, color: 0xffd43b, semilla: 77 });
      gs.registrar('chispas', chispas.grupo, { agregarAEscena: true });

      const confeti = crearConfeti3D({
        cantidad: 50,
        colores: [0xffd43b, 0xf4a261, 0x1d4f91, 0xe63946, 0xfff3b0],
        area: [9, 7, 8],
        semilla: 88,
      });
      gs.registrar('confeti', confeti.grupo, { agregarAEscena: true });

      const lineasAccion = crearLineasAccion3D({ color: 0xffd43b, cantidad: 18, radio: 4.2, semilla: 99 });
      gs.registrar('lineasAccion', lineasAccion.grupo, { agregarAEscena: true });

      const fx = crearFXPantalla(null, { id: 'fx-babilonia-3d', zIndex: 5600, ctx: c });
      const subtitulos = crearSubtitulosKaraoke(c.contenedor);
      gs.registrarOverlay('subtitulos', subtitulos);
      const camaraCine = crearCamaraCine(c);

      const refs = {
        mundo,
        arkad,
        algamish,
        azmur,
        tablilla,
        bolsa,
        pilas,
        joyas,
        cofre,
        escudo,
        arbolOro,
        cartelOro,
        chispas,
        confeti,
        lineasAccion,
        fx,
        subtitulos,
        camaraCine,
      };
      gs.recursos = refs;
      return refs;
    },
  });
}

export function activarBeatBabilonia(ctx, idBeat, {
  modo = 'dia',
  visibles = ['mundo'],
  alActivar = null,
  mantenerTinta2D = false,
} = {}) {
  // Si el beat es 3D puro, oculta y resetea limpiamente la capa de tinta 2D.
  // Si `mantenerTinta2D` es true, permite una transición 2D ↔ 3D coordinada vía `acoplarTransicion3D`.
  if (ctx?.objetos?.escenaTinta && !mantenerTinta2D) {
    ctx.objetos.escenaTinta.mostrar(false);
  }
  const g = obtenerEscenaBabilonia(ctx);
  const r = g.recursos;
  if (g.__beatActivo !== idBeat) {
    g.reiniciar(ctx);
    if (ctx?.hud && typeof ctx.hud.ocultarTitular === 'function') ctx.hud.ocultarTitular();
    else if (ctx?.hud && typeof ctx.hud.mostrarTitular === 'function') ctx.hud.mostrarTitular('');
    r.mundo.establecerAtmosfera(ctx, modo);
    g.mostrarSolo(visibles);
    r.fx.ocultarTodo();
    if (typeof alActivar === 'function') alActivar(r, g);
    g.__beatActivo = idBeat;
  }
  return r;
}
