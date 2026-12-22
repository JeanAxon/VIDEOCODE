// Sistema tipográfico cinético compartido (@libreria/papel2d/texto2d.js).
// Carga fuentes desde /libreria/fuentes/, 17 efectos (T1–T17), titular, bomba, odómetro, Solari y subtítulos karaoke.
import { C, FUENTE, FUENTE_MONO } from './papel2d.js';
import { lim, mezcla, ease, tramo, hash01, mezclaColor, crearParticulas, crearAnillo, crearRayas } from './fx2d.js';
import { ZONA_SEGURA, validarCajaSegura, ajustarTextoZona } from '@libreria/zonaSegura.js';

let fuentesCargadas = false;

/** Precarga Montserrat, JetBrains Mono y las 10 familias editoriales locales desde /libreria/fuentes/ antes del primer fotograma. */
export async function precargarFuentes(rutaBase = '/libreria/fuentes') {
  if (fuentesCargadas) return;
  const defs = [
    ['Montserrat', `${rutaBase}/montserrat-900.woff2`, '900', 'normal'],
    ['Montserrat', `${rutaBase}/montserrat-800.woff2`, '800', 'normal'],
    ['JetBrains Mono', `${rutaBase}/jetbrains-mono-800.woff2`, '800', 'normal'],
    ['JetBrains Mono', `${rutaBase}/jetbrains-mono-700.woff2`, '700', 'normal'],
    ['Plus Jakarta Sans', `${rutaBase}/plus-jakarta-sans-700.woff2`, '700', 'normal'],
    ['Plus Jakarta Sans', `${rutaBase}/plus-jakarta-sans-800.woff2`, '800', 'normal'],
    ['Instrument Serif', `${rutaBase}/instrument-serif-400.woff2`, '400', 'normal'],
    ['Instrument Serif', `${rutaBase}/instrument-serif-400-italic.woff2`, '400', 'italic'],
    ['DM Serif Display', `${rutaBase}/dm-serif-display-400.woff2`, '400', 'normal'],
    ['DM Serif Display', `${rutaBase}/dm-serif-display-400-italic.woff2`, '400', 'italic'],
    ['Fraunces', `${rutaBase}/fraunces-700.woff2`, '700', 'normal'],
    ['Fraunces', `${rutaBase}/fraunces-700-italic.woff2`, '700', 'italic'],
    ['Playfair Display', `${rutaBase}/playfair-display-700.woff2`, '700', 'normal'],
    ['Playfair Display', `${rutaBase}/playfair-display-700-italic.woff2`, '700', 'italic'],
    ['Bricolage Grotesque', `${rutaBase}/bricolage-grotesque-700.woff2`, '700', 'normal'],
    ['Bricolage Grotesque', `${rutaBase}/bricolage-grotesque-800.woff2`, '800', 'normal'],
    ['Syne', `${rutaBase}/syne-800.woff2`, '800', 'normal'],
    ['Outfit', `${rutaBase}/outfit-700.woff2`, '700', 'normal'],
    ['Outfit', `${rutaBase}/outfit-800.woff2`, '800', 'normal'],
    ['Sora', `${rutaBase}/sora-700.woff2`, '700', 'normal'],
    ['Sora', `${rutaBase}/sora-800.woff2`, '800', 'normal'],
    ['Space Grotesk', `${rutaBase}/space-grotesk-700.woff2`, '700', 'normal'],
  ];
  await Promise.all(
    defs.map(async ([familia, url, weight, style]) => {
      try {
        const ff = new FontFace(familia, `url(${url})`, { weight, style });
        await ff.load();
        document.fonts.add(ff);
      } catch (_) {}
    })
  );
  try {
    await Promise.all([
      document.fonts.load('900 54px "Montserrat"'),
      document.fonts.load('800 42px "JetBrains Mono"'),
      document.fonts.load('800 48px "Plus Jakarta Sans"'),
      document.fonts.load('italic 400 56px "Instrument Serif"'),
    ]);
  } catch (_) {}
  fuentesCargadas = true;
}

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9$]+/g, '');
}

function partirEnLineas(texto, maxChars = 19) {
  const limpio = String(texto || '').trim();
  if (limpio.length <= maxChars) return [limpio];
  const palabras = limpio.split(/\s+/);
  if (palabras.length <= 1) return [limpio];
  let mejorCorte = 1, mejorDiff = Infinity;
  for (let i = 1; i < palabras.length; i += 1) {
    const l1 = palabras.slice(0, i).join(' ');
    const l2 = palabras.slice(i).join(' ');
    const diff = Math.abs(l1.length - l2.length) + (l1.length > maxChars ? 20 : 0) + (l2.length > maxChars ? 20 : 0);
    if (diff < mejorDiff) { mejorDiff = diff; mejorCorte = i; }
  }
  return [palabras.slice(0, mejorCorte).join(' '), palabras.slice(mejorCorte).join(' ')];
}

