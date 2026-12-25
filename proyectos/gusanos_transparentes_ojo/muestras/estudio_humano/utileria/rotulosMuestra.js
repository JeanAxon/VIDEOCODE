// Capa 2D de rótulos, subtítulos karaoke y velo de cortina sobre escenas 3D de muestra.
// Zonas seguras: titular/rótulos 64–236 px, subtítulos ~890–965 px.
import * as THREE from 'three';

const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const suave = (x) => { const k = lim(x); return k * k * (3 - 2 * k); };

export async function cargarLetraSora() {
  try {
    const f = new FontFace('SoraVideo', 'url(/libreria/fuentes/sora-800.woff2)');
    document.fonts.add(await f.load());
  } catch {
    // Fallback al sistema si la fuente ya estaba cargada o no responde.
  }
}

export function crearCapaRotulos3D(contenedor = document.getElementById('app')) {
  const baseCss = 'position:absolute;font-family:SoraVideo,system-ui,sans-serif;font-weight:800;pointer-events:none;';
  const crearDiv = (css) => {
    const d = document.createElement('div');
    d.style.cssText = baseCss + css;
    contenedor.append(d);
    return d;
  };

  const capaSvg = crearDiv('left:0;top:0;width:720px;height:1280px;z-index:9000;');
  const capaSub = crearDiv(
    'left:44px;right:44px;bottom:300px;text-align:center;font-size:40px;line-height:1.16;color:#fff;'
    + '-webkit-text-stroke:7px #131620;paint-order:stroke fill;text-shadow:0 3px 10px rgba(0,0,0,0.65);z-index:9100;'
  );

  const medirCtx = document.createElement('canvas').getContext('2d');
  const anchoTexto = (txt, px) => {
    medirCtx.font = `800 ${px}px SoraVideo, sans-serif`;
    return medirCtx.measureText(txt).width;
  };

  let gruposCache = null;
  const agruparPalabras = (palabras) => {
    if (gruposCache) return gruposCache;
    const g = [];
    for (const p of palabras) {
      const u = g[g.length - 1];
      const suma = u ? u.map((x) => x.txt).join(' ').length + p.txt.length : 0;
      if (!u || u.length >= 4 || suma > 22 || /[.!?]$/.test(u[u.length - 1].txt)) g.push([p]);
      else u.push(p);
    }
    gruposCache = g;
    return g;
  };

  const proy = new THREE.Vector3();

  return {
    pintar(t, palabras, { rotulos = [], flechas = [], cortina = 0, camara = null } = {}) {
      const grupos = agruparPalabras(palabras);
      const grupoActual = grupos.filter((g) => g[0].t0 <= t + 0.02).pop() || grupos[0] || [];
      capaSub.innerHTML = grupoActual
        .map((p) => `<span style="color:${t >= p.t0 - 0.02 && t < p.t1 ? '#ffd23f' : '#ffffff'}">${p.txt}</span>`)
        .join(' ');

      let svgCortina = '';
      if (cortina > 0.005) {
        const k = lim(cortina);
        const rx = (520 - 150 * k).toFixed(1);
        svgCortina = `
          <defs>
            <radialGradient id="cortinaOjo" cx="105%" cy="18%" r="78%" fx="100%" fy="15%">
              <stop offset="0%" stop-color="#04050a" stop-opacity="${(0.96 * k).toFixed(3)}"/>
              <stop offset="46%" stop-color="#05070e" stop-opacity="${(0.88 * k).toFixed(3)}"/>
              <stop offset="72%" stop-color="#080b14" stop-opacity="${(0.32 * k).toFixed(3)}"/>
              <stop offset="100%" stop-color="#080b14" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect x="0" y="0" width="720" height="1280" fill="url(#cortinaOjo)" data-rx="${rx}"/>`;
      }

      const svgFlechas = flechas.map((f) => {
        const de = f.de ?? 0;
        const a = f.a ?? 99;
        if (t < de || t > a) return '';
        const op = Math.min(suave((t - de) / 0.18), 1 - suave((t - (a - 0.18)) / 0.18));
        let x2 = f.x2;
        let y2 = f.y2;
        if (f.en3d && camara) {
          proy.set(...f.en3d).project(camara);
          x2 = (proy.x * 0.5 + 0.5) * 720;
          y2 = (0.5 - proy.y * 0.5) * 1280;
        }
        const col = f.color || '#7ee4ff';
        return `<g opacity="${op.toFixed(3)}">
          <line x1="${f.x1.toFixed(1)}" y1="${f.y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#0b101b" stroke-width="7" stroke-linecap="round" opacity="0.65"/>
          <line x1="${f.x1.toFixed(1)}" y1="${f.y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="${f.punteada ? '8 7' : 'none'}"/>
          <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="10" fill="${col}" fill-opacity="0.28" stroke="${col}" stroke-width="3"/>
          <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="4" fill="#ffffff"/>
        </g>`;
      }).join('');

      const svgRotulos = rotulos.map((r) => {
        const de = r.de ?? -1;
        const a = r.a ?? 99;
        if (t < de || t > a) return '';
        const entra = de <= 0 ? 1 : suave((t - de) / 0.22);
        const sale = 1 - suave((t - (a - 0.18)) / 0.18);
        const op = Math.min(entra, sale);
        const px = r.px || 44;
        let x = r.x ?? 360;
        let y = r.y ?? 128;
        if (r.en3d && camara) {
          proy.set(...r.en3d).project(camara);
          x = (proy.x * 0.5 + 0.5) * 720 + (r.dx || 0);
          y = (0.5 - proy.y * 0.5) * 1280 + (r.dy || 0);
        }
        const lineas = String(r.texto).split('|');
        const ancho = Math.max(...lineas.map((s) => anchoTexto(s, px)));
        const padX = r.fondo ? 24 : 12;
        const cx = lim(x, 38 + ancho / 2 + padX, 682 - ancho / 2 - padX);
        const altoTotal = px * 1.15 * lineas.length;
        const y0 = y - ((lineas.length - 1) * px * 1.12) / 2;
        const esc = 0.86 + 0.14 * entra;
        const caja = r.fondo
          ? `<rect x="${(-ancho / 2 - padX).toFixed(1)}" y="${(-altoTotal / 2 - 12).toFixed(1)}" width="${(ancho + padX * 2).toFixed(1)}" height="${(altoTotal + 24).toFixed(1)}" rx="16" fill="${r.fondo}" fill-opacity="${r.opacidadFondo ?? 0.94}" stroke="${r.bordeCaja || 'rgba(255,255,255,0.22)'}" stroke-width="2.5"/>`
          : '';
        const textos = lineas.map((s, idx) => (
          `<text x="0" y="${(idx * px * 1.12).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${px}" fill="${r.color || '#ffffff'}"`
          + `${r.fondo ? '' : ` stroke="${r.borde || '#141824'}" stroke-width="${(px * 0.15).toFixed(1)}" stroke-linejoin="round" paint-order="stroke"`}`
          + ` style="font-family:SoraVideo,system-ui,sans-serif;font-weight:800;letter-spacing:0.02em">${s}</text>`
        )).join('');
        return `<g opacity="${op.toFixed(3)}" transform="translate(${cx.toFixed(1)} ${y0.toFixed(1)}) scale(${esc.toFixed(4)})">${caja}${textos}</g>`;
      }).join('');

      capaSvg.innerHTML = `<svg viewBox="0 0 720 1280" width="720" height="1280" style="position:absolute;left:0;top:0">${svgCortina}${svgFlechas}${svgRotulos}</svg>`;
    },
  };
}
