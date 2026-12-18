// Gráficos de datos deterministas para Papel 2D Cinético (@libreria/papel2d/graficos2d.js).
// Spec declarativa: el agente escribe solo el JSON del gráfico; la primitiva dueña del
// trazo, la escala y el movimiento evita HTML a mano por beat. Todo es función pura de
// `p` [0..1] (+ `tSeg` opcional para el pulso vivo de Fase C). Sin Math.random ni relojes.
//
// Ejemplo mínimo (tipo 'cascada' = cada parte suma o resta del total anterior):
//   crearGrafico(capas.heroe, {
//     tipo: 'cascada', titulo: '¿A DÓNDE SE VA?', fuente: 'Demo interna',
//     formato: 'dinero',
//     datos: [
//       { etiqueta: 'Sueldo', valor: 1000 },
//       { etiqueta: 'Renta', valor: -420 },
//       { etiqueta: 'Comida', valor: -260 },
//       { etiqueta: 'Te queda', valor: 320, esTotal: true },
//     ],
//   });
// Uso en el render del beat:
//   grafico.poner({ x: 360, y: 575, op: 1 });
//   grafico.actualizar(progreso, { foco: 2, tSeg: t }); // foco: resalta un dato
import { C, FUENTE, FUENTE_MONO, formatoMiles, objeto } from './papel2d.js';
import { lim, mezcla, ease, tramo } from './fx2d.js';

const COLORES_DEFECTO = [C.verde, C.naranja, C.violeta, C.rojo, '#0EA5E9', C.amarillo];
const HALO = 'paint-order:stroke;stroke:#FFFFFF;stroke-linejoin:round';
const f1 = (n) => Number(n.toFixed(1));

function escaparXml(texto) {
  return String(texto ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function normalizarTexto(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9%]+/g, ' ')
    .trim();
}

const aNumero = (v, defecto = 0) => (Number.isFinite(Number(v)) ? Number(v) : defecto);

function colorEn(spec, i) {
  const colores = Array.isArray(spec.colores) && spec.colores.length ? spec.colores : COLORES_DEFECTO;
  return colores[i % colores.length];
}

/** Formatea un valor según `spec.formato`: 'dinero' | 'porcentaje' | 'miles' (defecto). */
function formatearValor(spec, valor, { conSigno = false } = {}) {
  const v = aNumero(valor);
  const signo = conSigno && v > 0 ? '+' : '';
  const formato = spec.formato || 'miles';
  if (formato === 'porcentaje') return `${signo}${Math.round(v)}%`;
  if (formato === 'dinero') return `${signo}$${formatoMiles(Math.abs(v))}`.replace('$-', '-$');
  return `${signo}${formatoMiles(v)}`;
}

const valorVisible = (spec, dato) =>
  dato.valorTexto !== undefined && dato.valorTexto !== null && dato.valorTexto !== ''
    ? String(dato.valorTexto)
    : formatearValor(spec, dato.valor);

/** Progreso local escalonado del dato `i` dentro del progreso global `p`. */
function progresoDato(p, i, total) {
  if (total <= 1) return tramo(p, 0.08, 0.45, ease.out);
  const inicio = 0.04 + (0.42 * i) / (total - 1);
  return tramo(p, inicio, Math.min(0.9, inicio + 0.26), ease.out);
}

/** Factor de atenuación cuando hay `foco` activo: el resto baja a 35 %. */
const factorFoco = (foco, i) => (foco >= 0 && foco !== i ? 0.35 : 1);

/** Pulso continuo de Fase C (solo respira si el beat sigue pasando `tSeg`). */
const pulsoVivo = (tSeg, i) => 1 + 0.03 * Math.sin(tSeg * 2.4 + i * 1.3);

function datosDe(spec) {
  return Array.isArray(spec.datos) ? spec.datos.filter((d) => d && typeof d === 'object') : [];
}

