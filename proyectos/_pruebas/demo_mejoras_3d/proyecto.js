import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline } from '@motor/timeline.js';
import {
  componerEscena3D,
  crearPersonajeEstudio3D,
  crearVehiculo3D,
  crearSistemaChispas3D,
  aplicarLookCine3D,
  construirPlanoCine3D,
  crearEscenarioCalleUrbana3D,
  crearEscenarioOficina3D,
  crearSombraContacto3D,
  crearNubes3D,
  crearViento3D,
  animarVehiculoConRuedas,
  crearPerro3D,
  crearBandadaPajaros3D,
} from '@libreria/estudio3d/index.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x111a2e, tipoCamara: 'perspectiva', fov: 44, grosorContorno: 0 });
const hud = crearHUD({ contenedor });

const beat01 = componerEscena3D({
  id: 'beat_01',
  duracion: 3.0,
  atmosfera: 'atardecer',
  construir(ctx, { grupo }) {
    const calle = crearEscenarioCalleUrbana3D({ modo: 'tarde', semilla: 1 });
    grupo.add(calle.grupo);
    const heroe = crearPersonajeEstudio3D({
      modo: '3d_completo', vestuario: 'camisa', pelo: 'pelo_largo', colorPelo: 0x2b1d17, ropa: 0xe06d2b, lentes: true, altura: 2.15,
    });
    heroe.grupo.position.set(-1.35, 0.22, -1.2);
    heroe.grupo.rotation.y = 0.35;
    const somH = crearSombraContacto3D({ radioX: 0.65, radioZ: 0.65 });
    somH.position.set(-1.35, 0.23, -1.2);
    grupo.add(heroe.grupo, somH);

    const sedan = crearVehiculo3D('sedan_clasico', { color: 0x2ec4b6, colorTecho: 0xf7f1df });
    grupo.add(sedan.grupo);
    const perro = crearPerro3D({ escala: 1.05 });
    perro.grupo.position.set(-0.2, 0.22, -1.6);
    perro.grupo.rotation.y = Math.PI * 0.45;
    const nubes = crearNubes3D({ cantidad: 5, altura: 6.8, velocidad: 1.2 });
    const pajaros = crearBandadaPajaros3D({ cantidad: 5, altura: 5.5 });
    const viento = crearViento3D({ cantidadHojas: 18, color: 0xe9a03b });
    grupo.add(perro.grupo, nubes.grupo, pajaros.grupo, viento.grupo);
    return { calle, heroe, sedan, perro, nubes, pajaros, viento };
  },
  alActivar(ctx) {
    aplicarLookCine3D(ctx, 'pixar_dorado');
  },
  planosCamara: [construirPlanoCine3D('PG_ESTABLECIMIENTO', { t0: 0, t1: 3.0, objetivo: [0, 1.25, -0.5], distancia: 8.2 })],
  actualizar(ctx, t, p, { elementos }) {
    elementos.calle.actualizar(t);
    elementos.nubes.actualizar(t);
    elementos.pajaros.actualizar(t);
    elementos.viento.actualizar(t);
    elementos.heroe.actualizar({ animacion: 'saludar', expresion: 'feliz', t, progreso: p, camara: ctx.camara });
    elementos.perro.actualizar(t, { accion: 'trotar' });
    elementos.perro.grupo.position.x = -0.6 + p * 1.4;
    animarVehiculoConRuedas(elementos.sedan, { desde: [3.2, 0, 1.4], hasta: [-1.8, 0, 1.4], progreso: p, t });
  },
});

const beat02 = componerEscena3D({
  id: 'beat_02',
  duracion: 3.0,
  atmosfera: 'dia_soleado',
  construir(ctx, { grupo }) {
    const ofi = crearEscenarioOficina3D({ semilla: 2 });
    grupo.add(ofi.grupo);
    const ejecutivo = crearPersonajeEstudio3D({
      modo: '3d_completo', vestuario: 'traje', pelo: 'copete', colorPelo: 0x221a16, ropa: 0x1e3557, colorAcento: 0xd9483b, lentes: true, altura: 2.0,
    });
    ejecutivo.grupo.position.set(-0.55, 0, -0.7);
    ejecutivo.grupo.rotation.y = 0.25;
    const somE = crearSombraContacto3D({ radioX: 0.65, radioZ: 0.65 });
    somE.position.set(-0.55, 0.015, -0.7);
    grupo.add(ejecutivo.grupo, somE);
    return { ofi, ejecutivo };
  },
  alActivar(ctx) {
    aplicarLookCine3D(ctx, 'estudio_vibrante');
  },
  planosCamara: [construirPlanoCine3D('OTS_CONFRONTACION', { t0: 0, t1: 3.0, objetivo: [-0.1, 1.25, -1.0], distancia: 5.2 })],
  actualizar(ctx, t, p, { elementos }) {
    elementos.ofi.actualizar(t);
    elementos.ejecutivo.actualizar({ animacion: 'hablar', expresion: 'sorprendido', t, progreso: p, camara: ctx.camara });
  },
});

const beat03 = componerEscena3D({
  id: 'beat_03',
  duracion: 3.0,
  atmosfera: 'noche_feria',
  construir(ctx, { grupo }) {
    const calle = crearEscenarioCalleUrbana3D({ modo: 'noche', semilla: 7 });
    grupo.add(calle.grupo);
    const heroe = crearPersonajeEstudio3D({
      modo: '3d_completo', vestuario: 'overol', pelo: 'pelo_corto', colorPelo: 0x2a1e18, altura: 2.05,
    });
    heroe.grupo.position.set(0, 0.22, -1.6);
    const somH = crearSombraContacto3D({ radioX: 0.7, radioZ: 0.7, opacidad: 0.55 });
    somH.position.set(0, 0.23, -1.6);
    grupo.add(heroe.grupo, somH);
    const chispas = crearSistemaChispas3D({ cantidad: 28, color: 0x45e0ff, semilla: 4 });
    chispas.grupo.position.set(0, 1.5, -1.2);
    grupo.add(chispas.grupo);
    return { calle, heroe, chispas };
  },
  alActivar(ctx) {
    aplicarLookCine3D(ctx, 'noir_electrico');
  },
  planosCamara: [construirPlanoCine3D('CONTRAPICADO_HEROE', { t0: 0, t1: 3.0, objetivo: [0, 1.35, -1.6], distancia: 5.2 })],
  actualizar(ctx, t, p, { elementos }) {
    elementos.calle.actualizar(t);
    elementos.heroe.actualizar({ animacion: 'celebrar', expresion: 'decidido', t, progreso: p, camara: ctx.camara });
    elementos.chispas.actualizar(p);
  },
});

const lineaTiempo = crearTimeline(base, hud, [beat01, beat02, beat03], {
  idProyecto: manifiesto.id,
  fpsPorDefecto: 30,
  manifiesto,
});
window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
