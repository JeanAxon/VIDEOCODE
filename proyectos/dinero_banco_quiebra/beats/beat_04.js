// Beat 04 — «LA PUERTA CERRADA» · Acto 1 Noticia (crema).
import {
  armarBeat, C, objeto, FUENTE, poblarFondoPapel, crearAnillo, ease, tramo, mezcla, lim,
} from '../utileria/quiebra.js';
import {
  crearEdificioArticulado, crearCadenaBloqueo, crearSelloRojo, montarDonCarlos,
} from '../utileria/componentesBanco.js';

/** Grieta roja + rayo de quiebra que parte el edificio de arriba abajo. 260×320. */
function crearGrietaRayo(padre) {
  const html = `<svg width="260" height="320" viewBox="0 0 260 320" style="display:block;overflow:visible">
    <!-- Grieta principal con contorno tinta y centro rojo -->
    <path class="gr-tinta" d="M138 36 L112 96 L148 144 L106 204 L142 256 L118 308"
      fill="none" stroke="${C.tinta}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"
      stroke-dasharray="360" stroke-dashoffset="360"/>
    <path class="gr-roja" d="M138 36 L112 96 L148 144 L106 204 L142 256 L118 308"
      fill="none" stroke="${C.rojo}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"
      stroke-dasharray="360" stroke-dashoffset="360"/>
    <!-- Rayo de impacto en la cima -->
    <polygon class="rayo" points="168,4 114,68 148,68 118,128 190,54 152,54"
      fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="6" stroke-linejoin="round" opacity="0"/>
  </svg>`;
  const obj = objeto(padre, html, 260, 320, { sombra: 0 });
  const grT = obj.el.querySelector('.gr-tinta');
  const grR = obj.el.querySelector('.gr-roja');
  const rayo = obj.el.querySelector('.rayo');
  obj.partir = (q, pulsoRayo = 0) => {
    const p = lim(q);
    const off = (360 * (1 - p)).toFixed(1);
    if (grT) grT.setAttribute('stroke-dashoffset', off);
    if (grR) grR.setAttribute('stroke-dashoffset', off);
    if (rayo) {
      rayo.style.opacity = p > 0.05 ? String(lim(p * 1.4).toFixed(3)) : '0';
      rayo.setAttribute('transform', `translate(150 64) scale(${(0.85 + p * 0.15 + pulsoRayo * 0.18).toFixed(3)}) translate(-150 -64)`);
    }
  };
  return obj;
}

/** Barrera roja de seguridad vial bloqueando la entrada ("nadie puede entrar"). 420×98. */
function crearBarreraAcceso(padre) {
  const franjas = [24, 96, 168, 240, 312, 372].map((x) =>
    `<polygon points="${x},14 ${x + 28},14 ${x + 8},60 ${x - 20},60" fill="${C.rojo}"/>`
  ).join('');
  const html = `<svg width="420" height="98" viewBox="0 0 420 98" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Patas caballete -->
    <rect x="46" y="54" width="18" height="38" rx="6" fill="${C.gris}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="356" y="54" width="18" height="38" rx="6" fill="${C.gris}" stroke="${C.tinta}" stroke-width="5"/>
    <!-- Tabla rayada -->
    <rect x="12" y="12" width="396" height="50" rx="12" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="6"/>
    <g opacity="0.92">${franjas}</g>
    <rect x="12" y="12" width="396" height="50" rx="12" fill="none" stroke="${C.tinta}" stroke-width="6"/>
    <!-- Cartel central limpio sobre las rayas -->
    <rect x="86" y="16" width="248" height="42" rx="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
    <text x="210" y="46" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">NO SE ENTRA</text>
  </svg>`;
  return objeto(padre, html, 420, 98, { sombra: 7 });
}

