// Muestra de estilo: Estudio 3D + POV (tipo policoria_dos_pupilas + rótulos 2D)
// Gancho (9.93 s): «Miras el cielo persiguiendo un gusano transparente que flota dentro de tu ojo.
// Ignorarlo si se multiplica de golpe puede dejarte ciego sin dolor.»
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import { crearCapa2D } from '@libreria/capas2d.js';
import {
  V3, lim, suave, mez, azar, mate, malla, lienzo,
  crearTubo, crearLuces, parpadea,
} from '@libreria/piezas3d/index.js';
import { crearPersona } from '../../utileria/_reuso/policoria_dos_pupilas/utileria/persona.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({
  contenedor,
  colorFondo: 0x5ea6eb,
  tipoCamara: 'perspectiva',
  fov: 42,
  grosorContorno: 0,
});
const r = base.renderizador || base.renderer;
if (r) {
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.08;
}

const { id, duracion } = manifiesto.beats[0];
void anclas;

// ─── Textura procedural de cielo azul luminoso limpio (sin pelotas 3D en el centro) ──
function crearTexturaCielo() {
  return lienzo(512, 1024, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0.0, '#185eb5');
    grad.addColorStop(0.38, '#3f8de0');
    grad.addColorStop(0.75, '#8bc5f5');
    grad.addColorStop(1.0, '#d8eeff');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 1024);

    // Halo solar cálido arriba-izquierda
    const sol = g.createRadialGradient(95, 195, 10, 95, 195, 250);
    sol.addColorStop(0.0, 'rgba(255, 252, 232, 0.92)');
    sol.addColorStop(0.24, 'rgba(255, 245, 204, 0.42)');
    sol.addColorStop(0.65, 'rgba(255, 242, 195, 0.08)');
    sol.addColorStop(1.0, 'rgba(255, 242, 195, 0)');
    g.fillStyle = sol;
    g.fillRect(0, 0, 512, 1024);

    // Nubes muy suaves solo en la franja baja y esquinas para dejar el centro azul puro
    const nubes = [
      [420, 260, 145, 42, 0.24],
      [85, 810, 210, 56, 0.34],
      [395, 865, 225, 62, 0.38],
      [230, 945, 260, 72, 0.45],
    ];
    for (const [cx, cy, rx, ry, op] of nubes) {
      g.save();
      g.translate(cx, cy);
      g.scale(1, ry / rx);
      const ng = g.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      ng.addColorStop(0, `rgba(255,255,255,${op})`);
      ng.addColorStop(0.55, `rgba(244,250,255,${op * 0.6})`);
      ng.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = ng;
      g.beginPath();
      g.arc(0, 0, rx, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  });
}

// ─── Textura cálida limpia para la pared trasera (retina sin venas ni gore) ─
function crearTexturaRetina() {
  return lienzo(512, 512, (g) => {
    const grad = g.createRadialGradient(256, 248, 20, 256, 256, 285);
    grad.addColorStop(0.0, '#ffe4ca');
    grad.addColorStop(0.42, '#f5b48b');
    grad.addColorStop(0.78, '#d47c5e');
    grad.addColorStop(1.0, '#9a4a3c');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    // Resplandor central suave donde incide la luz de la pupila
    const mac = g.createRadialGradient(256, 250, 8, 256, 250, 125);
    mac.addColorStop(0, 'rgba(255, 248, 230, 0.50)');
    mac.addColorStop(0.6, 'rgba(255, 226, 195, 0.16)');
    mac.addColorStop(1, 'rgba(255, 210, 175, 0)');
    g.fillStyle = mac;
    g.fillRect(0, 0, 512, 512);
  });
}

