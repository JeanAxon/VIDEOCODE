// Auditoría integral WebGL + 2D↔3D: 16 expresiones 3D, paridad 3d_completo/hibrido_2d3d,
// contacto al suelo y = 0, mezcla determinista de animaciones y transición dolly-zoom 2D ↔ 3D.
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
  curvas,
} from '@libreria/estudio3d/index.js';
import {
  obtenerEscenaTinta,
  pintarFondo,
  crearCamaraTinta,
  crearPersonajeTinta,
} from '../../babilonia_hombre_rico/utileria/tinta2d.js';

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
    if (ctx?.objetos?.escenaTinta) ctx.objetos.escenaTinta.mostrar(false);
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
    if (ctx?.objetos?.escenaTinta) ctx.objetos.escenaTinta.mostrar(false);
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

// ============================================================================
// BEAT 3: Transición dolly-zoom real de Tinta 2D → 3D WebGL + tracking sin lag
// ============================================================================

const etiquetaTrack = crearEtiqueta('TRACKING 3D→2D (0 LAG)', '#b4552f');

const beat3 = componerEscena3D({
  id: 'audit_camara_2d_3d',
  duracion: 3.0,
  atmosfera: 'atardecer_dorado',
  escenario: { preset: 'parque_dia' },
  construir(ctx, estado) {
    const grupo = new THREE.Group();
    const pj = crearPersonajeEstudio3D({
      altura: 2.05,
      ropa: '#fbf6e8',
      pantalon: '#2a2118',
      colorAcento: '#b4552f',
      vestuario: 'camisa',
      semilla: 777,
    });
    pj.grupo.position.set(0, 0, 0);
    grupo.add(pj.grupo);
    estado.grupo.add(grupo);

    // Prepara escena de tinta 2D acoplable para demostrar la transición 2D ↔ 3D
    const escenaTinta = obtenerEscenaTinta(ctx);
    return { pj, escenaTinta };
  },
  alActivar(ctx, estado) {
    ocultarTodasEtiquetas();
    const escenaTinta = estado.elementos.escenaTinta;
    escenaTinta.reiniciar();
    escenaTinta.beatActivo = 'audit_camara_2d_3d';
    pintarFondo(escenaTinta, { modo: 'atardecer', horizonte: 560 });
    estado.camaraTinta = crearCamaraTinta(escenaTinta);
    estado.pjTinta = crearPersonajeTinta(escenaTinta, 'arkad_audit', {
      escala: 1.5,
      pelo: 'corto',
      vestuario: 'tunica',
      accesorios: ['sello'],
      orientacion: 'frente',
      expresion: 'orgulloso',
    });
    estado.pjTinta.colocarPies(360, 845);
  },
  actualizar(ctx, tLocal, progreso, estado) {
    ocultarTodasEtiquetas();
    const { pj, escenaTinta } = estado.elementos;

    // 0..0.22 = Tinta 2D pura; 0.22..0.72 = Dolly-zoom 2D → 3D; 0.72..1.0 = 3D puro orbitando
    const pTrans = lim((progreso - 0.22) / 0.5, 0, 1);

    if (estado.pjTinta) {
      estado.pjTinta.actualizar({
        accion: progreso < 0.35 ? 'erguido' : 'hablar',
        t: tLocal,
        expresion: 'orgulloso',
        habla: 0.45 * Math.abs(Math.sin(tLocal * 8)),
      });
      estado.pjTinta.colocarPies(360, 845);
    }
    if (estado.camaraTinta) {
      estado.camaraTinta.aplicar({ x: 360, y: 640, zoom: 1.0 + progreso * 0.08 });
    }

    // Desplaza el personaje 3D ligeramente para comprobar 0-lag en el tracking proyectado
    const x3d = Math.sin(tLocal * 2.2) * 0.45 * curvas.smootherstep(pTrans);
    pj.grupo.position.set(x3d, 0, 0);
    pj.actualizar({
      animacion: pTrans < 0.5 ? 'respirar' : 'hablar',
      animacionAnterior: 'respirar',
      mezclaAnimacion: pTrans,
      expresion: pTrans < 0.5 ? 'orgulloso' : 'feliz',
      t: tLocal,
      habla: 0.55 * Math.abs(Math.sin(tLocal * 8)),
    });

    if (progreso <= 0.72) {
      escenaTinta.acoplarTransicion3D(pTrans, {
        direccion: '2d_a_3d',
        camaraCine: estado.camaraCine,
        estado2D: { x: 360, y: 640, zoom: 1.0 },
        centro3D: [0, 1.15, 0],
        pos3D: [1.8, 1.85, 5.2],
        objetivo3D: [x3d, 1.12, 0],
        fov2D: 18,
        fov3D: 44,
        altoMundo: 4.8,
      });
    } else {
      escenaTinta.mostrar(false);
      const pOrb = lim((progreso - 0.72) / 0.28, 0, 1);
      estado.camaraCine.orbita({
        centro: [x3d, 1.12, 0],
        radio: 5.5,
        altura: 0.73,
        anguloInicio: 0.34,
        anguloFin: 0.92,
        progreso: pOrb,
        fov: 44,
      });
    }

    // Proyección 3D -> 2D sobre la cabeza del personaje 3D (visible cuando el 3D toma protagonismo)
    if (pTrans > 0.45) {
      const proy = estado.camaraCine.proyectar2D([x3d, 2.28, 0]);
      if (proy.visible) {
        etiquetaTrack.style.display = 'block';
        etiquetaTrack.style.left = `${proy.x.toFixed(1)}px`;
        etiquetaTrack.style.top = `${proy.y.toFixed(1)}px`;
      }
    }
  },
});

crearTimeline(base, hud, [beat1, beat2, beat3], { fpsPorDefecto: 30 });