/** Tarjeta bancaria tachada "SIN RETIROS" ("retirar nada"). 316×170. */
function crearTarjetaSinRetiros(padre) {
  const html = `<svg width="316" height="170" viewBox="0 0 316 170" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="300" height="154" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
    <!-- Icono tarjeta bancaria + prohibido a la izquierda (x: 24..128) -->
    <rect x="28" y="48" width="96" height="68" rx="12" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="5"/>
    <rect x="28" y="62" width="96" height="16" fill="${C.azul}"/>
    <rect x="40" y="88" width="24" height="16" rx="4" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3"/>
    <!-- Círculo rojo de prohibición sobre la tarjeta -->
    <circle cx="76" cy="82" r="44" fill="none" stroke="${C.tinta}" stroke-width="14"/>
    <circle cx="76" cy="82" r="44" fill="none" stroke="${C.rojo}" stroke-width="8"/>
    <line x1="46" y1="52" x2="106" y2="112" stroke="${C.tinta}" stroke-width="14" stroke-linecap="round"/>
    <line x1="46" y1="52" x2="106" y2="112" stroke="${C.rojo}" stroke-width="8" stroke-linecap="round"/>
    <!-- Texto a la derecha (x: 148..296, margen >= 20px) -->
    <text x="218" y="76" text-anchor="middle" font-weight="900" font-size="30" fill="${C.rojo}">SIN</text>
    <text x="218" y="114" text-anchor="middle" font-weight="900" font-size="28" fill="${C.tinta}">RETIROS</text>
    <rect x="156" y="128" width="124" height="10" rx="5" fill="${C.rojo}"/>
  </svg>`;
  return objeto(padre, html, 316, 170, { sombra: 8 });
}

