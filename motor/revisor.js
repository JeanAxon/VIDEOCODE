import * as THREE from 'three';

/**
 * motor/revisor.js — T5 del PLAN_TRASLADO_STICKMAN.md
 *
 * Revisor espacial automático (0 tokens, sin IA) que inspecciona cada fotograma
 * renderizado y emite avisos de colisión, encuadre e iluminación.
 *
 * Contratos respetados: se llama justo después de window.irAFrame(frame, fps),
 * sin alterar el render determinista. Todo en español. Determinista.
 *
 * Uso:
 *   const revisor = crearRevisor(escena, camara, renderizador, { umbralLuzQuemada: 0.10 });
 *   // En el bucle de render, tras irAFrame(frame, fps):
 *   const informe = revisor.revisarFotograma(t, { escena, camara, renderizador, ctx });
 */

const RAYO_MAX_DIST = 100;

/**
 * Marca un objeto con metadatos de colisión para el revisor.
 * @param {THREE.Object3D} objeto
 * @param {{ solido?: string|boolean, pared?: boolean, objeto?: string|boolean }} opts
 */
export function etiquetar(objeto, opts = {}) {
  if (!objeto || !objeto.userData) return;
  if (opts.solido !== undefined) {
    objeto.userData.solido = typeof opts.solido === 'string' ? opts.solido : true;
  }
  if (opts.pared !== undefined) objeto.userData.pared = Boolean(opts.pared);
  if (opts.objeto !== undefined) {
    objeto.userData.objeto = typeof opts.objeto === 'string' ? opts.objeto : true;
  }
  if (opts.nombre !== undefined) {
    const nombre = String(opts.nombre);
    objeto.userData.nombre = nombre;
    if (objeto.userData.objeto === undefined) objeto.userData.objeto = nombre;
  }
  if (opts.prioridad !== undefined) {
    objeto.userData.prioridad = String(opts.prioridad);
  }
}

/**
 * Crea un revisor espacial para una escena 3D.
 * @param {THREE.Scene} escena
 * @param {THREE.Camera} camara
 * @param {THREE.WebGLRenderer} renderizador
 * @param {{ umbralLuzQuemada?: number, umbralLuzNegra?: number, areaHeroe?: {xMin,xMax,yMin,yMax} }} opciones
 */
