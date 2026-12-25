// Auditoría WebGL: 16 expresiones 3D, paridad 3d_completo/hibrido_2d3d, contacto al suelo y = 0
// y mezcla determinista de animaciones.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline } from '@motor/timeline.js';
import {
  EXPRESIONES_3D,
  crearPersonajeEstudio3D,
  crearEscenario3D,
  componerEscena3D,
  animarReboteCaida,
  lim,
} from '@libreria/estudio3d/index.js';

const contenedor = document.getElementById('app');

const base = crearEscenaBase({
  contenedor,
  colorFondo: 0xd8e8f8,
  tipoCamara: 'perspectiva',
  fov: 40,
  grosorContorno: 0,
});

const hud = crearHUD({ contenedor });

// Capa ligera de etiquetas proyectadas 3D -> 2D (0 frames de lag)
const capaEtiquetas = document.createElement('div');
Object.assign(capaEtiquetas.style, {
  position: 'absolute',
  inset: '0',
  width: '720px',
  height: '1280px',
  pointerEvents: 'none',
  zIndex: '4800',
});
contenedor.appendChild(capaEtiquetas);

function crearEtiqueta(texto, color = '#1f2433') {
  const el = document.createElement('div');
  el.textContent = texto;
  Object.assign(el.style, {
    position: 'absolute',
    transform: 'translate(-50%, -50%)',
    padding: '3px 8px',
    borderRadius: '8px',
    background: 'rgba(255, 250, 240, 0.92)',
    border: '1.5px solid #2a2118',
    color,
    fontFamily: '"Segoe UI", sans-serif',
    fontSize: '13px',
    fontWeight: '800',
    whiteSpace: 'nowrap',
    display: 'none',
  });
  capaEtiquetas.appendChild(el);
  return el;
}

function ocultarTodasEtiquetas() {
  for (const h of capaEtiquetas.children) h.style.display = 'none';
}

// ============================================================================
// BEAT 1: Rejilla 4×4 de TODAS las 16 expresiones 3D (con gorra/casco/pelo)
// ============================================================================

const NOMBRES_16 = Object.keys(EXPRESIONES_3D);
const etiquetas16 = NOMBRES_16.map((n) => crearEtiqueta(n.toUpperCase()));

const beat1 = componerEscena3D({
  id: 'audit_expresiones_3d',
  duracion: 3.0,
  atmosfera: 'dia_soleado',
  construir(_ctx, estado) {
    const grupo = new THREE.Group();
    const fondo = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 22),
      new THREE.MeshBasicMaterial({ color: 0xefe7d5 })
    );
    fondo.position.set(0, 0, -1.2);
    grupo.add(fondo);

    const personajes = [];
    const gorros = ['ninguno', 'gorra', 'casco', 'ninguno'];
    const pelos = ['pelo_corto', 'copete', 'pelo_corto', 'copete'];
    const coloresRopa = ['#2f6fed', '#d9534f', '#2b9348', '#8338ec'];

    NOMBRES_16.forEach((exp, idx) => {
      const col = idx % 4;
      const fila = Math.floor(idx / 4);
      const x = (col - 1.5) * 1.18;
      const y = (1.5 - fila) * 1.82 - 1.25;

      const pj = crearPersonajeEstudio3D({
        altura: 1.75,
        expresion: exp,
        gorro: gorros[idx % 4],
        pelo: pelos[idx % 4],
        ropa: coloresRopa[fila % 4],
        colorGorro: '#d6453a',
        semilla: 100 + idx * 17,
      });
      pj.grupo.position.set(x, y, 0);
      grupo.add(pj.grupo);
      personajes.push({ pj, exp, x, y });
    });

    estado.grupo.add(grupo);
    return { personajes };
  },
  alActivar(ctx) {
    ocultarTodasEtiquetas();
  },
  planosCamara: [
    {
      t0: 0,
      t1: 3.0,
      tipo: 'plano2d',
      centro: [0, 0.25, 0],
      altoVisible: 8.6,
      fov: 20,
    },
  ],
  actualizar(_ctx, tLocal, progreso, estado) {
    ocultarTodasEtiquetas();
    const habla = progreso > 0.62 ? 0.65 * Math.abs(Math.sin(tLocal * 10)) : 0;
    for (let i = 0; i < estado.elementos.personajes.length; i += 1) {
      const item = estado.elementos.personajes[i];
      item.pj.actualizar({
        animacion: 'respirar',
        expresion: item.exp,
        t: tLocal,
        habla,
        mirada: { x: Math.sin(tLocal * 1.6) * 0.25, y: 0 },
      });
      const proy = estado.camaraCine.proyectar2D([item.x, item.y + 1.05, 0.25]);
      const et = etiquetas16[i];
      if (proy.visible) {
        et.style.display = 'block';
        et.style.left = `${proy.x.toFixed(1)}px`;
        et.style.top = `${proy.y.toFixed(1)}px`;
      }
    }
  },
});

