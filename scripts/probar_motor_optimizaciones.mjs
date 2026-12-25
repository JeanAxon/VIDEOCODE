// Pruebas unitarias puras (sin navegador, sin Vite, sin FFmpeg ni Colab real)
// de las optimizaciones del motor y render:
//  - #2 Captura directa vía CDP (Page.captureScreenshot) con fallback a pagina.screenshot()
//  - #3 Detección de escena 3D vacía y modo solo2d en escenaBase.js
//  - #4 Construcción y preparación perezosa (lazy) de beats en timeline.js
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  crearEscenaBase,
  escenaTieneObjetosVisibles,
} from '../motor/escenaBase.js';
import {
  crearTimeline,
  esBeatPerezoso,
} from '../motor/timeline.js';
import {
  crearCapturadorCdp,
  fotografiar,
} from './render_video.mjs';

function crearBaseSimulada() {
  return {
    escena: new THREE.Scene(),
    camara: new THREE.PerspectiveCamera(34, 720 / 1280, 0.2, 160),
    rigCamara: {
      posicion: new THREE.Vector3(0, 0, 10),
      objetivo: new THREE.Vector3(0, 0, 0),
      zoom: 1,
      aplicar() {},
    },
    renderizador: { domElement: null },
    configurarEntorno() {},
    crearPlanoCorte() {
      return new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    },
    renderizar() {},
    registrarBucle() {},
  };
}

function crearHudSimulado() {
  return {
    capa: null,
    limpiarEtiquetas3D() {},
  };
}

test('escenaTieneObjetosVisibles detecta escenas 2D vacías, poda grupos ocultos y reconoce objetos 3D visibles', () => {
  assert.equal(escenaTieneObjetosVisibles(null), false);
  assert.equal(escenaTieneObjetosVisibles(undefined), false);

  const escena = new THREE.Scene();
  assert.equal(escenaTieneObjetosVisibles(escena), false);

  // Solo luces, cámaras y grupos vacíos → sin geometría 3D renderizable.
  escena.add(new THREE.HemisphereLight(0xffffff, 0x222222, 1));
  escena.add(new THREE.DirectionalLight(0xffffff, 1));
  escena.add(new THREE.PerspectiveCamera(35, 9 / 16, 0.1, 100));
  escena.add(new THREE.Group());
  assert.equal(escenaTieneObjetosVisibles(escena), false);

  // Grupo oculto con una malla visible dentro → el subárbol completo se poda.
  const grupoOculto = new THREE.Group();
  grupoOculto.visible = false;
  const mallaDentroOculto = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial()
  );
  mallaDentroOculto.visible = true;
  grupoOculto.add(mallaDentroOculto);
  escena.add(grupoOculto);
  assert.equal(escenaTieneObjetosVisibles(escena), false);

  // Malla oculta directamente en la escena → sigue siendo vacía.
  const mallaOculta = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial()
  );
  mallaOculta.visible = false;
  escena.add(mallaOculta);
  assert.equal(escenaTieneObjetosVisibles(escena), false);

  // Cada tipo renderizable visible (Mesh, Line, Points, Sprite) devuelve true.
  const tiposRenderizables = [
    () => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial()),
    () =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(1, 1, 0)]),
        new THREE.LineBasicMaterial()
      ),
    () =>
      new THREE.Points(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0)]),
        new THREE.PointsMaterial()
      ),
    () => new THREE.Sprite(new THREE.SpriteMaterial()),
  ];

  for (const crearObjeto of tiposRenderizables) {
    const contenedorVisible = new THREE.Group();
    const objeto = crearObjeto();
    contenedorVisible.add(objeto);
    escena.add(contenedorVisible);
    assert.equal(escenaTieneObjetosVisibles(escena), true);
    escena.remove(contenedorVisible);
    assert.equal(escenaTieneObjetosVisibles(escena), false);
  }
});