export function crearRevisor(escena, camara, renderizador, opciones = {}) {
  const {
    umbralLuzQuemada = 0.10,   // % de píxeles con luminancia >= 248
    umbralLuzNegra = 18,       // luminancia media mínima para no considerar "casi negra"
    areaHeroe = { xMin: 36, xMax: 674, yMin: 340, yMax: 850 },
  } = opciones;

  const raycaster = new THREE.Raycaster();
  const vector = new THREE.Vector3();
  const ancho = renderizador.domElement?.width || 720;
  const alto = renderizador.domElement?.height || 1280;

  /**
   * Ejecuta la revisión de un fotograma ya renderizado.
   * Debe llamarse justo después de window.irAFrame(frame, fps).
   * @param {number} t Tiempo en segundos.
   * @param {object} contexto Contexto opcional con datos del beat (sujeto, etiquetas, etc.).
   * @returns {{ t, avisos: Array<{tipo, severidad, mensaje, consejo, contexto?}>, luz: {integrada, pico, quemada, negra} }}
   */
  function revisarFotograma(t, contexto = {}) {
    const avisos = [];

    // --- 1. Cámara dentro de sólido o detrás de pared ---
    const avisosCamara = revisarCamara(escena, camara);
    avisos.push(...avisosCamara);

    // --- 2. Luz quemada o casi negra (solo si no hay viaje de cámara entre planos) ---
    const luz = medirLuz(renderizador, ancho, alto, { umbralLuzQuemada, umbralLuzNegra });
    if (luz.quemada) {
      avisos.push({
        tipo: 'luz_quemada',
        severidad: 'alta',
        mensaje: `Luz quemada: ≥${Math.round(umbralLuzQuemada * 100)}% de píxeles con luminancia ≥248.`,
        consejo: 'Reducir intensidad de luzSol o luzHemisferica, o añadir niebla atmosférica.',
        contexto: { t },
      });
    }
    if (luz.negra) {
      avisos.push({
        tipo: 'luz_negra',
        severidad: 'alta',
        mensaje: `Escena casi negra: luminancia media ${luz.integrada.toFixed(0)} < ${umbralLuzNegra}.`,
        consejo: 'Aumentar intensidad de luces o revisar que objetos no bloqueen toda la luz.',
        contexto: { t },
      });
    }

    // --- 3. Sujeto fuera de cuadro o tapado (si se declara en contexto) ---
    if (contexto.sujeto) {
      const avisosSujeto = revisarSujeto(escena, camara, contexto.sujeto, areaHeroe);
      avisos.push(...avisosSujeto);
    }

    // --- 4. Encuadre de objetos etiquetados con etiquetar() ---
    const resEtiquetados = revisarEtiquetados(escena, camara);
    avisos.push(...resEtiquetados.avisos);

    // --- 5. Objetos que se atraviesan (solido dentro de otro solido) ---
    const avisosAtravesamiento = revisarAtravesamientos(escena);
    avisos.push(...avisosAtravesamiento);

    return {
      t,
      avisos,
      etiquetadosDetectados: resEtiquetados.etiquetadosDetectados,
      luz: { integrada: luz.integrada, pico: luz.pico, quemada: luz.quemada, negra: luz.negra },
    };
  }

  /**
   * Detecta si la cámara está dentro de un sólido o detrás de una pared.
   */
  function revisarCamara(escena, camara) {
    const avisos = [];
    const posCam = new THREE.Vector3();
    camara.getWorldPosition(posCam);

    raycaster.set(posCam, new THREE.Vector3(0, -1, 0)); // hacia abajo para detectar suelo bajo cámara
    raycaster.far = RAYO_MAX_DIST;
    const intersects = raycaster.intersectObjects(escena.children, true);

    for (const hit of intersects) {
      const obj = hit.object;
      if (obj.userData && obj.userData.pared) {
        avisos.push({
          tipo: 'camara_detras_pared',
          severidad: 'alta',
          mensaje: `Cámara detrás de pared "${obj.name || obj.userData.solido || 'sin_nombre'}" a ${hit.distance.toFixed(2)} m.`,
          consejo: 'Mover la cámara al lado abierto del escenario (nunca detrás del muro trasero).',
          contexto: { t: 0, objeto: obj.name || obj.userData.solido },
        });
        break; // un aviso por pared
      }
    }

    // Detectar cámara dentro de sólido (rayo en 4 direcciones desde la cámara)
    const direcciones = [
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(-1, 0, 0),
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, -1, 0),
    ];
    for (const dir of direcciones) {
      raycaster.set(posCam, dir);
      raycaster.far = 2.0; // muy cerca para detectar si estamos dentro de algo
      const hits = raycaster.intersectObjects(escena.children, true);
      for (const hit of hits) {
        const obj = hit.object;
        if (obj.userData && obj.userData.solido && hit.distance < 0.5) {
          avisos.push({
            tipo: 'camara_dentro_solido',
            severidad: 'critica',
            mensaje: `Cámara dentro de sólido "${obj.name || obj.userData.solido || 'sin_nombre'}" a ${hit.distance.toFixed(2)} m.`,
            consejo: 'Retroceder la cámara fuera del volumen del sólido.',
            contexto: { t: 0, objeto: obj.name || obj.userData.solido },
          });
          break;
        }
      }
    }

    // Detección alternativa: cámara dentro de la caja delimitadora de un sólido
    escena.traverse((obj) => {
      if (!(obj.userData && obj.userData.solido)) return;
      const caja = new THREE.Box3().setFromObject(obj);
      // Añadir un pequeño margen para detectar cuando la cámara está "dentro" o muy cerca
      const margen = 0.05;
      caja.expandByScalar(margen);
      if (caja.containsPoint(posCam)) {
        const yaReportado = avisos.some((a) => a.tipo === 'camara_dentro_solido' && a.contexto?.objeto === (obj.name || obj.userData.solido));
        if (!yaReportado) {
          avisos.push({
            tipo: 'camara_dentro_solido',
            severidad: 'critica',
            mensaje: `Cámara dentro de sólido "${obj.name || obj.userData.solido || 'sin_nombre'}" (detección por caja delimitadora).`,
            consejo: 'Retroceder la cámara fuera del volumen del sólido.',
            contexto: { t: 0, objeto: obj.name || obj.userData.solido },
          });
        }
      }
    });

    return avisos;
  }

  /**
   * Mide la luminancia del frame renderizado usando readPixels (compatible con renderTarget nulo).
   */
  function medirLuz(renderizador, ancho, alto, opts) {
    const { umbralLuzQuemada, umbralLuzNegra } = opts;
    const pixelCount = ancho * alto;
    const rgba = new Uint8Array(pixelCount * 4);

    try {
      const rt = typeof renderizador.getRenderTarget === 'function' ? renderizador.getRenderTarget() : null;
      if (rt && typeof renderizador.readRenderTargetPixels === 'function') {
        renderizador.readRenderTargetPixels(rt, 0, 0, ancho, alto, rgba);
      } else if (typeof renderizador.getContext === 'function') {
        const gl = renderizador.getContext();
        if (gl && typeof gl.readPixels === 'function') {
          gl.readPixels(0, 0, ancho, alto, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
        }
      } else if (typeof renderizador.readPixels === 'function') {
        renderizador.readPixels(0, 0, ancho, alto, rgba);
      }
    } catch {
      return { integrada: 128, pico: 0.5, quemada: false, negra: false, pctQuemados: 0, noDisponible: true };
    }

    let sumaLuminancia = 0;
    let pixelesQuemados = 0;

    for (let i = 0; i < rgba.length; i += 4) {
      const r = rgba[i];
      const g = rgba[i + 1];
      const b = rgba[i + 2];
      // Luminancia relativa (Rec. 601)
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      sumaLuminancia += lum;
      if (lum >= 248) pixelesQuemados += 1;
    }

    const integrada = sumaLuminancia / pixelCount;
    const pctQuemados = pixelesQuemados / pixelCount;
    const quemada = pctQuemados >= umbralLuzQuemada;
    const negra = integrada < umbralLuzNegra;

    // Pico aproximado (máximo de canal)
    let pico = 0;
    for (let i = 0; i < rgba.length; i += 4) {
      const c = Math.max(rgba[i], rgba[i + 1], rgba[i + 2]);
      if (c > pico) pico = c;
    }

    return { integrada, pico: pico / 255, quemada, negra, pctQuemados };
  }

  /**
   * Detecta si un sujeto declarado está fuera del cuadro o tapado.
   */
  function revisarSujeto(escena, camara, sujeto, areaHeroe) {
    const avisos = [];
    const { nombre = 'sujeto', posicion, radio = 0.5 } = sujeto;

    if (!posicion) return avisos;

    // Proyectar posición 3D a coordenadas de pantalla NDC
    vector.copy(posicion);
    vector.project(camara);

    const x = (vector.x * 0.5 + 0.5) * ancho;
    const y = (0.5 - vector.y * 0.5) * alto;

    // Fuera del cuadro
    if (x < 0 || x > ancho || y < 0 || y > alto) {
      avisos.push({
        tipo: 'sujeto_fuera_cuadro',
        severidad: 'alta',
        mensaje: `Sujeto "${nombre}" fuera del cuadro en pantalla (x=${x.toFixed(0)}, y=${y.toFixed(0)}).`,
        consejo: 'Ajustar la cámara o mover el sujeto al centro del encuadre.',
        contexto: { t: 0, nombre, x, y },
      });
      return avisos;
    }

    // Fuera del área héroe (zona segura principal)
    if (x < areaHeroe.xMin || x > areaHeroe.xMax || y < areaHeroe.yMin || y > areaHeroe.yMax) {
      avisos.push({
        tipo: 'sujeto_fuera_heroe',
        severidad: 'media',
        mensaje: `Sujeto "${nombre}" fuera del área héroe (x=${x.toFixed(0)}, y=${y.toFixed(0)}).`,
        consejo: 'Mantener el sujeto en el centro-bajo (40%–72% de altura) para dejar la zona segura del titular.',
        contexto: { t: 0, nombre, x, y },
      });
    }

    // Detectar si el sujeto está tapado (raycast desde cámara hacia el sujeto)
    const dir = new THREE.Vector3().subVectors(posicion, camara.position).normalize();
    raycaster.set(camara.position, dir);
    raycaster.far = camara.position.distanceTo(posicion) + 0.1;
    const hits = raycaster.intersectObjects(escena.children, true);

    for (const hit of hits) {
      const obj = hit.object;
      // Ignorar el propio sujeto y objetos transparentes/sin solido
      if (obj === (sujeto.objeto3D || null)) continue;
      if (obj.userData && obj.userData.sinContorno) continue;
      // Si hay un objeto sólido entre la cámara y el sujeto, está tapado
      if (hit.distance < camara.position.distanceTo(posicion) - 0.05) {
        if (obj.userData && obj.userData.solido) {
          avisos.push({
            tipo: 'sujeto_tapado',
            severidad: 'alta',
            mensaje: `Sujeto "${nombre}" tapado por sólido "${obj.name || obj.userData.solido || 'sin_nombre'}".`,
            consejo: 'Reposicionar la cámara o mover el sólido que obstruye la vista.',
            contexto: { t: 0, nombre, obstaculo: obj.name || obj.userData.solido },
          });
        }
        break;
      }
    }

    return avisos;
  }

  /**
   * Detecta sólidos que se atraviesan entre sí (colisión sólido-sólido).
   */
  function revisarAtravesamientos(escena) {
    const avisos = [];
    const solidos = [];
    escena.traverse((obj) => {
      if (obj.userData && obj.userData.solido) {
        solidos.push(obj);
      }
    });

    // Comprobar pares de sólidos con cajas delimitadoras (aproximación rápida)
    for (let i = 0; i < solidos.length; i++) {
      const a = solidos[i];
      const cajaA = new THREE.Box3().setFromObject(a);
      for (let j = i + 1; j < solidos.length; j++) {
        const b = solidos[j];
        const cajaB = new THREE.Box3().setFromObject(b);
        if (cajaA.intersectsBox(cajaB)) {
          // Solo reportar si no son el mismo objeto padre o si están claramente separados
          const centroA = new THREE.Vector3();
          cajaA.getCenter(centroA);
          const centroB = new THREE.Vector3();
          cajaB.getCenter(centroB);
          const dist = centroA.distanceTo(centroB);
          if (dist > 0.05) {
            avisos.push({
              tipo: 'atraviesa',
              severidad: 'media',
              mensaje: `Sólido "${a.name || a.userData.solido}" se atraviesa con "${b.name || b.userData.solido}".`,
              consejo: 'Separar los objetos o ajustar su animación para evitar colisión.',
              contexto: { t: 0, objetoA: a.name || a.userData.solido, objetoB: b.name || b.userData.solido },
            });
          }
        }
      }
    }

    return avisos;
  }

  /**
   * Proyecta las cajas delimitadoras de todos los objetos etiquetados con `etiquetar()`
   * para detectar sujetos recortados o fuera de cuadro sin exigir contexto manual.
   */
  function revisarEtiquetados(escena, camara) {
    const avisos = [];
    const etiquetados = [];
    escena.traverse((obj) => {
      if (!obj.visible) return;
      if (obj.userData && (obj.userData.objeto || obj.userData.solido)) {
        etiquetados.push(obj);
      }
    });
    if (etiquetados.length === 0) return { etiquetadosDetectados: 0, avisos };

    const esquina = new THREE.Vector3();
    for (const obj of etiquetados) {
      const caja = new THREE.Box3().setFromObject(obj);
      if (caja.isEmpty()) continue;
      const nombre = obj.name || (typeof obj.userData.objeto === 'string' ? obj.userData.objeto : null) ||
        (typeof obj.userData.solido === 'string' ? obj.userData.solido : 'etiquetado');

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      let todosDetras = true;

      for (const x of [caja.min.x, caja.max.x]) {
        for (const y of [caja.min.y, caja.max.y]) {
          for (const z of [caja.min.z, caja.max.z]) {
            esquina.set(x, y, z).project(camara);
            if (esquina.z <= 1) todosDetras = false;
            const px = (esquina.x * 0.5 + 0.5) * ancho;
            const py = (0.5 - esquina.y * 0.5) * alto;
            if (px < minX) minX = px;
            if (px > maxX) maxX = px;
            if (py < minY) minY = py;
            if (py > maxY) maxY = py;
          }
        }
      }

      if (todosDetras || maxX < 0 || minX > ancho || maxY < 0 || minY > alto) {
        avisos.push({
          tipo: 'sujeto_fuera_cuadro',
          severidad: 'alta',
          mensaje: `Objeto etiquetado "${nombre}" completamente fuera de cuadro.`,
          consejo: 'Ajustar encuadre de cámara o visibilidad del objeto.',
          contexto: { sujeto: nombre, caja2d: { minX: Math.round(minX), maxX: Math.round(maxX), minY: Math.round(minY), maxY: Math.round(maxY) } },
        });
      } else if (minX < -12 || maxX > ancho + 12 || minY < -12 || maxY > alto + 12) {
        avisos.push({
          tipo: 'sujeto_recortado',
          severidad: 'media',
          mensaje: `Objeto etiquetado "${nombre}" parcialmente recortado en los bordes del cuadro.`,
          consejo: 'Alejar ligeramente la cámara o centrar el sujeto dentro del encuadre.',
          contexto: { sujeto: nombre, caja2d: { minX: Math.round(minX), maxX: Math.round(maxX), minY: Math.round(minY), maxY: Math.round(maxY) } },
        });
      }
    }
    return { etiquetadosDetectados: etiquetados.length, avisos };
  }

  return { revisarFotograma, revisarEtiquetados, etiquetar };
}

