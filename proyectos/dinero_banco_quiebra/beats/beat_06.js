// Beat 06 — «CONGELADO, NO PERDIDO» · Acto 2 Congelado (durazno frío).
import {
  armarBeat, C, objeto, FUENTE, FUENTE_MONO, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/quiebra.js';
import {
  crearBloqueHielo, crearTermometro,
} from '../utileria/componentesBanco.js';

/** Insignia verde "EXISTE" con check separado ("su dinero no desapareció"). 260×74. */
function crearBadgeExiste(padre) {
  const html = `<svg width="260" height="74" viewBox="0 0 260 74" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="248" height="62" rx="31" fill="${C.verdePapel}" stroke="${C.tinta}" stroke-width="6"/>
    <!-- Check verde izquierda (x: 22..68) -->
    <circle cx="45" cy="37" r="23" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
    <path d="M34 37 L42 45 L57 28" fill="none" stroke="${C.blanco}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Texto derecha (x: 84..242, margen >= 16px) -->
    <text x="160" y="47" text-anchor="middle" font-weight="900" font-size="30" fill="${C.tinta}">EXISTE</text>
  </svg>`;
  return objeto(padre, html, 260, 74, { sombra: 6 });
}

/** Ficha oficial de REGISTRO a nombre de Don Carlos con lupa con brillo animado. 360×240. */
function crearFichaRegistro(padre) {
  const html = `<svg width="360" height="240" viewBox="0 0 360 240" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="344" height="224" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
    <!-- Cabecera azul -->
    <path d="M8 30 A22 22 0 0 1 30 8 H330 A22 22 0 0 1 352 30 V66 H8 Z" fill="${C.azul}" stroke="${C.tinta}" stroke-width="7"/>
    <text x="180" y="47" text-anchor="middle" font-weight="900" font-size="25" fill="${C.blanco}">REGISTRO OFICIAL</text>
    <!-- Titular -->
    <text x="28" y="102" text-anchor="start" font-weight="900" font-size="22" fill="${C.azul}">TITULAR:</text>
    <text x="28" y="138" text-anchor="start" font-weight="900" font-size="30" fill="${C.tinta}">DON CARLOS</text>
    <line x1="28" y1="154" x2="332" y2="154" stroke="${C.azulClaro}" stroke-width="4"/>
    <!-- Saldo + sello check verde separado a la derecha -->
    <text x="28" y="196" text-anchor="start" font-weight="900" font-size="22" fill="${C.azul}">SALDO:</text>
    <text x="122" y="198" text-anchor="start" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.verde}">$12.000</text>
    <g transform="translate(304 188)">
      <circle cx="0" cy="0" r="26" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5"/>
      <path d="M-11 1 L-3 9 L12 -9" fill="none" stroke="${C.blanco}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <!-- Lupa con brillo barriendo sobre el nombre -->
    <g class="lupa" transform="translate(274 116)">
      <line x1="20" y1="20" x2="44" y2="44" stroke="${C.tinta}" stroke-width="13" stroke-linecap="round"/>
      <line x1="20" y1="20" x2="44" y2="44" stroke="${C.oro}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="28" fill="${C.hielo}" fill-opacity="0.34" stroke="${C.tinta}" stroke-width="6"/>
      <path d="M-14 -10 Q-6 -20 8 -14" fill="none" stroke="${C.blanco}" stroke-width="5" stroke-linecap="round"/>
    </g>
  </svg>`;
  const obj = objeto(padre, html, 360, 240, { sombra: 8 });
  const elLupa = obj.el.querySelector('.lupa');
  obj.barrerLupa = (q) => {
    const p = lim(q);
    if (elLupa) {
      const lx = mezcla(286, 132, Math.sin(p * Math.PI));
      const ly = mezcla(116, 126, Math.sin(p * Math.PI));
      elLupa.setAttribute('transform', `translate(${lx.toFixed(1)} ${ly.toFixed(1)})`);
    }
  };
  return obj;
}

/** Candado cerrado + icono mano frenada "NO TOCAR" ("no lo puede tocar"). 210×184. */
function crearCandadoNoTocar(padre) {
  const html = `<svg width="210" height="184" viewBox="0 0 210 184" style="display:block;overflow:visible;font-family:${FUENTE}">
    <!-- Arco del candado -->
    <g class="arco" transform="translate(0 -20)">
      <path d="M68 74 V42 A37 37 0 0 1 142 42 V74" fill="none" stroke="${C.tinta}" stroke-width="20" stroke-linecap="round"/>
      <path d="M68 74 V42 A37 37 0 0 1 142 42 V74" fill="none" stroke="${C.gris}" stroke-width="9" stroke-linecap="round"/>
    </g>
    <!-- Cuerpo del candado -->
    <rect x="26" y="70" width="158" height="106" rx="22" fill="${C.oro}" stroke="${C.tinta}" stroke-width="7"/>
    <!-- Icono mano/alto estilizado arriba del texto (y: 80..120) -->
    <circle cx="105" cy="100" r="22" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4.5"/>
    <rect x="92" y="96" width="26" height="8" rx="4" fill="${C.blanco}"/>
    <!-- Etiqueta NO TOCAR debajo del icono (y: 128..166, sin solapar) -->
    <rect x="38" y="130" width="134" height="36" rx="10" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
    <text x="105" y="156" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">NO TOCAR</text>
  </svg>`;
  const obj = objeto(padre, html, 210, 184, { sombra: 7 });
  const elArco = obj.el.querySelector('.arco');
  obj.cerrar = (q) => {
    if (elArco) elArco.setAttribute('transform', `translate(0 ${mezcla(-22, 0, lim(q)).toFixed(1)})`);
  };
  return obj;
}

/** Barra de progreso con 3 hitos numerados 1 -> 2 -> 3 ("hasta que avance el proceso"). 468×150. */
function crearBarraProceso3Hitos(padre) {
  const hitos = [
    { cx: 78, num: '1', lab: 'REGISTRO' },
    { cx: 234, num: '2', lab: 'REVISIÓN' },
    { cx: 390, num: '3', lab: 'PAGO' },
  ];
  const nodosSvg = hitos.map((h, i) => `
    <g class="hito-${i}" transform="translate(${h.cx} 82)">
      <circle class="hito-c-${i}" cx="0" cy="0" r="23" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
      <text class="hito-t-${i}" x="0" y="9" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="26" fill="${C.tinta}">${h.num}</text>
    </g>
    <text x="${h.cx}" y="132" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">${h.lab}</text>
  `).join('');

  const html = `<svg width="468" height="150" viewBox="0 0 468 150" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="8" y="8" width="452" height="134" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="7"/>
    <text x="234" y="40" text-anchor="middle" font-weight="900" font-size="23" fill="${C.azul}">AVANCE DEL PROCESO</text>
    <!-- Riel y barra animada entre nodo 1 (78) y nodo 3 (390) -->
    <rect x="78" y="75" width="312" height="14" rx="7" fill="${C.azulClaro}" stroke="${C.tinta}" stroke-width="4"/>
    <rect class="prog" x="78" y="77" width="4" height="10" rx="5" fill="${C.verde}"/>
    ${nodosSvg}
  </svg>`;
  const obj = objeto(padre, html, 468, 150, { sombra: 8 });
  const elProg = obj.el.querySelector('.prog');
  const nodos = hitos.map((h, i) => ({
    cx: h.cx,
    g: obj.el.querySelector(`.hito-${i}`),
    c: obj.el.querySelector(`.hito-c-${i}`),
    t: obj.el.querySelector(`.hito-t-${i}`),
  }));
  obj.avanzar = (q) => {
    const p = lim(q);
    if (elProg) elProg.setAttribute('width', Math.max(4, p * 312).toFixed(1));
    nodos.forEach((n, i) => {
      const umbral = i * 0.45;
      const activo = p >= umbral;
      const pop = activo ? 1 + 0.14 * Math.sin(lim((p - umbral) / 0.25) * Math.PI) : 1;
      if (n.g) n.g.setAttribute('transform', `translate(${n.cx} 82) scale(${pop.toFixed(3)})`);
      if (n.c) n.c.setAttribute('fill', activo ? (i === 2 ? C.oro : C.verde) : C.papel);
      if (n.t) n.t.setAttribute('fill', activo ? (i === 2 ? C.tinta : C.blanco) : C.tinta);
    });
  };
  return obj;
}

export const beat06 = armarBeat(6, {
  camara(t, { palabra, tBomba, duracion }) {
    const tDesap = palabra('desaparecio', 0, 1.84);
    const tReg = palabra('registrado', 0, 3.20);
    const tAvance = palabra('avance', 0, 6.18);
    const tProceso = palabra('proceso', 0, 6.58);
    // Closeup 1 sobre ficha REGISTRO OFICIAL, Closeup 2 sobre barra de proceso 1 -> 2 -> 3
    const closeup = t < tAvance - 0.16
      ? { tIni: tReg - 0.12, tFin: tBomba - 0.10, orig: [472, 492], zoom: 1.15, vuelta: true }
      : { tIni: tAvance - 0.12, tFin: duracion - 0.36, orig: [414, 678], zoom: 1.14, vuelta: true };
    return {
      closeup,
      punch: [
        { t: tDesap, amp: 0.045 },
        { t: tBomba, amp: 0.065 },
        { t: tProceso, amp: 0.05 },
      ],
    };
  },
  construir(esc) {
    const { capas } = esc;
    const decor = poblarFondoPapel(capas, { semilla: 66, acento: C.hieloOsc });
    const termo = crearTermometro(capas.medio);
    const hielo = crearBloqueHielo(capas.heroe, { roto: false });
    const badgeExiste = crearBadgeExiste(capas.frente);
    const ficha = crearFichaRegistro(capas.heroe);
    const candado = crearCandadoNoTocar(capas.frente);
    const barraProceso = crearBarraProceso3Hitos(capas.heroe);
    const anillo = crearAnillo(capas.frente, { color: C.hieloOsc, grosor: 7 });
    return {
      decor, termo, hielo, badgeExiste, ficha, candado, barraProceso, anillo,
    };
  },
  render(o, t, { palabra, tBomba, duracion }) {
    const tDesap = palabra('desaparecio', 0, 1.84);
    const tReg = palabra('registrado', 0, 3.20);
    const tNombre = palabra('nombre', 0, 3.88);
    const tAvance = palabra('avance', 0, 6.18);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.0, 0.45, ease.out);
    const qExiste = tramo(t, tDesap - 0.18, tDesap + 0.28, ease.back);
    const qReg = tramo(t, tReg - 0.14, tReg + 0.38, ease.inOut);
    const qLupa = tramo(t, tNombre - 0.15, tNombre + 0.95, ease.inOut);
    const qTocar = tramo(t, tBomba - 0.14, tBomba + 0.30, ease.back);
    const qAvance = tramo(t, tAvance - 0.14, tAvance + 0.34, ease.back);
    const qProgreso = tramo(t, tAvance, duracion - 0.40, ease.inOut);

    // 1) BLOQUE DE HIELO CON $: protagoniza Fase A en el centro y se desplaza a la izq al entrar el registro
    const dtB = Math.max(0, t - tBomba);
    const golpeHielo = t >= tBomba ? 1 + 0.08 * Math.sin(dtB * 12) * Math.exp(-dtB * 2.5) : 1;
    const hieX = mezcla(360, 184, qReg);
    const hieY = mezcla(mezcla(518, 494, qReg), 464, qAvance) + Math.sin(t * 2.4) * 4;
    const hieS = mezcla(mezcla(0.92 * qEnt, 0.62, qReg), 0.56, qAvance) * golpeHielo;

    o.hielo.poner({
      x: hieX,
      y: hieY,
      s: hieS,
      r: Math.sin(t * 1.9) * 2.2,
      op: 0.90 + 0.08 * Math.sin(t * 4.5),
    });

    // Termómetro en Fase A (se retira limpio al entrar la ficha de registro)
    const opTermo = qEnt * (1 - qReg);
    const nivelFrio = 0.85 - 0.60 * tramo(t, 0.25, tReg, ease.out) + 0.06 * Math.sin(t * 5);
    o.termo.poner({ x: 584, y: 522, s: 0.80 * opTermo, op: opTermo });
    o.termo.nivel(nivelFrio, C.hieloOsc);

    // Check verde EXISTE debajo del hielo en "no desapareció" (se oculta al entrar la barra de proceso)
    const opExiste = qExiste * (1 - qReg * 0.98);
    o.badgeExiste.poner({
      x: 360,
      y: mezcla(740, 704, qExiste) + Math.sin(t * 3.5) * 4,
      s: 1.0 * opExiste,
      op: opExiste,
    });

    // 2) FICHA OFICIAL DE REGISTRO ("Está registrado a su nombre") + lupa barriendo
    const ficY = mezcla(504, 474, qAvance) + Math.sin(t * 2.2 + 0.8) * 3.5;
    const ficS = mezcla(0.94, 0.86, qAvance) * qReg;
    o.ficha.poner({
      x: mezcla(620, 482, ease.out(qReg)),
      y: ficY,
      s: ficS,
      r: mezcla(4, -1.2, qReg),
      op: qReg,
    });
    o.ficha.barrerLupa(qLupa);

    // 3) CANDADO + MANO FRENADA "NO TOCAR" sobre el hielo en "no lo puede tocar"
    o.candado.poner({
      x: hieX + 18,
      y: hieY + 26,
      s: mezcla(0.92, 0.82, qAvance) * qTocar,
      r: -4 + Math.sin(t * 4.5) * 2,
      op: qTocar,
    });
    o.candado.cerrar(tramo(t, tBomba, tBomba + 0.26, ease.back));

    // 4) BARRA DE PROGRESO CON 3 HITOS 1 -> 2 -> 3 ("hasta que avance el proceso")
    o.barraProceso.poner({
      x: 416,
      y: mezcla(788, 702, qAvance),
      s: 0.96 * qAvance,
      op: qAvance,
    });
    o.barraProceso.avanzar(qProgreso);

    o.anillo.poner(t, tBomba, { x: hieX, y: hieY, r0: 50, r1: 210, dur: 0.36, col: C.hieloOsc });
  },
});
