// Capa editorial v2 de alto contraste para Facebook Reels (720x1280 zona segura x 48-620, y 150-960)
// Incluye:
// - Portada frame 0 sin fundido ("MURIÓ WARREN BUFFETT" + cinta de luto + "1930 – 2026 · 96 AÑOS")
// - Subtítulos karaoke palabra por palabra (54px ExtraBold, blanco, trazo negro 8px, palabra activa #FFD23F)
// - Odómetro de dígitos ($ 100.000.000.000+)
// - Indicador de regla ("REGLA n/4" con 4 puntos)
// - Reloj de vida superior ("6 AÑOS ─▶ 96 AÑOS", oculto en B1/B8)
// - Etiquetas kraft deterministas + banners de re-gancho (Anexo D)
// - Efectos de pantalla: desaturación (luto -> color -> luto/dorado), destello, white-out, whip-pan
// - Tarjeta final guardable (Anexo B + C)

import { easeOutQuart } from './paleta.js';

function formatearOdometer(progreso) {
  if (progreso >= 0.999) return '$ 100.000.000.000+';
  const base = Math.floor(progreso * 98765432100);
  const str = String(base).padStart(11, '0');
  return `$ ${str.slice(0, 2)}.${str.slice(2, 5)}.${str.slice(5, 8)}.${str.slice(8, 11)}`;
}

/**
 * Agrupa palabras de un beat en bloques de 2 a 4 palabras (máx ~18 caracteres por línea, 2 líneas).
 */
function agruparPalabrasEnBloques(palabras = []) {
  const bloques = [];
  let actual = [];
  let chars = 0;

  for (let i = 0; i < palabras.length; i += 1) {
    const p = palabras[i];
    const texto = String(p.txt || '').trim();
    if (!texto) continue;
    const len = texto.length;
    const cierraPuntuacion = /[.?!:;…]$/.test(texto);

    if (actual.length > 0 && (actual.length >= 4 || chars + len + 1 > 26)) {
      bloques.push(actual);
      actual = [];
      chars = 0;
    }
    actual.push(p);
    chars += len + 1;

    if (cierraPuntuacion && actual.length >= 2) {
      bloques.push(actual);
      actual = [];
      chars = 0;
    }
  }
  if (actual.length > 0) bloques.push(actual);
  return bloques;
}