test('crearEscenaBase con solo2d=true evita WebGL, actualiza el fondo y respeta __VIDEOCODE_OMITIR_FRAME_INICIAL__', (t) => {
  const ventanaPrevia = globalThis.window;
  t.after(() => {
    if (ventanaPrevia === undefined) delete globalThis.window;
    else globalThis.window = ventanaPrevia;
  });

  const hijosContenedor = [];
  const contenedorFalso = {
    appendChild(nodo) {
      hijosContenedor.push(nodo);
    },
  };

  const base2d = crearEscenaBase({
    contenedor: contenedorFalso,
    colorFondo: 0x0f172a,
    solo2d: true,
  });

  assert.equal(base2d.solo2d, true);
  assert.equal(base2d.renderizador.solo2d, true);
  assert.equal(hijosContenedor.length, 1);
  assert.equal(base2d.renderizador.domElement.id, 'lienzo-3d');
  assert.equal(base2d.renderizador.domElement.style.background, '#0f172a');
  assert.equal(escenaTieneObjetosVisibles(base2d.escena), false);

  base2d.configurarEntorno({ fondoHex: 0x1e293b });
  assert.equal(base2d.renderizador.domElement.style.background, '#1e293b');

  // Cuando __VIDEOCODE_OMITIR_FRAME_INICIAL__ es true, registrarBucle no ejecuta el frame 0.
  globalThis.window = { __VIDEOCODE_OMITIR_FRAME_INICIAL__: true };
  let llamadasActualizar = 0;
  base2d.registrarBucle(() => {
    llamadasActualizar += 1;
  });
  assert.equal(llamadasActualizar, 0);
  assert.equal(globalThis.window.__VIDEOCODE_LISTO__, true);

  // Al invocar window.irAFrame manualmente, sí ejecuta el bucle normalmente.
  globalThis.window.irAFrame(15, 30);
  assert.equal(llamadasActualizar, 1);
});

