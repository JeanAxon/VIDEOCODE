// Primitivas 2D/SVG deterministas para combinar motion graphics 2D sobre escenas 3D de VIDEOCODE.
// Todas las animaciones dependen únicamente de `progreso` [0..1] (sin Date.now(), timers ni CSS transitions).
import { easing, mezclar } from '../motor/escenaBase.js';
import { ZONA_SEGURA, validarCajaSegura, ajustarTextoZona } from '@libreria/zonaSegura.js';

const NS_SVG = 'http://www.w3.org/2000/svg';
const FUENTE_BASE = '"Futura Md BT", "Bahnschrift", "Montserrat", "Segoe UI", system-ui, sans-serif';

function acotar01(v) {
  return Math.max(0, Math.min(1, Number(v) || 0));
}

/**
 * Crea una capa 2D/SVG determinista (720x1280 por defecto) por encima del canvas WebGL
 * y por debajo del titular principal del HUD.
 */
export function crearCapa2D(opciones = {}) {
  const {
    contenedor = document.getElementById('app') || document.body,
    ancho = 720,
    alto = 1280,
    zIndex = 5000,
    id = 'capa-motion-2d',
  } = opciones;

  const existente = document.getElementById(id);
  if (existente) existente.remove();

  const raiz = document.createElement('div');
  raiz.id = id;
  Object.assign(raiz.style, {
    position: 'absolute',
    inset: '0',
    width: `${ancho}px`,
    height: `${alto}px`,
    pointerEvents: 'none',
    overflow: 'hidden',
    userSelect: 'none',
    zIndex: String(zIndex),
    fontFamily: FUENTE_BASE,
  });

  const svg = document.createElementNS(NS_SVG, 'svg');
  svg.setAttribute('width', String(ancho));
  svg.setAttribute('height', String(alto));
  svg.setAttribute('viewBox', `0 0 ${ancho} ${alto}`);
  Object.assign(svg.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
  });
  raiz.appendChild(svg);

  const capaDom = document.createElement('div');
  Object.assign(capaDom.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
  });
  raiz.appendChild(capaDom);

  contenedor.appendChild(raiz);

  const componentes = [];

  /**
   * Tarjeta KPI 2D estilo sticker/pastel con contador numérico determinista.
   */
  function crearTarjetaDato({
    titulo = 'DATO',
    valor = 100,
    prefijo = '',
    sufijo = '',
    decimales = 0,
    subtitulo = '',
    colorAcento = '#22c55e',
    colorFondo = 'rgba(255, 255, 255, 0.94)',
    colorTexto = '#171717',
    x = 360,
    y = 920,
    anchoTarjeta = 440,
  } = {}) {
    const el = document.createElement('div');
    Object.assign(el.style, {
      position: 'absolute',
      left: `${x}px`,
      top: `${y}px`,
      width: `${anchoTarjeta}px`,
      padding: '18px 22px',
      borderRadius: '20px',
      background: colorFondo,
      border: '3.5px solid #141414',
      boxShadow: '0 8px 0 rgba(20, 20, 20, 0.22)',
      color: colorTexto,
      transform: 'translate(-50%, -50%) scale(0.85)',
      opacity: '0',
      boxSizing: 'border-box',
    });

    const barraSup = document.createElement('div');
    Object.assign(barraSup.style, {
      width: '52px',
      height: '7px',
      borderRadius: '999px',
      background: colorAcento,
      marginBottom: '10px',
    });

    const elTitulo = document.createElement('div');
    elTitulo.textContent = titulo;
    Object.assign(elTitulo.style, {
      fontSize: '18px',
      fontWeight: '800',
      letterSpacing: '0.06em',
      textTransform: 'uppercase',
      opacity: '0.72',
    });

    const elValor = document.createElement('div');
    Object.assign(elValor.style, {
      fontSize: '54px',
      fontWeight: '900',
      lineHeight: '1.05',
      marginTop: '4px',
      color: colorTexto,
    });

    const elSub = document.createElement('div');
    elSub.textContent = subtitulo;
    Object.assign(elSub.style, {
      fontSize: '18px',
      fontWeight: '600',
      marginTop: '6px',
      opacity: subtitulo ? '0.78' : '0',
      display: subtitulo ? 'block' : 'none',
    });

    el.append(barraSup, elTitulo, elValor, elSub);
    capaDom.appendChild(el);

    function actualizar(progresoEntrada = 1, { progresoConteo = progresoEntrada, opacidadExtra = 1 } = {}) {
      const p = acotar01(progresoEntrada);
      const pc = acotar01(progresoConteo);
      const pop = easing.reboteSuave ? easing.reboteSuave(p) : easing.suaveOut(p);
      const escala = mezclar(0.8, 1.0, pop);
      const dy = mezclar(28, 0, easing.suaveOut(p));
      const numero = mezclar(0, Number(valor) || 0, easing.suaveOut(pc));

      el.style.opacity = String(acotar01(p * 1.4) * acotar01(opacidadExtra));
      el.style.transform = `translate(-50%, calc(-50% + ${dy.toFixed(2)}px)) scale(${escala.toFixed(4)})`;
      elValor.textContent = `${prefijo}${numero.toFixed(decimales)}${sufijo}`;
    }

    actualizar(0);
    const comp = { elemento: el, actualizar, ocultar: () => { el.style.opacity = '0'; } };
    componentes.push(comp);
    return comp;
  }

  /**
   * Gráfica de barras horizontales 2D para comparativas rápidas sobre el 3D.
   */
  function crearBarraComparativa({
    titulo = 'COMPARATIVA',
    elementos = [
      { etiqueta: 'Opción A', valor: 75, color: '#22c55e', textoValor: '75%' },
      { etiqueta: 'Opción B', valor: 25, color: '#ef4444', textoValor: '25%' },
    ],
    x = 360,
    y = 940,
    anchoCaja = 540,
  } = {}) {
    const maxVal = Math.max(1e-6, ...elementos.map((e) => Number(e.valor) || 0));
    const el = document.createElement('div');
    Object.assign(el.style, {
      position: 'absolute',
      left: `${x}px`,
      top: `${y}px`,
      width: `${anchoCaja}px`,
      padding: '18px 22px',
      borderRadius: '20px',
      background: 'rgba(255, 255, 255, 0.94)',
      border: '3.5px solid #141414',
      boxShadow: '0 8px 0 rgba(20, 20, 20, 0.22)',
      color: '#171717',
      transform: 'translate(-50%, -50%)',
      opacity: '0',
      boxSizing: 'border-box',
    });

    const elTitulo = document.createElement('div');
    elTitulo.textContent = titulo;
    Object.assign(elTitulo.style, {
      fontSize: '18px',
      fontWeight: '800',
      letterSpacing: '0.06em',
      textTransform: 'uppercase',
      marginBottom: '12px',
    });
    el.appendChild(elTitulo);

    const filas = elementos.map((item) => {
      const fila = document.createElement('div');
      Object.assign(fila.style, { marginBottom: '10px' });

      const cabecera = document.createElement('div');
      Object.assign(cabecera.style, {
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '18px',
        fontWeight: '700',
        marginBottom: '4px',
      });
      const lbl = document.createElement('span');
      lbl.textContent = item.etiqueta || '';
      const valTxt = document.createElement('span');
      valTxt.textContent = item.textoValor ?? String(item.valor ?? 0);
      cabecera.append(lbl, valTxt);

      const pista = document.createElement('div');
      Object.assign(pista.style, {
        width: '100%',
        height: '18px',
        borderRadius: '999px',
        background: '#e5e7eb',
        border: '2px solid #141414',
        overflow: 'hidden',
      });

      const relleno = document.createElement('div');
      Object.assign(relleno.style, {
        width: '0%',
        height: '100%',
        background: item.color || '#3b82f6',
      });
      pista.appendChild(relleno);
      fila.append(cabecera, pista);
      el.appendChild(fila);

      return { relleno, porcentajeFinal: ((Number(item.valor) || 0) / maxVal) * 100 };
    });

    capaDom.appendChild(el);

    function actualizar(progreso = 1, { opacidadExtra = 1 } = {}) {
      const p = acotar01(progreso);
      const e = easing.suaveOut(p);
      el.style.opacity = String(acotar01(p * 1.5) * acotar01(opacidadExtra));
      el.style.transform = `translate(-50%, calc(-50% + ${mezclar(24, 0, e).toFixed(2)}px))`;
      for (const f of filas) {
        f.relleno.style.width = `${(f.porcentajeFinal * e).toFixed(2)}%`;
      }
    }

    actualizar(0);
    const comp = { elemento: el, actualizar, ocultar: () => { el.style.opacity = '0'; } };
    componentes.push(comp);
    return comp;
  }

  /**
   * Medidor circular SVG (anillo de porcentaje) determinista.
   */
  function crearMedidorCircular({
    etiqueta = 'EFICIENCIA',
    porcentaje = 80,
    colorAcento = '#22c55e',
    x = 560,
    y = 330,
    radio = 66,
    grosor = 14,
  } = {}) {
    const circunferencia = 2 * Math.PI * radio;
    const grupo = document.createElementNS(NS_SVG, 'g');
    grupo.setAttribute('transform', `translate(${x}, ${y})`);
    grupo.setAttribute('opacity', '0');

    const fondo = document.createElementNS(NS_SVG, 'circle');
    fondo.setAttribute('r', String(radio + grosor * 0.65));
    fondo.setAttribute('fill', 'rgba(255,255,255,0.94)');
    fondo.setAttribute('stroke', '#141414');
    fondo.setAttribute('stroke-width', '3.5');

    const pista = document.createElementNS(NS_SVG, 'circle');
    pista.setAttribute('r', String(radio));
    pista.setAttribute('fill', 'none');
    pista.setAttribute('stroke', '#e5e7eb');
    pista.setAttribute('stroke-width', String(grosor));

    const arco = document.createElementNS(NS_SVG, 'circle');
    arco.setAttribute('r', String(radio));
    arco.setAttribute('fill', 'none');
    arco.setAttribute('stroke', colorAcento);
    arco.setAttribute('stroke-width', String(grosor));
    arco.setAttribute('stroke-linecap', 'round');
    arco.setAttribute('stroke-dasharray', String(circunferencia.toFixed(2)));
    arco.setAttribute('stroke-dashoffset', String(circunferencia.toFixed(2)));
    arco.setAttribute('transform', 'rotate(-90)');

    const txtPorc = document.createElementNS(NS_SVG, 'text');
    txtPorc.setAttribute('text-anchor', 'middle');
    txtPorc.setAttribute('dominant-baseline', 'central');
    txtPorc.setAttribute('y', '-4');
    txtPorc.setAttribute('fill', '#141414');
    txtPorc.setAttribute('font-size', '32');
    txtPorc.setAttribute('font-weight', '900');
    txtPorc.textContent = '0%';

    const txtLbl = document.createElementNS(NS_SVG, 'text');
    txtLbl.setAttribute('text-anchor', 'middle');
    txtLbl.setAttribute('y', '24');
    txtLbl.setAttribute('fill', '#4b5563');
    txtLbl.setAttribute('font-size', '12');
    txtLbl.setAttribute('font-weight', '800');
    txtLbl.textContent = etiqueta;

    grupo.append(fondo, pista, arco, txtPorc, txtLbl);
    svg.appendChild(grupo);

    function actualizar(progreso = 1, porcentajeObjetivo = porcentaje) {
      const p = acotar01(progreso);
      const e = easing.suaveOut(p);
      const valorActual = acotar01((Number(porcentajeObjetivo) || 0) / 100) * e;
      grupo.setAttribute('opacity', String(acotar01(p * 1.6)));
      arco.setAttribute('stroke-dashoffset', String((circunferencia * (1 - valorActual)).toFixed(2)));
      txtPorc.textContent = `${Math.round(valorActual * 100)}%`;
    }

    actualizar(0);
    const comp = { elemento: grupo, actualizar, ocultar: () => grupo.setAttribute('opacity', '0') };
    componentes.push(comp);
    return comp;
  }

  /**
   * Insignia/pill de estado 2D (ok, alerta, error, info) con entrada pop determinista.
   */
  function crearInsigniaEstado({
    texto = 'CORRECTO',
    variante = 'ok',
    x = 360,
    y = 260,
  } = {}) {
    const colores = {
      ok: { bg: '#22c55e', fg: '#ffffff' },
      alerta: { bg: '#f59e0b', fg: '#141414' },
      error: { bg: '#ef4444', fg: '#ffffff' },
      info: { bg: '#3b82f6', fg: '#ffffff' },
    };
    const paleta = colores[variante] || colores.info;

    const el = document.createElement('div');
    el.textContent = texto;
    Object.assign(el.style, {
      position: 'absolute',
      left: `${x}px`,
      top: `${y}px`,
      padding: '10px 22px',
      borderRadius: '999px',
      background: paleta.bg,
      color: paleta.fg,
      border: '3.5px solid #141414',
      boxShadow: '0 6px 0 rgba(20, 20, 20, 0.22)',
      fontSize: '22px',
      fontWeight: '900',
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
      transform: 'translate(-50%, -50%) scale(0.75)',
      opacity: '0',
      whiteSpace: 'nowrap',
    });
    capaDom.appendChild(el);

    function actualizar(progreso = 1, nuevoTexto = null) {
      if (nuevoTexto !== null) el.textContent = nuevoTexto;
      const p = acotar01(progreso);
      const escala = mezclar(0.75, 1.0, easing.suaveOut(p));
      el.style.opacity = String(acotar01(p * 1.8));
      el.style.transform = `translate(-50%, -50%) scale(${escala.toFixed(4)})`;
    }

    actualizar(0);
    const comp = { elemento: el, actualizar, ocultar: () => { el.style.opacity = '0'; } };
    componentes.push(comp);
    return comp;
  }

  /**
   * Flecha curva SVG que se traza progresivamente entre dos coordenadas de pantalla.
   */
  function crearAnotacionFlechaSVG({
    x1 = 180,
    y1 = 420,
    x2 = 360,
    y2 = 620,
    curvatura = -80,
    color = '#ef4444',
    grosor = 7,
  } = {}) {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 + curvatura;
    const d = `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;

    const grupo = document.createElementNS(NS_SVG, 'g');
    grupo.setAttribute('opacity', '0');

    const trazo = document.createElementNS(NS_SVG, 'path');
    trazo.setAttribute('d', d);
    trazo.setAttribute('fill', 'none');
    trazo.setAttribute('stroke', color);
    trazo.setAttribute('stroke-width', String(grosor));
    trazo.setAttribute('stroke-linecap', 'round');

    const punto = document.createElementNS(NS_SVG, 'circle');
    punto.setAttribute('cx', String(x2));
    punto.setAttribute('cy', String(y2));
    punto.setAttribute('r', String(grosor * 1.15));
    punto.setAttribute('fill', color);
    punto.setAttribute('stroke', '#141414');
    punto.setAttribute('stroke-width', '2.5');

    grupo.append(trazo, punto);
    svg.appendChild(grupo);

    const largo = typeof trazo.getTotalLength === 'function' ? trazo.getTotalLength() : 320;
    trazo.setAttribute('stroke-dasharray', String(largo.toFixed(2)));
    trazo.setAttribute('stroke-dashoffset', String(largo.toFixed(2)));

    function actualizar(progreso = 1) {
      const p = acotar01(progreso);
      const e = easing.suaveOut(p);
      grupo.setAttribute('opacity', String(acotar01(p * 2)));
      trazo.setAttribute('stroke-dashoffset', String((largo * (1 - e)).toFixed(2)));
      punto.setAttribute('opacity', String(p > 0.75 ? acotar01((p - 0.75) * 4) : 0));
    }

    actualizar(0);
    const comp = { elemento: grupo, actualizar, ocultar: () => grupo.setAttribute('opacity', '0') };
    componentes.push(comp);
    return comp;
  }

  /**
   * Ficha editorial de alto contraste con barra de acento, titular y subtítulo auto-ajustados a zona segura.
   */
  function crearFichaEditorial({
    titulo = '',
    subtitulo = '',
    colorAcento = '#ea580c',
    colorFondo = 'rgba(255, 255, 255, 0.98)',
    colorTexto = '#111111',
    x = 360,
    y = 780,
    ancho: anchoFicha = 620,
    banda = 'heroe',
    validarZona = true,
  } = {}) {
    const bandaCfg = ZONA_SEGURA[banda] || ZONA_SEGURA.heroe;
    const wFinal = validarZona ? Math.min(anchoFicha, bandaCfg.anchoMax) : anchoFicha;

    const el = document.createElement('div');
    Object.assign(el.style, {
      position: 'absolute',
      left: '0px',
      top: '0px',
      width: `${wFinal}px`,
      padding: '18px 22px',
      borderRadius: '22px',
      background: colorFondo,
      border: '4.5px solid #141414',
      boxShadow: '0 10px 0 rgba(20, 20, 20, 0.24)',
      color: colorTexto,
      textAlign: 'center',
      boxSizing: 'border-box',
      opacity: '0',
      display: 'none',
    });

    const barra = document.createElement('div');
    Object.assign(barra.style, {
      width: '76px',
      height: '8px',
      borderRadius: '999px',
      background: colorAcento,
      margin: '0 auto 10px auto',
    });

    const elTitulo = document.createElement('div');
    Object.assign(elTitulo.style, {
      fontWeight: '900',
      letterSpacing: '0.02em',
      textTransform: 'uppercase',
      lineHeight: '1.14',
      color: colorTexto,
    });

    const elSub = document.createElement('div');
    Object.assign(elSub.style, {
      marginTop: '8px',
      fontWeight: '800',
      color: '#1f2937',
      lineHeight: '1.22',
    });

    el.append(barra, elTitulo, elSub);
    capaDom.appendChild(el);

    function actualizar(progreso = 1, overrides = {}) {
      const p = acotar01(progreso);
      const tit = overrides.titulo ?? titulo;
      const sub = overrides.subtitulo ?? subtitulo;
      if (p <= 0.01 || !tit) {
        el.style.display = 'none';
        el.style.opacity = '0';
        return;
      }

      const ajTit = ajustarTextoZona({
        texto: String(tit).toUpperCase(),
        fs: 32,
        anchoMax: wFinal - 48,
        altoMax: 84,
        maxLineas: 2,
        fsMin: 20,
      });
      elTitulo.style.fontSize = `${ajTit.fs}px`;
      elTitulo.textContent = ajTit.lineas.join('\n');
      elTitulo.style.whiteSpace = 'pre-line';

      if (sub) {
        const ajSub = ajustarTextoZona({
          texto: String(sub),
          fs: 24,
          anchoMax: wFinal - 48,
          altoMax: 66,
          maxLineas: 2,
          fsMin: 16,
        });
        elSub.style.fontSize = `${ajSub.fs}px`;
        elSub.textContent = ajSub.lineas.join('\n');
        elSub.style.whiteSpace = 'pre-line';
        elSub.style.display = 'block';
      } else {
        elSub.style.display = 'none';
      }

      barra.style.background = overrides.colorAcento ?? colorAcento;
      el.style.display = 'block';

      const altoEst = el.offsetHeight || (sub ? 148 : 96);
      const pos = validarZona
        ? validarCajaSegura({ x: overrides.x ?? x, y: overrides.y ?? y, ancho: wFinal, alto: altoEst, banda, ancla: 'centro', clave: 'capas2d:fichaEditorial' })
        : { x: overrides.x ?? x, y: overrides.y ?? y, escalaSugerida: 1 };

      const e = easing.easeOutCubic(p);
      el.style.left = `${pos.x}px`;
      el.style.top = `${(pos.y + mezclar(24, 0, e)).toFixed(1)}px`;
      el.style.opacity = String(e);
      el.style.transform = `translate(-50%, -50%) scale(${pos.escalaSugerida.toFixed(4)})`;
    }

    const comp = {
      elemento: el,
      actualizar,
      ocultar: () => {
        el.style.display = 'none';
        el.style.opacity = '0';
      },
    };
    componentes.push(comp);
    return comp;
  }

  /**
   * Tarjeta comparativa editorial de dos columnas acotada a zona segura.
   */
  function crearComparativaDosColumnas({
    tituloIzq = '',
    textoIzq = '',
    colorIzq = '#e5392e',
    tituloDer = '',
    textoDer = '',
    colorDer = '#1d4ed8',
    x = 360,
    y = 600,
    ancho: anchoComp = 624,
    banda = 'heroe',
    validarZona = true,
  } = {}) {
    const bandaCfg = ZONA_SEGURA[banda] || ZONA_SEGURA.heroe;
    const wFinal = validarZona ? Math.min(anchoComp, bandaCfg.anchoMax) : anchoComp;
    const anchoCol = Math.floor((wFinal - 16) * 0.5);

    const wrap = document.createElement('div');
    Object.assign(wrap.style, {
      position: 'absolute',
      left: '0px',
      top: '0px',
      width: `${wFinal}px`,
      display: 'none',
      gap: '16px',
      opacity: '0',
      boxSizing: 'border-box',
    });

    function crearCol(colorCab) {
      const col = document.createElement('div');
      Object.assign(col.style, {
        flex: '1',
        background: 'rgba(255,255,255,0.98)',
        border: '4.5px solid #141414',
        borderRadius: '20px',
        boxShadow: '0 10px 0 rgba(20,20,20,0.22)',
        overflow: 'hidden',
      });
      const cab = document.createElement('div');
      Object.assign(cab.style, {
        background: colorCab,
        color: '#ffffff',
        fontWeight: '900',
        padding: '12px 10px',
        textAlign: 'center',
        textTransform: 'uppercase',
        borderBottom: '4px solid #141414',
      });
      const cuerpo = document.createElement('div');
      Object.assign(cuerpo.style, {
        padding: '16px 14px',
        fontWeight: '800',
        color: '#111111',
        lineHeight: '1.24',
        textAlign: 'center',
      });
      col.append(cab, cuerpo);
      return { col, cab, cuerpo };
    }

    const izq = crearCol(colorIzq);
    const der = crearCol(colorDer);
    wrap.append(izq.col, der.col);
    capaDom.appendChild(wrap);

    function pintarCol(colObj, tit, txt, colorCab) {
      colObj.cab.style.background = colorCab;
      const ajCab = ajustarTextoZona({ texto: String(tit).toUpperCase(), fs: 23, anchoMax: anchoCol - 24, altoMax: 34, maxLineas: 1, fsMin: 15 });
      colObj.cab.style.fontSize = `${ajCab.fs}px`;
      colObj.cab.textContent = ajCab.lineas[0];

      const ajTxt = ajustarTextoZona({ texto: String(txt), fs: 23, anchoMax: anchoCol - 28, altoMax: 120, maxLineas: 3, fsMin: 15 });
      colObj.cuerpo.style.fontSize = `${ajTxt.fs}px`;
      colObj.cuerpo.style.whiteSpace = 'pre-line';
      colObj.cuerpo.textContent = ajTxt.lineas.join('\n');
    }

    function actualizar(progreso = 1, overrides = {}) {
      const p = acotar01(progreso);
      if (p <= 0.01) {
        wrap.style.display = 'none';
        wrap.style.opacity = '0';
        return;
      }
      pintarCol(izq, overrides.tituloIzq ?? tituloIzq, overrides.textoIzq ?? textoIzq, overrides.colorIzq ?? colorIzq);
      pintarCol(der, overrides.tituloDer ?? tituloDer, overrides.textoDer ?? textoDer, overrides.colorDer ?? colorDer);

      wrap.style.display = 'flex';
      const altoEst = wrap.offsetHeight || 200;
      const pos = validarZona
        ? validarCajaSegura({ x: overrides.x ?? x, y: overrides.y ?? y, ancho: wFinal, alto: altoEst, banda, ancla: 'centro', clave: 'capas2d:comparativa' })
        : { x: overrides.x ?? x, y: overrides.y ?? y, escalaSugerida: 1 };

      const e = easing.easeOutBack(p);
      wrap.style.left = `${pos.x}px`;
      wrap.style.top = `${(pos.y + mezclar(28, 0, easing.easeOutCubic(p))).toFixed(1)}px`;
      wrap.style.opacity = String(acotar01(p * 1.4));
      wrap.style.transform = `translate(-50%, -50%) scale(${(mezclar(0.88, 1.0, e) * pos.escalaSugerida).toFixed(4)})`;
    }

    const comp = {
      elemento: wrap,
      actualizar,
      ocultar: () => {
        wrap.style.display = 'none';
        wrap.style.opacity = '0';
      },
    };
    componentes.push(comp);
    return comp;
  }

  /**
   * Barra de progreso editorial superior/intermedia con hitos deterministas.
   */
  function crearBarraProgresoEditorial({
    etiquetaInicio = '',
    etiquetaFin = '',
    hitos = [],
    colorRelleno = '#1fa463',
    colorAcento = '#ffd23f',
    x = 360,
    y = 84,
    ancho: anchoBarra = 572,
    banda = 'titular',
    validarZona = true,
  } = {}) {
    const bandaCfg = ZONA_SEGURA[banda] || ZONA_SEGURA.titular;
    const wFinal = validarZona ? Math.min(anchoBarra, bandaCfg.anchoMax) : anchoBarra;

    const wrap = document.createElement('div');
    Object.assign(wrap.style, {
      position: 'absolute',
      left: '0px',
      top: '0px',
      width: `${wFinal}px`,
      display: 'none',
      alignItems: 'center',
      gap: '10px',
      opacity: '0',
      boxSizing: 'border-box',
    });

    const crearBadge = (txt, bg, fg, bordeCol) => {
      const sp = document.createElement('span');
      const aj = ajustarTextoZona({ texto: String(txt).toUpperCase(), fs: 16, anchoMax: 120, altoMax: 24, maxLineas: 1, fsMin: 12 });
      sp.textContent = aj.lineas[0];
      Object.assign(sp.style, {
        fontSize: `${aj.fs}px`,
        fontWeight: '900',
        letterSpacing: '0.04em',
        color: fg,
        background: bg,
        border: `3px solid ${bordeCol}`,
        padding: '4px 10px',
        borderRadius: '10px',
        whiteSpace: 'nowrap',
      });
      return sp;
    };

    if (etiquetaInicio) wrap.appendChild(crearBadge(etiquetaInicio, colorAcento, '#14161a', '#14161a'));

    const pista = document.createElement('div');
    Object.assign(pista.style, {
      flex: '1',
      height: '12px',
      background: '#f5efe4',
      border: '3px solid #14161a',
      borderRadius: '99px',
      position: 'relative',
    });

    const relleno = document.createElement('div');
    Object.assign(relleno.style, { height: '100%', width: '0%', background: colorRelleno, borderRadius: '99px' });
    pista.appendChild(relleno);

    for (const hito of Array.isArray(hitos) ? hitos : []) {
      const m = document.createElement('div');
      Object.assign(m.style, {
        position: 'absolute',
        top: '-3px',
        left: `${(acotar01(hito) * 100).toFixed(1)}%`,
        width: '3px',
        height: '12px',
        background: '#14161a',
      });
      pista.appendChild(m);
    }

    const punto = document.createElement('div');
    Object.assign(punto.style, {
      position: 'absolute',
      top: '50%',
      left: '0%',
      transform: 'translate(-50%, -50%)',
      width: '20px',
      height: '20px',
      borderRadius: '50%',
      background: colorAcento,
      border: '3px solid #14161a',
    });
    pista.appendChild(punto);
    wrap.appendChild(pista);

    if (etiquetaFin) wrap.appendChild(crearBadge(etiquetaFin, '#14161a', '#ffffff', colorAcento));
    capaDom.appendChild(wrap);

    function actualizar(progreso = 1, { avance = progreso, opacidad = 1 } = {}) {
      const op = acotar01(opacidad);
      if (op <= 0.01) {
        wrap.style.display = 'none';
        wrap.style.opacity = '0';
        return;
      }
      const av = acotar01(avance);
      wrap.style.display = 'flex';
      const pos = validarZona
        ? validarCajaSegura({ x, y, ancho: wFinal, alto: 36, banda, ancla: 'centro', clave: 'capas2d:barraProgreso' })
        : { x, y, escalaSugerida: 1 };
      wrap.style.left = `${pos.x}px`;
      wrap.style.top = `${pos.y}px`;
      wrap.style.opacity = String(op);
      wrap.style.transform = `translate(-50%, -50%) scale(${pos.escalaSugerida.toFixed(4)})`;
      const pct = `${(av * 100).toFixed(2)}%`;
      relleno.style.width = pct;
      punto.style.left = pct;
    }

    const comp = {
      elemento: wrap,
      actualizar,
      ocultar: () => {
        wrap.style.display = 'none';
        wrap.style.opacity = '0';
      },
    };
    componentes.push(comp);
    return comp;
  }

  /**
   * Pastilla indicadora de paso/regla (ej. "REGLA 2/4" con puntos de progreso) acotada a zona segura.
   */
  function crearIndicadorPaso({
    total = 4,
    etiqueta = 'PASO',
    colorAcento = '#ffd23f',
    colorFondo = '#14161a',
    colorTexto = '#ffffff',
    x = 360,
    y = 160,
    banda = 'titular',
    validarZona = true,
  } = {}) {
    const nTotal = Math.max(1, Math.min(12, Math.floor(total)));
    const pill = document.createElement('div');
    Object.assign(pill.style, {
      position: 'absolute',
      left: '0px',
      top: '0px',
      background: colorFondo,
      color: colorTexto,
      border: `4px solid ${colorAcento}`,
      borderRadius: '999px',
      padding: '8px 20px',
      fontSize: '21px',
      fontWeight: '900',
      letterSpacing: '0.06em',
      boxShadow: '0 5px 0 rgba(0,0,0,0.4)',
      display: 'none',
      alignItems: 'center',
      gap: '10px',
      whiteSpace: 'nowrap',
      opacity: '0',
    });

    const elTexto = document.createElement('span');
    const contPuntos = document.createElement('span');
    Object.assign(contPuntos.style, { display: 'inline-flex', gap: '6px', alignItems: 'center' });
    const puntos = [];
    for (let i = 0; i < nTotal; i += 1) {
      const dot = document.createElement('span');
      Object.assign(dot.style, {
        width: '10px',
        height: '10px',
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.28)',
      });
      contPuntos.appendChild(dot);
      puntos.push(dot);
    }
    pill.append(elTexto, contPuntos);
    capaDom.appendChild(pill);

    function actualizar(progreso = 1, { pasoActual = 1, etiquetaOverride = null } = {}) {
      const p = acotar01(progreso);
      if (p <= 0.01) {
        pill.style.display = 'none';
        pill.style.opacity = '0';
        return;
      }
      const paso = Math.max(1, Math.min(nTotal, Math.floor(pasoActual)));
      const txt = `${etiquetaOverride ?? etiqueta} ${paso}/${nTotal}`.toUpperCase();
      const aj = ajustarTextoZona({ texto: txt, fs: 21, anchoMax: 340, altoMax: 30, maxLineas: 1, fsMin: 14 });
      elTexto.style.fontSize = `${aj.fs}px`;
      elTexto.textContent = aj.lineas[0];
      puntos.forEach((dot, idx) => {
        dot.style.background = idx < paso ? colorAcento : 'rgba(255,255,255,0.28)';
      });

      pill.style.display = 'inline-flex';
      const wEst = pill.offsetWidth || Math.min(540, aj.anchoEstimado + nTotal * 16 + 64);
      const hEst = pill.offsetHeight || 46;
      const pos = validarZona
        ? validarCajaSegura({ x, y, ancho: wEst, alto: hEst, banda, ancla: 'centro', clave: 'capas2d:indicadorPaso' })
        : { x, y, escalaSugerida: 1 };

      const e = easing.reboteSuave(p);
      pill.style.left = `${pos.x}px`;
      pill.style.top = `${pos.y}px`;
      pill.style.opacity = String(acotar01(p * 2));
      pill.style.transform = `translate(-50%, -50%) scale(${(mezclar(0.82, 1.0, e) * pos.escalaSugerida).toFixed(4)})`;
    }

    const comp = {
      elemento: pill,
      actualizar,
      ocultar: () => {
        pill.style.display = 'none';
        pill.style.opacity = '0';
      },
    };
    componentes.push(comp);
    return comp;
  }

  function ocultarTodo() {
    for (const c of componentes) c.ocultar();
  }

  function destruir() {
    raiz.remove();
  }

  return {
    raiz,
    svg,
    capaDom,
    crearTarjetaDato,
    crearBarraComparativa,
    crearMedidorCircular,
    crearInsigniaEstado,
    crearAnotacionFlechaSVG,
    crearFichaEditorial,
    crearComparativaDosColumnas,
    crearBarraProgresoEditorial,
    crearIndicadorPaso,
    ocultarTodo,
    destruir,
  };
}
