// Kit ampliado de 12 props SVG paramétricos y animables (@libreria/papel2d/propsFabrica.js).
// 100 % deterministas, vectoriales y parametrizables por paleta; devuelven objetos con `.poner()` + handles.
import { C, FUENTE, FUENTE_MONO, objeto } from './papel2d.js';
import { lim, mezcla } from './fx2d.js';
import { svgEl, textoSvg } from './svgPapel.js';

function palSeguro(paleta = null) {
  const esOscuro = Boolean(paleta?.esOscuro);
  return {
    tinta: esOscuro ? '#0F172A' : (paleta?.tinta || C.tinta),
    papel: esOscuro ? '#E2E8F0' : (paleta?.papel || '#FFFFFF'),
    acento: paleta?.acento || C.naranja,
    acentoSecundario: paleta?.acentoSecundario || C.violeta,
    alerta: paleta?.alerta || C.rojo,
    exito: paleta?.exito || C.verde,
    borde: esOscuro ? '#F8FAFC' : (paleta?.borde || C.tinta),
    esOscuro,
  };
}

function crearObjetoSvg(padre, w, h, construirSvg, { sombra = 7, colorSombra = C.tinta } = {}) {
  const obj = objeto(padre, '', w, h, { sombra, colorSombra });
  const svg = svgEl('svg', { width: w, height: h, viewBox: `0 0 ${w} ${h}` });
  svg.style.display = 'block';
  svg.style.overflow = 'visible';
  obj.el.appendChild(svg);
  const apiExtra = construirSvg(svg) || {};
  return Object.assign(obj, apiExtra);
}

/** 1. Smartphone con pantalla modular y área de notificación/contenido opcional. */
export function crearSmartphone(padre, { paleta, color, tituloPantalla = '', subtituloPantalla = '' } = {}) {
  const p = palSeguro(paleta);
  const chasis = color || '#1E293B';
  return crearObjetoSvg(padre, 270, 480, (svg) => {
    svgEl('rect', { x: 10, y: 10, width: 250, height: 460, rx: 36, fill: chasis, stroke: p.borde, 'stroke-width': 8 }, svg);
    svgEl('rect', { x: 24, y: 30, width: 222, height: 420, rx: 22, fill: p.papel, stroke: p.borde, 'stroke-width': 4 }, svg);
    svgEl('rect', { x: 96, y: 18, width: 78, height: 12, rx: 6, fill: p.borde }, svg);
    const capaContenido = svgEl('g', { class: 'vc-pantalla-contenido' }, svg);
    if (tituloPantalla) {
      svgEl('rect', { x: 38, y: 54, width: 194, height: 42, rx: 10, fill: p.acento }, capaContenido);
      textoSvg(capaContenido, tituloPantalla, { x: 135, y: 82, fs: 19, color: '#FFFFFF' });
    }
    if (subtituloPantalla) {
      textoSvg(capaContenido, subtituloPantalla, { x: 135, y: 126, fs: 17, color: p.tinta });
    }
    svgEl('rect', { x: 95, y: 436, width: 80, height: 6, rx: 3, fill: '#94A3B8' }, svg);
    return { svg, capaContenido };
  });
}

/** 2. Edificio bancario clásico con columnas y frontón. */
export function crearBancoEdificio(padre, { paleta, color, etiqueta = 'BANCO' } = {}) {
  const p = palSeguro(paleta);
  const fachada = color || p.papel;
  return crearObjetoSvg(padre, 340, 290, (svg) => {
    svgEl('polygon', { points: '170,14 322,94 18,94', fill: p.acento, stroke: p.borde, 'stroke-width': 7, 'stroke-linejoin': 'round' }, svg);
    svgEl('rect', { x: 24, y: 94, width: 292, height: 22, rx: 4, fill: fachada, stroke: p.borde, 'stroke-width': 6 }, svg);
    svgEl('rect', { x: 34, y: 116, width: 272, height: 130, fill: '#E2E8F0', stroke: p.borde, 'stroke-width': 6 }, svg);
    for (const cx of [62, 134, 206, 278]) {
      svgEl('rect', { x: cx - 16, y: 116, width: 32, height: 130, rx: 4, fill: fachada, stroke: p.borde, 'stroke-width': 5 }, svg);
    }
    svgEl('rect', { x: 16, y: 246, width: 308, height: 28, rx: 6, fill: fachada, stroke: p.borde, 'stroke-width': 7 }, svg);
    textoSvg(svg, etiqueta, { x: 170, y: 78, fs: 24, color: '#FFFFFF', trazo: p.borde, grosorTrazo: 4 });
  });
}

