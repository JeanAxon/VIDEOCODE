// Plantilla 11: `escena_editorial` (@libreria/papel2d/plantillas/escenaEditorial.js).
// Monta escenas vivas de @libreria/editorial2d/ (entornos, personajes con lip-sync y sockets de mano,
// props, cámara continua, rack focus, barrido frontal y atmósfera) dentro de capas.heroe de papel2d.
import {
  crearEscenaEditorial2D,
  crearPersonajeEditorial2D,
  crearCasaEditorial2D,
  crearArbolEditorial2D,
  crearMesaEditorial2D,
  crearSillaEditorial2D,
  crearMostradorEditorial2D,
  crearLaptopEditorial2D,
  crearPropManoEditorial2D,
  evaluarLipSyncAnclas,
  calcularPlanoPersonaje,
  interpolarCamaraContinua,
  aplicarCamaraContinua,
  aplicarEnfoqueCapas,
  crearBarridoFrente,
  aplicarAtmosferaEditorial,
} from '@libreria/editorial2d/index.js';
import { ease, tramo, llegadaConPeso, respirarSutil } from '../fx2d.js';
import { crearEtiquetaCapsula, resolverTiempoEvento } from './utilesPlantilla.js';

const ZOOM_PLANO_SEGURO = Object.freeze({
  plano_general: 1.0,
  plano_americano: 1.18,
  plano_medio: 1.38,
  primer_plano: 1.68,
});

function resolverAlturaPersonajeEscalada(personaje, escala) {
  const prop = personaje?.preset?.proporciones || {};
  const ec = prop.escalaCabeza || 0.66;
  const base =
    (prop.largoMuslo || 140) +
    (prop.largoPantorrilla || 138) +
    (prop.alturaZapatilla || 18) +
    (prop.largoTorso || 164) +
    (prop.largoCuello || 34) +
    54 * (ec / 0.66) +
    80 * ec;
  return base * escala;
}

function crearContenedorRecortado(padre) {
  const wrap = document.createElement('div');
  Object.assign(wrap.style, {
    position: 'absolute',
    left: '0px',
    top: '0px',
    width: '720px',
    height: '1280px',
    overflow: 'hidden',
    pointerEvents: 'none',
  });
  padre.appendChild(wrap);
  return wrap;
}

function crearPropEscena(capa, spec, sueloDefecto, paleta) {
  const tipo = String(spec?.tipo || 'mesa');
  const x = Number.isFinite(Number(spec?.x)) ? Number(spec.x) : 360;
  const y = Number.isFinite(Number(spec?.y)) ? Number(spec.y) : sueloDefecto;
  const escala = Number.isFinite(Number(spec?.escala)) ? Number(spec.escala) : tipo === 'mostrador' ? 0.82 : tipo === 'casa' ? 0.88 : tipo === 'arbol' ? 0.86 : 0.78;
  const base = { x, sueloY: y, escala, paleta };

  if (tipo === 'mostrador') return crearMostradorEditorial2D(capa, { ...base, cristal: spec?.variante !== 'abierto' });
  if (tipo === 'laptop') return crearLaptopEditorial2D(capa, base);
  if (tipo === 'casa') return crearCasaEditorial2D(capa, { ...base, pisos: spec?.variante === '1piso' ? 1 : 2 });
  if (tipo === 'arbol') return crearArbolEditorial2D(capa, { ...base, tipo: spec?.variante === 'pino' ? 'pino' : 'frondoso' });
  if (tipo === 'silla') return crearSillaEditorial2D(capa, { ...base, tipo: spec?.variante === 'banca' ? 'banca' : 'silla', direccion: spec?.direccion ?? -1 });
  return crearMesaEditorial2D(capa, base);
}

function colorCallout(tono, paleta) {
  if (tono === 'exito') return { fondo: paleta.exito, color: '#14121F' };
  if (tono === 'acento') return { fondo: paleta.acento, color: '#FFFFFF' };
  if (tono === 'oscuro') return { fondo: '#14121F', color: '#FFFFFF' };
  return { fondo: paleta.alerta, color: '#FFFFFF' };
}

