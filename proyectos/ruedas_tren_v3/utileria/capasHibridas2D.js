import { ANCLAS } from './anclasPalabras.js';
import { hash01, tramo, ease, lim } from '@libreria/papel2d/index.js';

const PALABRAS_ACENTO = new Set([
  'QUINIENTAS', 'TONELADAS', 'VOLANTE', 'PERO', 'BORDE', 'NI', 'SIQUIERA', 'TOCA',
  'FLOTA', 'AIRE', 'VOLANDO', 'DIFERENCIAL', 'DISTINTO', 'SUELDA', 'SOLDADAS', 'BLOQUEADAS',
  'BRUTAL', 'EXTERIOR', 'INTERIOR', 'LARGO', 'PATINA', 'DESCARRILANDO', 'BOCA', 'FONDO',
  'VEINTE', 'ANCHA', 'ANGOSTA', 'CENTÍMETRO', 'APOYO', 'DIÁMETRO', 'PAUSA', 'GUSTA',
  'COMPÁRTELO', 'CENTRO', 'SENSORES', 'COMPUTADORA', 'INERCIA', 'DOBLA', 'AUTOCENTRADOR',
  'VAIVÉN', 'CAZA', 'BALA', 'CUARENTA', 'TRESCIENTOS', 'PESTAÑA', 'RESCATE', 'MILÍMETROS',
  'EMERGENCIA', 'CHILLIDO', 'FRENOS', 'ROZÓ', 'CINTURÓN', 'CAEN', 'DOBLAN', 'FELICIDADES',
  'COMENTA', 'MÁNDASELO',
]);

