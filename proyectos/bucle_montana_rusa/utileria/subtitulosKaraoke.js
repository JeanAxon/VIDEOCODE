// utileria/subtitulosKaraoke.js
// Subtítulos karaoke sincronizados palabra por palabra con ANCLAS,
// ubicados estrictamente dentro de ZONA_SEGURA.subtitulos (y: 872..960).

import { ZONA_SEGURA } from '@libreria/zonaSegura.js';

export function crearSubtitulosKaraoke(contenedor = null) {
  const host = contenedor || document.getElementById('app') || document.body;
  let el = host.querySelector('#subtitulos-karaoke-bucle');
  if (!el) {
    el = document.createElement('div');
    el.id = 'subtitulos-karaoke-bucle';
    Object.assign(el.style, {
      position: 'absolute',
      left: `${ZONA_SEGURA.subtitulos.xMin}px`,
      top: `${ZONA_SEGURA.subtitulos.yMin}px`,
      width: `${ZONA_SEGURA.subtitulos.xMax - ZONA_SEGURA.subtitulos.xMin}px`,
      height: `${ZONA_SEGURA.subtitulos.yMax - ZONA_SEGURA.subtitulos.yMin}px`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      pointerEvents: 'none',
      zIndex: '5400',
      fontFamily: '"Arial Black", "Impact", "Segoe UI", sans-serif',
      fontSize: '42px',
      fontWeight: '900',
      lineHeight: '1.1',
      letterSpacing: '0.4px',
      color: '#ffffff',
      textShadow:
        '-3px -3px 0 #141218, 3px -3px 0 #141218, -3px 3px 0 #141218, 3px 3px 0 #141218, 0 5px 12px rgba(0,0,0,0.65)',
      userSelect: 'none',
      padding: '0 8px',
      boxSizing: 'border-box',
    });
    host.appendChild(el);
  }

  let ultimoHtml = '';

  function actualizar(anclaBeat, tLocal) {
    const palabras = anclaBeat?.palabras || [];
    if (!palabras.length) {
      if (ultimoHtml !== '') {
        el.innerHTML = '';
        ultimoHtml = '';
      }
      return;
    }

    // Encontrar la palabra activa en tLocal
    let idxActiva = -1;
    for (let i = 0; i < palabras.length; i++) {
      const p = palabras[i];
      const ini = p.t0 ?? p.inicio ?? 0;
      const fin = p.t1 ?? p.fin ?? ini + 0.25;
      if (tLocal >= ini - 0.03 && tLocal <= fin + 0.08) {
        idxActiva = i;
        break;
      }
      if (tLocal > fin) idxActiva = i;
    }

    if (idxActiva < 0) {
      if (ultimoHtml !== '') {
        el.innerHTML = '';
        ultimoHtml = '';
      }
      return;
    }

    // Mostrar ventana compacta de 3 palabras alrededor de la activa (estilo viral 14M)
    const tamGrupo = 3;
    const grupoIdx = Math.floor(idxActiva / tamGrupo);
    const inicio = grupoIdx * tamGrupo;
    const fin = Math.min(palabras.length, inicio + tamGrupo);
    const trozo = palabras.slice(inicio, fin);

    const html = trozo
      .map((p, k) => {
        const realIdx = inicio + k;
        const esActiva = realIdx === idxActiva;
        const color = esActiva ? '#ffe047' : '#ffffff';
        const escala = esActiva ? 'scale(1.12)' : 'scale(1)';
        const texto = p.txt ?? p.texto ?? '';
        return `<span style="display:inline-block;margin:0 10px;color:${color};transform:${escala};">${texto}</span>`;
      })
      .join('');

    if (html !== ultimoHtml) {
      el.innerHTML = html;
      ultimoHtml = html;
    }
    el.style.opacity = '1';
  }

  function ocultar() {
    el.style.opacity = '0';
  }

  return { elemento: el, actualizar, ocultar };
}
