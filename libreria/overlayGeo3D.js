// Capa vectorial 2D proyectada matemáticamente desde la cámara 3D de Three.js
// Replica el estilo híbrido Blender + After Effects / Manim en una sola pasada determinista.
import * as THREE from 'three';

const SVG_NS = 'http://www.w3.org/2000/svg';

function elSvg(tag, attrs = {}) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    n.setAttribute(k, String(v));
  }
  return n;
}

/**
 * Crea un overlay 2D de precisión sobre el contenedor de 720×1280.
 */
export function crearOverlayGeo3D({ contenedor, ancho = 720, alto = 1280 } = {}) {
  // Inyectar estilos limpios una sola vez
  if (!document.getElementById('vc-estilo-geo3d')) {
    const estilo = document.createElement('style');
    estilo.id = 'vc-estilo-geo3d';
    estilo.textContent = `
      .vc-geo-raiz {
        position: absolute;
        inset: 0;
        width: ${ancho}px;
        height: ${alto}px;
        pointer-events: none;
        overflow: hidden;
        z-index: 25;
        font-family: 'Montserrat', 'Inter', 'DejaVu Sans', system-ui, sans-serif;
      }
      .vc-geo-svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
      }
      .vc-geo-html {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
      }
      .vc-geo-marca {
        position: absolute;
        top: 56px;
        left: 34px;
        background: #14312F;
        border: 2px solid rgba(238, 226, 107, 0.55);
        border-radius: 14px;
        padding: 6px 15px;
        font-family: Georgia, 'Times New Roman', serif;
        font-size: 30px;
        font-weight: 700;
        letter-spacing: 0.5px;
        box-shadow: 0 5px 14px rgba(0,0,0,0.35);
      }
      .vc-geo-sub {
        position: absolute;
        top: 136px;
        left: 32px;
        right: 32px;
        text-align: center;
        font-weight: 900;
        font-size: 37px;
        line-height: 1.24;
        text-transform: uppercase;
        letter-spacing: 0.4px;
        color: #FFFFFF;
        text-shadow:
          -2.5px -2.5px 0 #0b1414,
           2.5px -2.5px 0 #0b1414,
          -2.5px  2.5px 0 #0b1414,
           2.5px  2.5px 0 #0b1414,
           0px    4px  10px rgba(0,0,0,0.7);
      }
      .vc-geo-palabra {
        display: inline-block;
        margin: 0 5px;
        position: relative;
      }
      .vc-geo-palabra.activa {
        color: #F3E45E;
      }
      .vc-geo-palabra.activa::after {
        content: '';
        position: absolute;
        left: -2px;
        right: -2px;
        bottom: -5px;
        height: 5px;
        border-radius: 4px;
        background: #F3E45E;
        box-shadow: 0 2px 6px rgba(0,0,0,0.65);
      }
      .vc-geo-badge {
        position: absolute;
        transform: translate(-50%, -50%);
        background: #14312F;
        border: 2.5px solid #EEE26B;
        border-radius: 14px;
        padding: 5px 16px;
        font-family: Georgia, 'Liberation Serif', 'Times New Roman', serif;
        font-size: 38px;
        font-weight: 700;
        white-space: nowrap;
        box-shadow: 0 0 0 2px #0b1918, 0 6px 16px rgba(0,0,0,0.45);
      }
      .vc-geo-badge.cian {
        border-color: #81F9DB;
      }
      .vc-geo-formula {
        position: absolute;
        transform: translate(-50%, -50%);
        background: rgba(20, 49, 47, 0.96);
        border: 2.5px solid rgba(255, 255, 255, 0.85);
        border-radius: 18px;
        padding: 16px 26px;
        color: #FFFFFF;
        font-family: Georgia, 'Liberation Serif', 'Times New Roman', serif;
        font-size: 46px;
        display: flex;
        align-items: center;
        gap: 16px;
        box-shadow: 0 0 0 2.5px #0b1918, 0 10px 26px rgba(0,0,0,0.48);
      }
      .vc-geo-formula .var {
        font-style: italic;
        font-weight: 700;
        color: #81F9DB;
      }
      .vc-geo-formula .frac {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        vertical-align: middle;
        line-height: 1.05;
      }
      .vc-geo-formula .frac .num {
        padding: 0 10px 5px 10px;
        border-bottom: 3px solid #FFFFFF;
      }
      .vc-geo-formula .frac .den {
        padding: 5px 10px 0 10px;
      }
      .vc-geo-pildora {
        position: absolute;
        transform: translate(-50%, -50%);
        background: #F3E45E;
        color: #102422;
        border: 3px solid #102422;
        border-radius: 999px;
        padding: 4px 16px;
        font-size: 20px;
        font-weight: 900;
        letter-spacing: 0.7px;
        text-transform: uppercase;
        white-space: nowrap;
        box-shadow: 0 4px 10px rgba(0,0,0,0.35);
      }
    `;
    document.head.appendChild(estilo);
  }

  const raiz = document.createElement('div');
  raiz.className = 'vc-geo-raiz';

  const svg = elSvg('svg', {
    class: 'vc-geo-svg',
    viewBox: `0 0 ${ancho} ${alto}`,
    width: ancho,
    height: alto,
  });

  const capaHtml = document.createElement('div');
  capaHtml.className = 'vc-geo-html';

  raiz.appendChild(svg);
  raiz.appendChild(capaHtml);
  contenedor.appendChild(raiz);

  const vTmp = new THREE.Vector3();

  /** Proyecta una coordenada 3D del mundo a píxeles (x, y) exactos de pantalla. */
  function proyectar(p3D, camara) {
    vTmp.copy(p3D).project(camara);
    return {
      x: (vTmp.x * 0.5 + 0.5) * ancho,
      y: (-vTmp.y * 0.5 + 0.5) * alto,
      visible: vTmp.z >= -1 && vTmp.z <= 1,
    };
  }

  function limpiar() {
    svg.replaceChildren();
    capaHtml.replaceChildren();
  }

  function triangulo3D(pA, pB, pC, camara, { relleno = '#82D595', opacidad = 0.42 } = {}) {
    if (opacidad <= 0.005) return;
    const a = proyectar(pA, camara);
    const b = proyectar(pB, camara);
    const c = proyectar(pC, camara);
    svg.appendChild(elSvg('polygon', {
      points: `${a.x.toFixed(1)},${a.y.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)} ${c.x.toFixed(1)},${c.y.toFixed(1)}`,
      fill: relleno,
      'fill-opacity': opacidad.toFixed(3),
    }));
  }

  function linea3D(pA, pB, camara, opciones = {}) {
    const {
      color = '#EEE26B',
      grosor = 6.5,
      borde = 2.6,
      punteada = false,
      nodos = true,
      flechas = false,
      opacidad = 1,
    } = opciones;
    if (opacidad <= 0.01) return;
    const a = proyectar(pA, camara);
    const b = proyectar(pB, camara);
    const dash = punteada ? '14 10' : '';

    // Contorno negro exterior constante en píxeles de pantalla
    const attrsBorde = {
      x1: a.x.toFixed(1), y1: a.y.toFixed(1),
      x2: b.x.toFixed(1), y2: b.y.toFixed(1),
      stroke: '#0d1a1a',
      'stroke-width': (grosor + borde * 2).toFixed(1),
      'stroke-linecap': punteada ? 'butt' : 'round',
      opacity: opacidad.toFixed(3),
    };
    if (dash) attrsBorde['stroke-dasharray'] = dash;
    svg.appendChild(elSvg('line', attrsBorde));

    // Trazo de color interior
    const attrsInt = {
      x1: a.x.toFixed(1), y1: a.y.toFixed(1),
      x2: b.x.toFixed(1), y2: b.y.toFixed(1),
      stroke: color,
      'stroke-width': grosor.toFixed(1),
      'stroke-linecap': punteada ? 'butt' : 'round',
      opacity: opacidad.toFixed(3),
    };
    if (dash) attrsInt['stroke-dasharray'] = dash;
    svg.appendChild(elSvg('line', attrsInt));

    // Puntas de flecha amarillas opcionales (como en portada ? y cierre 16 m)
    if (flechas) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const ang = Math.atan2(dy, dx);
      const dibujarPunta = (pt, angulo) => {
        const l = 16;
        const p1x = pt.x + Math.cos(angulo + 2.55) * l;
        const p1y = pt.y + Math.sin(angulo + 2.55) * l;
        const p2x = pt.x + Math.cos(angulo - 2.55) * l;
        const p2y = pt.y + Math.sin(angulo - 2.55) * l;
        const d = `M ${p1x.toFixed(1)} ${p1y.toFixed(1)} L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)} L ${p2x.toFixed(1)} ${p2y.toFixed(1)}`;
        svg.appendChild(elSvg('path', {
          d, fill: 'none', stroke: '#0d1a1a', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        }));
        svg.appendChild(elSvg('path', {
          d, fill: 'none', stroke: '#EEE26B', 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        }));
      };
      dibujarPunta(a, ang + Math.PI);
      dibujarPunta(b, ang);
    }

    if (nodos) {
      for (const pt of [a, b]) {
        svg.appendChild(elSvg('circle', {
          cx: pt.x.toFixed(1), cy: pt.y.toFixed(1), r: (grosor * 1.15).toFixed(1),
          fill: color, stroke: '#0d1a1a', 'stroke-width': 2.6, opacity: opacidad.toFixed(3),
        }));
      }
    }
  }

  function anguloRecto3D(vertice, dirA, dirB, camara, { tam = 1.4, color = '#FFFFFF', grosor = 4.2, opacidad = 1 } = {}) {
    if (opacidad <= 0.01) return;
    const p1 = vertice.clone().addScaledVector(dirA, tam);
    const p2 = p1.clone().addScaledVector(dirB, tam);
    const p3 = vertice.clone().addScaledVector(dirB, tam);
    const s1 = proyectar(p1, camara);
    const s2 = proyectar(p2, camara);
    const s3 = proyectar(p3, camara);
    const pts = `${s1.x.toFixed(1)},${s1.y.toFixed(1)} ${s2.x.toFixed(1)},${s2.y.toFixed(1)} ${s3.x.toFixed(1)},${s3.y.toFixed(1)}`;
    svg.appendChild(elSvg('polyline', {
      points: pts, fill: 'none', stroke: '#0d1a1a', 'stroke-width': (grosor + 4.4).toFixed(1),
      'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: opacidad.toFixed(3),
    }));
    svg.appendChild(elSvg('polyline', {
      points: pts, fill: 'none', stroke: color, 'stroke-width': grosor.toFixed(1),
      'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: opacidad.toFixed(3),
    }));
  }

  function arcoAngulo3D(vertice, dirA, dirB, camara, { radio = 1.8, color = '#EEE26B', pasos = 12, opacidad = 1 } = {}) {
    if (opacidad <= 0.01) return;
    const pts = [];
    for (let i = 0; i <= pasos; i++) {
      const f = i / pasos;
      const d = dirA.clone().lerp(dirB, f).normalize();
      const s = proyectar(vertice.clone().addScaledVector(d, radio), camara);
      pts.push(`${s.x.toFixed(1)},${s.y.toFixed(1)}`);
    }
    const str = pts.join(' ');
    svg.appendChild(elSvg('polyline', {
      points: str, fill: 'none', stroke: '#0d1a1a', 'stroke-width': 8.2, 'stroke-linecap': 'round', opacity: opacidad.toFixed(3),
    }));
    svg.appendChild(elSvg('polyline', {
      points: str, fill: 'none', stroke: color, 'stroke-width': 4.0, 'stroke-linecap': 'round', opacity: opacidad.toFixed(3),
    }));
  }

  function etiqueta3D(p3D, html, camara, { colorTexto = '#EEE26B', bordeCian = false, escala = 1, offsetPx = [0, 0] } = {}) {
    if (escala <= 0.02) return;
    const s = proyectar(p3D, camara);
    etiquetaPantalla(s.x + offsetPx[0], s.y + offsetPx[1], html, { colorTexto, bordeCian, escala });
  }

  function etiquetaPantalla(x, y, html, { colorTexto = '#EEE26B', bordeCian = false, escala = 1 } = {}) {
    if (escala <= 0.02) return;
    const div = document.createElement('div');
    div.className = `vc-geo-badge${bordeCian ? ' cian' : ''}`;
    div.style.left = `${x.toFixed(1)}px`;
    div.style.top = `${y.toFixed(1)}px`;
    div.style.color = colorTexto;
    div.style.transform = `translate(-50%, -50%) scale(${escala.toFixed(3)})`;
    div.innerHTML = html;
    capaHtml.appendChild(div);
  }

  function tarjetaFormula(x, y, html, { escala = 1 } = {}) {
    if (escala <= 0.02) return;
    const div = document.createElement('div');
    div.className = 'vc-geo-formula';
    div.style.left = `${x.toFixed(1)}px`;
    div.style.top = `${y.toFixed(1)}px`;
    div.style.transform = `translate(-50%, -50%) scale(${escala.toFixed(3)})`;
    div.innerHTML = html;
    capaHtml.appendChild(div);
  }

  function pildora(x, y, texto, { fondo = '#F3E45E', colorTexto = '#102422', escala = 1 } = {}) {
    if (escala <= 0.02) return;
    const div = document.createElement('div');
    div.className = 'vc-geo-pildora';
    div.style.left = `${x.toFixed(1)}px`;
    div.style.top = `${y.toFixed(1)}px`;
    div.style.background = fondo;
    div.style.color = colorTexto;
    div.style.transform = `translate(-50%, -50%) scale(${escala.toFixed(3)})`;
    div.textContent = texto;
    capaHtml.appendChild(div);
  }

  function marca(izq = 'Geo', der = '3D') {
    const div = document.createElement('div');
    div.className = 'vc-geo-marca';
    div.innerHTML = `<span style="color:#81F9DB">${izq}</span><span style="color:#EEE26B;font-style:italic">${der}</span>`;
    capaHtml.appendChild(div);
  }

  function subtitulo(palabras, indiceActivo = -1) {
    if (!palabras || !palabras.length) return;
    const div = document.createElement('div');
    div.className = 'vc-geo-sub';
    palabras.forEach((pal, i) => {
      const sp = document.createElement('span');
      sp.className = `vc-geo-palabra${i === indiceActivo ? ' activa' : ''}`;
      sp.textContent = pal;
      div.appendChild(sp);
    });
    capaHtml.appendChild(div);
  }

  function circulo3D(centro, radio, camara, opciones = {}) {
    const {
      relleno = 'none',
      opacidadRelleno = 0.35,
      colorBorde = '#EEE26B',
      grosorBorde = 5,
      bordeNegro = 2.2,
      punteado = false,
      pasos = 48,
      opacidad = 1,
    } = opciones;
    if (opacidad <= 0.01) return;
    const pts = [];
    for (let i = 0; i < pasos; i++) {
      const a = (i / pasos) * Math.PI * 2;
      const s = proyectar(new THREE.Vector3(centro.x + Math.cos(a) * radio, centro.y, centro.z + Math.sin(a) * radio), camara);
      pts.push(`${s.x.toFixed(1)},${s.y.toFixed(1)}`);
    }
    const str = pts.join(' ');
    if (relleno !== 'none' && opacidadRelleno > 0.005) {
      svg.appendChild(elSvg('polygon', {
        points: str, fill: relleno, 'fill-opacity': (opacidadRelleno * opacidad).toFixed(3),
      }));
    }
    if (grosorBorde > 0) {
      const dash = punteado ? '12 8' : '';
      const aB = {
        points: str, fill: 'none', stroke: '#0d1a1a', 'stroke-width': (grosorBorde + bordeNegro * 2).toFixed(1),
        'stroke-linejoin': 'round', opacity: opacidad.toFixed(3),
      };
      const aI = {
        points: str, fill: 'none', stroke: colorBorde, 'stroke-width': grosorBorde.toFixed(1),
        'stroke-linejoin': 'round', opacity: opacidad.toFixed(3),
      };
      if (dash) { aB['stroke-dasharray'] = dash; aI['stroke-dasharray'] = dash; }
      svg.appendChild(elSvg('polygon', aB));
      svg.appendChild(elSvg('polygon', aI));
    }
  }

  function anillo3D(centro, radioInt, radioExt, camara, { relleno = '#82D595', opacidad = 0.55, pasos = 52 } = {}) {
    if (opacidad <= 0.01) return;
    const ruta = (r, inv = false) => {
      let d = '';
      for (let i = 0; i < pasos; i++) {
        const idx = inv ? (pasos - 1 - i) : i;
        const a = (idx / pasos) * Math.PI * 2;
        const s = proyectar(new THREE.Vector3(centro.x + Math.cos(a) * r, centro.y, centro.z + Math.sin(a) * r), camara);
        d += `${i === 0 ? 'M' : 'L'} ${s.x.toFixed(1)} ${s.y.toFixed(1)} `;
      }
      return `${d}Z `;
    };
    const pathD = ruta(radioExt, false) + ruta(radioInt, true);
    svg.appendChild(elSvg('path', {
      d: pathD, fill: relleno, 'fill-opacity': opacidad.toFixed(3), 'fill-rule': 'evenodd',
    }));
  }

  function cuadricula3D(esquinaMin, lado, camara, { divisiones = 6, color = '#EEE26B', relleno = '#EEE26B', opacidad = 0.25 } = {}) {
    if (opacidad <= 0.01) return;
    const x0 = esquinaMin.x;
    const y0 = esquinaMin.y;
    const z0 = esquinaMin.z;
    // Fondo translúcido del cuadrado r×r
    const c1 = proyectar(new THREE.Vector3(x0, y0, z0), camara);
    const c2 = proyectar(new THREE.Vector3(x0 + lado, y0, z0), camara);
    const c3 = proyectar(new THREE.Vector3(x0 + lado, y0, z0 + lado), camara);
    const c4 = proyectar(new THREE.Vector3(x0, y0, z0 + lado), camara);
    svg.appendChild(elSvg('polygon', {
      points: `${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${c3.x.toFixed(1)},${c3.y.toFixed(1)} ${c4.x.toFixed(1)},${c4.y.toFixed(1)}`,
      fill: relleno, 'fill-opacity': (opacidad * 0.45).toFixed(3), stroke: '#0d1a1a', 'stroke-width': 4,
    }));
    // Líneas de cuadrícula internas (1×1 pulgada al cuadrado)
    for (let i = 0; i <= divisiones; i++) {
      const f = (i / divisiones) * lado;
      const aH = proyectar(new THREE.Vector3(x0, y0, z0 + f), camara);
      const bH = proyectar(new THREE.Vector3(x0 + lado, y0, z0 + f), camara);
      const aV = proyectar(new THREE.Vector3(x0 + f, y0, z0), camara);
      const bV = proyectar(new THREE.Vector3(x0 + f, y0, z0 + lado), camara);
      const sw = (i === 0 || i === divisiones) ? 3.2 : 1.3;
      const op = (i === 0 || i === divisiones) ? opacidad * 1.4 : opacidad * 0.9;
      svg.appendChild(elSvg('line', {
        x1: aH.x.toFixed(1), y1: aH.y.toFixed(1), x2: bH.x.toFixed(1), y2: bH.y.toFixed(1),
        stroke: color, 'stroke-width': sw, opacity: Math.min(1, op).toFixed(3),
      }));
      svg.appendChild(elSvg('line', {
        x1: aV.x.toFixed(1), y1: aV.y.toFixed(1), x2: bV.x.toFixed(1), y2: bV.y.toFixed(1),
        stroke: color, 'stroke-width': sw, opacity: Math.min(1, op).toFixed(3),
      }));
    }
  }

  return {
    raiz,
    proyectar,
    limpiar,
    triangulo3D,
    linea3D,
    anguloRecto3D,
    arcoAngulo3D,
    circulo3D,
    anillo3D,
    cuadricula3D,
    etiqueta3D,
    etiquetaPantalla,
    tarjetaFormula,
    pildora,
    marca,
    subtitulo,
  };
}
