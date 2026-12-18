// Inspector en vivo: lee la escena del iframe y aplica ajustes visuales sin recargar el beat.
// Toda la interfaz, los identificadores y los mensajes están en español.

const COLORES_HUD = {
  negro: '#000000',
  rojo: '#ff3b30',
  blanco: '#ffffff',
};
const ESPERA_AJUSTE_MS = 40;
const POSICION_POR_DEFECTO = [0, 0, 5];
const OBJETIVO_POR_DEFECTO = [0, 0, 0];

function escaparHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function numero(valor, defecto = 0) {
  const convertido = Number(valor);
  return Number.isFinite(convertido) ? convertido : defecto;
}

function redondear(valor, decimales = 3) {
  const factor = 10 ** decimales;
  return Math.round(numero(valor) * factor) / factor;
}

function limitar(valor, minimo, maximo) {
  return Math.min(maximo, Math.max(minimo, numero(valor)));
}

/** Acepta vectores en arreglo [x,y,z] u objeto {x,y,z} y devuelve siempre un arreglo. */
function vector3(valor, defecto = [0, 0, 0]) {
  if (Array.isArray(valor)) {
    return [0, 1, 2].map((indice) => numero(valor[indice], defecto[indice]));
  }
  if (valor && typeof valor === 'object') {
    return [
      numero(valor.x, defecto[0]),
      numero(valor.y, defecto[1]),
      numero(valor.z, defecto[2]),
    ];
  }
  return [...defecto];
}

/** La escala puede venir como número uniforme o como vector. */
function escala3(valor) {
  if (Array.isArray(valor)) return vector3(valor, [1, 1, 1]);
  if (valor && typeof valor === 'object') return vector3(valor, [1, 1, 1]);
  const uniforme = Number.isFinite(Number(valor)) ? Number(valor) : 1;
  return [uniforme, uniforme, uniforme];
}

function textoVector(vector, decimales = 2) {
  return vector.map((valor) => numero(valor).toFixed(decimales)).join(', ');
}

function crearEstadoLocal() {
  return {
    beat: null,
    camara: {
      posicion: [...POSICION_POR_DEFECTO],
      objetivo: [...OBJETIVO_POR_DEFECTO],
      zoom: 1,
    },
    fondo: '#0b1020',
    hud: { titulo: '', estilo: 'blanco' },
    objetos: [],
    objeto: {
      indice: null,
      nombre: '—',
      visible: true,
      posicion: [0, 0, 0],
      rotacion: [0, 0, 0],
      escala: [1, 1, 1],
      escalaVectorial: true,
    },
  };
}

/** Desenvuelve la respuesta del puente, que puede traer la inspección en varios niveles. */
function desenvolverRespuesta(respuesta) {
  let datos = respuesta;
  for (let nivel = 0; nivel < 3; nivel += 1) {
    if (datos?.resultado && typeof datos.resultado === 'object') {
      datos = datos.resultado;
    } else if (datos?.inspeccion && typeof datos.inspeccion === 'object') {
      datos = datos.inspeccion;
    } else {
      break;
    }
  }
  return datos;
}

/** Une ajustes parciales conservando los grupos que no se han tocado. */
function fusionarAjustes(destino, origen) {
  const resultado = { ...(destino || {}) };
  for (const [clave, valor] of Object.entries(origen || {})) {
    const previo = resultado[clave];
    const esObjeto = valor && typeof valor === 'object' && !Array.isArray(valor);
    const previoEsObjeto = previo && typeof previo === 'object' && !Array.isArray(previo);
    resultado[clave] = esObjeto && previoEsObjeto ? fusionarAjustes(previo, valor) : valor;
  }
  return resultado;
}

function plantillaFilaControl({ id, etiqueta, minimo, maximo, paso }) {
  return `
    <div class="inspector-fila-control">
      <label for="${id}-numero">${escaparHtml(etiqueta)}</label>
      <input id="${id}-rango" class="inspector-rango" type="range" min="${minimo}" max="${maximo}" step="${paso}" value="0" data-control="${id}" aria-label="${escaparHtml(etiqueta)} (deslizador)" />
      <input id="${id}-numero" class="inspector-numero" type="number" min="${minimo}" max="${maximo}" step="${paso}" value="0" data-control="${id}" aria-label="${escaparHtml(etiqueta)}" />
    </div>`;
}