function cabeceraSvg(spec, ancho, alto) {
  const titulo = spec.titulo ? escaparXml(spec.titulo) : '';
  const fuente = spec.fuente ? escaparXml(spec.fuente) : '';
  return `
    <rect x="4" y="4" width="${ancho - 8}" height="${alto - 8}" rx="24" fill="#FFFFFF" stroke="${C.tinta}" stroke-width="6"/>
    ${titulo ? `<text x="30" y="48" font-size="30" font-weight="900" letter-spacing="0.5" fill="${C.tinta}">${titulo}</text>` : ''}
    ${fuente ? `<text x="${ancho - 28}" y="${alto - 16}" text-anchor="end" font-family="${FUENTE_MONO}" font-size="17" font-weight="600" fill="#64748B">FUENTE: ${fuente}</text>` : ''}`;
}

function crearVacio(padre, spec) {
  const ancho = aNumero(spec.ancho, 600);
  const alto = aNumero(spec.alto, 400);
  const html = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" style="display:block;overflow:visible;font-family:${FUENTE}">
    ${cabeceraSvg(spec, ancho, alto)}
    <text x="${ancho / 2}" y="${alto / 2 + 12}" text-anchor="middle" font-size="32" font-weight="900" fill="#94A3B8">SIN DATOS</text>
  </svg>`;
  const obj = objeto(padre, html, ancho, alto, { sombra: 7 });
  obj.tipo = 'vacio';
  obj.actualizar = () => {};
  return obj;
}

/**
 * Venn de dos conjuntos con zona común.
 * spec.datos: [{ etiqueta, valorTexto? }, { etiqueta }, { etiqueta: 'AMBOS' }] (el 3.º es la intersección).
 */
export function crearVenn(padre, spec = {}) {
  const datos = datosDe(spec);
  if (datos.length < 2) return crearVacio(padre, spec);
  const ancho = aNumero(spec.ancho, 600);
  const alto = aNumero(spec.alto, 440);
  const cx = ancho / 2;
  const cy = alto * 0.54;
  const r = Math.min(ancho * 0.225, alto * 0.32);
  const sep = r * 0.62;
  const cxIzq = cx - sep;
  const cxDer = cx + sep;
  const dyLente = Math.sqrt(Math.max(1, r * r - sep * sep));
  const lente = `M ${f1(cx)} ${f1(cy - dyLente)} A ${f1(r)} ${f1(r)} 0 0 1 ${f1(cx)} ${f1(cy + dyLente)} A ${f1(r)} ${f1(r)} 0 0 1 ${f1(cx)} ${f1(cy - dyLente)} Z`;
  const colIzq = colorEn(spec, 0);
  const colDer = colorEn(spec, 1);
  const colAmbos = spec.colorAmbos || C.amarillo;
  const dIzq = datos[0];
  const dDer = datos[1];
  const dAmbos = datos[2] || { etiqueta: 'AMBOS' };
  const html = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" style="display:block;overflow:visible;font-family:${FUENTE}">
    ${cabeceraSvg(spec, ancho, alto)}
    <circle class="circ-izq" cx="${f1(cxIzq - r * 1.2)}" cy="${f1(cy)}" r="${f1(r)}" fill="${colIzq}" fill-opacity="0.5" stroke="${C.tinta}" stroke-width="6"/>
    <circle class="circ-der" cx="${f1(cxDer + r * 1.2)}" cy="${f1(cy)}" r="${f1(r)}" fill="${colDer}" fill-opacity="0.5" stroke="${C.tinta}" stroke-width="6"/>
    <path class="lente" d="${lente}" fill="${colAmbos}" fill-opacity="0.85" stroke="${C.tinta}" stroke-width="5" opacity="0"/>
    <text class="etq-izq" x="${f1(cxIzq - r * 0.38)}" y="${f1(cy - r * 0.18)}" text-anchor="middle" font-size="28" font-weight="900" fill="${C.tinta}" style="${HALO}" stroke-width="6">${escaparXml(dIzq.etiqueta || '')}</text>
    <text class="val-izq" x="${f1(cxIzq - r * 0.38)}" y="${f1(cy + r * 0.02)}" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="24" font-weight="800" fill="${C.tinta}" style="${HALO}" stroke-width="6">${escaparXml('valorTexto' in dIzq ? dIzq.valorTexto || '' : dIzq.valor !== undefined ? formatearValor(spec, dIzq.valor) : '')}</text>
    <text class="etq-der" x="${f1(cxDer + r * 0.38)}" y="${f1(cy - r * 0.18)}" text-anchor="middle" font-size="28" font-weight="900" fill="${C.tinta}" style="${HALO}" stroke-width="6">${escaparXml(dDer.etiqueta || '')}</text>
    <text class="val-der" x="${f1(cxDer + r * 0.38)}" y="${f1(cy + r * 0.02)}" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="24" font-weight="800" fill="${C.tinta}" style="${HALO}" stroke-width="6">${escaparXml('valorTexto' in dDer ? dDer.valorTexto || '' : dDer.valor !== undefined ? formatearValor(spec, dDer.valor) : '')}</text>
    <g class="grupo-ambos" opacity="0">
      <text x="${f1(cx)}" y="${f1(cy - 4)}" text-anchor="middle" font-size="26" font-weight="900" fill="${C.tinta}" style="${HALO}" stroke-width="6">${escaparXml(dAmbos.etiqueta || 'AMBOS')}</text>
      <text x="${f1(cx)}" y="${f1(cy + 30)}" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="23" font-weight="800" fill="${C.tinta}" style="${HALO}" stroke-width="6">${escaparXml('valorTexto' in dAmbos ? dAmbos.valorTexto || '' : dAmbos.valor !== undefined ? formatearValor(spec, dAmbos.valor) : '')}</text>
    </g>
  </svg>`;
  const obj = objeto(padre, html, ancho, alto, { sombra: 7 });
  obj.tipo = 'venn';
  const circulos = [obj.el.querySelector('.circ-izq'), obj.el.querySelector('.circ-der')];
  const lenteEl = obj.el.querySelector('.lente');
  const grupoAmbos = obj.el.querySelector('.grupo-ambos');
  const textos = [
    [obj.el.querySelector('.etq-izq'), obj.el.querySelector('.val-izq')],
    [obj.el.querySelector('.etq-der'), obj.el.querySelector('.val-der')],
  ];
  obj.actualizar = (p, { foco = -1, tSeg = 0 } = {}) => {
    const qs = [tramo(p, 0.05, 0.5, ease.out), tramo(p, 0.2, 0.65, ease.out)];
    circulos[0].setAttribute('cx', f1(mezcla(cxIzq - r * 1.2, cxIzq, qs[0])));
    circulos[1].setAttribute('cx', f1(mezcla(cxDer + r * 1.2, cxDer, qs[1])));
    circulos.forEach((c, i) => c.setAttribute('fill-opacity', String(0.5 * factorFoco(foco, i))));
    textos.forEach(([etq, val], i) => {
      const op = String(lim(qs[i]) * factorFoco(foco, i));
      etq.setAttribute('opacity', op);
      val.setAttribute('opacity', op);
    });
    const qAmbos = tramo(p, 0.45, 0.78, ease.back);
    const respiro = p >= 0.98 ? pulsoVivo(tSeg, 2) : 1;
    lenteEl.setAttribute('opacity', String(lim(qAmbos) * factorFoco(foco, 2)));
    lenteEl.setAttribute(
      'transform',
      `translate(${f1(cx)} ${f1(cy)}) scale(${f1(Math.max(0.01, qAmbos * respiro))}) translate(${f1(-cx)} ${f1(-cy)})`
    );
    grupoAmbos.setAttribute('opacity', String(lim(qAmbos) * factorFoco(foco, 2)));
  };
  return obj;
}

