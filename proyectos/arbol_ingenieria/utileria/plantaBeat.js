// Planta de los beats del PLANO SECUENCIA con lenguaje de COLLAGE DE PAPEL.
// Cada beat declara su escena y etapa; aquí se compone el diorama: árbol continuo,
// personaje recortado, icono, número tipográfico, pestañas y movimiento de papel.
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn,
  crearSubtitulos, camaraCapas, transicionBeat, PALETAS_ESTUDIO,
} from '@libreria/papel2d/index.js';
import {
  PALETA_COLLAGE, arbolContinuo, crearFondoCollage, crearArbolCollage, crearPersonajeCollage,
  crearNumeroCollage, crearIconoCollage, crearMedidorCollage, crearDerivaCollage, crearPulsoCollage,
  crearReglaCollage,
} from './collage.js';
import { ANCLAS } from './anclasPalabras.js';
import guion from '../guion.json';

const CREMA = PALETAS_ESTUDIO.editorial_crema;

const SECCIONES = {
  gancho: { indice: 0, icono: 'bucle', numeros: ['5', '1'], color: PALETA_COLLAGE.tomate },
  agua: { indice: 1, icono: 'agua', numeros: ['400 L', '30 m', '0 ⚡'], color: PALETA_COLLAGE.azul },
  solar: { indice: 2, icono: 'panel', numeros: ['200 mil', '25 vs 500', 'O₂'], color: PALETA_COLLAGE.amarillo },
  micelio: { indice: 3, icono: 'hongo', numeros: ['1 m³', 'km', 'alerta'], color: PALETA_COLLAGE.verde },
  aires: { indice: 4, icono: 'aire', numeros: ['×10', '0 W', 'gratis'], color: PALETA_COLLAGE.azulClaro },
  carbono: { indice: 5, icono: 'pulmon', numeros: ['1 t', '2 pers.', '100 %'], color: PALETA_COLLAGE.rosa },
  giro: { indice: 6, icono: 'cerebro', numeros: ['0', '350 M'], color: PALETA_COLLAGE.rosa },
  cierre: { indice: 7, icono: 'bucle', numeros: ['∞'], color: PALETA_COLLAGE.tomate },
};

// 7 encuadres alternos; se eligen con paso 3 para no coincidir con el ciclo de 20 del árbol.
const ENCUADRES = [
  { iconoX: 566, iconoY: 500, numeroY: 224, numTam: 128, pjX: 104, pjS: 1.0, giro: -4 },
  { iconoX: 154, iconoY: 505, numeroY: 212, numTam: 116, pjX: 594, pjS: 0.95, giro: 3 },
  { iconoX: 360, iconoY: 424, numeroY: 196, numTam: 140, pjX: 108, pjS: 0.9, giro: -2 },
  { iconoX: 570, iconoY: 668, numeroY: 232, numTam: 120, pjX: 590, pjS: 1.05, giro: 4 },
  { iconoX: 150, iconoY: 680, numeroY: 240, numTam: 132, pjX: 108, pjS: 1.0, giro: -3 },
  { iconoX: 360, iconoY: 700, numeroY: 190, numTam: 124, pjX: 600, pjS: 0.92, giro: 2 },
  { iconoX: 520, iconoY: 380, numeroY: 250, numTam: 136, pjX: 112, pjS: 1.02, giro: -5 },
];

/**
 * Crea un beat del plano secuencia en collage de papel.
 * @param {{numero:number, escena:string, etapa?:number, activos?:number, actual?:number}} cfg
 */
