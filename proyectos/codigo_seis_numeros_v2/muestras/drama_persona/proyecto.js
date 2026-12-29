// Muestra 1: Estudio 3D con rótulos 2D (drama humano + superposiciones limpias de datos).
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import {
  componerEscena3D,
  crearPersonajeEstudio3D,
  crearEscenarioSalaHogar3D,
  aplicarLookCine3D,
} from '@libreria/estudio3d/index.js';
import {
  crearEntornoEstudioPMREM,
  crearTelefonoProcedural,
  crearPedestalTelefono,
  oscurecerSalaNocturna,
} from '../mecanismo_llave/piezas_estafa.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x0b1426, tipoCamara: 'perspectiva', fov: 45, grosorContorno: 0 });
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.toneMappingExposure = 1.02;
base.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
base.escena.environment = crearEntornoEstudioPMREM(base.renderizador, { oscuro: true });

const { id, duracion } = manifiesto.beats[0];
const palabras = anclas[id]?.palabras || [];
const tPal = (txt, defecto) => {
  const hit = palabras.find((p) => p.txt.toLowerCase().includes(txt));
  return hit ? hit.t0 : defecto;
};

const tCodigo = tPal('código', 0.69);
const tCierra = tPal('cierra', 3.19);
const tOtro = tPal('otro', 4.81);
const tNombre = tPal('nombre', 7.0);

const suave = (v) => {
  const x = Math.max(0, Math.min(1, v));
  return x * x * (3 - 2 * x);
};
const tramo = (t, a, b) => suave((t - a) / Math.max(0.001, b - a));

// Capa 2D superpuesta (banda superior y=56..210, dejando libre cara y franja de subtítulo y > 860)
const capaRotulos = document.createElement('div');
capaRotulos.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:5100;font-family:system-ui,-apple-system,sans-serif;';
capaRotulos.innerHTML = `
  <div id="dp-kicker" style="position:absolute;left:50%;top:58px;transform:translateX(-50%);background:rgba(9,16,30,0.88);border:2px solid rgba(244,185,66,0.75);color:#fde68a;padding:9px 24px;border-radius:999px;font-weight:800;font-size:24px;letter-spacing:0.08em;white-space:nowrap;">
    ESTAFA · CÓDIGO DE 6 NÚMEROS
  </div>
  <div id="dp-codigo" style="position:absolute;left:50%;top:126px;transform:translateX(-50%);background:rgba(8,15,28,0.92);border:2.5px solid #f59e0b;border-radius:20px;padding:10px 22px;display:flex;gap:8px;align-items:center;box-shadow:0 16px 38px rgba(0,0,0,0.5);">
    <span style="font-size:20px;font-weight:800;color:#fbbf24;margin-right:4px;">SMS</span>
    ${['4', '8', '2', '9', '1', '7'].map((d, i) => `<span id="dp-dig-${i}" style="display:inline-flex;align-items:center;justify-content:center;width:44px;height:54px;border-radius:10px;background:#0f172a;border:2px solid #f59e0b;color:#fff8dc;font-family:monospace;font-size:34px;font-weight:900;">${d}</span>`).join('')}
  </div>
  <div id="dp-alerta" style="position:absolute;left:50%;top:128px;transform:translateX(-50%);background:rgba(127,29,29,0.94);border:3px solid #ef4444;border-radius:20px;padding:13px 28px;color:#fff1f2;font-weight:900;font-size:30px;letter-spacing:0.04em;white-space:nowrap;box-shadow:0 18px 46px rgba(239,68,68,0.4);">
    SESIÓN CERRADA · 0:59
  </div>
  <div id="dp-intruder" style="position:absolute;left:50%;top:126px;transform:translateX(-50%);background:rgba(6,36,46,0.94);border:3px solid #38bdf8;border-radius:20px;padding:13px 28px;color:#e0f2fe;font-weight:900;font-size:29px;white-space:nowrap;box-shadow:0 18px 44px rgba(56,189,248,0.35);">
    ● TU NOMBRE · EN LÍNEA
  </div>
`;
contenedor.appendChild(capaRotulos);

const elCodigo = capaRotulos.querySelector('#dp-codigo');
const elAlerta = capaRotulos.querySelector('#dp-alerta');
const elIntruder = capaRotulos.querySelector('#dp-intruder');
const elDigs = [0, 1, 2, 3, 4, 5].map((i) => capaRotulos.querySelector(`#dp-dig-${i}`));