export const efectosTexto = {
  T1(i, n, t, o = {}) {
    const sobrio = Boolean(o.sobrio);
    const dlBase = Math.min(0.014, 0.18 / Math.max(1, n));
    const dl = sobrio ? dlBase * 1.5 : dlBase;
    const ti = i * dl + (o.linea || 0) * 0.08;
    const q = tramo(t, ti, ti + 0.17, sobrio ? ease.out : ease.back);
    return {
      dx: 0,
      dy: mezcla(sobrio ? -30 : -54, 0, q),
      r: sobrio ? 0 : mezcla((i % 2 ? 1 : -1) * 11, 0, q),
      s: mezcla(sobrio ? 0.85 : 0.55, 1, q),
      op: tramo(t, ti, ti + 0.05, ease.lineal),
      color: null,
    };
  },
  T3(i, n, t, o = {}) {
    const q = tramo(t, i * 0.025, i * 0.025 + 0.12, ease.out);
    return { dx: 0, dy: 0, r: 0, s: 1 + Math.sin(q * Math.PI) * 0.08, op: 1, color: mezclaColor(o.base || C.tinta, o.acento || C.verde, q) };
  },
  T5(i, n, t, o = {}) {
    const ti = (i / Math.max(1, n)) * (o.dur || 1.2);
    return { dx: 0, dy: 0, r: 0, s: 1, op: t >= ti ? 1 : 0, color: null };
  },
  T6(i, n, t, o = {}) {
    const amp = (o.amp ?? 7) * tramo(t, 0, 0.3, ease.out);
    const fase = 2 * Math.PI * (t / 1.6 - i / 6);
    return { dx: 0, dy: amp * Math.sin(fase), r: 2.5 * Math.sin(fase + Math.PI / 2) * tramo(t, 0, 0.3, ease.out), s: 1, op: 1, color: null };
  },
  T7(i, n, t, o = {}) {
    const A = o.suave ? 1.6 : (o.amp ?? 3.2);
    const env = t < 0 ? 0 : t < 0.1 ? t / 0.1 : mezcla(1, 0.35, tramo(t, 0.1, o.dur || 0.9, ease.out));
    const k = Math.floor(Math.max(0, t) * 15);
    return {
      dx: (hash01(i + 31 * k) - 0.5) * 2 * A * env,
      dy: (hash01(i + 97 + 31 * k) - 0.5) * 2 * A * env,
      r: (hash01(i + 53 + 31 * k) - 0.5) * 2 * 2.2 * env,
      s: 1, op: 1, color: null,
    };
  },
  T8(i, n, t, o = {}) {
    const qCol = tramo(t, 0, 0.5, ease.out);
    const tirita = t >= 0 && t < 0.3 ? Math.sin(t * 24 * Math.PI + i) * 1.1 : 0;
    return { dx: tirita, dy: 0, r: 0, s: 1, op: 1, color: mezclaColor(o.base || C.tinta, '#9ED8FF', qCol) };
  },
  T9(i, n, t) {
    const q = tramo(t, 0, 0.18, ease.out);
    return { dx: 0, dy: mezcla(0, 6, q), r: 0, s: 1, op: mezcla(1, 0.45, q), color: null };
  },
  T14(i, n, t) {
    return { dx: 0, dy: 0, r: 0, s: mezcla(1.6, 1, tramo(t, 0, 0.22, ease.back)), op: tramo(t, 0, 0.05, ease.lineal), color: null };
  },
  T16(i, n, t, o = {}) {
    const q = tramo(t, i * 0.02, i * 0.02 + (o.dur || 0.65), ease.in);
    if (q <= 0) return { dx: 0, dy: 0, r: 0, s: 1, op: 1, color: null };
    if (o.modo === 'succion') {
      const tx = o.tx ?? 160, ty = o.ty ?? 120;
      const cx = tx * 0.4 + (hash01(i * 19) - 0.5) * 80, cy = ty * 0.2 - 90;
      const u = 1 - q;
      return {
        dx: 2 * u * q * cx + q * q * tx,
        dy: 2 * u * q * cy + q * q * ty,
        r: (hash01(i * 7) > 0.5 ? 1 : -1) * 360 * hash01(i * 13 + 2) * q,
        s: mezcla(1, 0.15, q),
        op: q > 0.8 ? mezcla(1, 0, (q - 0.8) / 0.2) : 1,
        color: null,
      };
    }
    const ang = (hash01(i * 17) - 0.5) * Math.PI * 1.6 - Math.PI / 2;
    const dist = mezcla(80, 220, hash01(i * 23));
    return {
      dx: Math.cos(ang) * dist * q,
      dy: Math.sin(ang) * dist * q + 180 * q * q,
      r: (hash01(i * 31) - 0.5) * 520 * q,
      s: mezcla(1, 0.25, q),
      op: q > 0.65 ? mezcla(1, 0, (q - 0.65) / 0.35) : 1,
      color: null,
    };
  },
  T17(i, n, t) {
    if (t < 0) return { dx: 0, dy: 0, r: 0, s: 1, op: 1, color: null };
    const q = tramo(t % 1.0, i * 0.07, i * 0.07 + 0.14, ease.lineal);
    return { dx: 0, dy: -12 * Math.sin(Math.PI * q), r: 0, s: 1, op: 1, color: null };
  },
};