// ─── Filamento orgánico de colágeno (un solo tubo suave de puntas finas, sin palitos/bolitas) ─
function crearFilamentoOrganico(semilla, escala = 1, oscuro = false) {
  const mat = new THREE.MeshStandardMaterial({
    color: oscuro ? '#1e2736' : '#35485e',
    roughness: 0.42,
    metalness: 0.0,
    transparent: true,
    opacity: oscuro ? 0.84 : 0.68,
  });

  const pts = [];
  const rads = [];
  const n = 7;
  for (let i = 0; i < n; i += 1) {
    const u = i / (n - 1);
    const s = u - 0.5;
    const x = s * 0.52 * escala + Math.sin(semilla * 2.9 + i * 1.1) * 0.09 * escala;
    const y = Math.cos(semilla * 2.1 + i * 0.85) * 0.14 * escala;
    const z = Math.sin(semilla * 1.6 + i * 1.3) * 0.05 * escala;
    pts.push(V3(x, y, z));

    // Grosor orgánico: puntas muy finas y ligeros ensanchamientos suaves en medio
    const envolvente = Math.sin(u * Math.PI);
    const nudo = 0.65 + 0.55 * Math.abs(Math.sin(semilla * 4.3 + i * 1.7));
    const baseR = (oscuro ? 0.022 : 0.018) * escala;
    rads.push(Math.max(0.0025 * escala, baseR * envolvente * nudo));
  }

  const filamento = crearTubo(mat, { seg: 32, lados: 14, punta: 1 });
  filamento.poner(pts, rads);
  filamento.castShadow = true;
  filamento.receiveShadow = false;
  return filamento;
}

// ─── Capa 2D para POV de gusanos refractivos + rótulos limpios ─────────────
const capa2D = crearCapa2D({ contenedor, ancho: 720, alto: 1280, zIndex: 4500, id: 'capa-muestra-pov' });
const ns = 'http://www.w3.org/2000/svg';
const svg = document.createElementNS(ns, 'svg');
svg.setAttribute('viewBox', '0 0 720 1280');
svg.setAttribute('width', '720');
svg.setAttribute('height', '1280');
Object.assign(svg.style, { position: 'absolute', inset: '0', pointerEvents: 'none' });
capa2D.raiz.appendChild(svg);

const defs = document.createElementNS(ns, 'defs');
defs.innerHTML = `
  <filter id="blur-suave" x="-25%" y="-25%" width="150%" height="150%">
    <feGaussianBlur stdDeviation="2.0" />
  </filter>
  <filter id="blur-halo" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation="5.0" />
  </filter>
  <radialGradient id="vignette-ojo" cx="50%" cy="50%" r="54%">
    <stop offset="60%" stop-color="rgba(16,44,72,0)" />
    <stop offset="86%" stop-color="rgba(42,108,158,0.28)" />
    <stop offset="100%" stop-color="rgba(12,26,46,0.68)" />
  </radialGradient>
`;
svg.appendChild(defs);

// Grupo POV de gusanos flotantes en el cielo azul (muy legibles sobre el azul limpio)
const grupoPOV = document.createElementNS(ns, 'g');
grupoPOV.innerHTML = `
  <!-- Gusano héroe central translúcido con halo refractivo y sombra grisácea -->
  <g id="gusano-1" transform="translate(345, 575)">
    <path d="M -115 -75 C -45 -135, 35 -25, 90 -65 C 145 -100, 175 -10, 115 55 C 65 110, -15 90, -45 150"
          fill="none" stroke="rgba(255,255,255,0.68)" stroke-width="32" stroke-linecap="round" filter="url(#blur-halo)"/>
    <path d="M -115 -75 C -45 -135, 35 -25, 90 -65 C 145 -100, 175 -10, 115 55 C 65 110, -15 90, -45 150"
          fill="none" stroke="rgba(26,48,82,0.44)" stroke-width="18" stroke-linecap="round" filter="url(#blur-suave)"/>
    <path d="M -115 -75 C -45 -135, 35 -25, 90 -65 C 145 -100, 175 -10, 115 55 C 65 110, -15 90, -45 150"
          fill="none" stroke="rgba(235,248,255,0.88)" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="16 11"/>
    <circle cx="-72" cy="-92" r="14" fill="rgba(255,255,255,0.58)" stroke="rgba(26,48,82,0.50)" stroke-width="3.5" filter="url(#blur-suave)"/>
    <circle cx="18" cy="-56" r="17" fill="rgba(255,255,255,0.55)" stroke="rgba(26,48,82,0.45)" stroke-width="3.5" filter="url(#blur-suave)"/>
    <circle cx="122" cy="-18" r="13" fill="rgba(255,255,255,0.58)" stroke="rgba(26,48,82,0.50)" stroke-width="3.5" filter="url(#blur-suave)"/>
    <circle cx="38" cy="92" r="15" fill="rgba(255,255,255,0.54)" stroke="rgba(26,48,82,0.45)" stroke-width="3.5" filter="url(#blur-suave)"/>
  </g>
  <!-- Segundo hilo fino arriba-derecha -->
  <g id="gusano-2" transform="translate(525, 395) rotate(-14)">
    <path d="M -62 -22 C -18 -62, 42 18, 82 -14 C 110 -34, 98 32, 48 60"
          fill="none" stroke="rgba(255,255,255,0.58)" stroke-width="22" stroke-linecap="round" filter="url(#blur-halo)"/>
    <path d="M -62 -22 C -18 -62, 42 18, 82 -14 C 110 -34, 98 32, 48 60"
          fill="none" stroke="rgba(28,50,86,0.36)" stroke-width="11" stroke-linecap="round" filter="url(#blur-suave)"/>
    <circle cx="12" cy="-20" r="10" fill="rgba(255,255,255,0.55)" stroke="rgba(28,50,86,0.44)" stroke-width="2.5" filter="url(#blur-suave)"/>
    <circle cx="76" cy="20" r="9" fill="rgba(255,255,255,0.55)" stroke="rgba(28,50,86,0.44)" stroke-width="2.5" filter="url(#blur-suave)"/>
  </g>
  <!-- Burbujas translúcidas abajo-izquierda -->
  <g id="burbujas-pov" transform="translate(175, 760)">
    <circle cx="0" cy="0" r="18" fill="rgba(255,255,255,0.45)" stroke="rgba(26,48,82,0.45)" stroke-width="3.5" filter="url(#blur-suave)"/>
    <circle cx="34" cy="28" r="11" fill="rgba(255,255,255,0.48)" stroke="rgba(26,48,82,0.42)" stroke-width="2.8" filter="url(#blur-suave)"/>
    <circle cx="-22" cy="42" r="13" fill="rgba(255,255,255,0.44)" stroke="rgba(26,48,82,0.40)" stroke-width="2.8" filter="url(#blur-suave)"/>
  </g>
`;
svg.appendChild(grupoPOV);