const gancho = componerEscena3D({
  id,
  duracion,
  atmosfera: 'noche',
  construir(ctx, { grupo }) {
    aplicarLookCine3D(ctx, 'noir_electrico', { conSombras: true, conPostOptico: false });

    const sala = crearEscenarioSalaHogar3D({ semilla: 3 });
    oscurecerSalaNocturna(sala.grupo, 0.36);
    grupo.add(sala.grupo);

    // Protagonista a la izquierda-centro (pies exactos en y = 0)
    const persona = crearPersonajeEstudio3D({
      modo: '3d_completo',
      vestuario: 'camisa',
      ropa: '#2b6f7c',
      pantalon: '#1b2432',
      colorPelo: '#2a1d17',
      piel: '#e6b18f',
      gorro: 'copete',
      altura: 1.78,
      semilla: 24,
    });
    persona.grupo.position.set(-0.36, 0, -0.78);
    persona.grupo.rotation.y = 0.24;
    grupo.add(persona.grupo);

    // Pedestal grounded para el celular propio (0 mm flotación)
    const pedestal = crearPedestalTelefono({ altura: 0.72, radio: 0.21, color: '#1a2434' });
    pedestal.grupo.position.set(0.38, 0, -0.45);
    grupo.add(pedestal.grupo);

    const ALTO_PROPIO = 0.78;
    const telPropio = crearTelefonoProcedural({
      colorMarco: '#a8b7c8',
      colorFunda: '#1a5e66',
      alto: ALTO_PROPIO,
      pantalla: 'sms_codigo',
      brillo: 1.08,
      conBase: true,
    });
    telPropio.grupo.position.set(0.38, pedestal.superficieY + ALTO_PROPIO * 0.5445, -0.45);
    telPropio.grupo.rotation.set(0, -0.22, 0);
    grupo.add(telPropio.grupo);

    // Teléfono derecho-frente para el teléfono del extraño (dentro del margen 9:16)
    const pedExtrano = crearPedestalTelefono({ altura: 0.72, radio: 0.21, color: '#101824' });
    pedExtrano.grupo.position.set(0.36, 0, -0.18);
    grupo.add(pedExtrano.grupo);

    const ALTO_EXT = 0.78;
    const telExtrano = crearTelefonoProcedural({
      colorMarco: '#425266',
      colorFunda: '#0f1620',
      alto: ALTO_EXT,
      pantalla: 'extrano_nombre',
      brillo: 1.12,
      conBase: true,
    });
    telExtrano.grupo.position.set(0.36, pedExtrano.superficieY + ALTO_EXT * 0.5445, -0.18);
    telExtrano.grupo.rotation.set(0, -0.22, 0);
    grupo.add(telExtrano.grupo);

    // Iluminación dramática controlada sobre rostro y teléfonos
    const luzRostro = new THREE.PointLight(0xffddb0, 2.0, 5.5, 1.5);
    luzRostro.position.set(-0.9, 1.85, 0.7);
    grupo.add(luzRostro);

    const luzRimCian = new THREE.PointLight(0x38bdf8, 1.9, 5.5, 1.4);
    luzRimCian.position.set(1.25, 1.75, -0.8);
    grupo.add(luzRimCian);

    return { sala, persona, pedestal, telPropio, pedExtrano, telExtrano };
  },
  planosCamara: [
    {
      t0: 0,
      t1: tCierra,
      tipo: 'deslizar',
      desdePos: [0.02, 1.52, 2.38],
      hastaPos: [-0.04, 1.48, 2.18],
      desdeObj: [0.02, 1.24, -0.58],
      hastaObj: [0.02, 1.24, -0.58],
      fovDesde: 46,
      fovHasta: 44,
    },
    {
      t0: tCierra,
      t1: tOtro + 0.6,
      tipo: 'deslizar',
      desdePos: [-0.04, 1.48, 2.18],
      hastaPos: [0.0, 1.46, 2.08],
      desdeObj: [0.02, 1.24, -0.58],
      hastaObj: [0.04, 1.24, -0.56],
      fovDesde: 44,
      fovHasta: 43,
    },
    {
      t0: tOtro + 0.6,
      t1: duracion,
      tipo: 'deslizar',
      desdePos: [0.0, 1.46, 2.28],
      hastaPos: [0.02, 1.44, 2.48],
      desdeObj: [0.02, 1.24, -0.52],
      hastaObj: [0.0, 1.22, -0.45],
      fovDesde: 45,
      fovHasta: 46,
    },
  ],
  actualizar(ctx, t, p, { elementos }) {
    const { sala, persona, telPropio, pedExtrano, telExtrano } = elementos;
    sala.actualizar(t);

    const kCierra = tramo(t, tCierra - 0.1, tCierra + 0.35);
    const kOtro = tramo(t, tOtro + 0.65, tOtro + 1.15);
    let expr = 'feliz';
    let exprAnt = 'neutral';
    let mezExpr = 1;
    let anim = 'hablar';
    let animAnt = 'respirar';
    let mezAnim = 1;

    if (t >= tCierra - 0.1 && t < tOtro + 0.65) {
      exprAnt = 'feliz';
      expr = 'panico';
      mezExpr = kCierra;
      animAnt = 'hablar';
      anim = 'asustarse';
      mezAnim = kCierra;
    } else if (t >= tOtro + 0.65) {
      exprAnt = 'panico';
      expr = 'sorpresa';
      mezExpr = Math.min(1, kOtro * 0.7);
      animAnt = 'asustarse';
      anim = 'asustarse';
      mezAnim = 1;
    }

    persona.actualizar({
      animacion: anim,
      animacionAnterior: animAnt,
      mezclaAnimacion: mezAnim,
      expresion: expr,
      expresionAnterior: exprAnt,
      mezclaExpresion: mezExpr,
      t,
      progreso: p,
      camara: ctx.camara,
    });

    // Teléfono propio cambia a bloqueo rojo en "cierra"
    const bloqueado = t >= tCierra;
    telPropio.mostrar(bloqueado ? 'bloqueado' : 'sms_codigo', bloqueado ? 1.15 : 1.08);
    telPropio.alumbrar(bloqueado ? 1.35 : 1.0);
    const vib = bloqueado ? Math.sin(t * 58) * 0.015 * Math.max(0, 1 - (t - tCierra) / 0.6) : 0;
    telPropio.grupo.position.x = 0.38 + vib;

    // Teléfono del extraño reemplaza visualmente al primer pedestal en la última fase
    const entraExt = tramo(t, tOtro + 0.65, tOtro + 1.1);
    telExtrano.grupo.visible = entraExt > 0.02;
    pedExtrano.grupo.visible = entraExt > 0.02;
    telExtrano.grupo.position.x = 0.36 + (1 - entraExt) * 0.62;
    pedExtrano.grupo.position.x = telExtrano.grupo.position.x;
    telExtrano.alumbrar(1.2 * entraExt);

    // Oculta el teléfono propio detrás al llegar el del extraño para evitar z-overlap
    telPropio.grupo.visible = entraExt < 0.75;

    // Rótulos 2D (siempre visibles y sin tapar la cara)
    const opCodigo = 1 - tramo(t, tCierra - 0.12, tCierra + 0.1);
    elCodigo.style.opacity = opCodigo.toFixed(3);
    elCodigo.style.transform = `translateX(-50%) scale(${(0.94 + 0.06 * tramo(t, 0, 0.3)).toFixed(3)})`;
    elDigs.forEach((el, i) => {
      const k = tramo(t, tCodigo + i * 0.15, tCodigo + i * 0.15 + 0.18);
      el.style.borderColor = k > 0.5 ? '#fde047' : '#64748b';
      el.style.color = k > 0.5 ? '#fff8dc' : '#94a3b8';
      el.style.transform = `translateY(${((1 - k) * 5).toFixed(1)}px)`;
    });

    const opAlerta = tramo(t, tCierra - 0.06, tCierra + 0.16) * (1 - tramo(t, tOtro + 0.55, tOtro + 0.8));
    elAlerta.style.opacity = opAlerta.toFixed(3);
    elAlerta.style.transform = `translateX(-50%) scale(${(0.94 + 0.06 * opAlerta).toFixed(3)})`;

    const opIntruder = tramo(t, tOtro + 0.72, tOtro + 1.05);
    const pulsoN = 1 + 0.035 * Math.sin(Math.max(0, t - tNombre) * 7);
    elIntruder.style.opacity = opIntruder.toFixed(3);
    elIntruder.style.transform = `translateX(-50%) scale(${((0.94 + 0.06 * opIntruder) * (t >= tNombre ? pulsoN : 1)).toFixed(3)})`;
  },
});

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