function plantillaControlesVector(grupo, etiquetas, minimo, maximo, paso) {
  return ['x', 'y', 'z']
    .map((eje, indice) =>
      plantillaFilaControl({
        id: `iv-${grupo}-${eje}`,
        etiqueta: `${etiquetas} ${eje.toUpperCase()}`,
        minimo,
        maximo,
        paso,
      })
    )
    .join('');
}

/**
 * Crea el inspector en vivo dentro del contenedor indicado.
 * @param {Object} opciones Configuración del módulo.
 * @param {HTMLElement} opciones.contenedor Panel central donde se renderiza.
 * @param {Object} opciones.puenteIframe Puente de comunicación con el iframe.
 * @param {Function} [opciones.alEnviarInstruccionIa] Envía un prompt al Asistente IA.
 * @param {Function} [opciones.alNotificarLog] Registra avisos en la consola de tareas.
 */
export function crearInspectorVivo({
  contenedor,
  puenteIframe,
  alEnviarInstruccionIa = () => {},
  alNotificarLog = () => {},
}) {
  if (!contenedor) {
    return {
      sincronizarDesdeEscena: async () => null,
      actualizarBeat: () => {},
      limpiar: () => {},
    };
  }

  let estadoLocal = crearEstadoLocal();
  let catalogoSfx = [];
  let catalogoCargado = false;
  let catalogoCargando = false;
  let sincronizando = false;
  let cambiosPendientes = null;
  let temporizadorAjustes = null;
  let ultimoEnvio = 0;

  contenedor.innerHTML = `
    <div class="inspector-vivo">
      <div class="inspector-barra-superior">
        <span id="iv-estado" class="inspector-estado">Beat: — · sin lectura</span>
        <div class="inspector-acciones">
          <button id="iv-leer" class="btn btn-mini" type="button" title="Leer el estado actual de la escena">Leer escena</button>
          <button id="iv-restablecer" class="btn btn-mini" type="button" title="Volver al estado determinista del beat">Restablecer</button>
          <button id="iv-copiar-camara" class="btn btn-mini" type="button" title="Copiar el código de cámara al portapapeles">Copiar código cámara</button>
          <button id="iv-aplicar-ia" class="btn btn-primario btn-mini" type="button" title="Pedir al Asistente IA que persista estos ajustes en el beat">Aplicar al beat con IA</button>
        </div>
      </div>

      <div class="inspector-cuerpo">
        <details class="inspector-seccion" open>
          <summary>Cámara en vivo</summary>
          <div class="inspector-seccion-cuerpo">
            <div class="inspector-columnas">
              <div class="inspector-grupo">
                <span class="inspector-grupo-titulo">Posición</span>
                ${plantillaControlesVector('cam-pos', 'Posición', -20, 20, 0.05)}
              </div>
              <div class="inspector-grupo">
                <span class="inspector-grupo-titulo">Objetivo</span>
                ${plantillaControlesVector('cam-obj', 'Objetivo', -20, 20, 0.05)}
              </div>
            </div>
            <div class="inspector-grupo">
              <span class="inspector-grupo-titulo">Zoom</span>
              ${plantillaFilaControl({ id: 'iv-cam-zoom', etiqueta: 'Zoom', minimo: 0.2, maximo: 4, paso: 0.05 })}
            </div>
          </div>
        </details>

        <details class="inspector-seccion" open>
          <summary>Fondo y titular HUD</summary>
          <div class="inspector-seccion-cuerpo">
            <div class="inspector-fila-control inspector-fila-color">
              <label for="iv-fondo">Color de fondo</label>
              <input id="iv-fondo" type="color" value="#0b1020" data-control="fondo" aria-label="Color de fondo de la escena" />
              <span id="iv-fondo-valor" class="dato-mono">#0b1020</span>
            </div>
            <div class="inspector-fila-control">
              <label for="iv-titulo">Titular</label>
              <input id="iv-titulo" class="inspector-texto" type="text" value="" placeholder="Titular del HUD" data-control="titulo" />
            </div>
            <div class="inspector-fila-control">
              <label for="iv-estilo">Estilo</label>
              <select id="iv-estilo" class="select-control select-compacto" data-control="estilo">
                <option value="negro">Negro</option>
                <option value="rojo">Rojo</option>
                <option value="blanco" selected>Blanco</option>
              </select>
              <button id="iv-probar-titular" class="btn btn-mini" type="button">Probar titular</button>
            </div>
          </div>
        </details>

        <details class="inspector-seccion" open>
          <summary>Objetos en escena</summary>
          <div class="inspector-seccion-cuerpo">
            <div class="inspector-fila-control">
              <label for="iv-objeto">Objeto</label>
              <select id="iv-objeto" class="select-control select-compacto" aria-label="Objeto de la escena">
                <option value="">(sin objetos)</option>
              </select>
              <label class="check-compacto" title="Visibilidad del objeto seleccionado">
                <input id="iv-objeto-visible" type="checkbox" checked data-control="objeto-visible" />
                <span>Visible</span>
              </label>
            </div>
            ${plantillaControlesVector('obj-pos', 'Posición', -20, 20, 0.05)}
            ${plantillaFilaControl({ id: 'obj-rot-y', etiqueta: 'Rotación Y (°)', minimo: -180, maximo: 180, paso: 1 })}
            ${plantillaFilaControl({ id: 'obj-escala', etiqueta: 'Escala', minimo: 0.1, maximo: 3, paso: 0.05 })}
          </div>
        </details>

        <details class="inspector-seccion">
          <summary>Catálogo @libreria/* y SFX</summary>
          <div class="inspector-seccion-cuerpo">
            <div class="inspector-catalogo-cabecera">
              <span class="inspector-grupo-titulo">Primitivas</span>
              <span id="iv-catalogo-estado" class="dato-tenue">Cargando catálogo…</span>
            </div>
            <div id="iv-lista-primitivas" class="inspector-lista-primitivas"></div>
            <div class="inspector-catalogo-cabecera">
              <span class="inspector-grupo-titulo">SFX de librería</span>
            </div>
            <div id="iv-lista-sfx" class="inspector-lista-sfx"></div>
          </div>
        </details>
      </div>
    </div>`;

  const ref = (id) => contenedor.querySelector(`#${id}`);
  const refs = {
    estado: ref('iv-estado'),
    leer: ref('iv-leer'),
    restablecer: ref('iv-restablecer'),
    copiarCamara: ref('iv-copiar-camara'),
    aplicarIa: ref('iv-aplicar-ia'),
    fondo: ref('iv-fondo'),
    fondoValor: ref('iv-fondo-valor'),
    titulo: ref('iv-titulo'),
    estilo: ref('iv-estilo'),
    probarTitular: ref('iv-probar-titular'),
    selectorObjeto: ref('iv-objeto'),
    objetoVisible: ref('iv-objeto-visible'),
    catalogoEstado: ref('iv-catalogo-estado'),
    listaPrimitivas: ref('iv-lista-primitivas'),
    listaSfx: ref('iv-lista-sfx'),
  };

  function notificar(texto) {
    if (refs.estado) refs.estado.textContent = texto;
    alNotificarLog(texto);
  }

  function esVisible() {
    return Boolean(contenedor.isConnected && !contenedor.classList.contains('oculto'));
  }

  function escribirPar(id, valor, decimales = 2) {
    const rango = ref(`${id}-rango`);
    const numeroControl = ref(`${id}-numero`);
    const valorNumerico = numero(valor);
    if (rango) rango.value = String(limitar(valorNumerico, Number(rango.min), Number(rango.max)));
    if (numeroControl) numeroControl.value = String(redondear(valorNumerico, decimales));
  }

  function escribirCamara(camara) {
    ['x', 'y', 'z'].forEach((eje, indice) => {
      escribirPar(`iv-cam-pos-${eje}`, camara.posicion[indice]);
      escribirPar(`iv-cam-obj-${eje}`, camara.objetivo[indice]);
    });
    escribirPar('iv-cam-zoom', camara.zoom);
  }

  function escribirObjeto(objeto) {
    ['x', 'y', 'z'].forEach((eje, indice) => {
      escribirPar(`iv-obj-pos-${eje}`, objeto.posicion[indice]);
    });
    const grados = (numero(objeto.rotacion[1]) * 180) / Math.PI;
    escribirPar('obj-rot-y', grados, 1);
    escribirPar('obj-escala', objeto.escala[0]);
    if (refs.objetoVisible) refs.objetoVisible.checked = objeto.visible !== false;
  }

  function leerCamara() {
    const posicion = ['x', 'y', 'z'].map((eje) => numero(ref(`iv-cam-pos-${eje}-numero`)?.value));
    const objetivo = ['x', 'y', 'z'].map((eje) => numero(ref(`iv-cam-obj-${eje}-numero`)?.value));
    const zoom = limitar(numero(ref('iv-cam-zoom-numero')?.value, 1), 0.2, 4);
    return { posicion, objetivo, zoom };
  }

  function leerObjeto() {
    const posicion = ['x', 'y', 'z'].map((eje) => numero(ref(`iv-obj-pos-${eje}-numero`)?.value));
    const grados = limitar(numero(ref('obj-rot-y-numero')?.value), -180, 180);
    const escalaUniforme = limitar(numero(ref('obj-escala-numero')?.value, 1), 0.1, 3);
    return {
      indice: estadoLocal.objeto.indice,
      visible: refs.objetoVisible ? refs.objetoVisible.checked : true,
      posicion,
      rotacion: [
        estadoLocal.objeto.rotacion[0],
        (grados * Math.PI) / 180,
        estadoLocal.objeto.rotacion[2],
      ],
      escala: estadoLocal.objeto.escalaVectorial
        ? [escalaUniforme, escalaUniforme, escalaUniforme]
        : escalaUniforme,
    };
  }

  function aplicarAjuste(ajustes) {
    cambiosPendientes = fusionarAjustes(cambiosPendientes, ajustes);
    if (temporizadorAjustes) return;
    const espera = Math.max(0, ESPERA_AJUSTE_MS - (Date.now() - ultimoEnvio));
    temporizadorAjustes = setTimeout(() => {
      temporizadorAjustes = null;
      const pendiente = cambiosPendientes;
      cambiosPendientes = null;
      if (!pendiente) return;
      ultimoEnvio = Date.now();
      Promise.resolve(puenteIframe.aplicarAjusteEnVivo(pendiente)).catch((err) => {
        notificar(`No se pudo aplicar el ajuste en vivo: ${err?.message || err}`);
      });
    }, espera);
  }

  async function leerInspeccion() {
    const respuesta = await puenteIframe.obtenerInspeccion();
    const datos = desenvolverRespuesta(respuesta);
    if (!datos || typeof datos !== 'object') {
      throw new Error('El iframe no devolvió una inspección válida.');
    }
    return datos;
  }

  function adoptarObjeto(indice) {
    const objeto = estadoLocal.objetos.find(
      (item) => numero(item?.indice, -1) === indice
    );
    estadoLocal.objeto = {
      indice,
      nombre: String(objeto?.nombre ?? (indice === null ? '—' : `objeto ${indice}`)),
      visible: objeto?.visible !== false,
      posicion: vector3(objeto?.posicion),
      rotacion: vector3(objeto?.rotacion),
      escala: escala3(objeto?.escala),
      escalaVectorial: Array.isArray(objeto?.escala) || Boolean(objeto?.escala && typeof objeto.escala === 'object'),
    };
    escribirObjeto(estadoLocal.objeto);
  }

  function actualizarSelectorObjetos() {
    if (!refs.selectorObjeto) return;
    const objetos = estadoLocal.objetos;
    const indicePrevio = estadoLocal.objeto.indice;
    const indices = objetos.map((item, posicion) => numero(item?.indice, posicion));
    const indiceElegido = indices.includes(indicePrevio) ? indicePrevio : indices[0] ?? null;

    refs.selectorObjeto.innerHTML =
      '<option value="">(sin objetos)</option>' +
      objetos
        .map((item, posicion) => {
          const indice = numero(item?.indice, posicion);
          const nombre = String(item?.nombre ?? `objeto ${indice}`);
          const tipo = String(item?.tipo ?? 'malla');
          return `<option value="${indice}">${indice} · ${escaparHtml(nombre)} (${escaparHtml(tipo)})</option>`;
        })
        .join('');
    refs.selectorObjeto.value = indiceElegido === null ? '' : String(indiceElegido);
    adoptarObjeto(indiceElegido);
  }

  function aplicarInspeccion(inspeccion) {
    if (inspeccion.beatActual) estadoLocal.beat = String(inspeccion.beatActual);

    estadoLocal.camara = {
      posicion: vector3(inspeccion.camara?.posicion, POSICION_POR_DEFECTO),
      objetivo: vector3(inspeccion.camara?.objetivo, OBJETIVO_POR_DEFECTO),
      zoom: limitar(numero(inspeccion.camara?.zoom, 1), 0.2, 4),
    };
    escribirCamara(estadoLocal.camara);

    const fondo = String(inspeccion.fondo ?? '');
    if (/^#[0-9a-f]{6}$/i.test(fondo)) {
      estadoLocal.fondo = fondo.toLowerCase();
    }
    if (refs.fondo) refs.fondo.value = estadoLocal.fondo;
    if (refs.fondoValor) refs.fondoValor.textContent = estadoLocal.fondo;

    estadoLocal.hud.titulo = String(inspeccion.hud?.titulo ?? '');
    if (refs.titulo) refs.titulo.value = estadoLocal.hud.titulo;

    estadoLocal.objetos = Array.isArray(inspeccion.objetos) ? inspeccion.objetos : [];
    actualizarSelectorObjetos();

    const cuadro = numero(inspeccion.frameActual, null);
    const tiempo = numero(inspeccion.tiempoActual, null);
    const detalle = [
      cuadro !== null ? `f: ${cuadro}` : '',
      tiempo !== null ? `${tiempo.toFixed(2)} s` : '',
    ]
      .filter(Boolean)
      .join(' · ');
    if (refs.estado) {
      refs.estado.textContent = `Beat: ${estadoLocal.beat || '—'} · escena leída${detalle ? ` · ${detalle}` : ''}`;
    }

    cargarCatalogo();
  }

  async function sincronizarDesdeEscena() {
    if (sincronizando) return null;
    sincronizando = true;
    try {
      const inspeccion = await leerInspeccion();
      aplicarInspeccion(inspeccion);
      return inspeccion;
    } catch (err) {
      notificar(`No se pudo leer la escena: ${err?.message || err}`);
      return null;
    } finally {
      sincronizando = false;
    }
  }

  function actualizarBeat(idBeat) {
    const cambio = Boolean(idBeat && idBeat !== estadoLocal.beat);
    if (idBeat) estadoLocal.beat = String(idBeat);
    if (refs.estado && cambio) {
      refs.estado.textContent = `Beat: ${estadoLocal.beat || '—'} · sincronizando…`;
    }
    if (cambio && esVisible()) {
      sincronizarDesdeEscena();
    }
  }

  function normalizarModulo(valor) {
    let modulo = String(valor ?? '').trim().replace(/\\/g, '/');
    modulo = modulo.replace(/^\.\//, '').replace(/\.js$/i, '');
    if (modulo.startsWith('@libreria/')) return modulo;
    modulo = modulo.replace(/^libreria\//i, '');
    return `@libreria/${modulo}`;
  }

  function nombresExportaciones(valor) {
    if (!Array.isArray(valor)) return [];
    return valor
      .map((entrada) => {
        if (typeof entrada === 'string') return entrada.trim();
        return String(entrada?.nombre ?? entrada?.exportacion ?? '').trim();
      })
      .filter(Boolean);
  }

  function construirPromptPrimitiva(primitiva) {
    const modulo = normalizarModulo(primitiva?.modulo ?? primitiva?.archivo);
    const exportaciones = nombresExportaciones(primitiva?.exportaciones).join(', ');
    return (
      `En el beat ${estadoLocal.beat || 'activo'}, incorpora la primitiva ${modulo} ` +
      `(${exportaciones || 'sin exportaciones listadas'}) de @libreria, ` +
      `importándola de forma determinista y conservando el resto de la escena.`
    );
  }

  function construirPromptBeat() {
    const camara = estadoLocal.camara;
    const objeto = estadoLocal.objeto;
    const estilo = COLORES_HUD[estadoLocal.hud.estilo] || COLORES_HUD.blanco;
    const partes = [
      `Guarda en beats/${estadoLocal.beat || 'beat_activo'}.js estos ajustes visuales exactos, sin alterar la narración ni los tiempos:`,
      `cámara.position.set(${textoVector(camara.posicion)});`,
      `cámara.lookAt(${textoVector(camara.objetivo)});`,
      `cámara.zoom = ${numero(camara.zoom).toFixed(2)};`,
      `fondo = ${estadoLocal.fondo};`,
      `HUD.titulo = ${JSON.stringify(estadoLocal.hud.titulo)}; color = ${estilo};`,
    ];
    if (objeto.indice !== null) {
      partes.push(
        `objeto ${objeto.indice} (${objeto.nombre}): visible = ${objeto.visible}, ` +
          `posición [${textoVector(objeto.posicion)}], ` +
          `rotación Y = ${redondear((numero(objeto.rotacion[1]) * 180) / Math.PI, 1)}°, ` +
          `escala [${textoVector(objeto.escala)}].`
      );
    }
    return partes.join(' ');
  }

  async function copiarTexto(texto) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(texto);
        return true;
      }
      const temporal = document.createElement('textarea');
      temporal.value = texto;
      temporal.style.position = 'fixed';
      temporal.style.opacity = '0';
      document.body.appendChild(temporal);
      temporal.select();
      const copiado = document.execCommand('copy');
      temporal.remove();
      return copiado;
    } catch {
      return false;
    }
  }

  function renderizarCatalogo(datos) {
    const primitivas = Array.isArray(datos.primitivas) ? datos.primitivas : [];
    catalogoSfx = Array.isArray(datos.sfx) ? datos.sfx : [];

    if (refs.listaPrimitivas) {
      if (primitivas.length === 0) {
        refs.listaPrimitivas.innerHTML = '<span class="dato-tenue">No hay primitivas registradas.</span>';
      } else {
        refs.listaPrimitivas.innerHTML = primitivas
          .map((primitiva, indice) => {
            const modulo = normalizarModulo(primitiva?.modulo ?? primitiva?.archivo);
            const exportaciones = nombresExportaciones(primitiva?.exportaciones);
            const importTexto = `import { ${exportaciones.join(', ') || '/* exportaciones */'} } from '${modulo}';`;
            return `
              <div class="inspector-primitiva">
                <div class="inspector-primitiva-info">
                  <strong class="dato-mono">${escaparHtml(modulo)}</strong>
                  <span class="inspector-primitiva-detalle">${escaparHtml(primitiva?.descripcion || '')}</span>
                  <span class="inspector-primitiva-exportaciones">${exportaciones
                    .map((nombre) => `<code>${escaparHtml(nombre)}</code>`)
                    .join('')}</span>
                </div>
                <div class="inspector-primitiva-acciones">
                  <button class="btn btn-mini" type="button" data-import="${indice}" title="Copiar import de esta primitiva">Copiar import</button>
                  <button class="btn btn-mini" type="button" data-usar-ia="${indice}" title="Pedir al Asistente IA que use esta primitiva">Usar con IA</button>
                </div>
              </div>`;
          })
          .join('');
        refs.listaPrimitivas.querySelectorAll('[data-import]').forEach((boton) => {
          boton.dataset.importTexto = (() => {
            const primitiva = primitivas[Number(boton.dataset.import)];
            const exportaciones = nombresExportaciones(primitiva?.exportaciones);
            return `import { ${exportaciones.join(', ') || '/* exportaciones */'} } from '${normalizarModulo(primitiva?.modulo ?? primitiva?.archivo)}';`;
          })();
        });
      }
    }

    if (refs.listaSfx) {
      if (catalogoSfx.length === 0) {
        refs.listaSfx.innerHTML = '<span class="dato-tenue">No hay SFX disponibles.</span>';
      } else {
        refs.listaSfx.innerHTML = catalogoSfx
          .map(
            (sfx, indice) => `
            <button class="inspector-sfx-chip" type="button" data-sfx="${indice}" title="Escuchar ${escaparHtml(sfx?.nombre || 'SFX')}">
              <span aria-hidden="true">▶</span> ${escaparHtml(sfx?.nombre || `sfx_${indice + 1}`)}
            </button>`
          )
          .join('');
      }
    }

    if (refs.catalogoEstado) {
      refs.catalogoEstado.textContent = `${primitivas.length} primitivas · ${catalogoSfx.length} SFX`;
    }
  }

  async function cargarCatalogo() {
    if (catalogoCargado || catalogoCargando) return;
    catalogoCargando = true;
    try {
      const resp = await fetch('/api/catalogo-libreria', { cache: 'no-store' });
      const datos = await resp.json();
      if (!resp.ok || !datos.ok) {
        throw new Error(datos.error || `HTTP ${resp.status}`);
      }
      renderizarCatalogo(datos);
      catalogoCargado = true;
    } catch (err) {
      if (refs.catalogoEstado) refs.catalogoEstado.textContent = `Catálogo no disponible (${err?.message || err})`;
    } finally {
      catalogoCargando = false;
    }
  }

  function manejarInput(evento) {
    const control = evento.target?.dataset?.control;
    if (!control) return;

    if (control.startsWith('iv-cam-') || control.startsWith('obj-')) {
      const id = evento.target.id;
      const esNumero = id.endsWith('-numero');
      const idBase = esNumero ? id.slice(0, -'-numero'.length) : id.slice(0, -'-rango'.length);
      const pareja = esNumero ? ref(`${idBase}-rango`) : ref(`${idBase}-numero`);
      if (pareja) pareja.value = evento.target.value;
    }

    if (control.startsWith('iv-cam-')) {
      estadoLocal.camara = leerCamara();
      aplicarAjuste({ camara: { ...estadoLocal.camara } });
      return;
    }

    if (control.startsWith('obj-')) {
      estadoLocal.objeto = { ...estadoLocal.objeto, ...leerObjeto() };
      aplicarAjuste({ objeto: { ...leerObjeto() } });
      return;
    }

    if (control === 'fondo') {
      estadoLocal.fondo = String(evento.target.value || '#0b1020').toLowerCase();
      if (refs.fondoValor) refs.fondoValor.textContent = estadoLocal.fondo;
      aplicarAjuste({ fondo: estadoLocal.fondo });
      return;
    }

    if (control === 'titulo') {
      estadoLocal.hud.titulo = String(evento.target.value || '');
    }

    if (control === 'estilo') {
      estadoLocal.hud.estilo = String(evento.target.value || 'blanco');
    }
  }

  async function manejarClick(evento) {
    const boton = evento.target?.closest?.('button');
    if (!boton) return;

    if (boton.id === 'iv-leer') {
      await sincronizarDesdeEscena();
      return;
    }

    if (boton.id === 'iv-restablecer') {
      try {
        const inspeccion = await puenteIframe.restablecerEnVivo();
        aplicarInspeccion(desenvolverRespuesta(inspeccion) || {});
        notificar('Escena restablecida al estado determinista del beat.');
      } catch (err) {
        notificar(`No se pudo restablecer la escena: ${err?.message || err}`);
      }
      return;
    }

    if (boton.id === 'iv-copiar-camara') {
      const camara = estadoLocal.camara;
      const codigo = [
        `base.camara.position.set(${textoVector(camara.posicion)});`,
        `base.camara.lookAt(${textoVector(camara.objetivo)});`,
        `base.camara.zoom = ${numero(camara.zoom).toFixed(2)};`,
      ].join('\n');
      const copiado = await copiarTexto(codigo);
      notificar(copiado ? 'Código de cámara copiado al portapapeles.' : 'No se pudo copiar el código de cámara.');
      return;
    }

    if (boton.id === 'iv-aplicar-ia') {
      alEnviarInstruccionIa(construirPromptBeat());
      notificar('Instrucción visual enviada al Asistente IA.');
      return;
    }

    if (boton.id === 'iv-probar-titular') {
      const color = COLORES_HUD[estadoLocal.hud.estilo] || COLORES_HUD.blanco;
      aplicarAjuste({ hud: { titulo: estadoLocal.hud.titulo, color } });
      notificar('Titular enviado a la escena en vivo.');
      return;
    }

    if (boton.dataset.importTexto) {
      const copiado = await copiarTexto(boton.dataset.importTexto);
      notificar(copiado ? 'Import copiado al portapapeles.' : 'No se pudo copiar el import.');
      return;
    }

    if (boton.dataset.usarIa !== undefined) {
      const primitiva = (refs.listaPrimitivas?.querySelectorAll('.inspector-primitiva') || [])[
        Number(boton.dataset.usarIa)
      ];
      alEnviarInstruccionIa(
        construirPromptPrimitiva({
          modulo: primitiva?.querySelector('strong')?.textContent,
          exportaciones: Array.from(primitiva?.querySelectorAll('code') || []).map((nodo) => nodo.textContent),
        })
      );
      notificar('Primitiva enviada al Asistente IA.');
      return;
    }

    if (boton.dataset.sfx !== undefined) {
      const sfx = catalogoSfx[Number(boton.dataset.sfx)];
      const url = sfx?.url;
      if (!url) {
        notificar('Este SFX no tiene una URL reproducible.');
        return;
      }
      try {
        const audio = new Audio(url);
        await audio.play();
        notificar(`Reproduciendo SFX: ${sfx.nombre || 'sin nombre'}`);
      } catch (err) {
        notificar(`No se pudo reproducir el SFX: ${err?.message || err}`);
      }
    }
  }

  function manejarCambio(evento) {
    const control = evento.target?.dataset?.control;

    if (control === 'objeto-visible') {
      estadoLocal.objeto.visible = Boolean(evento.target.checked);
      aplicarAjuste({ objeto: { indice: estadoLocal.objeto.indice, visible: estadoLocal.objeto.visible } });
      return;
    }

    if (evento.target === refs.selectorObjeto) {
      const indice = evento.target.value === '' ? null : numero(evento.target.value, null);
      adoptarObjeto(indice);
      if (indice !== null) {
        aplicarAjuste({ objeto: { indice, ...leerObjeto() } });
      }
    }
  }

  contenedor.addEventListener('input', manejarInput);
  contenedor.addEventListener('change', manejarCambio);
  contenedor.addEventListener('click', manejarClick);

  function limpiar() {
    if (temporizadorAjustes) {
      clearTimeout(temporizadorAjustes);
      temporizadorAjustes = null;
    }
    cambiosPendientes = null;
    estadoLocal = crearEstadoLocal();
    escribirCamara(estadoLocal.camara);
    escribirObjeto(estadoLocal.objeto);
    if (refs.fondo) refs.fondo.value = estadoLocal.fondo;
    if (refs.fondoValor) refs.fondoValor.textContent = estadoLocal.fondo;
    if (refs.titulo) refs.titulo.value = '';
    if (refs.estilo) refs.estilo.value = 'blanco';
    if (refs.selectorObjeto) {
      refs.selectorObjeto.innerHTML = '<option value="">(sin objetos)</option>';
      refs.selectorObjeto.value = '';
    }
    if (refs.estado) refs.estado.textContent = 'Beat: — · sin lectura';
  }

  cargarCatalogo();

  return {
    sincronizarDesdeEscena,
    actualizarBeat,
    limpiar,
  };
}
