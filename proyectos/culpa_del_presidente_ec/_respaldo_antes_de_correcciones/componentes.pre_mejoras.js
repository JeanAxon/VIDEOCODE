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

  /**
   * Paneo lineal continuo y sutil de la cuadrícula de fondo.
   */
  function animarFondoEditorial(tl, selectorFondo, duracion) {
    tl.fromTo(
      selectorFondo,
      { x: 0, y: 0 },
      { x: -48, y: -48, duration: duracion, ease: 'none' },
      0
    );
  }

  /**
   * Entrada estándar con desaceleración marcada (prohibido lineal).
   */
  function animarEntradaTarjeta(tl, selector, inicio, duracion = 0.45, desplazamientoY = 36) {
    tl.fromTo(
      selector,
      { opacity: 0, y: desplazamientoY, scale: 0.9 },
      { opacity: 1, y: 0, scale: 1, duration: duracion, ease: 'power3.out' },
      inicio
    );
  }

  /**
   * Entrada de sello con rebote (easeOutBack) y micro-sacudida de impacto.
   */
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
    // Micro-sacudida determinista tras el impacto
    tl.to(selector, { x: -6, duration: 0.04, ease: 'power2.out' }, inicio + 0.32);
    tl.to(selector, { x: 6, duration: 0.04, ease: 'power2.out' }, inicio + 0.36);
    tl.to(selector, { x: 0, duration: 0.05, ease: 'power2.out' }, inicio + 0.40);
  }

  /**
   * Flotación senoidal finita durante la fase activa (0.18 a 0.85) para evitar pantalla congelada.
   */
  function animarVidaActiva(tl, selector, inicio, fin, amplitudY = 4) {
    const tramo = Math.max(0.6, fin - inicio);
    const pasos = Math.max(2, Math.round(tramo / 1.1));
    const pasoDur = tramo / pasos;
    for (let i = 0; i < pasos; i++) {
      const yObj = i % 2 === 0 ? -amplitudY : amplitudY;
      tl.to(
        selector,
        { y: yObj, duration: pasoDur, ease: 'sine.inOut' },
        inicio + i * pasoDur
      );
    }
    tl.to(selector, { y: 0, duration: 0.12, ease: 'sine.out' }, fin - 0.12);
  }

  /**
   * Salida limpia acelerada (0.85 a 1.00).
   */
  function animarSalidaLimpia(tl, selector, inicio, duracion = 0.35, desplazamientoY = -28) {
    tl.to(
      selector,
      { opacity: 0, y: desplazamientoY, scale: 0.94, duration: duracion, ease: 'power3.in' },
      inicio
    );
  }

  /**
   * Obtiene la duración real asignada al beat desde su host o valor de respaldo.
   */
  function obtenerDuracionBeat(idComposicion, respaldo = 7.0) {
    try {
      const host = document.querySelector('[data-composition-id="' + idComposicion + '"]');
      if (host && host.dataset && host.dataset.duration) {
        const val = parseFloat(host.dataset.duration);
        if (Number.isFinite(val) && val > 0.5) return val;
      }
    } catch (_) {}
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
    obtenerDuracionBeat,
  };
})(window);