test('crearTimeline con preparacionPerezosa y beat con crear() difiere preparación, ejecuta una sola vez y conserva retrocompatibilidad', () => {
  assert.equal(esBeatPerezoso({ id: 'a' }, false), false);
  assert.equal(esBeatPerezoso({ id: 'a' }, true), true);
  assert.equal(esBeatPerezoso({ id: 'a', perezoso: true }, false), true);
  assert.equal(esBeatPerezoso({ id: 'a', prepararPerezoso: true }, false), true);
  assert.equal(esBeatPerezoso({ id: 'a', crear: () => ({}) }, false), true);

  // 1) Modo global preparacionPerezosa: true + beat fábrica { perezoso: true, crear(ctx) }
  const conteos = {
    prepB1: 0,
    actB1: 0,
    crearB2: 0,
    prepB2: 0,
    actB2: 0,
    prepB3: 0,
    actB3: 0,
  };
  let ultimoTLocalB2 = null;

  const beatsPerezosos = [
    {
      id: 'beat_01',
      duracion: 2.0,
      preparar() {
        conteos.prepB1 += 1;
      },
      actualizar() {
        conteos.actB1 += 1;
      },
    },
    {
      id: 'beat_02',
      duracion: 2.0,
      perezoso: true,
      crear(ctx) {
        conteos.crearB2 += 1;
        assert.ok(ctx && ctx.escena);
        return {
          tema: 'editorial_oscuro',
          preparar() {
            conteos.prepB2 += 1;
          },
          actualizar(_ctx, tLocal) {
            conteos.actB2 += 1;
            ultimoTLocalB2 = tLocal;
          },
        };
      },
    },
    {
      id: 'beat_03',
      duracion: 3.0,
      preparar() {
        conteos.prepB3 += 1;
      },
      actualizar() {
        conteos.actB3 += 1;
      },
    },
  ];

  // Sincronizamos beat_02 a 4.0 s para comprobar además que crear() preserva el escalado de tLocal.
  const timelinePerezoso = crearTimeline(crearBaseSimulada(), crearHudSimulado(), beatsPerezosos, {
    cargarTiemposAudio: false,
    preparacionPerezosa: true,
    tiemposAudio: {
      fps: 30,
      beats: [
        { id: 'beat_01', duracionSeg: 2.0 },
        { id: 'beat_02', duracionSeg: 4.0 },
        { id: 'beat_03', duracionSeg: 3.0 },
      ],
    },
  });

  // Al iniciar, NINGÚN beat perezoso fue creado ni preparado.
  assert.deepEqual(conteos, {
    prepB1: 0,
    actB1: 0,
    crearB2: 0,
    prepB2: 0,
    actB2: 0,
    prepB3: 0,
    actB3: 0,
  });

  // Entrar directo al beat_02 (mitad de 4.0 s → progreso 0.5 → tLocal escalado = 1.0 s).
  timelinePerezoso.actualizarEnTiempo(4.0, { frame: 120, fps: 30 });
  assert.equal(conteos.crearB2, 1);
  assert.equal(conteos.prepB2, 1);
  assert.equal(conteos.actB2, 1);
  assert.equal(conteos.prepB1, 0);
  assert.equal(conteos.prepB3, 0);
  assert.ok(Math.abs(ultimoTLocalB2 - 1.0) < 1e-6);
  assert.equal(timelinePerezoso.ctx.tema.id, 'editorial_oscuro');

  // Volver a evaluar otros frames del mismo beat_02 NO vuelve a llamar crear() ni preparar().
  timelinePerezoso.actualizarEnTiempo(5.0, { frame: 150, fps: 30 });
  timelinePerezoso.actualizarEnTiempo(2.5, { frame: 75, fps: 30 });
  assert.equal(conteos.crearB2, 1);
  assert.equal(conteos.prepB2, 1);
  assert.equal(conteos.actB2, 3);
  assert.equal(conteos.prepB1, 0);
  assert.equal(conteos.prepB3, 0);

  // Entrar a beat_01 prepara solo beat_01 una vez; beat_03 nunca visitado jamás se prepara.
  timelinePerezoso.actualizarEnTiempo(0.5, { frame: 15, fps: 30 });
  timelinePerezoso.actualizarEnTiempo(1.0, { frame: 30, fps: 30 });
  assert.equal(conteos.prepB1, 1);
  assert.equal(conteos.actB1, 2);
  assert.equal(conteos.prepB3, 0);
  assert.equal(conteos.actB3, 0);

  // 2) Retrocompatibilidad 100 %: sin modo perezoso, todos los beats tradicionales se preparan al inicio en orden.
  const ordenPreparacion = [];
  const beatsClasicos = [
    {
      id: 'b_01',
      duracion: 2.0,
      preparar() {
        ordenPreparacion.push('b_01');
      },
      actualizar() {},
    },
    {
      id: 'b_02',
      duracion: 2.0,
      preparar() {
        ordenPreparacion.push('b_02');
      },
      actualizar() {},
    },
    {
      id: 'b_03',
      duracion: 2.0,
      perezoso: true,
      crear() {
        ordenPreparacion.push('crear_b_03');
        return {
          preparar() {
            ordenPreparacion.push('prep_b_03');
          },
          actualizar() {},
        };
      },
    },
  ];

  const timelineClasico = crearTimeline(crearBaseSimulada(), crearHudSimulado(), beatsClasicos, {
    cargarTiemposAudio: false,
  });

  // b_01 y b_02 se prepararon al arrancar; b_03 (perezoso individual) esperó hasta ser visitado.
  assert.deepEqual(ordenPreparacion, ['b_01', 'b_02']);
  timelineClasico.actualizarEnTiempo(4.5, { frame: 135, fps: 30 });
  assert.deepEqual(ordenPreparacion, ['b_01', 'b_02', 'crear_b_03', 'prep_b_03']);
});