export function crearTexto(
  padre,
  {
    texto = '', fs = 54, fuente = 'titulo', peso = 900, relleno = C.tinta, trazo = 7, trazoColor = '#FFFFFF',
    sombra = { dx: 0, dy: 5, color: 'rgba(20,18,31,0.22)' }, ancho = 624, alinear = 'center',
    mayus = true, maxLineas = 2, palabraAcento = '', colorAcento = C.naranja,
    fuenteAcento = null, estiloAcento = null, pesoAcento = null, escalaAcento = 1,
    banda = 'heroe', validarZona = true, altoMax = null, fsMin = 20, factorAncho = null,
  } = {}
) {
  const txtFinal = mayus ? String(texto).toUpperCase() : String(texto);
  const bandaCfg = (typeof banda === 'string' && ZONA_SEGURA[banda]) ? ZONA_SEGURA[banda] : ZONA_SEGURA.heroe;
  const anchoBandaMax = banda === 'titular' ? Math.min(bandaCfg.anchoMax, 608) : bandaCfg.anchoMax;
  const anchoEfectivo = validarZona ? Math.min(ancho, anchoBandaMax) : ancho;
  const factorAnchoEfectivo = Number.isFinite(factorAncho) && factorAncho > 0
    ? factorAncho
    : (banda === 'titular' ? 0.74 : 0.64);

  let lineas;
  let fsAjustado = fs;
  let anchoTextoEst = anchoEfectivo;
  if (validarZona) {
    const ajuste = ajustarTextoZona({
      texto: txtFinal,
      fs,
      anchoMax: anchoEfectivo,
      altoMax: altoMax ?? bandaCfg.altoMax,
      maxLineas,
      factorAncho: factorAnchoEfectivo,
      interlineado: 1.08,
      fsMin,
    });
    lineas = ajuste.lineas;
    fsAjustado = ajuste.fs;
    anchoTextoEst = Math.min(anchoEfectivo, Math.max(80, ajuste.anchoEstimado + 20));
  } else {
    const maxCharsLinea = Math.max(10, Math.floor(ancho / (fs * factorAnchoEfectivo)));
    lineas = maxLineas > 1 ? partirEnLineas(txtFinal, maxCharsLinea) : [txtFinal];
    const lineaMasLarga = Math.max(...lineas.map((l) => l.length));
    if (lineaMasLarga * fs * factorAnchoEfectivo > ancho) {
      fsAjustado = Math.max(Math.round(fs * 0.62), Math.floor(fs * (ancho / (lineaMasLarga * fs * factorAnchoEfectivo))));
    }
    anchoTextoEst = Math.min(ancho, lineaMasLarga * fsAjustado * factorAnchoEfectivo);
  }

  const familiaResuelta = fuente === 'mono' ? FUENTE_MONO : (fuente === 'titulo' || !fuente ? FUENTE : fuente);
  const cont = document.createElement('div');
  Object.assign(cont.style, {
    position: 'absolute', left: '0px', top: '0px', width: `${anchoEfectivo}px`, textAlign: alinear,
    fontFamily: familiaResuelta, fontWeight: String(peso), fontSize: `${fsAjustado}px`,
    lineHeight: '1.08', letterSpacing: mayus ? '0.01em' : '-0.02em', color: relleno, transformOrigin: '50% 50%', pointerEvents: 'none', display: 'none', userSelect: 'none',
  });
  if (trazo > 0) { cont.style.webkitTextStroke = `${trazo}px ${trazoColor}`; cont.style.paintOrder = 'stroke fill'; }
  if (sombra) {
    const blur = Number.isFinite(sombra.blur) ? sombra.blur : 0;
    cont.style.textShadow = `${sombra.dx}px ${sombra.dy}px ${blur}px ${sombra.color}`;
  }

  const tokensAcento = String(palabraAcento || '').trim().split(/\s+/).map(norm).filter(Boolean);
  const letras = [];
  let idxGlobal = 0;
  lineas.forEach((lineaTxt, numLinea) => {
    const divLinea = document.createElement('div');
    divLinea.style.whiteSpace = 'nowrap';
    const palabras = lineaTxt.split(' ');
    palabras.forEach((pal, pIdx) => {
      const pNorm = norm(pal);
      const esAcento = tokensAcento.length > 0 && tokensAcento.some((t) => pNorm === t || (t.length >= 3 && pNorm.includes(t)));
      const wrapPal = document.createElement('span');
      wrapPal.style.display = 'inline-block';
      if (esAcento) {
        if (fuenteAcento) wrapPal.style.fontFamily = fuenteAcento;
        if (estiloAcento) wrapPal.style.fontStyle = estiloAcento;
        if (pesoAcento) wrapPal.style.fontWeight = String(pesoAcento);
        if (escalaAcento && escalaAcento !== 1) {
          wrapPal.style.fontSize = `${Math.round(fsAjustado * escalaAcento)}px`;
          wrapPal.style.letterSpacing = '0';
        }
      }
      for (const ch of pal) {
        const sp = document.createElement('span');
        sp.textContent = ch;
        sp.style.display = 'inline-block';
        sp.style.willChange = 'transform';
        if (esAcento) sp.style.color = colorAcento;
        wrapPal.appendChild(sp);
        letras.push({ el: sp, idx: idxGlobal, linea: numLinea, colorBase: esAcento ? colorAcento : relleno });
        idxGlobal += 1;
      }
      divLinea.appendChild(wrapPal);
      if (pIdx < palabras.length - 1) {
        const spEsp = document.createElement('span');
        spEsp.innerHTML = '&nbsp;';
        spEsp.style.display = 'inline-block';
        divLinea.appendChild(spEsp);
      }
    });
    cont.appendChild(divLinea);
  });

  const svgFx = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgFx.setAttribute('width', String(anchoEfectivo));
  svgFx.setAttribute('height', '140');
  svgFx.setAttribute('viewBox', `0 0 ${anchoEfectivo} 140`);
  Object.assign(svgFx.style, { position: 'absolute', left: '0px', top: '0px', overflow: 'visible', pointerEvents: 'none', display: 'none' });
  const lineaFx = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  lineaFx.setAttribute('fill', 'none');
  lineaFx.setAttribute('stroke-linecap', 'round');
  svgFx.appendChild(lineaFx);
  cont.appendChild(svgFx);

  const barraT10 = document.createElement('div');
  Object.assign(barraT10.style, { position: 'absolute', top: '-4px', bottom: '-4px', width: '8px', background: C.tinta, borderRadius: '4px', display: 'none', pointerEvents: 'none' });
  cont.appendChild(barraT10);
  padre.appendChild(cont);

  const yDefecto = banda === 'titular' ? 136 : banda === 'bomba' ? 290 : banda === 'subtitulos' ? 916 : 560;

  return {
    el: cont,
    letras,
    fs: fsAjustado,
    lineas,
    poner({ x = 360, y = yDefecto, s = 1, r = 0, op = 1, efecto = null } = {}) {
      if (op <= 0.002) { cont.style.display = 'none'; return; }
      cont.style.display = 'block';
      cont.style.opacity = String(lim(op));
      const h = cont.offsetHeight || fsAjustado * lineas.length * 1.1;
      let xFinal = x;
      let yFinal = y;
      let sFinal = s;
      if (validarZona) {
        const anchoReal = banda === 'titular' && cont.scrollWidth > anchoEfectivo
          ? cont.scrollWidth
          : anchoTextoEst;
        const val = validarCajaSegura({
          x,
          y,
          ancho: anchoReal * Math.max(0.1, s),
          alto: h * Math.max(0.1, s),
          banda,
          ancla: 'centro',
          clave: `texto2d:${banda}`,
        });
        xFinal = val.x;
        yFinal = val.y;
        sFinal = s * val.escalaSugerida;
        if (banda === 'titular' && cont.scrollWidth > anchoEfectivo) {
          sFinal = Math.min(sFinal, (s * anchoEfectivo) / cont.scrollWidth);
        }
      }
      cont.style.transform = `translate(${(xFinal - anchoEfectivo / 2).toFixed(2)}px,${(yFinal - h / 2).toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${sFinal.toFixed(4)})`;
      cont.style.clipPath = 'none';
      barraT10.style.display = 'none';
      svgFx.style.display = 'none';
      if (!efecto) {
        for (const l of letras) { l.el.style.transform = 'none'; l.el.style.opacity = '1'; l.el.style.color = l.colorBase; }
        return;
      }
      const { tipo, t = 0 } = efecto;
      if (tipo === 'T10') {
        const q = tramo(t, 0, efecto.dur || 0.35, ease.inOut);
        cont.style.clipPath = `inset(0 ${((1 - q) * 100).toFixed(2)}% 0 0)`;
        if (q > 0.01 && q < 0.99) { barraT10.style.display = 'block'; barraT10.style.left = `${(q * anchoEfectivo).toFixed(1)}px`; }
      } else if (tipo === 'T9') {
        const q = tramo(t, 0, 0.18, ease.out);
        if (q > 0.01) {
          svgFx.style.display = 'block';
          const x0 = anchoEfectivo * 0.08, x1 = anchoEfectivo * 0.92, yMid = h * 0.52, len = x1 - x0;
          lineaFx.setAttribute('d', `M${x0} ${yMid + 4} L${x1} ${yMid - 4}`);
          lineaFx.setAttribute('stroke', C.rojo);
          lineaFx.setAttribute('stroke-width', '8');
          lineaFx.setAttribute('stroke-dasharray', String(len));
          lineaFx.setAttribute('stroke-dashoffset', String(len * (1 - q)));
        }
      } else if (tipo === 'T11') {
        const q = tramo(t, 0, 0.22, ease.out);
        if (q > 0.01) {
          svgFx.style.display = 'block';
          const x0 = anchoEfectivo * 0.1, x1 = anchoEfectivo * 0.9, ySub = h * 0.92, len = x1 - x0 + 20;
          lineaFx.setAttribute('d', `M${x0} ${ySub + 4} Q${(x0 + x1) * 0.5} ${ySub - 6} ${x1} ${ySub - 2}`);
          lineaFx.setAttribute('stroke', efecto.color || C.verde);
          lineaFx.setAttribute('stroke-width', '14');
          lineaFx.style.mixBlendMode = 'multiply';
          lineaFx.style.opacity = '0.85';
          lineaFx.setAttribute('stroke-dasharray', String(len));
          lineaFx.setAttribute('stroke-dashoffset', String(len * (1 - q)));
        }
      }
      const fn = efectosTexto[tipo];
      for (const l of letras) {
        if (fn) {
          const st = fn(l.idx, letras.length, t, { ...efecto, linea: l.linea, base: l.colorBase });
          l.el.style.transform = `translate(${st.dx.toFixed(2)}px,${st.dy.toFixed(2)}px) rotate(${st.r.toFixed(2)}deg) scale(${st.s.toFixed(3)})`;
          l.el.style.opacity = String(lim(st.op));
          l.el.style.color = st.color || l.colorBase;
          if (tipo === 'T8') l.el.style.textShadow = '0 -2px 0 #FFFFFF';
        } else {
          l.el.style.transform = 'none'; l.el.style.opacity = '1'; l.el.style.color = l.colorBase;
        }
      }
    },
  };
}

