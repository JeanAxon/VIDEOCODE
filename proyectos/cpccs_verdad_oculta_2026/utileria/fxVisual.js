// FX visual determinista para cpccs_verdad_oculta_2026.
// Capa 2D (overlay DOM) + acentos 3D ligeros para romper repetitividad entre beats.
import * as THREE from 'three';
import { easing, mezclar, progresoTramo } from '@motor/escenaBase.js';
import { crearMaterialToon } from '@motor/materiales.js';

const FUENTE = '"Futura Md BT", "Bahnschrift", "Montserrat", "Segoe UI", system-ui, sans-serif';

function clamp01(v) { return Math.max(0, Math.min(1, Number(v) || 0)); }

export function crearFXVisual(contenedor = document.getElementById('app')) {
  const prev = document.getElementById('fx-visual-cpccs');
  if (prev) prev.remove();

  const capa = document.createElement('div');
  capa.id = 'fx-visual-cpccs';
  Object.assign(capa.style, {
    position: 'absolute', inset: '0', width: '720px', height: '1280px',
    pointerEvents: 'none', overflow: 'hidden', zIndex: '5500', fontFamily: FUENTE,
  });
  contenedor.appendChild(capa);

  const vigneta = document.createElement('div');
  Object.assign(vigneta.style, {
    position: 'absolute', inset: '0', opacity: '0',
    background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 35%, rgba(20,20,20,0.22) 100%)',
  });
  capa.appendChild(vigneta);

  const flash = document.createElement('div');
  Object.assign(flash.style, { position: 'absolute', inset: '0', opacity: '0', background: '#fff7ed' });
  capa.appendChild(flash);

  const barrasCine = document.createElement('div');
  Object.assign(barrasCine.style, { position: 'absolute', inset: '0', opacity: '0' });
  const barraTop = document.createElement('div');
  const barraBot = document.createElement('div');
  const estiloBarra = { position: 'absolute', left: '0', width: '720px', height: '54px', background: 'rgba(20,20,20,0.88)' };
  Object.assign(barraTop.style, estiloBarra, { top: '0' });
  Object.assign(barraBot.style, estiloBarra, { bottom: '0' });
  barrasCine.append(barraTop, barraBot);
  capa.appendChild(barrasCine);

  const lineasImpacto = document.createElement('div');
  Object.assign(lineasImpacto.style, { position: 'absolute', inset: '0', opacity: '0' });
  for (let i = 0; i < 12; i++) {
    const l = document.createElement('div');
    const ang = (i / 12) * 360;
    Object.assign(l.style, {
      position: 'absolute', left: '360px', top: '520px', width: '4px', height: '120px',
      background: 'rgba(20,20,20,0.18)', transformOrigin: '50% 220px',
      transform: `translate(-50%,-50%) rotate(${ang}deg)`, borderRadius: '4px',
    });
    lineasImpacto.appendChild(l);
  }
  capa.appendChild(lineasImpacto);

  const etiquetaLateral = document.createElement('div');
  Object.assign(etiquetaLateral.style, {
    position: 'absolute', right: '24px', top: '180px', padding: '10px 14px',
    background: 'rgba(20,20,20,0.86)', color: '#fff7ed', fontSize: '20px', fontWeight: '900',
    letterSpacing: '0.08em', borderRadius: '10px', opacity: '0', transform: 'translateX(20px)',
    textTransform: 'uppercase', border: '2px solid rgba(255,255,255,0.18)',
  });
  capa.appendChild(etiquetaLateral);

  // 3D accents
  const grupo3D = new THREE.Group();
  grupo3D.name = 'fx_visual_3d';

  const anillo = new THREE.Mesh(
    new THREE.TorusGeometry(1.35, 0.045, 12, 64),
    crearMaterialToon(0xffffff)
  );
  anillo.rotation.x = Math.PI / 2;
  anillo.visible = false;
  grupo3D.add(anillo);

  const destellos = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      crearMaterialToon(i % 2 ? 0xf97316 : 0x22c55e)
    );
    m.visible = false;
    grupo3D.add(m);
    destellos.push(m);
  }

  function ocultarTodo() {
    vigneta.style.opacity = '0';
    flash.style.opacity = '0';
    barrasCine.style.opacity = '0';
    lineasImpacto.style.opacity = '0';
    etiquetaLateral.style.opacity = '0';
    etiquetaLateral.style.transform = 'translateX(20px)';
    anillo.visible = false;
    destellos.forEach((d) => { d.visible = false; });
  }

  function pulsoFlash(progreso, inicio = 0, duracion = 0.08, intensidad = 0.35) {
    const p = progresoTramo(progreso, inicio, inicio + duracion);
    const e = p < 0.5 ? p * 2 : (1 - p) * 2;
    flash.style.opacity = String(clamp01(e * intensidad));
  }

  function mostrarVigneta(intensidad = 0.6) {
    vigneta.style.opacity = String(clamp01(intensidad));
  }

  function mostrarBarras(progreso, inicio = 0, fin = 1, maxOp = 0.8) {
    const p = progresoTramo(progreso, inicio, Math.min(fin, inicio + 0.12), easing.easeOutCubic);
    const s = progreso > fin - 0.12 ? 1 - progresoTramo(progreso, fin - 0.12, fin, easing.easeInOutCubic) : 1;
    barrasCine.style.opacity = String(clamp01(p * s * maxOp));
  }

  function mostrarImpacto(progreso, inicio = 0.1, color = 'rgba(20,20,20,0.16)') {
    const p = progresoTramo(progreso, inicio, inicio + 0.22, easing.easeOutCubic);
    lineasImpacto.style.opacity = String(clamp01((1 - p) * 0.9));
    lineasImpacto.style.transform = `scale(${mezclar(0.7, 1.35, p).toFixed(3)})`;
    for (const l of lineasImpacto.children) l.style.background = color;
  }

  function mostrarEtiqueta(texto, progreso, inicio = 0.08, fin = 0.92) {
    const pIn = progresoTramo(progreso, inicio, inicio + 0.1, easing.easeOutCubic);
    const pOut = progreso > fin - 0.1 ? 1 - progresoTramo(progreso, fin - 0.1, fin, easing.easeInOutCubic) : 1;
    etiquetaLateral.textContent = texto;
    etiquetaLateral.style.opacity = String(clamp01(pIn * pOut));
    etiquetaLateral.style.transform = `translateX(${mezclar(20, 0, pIn).toFixed(1)}px)`;
  }

  function anilloPulso(progreso, { y = 0.08, color = 0xf97316, inicio = 0.1, escalaMax = 2.2 } = {}) {
    const p = progresoTramo(progreso, inicio, inicio + 0.35, easing.easeOutCubic);
    anillo.visible = p > 0.01 && p < 0.99;
    anillo.position.set(0, y, 0);
    anillo.material.color.setHex(color);
    anillo.scale.setScalar(mezclar(0.5, escalaMax, p));
    anillo.material.transparent = true;
    anillo.material.opacity = 1 - p;
  }

  function burst(progreso, { origen = [0, 1.2, 0], inicio = 0.15, colorA = 0xf97316, colorB = 0x22c55e } = {}) {
    const p = progresoTramo(progreso, inicio, inicio + 0.4, easing.easeOutCubic);
    destellos.forEach((m, i) => {
      m.visible = p > 0.01 && p < 0.99;
      const a = (i / destellos.length) * Math.PI * 2;
      const r = mezclar(0.1, 1.8, p);
      m.position.set(origen[0] + Math.cos(a) * r, origen[1] + Math.sin(a * 1.3) * r * 0.45, origen[2] + Math.sin(a) * r * 0.5);
      m.material.color.setHex(i % 2 ? colorA : colorB);
      m.scale.setScalar(mezclar(1.2, 0.2, p));
    });
  }

  return {
    capa, grupo3D, ocultarTodo, pulsoFlash, mostrarVigneta, mostrarBarras,
    mostrarImpacto, mostrarEtiqueta, anilloPulso, burst,
  };
}