test('crearCapturadorCdp y fotografiar usan Page.captureScreenshot, respetan captura segura y caen a pagina.screenshot ante fallos', async () => {
  const bytesJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x01, 0x02, 0x03]);
  const bytesPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const bytesRespaldo = Buffer.from('captura-respaldo-playwright');

  const llamadasCdp = [];
  let sesionDesprendida = false;
  let secuenciaCdp = [bytesJpeg];
  let llamadasScreenshot = 0;

  const paginaSimulada = {
    context() {
      return {
        async newCDPSession() {
          return {
            async send(metodo, parametros) {
              llamadasCdp.push({ metodo, parametros });
              const siguiente = secuenciaCdp.length > 1 ? secuenciaCdp.shift() : secuenciaCdp[0];
              if (siguiente instanceof Error) throw siguiente;
              return { data: siguiente.toString('base64') };
            },
            async detach() {
              sesionDesprendida = true;
            },
          };
        },
      };
    },
    async screenshot() {
      llamadasScreenshot += 1;
      return bytesRespaldo;
    },
  };

  const capturador = await crearCapturadorCdp(paginaSimulada);
  assert.ok(capturador);

  // 1) Captura JPEG vía CDP directo sin llamar a pagina.screenshot().
  const fotoJpeg = await fotografiar(paginaSimulada, { type: 'jpeg', quality: 95 }, 0, capturador, {
    segura: false,
  });
  assert.deepEqual(fotoJpeg, bytesJpeg);
  assert.equal(llamadasScreenshot, 0);
  assert.deepEqual(llamadasCdp[0], {
    metodo: 'Page.captureScreenshot',
    parametros: { format: 'jpeg', quality: 95, fromSurface: true },
  });

  // 2) Captura PNG vía CDP directo (sin propiedad quality).
  secuenciaCdp = [bytesPng];
  const fotoPng = await fotografiar(paginaSimulada, { type: 'png' }, 1, capturador, {
    segura: false,
  });
  assert.deepEqual(fotoPng, bytesPng);
  assert.deepEqual(llamadasCdp[1], {
    metodo: 'Page.captureScreenshot',
    parametros: { format: 'png', fromSurface: true },
  });

  // 3) Captura segura: exige dos capturas consecutivas idénticas (foto 1 distinta, foto 2 == foto 3).
  const aMedioPintar = Buffer.from('frame-incompleto');
  const estable = Buffer.from('frame-estable');
  secuenciaCdp = [aMedioPintar, estable, estable];
  const antesSegura = llamadasCdp.length;
  const fotoSegura = await fotografiar(paginaSimulada, { type: 'png' }, 2, capturador, {
    segura: true,
  });
  assert.deepEqual(fotoSegura, estable);
  assert.equal(llamadasCdp.length - antesSegura, 3);
  assert.equal(llamadasScreenshot, 0);

  // 4) Fallo en tiempo de ejecución de CDP → degradación limpia a pagina.screenshot() sin abortar.
  secuenciaCdp = [new Error('Protocol error: Target closed')];
  const fotoRespaldo = await fotografiar(paginaSimulada, { type: 'jpeg', quality: 95 }, 3, capturador, {
    segura: false,
  });
  assert.deepEqual(fotoRespaldo, bytesRespaldo);
  assert.equal(llamadasScreenshot, 1);

  // En el siguiente fotograma, el capturador ya degradado va directo a pagina.screenshot().
  const llamadasCdpAntes = llamadasCdp.length;
  const fotoRespaldo2 = await fotografiar(paginaSimulada, { type: 'jpeg', quality: 95 }, 4, capturador, {
    segura: false,
  });
  assert.deepEqual(fotoRespaldo2, bytesRespaldo);
  assert.equal(llamadasCdp.length, llamadasCdpAntes);
  assert.equal(llamadasScreenshot, 2);

  await capturador.cerrar();
  assert.equal(sesionDesprendida, true);

  // 5) Si newCDPSession falla o no existe, crearCapturadorCdp devuelve null limpiamente.
  assert.equal(await crearCapturadorCdp({}), null);
  assert.equal(
    await crearCapturadorCdp({
      context: () => ({
        async newCDPSession() {
          throw new Error('CDP no soportado');
        },
      }),
    }),
    null
  );
});