/**
 * Monta un panel flotante de calibración óptica en vivo (DoF, Bloom, Viñeta, Grano, PBR, Contornos)
 * con exportación directa a JSON para pegar en `configurarEntorno(...)`.
 * Por defecto solo se activa en navegador interactivo cuando la URL incluye `?controles=1`
 * o se pasa `{ forzar: true }`; nunca interfiere con renders headless de Playwright.
 *
 * @param {object} base Instancia devuelta por `crearEscenaBase(...)`.
 * @param {{ forzar?: boolean }} [opciones={}]
 * @returns {{ elemento: HTMLElement|null, exportarJson: () => object, destruir: () => void }}
 */
export function montarPanelOpticaEnVivo(base, opciones = {}) {
  const { forzar = false } = opciones || {};
  const enNavegador = typeof window !== 'undefined' && typeof document !== 'undefined';
  const activoPorUrl = enNavegador && /[?&]controles=1\b/.test(window.location?.search || '');
  if (!enNavegador || !base || (!forzar && !activoPorUrl)) {
    return { elemento: null, exportarJson: () => ({}), destruir: () => {} };
  }

  const uDof = base.paseDesenfoque?.uniforms;
  const estado = {
    dofActivo: (uDof?.uActivo?.value ?? 0) > 0.5,
    radioMaxPx: uDof?.uRadioMaxPx?.value ?? 5.5,
    bloomIntensidad: uDof?.uBloomIntensidad?.value ?? 0,
    vinetaIntensidad: uDof?.uVinetaIntensidad?.value ?? 0,
    granoIntensidad: uDof?.uGranoIntensidad?.value ?? 0,
    entornoPBR: Boolean(base.escena?.environment),
    sinContornos: base.paseContornos ? !base.paseContornos.enabled : false,
  };

  function aplicar() {
    base.configurarDesenfoqueOptico?.({
      activo: estado.dofActivo,
      radioMaxPx: estado.radioMaxPx,
      bloomIntensidad: estado.bloomIntensidad,
      vinetaIntensidad: estado.vinetaIntensidad,
      granoIntensidad: estado.granoIntensidad,
    });
    base.configurarEntornoPBR?.(estado.entornoPBR);
    if (base.paseContornos) base.paseContornos.enabled = !estado.sinContornos;
    base.renderizar?.();
  }

  function exportarJson() {
    return {
      entornoPBR: estado.entornoPBR,
      sinContornos: estado.sinContornos,
      desenfoqueOptico: {
        activo: estado.dofActivo,
        radioMaxPx: Number(estado.radioMaxPx.toFixed(2)),
        bloomIntensidad: Number(estado.bloomIntensidad.toFixed(3)),
        vinetaIntensidad: Number(estado.vinetaIntensidad.toFixed(3)),
        granoIntensidad: Number(estado.granoIntensidad.toFixed(4)),
      },
    };
  }

  const panel = document.createElement('aside');
  panel.id = 'vc-panel-optica-vivo';
  Object.assign(panel.style, {
    position: 'fixed',
    top: '12px',
    right: '12px',
    zIndex: '9999',
    width: '236px',
    padding: '12px',
    borderRadius: '14px',
    background: 'rgba(9, 18, 38, 0.88)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255,255,255,0.22)',
    color: '#F8FAFC',
    fontFamily: "'Inter', system-ui, sans-serif",
    fontSize: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    boxShadow: '0 12px 30px rgba(0,0,0,0.45)',
  });

  const titulo = document.createElement('div');
  titulo.textContent = 'Óptica VIDEOCODE (en vivo)';
  titulo.style.fontWeight = '700';
  titulo.style.color = '#4FD1FF';
  panel.appendChild(titulo);

  const agregarCheck = (etiqueta, clave) => {
    const lab = document.createElement('label');
    lab.style.display = 'flex';
    lab.style.justifyContent = 'space-between';
    lab.style.alignItems = 'center';
    const inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.checked = Boolean(estado[clave]);
    inp.onchange = () => {
      estado[clave] = inp.checked;
      aplicar();
    };
    lab.append(etiqueta, inp);
    panel.appendChild(lab);
  };

  const agregarSlider = (etiqueta, clave, min, max, step) => {
    const wrap = document.createElement('div');
    const cab = document.createElement('div');
    cab.style.display = 'flex';
    cab.style.justifyContent = 'space-between';
    const valSpan = document.createElement('span');
    valSpan.textContent = String(Number(estado[clave]).toFixed(step < 0.01 ? 3 : 2));
    cab.append(etiqueta, valSpan);
    const inp = document.createElement('input');
    inp.type = 'range';
    inp.min = String(min);
    inp.max = String(max);
    inp.step = String(step);
    inp.value = String(estado[clave]);
    inp.style.width = '100%';
    inp.oninput = () => {
      estado[clave] = Number(inp.value);
      valSpan.textContent = String(estado[clave].toFixed(step < 0.01 ? 3 : 2));
      aplicar();
    };
    wrap.append(cab, inp);
    panel.appendChild(wrap);
  };

  agregarCheck('DoF 32 muestras', 'dofActivo');
  agregarCheck('Reflejos PBR estudio', 'entornoPBR');
  agregarCheck('Sin contornos ink', 'sinContornos');
  agregarSlider('Radio Bokeh (px)', 'radioMaxPx', 0, 14, 0.25);
  agregarSlider('Bloom altas luces', 'bloomIntensidad', 0, 1, 0.02);
  agregarSlider('Viñeta óptica', 'vinetaIntensidad', 0, 1.4, 0.05);
  agregarSlider('Grano fílmico', 'granoIntensidad', 0, 0.04, 0.002);

  const btn = document.createElement('button');
  btn.textContent = 'Copiar JSON de óptica';
  Object.assign(btn.style, {
    marginTop: '4px',
    padding: '7px 10px',
    borderRadius: '8px',
    border: 'none',
    background: '#2563EB',
    color: '#FFFFFF',
    fontWeight: '700',
    cursor: 'pointer',
  });
  btn.onclick = () => {
    const texto = JSON.stringify(exportarJson(), null, 2);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(texto).catch(() => {});
    }
    console.log('[VIDEOCODE][optica_json]\n' + texto);
    btn.textContent = 'Copiado ✓';
    setTimeout(() => {
      btn.textContent = 'Copiar JSON de óptica';
    }, 1200);
  };
  panel.appendChild(btn);

  document.body.appendChild(panel);
  return {
    elemento: panel,
    exportarJson,
    destruir: () => panel.remove(),
  };
}