export function crearTitular(
  padre,
  {
    texto, palabraAcento = '', colorAcento = C.naranja, sobrio = false, efecto = 'T1',
    t0 = 0.04, x = 360, y = 136, relleno = C.tinta, trazo = 8, trazoColor = '#FFFFFF',
    sombra = { dx: 0, dy: 5, color: 'rgba(20,18,31,0.22)' },
    fuente = 'titulo', peso = 900, mayus = true,
    fuenteAcento = null, estiloAcento = null, pesoAcento = null, escalaAcento = 1,
    fs = 52, maxLineas = 2, validarZona = true, ancho = 608, factorAncho = 0.74,
  } = {}
) {
  const anchoTitularMax = Math.min(
    ZONA_SEGURA.titular.anchoMax,
    Number.isFinite(ancho) && ancho > 0 ? ancho : 608,
    608
  );
  const factorAnchoTitular = Number.isFinite(factorAncho) && factorAncho > 0 ? factorAncho : 0.74;
  const ajuste = ajustarTextoZona({
    texto: mayus ? String(texto ?? '').toUpperCase() : String(texto ?? ''),
    fs,
    anchoMax: anchoTitularMax,
    altoMax: ZONA_SEGURA.titular.altoMax,
    maxLineas,
    factorAncho: factorAnchoTitular,
    interlineado: 1.08,
    fsMin: 24,
  });
  const posBase = validarZona
    ? validarCajaSegura({
        x,
        y,
        ancho: Math.min(anchoTitularMax, Math.max(120, ajuste.anchoEstimado)),
        alto: ajuste.altoEstimado,
        banda: 'titular',
        ancla: 'centro',
        clave: 'titular',
      })
    : { x, y };

  const txt = crearTexto(padre, {
    texto, fs: ajuste.fs, fuente, peso, mayus, relleno, trazo, trazoColor,
    sombra,
    ancho: anchoTitularMax, maxLineas, palabraAcento, colorAcento,
    fuenteAcento, estiloAcento, pesoAcento, escalaAcento,
    banda: 'titular', validarZona, factorAncho: factorAnchoTitular,
  });
  return {
    el: txt.el,
    fs: txt.fs,
    lineas: txt.lineas,
    anchoMax: anchoTitularMax,
    poner(tSeg, { tCongelar = 1.0 } = {}) {
      const tRel = tSeg - t0;
      if (tRel < -0.02) { txt.poner({ op: 0 }); return; }
      if (efecto === 'T8' && tSeg >= tCongelar) txt.poner({ x: posBase.x, y: posBase.y, op: 1, efecto: { tipo: 'T8', t: tSeg - tCongelar } });
      else txt.poner({ x: posBase.x, y: posBase.y, op: 1, efecto: { tipo: 'T1', t: Math.max(0, tRel), sobrio } });
    },
  };
}

