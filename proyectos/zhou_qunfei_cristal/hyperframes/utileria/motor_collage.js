// Motor cinematográfico V2 de collage documental, parallax 2.5D y karaoke seek-safe — Zhou Qunfei
// 100 % determinista (0 Math.random, 0 Date.now, 0 estado mutable desfasado ante scrub).
(function () {
  function stepEase(base, dur, fps) {
    const f = fps || 12;
    const e = window.gsap.parseEase(base || 'power2.out');
    const n = Math.max(1, Math.round((dur || 0.35) * f));
    return function (p) {
      if (p >= 1) return 1;
      if (p <= 0) return 0;
      return e(Math.floor(p * n) / n);
    };
  }

  function datosBeat(idBeat) {
    const mapa = window.ANCLAS_ZQ || {};
    return mapa[idBeat] || { duracion: 7.5, palabras: [], sfx: [], titular: '' };
  }

  function normalizar(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '');
  }

  function tiempoPalabra(idBeat, patron, respaldo) {
    const d = datosBeat(idBeat);
    const buscado = normalizar(patron);
    for (let i = 0; i < (d.palabras || []).length; i++) {
      if (normalizar(d.palabras[i].txt).includes(buscado)) {
        return Math.max(0.05, Number(d.palabras[i].t0));
      }
    }
    return typeof respaldo === 'number' ? respaldo : d.duracion * 0.45;
  }

  // Resaltado editorial animado L->R con contraste garantizado antes y después del barrido
  function resaltar(tl, selector, t, dur) {
    const d = dur || 0.36;
    const els = document.querySelectorAll(selector);
    els.forEach(function (el) {
      const esRojo = el.classList.contains('hl--rojo');
      const colorFinal = esRojo ? '#ffffff' : '#141413';
      const enOscuro = Boolean(el.closest('.escena--oscuro, .escena--especimen'));
      const colorInicial = esRojo
        ? (enOscuro ? '#ff6e61' : '#c83226')
        : (el.classList.contains('hl--cian') ? (enOscuro ? '#38bdf8' : '#1b6b93') : (enOscuro ? '#ffffff' : '#141413'));
      window.gsap.set(el, { backgroundSize: '0% 92%', color: colorInicial });
      tl.fromTo(
        el,
        { backgroundSize: '0% 92%', color: colorInicial },
        { backgroundSize: '100% 92%', color: colorFinal, duration: d, ease: stepEase('power2.out', d, 12), immediateRender: false },
        t
      );
    });
  }

  // Dibujo de trazo SVG determinista
  function dibujarTrazo(tl, selector, t, dur, longitud) {
    const d = dur || 0.42;
    const els = document.querySelectorAll(selector);
    els.forEach(function (el) {
      let len = longitud;
      if (!len && typeof el.getTotalLength === 'function') {
        try { len = Math.ceil(el.getTotalLength()) + 4; } catch (_) { len = 400; }
      }
      len = len || 400;
      window.gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      tl.fromTo(
        el,
        { strokeDashoffset: len },
        { strokeDashoffset: 0, duration: d, ease: stepEase('power2.out', d, 12), immediateRender: false },
        t
      );
    });
  }

  // Entrada de tarjeta/recorte con paso 12fps y energía física
  function entrarElemento(tl, selector, t, opts) {
    const o = opts || {};
    const d = o.dur || 0.34;
    const dx = o.dx || 0;
    const dy = o.dy !== undefined ? o.dy : 28;
    const rot0 = o.rot0 !== undefined ? o.rot0 : (o.rot || 0);
    const rot1 = o.rot !== undefined ? o.rot : 0;
    const s0 = o.s0 !== undefined ? o.s0 : 1;
    const s1 = o.s1 !== undefined ? o.s1 : 1;
    window.gsap.set(selector, { opacity: 0, x: dx, y: dy, rotation: rot0, scale: s0 });
    tl.fromTo(
      selector,
      { opacity: 0, x: dx, y: dy, rotation: rot0, scale: s0 },
      { opacity: 1, x: 0, y: 0, rotation: rot1, scale: s1, duration: d, ease: stepEase(o.ease || 'back.out(1.4)', d, 12), immediateRender: false },
      t
    );
  }

  // Empuje continuo de cámara 30fps (más dinámico por defecto que V1: +8% en vez de +4%)
  function empujeCamara(tl, selector, D, opts) {
    const o = opts || {};
    const s0 = o.s0 !== undefined ? o.s0 : 1.0;
    const s1 = o.s1 !== undefined ? o.s1 : 1.075;
    const x0 = o.x0 || 0;
    const x1 = o.x1 || 0;
    const y0 = o.y0 || 0;
    const y1 = o.y1 || 0;
    const origen = o.origen || '50% 45%';
    window.gsap.set(selector, { transformOrigin: origen, scale: s0, x: x0, y: y0 });
    tl.fromTo(
      selector,
      { scale: s0, x: x0, y: y0 },
      { scale: s1, x: x1, y: y1, duration: Math.max(0.5, D), ease: 'none', immediateRender: false },
      0
    );
  }

  // NUEVO V2: Paralaje real de 3 capas (fondo 0.4x, medio 1.0x, frente 1.65x) para profundidad 2.5D
  function paralajeCamara(tl, capas, D, opts) {
    const o = opts || {};
    const dur = Math.max(0.5, D);
    const dx = o.dx !== undefined ? o.dx : -24;
    const dy = o.dy !== undefined ? o.dy : -10;
    const zoom = o.zoom !== undefined ? o.zoom : 0.08;
    const orig = o.origen || '50% 46%';

    if (capas.fondo) {
      window.gsap.set(capas.fondo, { transformOrigin: orig, x: -dx * 0.2, y: -dy * 0.2, scale: 1.02 });
      tl.fromTo(
        capas.fondo,
        { x: -dx * 0.2, y: -dy * 0.2, scale: 1.02 },
        { x: dx * 0.35, y: dy * 0.35, scale: 1.02 + zoom * 0.75, duration: dur, ease: 'none', immediateRender: false },
        0
      );
    }
    if (capas.medio) {
      window.gsap.set(capas.medio, { transformOrigin: orig, x: 0, y: 0, scale: 1.0 });
      tl.fromTo(
        capas.medio,
        { x: 0, y: 0, scale: 1.0 },
        { x: dx * 0.85, y: dy * 0.85, scale: 1.0 + zoom * 0.9, duration: dur, ease: 'none', immediateRender: false },
        0
      );
    }
    if (capas.frente) {
      window.gsap.set(capas.frente, { transformOrigin: orig, x: 0, y: 0, scale: 1.0 });
      tl.fromTo(
        capas.frente,
        { x: 0, y: 0, scale: 1.0 },
        { x: dx * 1.45, y: dy * 1.45, scale: 1.0 + zoom * 1.25, duration: dur, ease: 'none', immediateRender: false },
        0
      );
    }
  }

  // NUEVO V2: Rack Focus cinematográfico (desenfoque progresivo del fondo para destacar el frente)
  function rackFocus(tl, selector, t, blurDesde, blurHasta, dur) {
    const b0 = blurDesde || 0;
    const b1 = blurHasta !== undefined ? blurHasta : 6;
    const d = dur || 0.55;
    tl.fromTo(
      selector,
      { filter: 'blur(' + b0 + 'px)' },
      { filter: 'blur(' + b1 + 'px)', duration: d, ease: 'power2.out', immediateRender: false },
      t
    );
  }

  // NUEVO V2: Barrido óptico de reflejo de luz sobre pantallas y cristales
  function destelloOptico(tl, selector, t, dur) {
    const d = dur || 0.65;
    window.gsap.set(selector, { opacity: 0, xPercent: -75 });
    tl.fromTo(
      selector,
      { opacity: 0, xPercent: -75 },
      { opacity: 0.92, xPercent: 10, duration: d * 0.52, ease: 'power2.out', immediateRender: false },
      t
    );
    tl.fromTo(
      selector,
      { opacity: 0.92, xPercent: 10 },
      { opacity: 0, xPercent: 85, duration: d * 0.48, ease: 'power2.in', immediateRender: false },
      t + d * 0.52
    );
  }

  // NUEVO V2: Vida flotante continua y determinista (sin repeat:-1, 100% seek-safe)
  function flotarSuave(tl, selector, tInicio, durTotal, opts) {
    const o = opts || {};
    const ampY = o.ampY !== undefined ? o.ampY : 10;
    const ampRot = o.ampRot !== undefined ? o.ampRot : 1.4;
    const rotBase = o.rotBase || 0;
    const ciclo = o.ciclo || 2.2;
    const pasos = Math.max(2, Math.round(durTotal / (ciclo / 2)));
    const dt = durTotal / pasos;
    for (let i = 0; i < pasos; i++) {
      const sube = i % 2 === 0;
      const y0 = sube ? 0 : -ampY;
      const y1 = sube ? -ampY : 0;
      const r0 = rotBase + (sube ? -ampRot * 0.5 : ampRot * 0.5);
      const r1 = rotBase + (sube ? ampRot * 0.5 : -ampRot * 0.5);
      tl.fromTo(
        selector,
        { y: y0, rotation: r0 },
        { y: y1, rotation: r1, duration: dt, ease: 'sine.inOut', immediateRender: false },
        tInicio + i * dt
      );
    }
  }

  // NUEVO V2: Cinta cronológica superior continua (1970 -> HOY)
  function animarCinta(tl, beatNum, totalBeats, D) {
    const tot = totalBeats || 21;
    const p0 = ((beatNum - 1) / tot) * 100;
    const p1 = (beatNum / tot) * 100;
    const barra = '#b' + String(beatNum).padStart(2, '0') + '-cinta-prog';
    const punto = '#b' + String(beatNum).padStart(2, '0') + '-cinta-punto';
    if (document.querySelector(barra)) {
      window.gsap.set(barra, { width: p0.toFixed(2) + '%' });
      tl.fromTo(barra, { width: p0.toFixed(2) + '%' }, { width: p1.toFixed(2) + '%', duration: D, ease: 'none', immediateRender: false }, 0);
    }
    if (document.querySelector(punto)) {
      window.gsap.set(punto, { left: p0.toFixed(2) + '%' });
      tl.fromTo(punto, { left: p0.toFixed(2) + '%' }, { left: p1.toFixed(2) + '%', duration: D, ease: 'none', immediateRender: false }, 0);
    }
  }

  // Revelado del círculo portador oro editorial
  function revelarCirculo(tl, selector, t, dur) {
    const d = dur || 0.44;
    window.gsap.set(selector, { opacity: 0, scale: 0.3, transformOrigin: '50% 50%' });
    tl.fromTo(
      selector,
      { opacity: 0, scale: 0.3 },
      { opacity: 1, scale: 1, duration: d, ease: stepEase('power3.out', d, 12), immediateRender: false },
      t
    );
  }

  // Odómetro / contador determinista (seek-safe)
  function animarContador(tl, selector, desde, hasta, t, dur, formateador) {
    const el = typeof selector === 'string' ? document.querySelector(selector) : selector;
    if (!el) return;
    const fmt = formateador || function (v) { return String(Math.round(v)); };
    const estado = { val: desde };
    el.textContent = fmt(desde);
    tl.fromTo(
      estado,
      { val: desde },
      {
        val: hasta,
        duration: dur || 0.85,
        ease: stepEase('power2.out', dur || 0.85, 12),
        immediateRender: false,
        onUpdate: function () { el.textContent = fmt(estado.val); },
      },
      t
    );
  }

  // V2: Subtítulos karaoke de cine por palabra activa (100% determinista y seek-safe!)
  function montarSubtitulos(tl, selectorSpan, idBeat, opts) {
    const o = opts || {};
    const maxPal = o.maxPalabras || 4;
    const el = typeof selectorSpan === 'string' ? document.querySelector(selectorSpan) : selectorSpan;
    if (!el) return;
    const d = datosBeat(idBeat);
    const palabras = d.palabras || [];
    if (!palabras.length) return;

    const dur = Math.max(0.5, d.duracion || 7.5);
    const grupos = [];
    for (let i = 0; i < palabras.length; i += maxPal) {
      const slice = palabras.slice(i, i + maxPal);
      grupos.push({
        t0: i === 0 ? 0 : Math.max(0, slice[0].t0 - 0.03),
        palabras: slice,
      });
    }
    // Evita huérfanas de 1 palabra o líneas finales fugaces (<0.75s, o <2.15s en el beat final)
    const minCierre = idBeat === 'beat_21' ? 2.15 : 0.75;
    while (grupos.length >= 2) {
      const ult = grupos[grupos.length - 1];
      const durUlt = dur - ult.t0;
      if (ult.palabras.length === 1 || durUlt < minCierre) {
        const prev = grupos[grupos.length - 2];
        prev.palabras = prev.palabras.concat(ult.palabras);
        grupos.pop();
      } else {
        break;
      }
    }

    let ultimoGrupo = -1;
    let ultimaPalabra = -1;
    let nodosPalabra = [];

    function pintar(ahora) {
      let gIdx = 0;
      for (let k = 0; k < grupos.length; k++) {
        if (ahora >= grupos[k].t0) gIdx = k;
        else break;
      }
      const grupo = grupos[gIdx];
      let pIdx = 0;
      for (let j = 0; j < grupo.palabras.length; j++) {
        if (ahora >= grupo.palabras[j].t0 - 0.04) pIdx = j;
        else break;
      }
      if (gIdx !== ultimoGrupo) {
        ultimoGrupo = gIdx;
        ultimaPalabra = -1;
        el.textContent = '';
        nodosPalabra = grupo.palabras.map(function (w) {
          const sp = document.createElement('span');
          sp.className = 'sub-pal';
          sp.textContent = w.txt;
          el.appendChild(sp);
          return sp;
        });
      }
      if (pIdx !== ultimaPalabra) {
        ultimaPalabra = pIdx;
        for (let j = 0; j < nodosPalabra.length; j++) {
          if (j < pIdx) nodosPalabra[j].className = 'sub-pal sub-pal--vista';
          else if (j === pIdx) nodosPalabra[j].className = 'sub-pal sub-pal--activa';
          else nodosPalabra[j].className = 'sub-pal';
        }
      }
    }

    pintar(0);
    const reloj = { t: 0 };
    tl.fromTo(
      reloj,
      { t: 0 },
      {
        t: dur,
        duration: dur,
        ease: 'none',
        immediateRender: false,
        onUpdate: function () { pintar(reloj.t); },
      },
      0
    );
  }

  // Golpe editorial de micro-sacudida (decae en 4 frames, signo alternado)
  function golpeImpacto(tl, selector, t, amp) {
    const a = amp || 8;
    const f = 1 / 30;
    tl.set(selector, { x: a, y: -a * 0.4 }, t);
    tl.set(selector, { x: -a * 0.75, y: a * 0.35 }, t + f);
    tl.set(selector, { x: a * 0.45, y: -a * 0.2 }, t + f * 2);
    tl.set(selector, { x: -a * 0.2, y: a * 0.1 }, t + f * 3);
    tl.set(selector, { x: 0, y: 0 }, t + f * 4);
  }

  window.MotorCollage = {
    stepEase: stepEase,
    datosBeat: datosBeat,
    tiempoPalabra: tiempoPalabra,
    resaltar: resaltar,
    dibujarTrazo: dibujarTrazo,
    entrarElemento: entrarElemento,
    empujeCamara: empujeCamara,
    paralajeCamara: paralajeCamara,
    rackFocus: rackFocus,
    destelloOptico: destelloOptico,
    flotarSuave: flotarSuave,
    animarCinta: animarCinta,
    revelarCirculo: revelarCirculo,
    animarContador: animarContador,
    montarSubtitulos: montarSubtitulos,
    golpeImpacto: golpeImpacto,
  };
})();