/**
 * Embudo: la primera cifra es el total y cada corte deja solo una parte.
 * spec.datos: [{ etiqueta, valor }] en orden descendente.
 */
export function crearEmbudo(padre, spec = {}) {
  const datos = datosDe(spec);
  if (!datos.length) return crearVacio(padre, spec);
  const ancho = aNumero(spec.ancho, 600);
  const alto = aNumero(spec.alto, 460);
  const cx = ancho / 2;
  const yIni = 78;
  const yFin = alto - 52;
  const banda = (yFin - yIni) / datos.length;
  const maximo = Math.max(1, ...datos.map((d) => Math.abs(aNumero(d.valor))));
  const semis = datos.map((d, i) => {
    const sup = (ancho * 0.44 * Math.abs(aNumero(d.valor))) / maximo;
    const infValor = i + 1 < datos.length ? Math.abs(aNumero(datos[i + 1].valor)) : Math.abs(aNumero(d.valor)) * 0.72;
    const inf = (ancho * 0.44 * infValor) / maximo;
    return { sup, inf };
  });
  const tiras = datos
    .map((d, i) => {
      const ySup = yIni + i * banda + 3;
      const yInf = ySup + banda - 7;
      const texto = `${d.etiqueta || ''} · ${valorVisible(spec, d)}`;
      // Etiqueta siempre centrada con halo blanco: en las tiras estrechas desborda
      // sobre la tarjeta pero sigue legible (nunca se sale a un lateral).
      const fsEtq = Math.max(18, Math.min(27, Math.floor((semis[i].sup * 2 - 20) / Math.max(1, texto.length * 0.6))));
      return `<polygon class="tira-${i}" points="" fill="${colorEn(spec, i)}" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
        <text class="etq-${i}" x="${f1(cx)}" y="${f1((ySup + yInf) / 2 + fsEtq * 0.38)}" text-anchor="middle" font-size="${fsEtq}" font-weight="900" fill="${C.tinta}" style="${HALO}" stroke-width="7">${escaparXml(texto)}</text>`;
    })
    .join('');
  const html = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" style="display:block;overflow:visible;font-family:${FUENTE}">
    ${cabeceraSvg(spec, ancho, alto)}${tiras}
  </svg>`;
  const obj = objeto(padre, html, ancho, alto, { sombra: 7 });
  obj.tipo = 'embudo';
  const poligonos = datos.map((_, i) => obj.el.querySelector(`.tira-${i}`));
  const etiquetas = datos.map((_, i) => obj.el.querySelector(`.etq-${i}`));
  obj.actualizar = (p, { foco = -1, tSeg = 0 } = {}) => {
    void tSeg;
    datos.forEach((_, i) => {
      const q = progresoDato(p, i, datos.length);
      const ySup = yIni + i * banda + 3;
      const yInf = ySup + banda - 7;
      const sSup = semis[i].sup * q;
      const sInf = semis[i].inf * q;
      // La tira crece hacia abajo desde su borde superior (nunca una línea fina a alto completo).
      const yInfQ = mezcla(ySup, yInf, q);
      poligonos[i].setAttribute(
        'points',
        `${f1(cx - sSup)},${f1(ySup)} ${f1(cx + sSup)},${f1(ySup)} ${f1(cx + sInf)},${f1(yInfQ)} ${f1(cx - sInf)},${f1(yInfQ)}`
      );
      poligonos[i].setAttribute('opacity', String(factorFoco(foco, i)));
      etiquetas[i].setAttribute('opacity', String(lim(q) * factorFoco(foco, i)));
    });
  };
  return obj;
}

/**
 * Cascada (waterfall): cada dato suma o resta sobre el nivel anterior.
 * Un dato con `esTotal: true` se dibuja desde cero hasta su valor (barra de cierre).
 */
export function crearCascada(padre, spec = {}) {
  const datos = datosDe(spec);
  if (!datos.length) return crearVacio(padre, spec);
  const ancho = aNumero(spec.ancho, 600);
  const alto = aNumero(spec.alto, 460);
  const xIni = 58;
  const plotW = ancho - 116;
  const yBase = alto - 104;
  const yTecho = 86;
  const internos = [];
  let nivel = 0;
  datos.forEach((d, i) => {
    const valor = aNumero(d.valor);
    const nIni = d.esTotal ? 0 : nivel;
    const nFin = d.esTotal ? valor : nivel + valor;
    internos.push({ dato: d, valor, nivelIni: nIni, nivelFin: nFin, nivelPrevio: nivel, esTotal: Boolean(d.esTotal) });
    if (!d.esTotal) nivel = nFin;
  });
  const valoresNivel = [0, ...internos.flatMap((d) => [d.nivelIni, d.nivelFin])];
  let minV = Math.min(...valoresNivel);
  let maxV = Math.max(...valoresNivel);
  if (maxV - minV < 1) maxV = minV + 1;
  const margen = (maxV - minV) * 0.12;
  minV -= margen;
  maxV += margen;
  const yDe = (v) => yBase - ((v - minV) / (maxV - minV)) * (yBase - yTecho);
  const slot = plotW / datos.length;
  const barW = Math.min(108, slot * 0.62);
  const barras = internos
    .map((d, i) => {
      const x = xIni + i * slot + (slot - barW) / 2;
      const altoFinal = Math.abs(yDe(d.nivelFin) - yDe(d.nivelIni));
      const conector = i > 0
        ? `<line class="con-${i}" x1="${f1(xIni + (i - 1) * slot + (slot - barW) / 2 + barW)}" y1="${f1(yDe(d.nivelPrevio))}" x2="${f1(x)}" y2="${f1(yDe(d.nivelPrevio))}" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="8 6" opacity="0"/>`
        : '';
      const largoEtq = String(d.dato.etiqueta || '').length;
      const fsPorLargo = largoEtq > 11 ? 18 : largoEtq > 9 ? 21 : 24;
      const fsPorSlot = Math.floor((slot * 0.95) / Math.max(1, largoEtq * 0.6));
      const fsEtq = Math.max(15, Math.min(fsPorLargo, fsPorSlot));
      return `${conector}
        <rect class="barra-${i}" x="${f1(x)}" y="${f1(yBase)}" width="${f1(barW)}" height="0" rx="10" fill="${colorEn(spec, i)}" stroke="${C.tinta}" stroke-width="5"/>
        <text class="val-${i}" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="24" font-weight="800" fill="${C.tinta}" style="${HALO}" stroke-width="6"></text>
        <text class="etq-${i}" x="${f1(x + barW / 2)}" y="${yBase + 36}" text-anchor="middle" font-size="${fsEtq}" font-weight="800" fill="${C.tinta}">${escaparXml(d.dato.etiqueta || '')}</text>`;
    })
    .join('');
  const html = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" style="display:block;overflow:visible;font-family:${FUENTE}">
    ${cabeceraSvg(spec, ancho, alto)}
    <line x1="${xIni - 14}" y1="${f1(yDe(0))}" x2="${f1(xIni + plotW + 14)}" y2="${f1(yDe(0))}" stroke="${C.tinta}" stroke-width="4" stroke-dasharray="12 8" opacity="0.4"/>
    ${barras}
  </svg>`;
  const obj = objeto(padre, html, ancho, alto, { sombra: 7 });
  obj.tipo = 'cascada';
  const rects = datos.map((_, i) => obj.el.querySelector(`.barra-${i}`));
  const vals = datos.map((_, i) => obj.el.querySelector(`.val-${i}`));
  const conectores = datos.map((_, i) => obj.el.querySelector(`.con-${i}`));
  const etiquetas = datos.map((_, i) => obj.el.querySelector(`.etq-${i}`));
  obj.actualizar = (p, { foco = -1, tSeg = 0 } = {}) => {
    void tSeg;
    internos.forEach((d, i) => {
      const q = progresoDato(p, i, datos.length);
      const nivelActual = mezcla(d.nivelIni, d.nivelFin, q);
      const yN = yDe(nivelActual);
      const y0 = yDe(d.nivelIni);
      const x = xIni + i * slot + (slot - barW) / 2;
      rects[i].setAttribute('y', f1(Math.min(y0, yN)));
      rects[i].setAttribute('height', f1(Math.max(0, Math.abs(yN - y0))));
      rects[i].setAttribute('opacity', String(factorFoco(foco, i)));
      const sube = d.nivelFin >= d.nivelIni;
      vals[i].setAttribute('x', f1(x + barW / 2));
      vals[i].setAttribute('y', f1(sube ? yN - 12 : yN + 34));
      vals[i].textContent = d.esTotal
        ? formatearValor(spec, d.valor)
        : formatearValor(spec, d.valor, { conSigno: i > 0 });
      vals[i].setAttribute('opacity', String(lim(q) * factorFoco(foco, i)));
      etiquetas[i].setAttribute('opacity', String(lim(q) * factorFoco(foco, i)));
      if (conectores[i]) conectores[i].setAttribute('opacity', String(lim(q) * factorFoco(foco, i) * 0.85));
    });
  };
  return obj;
}