export function crearBomba(
  padre,
  {
    texto = '', fondo = C.verde, color = C.tinta, fs = 66, x = 360, y = 290, rotFinal = -3,
    sobrio = false, extrusion = false, contornoRelleno = false, validarZona = true,
  } = {}
) {
  const rayasAnt = crearRayas(padre, { cantidad: 4, color: C.tinta, grosor: 5 });
  const anillo = crearAnillo(padre, { color: C.tinta, grosor: 6 });
  const rayasExp = crearRayas(padre, { cantidad: 8, color: C.tinta, grosor: 5 });
  const chispas = crearParticulas(padre, 6, 'chispa', { colores: [fondo, C.tinta, '#FFFFFF'] });

  const margenH = contornoRelleno ? 88 : 72;
  const ajuste = ajustarTextoZona({
    texto: String(texto).toUpperCase(),
    fs,
    anchoMax: Math.max(160, ZONA_SEGURA.bomba.anchoMax - margenH),
    altoMax: Math.max(40, ZONA_SEGURA.bomba.altoMax - 22),
    maxLineas: 1,
    factorAncho: 0.64,
    interlineado: 1.02,
    fsMin: 24,
  });
  const fsFinal = validarZona ? ajuste.fs : fs;

  const caja = document.createElement('div');
  Object.assign(caja.style, {
    position: 'absolute', left: '0px', top: '0px', transformOrigin: '50% 50%', display: 'none',
    padding: contornoRelleno ? '4px 36px 6px' : '8px 28px 10px', border: `6px solid ${C.tinta}`, borderRadius: '22px',
    background: fondo, color, fontFamily: FUENTE, fontWeight: '900', fontSize: `${fsFinal}px`, lineHeight: '1.02',
    letterSpacing: '0.02em', whiteSpace: 'nowrap', textAlign: 'center', pointerEvents: 'none', filter: `drop-shadow(8px 8px 0 ${C.tinta})`,
  });
  const letras = [];
  for (const ch of String(texto).toUpperCase()) {
    const sp = document.createElement('span');
    sp.innerHTML = ch === ' ' ? '&nbsp;' : ch;
    sp.style.display = 'inline-block';
    caja.appendChild(sp);
    letras.push(sp);
  }
  padre.appendChild(caja);

  function escalaGolpe(dt) {
    const f = dt * 30;
    if (f <= 0) return 1.45;
    if (f < 2) return mezcla(1.45, 1.0, ease.in(f / 2));
    if (f < 3) return mezcla(1.0, 0.92, ease.out(f - 2));
    if (f < 5) return mezcla(0.92, 1.06, ease.out((f - 3) / 2));
    if (f < 7) return mezcla(1.06, 1.0, ease.out((f - 5) / 2));
    return 1.0;
  }

  return {
    el: caja,
    fs: fsFinal,
    poner(tSeg, tv, { px = x, py = y, efectoExtra = null, durBeat = 7.0, opExtra = 1 } = {}) {
      if (tSeg > durBeat * 0.965) {
        caja.style.display = 'none'; rayasAnt.poner(-1, 0); anillo.poner(-1, 0); rayasExp.poner(-1, 0); chispas.poner(-1, 0);
        return;
      }
      const wEst = Math.min(ZONA_SEGURA.bomba.anchoMax, Math.round(ajuste.anchoEstimado + margenH));
      const hEst = Math.round(fsFinal * 1.02 + 28);
      const posSegura = validarZona
        ? validarCajaSegura({ x: px, y: py, ancho: wEst, alto: hEst, banda: 'bomba', ancla: 'centro', clave: 'bomba' })
        : { x: px, y: py, escalaSugerida: 1 };
      const pxFinal = posSegura.x;
      const pyFinal = posSegura.y;

      const durAnt = Math.min(0.27, Math.max(0.1, tv));
      if (!sobrio) {
        rayasAnt.poner(tSeg, tv - durAnt, { x: pxFinal, y: pyFinal, r0: 52, r1: 170, dur: durAnt, modo: 'converger' });
        anillo.poner(tSeg, tv, { x: pxFinal, y: pyFinal, r0: 40, r1: 210, dur: 9 / 30 });
        rayasExp.poner(tSeg, tv, { x: pxFinal, y: pyFinal, r0: 60, r1: 220, largo: 36, dur: 7 / 30, modo: 'explosion' });
        chispas.poner(tSeg, tv, { origen: { x: pxFinal, y: pyFinal }, vel: [220, 440], vida: 0.35, g: 520, semilla: Math.round(tv * 100) + 7 });
      }
      const dt = tSeg - tv;
      if (dt < 0 || opExtra <= 0.002) { caja.style.display = 'none'; return; }
      caja.style.display = 'block';
      const op = Math.min(1, dt * 30) * opExtra;
      const s = sobrio ? mezcla(1.18, 1.0, tramo(dt, 0, 0.2, ease.out)) : escalaGolpe(dt);
      const rEntrada = mezcla(rotFinal - 7, rotFinal, tramo(dt, 0, 6 / 30, ease.out));
      const reposoRot = dt > 0.25 ? Math.sin((dt - 0.25) * 2.2) * 0.6 : 0;
      const sombraPx = dt < 2 / 30 ? 18 : dt < 4 / 30 ? mezcla(18, 8, (dt - 2 / 30) / (2 / 30)) : 8;
      caja.style.filter = `drop-shadow(${sombraPx.toFixed(1)}px ${sombraPx.toFixed(1)}px 0 ${C.tinta})`;
      if (extrusion) {
        const dExt = Math.round(dt < 4 / 30 ? mezcla(0, 10, ease.back(lim(dt / (4 / 30)))) : 6);
        const capas = [];
        for (let k = 1; k <= dExt; k += 2) capas.push(`${k}px ${k}px 0 ${C.tinta}`);
        caja.style.textShadow = capas.join(',');
      }
      if (contornoRelleno) {
        const qFill = tramo(dt, 0.06, 0.31, ease.out);
        caja.style.webkitTextStroke = `6px ${C.tinta}`;
        caja.style.paintOrder = 'stroke fill';
        caja.style.color = qFill < 0.05 ? 'transparent' : color;
      }
      const fnExtra = efectoExtra && efectosTexto[efectoExtra.tipo];
      for (let i = 0; i < letras.length; i += 1) {
        if (fnExtra) {
          const st = fnExtra(i, letras.length, efectoExtra.t !== undefined ? efectoExtra.t : dt, efectoExtra);
          letras[i].style.transform = `translate(${st.dx.toFixed(2)}px,${st.dy.toFixed(2)}px) rotate(${st.r.toFixed(2)}deg) scale(${st.s.toFixed(3)})`;
          letras[i].style.opacity = String(lim(st.op));
        } else {
          letras[i].style.transform = 'none'; letras[i].style.opacity = '1';
        }
      }
      caja.style.opacity = op.toFixed(3);
      const w = caja.offsetWidth || wEst, h = caja.offsetHeight || hEst;
      const anchoLimite = ZONA_SEGURA.bomba.anchoMax;
      const posReal = validarZona
        ? validarCajaSegura({ x: px, y: py, ancho: w, alto: h, banda: 'bomba', ancla: 'centro', clave: 'bomba' })
        : { x: px, y: py, escalaSugerida: 1 };
      const sFinal = s * Math.min(posReal.escalaSugerida, w > anchoLimite ? anchoLimite / w : 1);
      caja.style.transform = `translate(${(posReal.x - w / 2).toFixed(2)}px,${(posReal.y - h / 2).toFixed(2)}px) rotate(${(rEntrada + reposoRot).toFixed(3)}deg) scale(${sFinal.toFixed(4)})`;
    },
  };
}

