import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import {
  componerEscena3D,
  crearPersonajeEstudio3D,
  crearVehiculo3D,
  crearPistaParametrica3D,
  crearLetrero3D,
  crearPropEscena3D,
  crearSistemaChispas3D,
  crearExplosionHongo3D,
  crearConfeti3D,
  crearEstelaLuminosa3D,
  animarEnCurva,
} from '@libreria/estudio3d/index.js';
import manifiesto from './proyecto.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x3d82de, tipoCamara: 'perspectiva', fov: 44, grosorContorno: 0 });
const hud = crearHUD({ contenedor });

// Beat 1: Día soleado — Personajes 3D articulados completos + pista celosía + carrito + arco + confeti
const beat1 = componerEscena3D({
  id: 'demo_parque_dia',
  duracion: 3.0,
  atmosfera: 'dia_soleado',
  escenario: { preset: 'feria_dia' },
  construir(ctx, { grupo }) {
    const constructor = crearPersonajeEstudio3D({
      modo: '3d_completo', vestuario: 'overol', gorro: 'gorra', colorGorro: 0xd93829, accesorio: 'mazo', altura: 2.6,
    });
    constructor.grupo.position.set(-1.3, 0, 3.8);
    grupo.add(constructor.grupo);

    const rival = crearPersonajeEstudio3D({
      modo: '3d_completo', vestuario: 'traje', gorro: 'copete', colorAcento: 0x731d2c, altura: 2.65,
    });
    rival.grupo.position.set(1.5, 0, 3.6);
    grupo.add(rival.grupo);

    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const th = -Math.PI / 2 + t * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(th) * 4.5, 0.8 + (1 + Math.sin(th)) * 4.8, -5.0 + t * 1.1));
    }
    const pista = crearPistaParametrica3D(pts, { estilo: 'celosia', colorMetal: 0x2f3640 });
    grupo.add(pista.grupo);

    const carrito = crearVehiculo3D('carrito_montana', { color: 0xb81f24, etiqueta: 'ESTUDIO 3D' });
    grupo.add(carrito.grupo);

    const letrero = crearLetrero3D('GRAN INAUGURACIÓN', { estilo: 'arco', ancho: 6.4, alto: 1.1 });
    letrero.grupo.position.set(0, 0, -1.2);
    grupo.add(letrero.grupo);

    const confeti = crearConfeti3D({ cantidad: 48, area: [8, 6, 8] });
    confeti.grupo.position.set(0, 3.5, 2.5);
    grupo.add(confeti.grupo);

    return { constructor, rival, pista, carrito, confeti };
  },
  planosCamara: [
    { t0: 0, t1: 3.0, tipo: 'deslizar', desdePos: [-2.4, 2.8, 10.6], hastaPos: [1.8, 3.2, 9.2], desdeObj: [0, 2.2, 1.5], hastaObj: [0, 2.8, 0.5], fovDesde: 44, fovHasta: 42 },
  ],
  actualizar(ctx, t, p, { elementos: o }) {
    o.constructor.actualizar({ animacion: 'martillar', expresion: 'feliz', t, progreso: p, camara: ctx.camara });
    o.rival.actualizar({ animacion: 'saludando', expresion: 'smug', t, progreso: p, camara: ctx.camara });
    animarEnCurva(o.carrito.grupo, o.pista.curva, 0.1 + p * 0.7, { desfaseNormal: 0.55 });
    o.confeti.actualizar(t);
  },
});

// Beat 2: Noche lunar — Telescopio con farol + chispas + estela luminosa + personaje riendo
const beat2 = componerEscena3D({
  id: 'demo_noche_vfx',
  duracion: 3.0,
  atmosfera: 'noche_lunar',
  escenario: { preset: 'parque_noche' },
  construir(ctx, { grupo }) {
    const rival = crearPersonajeEstudio3D({
      modo: '3d_completo', vestuario: 'traje', gorro: 'copete', altura: 2.6,
    });
    rival.grupo.position.set(1.0, 0, 4.2);
    grupo.add(rival.grupo);

    const telescopio = crearPropEscena3D('telescopio_farol');
    telescopio.grupo.position.set(-1.1, 0, 4.1);
    grupo.add(telescopio.grupo);

    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const th = -Math.PI / 2 + (i / 40) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(th) * 3.0, 0.8 + (1 + Math.sin(th)) * 5.8, -3.5));
    }
    const pista = crearPistaParametrica3D(pts, { estilo: 'celosia', colorMetal: 0x99c9ff });
    grupo.add(pista.grupo);

    const estela = crearEstelaLuminosa3D(pista.curva, { color: 0x74c0fc, radio: 0.22 });
    grupo.add(estela.malla);

    const chispas = crearSistemaChispas3D({ cantidad: 24, color: 0xffe066 });
    chispas.grupo.position.set(0, 1.0, -3.0);
    grupo.add(chispas.grupo);

    return { rival, estela, chispas };
  },
  planosCamara: [
    { t0: 0, t1: 3.0, tipo: 'orbita', centro: [0, 3.0, 1.0], radio: 10.5, altura: 3.2, anguloInicio: 0.25, anguloFin: -0.25, fov: 44 },
  ],
  actualizar(ctx, t, p, { elementos: o }) {
    o.rival.actualizar({ animacion: 'celebrar', expresion: 'risa', t, progreso: p, camara: ctx.camara });
    o.estela.actualizar(t, 1.0);
    o.chispas.actualizar((p * 2.5) % 1);
  },
});

// Beat 3: Atardecer — Vehículos 3D (sedán clásico + hot-rod) + Explosión volumétrica en nube de hongo
const beat3 = componerEscena3D({
  id: 'demo_vehiculos_hongo',
  duracion: 3.0,
  atmosfera: 'atardecer',
  escenario: { preset: 'atardecer_colinas' },
  construir(ctx, { grupo }) {
    const sedan = crearVehiculo3D('sedan_clasico', { color: 0x3ad6c8, colorTecho: 0xf5f1dc });
    sedan.grupo.position.set(-2.4, 0, 3.5);
    sedan.grupo.rotation.y = 0.45;
    grupo.add(sedan.grupo);

    const hotRod = crearVehiculo3D('hot_rod', { color: 0xb81f24 });
    hotRod.grupo.position.set(2.2, 0, 3.2);
    hotRod.grupo.rotation.y = -0.5;
    grupo.add(hotRod.grupo);

    const explosion = crearExplosionHongo3D({ escala: 0.95 });
    explosion.grupo.position.set(0, 0.3, -16);
    grupo.add(explosion.grupo);

    return { sedan, hotRod, explosion };
  },
  planosCamara: [
    { t0: 0, t1: 3.0, tipo: 'deslizar', desdePos: [0, 2.6, 11.2], hastaPos: [0, 3.4, 13.5], desdeObj: [0, 2.5, -4], hastaObj: [0, 4.8, -14], fovDesde: 44, fovHasta: 46 },
  ],
  actualizar(ctx, t, p, { elementos: o }) {
    o.sedan.girarRuedas(t * 6);
    o.hotRod.girarRuedas(t * 14);
    o.explosion.actualizar(p);
  },
});

const lineaTiempo = crearTimeline(base, hud, sincronizarBeatsConProyecto([beat1, beat2, beat3], manifiesto), { fpsPorDefecto: 30 });
window.__VIDEOCODE_CTX__ = lineaTiempo.ctx;
