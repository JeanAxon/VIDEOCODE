/**
 * Utilería compartida 2D para culpa_del_presidente_ec (HyperFrames + GSAP).
 * Todas las animaciones son 100% deterministas en función del tiempo de timeline.
 */
(function (global) {
  'use strict';

  const PALETA = {
    fondo: '#0F172A',
    rejilla: '#1E293B',
    texto: '#F8FAFC',
    textoSuave: '#94A3B8',
    alerta: '#EF4444',
    ecuador: '#FACC15',
    institucional: '#38BDF8',
    exito: '#22C55E',
  };

  /**
   * Íconos SVG vectoriales limpios para reutilizar en los 20 beats.
   */
  const ICONOS_SVG = {
    hospital: (color = '#EF4444') =>
      `<svg viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="10" width="44" height="44" rx="8"/><path d="M32 20v24M20 32h24"/></svg>`,
    patrulla: (color = '#EF4444') =>
      `<svg viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 38l6-14h32l6 14v12H10V38z"/><path d="M26 16h12v8H26z"/><circle cx="20" cy="50" r="5"/><circle cx="44" cy="50" r="5"/></svg>`,
    carretera: (color = '#EF4444') =>
      `<svg viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10L8 54M46 10l10 44M32 14v10M32 34v8"/><path d="M22 44c4-4 16-4 20 0"/></svg>`,
    billete: (color = '#FACC15') =>
      `<svg viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="16" width="48" height="32" rx="6"/><circle cx="32" cy="32" r="8"/><path d="M16 24h2M46 40h2"/></svg>`,
    municipio: (color = '#38BDF8') =>
      `<svg viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 26L32 10l24 16H8z"/><path d="M14 26v24M26 26v24M38 26v24M50 26v24M8 54h48"/></svg>`,
    balanza: (color = '#EF4444') =>
      `<svg viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 10v44M20 54h24M12 22l40-6"/><path d="M12 22l-6 16h12l-6-16zM52 16l-6 16h12l-6-16z"/></svg>`,
    mazo: (color = '#38BDF8') =>
      `<svg viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="14" y="12" width="22" height="14" rx="3" transform="rotate(-35 25 19)"/><path d="M28 28l22 22M12 52h24"/></svg>`,
    escudo: (color = '#38BDF8') =>
      `<svg viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 8l20 8v16c0 13-9 22-20 26C21 54 12 45 12 32V16l20-8z"/><path d="M24 32l6 6 12-12"/></svg>`,
    gota_tachada: (color = '#EF4444') =>
      `<svg viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 10s16 18 16 30a16 16 0 0 1-32 0c0-12 16-30 16-30z"/><path d="M12 52L52 12"/></svg>`,
    reloj: (color = '#FACC15') =>
      `<svg viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="22"/><path d="M32 18v14l10 6"/></svg>`,
    candado: (color = '#EF4444') =>
      `<svg viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="14" y="28" width="36" height="26" rx="5"/><path d="M22 28V18a10 10 0 0 1 20 0v10"/></svg>`,
    alerta: (color = '#EF4444') =>
      `<svg viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 10L8 52h48L32 10z"/><path d="M32 26v12M32 45h.01"/></svg>`,
    silla: (color = '#FACC15') =>
      `<svg viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12h24v22H20zM16 34h32v8H16zM20 42v12M44 42v12"/></svg>`,
    pin: (color = '#EF4444') =>
      `<svg viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M32 56s18-16 18-30a18 18 0 1 0-36 0c0 14 18 30 18 30z"/><circle cx="32" cy="26" r="6"/></svg>`,
  };

  function animarFondoEditorial(tl, selectorFondo, duracion) {
    tl.fromTo(
      selectorFondo,
      { x: 0, y: 0 },
      { x: -48, y: -48, duration: duracion, ease: 'none' },
      0
    );
  }

  function animarEntradaTarjeta(tl, selector, inicio, duracion = 0.45, desplazamientoY = 36) {
    tl.fromTo(
      selector,
      { opacity: 0, y: desplazamientoY, scale: 0.9 },
      { opacity: 1, y: 0, scale: 1, duration: duracion, ease: 'power3.out' },
      inicio
    );
  }

  function animarSelloImpacto(tl, selector, inicio, rotacionFinal = -4) {
    tl.fromTo(
      selector,
      { opacity: 0, scale: 1.9, rotation: rotacionFinal - 10 },
      {
        opacity: 1,
        scale: 1,
        rotation: rotacionFinal,
        duration: 0.42,
        ease: 'back.out(1.7)',
      },
      inicio
    );
    tl.to(selector, { x: -6, duration: 0.04, ease: 'power2.out' }, inicio + 0.32);
    tl.to(selector, { x: 6, duration: 0.04, ease: 'power2.out' }, inicio + 0.36);
    tl.to(selector, { x: 0, duration: 0.05, ease: 'power2.out' }, inicio + 0.40);
  }

  /**
   * @deprecated Obsoleta (F6): usar `empujeCamara` y `golpe` para movimiento con significado.
   * Se mantiene por compatibilidad con beats aún no rediseñados.
   */
  function animarVidaActiva(tl, selector, inicio, fin, amplitudY = 4) {
    const tramo = Math.max(0.6, fin - inicio);
    const pasos = Math.max(2, Math.round(tramo / 1.1));
    const pasoDur = tramo / pasos;
    for (let i = 0; i < pasos; i++) {
      const yObj = i % 2 === 0 ? -amplitudY : amplitudY;
      tl.to(
        selector,
        { y: yObj, duration: pasoDur, ease: 'sine.inOut', overwrite: 'auto' },
        inicio + i * pasoDur
      );
    }
    tl.to(selector, { y: 0, duration: 0.12, ease: 'sine.out', overwrite: 'auto' }, fin - 0.12);
  }

  /**
   * @deprecated Obsoleta (F13): usar `transicionSalida(tl, sel, tipo, t)`.
   * Se mantiene por compatibilidad con beats aún no rediseñados.
   */
  function animarSalidaLimpia(tl, selector, inicio, duracion = 0.35, desplazamientoY = -28) {
    tl.to(
      selector,
      { opacity: 0, y: desplazamientoY, scale: 0.94, duration: duracion, ease: 'power3.in', overwrite: 'auto' },
      inicio
    );
  }

  /**
   * G1.5 — Empuje continuo de cámara sobre un contenedor de escena.
   */
  function empujeCamara(tl, selector, t0, t1, desde = 1, hasta = 1.05, origen = '50% 50%') {
    const dur = Math.max(0.2, t1 - t0);
    tl.fromTo(
      selector,
      { scale: desde, transformOrigin: origen },
      { scale: hasta, transformOrigin: origen, duration: dur, ease: 'none', overwrite: 'auto' },
      t0
    );
  }

  /**
   * G1.5 — Micro-sacudida determinista anclada a un SFX o golpe visual.
   */
  function golpe(tl, selector, t, intensidad = 8) {
    tl.to(selector, { x: -intensidad, y: intensidad * 0.5, duration: 0.04, ease: 'power2.out', overwrite: 'auto' }, t);
    tl.to(selector, { x: intensidad, y: -intensidad * 0.4, duration: 0.04, ease: 'power2.out', overwrite: 'auto' }, t + 0.04);
    tl.to(selector, { x: -intensidad * 0.5, y: 0, duration: 0.04, ease: 'power2.out', overwrite: 'auto' }, t + 0.08);
    tl.to(selector, { x: 0, y: 0, duration: 0.05, ease: 'power2.out', overwrite: 'auto' }, t + 0.12);
  }

  /**
   * G1.3 — Transición de entrada con intención.
   * Tipos:
   * - 'deslizar-izq': cambio de tema o avance horizontal desde la derecha
   * - 'deslizar-der': retroceso o contraste desde la izquierda
   * - 'zoom': énfasis en un cargo o revelación
   * - 'barrido-color': entrada vertical rápida para bloques de crisis
   * - 'corte-flash': impacto inmediato en hook o remate
   */
  function transicionEntrada(tl, selector, tipo, t = 0) {
    const dur = 0.3;
    if (tipo === 'deslizar-izq') {
      tl.fromTo(selector, { opacity: 0.85, x: 90 }, { opacity: 1, x: 0, duration: dur, ease: 'power3.out' }, t);
    } else if (tipo === 'deslizar-der') {
      tl.fromTo(selector, { opacity: 0.85, x: -90 }, { opacity: 1, x: 0, duration: dur, ease: 'power3.out' }, t);
    } else if (tipo === 'zoom') {
      tl.fromTo(selector, { opacity: 0.85, scale: 0.88 }, { opacity: 1, scale: 1, duration: 0.34, ease: 'back.out(1.3)' }, t);
    } else if (tipo === 'barrido-color') {
      tl.fromTo(selector, { opacity: 0.85, y: 64 }, { opacity: 1, y: 0, duration: dur, ease: 'expo.out' }, t);
    } else {
      // 'corte-flash': frame 0 ya legible, ligero asentamiento de escala
      tl.fromTo(selector, { opacity: 1, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power2.out' }, t);
    }
  }

  /**
   * G1.3 — Transición de salida con intención (0.25–0.32 s).
   */
  function transicionSalida(tl, selector, tipo, t) {
    const dur = 0.28;
    if (tipo === 'deslizar-izq') {
      tl.to(selector, { opacity: 0, x: -90, duration: dur, ease: 'power3.in', overwrite: 'auto' }, t);
    } else if (tipo === 'deslizar-der') {
      tl.to(selector, { opacity: 0, x: 90, duration: dur, ease: 'power3.in', overwrite: 'auto' }, t);
    } else if (tipo === 'zoom') {
      tl.to(selector, { opacity: 0, scale: 1.12, duration: dur, ease: 'power3.in', overwrite: 'auto' }, t);
    } else if (tipo === 'barrido-color') {
      tl.to(selector, { opacity: 0, y: -56, duration: dur, ease: 'power3.in', overwrite: 'auto' }, t);
    } else {
      // 'corte-flash'
      tl.to(selector, { opacity: 0, scale: 0.96, duration: 0.22, ease: 'power2.in', overwrite: 'auto' }, t);
    }
  }

  /**
   * G1.1 — Subtítulos sincronizados por palabra en bloques de 2–4 palabras.
   */
  function subtitulos(tl, selectorContenedor, idBeat) {
    const cont = document.querySelector(selectorContenedor);
    if (!cont || !global.ANCLAS || !global.ANCLAS[idBeat]) return;
    const palabras = global.ANCLAS[idBeat].palabras || [];
    if (palabras.length === 0) return;

    cont.innerHTML = '';
    const tamBloque = 3;
    for (let i = 0; i < palabras.length; i += tamBloque) {
      const grupo = palabras.slice(i, i + tamBloque);
      const tInicio = grupo[0].t0;
      const tFin = grupo[grupo.length - 1].t1;

      const bloqueEl = document.createElement('div');
      bloqueEl.className = 'subtitulo-bloque';
      const spans = grupo.map((p) => {
        const sp = document.createElement('span');
        sp.className = 'subtitulo-palabra';
        sp.textContent = p.txt;
        bloqueEl.appendChild(sp);
        return { sp, t0: p.t0, t1: p.t1 };
      });
      cont.appendChild(bloqueEl);

      // Pop de entrada y salida limpia del bloque sin solaparse con el siguiente
      tl.fromTo(
        bloqueEl,
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 0.06, ease: 'back.out(1.4)' },
        tInicio
      );
      tl.to(
        bloqueEl,
        { opacity: 0, scale: 0.94, duration: 0.04, ease: 'power2.in', overwrite: 'auto' },
        Math.max(tInicio + 0.06, tFin - 0.04)
      );

      // Resaltado de la palabra activa en amarillo Ecuador
      spans.forEach(({ sp, t0, t1 }) => {
        const durP = Math.max(0.06, t1 - t0);
        tl.fromTo(
          sp,
          { color: '#F8FAFC', scale: 1 },
          { color: '#FACC15', scale: 1.07, duration: 0.05, ease: 'power2.out' },
          t0
        );
        tl.to(
          sp,
          { color: '#F8FAFC', scale: 1, duration: 0.05, ease: 'power2.in', overwrite: 'auto' },
          t0 + durP
        );
      });
    }
  }

  /**
   * G1.2 — HUD de progreso «CARGO n/10» para beats 07–16.
   */
  function hudCargos(tl, selectorContenedor, indiceActivo, tInicio = 0) {
    const cont = document.querySelector(selectorContenedor);
    if (!cont) return;
    const puntos = [];
    for (let i = 1; i <= 10; i++) {
      const cls = i < indiceActivo ? 'hud-punto hecho' : i === indiceActivo ? 'hud-punto activo' : 'hud-punto';
      puntos.push('<span class="' + cls + '"></span>');
    }
    cont.innerHTML =
      '<div class="hud-cargos">' +
      '<span class="hud-etiqueta">CARGO ' + indiceActivo + '/10</span>' +
      '<div class="hud-puntos">' + puntos.join('') + '</div>' +
      '</div>';

    tl.fromTo(
      cont,
      { opacity: 0, y: -16, scale: 0.94 },
      { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: 'power3.out' },
      tInicio
    );
  }

  function obtenerDuracionBeat(idComposicion, respaldo = 7.0) {
    try {
      const host = document.querySelector('[data-composition-id="' + idComposicion + '"]');
      if (host && host.dataset && host.dataset.duration) {
        const val = parseFloat(host.dataset.duration);
        if (Number.isFinite(val) && val > 0.5) return val;
      }
    } catch (_) {}
    if (global.ANCLAS && global.ANCLAS[idComposicion] && global.ANCLAS[idComposicion].duracion) {
      return global.ANCLAS[idComposicion].duracion;
    }
    return respaldo;
  }

  global.UtilEditorial = {
    PALETA,
    ICONOS_SVG,
    animarFondoEditorial,
    animarEntradaTarjeta,
    animarSelloImpacto,
    animarVidaActiva,
    animarSalidaLimpia,
    empujeCamara,
    golpe,
    transicionEntrada,
    transicionSalida,
    subtitulos,
    hudCargos,
    obtenerDuracionBeat,
  };
})(window);
