/**
 * Componentes del piloto HyperFrames de buffett_rose_blumkin.
 * subtitulos(): bloques de 3 palabras sincronizados por las anclas reales
 * (Whisper), con resaltado karaoke palabra a palabra. Misma forma que el
 * helper probado en culpa_del_presidente_ec/utileria/componentes.js.
 */
(function (global) {
  'use strict';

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

      spans.forEach(({ sp, t0, t1 }) => {
        const durP = Math.max(0.06, t1 - t0);
        tl.fromTo(
          sp,
          { color: '#FFF7E6', scale: 1 },
          { color: '#FFE14D', scale: 1.07, duration: 0.05, ease: 'power2.out' },
          t0
        );
        tl.to(
          sp,
          { color: '#FFF7E6', scale: 1, duration: 0.05, ease: 'power2.in', overwrite: 'auto' },
          t0 + durP
        );
      });
    }
  }

  global.UtilRose = { subtitulos };
})(window);