function limpiarPalabra(p) {
  return String(p || '')
    .toUpperCase()
    .replace(/[.,;:!?¡¿"'()]/g, '')
    .trim();
}

function crearSvgElemento(tag, attrs = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

/**
 * Capa híbrida 2D determinista para ruedas_tren_v3 (zIndex 5200..5400, debajo de HUD 9999 y fxPantalla 5600).
 * Gestiona:
 * - Velo luminoso superior opcional (para garantizar legibilidad del titular HUD)
 * - Subtítulos karaoke palabra a palabra en zona segura y: 872..960
 * - Badge / sello de impacto en zona bomba y: 238..332
 * - Tarjeta informativa o comparativa compacta
 * - Panel CTA estilo Facebook (beat_12) con 18 likes/corazones SVG voladores (cero emojis Unicode!)
 * - Tarjeta Reto 2 Vasos A vs B (beats 23 y 24)
 */
export function crearCapasHibridas2D(contenedor) {
  const existente = contenedor.querySelector('#capas-hibridas-v3');
  if (existente) existente.remove();

  const raiz = document.createElement('div');
  raiz.id = 'capas-hibridas-v3';
  raiz.style.cssText = [
    'position:absolute', 'inset:0', 'width:720px', 'height:1280px',
    'pointer-events:none', 'overflow:hidden', 'z-index:5200',
    'font-family:"Bahnschrift","Montserrat","Segoe UI",system-ui,sans-serif',
  ].join(';');
  contenedor.appendChild(raiz);

  // 1) Velo luminoso superior sutil para legibilidad del titular HUD
  const veloSup = document.createElement('div');
  veloSup.style.cssText = [
    'position:absolute', 'left:0', 'top:0', 'width:720px', 'height:218px',
    'background:linear-gradient(180deg, rgba(244,247,240,0.78) 0%, rgba(244,247,240,0.40) 68%, rgba(244,247,240,0) 100%)',
    'opacity:0',
  ].join(';');
  raiz.appendChild(veloSup);

  // 2) Badge / Sello de impacto compacto (zona segura bomba: y 226..295)
  const badge = document.createElement('div');
  badge.style.cssText = [
    'position:absolute', 'left:50%', 'top:238px',
    'transform:translate(-50%,-50%) scale(0.9)',
    'padding:7px 20px', 'border-radius:12px',
    'border:3.5px solid #141414', 'box-shadow:0 5px 0 rgba(20,20,20,0.20)',
    'font-size:24px', 'font-weight:900', 'letter-spacing:0.04em',
    'text-transform:uppercase', 'white-space:nowrap', 'opacity:0',
  ].join(';');
  raiz.appendChild(badge);

  // 3) Tarjeta compacta de datos / comparativa (zona segura bomba por defecto: y 240)
  const tarjetaDatos = document.createElement('div');
  tarjetaDatos.style.cssText = [
    'position:absolute', 'left:50%', 'top:240px',
    'transform:translate(-50%,-50%)',
    'min-width:380px', 'max-width:590px', 'padding:8px 18px',
    'border-radius:14px', 'background:rgba(248,247,241,0.95)',
    'border:3.5px solid #141414', 'box-shadow:0 5px 0 rgba(20,20,20,0.16)',
    'display:flex', 'align-items:center', 'justify-content:space-around', 'gap:18px',
    'opacity:0',
  ].join(';');
  raiz.appendChild(tarjetaDatos);

  // 4) Panel CTA estilo Facebook (beat_12)
  const panelCTA = document.createElement('div');
  panelCTA.style.cssText = [
    'position:absolute', 'left:62px', 'top:268px', 'width:596px',
    'padding:24px 22px 22px', 'border-radius:24px',
    'background:linear-gradient(180deg, #1E7EF7 0%, #1562CC 100%)',
    'border:4px solid #141414', 'box-shadow:0 12px 0 rgba(20,20,20,0.24)',
    'color:#FFFFFF', 'text-align:center', 'opacity:0',
  ].join(';');

  const pillCTA = document.createElement('div');
  pillCTA.textContent = 'PAUSA RÁPIDA';
  pillCTA.style.cssText = [
    'display:inline-block', 'padding:6px 18px', 'border-radius:999px',
    'background:#FFD447', 'color:#141414', 'border:3px solid #141414',
    'font-size:22px', 'font-weight:900', 'letter-spacing:0.06em', 'margin-bottom:14px',
  ].join(';');

  const preguntaCTA = document.createElement('div');
  preguntaCTA.textContent = '¿ESTE TRUCO YA TE SORPRENDIÓ?';
  preguntaCTA.style.cssText = [
    'font-size:36px', 'font-weight:900', 'line-height:1.12',
    'margin-bottom:22px', 'text-shadow:0 3px 0 rgba(0,0,0,0.28)',
  ].join(';');

  const filaBotones = document.createElement('div');
  filaBotones.style.cssText = 'display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;';

  function crearBotonCTA(etiqueta, tipoIcono) {
    const btn = document.createElement('div');
    btn.style.cssText = [
      'display:flex', 'flex-direction:column', 'align-items:center', 'justify-content:center',
      'gap:8px', 'padding:16px 8px', 'border-radius:18px',
      'background:rgba(255,255,255,0.16)', 'border:3px solid rgba(255,255,255,0.5)',
    ].join(';');

    const svg = crearSvgElemento('svg', { width: 48, height: 48, viewBox: '0 0 48 48' });
    if (tipoIcono === 'like') {
      // Pulgar arriba SVG limpio
      svg.appendChild(crearSvgElemento('path', {
        d: 'M14 22H9a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5V22zm4 18h14.5a3.5 3.5 0 0 0 3.4-2.7l2.4-10A3.5 3.5 0 0 0 34.9 23H27l1.2-7.4a3.2 3.2 0 0 0-5.8-2.3L18 22v18z',
        fill: '#FFFFFF', stroke: '#141414', 'stroke-width': 2.5, 'stroke-linejoin': 'round',
      }));
    } else if (tipoIcono === 'comentar') {
      svg.appendChild(crearSvgElemento('path', {
        d: 'M8 12a4 4 0 0 1 4-4h24a4 4 0 0 1 4 4v17a4 4 0 0 1-4 4H21l-8 7v-7h-1a4 4 0 0 1-4-4V12z',
        fill: '#FFFFFF', stroke: '#141414', 'stroke-width': 2.5, 'stroke-linejoin': 'round',
      }));
    } else {
      svg.appendChild(crearSvgElemento('path', {
        d: 'M28 10l12 12-12 12v-7c-9 0-15 2.8-19 10 1.4-10.5 6.8-18.6 19-20v-7z',
        fill: '#FFFFFF', stroke: '#141414', 'stroke-width': 2.5, 'stroke-linejoin': 'round',
      }));
    }

    const txt = document.createElement('div');
    txt.textContent = etiqueta;
    txt.style.cssText = 'font-size:20px;font-weight:900;letter-spacing:0.03em;color:#FFFFFF;';
    btn.append(svg, txt);
    return { btn, txt };
  }

  const btnLike = crearBotonCTA('ME GUSTA', 'like');
  const btnComentar = crearBotonCTA('COMENTAR', 'comentar');
  const btnCompartir = crearBotonCTA('COMPARTIR', 'compartir');
  filaBotones.append(btnLike.btn, btnComentar.btn, btnCompartir.btn);
  panelCTA.append(pillCTA, preguntaCTA, filaBotones);
  raiz.appendChild(panelCTA);

  // 18 partículas SVG voladoras de like y corazón para beat_12 debajo/fuera de la tarjeta (nunca tapan el texto!)
  const capaParticulasCTA = document.createElement('div');
  capaParticulasCTA.style.cssText = 'position:absolute;inset:0;opacity:0;z-index:1;';
  panelCTA.style.zIndex = '5';
  const particulasCTA = [];
  for (let i = 0; i < 18; i++) {
    const svg = crearSvgElemento('svg', { width: 38, height: 38, viewBox: '0 0 42 42' });
    svg.style.position = 'absolute';
    const esCorazon = i % 2 === 0;
    const circ = crearSvgElemento('circle', {
      cx: 21, cy: 21, r: 19,
      fill: esCorazon ? '#F03E4E' : '#1877F2',
      stroke: '#141414', 'stroke-width': 2.4,
    });
    svg.appendChild(circ);
    if (esCorazon) {
      svg.appendChild(crearSvgElemento('path', {
        d: 'M21 30.5l-1.4-1.3C14.6 24.7 11.5 21.8 11.5 18.2c0-2.8 2.2-5 5-5 1.8 0 3.5.9 4.5 2.3 1-1.4 2.7-2.3 4.5-2.3 2.8 0 5 2.2 5 5 0 3.6-3.1 6.5-8.1 11L21 30.5z',
        fill: '#FFFFFF',
      }));
    } else {
      svg.appendChild(crearSvgElemento('path', {
        d: 'M14 20h-3v10h3V20zm3 10h9.4a2 2 0 0 0 2-1.6l1.3-6a2 2 0 0 0-2-2.4H23l.7-4.2a1.8 1.8 0 0 0-3.3-1.4L17 20v10z',
        fill: '#FFFFFF',
      }));
    }
    capaParticulasCTA.appendChild(svg);
    particulasCTA.push({
      el: svg,
      xBase: i % 2 === 0 ? 48 + hash01(i * 17 + 3) * 240 : 410 + hash01(i * 23 + 7) * 240,
      fase: hash01(i * 31 + 11),
      vel: 0.72 + hash01(i * 41 + 5) * 0.55,
      escala: 0.72 + hash01(i * 53 + 2) * 0.38,
    });
  }
  raiz.appendChild(capaParticulasCTA);

  // 5) Tarjeta Reto 2 Vasos compacta (beats 23) debajo de los vasos y encima del karaoke
  const tarjetaReto = document.createElement('div');
  tarjetaReto.style.cssText = [
    'position:absolute', 'left:54px', 'top:748px', 'width:608px',
    'display:grid', 'grid-template-columns:1fr 1fr', 'gap:14px', 'opacity:0',
  ].join(';');

  function crearCajaOpcion(letra, titulo, color) {
    const box = document.createElement('div');
    box.style.cssText = [
      'padding:10px 10px', 'border-radius:16px',
      'background:rgba(248,247,241,0.95)', 'border:3.5px solid #141414',
      'box-shadow:0 6px 0 rgba(20,20,20,0.18)', 'text-align:center',
    ].join(';');
    const pill = document.createElement('div');
    pill.textContent = letra;
    pill.style.cssText = `display:inline-block;padding:3px 12px;border-radius:8px;background:${color};color:#FFFFFF;border:2.5px solid #141414;font-size:20px;font-weight:900;margin-bottom:4px;`;
    const sub = document.createElement('div');
    sub.textContent = titulo;
    sub.style.cssText = 'font-size:19px;font-weight:900;color:#141414;line-height:1.12;';
    box.append(pill, sub);
    return box;
  }
  const opA = crearCajaOpcion('OPCIÓN A', 'BOCA CON BOCA', '#2E9C5F');
  const opB = crearCajaOpcion('OPCIÓN B', 'FONDO CON FONDO', '#E5392E');
  tarjetaReto.append(opA, opB);
  raiz.appendChild(tarjetaReto);

  // 6) Subtítulos karaoke en zona segura (y 882..960, ancho máx 620 px)
  const cajaKaraoke = document.createElement('div');
  cajaKaraoke.style.cssText = [
    'position:absolute', 'left:48px', 'top:882px', 'width:620px', 'min-height:74px',
    'display:flex', 'align-items:center', 'justify-content:center',
    'opacity:0',
  ].join(';');
  const pildoraKaraoke = document.createElement('div');
  pildoraKaraoke.style.cssText = [
    'display:inline-flex', 'flex-wrap:wrap', 'justify-content:center', 'align-items:center',
    'gap:10px', 'padding:10px 22px', 'border-radius:18px',
    'background:rgba(46,54,68,0.84)', 'border:3px solid #2A303A',
    'box-shadow:0 5px 0 rgba(0,0,0,0.16)',
  ].join(';');
  cajaKaraoke.appendChild(pildoraKaraoke);
  raiz.appendChild(cajaKaraoke);

  let cacheFirmaKaraoke = '';

  function ocultarTodo() {
    veloSup.style.opacity = '0';
    badge.style.opacity = '0';
    tarjetaDatos.style.opacity = '0';
    panelCTA.style.opacity = '0';
    capaParticulasCTA.style.opacity = '0';
    tarjetaReto.style.opacity = '0';
    cajaKaraoke.style.opacity = '0';
  }

  function mostrarVeloSuperior(opacidad = 0.85) {
    veloSup.style.opacity = String(lim(opacidad, 0, 1));
  }

  function mostrarBadge(texto, { opacidad = 1, fondo = '#E5392E', color = '#FFFFFF', rotDeg = 0, escala = 1, y = 238 } = {}) {
    if (opacidad <= 0.02) {
      badge.style.opacity = '0';
      return;
    }
    badge.textContent = texto;
    badge.style.background = fondo;
    badge.style.color = color;
    badge.style.top = `${y}px`;
    badge.style.opacity = String(lim(opacidad, 0, 1));
    badge.style.transform = `translate(-50%,-50%) rotate(${rotDeg.toFixed(2)}deg) scale(${escala.toFixed(3)})`;
  }

  function mostrarTarjetaDatos(items, { opacidad = 1, y = 240 } = {}) {
    if (opacidad <= 0.02 || !items || !items.length) {
      tarjetaDatos.style.opacity = '0';
      return;
    }
    tarjetaDatos.style.top = `${y}px`;
    tarjetaDatos.style.opacity = String(lim(opacidad, 0, 1));
    const firma = items.map((it) => `${it.etiqueta}:${it.valor}:${it.color || ''}`).join('|');
    if (tarjetaDatos.dataset.firma !== firma) {
      tarjetaDatos.dataset.firma = firma;
      tarjetaDatos.innerHTML = '';
      for (const it of items) {
        const col = document.createElement('div');
        col.style.cssText = 'text-align:center;';
        const lbl = document.createElement('div');
        lbl.textContent = it.etiqueta;
        lbl.style.cssText = 'font-size:15px;font-weight:800;color:#4B5563;letter-spacing:0.04em;';
        const val = document.createElement('div');
        val.textContent = it.valor;
        val.style.cssText = `font-size:26px;font-weight:900;color:${it.color || '#141414'};line-height:1.1;`;
        col.append(lbl, val);
        tarjetaDatos.appendChild(col);
      }
    }
  }

  function mostrarPanelCTA(tLocal, duracion, anclaBeat) {
    const pEntra = tramo(tLocal, 0.08, 0.55, ease.outBack);
    const pSale = 1 - tramo(tLocal, duracion - 0.35, duracion, ease.inCubic);
    const op = lim(pEntra * pSale, 0, 1);
    panelCTA.style.opacity = String(op);
    panelCTA.style.transform = `translateY(${((1 - pEntra) * 32).toFixed(1)}px) scale(${(0.92 + 0.08 * pEntra).toFixed(3)})`;

    // Iluminar botones en sus palabras clave de ANCLAS
    const palabras = anclaBeat?.palabras || [];
    const buscarT = (clave, def) => {
      const p = palabras.find((w) => limpiarPalabra(w.txt || w.palabra).includes(clave));
      return p ? p.t0 : def;
    };
    const tLike = buscarT('GUSTA', duracion * 0.50);
    const tComp = buscarT('COMPÁRTELO', duracion * 0.68);

    const estadoBoton = (ref, activo) => {
      ref.btn.style.background = activo ? '#FFD447' : 'rgba(255,255,255,0.16)';
      ref.btn.style.borderColor = activo ? '#141414' : 'rgba(255,255,255,0.55)';
      ref.btn.style.transform = activo ? 'scale(1.07)' : 'scale(1)';
      ref.txt.style.color = activo ? '#141414' : '#FFFFFF';
    };
    estadoBoton(btnLike, tLocal >= tLike && tLocal < tComp);
    estadoBoton(btnComentar, tLocal >= tLike + 0.35 && tLocal < tComp + 0.45);
    estadoBoton(btnCompartir, tLocal >= tComp);

    // 18 likes y corazones SVG flotando limpiamente por debajo del panel CTA (y 585..855)
    capaParticulasCTA.style.opacity = String(op);
    for (const p of particulasCTA) {
      const ciclo = ((tLocal * 0.36 * p.vel) + p.fase) % 1;
      const y = 855 - ciclo * 270;
      const x = p.xBase + Math.sin(ciclo * Math.PI * 3 + p.fase * 6) * 20;
      const alpha = Math.sin(ciclo * Math.PI);
      p.el.style.left = `${x.toFixed(1)}px`;
      p.el.style.top = `${y.toFixed(1)}px`;
      p.el.style.opacity = String(lim(alpha * op, 0, 1));
      p.el.style.transform = `scale(${(p.escala * (0.85 + 0.25 * alpha)).toFixed(3)})`;
    }
  }

  function mostrarTarjetaReto(opacidad = 1, resaltar = 'ambas', y = 690) {
    if (opacidad <= 0.02) {
      tarjetaReto.style.opacity = '0';
      return;
    }
    tarjetaReto.style.top = `${y}px`;
    tarjetaReto.style.opacity = String(lim(opacidad, 0, 1));
    opA.style.transform = resaltar === 'A' ? 'scale(1.06)' : 'scale(1)';
    opB.style.transform = resaltar === 'B' ? 'scale(1.06)' : 'scale(1)';
  }

  // Cache determinista de bloques de 3–4 palabras por beat desde ANCLAS.palabras
  const cacheBloques = new Map();
  function obtenerBloques(idBeat) {
    if (cacheBloques.has(idBeat)) return cacheBloques.get(idBeat);
    const palabras = ANCLAS[idBeat]?.palabras || [];
    const bloques = [];
    let actual = [];
    for (let i = 0; i < palabras.length; i++) {
      const w = palabras[i];
      const texto = String(w.txt || w.palabra || '').trim();
      if (!texto) continue;
      actual.push({ txt: texto, t0: w.t0, t1: w.t1 });
      const terminaPausa = /[.,;:!?]$/.test(texto);
      const caracteres = actual.reduce((s, it) => s + it.txt.length + 1, 0);
      if (actual.length >= 4 || (actual.length >= 2 && terminaPausa) || caracteres >= 24) {
        bloques.push({
          t0: actual[0].t0,
          t1: actual[actual.length - 1].t1,
          palabras: actual,
        });
        actual = [];
      }
    }
    if (actual.length > 0) {
      bloques.push({
        t0: actual[0].t0,
        t1: actual[actual.length - 1].t1,
        palabras: actual,
      });
    }
    cacheBloques.set(idBeat, bloques);
    return bloques;
  }

  function actualizarKaraoke(idBeat, tReal) {
    const bloques = obtenerBloques(idBeat);
    if (!bloques.length) {
      cajaKaraoke.style.opacity = '0';
      return;
    }
    let bloque = bloques.find((b) => tReal >= b.t0 - 0.06 && tReal <= b.t1 + 0.16);
    if (!bloque) {
      // Mantener último bloque brevemente si estamos dentro del habla, o el primero en t ~ 0
      if (tReal < bloques[0].t0 && tReal >= 0) {
        bloque = bloques[0];
      } else {
        cajaKaraoke.style.opacity = '0';
        return;
      }
    }

    const palabras = bloque.palabras || [];
    let idxActiva = 0;
    for (let i = 0; i < palabras.length; i++) {
      if (tReal >= palabras[i].t0 - 0.03) idxActiva = i;
    }

    const firma = `${idBeat}:${bloque.t0.toFixed(2)}:${idxActiva}`;
    cajaKaraoke.style.opacity = '1';
    if (cacheFirmaKaraoke !== firma) {
      cacheFirmaKaraoke = firma;
      pildoraKaraoke.innerHTML = '';
      palabras.forEach((w, idx) => {
        const span = document.createElement('span');
        span.textContent = w.txt;
        const clave = limpiarPalabra(w.txt);
        const esActiva = idx === idxActiva;
        const esAcento = PALABRAS_ACENTO.has(clave);
        const colorTexto = esActiva
          ? (esAcento ? '#FF6B5E' : '#FFD447')
          : (idx < idxActiva ? '#F8F8F5' : 'rgba(248,248,245,0.74)');
        span.style.cssText = [
          'font-size:31px', 'font-weight:900', 'line-height:1.12',
          `color:${colorTexto}`,
          esActiva ? 'transform:scale(1.08)' : 'transform:scale(1)',
          'text-shadow:0 2px 0 rgba(0,0,0,0.45)',
        ].join(';');
        pildoraKaraoke.appendChild(span);
      });
    }
  }

  return {
    raiz,
    ocultarTodo,
    mostrarVeloSuperior,
    mostrarBadge,
    mostrarTarjetaDatos,
    mostrarPanelCTA,
    mostrarTarjetaReto,
    actualizarKaraoke,
  };
}