/** 3. Balanza con brazo inclinable deterministamente en [-18°, +18°]. */
export function crearBalanza(padre, { paleta, etiquetaIzq = 'A', etiquetaDer = 'B' } = {}) {
  const p = palSeguro(paleta);
  return crearObjetoSvg(padre, 440, 320, (svg) => {
    // Base y mástil
    svgEl('rect', { x: 140, y: 276, width: 160, height: 28, rx: 12, fill: p.borde }, svg);
    svgEl('rect', { x: 208, y: 66, width: 24, height: 214, rx: 8, fill: p.acento, stroke: p.borde, 'stroke-width': 6 }, svg);
    const brazo = svgEl('g', { transform: 'translate(220 82) rotate(0)' }, svg);
    svgEl('rect', { x: -168, y: -10, width: 336, height: 20, rx: 10, fill: p.papel, stroke: p.borde, 'stroke-width': 6 }, brazo);
    svgEl('circle', { cx: 0, cy: 0, r: 18, fill: p.acento, stroke: p.borde, 'stroke-width': 6 }, brazo);

    const armarPlatillo = (xOff, texto, col) => {
      const g = svgEl('g', { transform: `translate(${xOff} 10)` }, brazo);
      svgEl('line', { x1: 0, y1: 0, x2: -34, y2: 88, stroke: p.borde, 'stroke-width': 4 }, g);
      svgEl('line', { x1: 0, y1: 0, x2: 34, y2: 88, stroke: p.borde, 'stroke-width': 4 }, g);
      svgEl('path', { d: 'M-52 88 H52 Q42 118 0 118 Q-42 118 -52 88 Z', fill: col, stroke: p.borde, 'stroke-width': 6 }, g);
      textoSvg(g, texto, { x: 0, y: 76, fs: 22, color: p.tinta });
      return g;
    };
    const platIzq = armarPlatillo(-148, etiquetaIzq, p.exito);
    const platDer = armarPlatillo(148, etiquetaDer, p.alerta);

    return {
      inclinar(grados = 0) {
        const g = lim(grados, -18, 18);
        brazo.setAttribute('transform', `translate(220 82) rotate(${g.toFixed(2)})`);
        platIzq.setAttribute('transform', `translate(-148 10) rotate(${(-g).toFixed(2)})`);
        platDer.setAttribute('transform', `translate(148 10) rotate(${(-g).toFixed(2)})`);
      },
    };
  });
}

/** 4. Mapa estilizado de América (Norte, Centro y Sudamérica) con coordenadas de regiones. */
export const COORDS_REGIONES_MAPA = Object.freeze({
  eeuu: Object.freeze({ x: 155, y: 112 }),
  mexico: Object.freeze({ x: 140, y: 182 }),
  centroamerica: Object.freeze({ x: 185, y: 232 }),
  colombia: Object.freeze({ x: 235, y: 274 }),
  ecuador: Object.freeze({ x: 214, y: 302 }),
  latam: Object.freeze({ x: 266, y: 340 }),
  argentina: Object.freeze({ x: 262, y: 422 }),
});