export function crearOdometro(padre, { valorFinal = 12000, prefijo = '$', fs = 84, color = C.azulMarca } = {}) {
  const textoFinal = String(Math.round(valorFinal)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const chars = (prefijo + textoFinal).split('');
  const altoDig = Math.round(fs * 1.06);
  const cont = document.createElement('div');
  Object.assign(cont.style, { position: 'absolute', left: '0px', top: '0px', display: 'none', fontFamily: FUENTE_MONO, fontWeight: '800', fontSize: `${fs}px`, lineHeight: `${altoDig}px`, color, whiteSpace: 'nowrap', transformOrigin: '50% 50%' });
  const tiras = [];
  const indicesDigitos = [];
  chars.forEach((ch, idx) => { if (/\d/.test(ch)) indicesDigitos.push(idx); });
  chars.forEach((ch, idx) => {
    if (/\d/.test(ch)) {
      const ventana = document.createElement('span');
      Object.assign(ventana.style, { display: 'inline-block', height: `${altoDig}px`, overflow: 'hidden', verticalAlign: 'top' });
      const tira = document.createElement('span');
      Object.assign(tira.style, { display: 'inline-block', willChange: 'transform' });
      let html = '';
      for (let k = 0; k <= 29; k += 1) html += `<div style="height:${altoDig}px;line-height:${altoDig}px;text-align:center">${k % 10}</div>`;
      tira.innerHTML = html;
      ventana.appendChild(tira);
      cont.appendChild(ventana);
      tiras.push({ el: tira, digito: Number(ch), posDesdeDer: indicesDigitos.length - 1 - indicesDigitos.indexOf(idx) });
    } else {
      const fijo = document.createElement('span');
      fijo.textContent = ch;
      Object.assign(fijo.style, { display: 'inline-block', verticalAlign: 'top' });
      cont.appendChild(fijo);
    }
  });
  padre.appendChild(cont);
  return {
    el: cont,
    poner(tSeg, { tIni = 1.0, tFin = 2.0, x = 360, y = 560, s = 1, r = 0, op = 1 } = {}) {
      if (op <= 0.002) { cont.style.display = 'none'; return; }
      cont.style.display = 'block';
      cont.style.opacity = String(lim(op));
      for (const t of tiras) {
        const vueltas = t.posDesdeDer === 0 ? 2 : 1;
        const q = tramo(tSeg, tIni, Math.max(tIni + 0.12, tFin - t.posDesdeDer * 0.06), ease.out);
        t.el.style.transform = `translateY(${(-((t.digito + 10 * vueltas) * q) * altoDig).toFixed(2)}px)`;
      }
      const w = cont.offsetWidth || 360;
      cont.style.transform = `translate(${(x - w / 2).toFixed(2)}px,${(y - altoDig / 2).toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;
    },
  };
}

export function crearFlipSolari(padre, { texto = '1/5', fs = 48, fondo = C.tinta, color = '#FFFFFF' } = {}) {
  const cont = document.createElement('div');
  Object.assign(cont.style, { position: 'absolute', left: '0px', top: '0px', display: 'none', gap: '6px', transformOrigin: '50% 50%', filter: `drop-shadow(6px 6px 0 ${C.tinta})` });
  const celdas = String(texto).toUpperCase().split('').map((ch) => {
    const cel = document.createElement('div');
    Object.assign(cel.style, { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: `${Math.round(fs * 0.92)}px`, height: `${Math.round(fs * 1.28)}px`, padding: '0 8px', background: fondo, color, border: `5px solid ${C.tinta}`, borderRadius: '12px', fontFamily: FUENTE_MONO, fontWeight: '800', fontSize: `${fs}px`, lineHeight: '1', boxSizing: 'border-box' });
    cel.textContent = ch;
    cont.appendChild(cel);
    return { el: cel, final: ch };
  });
  padre.appendChild(cont);
  const ALFA = '0123456789/ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return {
    el: cont,
    poner(tSeg, { t0 = 0.14, x = 360, y = 340, s = 1, r = 0, op = 1 } = {}) {
      if (op <= 0.002) { cont.style.display = 'none'; return; }
      cont.style.display = 'flex';
      cont.style.opacity = String(lim(op));
      celdas.forEach((c, k) => {
        const dt = tSeg - (t0 + k * 0.07);
        if (dt <= 0) { c.el.textContent = c.final === '/' || c.final === ' ' ? c.final : '0'; c.el.style.transform = 'scaleY(1)'; }
        else {
          const paso = Math.floor(dt * 15);
          if (paso >= 6 || c.final === '/' || c.final === ' ') { c.el.textContent = c.final; c.el.style.transform = 'scaleY(1)'; }
          else {
            c.el.textContent = ALFA[Math.floor(hash01(k * 37 + paso * 19) * ALFA.length)];
            c.el.style.transform = `scaleY(${Math.max(0.15, Math.abs(Math.cos(((dt * 15) % 1) * Math.PI))).toFixed(3)})`;
          }
        }
      });
      const w = cont.offsetWidth || 160, h = cont.offsetHeight || 70;
      cont.style.transform = `translate(${(x - w / 2).toFixed(2)}px,${(y - h / 2).toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;
    },
  };
}

const NO_SEPARAR = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'al', 'a', 'en', 'con', 'por', 'para', 'sin', 'tu', 'su', 'sus', 'mi', 'y', 'o', 'ni', 'no', 'si', 'es', 'son', 'se', 'le', 'lo', 'te', 'que']);
const COLOR_PILDORA = {
  dinero: { bg: C.verde, fg: C.tinta },
  estado: { bg: C.violeta, fg: '#FFFFFF' },
  peligro: { bg: C.rojo, fg: '#FFFFFF' },
  familia: { bg: C.naranja, fg: C.tinta },
  bomba: { bg: C.verde, fg: C.tinta },
  normal: { bg: C.tinta, fg: '#FFFFFF' },
};

/**
 * Subtítulos karaoke palabra por palabra para cualquier beat (`anclasBeat = ANCLAS.beat_NN`).
 * Soporta `estilo`: `'clasico'` (por defecto) | `'palabra_sola'` (1 palabra a la vez, limpio) | `'cristal_editorial'` (S2) | `'dorado_limpio'` (S1) | `'espejo_serif'` (S3).
 */
export function crearSubtitulos(
  padre,
  anclasBeat,
  {
    colorBomba = null,
    estilo = null,
    fuente = null,
    colorActivo = '#FFD166',
    colorBase = 'rgba(241,247,255,0.84)',
    bordeCristal = 'rgba(114,239,221,0.28)',
    fondoCristal = 'rgba(7,18,46,0.72)',
  } = {}
) {
  const estiloTema = typeof document !== 'undefined' ? document.documentElement?.dataset?.vcSubtituloEstilo : null;
  const estiloEfectivo = estilo || estiloTema || 'clasico';
  const esPalabraSola = estiloEfectivo === 'palabra_sola';
  const esEditorial = estiloEfectivo !== 'clasico' && !esPalabraSola;
  const esCristal = estiloEfectivo === 'cristal_editorial';
  const esDoradoLimpio = estiloEfectivo === 'dorado_limpio';
  const esEspejoSerif = estiloEfectivo === 'espejo_serif';

  const palabras = anclasBeat && Array.isArray(anclasBeat.palabras) ? anclasBeat.palabras : [];
  const bloques = [];
  if (esPalabraSola) {
    for (let i = 0; i < palabras.length; i += 1) {
      const w = palabras[i];
      bloques.push({ palabras: [w], t0: w.t0, t1: w.t1 });
    }
  } else {
    let actual = [], lenActual = 0;
    const cerrar = () => {
      if (actual.length > 0) { bloques.push({ palabras: actual, t0: actual[0].t0, t1: actual[actual.length - 1].t1 }); actual = []; lenActual = 0; }
    };
    const maxCharsBloque = esEditorial ? 24 : 16;
    const maxPalabrasBloque = esEditorial ? 4 : 3;
    for (let i = 0; i < palabras.length; i += 1) {
      const w = palabras[i];
      if (i > 0 && w.t0 - palabras[i - 1].t1 > 0.35) cerrar();
      const nuevoLen = actual.length === 0 ? w.txt.length : lenActual + 1 + w.txt.length;
      if (actual.length >= maxPalabrasBloque || (actual.length >= 1 && nuevoLen > maxCharsBloque)) {
        if (actual.length >= 2 && NO_SEPARAR.has(norm(actual[actual.length - 1].txt))) {
          const mov = actual.pop(); cerrar(); actual.push(mov, w); lenActual = mov.txt.length + 1 + w.txt.length;
        } else { cerrar(); actual.push(w); lenActual = w.txt.length; }
      } else { actual.push(w); lenActual = nuevoLen; }
      if (/[.?!:]$/.test(w.txt)) cerrar();
    }
    cerrar();
  }

  const raiz = document.createElement('div');
  Object.assign(raiz.style, { position: 'absolute', left: '50px', top: '872px', width: '620px', height: '88px', display: 'none', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', overflow: 'visible' });
  const pildora = document.createElement('div');
  Object.assign(pildora.style, { position: 'absolute', left: '0px', top: '5px', height: '76px', borderRadius: '22px', border: `6px solid ${C.tinta}`, background: C.tinta, boxSizing: 'border-box', filter: `drop-shadow(5px 5px 0 ${C.tinta})`, display: 'none', zIndex: '1' });
  raiz.appendChild(pildora);

  const fila = document.createElement('div');
  if (esPalabraSola) {
    Object.assign(fila.style, {
      position: 'relative', zIndex: '2', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      whiteSpace: 'nowrap',
      fontFamily: fuente || "'Bricolage Grotesque', 'Plus Jakarta Sans', 'Montserrat', sans-serif",
      fontWeight: '800', fontSize: '54px', lineHeight: '1.05',
      letterSpacing: '0.01em', color: '#FFFFFF',
      webkitTextStroke: '7px #080B10',
      paintOrder: 'stroke fill',
      textShadow: '0 6px 16px rgba(8,11,16,0.6)',
    });
  } else if (esEditorial) {
    Object.assign(fila.style, {
      position: 'relative', zIndex: '2', display: 'inline-flex', alignItems: 'baseline', justifyContent: 'center',
      gap: '10px', whiteSpace: 'nowrap',
      fontFamily: fuente || "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
      fontWeight: '700', fontSize: esCristal ? '32px' : '35px', lineHeight: '1.15',
      letterSpacing: '-0.015em', color: colorBase,
      webkitTextStroke: '0px transparent',
      textShadow: esCristal ? 'none' : '0 4px 18px rgba(3,10,34,0.75)',
      ...(esCristal ? {
        padding: '12px 26px',
        borderRadius: '18px',
        background: fondoCristal,
        border: 'none',
        boxShadow: '0 10px 26px rgba(3,10,34,0.38)',
      } : {}),
    });
  } else {
    Object.assign(fila.style, { position: 'relative', zIndex: '2', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '20px', whiteSpace: 'nowrap', fontFamily: fuente || FUENTE, fontWeight: '900', fontSize: '50px', lineHeight: '1', letterSpacing: '0.01em', color: '#FFFFFF', webkitTextStroke: `9px ${C.tinta}`, paintOrder: 'stroke fill', textShadow: `0 6px 0 ${C.tinta}` });
  }
  raiz.appendChild(fila);
  const spans = Array.from({ length: 5 }, () => {
    const sp = document.createElement('span');
    sp.style.display = 'none'; sp.style.transformOrigin = '50% 50%'; sp.style.padding = esEditorial ? '0 2px' : '0 6px';
    fila.appendChild(sp); return sp;
  });
  padre.appendChild(raiz);
  let ultimoBloqueIdx = -1;

  return {
    el: raiz,
    poner(tSeg) {
      let bIdx = -1;
      for (let i = 0; i < bloques.length; i += 1) {
        const b = bloques[i], sig = bloques[i + 1];
        const tFin = sig && sig.t0 - b.t1 <= 0.35 ? sig.t0 - 0.03 : b.t1 + 0.14;
        if (tSeg >= b.t0 - 0.02 && tSeg <= tFin) { bIdx = i; break; }
      }
      if (bIdx === -1) { raiz.style.display = 'none'; return; }
      const bloque = bloques[bIdx];
      raiz.style.display = 'flex';
      if (bIdx !== ultimoBloqueIdx) {
        ultimoBloqueIdx = bIdx;
        const txt = esEditorial
          ? bloque.palabras.map((w) => w.txt).join(' ')
          : bloque.palabras.map((w) => w.txt.toUpperCase()).join(' ');
        if (esPalabraSola) {
          const fsBase = 54;
          fila.style.fontSize = `${txt.length > 10 ? Math.max(36, Math.round(fsBase * (10 / txt.length))) : fsBase}px`;
        } else if (esEditorial) {
          const fsBase = esCristal ? 32 : 35;
          fila.style.fontSize = `${txt.length > 22 ? Math.max(24, Math.round(fsBase * (22 / txt.length))) : fsBase}px`;
        } else {
          fila.style.fontSize = `${txt.length > 13 ? Math.max(36, Math.round(50 * (13 / txt.length))) : 50}px`;
        }
        for (let i = 0; i < spans.length; i += 1) {
          if (i < bloque.palabras.length) {
            spans[i].textContent = esEditorial ? bloque.palabras[i].txt : bloque.palabras[i].txt.toUpperCase();
            spans[i].style.display = 'inline-block';
          } else spans[i].style.display = 'none';
        }
      }
      const qEnt = tramo(tSeg, bloque.t0 - 0.02, bloque.t0 + 0.04, esEditorial ? ease.out : ease.back);
      raiz.style.transform = `translateY(${mezcla(esEditorial ? 6 : 8, 0, qEnt).toFixed(2)}px) scale(${mezcla(esPalabraSola ? 0.88 : (esEditorial ? 0.96 : 0.85), 1, qEnt).toFixed(4)})`;
      let pAct = 0;
      for (let i = 0; i < bloque.palabras.length; i += 1) if (tSeg >= bloque.palabras[i].t0) pAct = i;

      if (esPalabraSola) {
        pildora.style.display = 'none';
        const w = bloque.palabras[0];
        const sp = spans[0];
        const clave = w?.clave || 'normal';
        sp.style.color = clave === 'peligro'
          ? '#FF4D5A'
          : (clave === 'dinero' || clave === 'bomba' ? '#FFD166' : '#FFFFFF');
        sp.style.transform = 'none';
        return;
      }

      if (esEditorial) {
        pildora.style.display = 'none';
        for (let i = 0; i < bloque.palabras.length; i += 1) {
          const w = bloque.palabras[i], sp = spans[i];
          const activa = i === pAct && tSeg >= w.t0 - 0.02 && tSeg <= w.t1 + 0.14;
          if (activa) {
            sp.style.color = colorActivo;
            sp.style.fontWeight = esEspejoSerif ? '400' : '800';
            sp.style.fontFamily = esEspejoSerif ? "'Instrument Serif', Georgia, serif" : '';
            sp.style.fontStyle = esEspejoSerif ? 'italic' : 'normal';
            sp.style.fontSize = esEspejoSerif ? '1.38em' : '';
            sp.style.borderBottom = esDoradoLimpio ? '3px solid rgba(255,209,102,0.85)' : 'none';
            sp.style.textShadow = esCristal ? '0 0 14px rgba(255,209,102,0.28)' : '0 0 18px rgba(255,209,102,0.42)';
            sp.style.transform = 'scale(1.03)';
          } else {
            sp.style.color = colorBase;
            sp.style.fontWeight = '700';
            sp.style.fontFamily = '';
            sp.style.fontStyle = 'normal';
            sp.style.fontSize = '';
            sp.style.borderBottom = 'none';
            sp.style.textShadow = '';
            sp.style.transform = 'none';
          }
        }
        return;
      }

      const rRaiz = raiz.getBoundingClientRect();
      let pillX = 0, pillW = 0, estiloPill = COLOR_PILDORA.normal;
      for (let i = 0; i < bloque.palabras.length; i += 1) {
        const w = bloque.palabras[i], sp = spans[i];
        const activa = i === pAct && tSeg >= w.t0 - 0.02 && tSeg <= w.t1 + 0.14;
        if (activa) {
          const clave = w.clave || 'normal';
          estiloPill = clave === 'bomba' && colorBomba ? colorBomba : COLOR_PILDORA[clave] || COLOR_PILDORA.normal;
          const k = Math.floor(tSeg * 15);
          const tx = clave === 'peligro' ? (hash01(k * 17 + i) - 0.5) * 2.4 : 0;
          const ty = clave === 'peligro' ? (hash01(k * 29 + i) - 0.5) * 2.4 : 0;
          // Escala segura según longitud para evitar que palabras largas invadan a la palabra vecina (p. ej. "O VACACIONES.")
          const escalaAct = bloque.palabras.length > 1
            ? (w.txt.length >= 9 ? 1.04 : w.txt.length >= 6 ? 1.07 : 1.1)
            : 1.12;
          const padPill = bloque.palabras.length > 1 ? 10 : 14;
          sp.style.color = estiloPill.fg;
          sp.style.webkitTextStroke = estiloPill.fg === C.tinta ? '0px transparent' : `8px ${C.tinta}`;
          sp.style.textShadow = estiloPill.fg === C.tinta ? 'none' : `0 5px 0 ${C.tinta}`;
          sp.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) rotate(-1.5deg) scale(${escalaAct})`;
          const rAct = sp.getBoundingClientRect();
          const xObj = rAct.left - rRaiz.left - padPill, wObj = rAct.width + padPill * 2;
          if (i > 0 && tSeg - w.t0 < 0.05) {
            const rPrev = spans[i - 1].getBoundingClientRect();
            const qSlide = ease.out(lim((tSeg - w.t0) / 0.05));
            pillX = mezcla(rPrev.left - rRaiz.left - padPill, xObj, qSlide);
            pillW = mezcla(rPrev.width + padPill * 2, wObj, qSlide);
          } else { pillX = xObj; pillW = wObj; }
        } else {
          sp.style.color = '#FFFFFF'; sp.style.webkitTextStroke = `9px ${C.tinta}`; sp.style.textShadow = `0 6px 0 ${C.tinta}`; sp.style.transform = 'none';
        }
      }
      if (pillW > 10) {
        pildora.style.display = 'block'; pildora.style.background = estiloPill.bg;
        pildora.style.left = `${pillX.toFixed(1)}px`; pildora.style.width = `${pillW.toFixed(1)}px`; pildora.style.transform = 'rotate(-1.5deg)';
      } else pildora.style.display = 'none';
    },
  };
}