export const beat04 = armarBeat(4, {
  fxImpacto: true,
  sacudidaFuerte: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tQuebro = palabra('quebro', 0, 4.82);
    const tNadie = palabra('nadie', 0, 5.44);
    const tRetirar = palabra('retirar', 0, 6.50);
    // Zoom-in dramático en "cerrada" + "quebró", luego zoom a la barrera y tarjeta SIN RETIROS
    const closeup = t < tNadie + 0.10
      ? { tIni: tBomba - 0.15, tFin: tNadie + 0.08, orig: [452, 555], zoom: 1.20, vuelta: true }
      : { tIni: tNadie + 0.12, tFin: duracion - 0.36, orig: [338, 595], zoom: 1.13, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tBomba, amp: 0.08 },
        { t: tQuebro, amp: 0.075 },
        { t: tRetirar, amp: 0.055 },
      ],
      sacudidas: [
        [tBomba, 0.14, 8],
        [tQuebro, 0.18, 10],
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 44, acento: C.rojo });
    const edificio = crearEdificioArticulado(capas.medio, { letrero: 'BANCO EJEMPLO' });
    const grieta = crearGrietaRayo(capas.heroe);
    const cadena = crearCadenaBloqueo(capas.heroe);
    const carlos = montarDonCarlos(capas.heroe);
    const barrera = crearBarreraAcceso(capas.heroe);
    const sello = crearSelloRojo(capas.frente, { texto: 'CERRADO', color: C.rojo });
    const sinRetiros = crearTarjetaSinRetiros(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return {
      decor, edificio, grieta, cadena, carlos, barrera, sello, sinRetiros, anillo,
    };
  },
  render(o, t, { palabra, tBomba }) {
    const tLlega = palabra('llega', 0, 1.28);
    const tAgencia = palabra('agencia', 0, 1.94);
    const tQuebro = palabra('quebro', 0, 4.82);
    const tNadie = palabra('nadie', 0, 5.44);
    const tRetirar = palabra('retirar', 0, 6.50);

    o.decor.actualizar(t);

    const qEd = tramo(t, 0.0, 0.45, ease.out);
    const qCierre = tramo(t, tBomba - 0.10, tBomba + 0.30, ease.back);
    const qQuebro = tramo(t, tQuebro - 0.08, tQuebro + 0.42, ease.out);
    const qBarrera = tramo(t, tNadie - 0.08, tNadie + 0.36, ease.back);
    const qRetiros = tramo(t, tRetirar - 0.12, tRetirar + 0.34, ease.back);

    // 1) EDIFICIO: sólido en Fase A, recibe cadena+CERRADO en "cerrada", se agrieta con rayo en "quebró",
    //    y se retrae levemente hacia arriba-der cuando entra la barrera y SIN RETIROS
    const dtQ = Math.max(0, t - tQuebro);
    const vibra = t >= tQuebro ? Math.sin(dtQ * 30) * Math.exp(-dtQ * 1.8) * 6 : 0;
    const edX = mezcla(454, 492, qBarrera) + vibra;
    const edY = mezcla(540, 506, qBarrera);
    const edS = mezcla(0.94 * qEd, 0.76, qBarrera);
    const edR = vibra * 0.4 + mezcla(0, -2.5, qQuebro);

    o.edificio.poner({ x: edX, y: edY, s: edS, r: edR });

    // Grieta + rayo superpuestos al edificio al decir "quebró"
    const pulsoRayo = t >= tQuebro ? Math.max(0, Math.sin(dtQ * 14) * Math.exp(-dtQ * 2.4)) : 0;
    o.grieta.poner({ x: edX, y: edY - 12 * edS, s: edS, r: edR, op: qQuebro });
    o.grieta.partir(qQuebro, pulsoRayo);

    // 2) DON CARLOS camina con pasos visibles hacia la agencia y frena sorprendido en "cerrada"
    const qCam = tramo(t, 0.12, tAgencia + 0.65, ease.out);
    const paso = qCam < 0.98 ? Math.abs(Math.sin(t * 10.5)) * 9 : 0;
    const giroPaso = qCam < 0.98 ? Math.sin(t * 10.5) * 4 : 0;
    const retroceso = tramo(t, tBomba, tBomba + 0.35, ease.out) * 32;
    const carX = mezcla(68, 212, qCam) - retroceso - qBarrera * 56;
    const carY = mezcla(688, 676, qBarrera) - paso;

    o.carlos.poner({ x: carX, y: carY, s: mezcla(0.84, 0.74, qBarrera), r: giroPaso * 0.4 });
    o.carlos.gesto({
      giro: t >= tBomba ? -12 : (t >= tLlega ? 5 : 0),
      senalar: t >= tBomba ? 0.85 : 0.15,
      modo: t >= tBomba ? 'alerta' : 'neutral',
    });

    // 3) FASE B en "cerrada": cadena roja + sello CERRADO sobre la puerta
    o.cadena.poner({
      x: edX,
      y: edY + 84 * edS,
      s: 0.68 * edS * qCierre,
      r: -3 + Math.sin(t * 5) * 1.8,
      op: qCierre,
    });
    o.sello.poner({
      x: edX,
      y: edY - 14 * edS + Math.sin(t * 3.8) * 3,
      s: mezcla(1.40, 0.84, qCierre) * mezcla(1, 0.78, qBarrera),
      r: -7 + Math.sin(t * 3.2) * 2,
      op: qCierre,
    });

    // 4) FASE C1 en "nadie puede entrar": barrera roja vial cayendo frente al acceso
    o.barrera.poner({
      x: 368,
      y: mezcla(810, 738, qBarrera),
      s: 0.92 * qBarrera,
      r: mezcla(-5, 0, qBarrera),
      op: qBarrera,
    });

    // 5) FASE C2 en "retirar nada": tarjeta bancaria tachada "SIN RETIROS" al plano principal izq-centro
    const dtRet = Math.max(0, t - tRetirar);
    const pulsoRet = t >= tRetirar ? 1 + 0.05 * Math.sin(dtRet * 10) * Math.exp(-dtRet * 2.5) : 1;
    o.sinRetiros.poner({
      x: 214,
      y: mezcla(405, 470, qRetiros) + Math.sin(t * 3.1) * 4,
      s: 0.88 * qRetiros * pulsoRet,
      r: -3.5 + Math.sin(t * 2.6) * 1.5,
      op: qRetiros,
    });

    o.anillo.poner(t, tBomba, { x: 454, y: 550, r0: 65, r1: 240, dur: 0.36, col: C.rojo });
  },
});