export function crearMapaAmerica(padre, { paleta, color } = {}) {
  const p = palSeguro(paleta);
  const relleno = color || p.papel;
  return crearObjetoSvg(padre, 420, 480, (svg) => {
    svgEl('rect', { x: 10, y: 10, width: 400, height: 460, rx: 28, fill: 'rgba(148,163,184,0.16)', stroke: p.borde, 'stroke-width': 5, 'stroke-dasharray': '10 8' }, svg);
    // Norteamérica estilizada
    svgEl(
      'path',
      {
        d: 'M74 58 L244 46 L274 98 L236 146 L180 156 L174 202 L144 214 L106 176 L88 128 Z',
        fill: relleno,
        stroke: p.borde,
        'stroke-width': 6,
        'stroke-linejoin': 'round',
      },
      svg
    );
    // Centroamérica
    svgEl(
      'path',
      {
        d: 'M158 210 L196 226 L216 254 L196 260 L166 238 Z',
        fill: relleno,
        stroke: p.borde,
        'stroke-width': 5,
        'stroke-linejoin': 'round',
      },
      svg
    );
    // Sudamérica estilizada
    svgEl(
      'path',
      {
        d: 'M216 256 L278 264 L334 316 L316 378 L272 448 L246 444 L232 372 L202 316 Z',
        fill: relleno,
        stroke: p.borde,
        'stroke-width': 6,
        'stroke-linejoin': 'round',
      },
      svg
    );
    return { coordsRegiones: COORDS_REGIONES_MAPA };
  });
}

/** 5. Cronómetro con manecilla animable y lectura digital. */
export function crearCronometro(padre, { paleta, color, textoInicial = '00:00' } = {}) {
  const p = palSeguro(paleta);
  const col = color || p.acento;
  return crearObjetoSvg(padre, 260, 300, (svg) => {
    svgEl('rect', { x: 108, y: 10, width: 44, height: 26, rx: 8, fill: p.borde }, svg);
    svgEl('rect', { x: 194, y: 38, width: 28, height: 20, rx: 6, fill: p.borde, transform: 'rotate(38 208 48)' }, svg);
    const aro = svgEl('circle', { cx: 130, cy: 160, r: 112, fill: col, stroke: p.borde, 'stroke-width': 8 }, svg);
    svgEl('circle', { cx: 130, cy: 160, r: 90, fill: '#FFFFFF', stroke: '#0F172A', 'stroke-width': 5 }, svg);
    for (let i = 0; i < 12; i += 1) {
      const a = (i * Math.PI) / 6;
      svgEl('line', {
        x1: (130 + Math.cos(a) * 74).toFixed(1),
        y1: (160 + Math.sin(a) * 74).toFixed(1),
        x2: (130 + Math.cos(a) * 84).toFixed(1),
        y2: (160 + Math.sin(a) * 84).toFixed(1),
        stroke: '#0F172A',
        'stroke-width': i % 3 === 0 ? 5 : 3,
      }, svg);
    }
    const manecilla = svgEl('line', { x1: 130, y1: 160, x2: 130, y2: 96, stroke: p.alerta, 'stroke-width': 8, 'stroke-linecap': 'round' }, svg);
    svgEl('circle', { cx: 130, cy: 160, r: 10, fill: '#0F172A' }, svg);
    svgEl('rect', { x: 64, y: 192, width: 132, height: 36, rx: 10, fill: '#0F172A' }, svg);
    const lectura = textoSvg(svg, textoInicial, { x: 130, y: 218, fs: 24, color: '#FFFFFF', fuente: FUENTE_MONO });

    return {
      actualizarEstado(fraccion = 0, texto = null, colorAro = null) {
        const ang = (fraccion * 360) % 360;
        manecilla.setAttribute('transform', `rotate(${ang.toFixed(1)} 130 160)`);
        if (texto !== null) lectura.textContent = String(texto);
        if (colorAro) aro.setAttribute('fill', colorAro);
      },
    };
  });
}

/** 6. Velocímetro con arco verde/ámbar/rojo y aguja animable [0..1]. */
export function crearVelocimetro(padre, { paleta } = {}) {
  const p = palSeguro(paleta);
  return crearObjetoSvg(padre, 380, 250, (svg) => {
    svgEl('path', { d: 'M30 205 A160 160 0 0 1 350 205', fill: 'none', stroke: p.borde, 'stroke-width': 38, 'stroke-linecap': 'round' }, svg);
    svgEl('path', { d: 'M30 205 A160 160 0 0 1 138 54', fill: 'none', stroke: p.exito, 'stroke-width': 24, 'stroke-linecap': 'round' }, svg);
    svgEl('path', { d: 'M146 51 A160 160 0 0 1 242 54', fill: 'none', stroke: '#FF9F1C', 'stroke-width': 24 }, svg);
    svgEl('path', { d: 'M250 58 A160 160 0 0 1 350 205', fill: 'none', stroke: p.alerta, 'stroke-width': 24, 'stroke-linecap': 'round' }, svg);
    const aguja = svgEl('g', { transform: 'translate(190 205) rotate(-90)' }, svg);
    svgEl('polygon', { points: '-8,10 0,-138 8,10', fill: p.borde }, aguja);
    svgEl('circle', { cx: 190, cy: 205, r: 22, fill: p.papel, stroke: p.borde, 'stroke-width': 7 }, svg);
    return {
      ponerValor(q = 0) {
        const ang = mezcla(-90, 90, lim(q));
        aguja.setAttribute('transform', `translate(190 205) rotate(${ang.toFixed(2)})`);
      },
    };
  });
}