// Viñeta óptica suave para el interior del ojo + destello lateral de alerta
const viñeta = document.createElementNS(ns, 'rect');
viñeta.setAttribute('x', '0');
viñeta.setAttribute('y', '0');
viñeta.setAttribute('width', '720');
viñeta.setAttribute('height', '1280');
viñeta.setAttribute('fill', 'url(#vignette-ojo)');
viñeta.setAttribute('opacity', '0');
svg.appendChild(viñeta);

const destelloLateral = document.createElementNS(ns, 'path');
destelloLateral.setAttribute('d', 'M 692 250 Q 612 540 692 850 L 720 850 L 720 250 Z');
destelloLateral.setAttribute('fill', 'rgba(255, 246, 200, 0.85)');
destelloLateral.setAttribute('filter', 'url(#blur-halo)');
destelloLateral.setAttribute('opacity', '0');
svg.appendChild(destelloLateral);

// Rótulo limpio 2D (3d_con_rotulos_2d) en zona segura superior
const cajaRotulo = document.createElement('div');
Object.assign(cajaRotulo.style, {
  position: 'absolute',
  top: '132px',
  left: '44px',
  right: '44px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '8px',
  pointerEvents: 'none',
  fontFamily: '"Montserrat", "Bahnschrift", "Segoe UI", system-ui, sans-serif',
});
const pillTag = document.createElement('div');
Object.assign(pillTag.style, {
  padding: '8px 20px',
  borderRadius: '999px',
  background: 'rgba(13, 27, 48, 0.78)',
  border: '1.5px solid rgba(255, 255, 255, 0.34)',
  color: '#d9eeff',
  fontSize: '20px',
  fontWeight: '700',
  letterSpacing: '1.8px',
  textTransform: 'uppercase',
});
const tituloRotulo = document.createElement('div');
Object.assign(tituloRotulo.style, {
  padding: '12px 26px',
  borderRadius: '18px',
  background: 'rgba(12, 24, 44, 0.82)',
  border: '2px solid rgba(255, 255, 255, 0.28)',
  color: '#ffffff',
  fontSize: '34px',
  fontWeight: '800',
  textAlign: 'center',
  lineHeight: '1.18',
  boxShadow: '0 10px 28px rgba(0, 0, 0, 0.28)',
});
cajaRotulo.appendChild(pillTag);
cajaRotulo.appendChild(tituloRotulo);
capa2D.raiz.appendChild(cajaRotulo);