/**
 * Pendiente antes → después: cada dato conecta su valor inicial con el final.
 * spec.datos: [{ etiqueta, desde, hasta, color? }]; ejes con `etiquetaDesde`/`etiquetaHasta`.
 */
export function crearPendiente(padre, spec = {}) {
  const datos = datosDe(spec);
  if (!datos.length) return crearVacio(padre, spec);
  const ancho = aNumero(spec.ancho, 600);
  const alto = aNumero(spec.alto, 460);
  const x0 = aNumero(spec.x0, ancho * 0.27);
  const x1 = aNumero(spec.x1, ancho * 0.73);
  const yTecho = 104;
  const yBase = alto - 96;
  const todos = datos.flatMap((d) => [aNumero(d.desde), aNumero(d.hasta)]);
  let minV = Math.min(...todos);
  let maxV = Math.max(...todos);
  if (maxV - minV < 1) maxV = minV + 1;
  const margen = (maxV - minV) * 0.18;
  minV -= margen;
  maxV += margen;
  const yDe = (v) => yBase - ((v - minV) / (maxV - minV)) * (yBase - yTecho);
  const colorDeDato = (d, i) => {
    if (d.color) return d.color;
    if (spec.colorDinamico === false) return colorEn(spec, i);
    const dif = aNumero(d.hasta) - aNumero(d.desde);
    return dif > 0 ? C.verde : dif < 0 ? C.rojo : C.violeta;
  };
  const lineas = datos
    .map((d, i) => {
      const col = colorDeDato(d, i);
      const yD = yDe(aNumero(d.desde));
      const yH = yDe(aNumero(d.hasta));
      const yMid = (yD + yH) / 2;
      return `<g class="serie-${i}">
        <line class="trazo-${i}" x1="${f1(x0)}" y1="${f1(yD)}" x2="${f1(x1)}" y2="${f1(yH)}" stroke="${col}" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
        <circle class="punto-ini-${i}" cx="${f1(x0)}" cy="${f1(yD)}" r="0" fill="${col}" stroke="${C.tinta}" stroke-width="5"/>
        <circle class="punto-fin-${i}" cx="${f1(x1)}" cy="${f1(yH)}" r="0" fill="${col}" stroke="${C.tinta}" stroke-width="5"/>
        <text class="vd-${i}" x="${f1(x0 - 24)}" y="${f1(yD + 10)}" text-anchor="end" font-family="${FUENTE_MONO}" font-size="26" font-weight="800" fill="${C.tinta}" opacity="0">${escaparXml(valorVisible(spec, { valor: d.desde, valorTexto: d.desdeTexto }))}</text>
        <text class="vh-${i}" x="${f1(x1 + 24)}" y="${f1(yH + 10)}" text-anchor="start" font-family="${FUENTE_MONO}" font-size="26" font-weight="800" fill="${C.tinta}" opacity="0">${escaparXml(valorVisible(spec, { valor: d.hasta, valorTexto: d.hastaTexto }))}</text>
        <text class="etq-${i}" x="${f1((x0 + x1) / 2)}" y="${f1(yMid - 18)}" text-anchor="middle" font-size="23" font-weight="900" fill="${C.tinta}" style="${HALO}" stroke-width="6" opacity="0">${escaparXml(d.etiqueta || '')}</text>
      </g>`;
    })
    .join('');
  const html = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" style="display:block;overflow:visible;font-family:${FUENTE}">
    ${cabeceraSvg(spec, ancho, alto)}
    <line x1="${f1(x0 - 44)}" y1="${f1(yBase + 22)}" x2="${f1(x1 + 44)}" y2="${f1(yBase + 22)}" stroke="#94A3B8" stroke-width="4" stroke-dasharray="12 9"/>
    <line x1="${f1(x0)}" y1="${yTecho - 14}" x2="${f1(x0)}" y2="${f1(yBase + 22)}" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>
    <line x1="${f1(x1)}" y1="${yTecho - 14}" x2="${f1(x1)}" y2="${f1(yBase + 22)}" stroke="${C.tinta}" stroke-width="6" stroke-linecap="round"/>
    <text x="${f1(x0)}" y="${yTecho - 28}" text-anchor="middle" font-size="25" font-weight="900" letter-spacing="2" fill="${C.tinta}">${escaparXml(spec.etiquetaDesde || 'ANTES')}</text>
    <text x="${f1(x1)}" y="${yTecho - 28}" text-anchor="middle" font-size="25" font-weight="900" letter-spacing="2" fill="${C.tinta}">${escaparXml(spec.etiquetaHasta || 'DESPUÉS')}</text>
    ${lineas}
  </svg>`;
  const obj = objeto(padre, html, ancho, alto, { sombra: 7 });
  obj.tipo = 'pendiente';
  const trazos = datos.map((_, i) => obj.el.querySelector(`.trazo-${i}`));
  const puntosIni = datos.map((_, i) => obj.el.querySelector(`.punto-ini-${i}`));
  const puntosFin = datos.map((_, i) => obj.el.querySelector(`.punto-fin-${i}`));
  const textos = datos.map((_, i) => [
    obj.el.querySelector(`.vd-${i}`),
    obj.el.querySelector(`.vh-${i}`),
    obj.el.querySelector(`.etq-${i}`),
  ]);
  obj.actualizar = (p, { foco = -1, tSeg = 0 } = {}) => {
    datos.forEach((_, i) => {
      const q = progresoDato(p, i, datos.length);
      const respiro = q >= 0.99 ? pulsoVivo(tSeg, i) : 1;
      trazos[i].setAttribute('stroke-dashoffset', f1(100 * (1 - q)));
      trazos[i].setAttribute('opacity', String(factorFoco(foco, i)));
      puntosIni[i].setAttribute('r', f1(14 * q));
      puntosFin[i].setAttribute('r', f1(14 * q * respiro));
      textos[i].forEach((el) => el.setAttribute('opacity', String(lim(q) * factorFoco(foco, i))));
    });
  };
  return obj;
}

/**
 * Línea de tiempo horizontal con hitos alternados arriba/abajo.
 * spec.datos: [{ fecha, etiqueta }] en orden cronológico.
 */
export function crearLineaTiempo(padre, spec = {}) {
  const datos = datosDe(spec);
  if (!datos.length) return crearVacio(padre, spec);
  const ancho = aNumero(spec.ancho, 600);
  const alto = aNumero(spec.alto, 400);
  const xIni = 64;
  const xFin = ancho - 64;
  const yLinea = alto / 2;
  const xDe = (i) => (datos.length === 1 ? ancho / 2 : xIni + ((xFin - xIni) * i) / (datos.length - 1));
  const hitos = datos
    .map((d, i) => {
      const arriba = i % 2 === 0;
      const x = Math.min(ancho - 84, Math.max(84, xDe(i)));
      // El texto se clampa más adentro que el nodo: las etiquetas de los extremos
      // quedan completas dentro de la tarjeta.
      const xTxt = Math.min(ancho - 108, Math.max(108, x));
      const yFecha = arriba ? yLinea - 62 : yLinea + 66;
      const yEtq = arriba ? yLinea - 96 : yLinea + 100;
      return `<g class="hito-${i}" opacity="0">
        <line x1="${f1(x)}" y1="${f1(yLinea)}" x2="${f1(x)}" y2="${f1(arriba ? yLinea - 38 : yLinea + 38)}" stroke="${C.tinta}" stroke-width="4" stroke-dasharray="7 6"/>
        <text x="${f1(xTxt)}" y="${f1(yFecha)}" text-anchor="middle" font-family="${FUENTE_MONO}" font-size="27" font-weight="800" fill="${colorEn(spec, i)}" style="${HALO}" stroke-width="7">${escaparXml(d.fecha || d.etiqueta || '')}</text>
        <text x="${f1(xTxt)}" y="${f1(yEtq)}" text-anchor="middle" font-size="22" font-weight="900" fill="${C.tinta}" style="${HALO}" stroke-width="6">${escaparXml(d.etiqueta || '')}</text>
      </g>`;
    })
    .join('');
  const html = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" style="display:block;overflow:visible;font-family:${FUENTE}">
    ${cabeceraSvg(spec, ancho, alto)}
    <line class="riel" x1="${xIni}" y1="${f1(yLinea)}" x2="${xFin}" y2="${f1(yLinea)}" stroke="${C.tinta}" stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
    ${hitos}
    ${datos
      .map((_, i) => `<circle class="nodo-${i}" cx="${f1(xDe(i))}" cy="${f1(yLinea)}" r="0" fill="${colorEn(spec, i)}" stroke="${C.tinta}" stroke-width="5"/>`)
      .join('')}
  </svg>`;
  const obj = objeto(padre, html, ancho, alto, { sombra: 7 });
  obj.tipo = 'lineaTiempo';
  const riel = obj.el.querySelector('.riel');
  const grupos = datos.map((_, i) => obj.el.querySelector(`.hito-${i}`));
  const nodos = datos.map((_, i) => obj.el.querySelector(`.nodo-${i}`));
  obj.actualizar = (p, { foco = -1, tSeg = 0 } = {}) => {
    riel.setAttribute('stroke-dashoffset', f1(100 * (1 - lim(p))));
    datos.forEach((_, i) => {
      const q = tramo(p, 0.06 + (0.62 * i) / Math.max(1, datos.length - 1 || 1), 0.98, ease.back);
      const respiro = q >= 0.99 ? pulsoVivo(tSeg, i + 4) : 1;
      nodos[i].setAttribute('r', f1(17 * Math.max(0, q) * respiro));
      nodos[i].setAttribute('opacity', String(factorFoco(foco, i)));
      grupos[i].setAttribute('opacity', String(lim(q) * factorFoco(foco, i)));
    });
  };
  return obj;
}