export function crearCapaEditorial(contenedor) {
  const capa = document.createElement('div');
  capa.id = 'capa-editorial-buffett-v2';
  capa.style.cssText = `
    position: absolute;
    inset: 0;
    width: 720px;
    height: 1280px;
    pointer-events: none;
    z-index: 10000;
    font-family: "Montserrat", "Bahnschrift", "Segoe UI", system-ui, sans-serif;
    overflow: hidden;
  `;

  // 0. Capa de efectos de pantalla (whip-pan, flash, white-out)
  const capaEfectos = document.createElement('div');
  capaEfectos.style.cssText = `
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 10050;
  `;
  const flashOverlay = document.createElement('div');
  flashOverlay.style.cssText = `
    position: absolute;
    inset: 0;
    background: #FFFFFF;
    opacity: 0;
  `;
  const whipOverlay = document.createElement('div');
  whipOverlay.style.cssText = `
    position: absolute;
    inset: 0;
    opacity: 0;
    overflow: hidden;
  `;
  whipOverlay.innerHTML = `
    <div style="position:absolute;top:12%;left:-20%;width:140%;height:18%;background:#F5EFE4;border-top:6px solid #14161A;border-bottom:6px solid #14161A;transform:skewX(-18deg);"></div>
    <div style="position:absolute;top:44%;left:-10%;width:140%;height:24%;background:#FFD23F;border-top:6px solid #14161A;border-bottom:6px solid #14161A;transform:skewX(-18deg);"></div>
    <div style="position:absolute;top:76%;left:-25%;width:140%;height:14%;background:#14161A;transform:skewX(-18deg);"></div>
  `;
  capaEfectos.appendChild(whipOverlay);
  capaEfectos.appendChild(flashOverlay);
  capa.appendChild(capaEfectos);

  // 1. Reloj de vida superior (y: 62px, barra 12px, oculto en B1 y B8)
  const barraVida = document.createElement('div');
  barraVida.style.cssText = `
    position: absolute;
    top: 62px;
    left: 48px;
    width: 572px;
    display: flex;
    align-items: center;
    gap: 10px;
    opacity: 0;
  `;
  barraVida.innerHTML = `
    <span style="font-size:16px;font-weight:900;letter-spacing:0.04em;color:#14161A;background:#FFD23F;border:3px solid #14161A;padding:4px 10px;border-radius:10px;box-shadow:3px 3px 0 #14161A;">6 AÑOS</span>
    <div style="flex:1;height:12px;background:#F5EFE4;border:3px solid #14161A;border-radius:99px;position:relative;overflow:visible;">
      <div id="vida-relleno" style="height:100%;width:0%;background:#1FA463;border-radius:99px;"></div>
      <div style="position:absolute;top:-3px;left:12%;width:3px;height:12px;background:#14161A;"></div>
      <div style="position:absolute;top:-3px;left:32%;width:3px;height:12px;background:#14161A;"></div>
      <div style="position:absolute;top:-3px;left:55%;width:3px;height:12px;background:#14161A;"></div>
      <div style="position:absolute;top:-3px;left:76%;width:3px;height:12px;background:#14161A;"></div>
      <div id="vida-punto" style="position:absolute;top:50%;left:0%;transform:translate(-50%,-50%);width:22px;height:22px;border-radius:50%;background:#FFD23F;border:3.5px solid #14161A;box-shadow:0 2px 0 #14161A;"></div>
    </div>
    <span style="font-size:16px;font-weight:900;letter-spacing:0.04em;color:#FFFFFF;background:#14161A;border:3px solid #FFD23F;padding:4px 10px;border-radius:10px;">96 AÑOS</span>
  `;
  capa.appendChild(barraVida);

  // 2. Indicador de regla ("REGLA n/4" con 4 puntos en y: 158px..215px)
  const pillRegla = document.createElement('div');
  pillRegla.style.cssText = `
    position: absolute;
    top: 152px;
    left: 334px;
    transform: translateX(-50%) scale(1);
    background: #14161A;
    color: #FFFFFF;
    border: 4px solid #FFD23F;
    border-radius: 999px;
    padding: 8px 22px;
    font-size: 22px;
    font-weight: 900;
    letter-spacing: 0.06em;
    box-shadow: 0 5px 0 rgba(0,0,0,0.45);
    display: flex;
    align-items: center;
    gap: 12px;
    white-space: nowrap;
    opacity: 0;
  `;
  capa.appendChild(pillRegla);

  // 3. Portada Frame 0 / Titular Gigante (y: 150..340, x: 48..620)
  const portada = document.createElement('div');
  portada.style.cssText = `
    position: absolute;
    top: 148px;
    left: 48px;
    width: 572px;
    text-align: center;
    opacity: 0;
  `;
  portada.innerHTML = `
    <div style="position:relative;display:inline-block;width:100%;">
      <div style="position:absolute;top:-6px;left:4px;width:28px;height:44px;background:#0B0C0E;border:3px solid #FFFFFF;border-radius:4px;transform:rotate(-12deg);box-shadow:3px 3px 0 rgba(0,0,0,0.6);">
        <div style="position:absolute;bottom:-10px;left:0;width:0;height:0;border-left:11px solid transparent;border-right:11px solid transparent;border-top:10px solid #0B0C0E;"></div>
      </div>
      <div style="font-size:84px;font-weight:900;line-height:0.96;letter-spacing:-0.01em;color:#FFFFFF;-webkit-text-stroke:8px #14161A;paint-order:stroke fill;text-shadow:0 7px 0 rgba(0,0,0,0.55);">MURIÓ</div>
      <div style="font-size:64px;font-weight:900;line-height:1.02;letter-spacing:-0.01em;color:#FFFFFF;-webkit-text-stroke:8px #14161A;paint-order:stroke fill;text-shadow:0 7px 0 rgba(0,0,0,0.55);">WARREN <span style="color:#FFD23F;">BUFFETT</span></div>
      <div id="portada-sub" style="margin-top:10px;display:inline-block;background:#14161A;color:#FFD23F;border:3px solid #FFD23F;border-radius:10px;padding:4px 18px;font-size:28px;font-weight:900;letter-spacing:0.1em;box-shadow:0 4px 0 rgba(0,0,0,0.5);">1930 – 2026 · 96 AÑOS</div>
    </div>
  `;
  capa.appendChild(portada);

  // 4. Odómetro de dinero (B1)
  const odometro = document.createElement('div');
  odometro.style.cssText = `
    position: absolute;
    top: 470px;
    left: 48px;
    width: 572px;
    text-align: center;
    opacity: 0;
  `;
  const odometroValor = document.createElement('div');
  odometroValor.style.cssText = `
    display: inline-block;
    font-size: 56px;
    font-weight: 900;
    letter-spacing: -0.02em;
    color: #FFD23F;
    -webkit-text-stroke: 8px #14161A;
    paint-order: stroke fill;
    text-shadow: 0 7px 0 rgba(0,0,0,0.6);
    background: rgba(20,22,26,0.82);
    border: 4px solid #FFD23F;
    border-radius: 18px;
    padding: 10px 22px;
  `;
  odometro.appendChild(odometroValor);
  capa.appendChild(odometro);

  // 5. Etiqueta kraft / Sello / Re-gancho (y: 230..330)
  const etiqueta = document.createElement('div');
  etiqueta.style.cssText = `
    position: absolute;
    top: 230px;
    left: 334px;
    transform: translateX(-50%) rotate(-3deg) scale(1);
    background: #FFD23F;
    color: #14161A;
    border: 4px solid #14161A;
    border-radius: 14px;
    padding: 8px 22px;
    font-size: 32px;
    font-weight: 900;
    letter-spacing: 0.03em;
    box-shadow: 6px 6px 0 #14161A;
    text-align: center;
    max-width: 550px;
    line-height: 1.1;
    opacity: 0;
  `;
  capa.appendChild(etiqueta);

  // 6. Subtítulos karaoke palabra por palabra (banda y: 660..860, x: 48..620)
  const cajaSubtitulo = document.createElement('div');
  cajaSubtitulo.style.cssText = `
    position: absolute;
    top: 665px;
    left: 48px;
    width: 572px;
    min-height: 180px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    opacity: 0;
  `;
  capa.appendChild(cajaSubtitulo);

  // 7. Tarjeta final guardable (L8, y: 155..920, x: 48..620)
  const tarjetaFinal = document.createElement('div');
  tarjetaFinal.style.cssText = `
    position: absolute;
    top: 170px;
    left: 52px;
    width: 564px;
    background: rgba(20, 22, 26, 0.94);
    border: 5px solid #FFD23F;
    border-radius: 24px;
    padding: 24px 26px;
    box-shadow: 0 10px 0 rgba(0,0,0,0.65);
    color: #FFFFFF;
    opacity: 0;
  `;
  tarjetaFinal.innerHTML = `
    <div style="text-align:center;font-size:32px;font-weight:900;color:#FFD23F;letter-spacing:0.04em;margin-bottom:14px;">LAS 4 REGLAS DE BUFFETT</div>
    <div style="display:flex;flex-direction:column;gap:11px;font-size:25px;font-weight:900;line-height:1.15;">
      <div id="tf-r1" style="background:#F2B33D;color:#14161A;border:3px solid #14161A;border-radius:12px;padding:10px 14px;">1 · COMPRA NEGOCIOS, NO NÚMEROS</div>
      <div id="tf-r2" style="background:#1FA463;color:#FFFFFF;border:3px solid #14161A;border-radius:12px;padding:10px 14px;">2 · IGNORA AL VECINO NERVIOSO</div>
      <div id="tf-r3" style="background:#3B6EA5;color:#FFFFFF;border:3px solid #14161A;border-radius:12px;padding:10px 14px;">3 · SI NO LO ENTIENDES, NO ENTRES</div>
      <div id="tf-r4" style="background:#E0A43B;color:#14161A;border:3px solid #14161A;border-radius:12px;padding:10px 14px;">4 · DEJA RODAR LA BOLA DE NIEVE</div>
    </div>
    <div style="margin-top:16px;text-align:center;background:#1FA463;color:#FFFFFF;border:3px solid #FFFFFF;border-radius:12px;padding:8px 12px;font-size:22px;font-weight:900;letter-spacing:0.03em;">EMPIEZA HOY, AUNQUE SEA CON POCO</div>
    <div style="margin-top:14px;text-align:center;font-size:28px;font-weight:900;color:#FFD23F;line-height:1.12;">¿VECINO NERVIOSO O EL QUE SABE ESPERAR?</div>
  `;
  capa.appendChild(tarjetaFinal);

  contenedor.appendChild(capa);

  const relleno = barraVida.querySelector('#vida-relleno');
  const punto = barraVida.querySelector('#vida-punto');
  const cacheBloques = new Map();

  function obtenerCanvasWebGL() {
    return contenedor.querySelector('canvas');
  }

  function reiniciarOverlays() {
    barraVida.style.opacity = '0';
    pillRegla.style.opacity = '0';
    portada.style.opacity = '0';
    odometro.style.opacity = '0';
    etiqueta.style.opacity = '0';
    cajaSubtitulo.style.opacity = '0';
    tarjetaFinal.style.opacity = '0';
    flashOverlay.style.opacity = '0';
    whipOverlay.style.opacity = '0';
    const cv = obtenerCanvasWebGL();
    if (cv) cv.style.filter = 'none';
  }

  function fijarProgresoVida(fraccion0a1, visible = true) {
    barraVida.style.opacity = visible ? '1' : '0';
    const pct = Math.max(0, Math.min(1, fraccion0a1)) * 100;
    relleno.style.width = `${pct.toFixed(2)}%`;
    punto.style.left = `${pct.toFixed(2)}%`;
  }

  function fijarRegla(numeroRegla, textoExtra = '', escala = 1) {
    if (!numeroRegla) {
      pillRegla.style.opacity = '0';
      return;
    }
    let puntos = '';
    for (let i = 1; i <= 4; i += 1) {
      const activo = i <= numeroRegla;
      const bg = activo ? '#FFD23F' : 'rgba(255,255,255,0.22)';
      puntos += `<span style="display:inline-block;width:13px;height:13px;border-radius:50%;background:${bg};border:2px solid #14161A;"></span>`;
    }
    pillRegla.innerHTML = `<span>REGLA ${numeroRegla}/4${textoExtra ? ` · ${textoExtra}` : ''}</span><span style="display:inline-flex;gap:5px;align-items:center;">${puntos}</span>`;
    pillRegla.style.opacity = '1';
    pillRegla.style.transform = `translateX(-50%) scale(${escala.toFixed(4)})`;
  }

  function fijarPortada(visible, { subtitulo = '1930 – 2026 · 96 AÑOS', opacidad = 1, escala = 1 } = {}) {
    if (!visible || opacidad <= 0.01) {
      portada.style.opacity = '0';
      return;
    }
    const subEl = portada.querySelector('#portada-sub');
    if (subEl) subEl.textContent = subtitulo;
    portada.style.opacity = String(opacidad);
    portada.style.transform = `scale(${escala.toFixed(4)})`;
  }

  function fijarOdometro(visible, { progreso = 1, escala = 1 } = {}) {
    if (!visible) {
      odometro.style.opacity = '0';
      return;
    }
    odometroValor.textContent = formatearOdometer(progreso);
    odometro.style.opacity = '1';
    odometro.style.transform = `scale(${escala.toFixed(4)})`;
  }

  function fijarEtiqueta(
    texto,
    {
      fondoHex = '#FFD23F',
      textoHex = '#14161A',
      topPx = 230,
      rotDeg = -3,
      escala = 1,
      tamPx = 32,
      opacidad = 1,
    } = {}
  ) {
    if (!texto || opacidad <= 0.01) {
      etiqueta.style.opacity = '0';
      return;
    }
    etiqueta.textContent = texto;
    etiqueta.style.background = fondoHex;
    etiqueta.style.color = textoHex;
    etiqueta.style.top = `${topPx}px`;
    etiqueta.style.fontSize = `${tamPx}px`;
    etiqueta.style.opacity = String(opacidad);
    etiqueta.style.transform = `translateX(-50%) rotate(${rotDeg}deg) scale(${escala.toFixed(4)})`;
  }

  /**
   * Subtítulos karaoke palabra por palabra (54px, blanco, trazo negro 8px, activa en #FFD23F).
   */
  function actualizarSubtitulosKaraoke(tLocal, palabras = [], { textoOverride = null, colorOverride = '#FFD23F', topPx = 665 } = {}) {
    cajaSubtitulo.style.top = `${topPx}px`;

    if (textoOverride) {
      cajaSubtitulo.innerHTML = `<div style="font-size:50px;font-weight:900;line-height:1.08;letter-spacing:-0.01em;color:${colorOverride};-webkit-text-stroke:8px #14161A;paint-order:stroke fill;text-shadow:0 6px 0 rgba(0,0,0,0.5);text-transform:uppercase;">${textoOverride}</div>`;
      cajaSubtitulo.style.opacity = '1';
      return;
    }

    if (!palabras || palabras.length === 0) {
      cajaSubtitulo.style.opacity = '0';
      return;
    }

    let bloques = cacheBloques.get(palabras);
    if (!bloques) {
      bloques = agruparPalabrasEnBloques(palabras);
      cacheBloques.set(palabras, bloques);
    }

    let bloqueActivo = null;
    for (let i = 0; i < bloques.length; i += 1) {
      const b = bloques[i];
      const inicio = b[0].t0;
      const fin = i < bloques.length - 1 ? bloques[i + 1][0].t0 : b[b.length - 1].t1 + 0.35;
      if (tLocal >= inicio - 0.04 && tLocal <= fin) {
        bloqueActivo = b;
        break;
      }
    }

    if (!bloqueActivo) {
      cajaSubtitulo.style.opacity = '0';
      return;
    }

    const spans = bloqueActivo
      .map((p) => {
        const activa = tLocal >= p.t0 - 0.02 && tLocal <= p.t1 + 0.06;
        const dt = Math.max(0, tLocal - p.t0);
        const pop = activa ? (dt < 0.10 ? 1.0 + (dt / 0.10) * 0.12 : 1.12 - Math.min(0.12, (dt - 0.10) * 1.2)) : 1.0;
        const color = activa ? '#FFD23F' : '#FFFFFF';
        return `<span style="display:inline-block;margin:0 6px;color:${color};transform:scale(${pop.toFixed(3)});">${String(p.txt).toUpperCase()}</span>`;
      })
      .join(' ');

    cajaSubtitulo.innerHTML = `<div style="font-size:52px;font-weight:900;line-height:1.1;letter-spacing:-0.01em;-webkit-text-stroke:8px #14161A;paint-order:stroke fill;text-shadow:0 6px 0 rgba(0,0,0,0.5);">${spans}</div>`;
    cajaSubtitulo.style.opacity = '1';
  }

  function fijarEfectoPantalla({ desaturacion = 0, flashColor = '#FFFFFF', flashOpacidad = 0, whipProgreso = 0 } = {}) {
    const cv = obtenerCanvasWebGL();
    if (cv) {
      cv.style.filter = desaturacion > 0.01 ? `grayscale(${(desaturacion * 100).toFixed(1)}%) contrast(1.08)` : 'contrast(1.05)';
    }
    flashOverlay.style.background = flashColor;
    flashOverlay.style.opacity = String(Math.max(0, Math.min(1, flashOpacidad)));

    if (whipProgreso > 0.01 && whipProgreso < 0.99) {
      whipOverlay.style.opacity = String(Math.sin(whipProgreso * Math.PI));
      const tx = (0.5 - whipProgreso) * 900;
      whipOverlay.style.transform = `translateX(${tx.toFixed(1)}px)`;
    } else {
      whipOverlay.style.opacity = '0';
    }
  }

  function fijarTarjetaFinal(progresoEntrada, tLocal) {
    if (progresoEntrada <= 0.01) {
      tarjetaFinal.style.opacity = '0';
      return;
    }
    const e = easeOutQuart(Math.min(1, progresoEntrada));
    tarjetaFinal.style.opacity = String(e);
    tarjetaFinal.style.transform = `translateY(${((1 - e) * 40).toFixed(1)}px) scale(${(0.92 + 0.08 * e).toFixed(4)})`;
    for (let i = 1; i <= 4; i += 1) {
      const el = tarjetaFinal.querySelector(`#tf-r${i}`);
      if (el) {
        const pulso = 1 + Math.sin(tLocal * 4.5 - i * 0.7) * 0.025;
        el.style.transform = `scale(${pulso.toFixed(4)})`;
      }
    }
  }

  return {
    capa,
    reiniciarOverlays,
    fijarProgresoVida,
    fijarRegla,
    fijarPortada,
    fijarOdometro,
    fijarEtiqueta,
    actualizarSubtitulosKaraoke,
    fijarEfectoPantalla,
    fijarTarjetaFinal,
  };
}
