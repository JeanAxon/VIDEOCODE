// utileria/subtitulosKaraoke.js
// Subtítulos karaoke de alto contraste sincronizados palabra por palabra con ANCLAS
// dentro de ZONA_SEGURA.subtitulos (x: 48..672, y: 872..960).

import { ZONA_SEGURA } from '@libreria/zonaSegura.js';

function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function crearSubtitulosKaraoke(contenedor = null) {
  const host = contenedor || document.getElementById('app') || document.body;
  let el = host.querySelector('#subtitulos-karaoke-babilonia');
  if (!el) {
    el = document.createElement('div');
    el.id = 'subtitulos-karaoke-babilonia';
    host.appendChild(el);
  }

  Object.assign(el.style, {
    position: 'absolute',
    left: `${ZONA_SEGURA.subtitulos.xMin}px`,
    top: `${ZONA_SEGURA.subtitulos.yMin}px`,
    width: `${ZONA_SEGURA.subtitulos.xMax - ZONA_SEGURA.subtitulos.xMin}px`,
    height: `${ZONA_SEGURA.subtitulos.yMax - ZONA_SEGURA.subtitulos.yMin}px`,
    display: 'none',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    pointerEvents: 'none',
    zIndex: '5400',
    userSelect: 'none',
    padding: '0 4px',
    boxSizing: 'border-box',
    opacity: '0',
  });

  let pildora = el.querySelector('#subtitulos-karaoke-pildora');
  if (!pildora) {
    pildora = document.createElement('div');
    pildora.id = 'subtitulos-karaoke-pildora';
    el.innerHTML = '';
    el.appendChild(pildora);
  }

  Object.assign(pildora.style, {
    display: 'none',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'nowrap',
    gap: '6px',
    maxWidth: '616px',
    background: 'rgba(12, 9, 18, 0.88)',
    border: '2.5px solid rgba(255, 212, 59, 0.72)',
    borderRadius: '18px',
    padding: '10px 22px',
    boxShadow: '0 8px 26px rgba(0, 0, 0, 0.65)',
    boxSizing: 'border-box',
    fontFamily: '"Arial Black", "Impact", "Segoe UI", sans-serif',
    fontSize: '36px',
    fontWeight: '900',
    lineHeight: '1.1',
    letterSpacing: '0.01em',
    color: '#ffffff',
    textShadow:
      '-2px -2px 0 #09060d, 2px -2px 0 #09060d, -2px 2px 0 #09060d, 2px 2px 0 #09060d, 0 3px 10px rgba(0, 0, 0, 0.85)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
  });

  let ultimoHtml = '';
  let ultimoTamFuente = '';

  function ocultar() {
    el.style.opacity = '0';
    el.style.display = 'none';
    pildora.style.display = 'none';
  }

  function actualizar(anclaBeat, tLocal) {
    const palabras = anclaBeat?.palabras || [];
    if (!palabras.length) {
      if (ultimoHtml !== '') {
        pildora.innerHTML = '';
        ultimoHtml = '';
      }
      ocultar();
      return;
    }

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
        pildora.innerHTML = '';
        ultimoHtml = '';
      }
      ocultar();
      return;
    }

    const tamGrupo = 3;
    const inicio = Math.floor(idxActiva / tamGrupo) * tamGrupo;
    const trozo = palabras
      .slice(inicio, Math.min(palabras.length, inicio + tamGrupo))
      .map((p, k) => ({
        texto: String(p.txt ?? p.texto ?? '').trim(),
        esActiva: inicio + k === idxActiva,
      }))
      .filter((item) => item.texto.length > 0);

    if (!trozo.length) {
      if (ultimoHtml !== '') {
        pildora.innerHTML = '';
        ultimoHtml = '';
      }
      ocultar();
      return;
    }

    // Ajuste determinista del tamaño tipográfico para que nunca desborde los 616px de la píldora
    const totalCaracteres = trozo.reduce((acc, it) => acc + it.texto.length, 0) + (trozo.length - 1);
    let tamFuente = '36px';
    if (totalCaracteres > 24) tamFuente = '28px';
    else if (totalCaracteres > 19) tamFuente = '32px';

    if (tamFuente !== ultimoTamFuente) {
      pildora.style.fontSize = tamFuente;
      ultimoTamFuente = tamFuente;
    }

    const html = trozo
      .map(({ texto, esActiva }) => {
        const seguro = escaparHtml(texto);
        if (esActiva) {
          return `<span style="display:inline-block;padding:2px 9px;border-radius:10px;background:rgba(255,212,59,0.18);color:#ffd43b;transform:scale(1.10);text-shadow:-2px -2px 0 #140c02,2px -2px 0 #140c02,-2px 2px 0 #140c02,2px 2px 0 #140c02,0 0 12px rgba(255,212,59,0.45);">${seguro}</span>`;
        }
        return `<span style="display:inline-block;padding:2px 5px;color:#ffffff;transform:scale(1);">${seguro}</span>`;
      })
      .join('');

    if (html !== ultimoHtml) {
      pildora.innerHTML = html;
      ultimoHtml = html;
    }
    el.style.display = 'flex';
    el.style.opacity = '1';
    pildora.style.display = 'inline-flex';
  }

  return { elemento: el, pildora, actualizar, ocultar };
}