/** Catálogo de gráficos etiquetado por la frase que se dice en la narración. */
export const CATALOGO_GRAFICOS = [
  { tipo: 'venn', frase: 'dos cosas se superponen o coinciden en algo', palabras: ['superpon', 'coincid', 'en comun', 'ambos', 'a la vez'] },
  { tipo: 'embudo', frase: 'de un total solo queda una parte', palabras: ['solo quedan', 'solo queda', 'de cada', 'embudo', 'filtr'] },
  { tipo: 'cascada', frase: 'un total se descompone en partes que suman o restan', palabras: ['descompone', 'desglose', 'suma', 'resta', 'parte por parte', 'se va en'] },
  { tipo: 'pendiente', frase: 'antes y después: algo subió o bajó', palabras: ['antes', 'despues', 'subio', 'bajo', 'paso de'] },
  { tipo: 'lineaTiempo', frase: 'orden cronológico de hechos', palabras: ['primero', 'luego', 'historia', 'cronolog', 'en el ano'] },
];

/**
 * Sugiere el tipo de gráfico para una frase del guion (determinista, sin IA).
 * Devuelve `{ tipo, frase }` del catálogo o `null` si ninguna palabra gatillo calza.
 */
export function sugerirGrafico(texto) {
  const limpio = ` ${normalizarTexto(texto)} `;
  for (const entrada of CATALOGO_GRAFICOS) {
    if (entrada.tipo === 'lineaTiempo' && /\b(19|20)\d{2}\b/.test(limpio)) return { tipo: entrada.tipo, frase: entrada.frase };
    if (entrada.palabras.some((palabra) => limpio.includes(normalizarTexto(palabra)))) {
      return { tipo: entrada.tipo, frase: entrada.frase };
    }
  }
  return null;
}

const FABRICAS = {
  venn: crearVenn,
  embudo: crearEmbudo,
  cascada: crearCascada,
  pendiente: crearPendiente,
  lineatiempo: crearLineaTiempo,
};
const ALIAS = { waterfall: 'cascada', slope: 'pendiente', timeline: 'lineatiempo' };

/**
 * Despachador declarativo: `crearGrafico(padre, { tipo, titulo, fuente, formato, datos, colores? })`.
 * Tipos: 'venn' | 'embudo' | 'cascada' | 'pendiente' | 'lineaTiempo'.
 * El objeto devuelto conserva `poner()` de Papel 2D y suma `actualizar(p, { foco, tSeg })`.
 */
export function crearGrafico(padre, spec = {}) {
  const clave = normalizarTexto(spec.tipo).replaceAll(' ', '');
  const tipo = ALIAS[clave] || clave;
  const fabrica = FABRICAS[tipo];
  if (!fabrica) {
    throw new Error(`Tipo de gráfico no soportado: "${spec.tipo || '(vacío)'}". Opciones: venn, embudo, cascada, pendiente, lineaTiempo.`);
  }
  return fabrica(padre, spec);
}