// ============================================================================
// BEAT 2: Coherencia de movimiento, suelo y=0 y paridad 3d_completo vs hibrido
// ============================================================================

const etiqueta3D = crearEtiqueta('3D COMPLETO (2.15 m)', '#1d4f91');
const etiquetaHib = crearEtiqueta('HÍBRIDO 2D/3D (2.15 m)', '#9c361a');

const beat2 = componerEscena3D({
  id: 'audit_movimiento_hibrido',
  duracion: 3.0,
  atmosfera: 'dia_soleado',
  escenario: { preset: 'parque_dia' },
  construir(_ctx, estado) {
    const grupo = new THREE.Group();

    // Regla visual exacta en y = 0.005 para auditar contacto de suelas al milímetro
    const reglaSuelo = new THREE.Mesh(
      new THREE.PlaneGeometry(6.5, 0.22),
      new THREE.MeshBasicMaterial({ color: 0x241a2b, side: THREE.DoubleSide })
    );
    reglaSuelo.rotation.x = -Math.PI / 2;
    reglaSuelo.position.set(0, 0.008, 0.15);
    grupo.add(reglaSuelo);

    const pj3d = crearPersonajeEstudio3D({
      modo: '3d_completo',
      altura: 2.15,
      ropa: '#2f6fed',
      gorro: 'gorra',
      colorGorro: '#e04f3e',
      vestuario: 'camisa',
      semilla: 303,
    });
    pj3d.grupo.position.set(-0.92, 0, 0);
    grupo.add(pj3d.grupo);

    const pjHib = crearPersonajeEstudio3D({
      modo: 'hibrido_2d3d',
      altura: 2.15,
      ropa: '#e07a3e',
      gorro: 'gorra',
      colorGorro: '#2f6fed',
      vestuario: 'traje',
      semilla: 404,
    });
    pjHib.grupo.position.set(0.92, 0, 0);
    grupo.add(pjHib.grupo);

    const esfera = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 18),
      new THREE.MeshStandardMaterial({ color: 0xf5c443, roughness: 0.35, metalness: 0.3 })
    );
    esfera.position.set(0, 0.24, 0.55);
    esfera.castShadow = true;
    grupo.add(esfera);

    estado.grupo.add(grupo);
    return { pj3d, pjHib, esfera };
  },
  alActivar(ctx) {
    ocultarTodasEtiquetas();
  },
  planosCamara: [
    {
      t0: 0,
      t1: 3.0,
      tipo: 'orbita',
      centro: [0, 1.15, 0],
      radio: 6.4,
      altura: 0.85,
      anguloInicio: -0.28,
      anguloFin: 0.32,
      fov: 42,
    },
  ],
  actualizar(ctx, tLocal, progreso, estado) {
    ocultarTodasEtiquetas();
    const { pj3d, pjHib, esfera } = estado.elementos;

    // Transición suave determinista caminar -> hablar -> celebrar
    let anim = 'caminar';
    let animPrev = null;
    let mezclaA = 1;
    let exp = 'determinado';
    if (progreso >= 0.4 && progreso < 0.72) {
      anim = 'hablar';
      animPrev = 'caminar';
      mezclaA = lim((progreso - 0.4) / 0.14, 0, 1);
      exp = 'feliz';
    } else if (progreso >= 0.72) {
      anim = 'celebrar';
      animPrev = 'hablar';
      mezclaA = lim((progreso - 0.72) / 0.12, 0, 1);
      exp = 'risa';
    }

    const cam = ctx.camara || ctx.camera;
    pj3d.actualizar({
      animacion: anim,
      animacionAnterior: animPrev,
      mezclaAnimacion: mezclaA,
      expresion: exp,
      t: tLocal,
      progreso,
      habla: anim === 'hablar' ? 0.6 * Math.abs(Math.sin(tLocal * 9)) : 0,
    });
    pjHib.actualizar({
      animacion: anim,
      animacionAnterior: animPrev,
      mezclaAnimacion: mezclaA,
      expresion: exp,
      t: tLocal,
      progreso,
      camara: cam,
    });

    animarReboteCaida(esfera, progreso, { altura: 2.2, yFinal: 0.24, squash: 0.32, escalaBase: [1, 1, 1] });

    const p1 = estado.camaraCine.proyectar2D([-0.92, 2.38, 0]);
    if (p1.visible) {
      etiqueta3D.style.display = 'block';
      etiqueta3D.style.left = `${p1.x.toFixed(1)}px`;
      etiqueta3D.style.top = `${p1.y.toFixed(1)}px`;
    }
    const p2 = estado.camaraCine.proyectar2D([0.92, 2.38, 0]);
    if (p2.visible) {
      etiquetaHib.style.display = 'block';
      etiquetaHib.style.left = `${p2.x.toFixed(1)}px`;
      etiquetaHib.style.top = `${p2.y.toFixed(1)}px`;
    }
  },
});

crearTimeline(base, hud, [beat1, beat2], { fpsPorDefecto: 30 });