/** 7. Interruptor toggle animable entre 0 (apagado) y 1 (encendido). */
export function crearInterruptor(padre, { paleta, etiqueta = '' } = {}) {
  const p = palSeguro(paleta);
  return crearObjetoSvg(padre, 220, 96, (svg) => {
    const pista = svgEl('rect', { x: 10, y: 12, width: 200, height: 72, rx: 36, fill: '#94A3B8', stroke: p.borde, 'stroke-width': 7 }, svg);
    const perilla = svgEl('circle', { cx: 48, cy: 48, r: 26, fill: '#FFFFFF', stroke: p.borde, 'stroke-width': 6 }, svg);
    const txt = etiqueta ? textoSvg(svg, etiqueta, { x: 132, y: 56, fs: 18, color: '#FFFFFF' }) : null;
    return {
      ponerEstado(q = 0) {
        const v = lim(q);
        perilla.setAttribute('cx', mezcla(48, 172, v).toFixed(1));
        pista.setAttribute('fill', v >= 0.5 ? p.exito : '#94A3B8');
        if (txt) txt.setAttribute('x', v >= 0.5 ? '86' : '134');
      },
    };
  });
}

/** 8. Tarjeta bancaria con chip y banda. */
export function crearTarjetaBanco(padre, { paleta, color, etiqueta = 'DÉBITO' } = {}) {
  const p = palSeguro(paleta);
  const fondo = color || '#0F265C';
  return crearObjetoSvg(padre, 340, 215, (svg) => {
    svgEl('rect', { x: 8, y: 8, width: 324, height: 199, rx: 24, fill: fondo, stroke: p.borde, 'stroke-width': 7 }, svg);
    svgEl('rect', { x: 36, y: 66, width: 58, height: 44, rx: 8, fill: '#FACC15', stroke: p.borde, 'stroke-width': 4 }, svg);
    svgEl('rect', { x: 36, y: 132, width: 170, height: 14, rx: 7, fill: 'rgba(255,255,255,0.45)' }, svg);
    svgEl('rect', { x: 36, y: 158, width: 112, height: 12, rx: 6, fill: 'rgba(255,255,255,0.3)' }, svg);
    textoSvg(svg, etiqueta, { x: 248, y: 52, fs: 20, color: '#FFFFFF' });
  });
}

/** 9. Nevera / refrigerador de 2 puertas con empaque resaltable y fuga de frío opcional. */
export function crearNevera(padre, { paleta, color, fugaFrio = false } = {}) {
  const p = palSeguro(paleta);
  const cuerpo = color || p.papel;
  return crearObjetoSvg(padre, 230, 380, (svg) => {
    svgEl('rect', { x: 24, y: 12, width: 182, height: 348, rx: 24, fill: cuerpo, stroke: p.borde, 'stroke-width': 8 }, svg);
    svgEl('line', { x1: 24, y1: 136, x2: 206, y2: 136, stroke: p.borde, 'stroke-width': 7 }, svg);
    const empaque = svgEl('rect', { x: 28, y: 130, width: 174, height: 12, rx: 4, fill: '#94A3B8' }, svg);
    svgEl('rect', { x: 170, y: 56, width: 14, height: 52, rx: 6, fill: p.borde }, svg);
    svgEl('rect', { x: 170, y: 164, width: 14, height: 82, rx: 6, fill: p.borde }, svg);
    const fuga = svgEl('g', { opacity: fugaFrio ? '0.85' : '0' }, svg);
    svgEl('path', { d: 'M208 136 Q226 122 222 104', fill: 'none', stroke: '#38BDF8', 'stroke-width': 6, 'stroke-linecap': 'round' }, fuga);
    svgEl('path', { d: 'M208 142 Q228 156 220 176', fill: 'none', stroke: '#38BDF8', 'stroke-width': 6, 'stroke-linecap': 'round' }, fuga);
    return {
      resaltarEmpaque(activo = false) {
        empaque.setAttribute('fill', activo ? p.alerta : '#94A3B8');
        fuga.setAttribute('opacity', activo ? '0.9' : '0');
      },
    };
  });
}