export function planoContinuo({ numero, escena, etapa = 0, activos = 0, actual = -1 }) {
  const id = `beat_${String(numero).padStart(2, '0')}`;
  const A = ANCLAS[id];
  const SFX = sfxEn(ANCLAS, numero);
  const seccion = SECCIONES[escena];
  if (!A) throw new Error(`Falta ANCLAS.${id}`);
  if (!seccion) throw new Error(`Escena desconocida: ${escena}`);

  const enc = ENCUADRES[(numero * 3) % ENCUADRES.length];
  const dato = seccion.numeros[Math.min(etapa, seccion.numeros.length - 1)];
  const rotulo = (guion.beats?.[numero - 1]?.titularSugerido) || '';

  function construir(esc) {
    const capas = esc.capas;
    const medio = capas.medio;
    const frente = capas.frente;
    const fondo = crearFondoCollage(capas.fondo, { tinte: escena === 'giro' ? 'cielo' : escena === 'cierre' ? 'cierre' : 'kraft' });
    const arbol = crearArbolCollage(capas.heroe, { prefijo: `a${id}`, acento: seccion.color });
    const personaje = crearPersonajeCollage(capas.heroe, { prefijo: `p${id}`, color: seccion.color });
    const icono = crearIconoCollage(capas.heroe, seccion.icono);
    const numero = crearNumeroCollage(medio, dato, { color: seccion.color, tamano: enc.numTam });
    const rotuloObj = objetoRotulo(medio, rotulo);
    const medidor = crearMedidorCollage(medio, { prefijo: `m${id}` });
    const regla = crearReglaCollage(medio, { prefijo: `r${id}`, alto: 500 });
    const regla2 = crearReglaCollage(medio, { prefijo: `r2${id}`, alto: 500 });
    const deriva = crearDerivaCollage(frente, { prefijo: `d${id}` });
    const pulso = crearPulsoCollage(frente, { prefijo: `u${id}`, color: seccion.color });
    const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, {
      colorBomba: { bg: seccion.color, fg: PALETA_COLLAGE.crema },
    });
    subtitulos.el.style.top = '188px';
    return { fondo, arbol, personaje, icono, numero, rotuloObj, medidor, regla, regla2, deriva, pulso, subtitulos };
  }

  return {
    id,
    duracion: A.duracion,
    papel2d: true,
    actualizar(ctx, tLocal, progreso) {
      const papel = obtenerPapel(ctx);
      const esc = papel.escena(numero, PALETA_COLLAGE.fondo, construir, progreso);
      const o = esc.api;
      const capas = esc.capas;
      const medio = capas.medio;
      const frente = capas.frente;
      void medio;
      void frente;

      o.fondo.poner({ x: 360, y: 640, op: 1 });

      // Permanencia del objeto: el mismo árbol de papel cruza los 20 beats.
      const pos = arbolContinuo(numero - 1, progreso);
      const protagonista = escena === 'giro' || escena === 'cierre' || escena === 'gancho';
      o.arbol.poner({ x: pos.x, y: pos.y, s: pos.s * (protagonista ? 1 : 0.9), r: enc.giro * 0.5, op: protagonista ? 1 : 0.8 });
      o.arbol.respirar(0.5 + 0.5 * Math.sin(tLocal * 1.8));
      o.arbol.balancear(tLocal * 0.18);

      o.deriva.poner({ x: 360, y: 640, op: 0.7 });
      o.deriva.mover(tLocal);
      o.pulso.poner({ x: 360, y: 640, op: 0.9 });
      o.pulso.animar(tLocal, numero * 0.11);

      const qNum = tramo(tLocal, 0.08, 0.45, ease.back);
      o.numero.poner({ x: 360, y: enc.numeroY, s: mezcla(0.85, 1, qNum), r: -2 + 4 * Math.sin(tLocal * 0.7), op: qNum });
      o.rotuloObj.poner({ x: 360, y: 104, op: tramo(tLocal, 0.05, 0.3, ease.out) });

      const qIco = tramo(tLocal, 0.2, 0.6, ease.back);
      o.icono.poner({ x: enc.iconoX, y: enc.iconoY, s: mezcla(0.86, 1, qIco) * (1 + 0.02 * Math.sin(tLocal * 2.3)), r: 6 * Math.sin(tLocal * 0.9 + numero), op: qIco });

      const qPj = tramo(tLocal, 0.15, 0.55, ease.out);
      o.personaje.poner({ x: enc.pjX, y: 806, op: qPj });
      o.personaje.pose({
        op: qPj,
        escala: enc.pjS * 0.9,
        giroIzq: 12 + 8 * Math.sin(tLocal * 2.2),
        giroDer: -64 - 12 * Math.sin(tLocal * 2.6),
        sonrisa: 0.5 + 0.3 * Math.sin(tLocal * 1.4),
        salto: Math.abs(Math.sin(tLocal * 2.4)) * 5,
      });

      o.medidor.poner({ x: 360, y: 330, op: tramo(tLocal, 0.1, 0.4, ease.out) });
      o.medidor.estado({ activos, actual });
      o.regla.poner({ x: 68, y: 600, op: tramo(tLocal, 0.1, 0.4, ease.out) });
      o.regla2.poner({ x: 652, y: 600, op: tramo(tLocal, 0.1, 0.4, ease.out) });

      o.subtitulos.poner(tLocal);
      const tGolpe = SFX.impacto_suave?.[0] ?? A.duracion * 0.5;
      camaraCapas(esc, progreso, A.duracion, {
        zoom: [1.0, 1.06],
        punch: [{ t: tGolpe, amp: 0.05 }],
      });
      transicionBeat(papel, progreso, A.duracion, {
        entra: numero === 1 ? { tipo: 'X6_INICIAL', foco: [360, 560] } : { tipo: 'NINGUNA' },
        sale: { tipo: 'NINGUNA' },
      });
    },
  };
}

/** Rótulo corto en cinta de papel. */
function objetoRotulo(padre, texto) {
  const estilo = `display:inline-block;font-family:'JetBrains Mono','Consolas',monospace;font-size:16px;font-weight:800;letter-spacing:0.14em;color:${PALETA_COLLAGE.tinta};background:${CREMA.fondos[0]};padding:6px 16px;border:2px solid rgba(34,32,27,0.35);transform:rotate(-1.5deg);box-shadow:4px 5px 0 rgba(42,33,22,0.18);`;
  return crearRotuloSync(padre, texto, estilo);
}

function crearRotuloSync(padre, texto, estilo) {
  // objeto() se importa indirectamente vía collage; usamos el DOM del padre con un div simple.
  const el = document.createElement('div');
  el.style.cssText = `position:absolute;left:0;top:0;width:560px;height:40px;display:none;align-items:center;justify-content:center;transform-origin:50% 50%;`;
  el.innerHTML = `<span style="${estilo}">${texto}</span>`;
  padre.appendChild(el);
  return {
    el,
    poner({ x = 360, y = 104, op = 1, s = 1 } = {}) {
      el.style.display = op > 0.01 ? 'flex' : 'none';
      el.style.opacity = String(op);
      el.style.transform = `translate(${(x - 280).toFixed(1)}px, ${(y - 20).toFixed(1)}px) scale(${s.toFixed(3)})`;
    },
  };
}