export function plantillaEscenaEditorial({ capas, beat, paleta, sincro, semilla }) {
  const cfg = beat.datos || {};
  const ambiente = cfg.ambiente || 'banco_oficina';
  const sueloBase = Number.isFinite(Number(cfg.sueloY)) ? Number(cfg.sueloY) : 818;
  const wrap = crearContenedorRecortado(capas.heroe);

  const escena = crearEscenaEditorial2D(wrap, {
    ambiente,
    sueloY: sueloBase,
    ancho: 720,
    alto: 1280,
  });

  // Props de fondo/escena (ordenados automáticamente por zSuelo en compositor.js)
  const propsCrudos = Array.isArray(cfg.props) ? cfg.props : [];
  const propsInst = propsCrudos.map((sp, idx) => {
    const inst = crearPropEscena(escena.capas.entidades, sp, sueloBase, null);
    inst.grupo.setAttribute('data-prop-tipo', String(sp?.tipo || 'mesa'));
    inst.grupo.setAttribute('data-prop-id', String(sp?.id || `${sp?.tipo || 'prop'}_${idx + 1}`));
    inst.grupo.setAttribute('data-base-x', Number(inst.x).toFixed(2));
    inst.grupo.setAttribute('data-base-y', Number(inst.sueloY).toFixed(2));
    escena.registrarProp(inst, { zSuelo: Number.isFinite(Number(sp?.zSuelo)) ? Number(sp.zSuelo) : inst.sueloY });
    return { spec: sp, inst };
  });

  // Si hay mostrador, usar su socketSuperficie para laptops si no traen `y` explícita.
  const mostradorRef = propsInst.find((p) => p.spec?.tipo === 'mostrador')?.inst || null;
  const mesaRef = propsInst.find((p) => p.spec?.tipo === 'mesa')?.inst || null;
  const sillaRef = propsInst.find((p) => p.spec?.tipo === 'silla')?.inst || null;
  for (const p of propsInst) {
    if (p.spec?.tipo === 'laptop' && !Number.isFinite(Number(p.spec?.y))) {
      const sup = mostradorRef?.socketSuperficie || mesaRef?.socketSuperficie;
      if (sup) {
        const lx = Number.isFinite(Number(p.spec?.x)) ? Number(p.spec.x) : sup.x + 65;
        const esc = Number.isFinite(Number(p.spec?.escala)) ? Number(p.spec.escala) : 0.78;
        p.inst.grupo.setAttribute('transform', `translate(${lx.toFixed(2)}, ${sup.y.toFixed(2)}) scale(${esc.toFixed(4)})`);
        const reg = escena.entidades.find((e) => e.entidad === p.inst);
        if (reg) reg.zSuelo = (mostradorRef?.sueloY || mesaRef?.sueloY || sueloBase) + 2;
      }
    }
  }

  // Personajes (1..3) + prop de mano opcional acoplado a sockets reales
  const personajesCrudos = Array.isArray(cfg.personajes) && cfg.personajes.length > 0
    ? cfg.personajes.slice(0, 3)
    : [{ id: 'prota', preset: 'hombre_casual', x: 360, accion: 'parado', expresion: 'neutral' }];

  const personajesInst = personajesCrudos.map((sp, idx) => {
    const escala = Number.isFinite(Number(sp.escala)) ? Number(sp.escala) : 0.56;
    const xIni = Number.isFinite(Number(sp.x)) ? Number(sp.x) : 360 + (idx - 0.5) * 160;
    const xHasta = Number.isFinite(Number(sp.xHasta)) ? Number(sp.xHasta) : null;
    const zSueloP = Number.isFinite(Number(sp.y)) ? Number(sp.y) : Number.isFinite(Number(sp.zSuelo)) ? Number(sp.zSuelo) : sueloBase;
    const pInst = crearPersonajeEditorial2D(escena.capas.entidades, {
      preset: sp.preset || 'hombre_casual',
      escala,
      direccion: sp.direccion ?? (xIni >= 360 ? -1 : 1),
      sueloY: zSueloP,
      x: xIni,
      idInstancia: `${beat.id || 'ed'}-${sp.id || idx}-${semilla || 1}`,
    });
    escena.registrarPersonaje(pInst, { zSuelo: zSueloP });

    const propInicialTipo = sp.propMano?.tipo || null;
    const propInicialMano = sp.propMano?.mano === 'izq' ? 'izq' : 'der';
    const propManoObj = propInicialTipo
      ? crearPropManoEditorial2D(escena.capas.entidades, { tipo: propInicialTipo, escala: 0.92 })
      : null;
    if (propManoObj) {
      escena.registrarProp({ grupo: propManoObj.grupo, actualizar() {} }, { zSuelo: zSueloP + 1 });
    }

    const tCambio = sp.cambioEn?.dispararEn
      ? resolverTiempoEvento(sp.cambioEn.dispararEn, {
          sincro,
          duracion: sincro.duracion,
          tBomba: sincro.tBomba,
          respaldoFraccion: 0.55,
        })
      : Infinity;

    const propCambioTipo = sp.cambioEn?.propMano?.tipo || null;
    const propCambioMano = sp.cambioEn?.propMano?.mano === 'izq' ? 'izq' : propInicialMano;
    const propCambioObj = propCambioTipo && propCambioTipo !== propInicialTipo
      ? crearPropManoEditorial2D(escena.capas.entidades, { tipo: propCambioTipo, escala: 0.92 })
      : null;
    if (propCambioObj) {
      propCambioObj.grupo.setAttribute('opacity', '0');
      escena.registrarProp({ grupo: propCambioObj.grupo, actualizar() {} }, { zSuelo: zSueloP + 1.2 });
    }

    return {
      id: sp.id || `p${idx}`,
      spec: sp,
      inst: pInst,
      escala,
      xIni,
      xHasta,
      sueloY: zSueloP,
      tCambio,
      propManoObj,
      propInicialMano,
      propCambioObj,
      propCambioMano,
    };
  });

  // Atmósfera opcional
  if (cfg.atmosfera && cfg.atmosfera !== 'neutro') {
    aplicarAtmosferaEditorial(escena.contenedorSvg, {
      preset: cfg.atmosfera,
      intensidad: cfg.intensidadAtmosfera ?? 0.45,
    });
  }

  // Barrido frontal opcional (marco / poste / tronco)
  const barrido =
    cfg.barridoFrente && cfg.barridoFrente !== 'ninguno'
      ? crearBarridoFrente(escena.contenedorSvg, { tipo: cfg.barridoFrente, direccion: -1, progreso: 0 })
      : null;

  // Callout declarativo opcional en capas.frente (no invade titular/bomba/subtitulos)
  const calloutCfg = cfg.callout && typeof cfg.callout === 'object' ? cfg.callout : null;
  const tCallout = calloutCfg
    ? resolverTiempoEvento(calloutCfg.dispararEn || { en: 'bomba' }, {
        sincro,
        duracion: sincro.duracion,
        tBomba: sincro.tBomba,
        respaldoFraccion: 0.56,
      })
    : Infinity;
  const calloutEst = calloutCfg ? colorCallout(calloutCfg.tono || 'alerta', paleta) : null;
  const calloutObj = calloutCfg
    ? crearEtiquetaCapsula(capas.frente, calloutCfg.texto || 'CLAVE', {
        fondo: calloutEst.fondo,
        color: calloutEst.color,
        borde: paleta.borde,
        fs: 28,
        anchoMax: 420,
      })
    : null;

  // Cálculo de estados de cámara continua editorial
  const camSpec = cfg.camaraEditorial || null;
  const buscarObjetivo = (idObj) => {
    if (!idObj) return personajesInst[0];
    return personajesInst.find((p) => p.id === idObj) || personajesInst[0];
  };
  const armarEstadoCam = (lado, fallbackPlano) => {
    if (!lado) return { x: 0, y: 0, zoom: 1, rot: 0 };
    const tipo = lado.plano || fallbackPlano || 'plano_general';
    const zoom = ZOOM_PLANO_SEGURO[tipo] ?? 1.0;
    if (tipo === 'plano_general') return { x: 0, y: 0, zoom: 1.0, rot: 0 };
    const obj = buscarObjetivo(lado.objetivo);
    const altoEsc = resolverAlturaPersonajeEscalada(obj.inst, obj.escala);
    const calc = calcularPlanoPersonaje(obj.inst, tipo, {
      x: obj.xIni,
      sueloY: obj.sueloY,
      direccion: obj.spec.direccion ?? -1,
      aireMirada: 28,
      altoTotal: altoEsc,
      zoom,
    });
    // Acotar desplazamiento para mantener la composición dentro de 720×1280 sin bordes vacíos ni recortes bruscos.
    return {
      x: Math.max(-105, Math.min(105, calc.x)),
      y: Math.max(-96, Math.min(96, calc.y)),
      zoom,
      rot: 0,
    };
  };
  const camDesde = camSpec ? armarEstadoCam(camSpec.desde, 'plano_general') : { x: 0, y: 0, zoom: 1.0, rot: 0 };
  const camHasta = camSpec ? armarEstadoCam(camSpec.hasta, 'plano_medio') : { x: 0, y: -12, zoom: 1.06, rot: 0 };

  return {
    actualizar(t, ctxRender) {
      const dur = Math.max(0.5, Number(ctxRender?.duracion || sincro.duracion || 5));
      const pBeat = Math.max(0, Math.min(1, t / dur));

      // Actualizar cámara continua editorial (suave sin saltos)
      const estadoCam = interpolarCamaraContinua(camDesde, camHasta, pBeat, 'suave');
      aplicarCamaraContinua(escena, estadoCam);

      // Rack focus opcional (fondo se desenfoca ligeramente al acercarse)
      if (camSpec?.rackFocus) {
        aplicarEnfoqueCapas(escena, {
          fondoBlur: 0.4 + pBeat * 3.0,
          medioBlur: pBeat * 0.8,
          contrasteFondo: 1.0 - pBeat * 0.14,
        });
      }

      // Barrido frontal opcional (cruza rápido al inicio sin tapar el beat en 10%)
      if (barrido) {
        const pBar = tramo(t, 0.0, 0.42, ease.inOut);
        barrido.actualizar(pBar);
        const opBar = pBar > 0.01 && pBar < 0.99 ? 0.82 * Math.sin(pBar * Math.PI) : 0;
        barrido.grupo.setAttribute('opacity', opBar.toFixed(3));
      }

      // Mundo 100 % estable: sin scroll falso del suelo ni deriva relativa entre fondo y entidades.
      escena.actualizar(t, {
        camaraX: 0,
        camaraY: 0,
        velocidadSuelo: 0,
        direccion: personajesInst[0]?.spec?.direccion ?? -1,
      });

      const palabrasBeat = Array.isArray(sincro?.A?.palabras) ? sincro.A.palabras : [];
      const durTransicionCambio = 0.32;

      // Paso 1: calcular posición física real de cada personaje (sin deslizamiento de pies).
      const posicionesX = new Map();
      for (const p of personajesInst) {
        const dirAct = p.spec.direccion ?? (p.xIni >= 360 ? -1 : 1);
        const caminaInicial = p.spec.accion === 'caminar';
        const tieneDestino = p.xHasta !== null;
        let xAct = p.xIni;
        let distRec = 0;

        if (caminaInicial || tieneDestino) {
          const cambiaDesdeCaminar = p.tCambio < dur && p.spec.cambioEn?.accion && p.spec.cambioEn.accion !== 'caminar';
          const tFinCam = Math.max(0.4, cambiaDesdeCaminar ? p.tCambio : dur * 0.92);
          const pCam = tramo(t, 0, tFinCam, ease.lineal);
          // Aceleración/frenado suave manteniendo velocidad media realista.
          const pSuave = pCam < 0.1
            ? (pCam * pCam) / 0.2
            : pCam > 0.9
              ? 1 - ((1 - pCam) * (1 - pCam)) / 0.2
              : pCam - 0.05 + (pCam - 0.1) * (0.1 / 0.8);
          const factorWalk = Math.max(0, Math.min(1, pCam < 0.001 ? 0 : pCam > 0.999 ? 1 : (0.5 * pCam + 0.5 * pSuave)));
          const destinoDefault = p.xIni + dirAct * Math.min(150, p.inst.velocidadSueloBase * Math.min(tFinCam, 2.2) * 0.85);
          const xDest = tieneDestino ? p.xHasta : Math.max(92, Math.min(628, destinoDefault));
          xAct = p.xIni + (xDest - p.xIni) * factorWalk;
          distRec = Math.abs(xAct - p.xIni);
        }
        p._xAct = xAct;
        p._distRec = distRec;
        posicionesX.set(p.id, xAct);
      }

      // Paso 2: actualizar poses con transición suave (0.32 s), mirada inteligente (`mirarA`), lip-sync `ANCLAS` y agarre real.
      for (const p of personajesInst) {
        const cambioActivo = t >= p.tCambio && p.spec.cambioEn;
        const accionIni = p.spec.accion || 'parado';
        const expresionIni = p.spec.expresion || 'neutral';
        const accionAct = (cambioActivo && p.spec.cambioEn.accion) || accionIni;
        const expresionAct = (cambioActivo && p.spec.cambioEn.expresion) || expresionIni;
        const mezclaCambio = cambioActivo
          ? tramo(t, p.tCambio, p.tCambio + durTransicionCambio, ease.inOut)
          : 1;
        const dirAct = p.spec.direccion ?? (p.xIni >= 360 ? -1 : 1);
        const xAct = p._xAct;
        const tPaso = (accionIni === 'caminar' || accionAct === 'caminar')
          ? p._distRec / Math.max(20, p.inst.velocidadSueloBase)
          : t;

        // Dirección de mirada lógica (`mirarA: 'camara' | 'prop' | '<id>'`).
        let mirarDecl = (cambioActivo && p.spec.cambioEn.mirarA !== undefined)
          ? p.spec.cambioEn.mirarA
          : p.spec.mirarA;
        if (mirarDecl === undefined) {
          if (accionAct === 'mirar_celular') mirarDecl = 'prop';
          else if (personajesInst.length >= 2 && !cambioActivo) {
            const otro = personajesInst.find((o) => o.id !== p.id);
            mirarDecl = otro ? otro.id : 'camara';
          } else if (cambioActivo && (expresionAct === 'sorpresa' || expresionAct === 'alegre')) {
            mirarDecl = 'camara';
          }
        }
        let giroObj;
        let mirarXObj;
        let mirarYObj;
        if (mirarDecl === 'camara') {
          giroObj = 0.0;
          mirarXObj = 0.0;
          mirarYObj = 0.0;
        } else if (mirarDecl === 'prop') {
          giroObj = -0.22;
          mirarXObj = -0.30;
          mirarYObj = 0.44;
        } else if (typeof mirarDecl === 'string' && posicionesX.has(mirarDecl) && mirarDecl !== p.id) {
          const dxMundo = posicionesX.get(mirarDecl) - xAct;
          const signoLocal = dxMundo * dirAct >= 0 ? -1 : 1;
          giroObj = signoLocal * 0.36;
          mirarXObj = signoLocal * 0.46;
          mirarYObj = 0.02;
        }

        // Lip-sync determinista amarrado a palabras reales de `ANCLAS` (0 en silencios/pausas).
        const nivelBoca = p.spec.hablar
          ? (palabrasBeat.length > 0 ? evaluarLipSyncAnclas(t, palabrasBeat) : 0)
          : 0;

        const manoPropAct = p.propCambioObj && cambioActivo
          ? p.propCambioMano
          : (p.propManoObj ? p.propInicialMano : null);

        p.inst.actualizar(t, {
          accion: accionAct,
          accionAnterior: cambioActivo ? accionIni : accionAct,
          expresion: expresionAct,
          expresionAnterior: cambioActivo ? expresionIni : expresionAct,
          mezclaCambio,
          direccion: dirAct,
          x: xAct,
          sueloY: p.sueloY,
          tPaso,
          manoProp: manoPropAct,
          nivelBoca,
          hablando: false,
          ...(giroObj !== undefined ? { giroCabeza: giroObj } : {}),
          ...(mirarXObj !== undefined ? { mirarX: mirarXObj } : {}),
          ...(mirarYObj !== undefined ? { mirarY: mirarYObj } : {}),
          ...(accionAct === 'sentado' && sillaRef ? { socketAsiento: sillaRef.socketAsiento } : {}),
          ...(accionAct === 'sentado' && mesaRef ? { socketSuperficie: mesaRef.socketSuperficie } : {}),
        });

        const sockets = p.inst.obtenerSocketsMano();
        if (p.propManoObj) {
          const usarCambio = cambioActivo && p.propCambioObj;
          const sockIni = sockets[p.propInicialMano === 'izq' ? 'manoIzq' : 'manoDer'];
          p.propManoObj.actualizar(t, sockIni, { visible: !usarCambio });
        }
        if (p.propCambioObj) {
          const sockCam = sockets[p.propCambioMano === 'izq' ? 'manoIzq' : 'manoDer'];
          p.propCambioObj.actualizar(t, sockCam, { visible: Boolean(cambioActivo) });
        }
      }

      // Callout declarativo en capas.frente (banda segura, despejado sobre señalización y reloj de banco_oficina)
      if (calloutObj) {
        const qC = llegadaConPeso(tramo(t, tCallout - 0.1, tCallout + 0.24, ease.lineal), 0.16);
        const opC = tramo(t, tCallout - 0.1, tCallout + 0.02, ease.out);
        calloutObj.poner({
          x: 360,
          y: 268 + respirarSutil(t, 2.5, 3),
          s: opC > 0.002 ? 0.65 + 0.35 * qC : 0.65,
          op: opC,
        });
      }
    },
  };
}