/** 10. Regleta multicontacto con botón luminoso animable [0..1]. */
export function crearRegleta(padre, { paleta, color } = {}) {
  const p = palSeguro(paleta);
  const cuerpo = color || p.papel;
  return crearObjetoSvg(padre, 360, 120, (svg) => {
    svgEl('rect', { x: 14, y: 20, width: 332, height: 80, rx: 22, fill: cuerpo, stroke: p.borde, 'stroke-width': 7 }, svg);
    const boton = svgEl('rect', { x: 34, y: 38, width: 44, height: 44, rx: 10, fill: p.alerta, stroke: p.borde, 'stroke-width': 5 }, svg);
    for (const x of [112, 174, 236, 298]) {
      svgEl('rect', { x: x - 20, y: 38, width: 40, height: 44, rx: 10, fill: '#E2E8F0', stroke: p.borde, 'stroke-width': 4 }, svg);
      svgEl('rect', { x: x - 10, y: 50, width: 6, height: 18, rx: 2, fill: p.borde }, svg);
      svgEl('rect', { x: x + 4, y: 50, width: 6, height: 18, rx: 2, fill: p.borde }, svg);
    }
    return {
      ponerEncendido(encendido = true) {
        boton.setAttribute('fill', encendido ? p.alerta : '#94A3B8');
      },
    };
  });
}

/** 11. Rayo de energía eléctrica / consumo en vatios. */
export function crearRayoEnergia(padre, { paleta, color } = {}) {
  const p = palSeguro(paleta);
  const relleno = color || '#FFDD00';
  return crearObjetoSvg(padre, 180, 240, (svg) => {
    svgEl(
      'polygon',
      {
        points: '108,10 24,132 88,132 66,230 158,104 96,104',
        fill: relleno,
        stroke: p.borde,
        'stroke-width': 8,
        'stroke-linejoin': 'round',
      },
      svg
    );
  });
}

/** 12. Candado articulado cuyo arco sube/baja suavemente entre 0 (abierto) y 1 (cerrado). */
export function crearCandadoArticulado(padre, { paleta, color } = {}) {
  const p = palSeguro(paleta);
  const colInicial = color || p.alerta;
  return crearObjetoSvg(padre, 220, 270, (svg) => {
    const arco = svgEl('g', { transform: 'translate(0 0)' }, svg);
    svgEl('path', { d: 'M60 128 V78 A50 50 0 0 1 160 78 V128', fill: 'none', stroke: p.borde, 'stroke-width': 24, 'stroke-linecap': 'round' }, arco);
    svgEl('path', { d: 'M60 128 V78 A50 50 0 0 1 160 78 V128', fill: 'none', stroke: '#E2E8F0', 'stroke-width': 10, 'stroke-linecap': 'round' }, arco);
    const cuerpo = svgEl('rect', { x: 24, y: 120, width: 172, height: 136, rx: 28, fill: colInicial, stroke: p.borde, 'stroke-width': 8 }, svg);
    svgEl('circle', { cx: 110, cy: 178, r: 18, fill: p.borde }, svg);
    svgEl('rect', { x: 103, y: 182, width: 14, height: 42, rx: 7, fill: p.borde }, svg);

    return {
      ponerCierre(qCerrado = 1, nuevoColor = null) {
        const q = lim(qCerrado);
        const dy = mezcla(-34, 0, q);
        const rot = mezcla(-16, 0, q);
        arco.setAttribute('transform', `translate(0 ${dy.toFixed(1)}) rotate(${rot.toFixed(1)} 60 120)`);
        if (nuevoColor) cuerpo.setAttribute('fill', nuevoColor);
      },
    };
  });
}