// ─── Construcción de los actos dentro del Beat 01 ──────────────────────────
const beat = {
  id,
  duracion,
  preparar(ctx) {
    const grupo = new THREE.Group();
    ctx.escena.add(grupo);

    // Luces estilo policoria_dos_pupilas
    const luces = crearLuces(grupo);
    luces.poner({ modo: 'sol', de: [1.8, 3.2, 2.6], contra: [-2.0, 2.2, -1.8] });
    const amb = new THREE.AmbientLight(0xdcecff, 0.55);
    grupo.add(amb);

    const texCielo = crearTexturaCielo();

    // ── ACTO A: Cielo POV limpio ──────────────────────────────────────────
    const grupoCielo = new THREE.Group();
    const matCielo = new THREE.MeshBasicMaterial({ map: texCielo, side: THREE.DoubleSide });
    const planoCielo = new THREE.Mesh(new THREE.PlaneGeometry(16, 26), matCielo);
    planoCielo.position.set(0, 0, -9);
    grupoCielo.add(planoCielo);
    grupo.add(grupoCielo);

    // ── ACTO B: Personaje Estudio 3D en exterior soleado ──────────────────
    const grupoExterior = new THREE.Group();
    const fondoExt = new THREE.Mesh(new THREE.PlaneGeometry(18, 22), matCielo);
    fondoExt.position.set(0, 3.2, -6.5);
    grupoExterior.add(fondoExt);

    const suelo = malla(new THREE.PlaneGeometry(18, 18), mate('#73a86b', { roughness: 0.92 }), 0, 0, 0);
    suelo.rotation.x = -Math.PI / 2;
    suelo.receiveShadow = true;
    grupoExterior.add(suelo);

    const colina = malla(new THREE.SphereGeometry(6.5, 32, 20), mate('#5d9658', { roughness: 0.95 }), 0, -4.6, -4.2);
    colina.scale.set(1.6, 0.85, 0.7);
    grupoExterior.add(colina);

    const arboles = [[-2.2, -3.6, 1.15], [2.4, -3.9, 1.25], [-0.9, -4.8, 0.95], [1.2, -4.6, 1.0]];
    const matTronco = mate('#6e4e37', { roughness: 0.9 });
    const matCopa = mate('#498249', { roughness: 0.88 });
    for (const [ax, az, sc] of arboles) {
      const tr = malla(new THREE.CylinderGeometry(0.12 * sc, 0.18 * sc, 1.6 * sc, 12), matTronco, ax, 0.8 * sc, az);
      const cp = malla(new THREE.SphereGeometry(0.95 * sc, 18, 14), matCopa, ax, 2.0 * sc, az);
      cp.scale.set(1.15, 0.9, 0.95);
      grupoExterior.add(tr, cp);
    }

    // Personaje protagonista (acabado exacto policoria_dos_pupilas)
    const persona = crearPersona('papa', { ropa: 'camisa' });
    for (const o of persona.ojos) {
      o.globo.u.uVenas.value = 0.0;
    }
    persona.brilloOjos({ ventana: [-0.6, 0.9, 0.8], reflejo: 1.35, luz: 1.15 });
    grupoExterior.add(persona.grupo);
    grupo.add(grupoExterior);

    // ── ACTO C: Interior del ojo (esfera de gelatina limpia + retina + sombras) ──
    const grupoInterior = new THREE.Group();

    const matRetina = new THREE.MeshStandardMaterial({
      map: crearTexturaRetina(),
      roughness: 0.78,
      metalness: 0.0,
      side: THREE.BackSide,
    });
    const cavidad = new THREE.Mesh(new THREE.SphereGeometry(2.8, 48, 36), matRetina);
    cavidad.receiveShadow = true;
    grupoInterior.add(cavidad);

    // Cúpula translúcida interior de gelatina celeste limpia
    const matGel = new THREE.MeshPhysicalMaterial({
      color: 0x8fd4fa,
      roughness: 0.12,
      metalness: 0.0,
      transparent: true,
      opacity: 0.22,
      side: THREE.BackSide,
    });
    const gelatina = new THREE.Mesh(new THREE.SphereGeometry(2.52, 36, 28), matGel);
    grupoInterior.add(gelatina);

    // Luz focal entrando por la pupila: proyecta sombras reales muy legibles sobre la retina cálida
    const luzPupila = new THREE.SpotLight(0xffe6c2, 11.0, 10, Math.PI / 3.1, 0.42, 1.0);
    luzPupila.position.set(0.18, 0.22, 2.35);
    luzPupila.target.position.set(-0.08, -0.06, -2.6);
    luzPupila.castShadow = true;
    luzPupila.shadow.mapSize.set(1024, 1024);
    luzPupila.shadow.bias = -0.0008;
    luzPupila.shadow.radius = 5;
    grupoInterior.add(luzPupila, luzPupila.target);

    const luzRellenoInt = new THREE.PointLight(0x88c9f2, 1.4, 8);
    luzRellenoInt.position.set(-1.0, 0.8, 1.0);
    grupoInterior.add(luzRellenoInt);

    // 4 filamentos orgánicos base flotando (se ven limpios y proyectan sombra en la retina)
    const grumosBase = [];
    const posBase = [
      [-0.36, 0.24, -0.78, 1.25, 1.1],
      [0.34, -0.14, -0.95, 1.05, 2.7],
      [-0.12, -0.46, -0.68, 0.92, 4.3],
      [0.20, 0.56, -1.05, 0.85, 5.9],
    ];
    for (const [gx, gy, gz, sc, sem] of posBase) {
      const gr = crearFilamentoOrganico(sem, sc, false);
      gr.position.set(gx, gy, gz);
      gr.userData = { base: V3(gx, gy, gz), sem };
      grupoInterior.add(gr);
      grumosBase.push(gr);
    }

    // 22 filamentos oscuros que brotan de golpe en la señal de alerta
    const grumosAlerta = [];
    for (let i = 0; i < 22; i += 1) {
      const ang = azar(i * 17 + 3) * Math.PI * 2;
      const rad = 0.14 + azar(i * 23 + 11) * 1.08;
      const gx = Math.cos(ang) * rad * 0.92;
      const gy = Math.sin(ang) * rad * 1.25;
      const gz = -0.42 - azar(i * 31 + 5) * 1.10;
      const sc = 0.55 + azar(i * 41 + 9) * 0.70;
      const gr = crearFilamentoOrganico(10 + i * 1.9, sc, true);
      gr.position.set(gx, gy, gz);
      gr.scale.setScalar(0.001);
      gr.visible = false;
      gr.userData = { base: V3(gx, gy, gz), sc, retardo: (i / 22) * 0.85, sem: 10 + i * 1.9 };
      grupoInterior.add(gr);
      grumosAlerta.push(gr);
    }

    grupo.add(grupoInterior);

    ctx.estado = {
      grupo, luces, amb,
      grupoCielo,
      grupoExterior, persona,
      grupoInterior, luzPupila, grumosBase, grumosAlerta,
    };
  },

  actualizar(ctx, t) {
    const s = ctx.estado;
    const cam = ctx.camara;

    // 4 momentos nítidos distribuidos a lo largo del gancho (9.93 s):
    // 0.00–1.80: POV cielo con gusanos huyendo
    // 1.80–4.30: Personaje Estudio 3D mirando al cielo y tallándose el ojo
    // 4.30–5.30: Acercamiento directo al ojo derecho
    // 5.30–7.50: Interior limpio del ojo (gelatina + 4 grumos proyectando sombra en retina)
    // 7.50–9.93: Señal de alerta (multiplicación brusca en lluvia de grumos oscuros)
    const T_ACTO_B = 1.80;
    const T_ZOOM_OJO = 4.30;
    const T_ACTO_C = 5.30;
    const T_MULTIPLICA = 7.50;

    const enA = t < T_ACTO_B;
    const enB = t >= T_ACTO_B && t < T_ACTO_C;
    const enC = t >= T_ACTO_C;

    s.grupoCielo.visible = enA;
    s.grupoExterior.visible = enB;
    s.grupoInterior.visible = enC;
    grupoPOV.style.display = enA ? 'block' : 'none';

    if (enA) {
      // ── ACTO A: POV mirando al cielo con gusanos huyendo ────────────────
      const pA = lim(t / T_ACTO_B);
      const eA = suave(pA);
      cam.fov = mez(46, 42, eA);
      cam.position.set(mez(-0.15, 0.35, eA), mez(0.0, 0.45, eA), 3.6);
      cam.lookAt(mez(-0.1, 0.65, eA), mez(0.0, 0.75, eA), -9);
      cam.updateProjectionMatrix();

      const huida = suave(lim((t - 0.30) / 1.25));
      const g1 = document.getElementById('gusano-1');
      const g2 = document.getElementById('gusano-2');
      const bP = document.getElementById('burbujas-pov');
      if (g1) {
        const dx = mez(0, 120, huida) + Math.sin(t * 2.8) * 7;
        const dy = mez(0, -105, huida) + Math.cos(t * 2.2) * 5;
        const rot = mez(-6, 14, huida);
        g1.setAttribute('transform', `translate(${(345 + dx).toFixed(1)}, ${(575 + dy).toFixed(1)}) rotate(${rot.toFixed(1)})`);
      }
      if (g2) {
        const dx = mez(0, 82, huida);
        const dy = mez(0, -72, huida);
        g2.setAttribute('transform', `translate(${(525 + dx).toFixed(1)}, ${(395 + dy).toFixed(1)}) rotate(${(-14 + huida * 10).toFixed(1)})`);
      }
      if (bP) {
        const dx = mez(0, 90, huida);
        const dy = mez(0, -64, huida);
        bP.setAttribute('transform', `translate(${(175 + dx).toFixed(1)}, ${(760 + dy).toFixed(1)})`);
      }

      viñeta.setAttribute('opacity', '0');
      destelloLateral.setAttribute('opacity', '0');

      pillTag.textContent = 'VISTA EN PRIMERA PERSONA';
      pillTag.style.background = 'rgba(13, 45, 92, 0.82)';
      pillTag.style.color = '#d8f0ff';
      tituloRotulo.textContent = '¿Gusanos flotando en el cielo?';
      tituloRotulo.style.borderColor = 'rgba(255, 255, 255, 0.38)';
    } else if (enB) {
      // ── ACTO B: Personaje Estudio 3D mirando cielo, tallándose ojo + zoom al ojo ──
      const tb = t - T_ACTO_B;
      const pZoom = suave(lim((t - T_ZOOM_OJO) / (T_ACTO_C - T_ZOOM_OJO)));

      const alturaP = s.persona.alto;
      const parp = parpadea(t, [2.35, 3.85]);

      // Mano derecha sube cerca del ojo derecho (tallándose con gesto cotidiano)
      const subeMano = suave(lim((tb - 0.25) / 0.75)) * (1 - pZoom);
      const vaiven = Math.sin(tb * 8.0) * 0.016 * subeMano;
      const manoD = {
        loc: true,
        en: [
          mez(-0.36, -0.22 + vaiven, subeMano),
          mez(0.06, 1.24 + Math.abs(vaiven) * 0.35, subeMano),
          mez(0.10, 0.36, subeMano),
        ],
        dedos: [0.35, 0.85, -0.3],
        palma: [0.1, -0.2, -0.9],
        pose: subeMano > 0.35 ? 'puño' : 'relajada',
      };
      const manoI = {
        loc: true,
        en: [0.36, 0.04, 0.09],
        dedos: [-0.1, -0.95, 0.15],
        palma: [-0.9, 0.1, 0.1],
        pose: 'relajada',
      };

      s.persona.posar({
        pos: [0, alturaP, 0],
        giro: mez(-0.16, -0.03, pZoom),
        inclina: mez(-0.04, 0.0, pZoom),
        cabeza: [
          mez(-0.18, -0.02, pZoom),
          mez(0.12, 0.02, pZoom),
          mez(-0.04, 0.0, pZoom),
        ],
        manoD,
        manoI,
        cara: {
          cejaI: mez(0.32, 0.12, pZoom),
          cejaD: mez(-0.14, 0.08, pZoom),
          abre: lim(1 - parp * 0.85),
          mira: [mez(0.22, 0.0, pZoom), mez(0.24, 0.0, pZoom)],
          boca: -0.14,
          abreBoca: 0.012,
          luz: 0.65,
        },
      });

      const ojoD = s.persona.punto('ojoD');
      const posIni = V3(-0.36, alturaP + 1.28, 2.38);
      const objIni = V3(-0.02, alturaP + 1.18, 0.05);
      const posFin = ojoD.clone().add(V3(-0.02, 0.0, 0.32));
      const objFin = ojoD.clone();

      cam.position.lerpVectors(posIni, posFin, pZoom);
      cam.lookAt(objIni.clone().lerp(objFin, pZoom));
      cam.fov = mez(40, 28, pZoom);
      cam.updateProjectionMatrix();

      viñeta.setAttribute('opacity', (pZoom * 0.45).toFixed(2));
      destelloLateral.setAttribute('opacity', '0');

      pillTag.textContent = pZoom > 0.45 ? 'ENTRANDO AL OJO' : 'ESTUDIO 3D · PERSONAJE';
      pillTag.style.background = 'rgba(13, 35, 68, 0.82)';
      pillTag.style.color = '#d8f0ff';
      tituloRotulo.textContent = pZoom > 0.45 ? 'Flotan por dentro' : 'No salen aunque te talles';
      tituloRotulo.style.borderColor = 'rgba(255, 255, 255, 0.35)';
    } else if (enC) {
      // ── ACTO C: Interior del ojo (gelatina limpia + sombras + multiplicación) ──
      const tc = t - T_ACTO_C;
      const pMult = suave(lim((t - T_MULTIPLICA) / 1.25));

      cam.fov = mez(45, 51, pMult);
      const panX = Math.sin(tc * 0.6) * 0.12;
      const panY = Math.cos(tc * 0.45) * 0.08;
      cam.position.set(panX, panY, 1.55 - lim(tc / 5.0) * 0.18);
      cam.lookAt(panX * 0.3, panY * 0.3, -2.2);
      cam.updateProjectionMatrix();

      for (const gr of s.grumosBase) {
        const { base: b0, sem } = gr.userData;
        gr.position.set(
          b0.x + Math.sin(tc * 0.85 + sem) * 0.07,
          b0.y + Math.cos(tc * 0.7 + sem * 1.3) * 0.06,
          b0.z + Math.sin(tc * 0.5 + sem * 0.7) * 0.04,
        );
        gr.rotation.set(tc * 0.2 + sem, tc * 0.25 + sem, Math.sin(tc * 0.45 + sem) * 0.3);
      }

      for (const gr of s.grumosAlerta) {
        const { base: b0, sc, retardo, sem } = gr.userData;
        const k = suave(lim((t - (T_MULTIPLICA + retardo)) / 0.40));
        gr.visible = k > 0.01;
        if (gr.visible) {
          gr.scale.setScalar(sc * k);
          gr.position.set(
            b0.x + Math.sin(tc * 1.2 + sem) * 0.06,
            b0.y + (1 - k) * 0.28 + Math.cos(tc * 1.0 + sem) * 0.05,
            b0.z,
          );
          gr.rotation.set(tc * 0.3 + sem, tc * 0.35 + sem, sem);
        }
      }

      const pulsoDestello = pMult > 0.2 ? (0.45 + 0.45 * Math.abs(Math.sin((t - T_MULTIPLICA) * 5.0))) * pMult : 0;
      s.luzPupila.intensity = mez(11.0, 9.0, pMult) + pulsoDestello * 3.0;

      viñeta.setAttribute('opacity', mez(0.45, 0.76, pMult).toFixed(2));
      destelloLateral.setAttribute('opacity', pulsoDestello.toFixed(2));

      if (pMult < 0.25) {
        pillTag.textContent = 'INTERIOR DEL OJO · GELATINA';
        pillTag.style.background = 'rgba(20, 56, 86, 0.86)';
        pillTag.style.color = '#bce7ff';
        tituloRotulo.textContent = 'Sombras sobre la retina';
        tituloRotulo.style.borderColor = 'rgba(160, 224, 255, 0.48)';
      } else {
        pillTag.textContent = '⚠ SEÑAL DE ALERTA · SIN DOLOR';
        pillTag.style.background = 'rgba(166, 28, 36, 0.90)';
        pillTag.style.color = '#ffe5e7';
        tituloRotulo.textContent = 'Si se multiplican de golpe';
        tituloRotulo.style.borderColor = 'rgba(255, 125, 125, 0.72)';
      }
    }
  },
};

crearTimeline(
  base,
  crearHUD({ contenedor }),
  sincronizarBeatsConProyecto([beat], manifiesto),
  { fpsPorDefecto: 30 },
);
