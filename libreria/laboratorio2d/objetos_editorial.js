// Objetos héroe 2.5D editoriales (@libreria/laboratorio2d/objetos_editorial.js).
// Lenguaje visual propio de VIDEOCODE calibrado sobre Stupy Doo:
//   - volumen 2.5D extruido (planos laterales y bajos en tono profundo)
//   - sombreado en semitono (halftone fino/medio) recortado a la silueta real
//   - filetes finos editoriales (1.5-2.4 px), arcos especulares crema (#F7F5EF) y rim-light sutil
//   - microdetalle estructural (biseles, remaches, reflejos de vidrio, vetas, mechones, oleaje)
// Todo es determinista y en español.
import {
  LAB,
  acento,
  asegurarDefsStupy,
  ease,
  lim,
  mezcla,
  nuevoId,
  svgEl,
} from './estilo.js';

/** Crea un clipPath a partir de un `d` (path) y devuelve su id. */
function clipForma(g, d) {
  const id = nuevoId('cliped');
  const defs = svgEl('defs', {}, g);
  const cp = svgEl('clipPath', { id }, defs);
  svgEl('path', { d }, cp);
  return `url(#${id})`;
}

/** Sombra de contacto sobria compartida (el director añade además el platillo halftone). */
function tramasDe(g, kit) {
  const st = asegurarDefsStupy(g.ownerSVGElement);
  return {
    trama: st.sombra !== 'none' ? st.sombra : kit.trama,
    fina: st.fina !== 'none' ? st.fina : kit.trama,
    luz: st.luz !== 'none' ? st.luz : kit.tramaClara,
  };
}

/** 1. AUTO — Cupé deportivo 2.5D con pasos de rueda, rines con disco de freno, reflejos y escape. */
function auto(g, kit, op) {
  const c = acento(op.acento || 'naranja');
  const tr = tramasDe(g, kit);
  const chasis = svgEl('g', {}, g);

  // Estelas aerodinámicas y nubes de escape en halftone (detrás)
  const estelas = [-44, -14, 16].map((y, i) =>
    svgEl('line', {
      x1: -238, y1: y, x2: -178 - i * 12, y2: y,
      stroke: LAB.lima, 'stroke-width': 3.5 - i * 0.5, 'stroke-linecap': 'round', opacity: '0',
    }, chasis)
  );
  const humos = [0, 1, 2].map((i) =>
    svgEl('circle', {
      cx: -195 - i * 22, cy: 46 - i * 10, r: 9 + i * 5,
      fill: LAB.blanco, opacity: '0',
    }, chasis)
  );

  // Haz de faro volumétrico (doble cono suave)
  const hazExt = svgEl('polygon', { points: '188,-6 290,-48 290,54 188,16', fill: LAB.lima, opacity: '0.09' }, chasis);
  const hazInt = svgEl('polygon', { points: '188,-2 260,-22 260,30 188,12', fill: LAB.blanco, opacity: '0.14' }, chasis);

  // Extrusión 2.5D trasera/inferior del chasis (da grosor de 3/4)
  svgEl('path', {
    d: 'M -178 44 L -172 -14 Q -166 -38 -134 -42 L -82 -48 L -38 -108 Q -24 -122 4 -122 L 72 -122 Q 102 -122 122 -94 L 160 -40 L 190 -24 Q 204 -14 204 12 L 204 46 Q 204 66 182 66 L -160 66 Q -178 66 -178 44 Z',
    fill: c.oscuro, transform: 'translate(-10 8)',
  }, chasis);

  // Silueta principal de carrocería
  const dCuerpo = 'M -176 42 L -168 -14 Q -162 -36 -132 -40 L -80 -46 L -36 -106 Q -22 -120 4 -120 L 70 -120 Q 98 -120 118 -92 L 154 -38 L 184 -22 Q 198 -12 198 12 L 198 44 Q 198 62 178 62 L -158 62 Q -176 62 -176 42 Z';
  const clipC = clipForma(chasis, dCuerpo);
  svgEl('path', { d: dCuerpo, fill: c.base }, chasis);

  // Sombreado esculpido dentro de la carrocería (zona baja + faldón en halftone)
  const sombC = svgEl('g', { 'clip-path': clipC }, chasis);
  svgEl('path', { d: 'M -190 12 Q 0 26 210 6 L 210 76 H -190 Z', fill: c.oscuro, opacity: '0.52' }, sombC);
  svgEl('path', { d: 'M -190 16 Q -10 34 210 12 L 210 76 H -190 Z', fill: tr.fina, opacity: '0.85' }, sombC);
  // Banda especular crema a lo largo del hombro superior (brillo de pintura)
  svgEl('path', { d: 'M -154 -22 Q -95 -36 -76 -38 M -24 -110 H 68 Q 92 -110 110 -88 M 152 -28 L 182 -14', fill: 'none', stroke: LAB.blanco, 'stroke-width': 4, 'stroke-linecap': 'round', opacity: '0.55' }, sombC);
  // Línea de cintura y costura de puerta
  svgEl('path', { d: 'M -158 2 Q 10 -6 176 0', fill: 'none', stroke: LAB.tinta, 'stroke-width': 2, opacity: '0.35' }, sombC);
  svgEl('path', { d: 'M 26 -38 V 52 M -56 -34 Q -62 12 -52 52', fill: 'none', stroke: LAB.tinta, 'stroke-width': 2, opacity: '0.45' }, sombC);

  // Contorno fino editorial
  svgEl('path', { d: dCuerpo, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.4 }, chasis);

  // Alerón trasero + luz de freno roja
  svgEl('path', { d: 'M -166 -32 L -186 -48 L -156 -46 L -144 -34 Z', fill: c.oscuro, stroke: LAB.tinta, 'stroke-width': 1.8 }, chasis);
  svgEl('rect', { x: -176, y: -12, width: 12, height: 22, rx: 4, fill: LAB.rojo, stroke: LAB.tinta, 'stroke-width': 1.6 }, chasis);

  // Cabina acristalada con pilares A/B/C, interior oscuro y reflejos diagonales
  const dVent1 = 'M -68 -42 L -32 -100 H 22 V -42 Z';
  const dVent2 = 'M 36 -100 H 74 Q 90 -100 104 -80 L 132 -42 H 36 Z';
  svgEl('path', { d: dVent1, fill: '#11182C', stroke: LAB.tinta, 'stroke-width': 2.2 }, chasis);
  svgEl('path', { d: dVent2, fill: '#11182C', stroke: LAB.tinta, 'stroke-width': 2.2 }, chasis);
  // Silueta sutil de asiento y volante adentro
  svgEl('path', { d: 'M -16 -42 L -8 -74 Q -2 -82 6 -74 L 12 -42 Z', fill: '#1F2A48' }, chasis);
  svgEl('line', { x1: 96, y1: -42, x2: 84, y2: -64, stroke: '#2B3A63', 'stroke-width': 4, 'stroke-linecap': 'round' }, chasis);
  // Reflejos de vidrio
  svgEl('polygon', { points: '-54,-46 -26,-96 -12,-96 -40,-46', fill: '#93C5FD', opacity: '0.32' }, chasis);
  svgEl('polygon', { points: '52,-46 78,-96 90,-96 64,-46', fill: '#93C5FD', opacity: '0.28' }, chasis);
  svgEl('line', { x1: -20, y1: -94, x2: 14, y2: -94, stroke: LAB.blanco, 'stroke-width': 2.2, opacity: '0.45' }, chasis);

  // Espejo retrovisor + manija de puerta + parrilla + defensa cromada
  svgEl('path', { d: 'M 102 -36 L 116 -48 Q 124 -48 122 -38 L 110 -30 Z', fill: c.base, stroke: LAB.tinta, 'stroke-width': 1.8 }, chasis);
  svgEl('rect', { x: -16, y: -14, width: 22, height: 6, rx: 3, fill: LAB.blanco, opacity: '0.85' }, chasis);
  svgEl('rect', { x: 174, y: -10, width: 22, height: 18, rx: 6, fill: LAB.lima, stroke: LAB.tinta, 'stroke-width': 1.6 }, chasis);
  svgEl('rect', { x: 180, y: 16, width: 20, height: 18, rx: 4, fill: '#151822', stroke: LAB.tinta, 'stroke-width': 1.5 }, chasis);
  svgEl('line', { x1: 182, y1: 22, x2: 198, y2: 22, stroke: LAB.gris, 'stroke-width': 2 }, chasis);
  svgEl('line', { x1: 182, y1: 28, x2: 198, y2: 28, stroke: LAB.gris, 'stroke-width': 2 }, chasis);
  // Defensa delantera y trasera + tubo de escape
  svgEl('rect', { x: -182, y: 38, width: 24, height: 14, rx: 5, fill: '#2B3040', stroke: LAB.tinta, 'stroke-width': 1.6 }, chasis);
  svgEl('rect', { x: 176, y: 38, width: 26, height: 14, rx: 5, fill: '#2B3040', stroke: LAB.tinta, 'stroke-width': 1.6 }, chasis);
  svgEl('rect', { x: -192, y: 44, width: 14, height: 8, rx: 3, fill: '#94A3B8', stroke: LAB.tinta, 'stroke-width': 1.5 }, chasis);

  // Pasos de rueda recortados en sombra profunda
  svgEl('path', { d: 'M -146 62 A 46 46 0 0 1 -54 62 Z', fill: '#090B12' }, chasis);
  svgEl('path', { d: 'M 64 62 A 46 46 0 0 1 156 62 Z', fill: '#090B12' }, chasis);

  // Ruedas 2.5D con neumático, rin profundo, disco de freno, pinza roja y 5 birlos
  const crearRueda = (cx) => {
    const gr = svgEl('g', { transform: `translate(${cx} 62)` }, g);
    // Profundidad lateral del neumático
    svgEl('circle', { cx: -5, cy: 3, r: 40, fill: '#0B0D14' }, gr);
    svgEl('circle', { cx: 0, cy: 0, r: 40, fill: '#1D2130', stroke: LAB.tinta, 'stroke-width': 2.2 }, gr);
    svgEl('circle', { cx: 0, cy: 0, r: 32, fill: 'none', stroke: '#333A52', 'stroke-width': 2, 'stroke-dasharray': '6 5' }, gr);
    // Disco de freno y pinza fija
    svgEl('circle', { cx: 0, cy: 0, r: 23, fill: '#CBD5E1', stroke: LAB.tinta, 'stroke-width': 1.6 }, gr);
    svgEl('path', { d: 'M 10 -15 A 18 18 0 0 1 18 6 L 10 4 A 11 11 0 0 0 5 -9 Z', fill: LAB.rojo }, gr);
    // Rayos giratorios del rin
    const rayos = svgEl('g', {}, gr);
    for (let i = 0; i < 5; i += 1) {
      const a = (i * 72 * Math.PI) / 180;
      svgEl('line', {
        x1: (Math.cos(a) * 6).toFixed(1), y1: (Math.sin(a) * 6).toFixed(1),
        x2: (Math.cos(a) * 21).toFixed(1), y2: (Math.sin(a) * 21).toFixed(1),
        stroke: LAB.blanco, 'stroke-width': 4.5, 'stroke-linecap': 'round',
      }, rayos);
    }
    svgEl('circle', { cx: 0, cy: 0, r: 8, fill: '#1E2436', stroke: LAB.blanco, 'stroke-width': 1.8 }, rayos);
    return rayos;
  };
  const r1 = crearRueda(-100);
  const r2 = crearRueda(110);

  return {
    puntos: { faro: [188, 2], techo: [20, -120] },
    actualizar(p, t) {
      const q = ease.out(lim(p));
      const ang = t * 140 + q * 620;
      r1.setAttribute('transform', `rotate(${ang.toFixed(1)})`);
      r2.setAttribute('transform', `rotate(${ang.toFixed(1)})`);
      const bote = Math.sin(t * 7 + q * 18) * (1.8 + 3.2 * Math.sin(Math.PI * q));
      const incl = -2.2 * Math.sin(Math.PI * q);
      chasis.setAttribute('transform', `translate(0 ${bote.toFixed(1)}) rotate(${incl.toFixed(2)})`);
      hazExt.setAttribute('opacity', (0.09 + 0.16 * q).toFixed(3));
      hazInt.setAttribute('opacity', (0.14 + 0.22 * q).toFixed(3));
      estelas.forEach((l, i) => {
        const dx = ((t * 95 + i * 24) % 45) * q;
        l.setAttribute('opacity', (0.8 * Math.sin(Math.PI * q)).toFixed(3));
        l.setAttribute('transform', `translate(${(-dx).toFixed(1)} 0)`);
      });
      humos.forEach((h, i) => {
        const f = (t * 1.4 + i * 0.33) % 1;
        h.setAttribute('cx', (-194 - f * 58).toFixed(1));
        h.setAttribute('cy', (46 - f * 32).toFixed(1));
        h.setAttribute('r', (6 + f * 16).toFixed(1));
        h.setAttribute('opacity', ((1 - f) * (0.22 + 0.35 * q)).toFixed(3));
      });
    },
  };
}

/** 2. AVIÓN — Jet comercial 2.5D con cabina envolvente, turbinas con aspas, winglets y estela. */
function avion(g, kit, op) {
  const c = acento(op.acento || 'azul');
  const tr = tramasDe(g, kit);
  const nave = svgEl('g', {}, g);

  // Doble estela de condensación
  const estela1 = svgEl('path', { d: 'M -240 42 Q -165 36 -110 22', fill: 'none', stroke: LAB.blanco, 'stroke-width': 7, 'stroke-linecap': 'round', opacity: '0.28' }, nave);
  const estela2 = svgEl('path', { d: 'M -220 72 Q -150 64 -95 46', fill: 'none', stroke: LAB.blanco, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: '0.2' }, nave);

  // Ala trasera lejana (en perspectiva y tono oscuro)
  svgEl('path', { d: 'M -12 -32 L 42 -118 L 76 -112 L 44 -28 Z', fill: '#CBD5E1', stroke: LAB.tinta, 'stroke-width': 1.8 }, nave);
  svgEl('path', { d: 'M 42 -118 L 58 -134 L 78 -112 Z', fill: c.oscuro }, nave);

  // Estabilizador vertical (cola) con banda de aerolínea y halftone
  const dCola = 'M -166 -12 L -196 -116 L -156 -118 L -112 -22 Z';
  const clipCola = clipForma(nave, dCola);
  svgEl('path', { d: dCola, fill: c.base }, nave);
  svgEl('path', { d: 'M -190 -90 L -145 -90 L -136 -68 L -184 -68 Z', fill: LAB.lima }, svgEl('g', { 'clip-path': clipCola }, nave));
  svgEl('path', { d: 'M -196 -118 H -152 V -10 H -196 Z', fill: tr.fina, opacity: '0.6' }, svgEl('g', { 'clip-path': clipCola }, nave));
  svgEl('path', { d: dCola, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.2 }, nave);
  // Estabilizador horizontal trasero
  svgEl('path', { d: 'M -154 2 L -206 20 L -188 30 L -132 14 Z', fill: '#CBD5E1', stroke: LAB.tinta, 'stroke-width': 1.8 }, nave);

  // Fuselaje cilíndrico 2.5D con panza en halftone y franja de color
  const dFuselaje = 'M -168 -10 Q -176 4 -158 14 L 112 24 Q 178 24 198 4 Q 186 -26 126 -36 L -138 -26 Q -162 -24 -168 -10 Z';
  const clipF = clipForma(nave, dFuselaje);
  svgEl('path', { d: dFuselaje, fill: LAB.blanco }, nave);
  const fIn = svgEl('g', { 'clip-path': clipF }, nave);
  // Panza sombreada + halftone
  svgEl('path', { d: 'M -180 2 Q 0 12 205 2 L 205 36 H -180 Z', fill: '#CBD5E1' }, fIn);
  svgEl('path', { d: 'M -180 6 Q 0 16 205 6 L 205 36 H -180 Z', fill: tr.fina, opacity: '0.75' }, fIn);
  // Franja de librea
  svgEl('path', { d: 'M -170 -4 Q 10 -2 195 -4 L 195 5 Q 10 7 -170 5 Z', fill: c.base }, fIn);
  // Brillo superior
  svgEl('path', { d: 'M -126 -22 Q 20 -28 140 -26', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: '0.85' }, fIn);
  // Radomo nasal
  svgEl('path', { d: 'M 172 -18 Q 168 4 174 20', fill: 'none', stroke: LAB.tinta, 'stroke-width': 1.5, opacity: '0.4' }, fIn);
  svgEl('path', { d: dFuselaje, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.2 }, nave);

  // Parabrisas de cabina envolvente + reflejo
  svgEl('path', { d: 'M 134 -24 L 166 -16 Q 174 -12 168 -6 L 132 -8 Q 126 -14 134 -24 Z', fill: '#11182C', stroke: LAB.tinta, 'stroke-width': 1.8 }, nave);
  svgEl('line', { x1: 140, y1: -20, x2: 158, y2: -14, stroke: '#93C5FD', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: '0.7' }, nave);

  // Fila de ventanillas de pasajeros + puertas
  for (let i = 0; i < 11; i += 1) {
    svgEl('rect', { x: -102 + i * 20, y: -18, width: 10, height: 11, rx: 4, fill: '#182442' }, nave);
    svgEl('circle', { cx: -99 + i * 20, cy: -15, r: 1.5, fill: '#93C5FD', opacity: '0.65' }, nave);
  }
  svgEl('rect', { x: 114, y: -22, width: 12, height: 26, rx: 4, fill: 'none', stroke: '#64748B', 'stroke-width': 1.5 }, nave);

  // Ala principal en primer plano con winglet y borde de ataque brillante
  const dAla = 'M -28 8 L -98 118 L -54 122 L 56 12 Z';
  svgEl('path', { d: dAla, fill: '#E2E8F0', stroke: LAB.tinta, 'stroke-width': 2.2 }, nave);
  svgEl('path', { d: 'M -98 118 L -110 92 L -84 114 Z', fill: c.base, stroke: LAB.tinta, 'stroke-width': 1.8 }, nave);
  svgEl('path', { d: 'M -26 10 L -94 114', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 3.5, opacity: '0.7' }, nave);

  // Turbina turbofan bajo el ala con boca de entrada y aspas
  const turbina = svgEl('g', { transform: 'translate(-22 52)' }, nave);
  svgEl('path', { d: 'M -28 -16 H 26 Q 36 -16 36 0 Q 36 16 26 16 H -28 Q -38 16 -38 0 Q -38 -16 -28 -16 Z', fill: c.base, stroke: LAB.tinta, 'stroke-width': 2 }, turbina);
  svgEl('path', { d: 'M -32 4 H 34 V 16 H -32 Z', fill: c.oscuro, opacity: '0.6' }, turbina);
  svgEl('ellipse', { cx: 28, cy: 0, rx: 10, ry: 15, fill: '#0F172A', stroke: '#CBD5E1', 'stroke-width': 2.4 }, turbina);
  svgEl('circle', { cx: 28, cy: 0, r: 3.5, fill: LAB.blanco }, turbina);

  return {
    puntos: { nariz: [198, 4], cola: [-180, -110] },
    actualizar(p, t) {
      const q = ease.out(lim(p));
      const y = Math.sin(t * 2.6) * 9 - Math.sin(Math.PI * q) * 18;
      const rot = -10 + Math.sin(t * 2.1) * 2.5 - Math.sin(Math.PI * q) * 7;
      nave.setAttribute('transform', `translate(0 ${y.toFixed(1)}) rotate(${rot.toFixed(2)})`);
      estela1.setAttribute('opacity', (0.28 + 0.45 * q).toFixed(3));
      estela2.setAttribute('opacity', (0.18 + 0.38 * q).toFixed(3));
    },
  };
}

/** 3. COHETE — Cohete espacial multietapa 2.5D con remaches, escotilla atornillada y plasma. */
function cohete(g, kit, op) {
  const c = acento(op.acento || 'naranja');
  const tr = tramasDe(g, kit);
  const nave = svgEl('g', {}, g);

  // Nubes de vapor de ignición en halftone
  const nubes = [0, 1, 2, 3].map((i) =>
    svgEl('circle', { cx: -32 + i * 22, cy: 148, r: 16, fill: LAB.blanco, opacity: '0' }, nave)
  );

  // Chorro de plasma en 3 capas
  const llamaExt = svgEl('path', { d: 'M -34 114 Q -42 178 0 218 Q 42 178 34 114 Z', fill: LAB.naranja }, nave);
  const llamaMid = svgEl('path', { d: 'M -22 114 Q -24 162 0 192 Q 24 162 22 114 Z', fill: LAB.ambar }, nave);
  const llamaCore = svgEl('path', { d: 'M -11 114 Q -10 144 0 162 Q 10 144 11 114 Z', fill: LAB.blanco }, nave);

  // Tobera acanalada metálica
  svgEl('path', { d: 'M -36 86 H 36 L 46 118 H -46 Z', fill: '#334155', stroke: LAB.tinta, 'stroke-width': 2.2 }, nave);
  for (let x = -26; x <= 26; x += 13) {
    svgEl('line', { x1: x, y1: 88, x2: x * 1.25, y2: 116, stroke: '#1E293B', 'stroke-width': 2.2 }, nave);
  }
  svgEl('rect', { x: -46, y: 112, width: 92, height: 7, rx: 3, fill: '#94A3B8', stroke: LAB.tinta, 'stroke-width': 1.6 }, nave);

  // Aletas aerodinámicas laterales con faceta sombreada 2.5D
  svgEl('path', { d: 'M -52 14 Q -108 54 -104 118 L -48 92 Z', fill: c.base, stroke: LAB.tinta, 'stroke-width': 2.2 }, nave);
  svgEl('path', { d: 'M -104 118 L -84 74 L -48 92 Z', fill: c.oscuro, opacity: '0.65' }, nave);
  svgEl('path', { d: 'M 52 14 Q 108 54 104 118 L 48 92 Z', fill: c.oscuro, stroke: LAB.tinta, 'stroke-width': 2.2 }, nave);
  svgEl('path', { d: 'M 52 14 Q 108 54 104 118 L 48 92 Z', fill: tr.fina, opacity: '0.65' }, nave);

  // Cuerpo ojival principal con clip para sombreado curvo, bandas y remaches
  const dCuerpo = 'M 0 -174 C 52 -118 68 -40 58 88 H -58 C -68 -40 -52 -118 0 -174 Z';
  const clipR = clipForma(nave, dCuerpo);
  svgEl('path', { d: dCuerpo, fill: LAB.blanco }, nave);
  const rIn = svgEl('g', { 'clip-path': clipR }, nave);
  // Cono superior + banda de etapa inferior
  svgEl('path', { d: 'M -65 -176 H 65 V -92 Q 0 -78 -65 -92 Z', fill: c.base }, rIn);
  svgEl('rect', { x: -66, y: 56, width: 132, height: 34, fill: '#1E293B' }, rIn);
  svgEl('rect', { x: -66, y: 46, width: 132, height: 10, fill: LAB.lima }, rIn);
  // Costuras de paneles metálicos
  svgEl('line', { x1: -62, y1: -22, x2: 62, y2: -22, stroke: '#94A3B8', 'stroke-width': 1.8 }, rIn);
  svgEl('line', { x1: 0, y1: -90, x2: 0, y2: 88, stroke: '#CBD5E1', 'stroke-width': 1.5 }, rIn);
  // Sombra curva 2.5D en el flanco derecho + halftone
  svgEl('path', { d: 'M 14 -176 C 46 -110 54 -30 46 92 H 74 V -176 Z', fill: '#0F172A', opacity: '0.24' }, rIn);
  svgEl('path', { d: 'M 6 -176 C 36 -110 46 -30 38 92 H 74 V -176 Z', fill: tr.fina, opacity: '0.85' }, rIn);
  // Arco especular crema en el flanco izquierdo
  svgEl('path', { d: 'M -28 -118 C -46 -68 -48 -10 -44 42', fill: 'none', stroke: '#FFFFFF', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: '0.7' }, rIn);
  // Remaches en el cuello del cono
  for (let x = -40; x <= 40; x += 16) {
    svgEl('circle', { cx: x, cy: -84, r: 2.2, fill: '#475569' }, rIn);
  }
  svgEl('path', { d: dCuerpo, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.4 }, nave);

  // Aleta central frontal con bisel
  svgEl('path', { d: 'M 0 26 L 10 108 H -10 Z', fill: c.base, stroke: LAB.tinta, 'stroke-width': 2 }, nave);
  svgEl('path', { d: 'M 0 26 L 10 108 H 0 Z', fill: c.oscuro }, nave);

  // Escotilla circular atornillada con reflejo doble de cristal
  svgEl('circle', { cx: 0, cy: -34, r: 30, fill: '#CBD5E1', stroke: LAB.tinta, 'stroke-width': 2.2 }, nave);
  svgEl('circle', { cx: 0, cy: -34, r: 22, fill: '#1D4ED8', stroke: LAB.tinta, 'stroke-width': 1.8 }, nave);
  svgEl('path', { d: 'M -12 -46 A 16 16 0 0 1 12 -46', fill: 'none', stroke: '#93C5FD', 'stroke-width': 4, 'stroke-linecap': 'round' }, nave);
  svgEl('circle', { cx: -8, cy: -42, r: 4, fill: '#FFFFFF', opacity: '0.85' }, nave);
  for (let i = 0; i < 6; i += 1) {
    const a = (i * 60 * Math.PI) / 180;
    svgEl('circle', { cx: (Math.cos(a) * 26).toFixed(1), cy: (-34 + Math.sin(a) * 26).toFixed(1), r: 2, fill: '#334155' }, nave);
  }

  return {
    puntos: { punta: [0, -174], ventana: [0, -34] },
    actualizar(p, t) {
      const q = ease.out(lim(p));
      const vib = Math.sin(t * 28) * (1.2 + 2.4 * q);
      const sube = -Math.sin(Math.PI * q) * 32;
      nave.setAttribute('transform', `translate(${vib.toFixed(1)} ${sube.toFixed(1)})`);
      const escL = 0.85 + 0.25 * Math.sin(t * 34) + 0.5 * q;
      const trLlama = `translate(0 114) scale(${(0.92 + 0.14 * q).toFixed(2)} ${escL.toFixed(2)}) translate(0 -114)`;
      llamaExt.setAttribute('transform', trLlama);
      llamaMid.setAttribute('transform', trLlama);
      llamaCore.setAttribute('transform', trLlama);
      nubes.forEach((n, i) => {
        const f = (t * 1.6 + i * 0.25) % 1;
        n.setAttribute('cx', ((-34 + i * 22) * (1 + f * 1.4)).toFixed(1));
        n.setAttribute('cy', (142 + f * 52).toFixed(1));
        n.setAttribute('r', (10 + f * 20).toFixed(1));
        n.setAttribute('opacity', ((1 - f) * (0.14 + 0.38 * q)).toFixed(3));
      });
    },
  };
}

/** 4. BARCO — Buque marítimo 2.5D con puente escalonado, chimeneas gemelas, ancla y 3 olas. */
function barco(g, kit, op) {
  const c = acento(op.acento || 'azul');
  const tr = tramasDe(g, kit);
  const nav = svgEl('g', {}, g);

  // Humo volumétrico subiendo de las chimeneas
  const humos = [0, 1, 2, 3].map((i) =>
    svgEl('circle', { cx: -38 - i * 16, cy: -138 - i * 16, r: 10 + i * 6, fill: LAB.blanco, opacity: '0.22' }, nav)
  );

  // Mástil de proa con antena de radar y banderín lima
  svgEl('line', { x1: 66, y1: -64, x2: 66, y2: -136, stroke: '#CBD5E1', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, nav);
  svgEl('line', { x1: 52, y1: -118, x2: 80, y2: -118, stroke: '#CBD5E1', 'stroke-width': 2.5 }, nav);
  svgEl('path', { d: 'M 66 -136 L 94 -128 L 66 -120 Z', fill: LAB.lima }, nav);

  // Dos chimeneas inclinadas con bisel y franjas
  const chim = (x, h) => {
    const cg = svgEl('g', { transform: `translate(${x} -66) skewX(-8)` }, nav);
    svgEl('rect', { x: -16, y: -h, width: 32, height: h, rx: 4, fill: LAB.naranja, stroke: LAB.tinta, 'stroke-width': 2 }, cg);
    svgEl('rect', { x: -16, y: -h, width: 32, height: 12, rx: 3, fill: '#1E293B' }, cg);
    svgEl('rect', { x: -16, y: -h + 18, width: 32, height: 10, fill: LAB.blanco }, cg);
    svgEl('rect', { x: 2, y: -h, width: 14, height: h, fill: tr.fina, opacity: '0.65' }, cg);
  };
  chim(-48, 66);
  chim(-2, 54);

  // Superestructura escalonada (cubierta inferior + puente de mando)
  svgEl('rect', { x: -102, y: -66, width: 190, height: 48, rx: 8, fill: LAB.blanco, stroke: LAB.tinta, 'stroke-width': 2.2 }, nav);
  svgEl('rect', { x: 18, y: -66, width: 70, height: 48, rx: 6, fill: tr.fina, opacity: '0.42' }, nav);
  svgEl('rect', { x: -72, y: -96, width: 124, height: 32, rx: 6, fill: '#E2E8F0', stroke: LAB.tinta, 'stroke-width': 2 }, nav);
  // Ventanal continuo del puente con reflejo
  svgEl('rect', { x: -60, y: -88, width: 100, height: 14, rx: 4, fill: '#0F172A' }, nav);
  svgEl('line', { x1: -52, y1: -83, x2: -10, y2: -83, stroke: '#93C5FD', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: '0.65' }, nav);
  // Ojos de buey + bote salvavidas naranja colgado
  for (let i = 0; i < 5; i += 1) {
    svgEl('circle', { cx: -80 + i * 26, cy: -44, r: 6.5, fill: '#182442', stroke: '#94A3B8', 'stroke-width': 1.8 }, nav);
  }
  svgEl('path', { d: 'M 42 -48 Q 62 -56 80 -48 Q 76 -34 61 -34 Q 46 -34 42 -48 Z', fill: LAB.naranja, stroke: LAB.tinta, 'stroke-width': 1.6 }, nav);

  // Casco 2.5D con proa lanzada, línea blanca, obra muerta azul y obra viva roja
  const dCasco = 'M -172 -18 L 186 -18 L 154 66 H -138 Z';
  const clipH = clipForma(nav, dCasco);
  svgEl('path', { d: dCasco, fill: c.base }, nav);
  const hIn = svgEl('g', { 'clip-path': clipH }, nav);
  svgEl('rect', { x: -180, y: 24, width: 380, height: 50, fill: LAB.naranja }, hIn);
  svgEl('rect', { x: -180, y: 18, width: 380, height: 6, fill: LAB.blanco }, hIn);
  // Sombra 2.5D del costado + halftone
  svgEl('path', { d: 'M 38 -20 L 200 -20 L 170 72 H 16 Z', fill: '#0F172A', opacity: '0.26' }, hIn);
  svgEl('path', { d: 'M 22 -20 L 200 -20 L 170 72 H 0 Z', fill: tr.fina, opacity: '0.72' }, hIn);
  // Brillo en la borda
  svgEl('line', { x1: -162, y1: -13, x2: 174, y2: -13, stroke: LAB.blanco, 'stroke-width': 3, opacity: '0.5' }, hIn);
  svgEl('path', { d: dCasco, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.4 }, nav);

  // Ancla colgada en la proa
  svgEl('circle', { cx: 136, cy: 2, r: 5, fill: '#0F172A' }, nav);
  svgEl('path', { d: 'M 136 4 V 22 M 126 16 Q 136 28 146 16', fill: 'none', stroke: '#CBD5E1', 'stroke-width': 3, 'stroke-linecap': 'round' }, nav);

  // Tres capas de olas paralaje con crestas de espuma
  const ola1 = svgEl('path', { d: 'M -215 62 Q -150 42 -85 62 T 45 62 T 175 62 T 230 62', fill: 'none', stroke: '#0284C7', 'stroke-width': 12, 'stroke-linecap': 'round' }, g);
  const ola2 = svgEl('path', { d: 'M -225 74 Q -160 54 -95 74 T 35 74 T 165 74 T 230 74', fill: 'none', stroke: '#38BDF8', 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
  const espuma = svgEl('path', { d: 'M -195 70 Q -145 56 -95 70 M 20 70 Q 70 56 120 70', fill: 'none', stroke: LAB.blanco, 'stroke-width': 3.5, 'stroke-linecap': 'round', opacity: '0.75' }, g);

  return {
    puntos: { chimenea: [-48, -132], proa: [186, -18] },
    actualizar(p, t) {
      const q = ease.out(lim(p));
      const cabeceo = Math.sin(t * 2.4 + q * 6) * (3.2 + 3.2 * q);
      const sube = Math.cos(t * 2.4) * 5;
      nav.setAttribute('transform', `translate(0 ${sube.toFixed(1)}) rotate(${cabeceo.toFixed(2)})`);
      const dx = Math.sin(t * 2.8) * 14;
      ola1.setAttribute('transform', `translate(${(dx * 0.6).toFixed(1)} 0)`);
      ola2.setAttribute('transform', `translate(${(-dx).toFixed(1)} 0)`);
      espuma.setAttribute('transform', `translate(${(-dx).toFixed(1)} 0)`);
      humos.forEach((h, i) => {
        const f = (t * 0.65 + i * 0.25) % 1;
        h.setAttribute('cx', (-54 - f * 78).toFixed(1));
        h.setAttribute('cy', (-134 - f * 58).toFixed(1));
        h.setAttribute('r', (8 + f * 18).toFixed(1));
        h.setAttribute('opacity', ((1 - f) * (0.28 + 0.32 * q)).toFixed(3));
      });
    },
  };
}

/** 5. ÁRBOL — Árbol botánico 2.5D con raíces, vetas de corteza, 5 lóbulos de follaje y hojas. */
function arbol(g, kit, op) {
  const c = acento(op.acento || 'verde');
  const tr = tramasDe(g, kit);

  // Montículo de tierra y pasto en la base
  svgEl('ellipse', { cx: 0, cy: 136, rx: 112, ry: 22, fill: '#1B3A2F', stroke: LAB.tinta, 'stroke-width': 2 }, g);
  svgEl('path', { d: 'M -70 132 Q -52 118 -38 130 M 36 130 Q 56 116 74 132', fill: 'none', stroke: c.base, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);

  // Tronco esculpido con raíces expuestas, ramas y corteza sombreada
  const dTronco = 'M -52 134 C -30 116 -24 72 -22 18 L -58 -26 L -42 -36 L -16 -6 L -12 -44 H 14 L 18 -10 L 54 -38 L 66 -24 L 22 18 C 24 72 32 116 56 134 Q 0 144 -52 134 Z';
  const clipT = clipForma(g, dTronco);
  svgEl('path', { d: dTronco, fill: '#8B5A3C' }, g);
  const tIn = svgEl('g', { 'clip-path': clipT }, g);
  svgEl('path', { d: 'M 4 -50 H 72 V 148 H -4 Q 8 70 4 -50 Z', fill: '#5A3622' }, tIn);
  svgEl('path', { d: 'M -2 -50 H 72 V 148 H -10 Q 4 70 -2 -50 Z', fill: tr.fina, opacity: '0.7' }, tIn);
  // Vetas de corteza y nudo
  svgEl('path', { d: 'M -12 24 Q -16 64 -24 108 M 8 40 Q 12 78 20 114', fill: 'none', stroke: '#3B2114', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: '0.6' }, tIn);
  svgEl('ellipse', { cx: -4, cy: 62, rx: 6, ry: 11, fill: '#452718' }, tIn);
  svgEl('path', { d: dTronco, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.2 }, g);

  // Copa multicapa (5 lóbulos con profundidad atrás → medio → frente)
  const copa = svgEl('g', {}, g);
  // Capa trasera oscura
  svgEl('circle', { cx: -72, cy: -52, r: 66, fill: c.oscuro, stroke: LAB.tinta, 'stroke-width': 2 }, copa);
  svgEl('circle', { cx: 74, cy: -48, r: 64, fill: '#155E42', stroke: LAB.tinta, 'stroke-width': 2 }, copa);
  svgEl('circle', { cx: 4, cy: -112, r: 78, fill: c.oscuro, stroke: LAB.tinta, 'stroke-width': 2 }, copa);

  // Capa principal esculpida con sombra curva halftone + rim-light
  const dCopa = 'M -112 -22 C -144 -56 -122 -118 -72 -122 C -62 -176 28 -188 64 -138 C 122 -140 152 -82 118 -34 C 134 12 78 36 32 18 C 8 36 -42 34 -64 14 C -98 24 -128 2 -112 -22 Z';
  const clipF = clipForma(copa, dCopa);
  svgEl('path', { d: dCopa, fill: c.base }, copa);
  const fIn = svgEl('g', { 'clip-path': clipF }, copa);
  // Sombra curva en el costado derecho-inferior
  svgEl('path', { d: 'M 26 -170 C 66 -110 74 -30 -8 12 C -54 34 -120 26 -140 44 H 165 V -170 Z', fill: c.oscuro, opacity: '0.58' }, fIn);
  svgEl('path', { d: 'M 14 -170 C 56 -110 64 -30 -18 10 C -64 32 -120 22 -140 44 H 165 V -170 Z', fill: tr.fina, opacity: '0.82' }, fIn);
  // Lóbulos de luz superior (rim-light lima/crema)
  svgEl('path', { d: 'M -84 -102 A 54 54 0 0 1 -26 -148', fill: 'none', stroke: LAB.lima, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: '0.55' }, fIn);
  svgEl('path', { d: 'M -112 -46 A 38 38 0 0 1 -92 -92', fill: 'none', stroke: LAB.blanco, 'stroke-width': 4, 'stroke-linecap': 'round', opacity: '0.4' }, fIn);
  // Pequeños frutos/flores de acento
  [[-64, -72], [18, -112], [68, -56], [-18, -28]].forEach(([x, y]) => {
    svgEl('circle', { cx: x, cy: y, r: 7, fill: LAB.ambar, stroke: LAB.tinta, 'stroke-width': 1.5 }, fIn);
    svgEl('circle', { cx: x - 2, cy: y - 2, r: 2, fill: LAB.blanco, opacity: '0.8' }, fIn);
  });
  svgEl('path', { d: dCopa, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.2 }, copa);

  // Hojas con nervadura que caen al viento
  const hojas = [0, 1, 2, 3].map((i) =>
    svgEl('path', { d: 'M -9 0 Q 0 -9 9 0 Q 0 9 -9 0 Z', fill: i % 2 ? LAB.lima : c.base, stroke: LAB.tinta, 'stroke-width': 1.3, opacity: '0' }, g)
  );

  return {
    puntos: { copa: [0, -140], tronco: [0, 70] },
    actualizar(p, t) {
      const q = ease.out(lim(p));
      const vaiven = Math.sin(t * 2.2 + q * 9) * (2.6 + 4.5 * Math.sin(Math.PI * q));
      copa.setAttribute('transform', `rotate(${vaiven.toFixed(2)} 0 12)`);
      hojas.forEach((h, i) => {
        const f = (t * 0.48 + i * 0.25) % 1;
        const x = -72 + i * 48 + Math.sin(f * 6.5 + i) * 32;
        const y = -20 + f * 150;
        h.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(f * 240 + i * 50).toFixed(1)})`);
        h.setAttribute('opacity', (Math.sin(Math.PI * f) * (0.25 + 0.75 * q)).toFixed(3));
      });
    },
  };
}

/** 6. PERRO — Perro editorial 2.5D sentado en 3/4 (hocico, pecho peludo, collar, patas, cola). */
function perro(g, kit, op) {
  const c = acento(op.acento || 'naranja');
  const tr = tramasDe(g, kit);

  // Cola esponjosa atrás
  const cola = svgEl('path', {
    d: 'M 68 82 C 122 68 144 14 114 -16 C 98 -2 92 28 62 56 Z',
    fill: c.oscuro, stroke: LAB.tinta, 'stroke-width': 2.2,
  }, g);

  // Cuerpo sentado en 3/4 con pata trasera doblada + sombra curva halftone
  const dCuerpo = 'M -64 134 C -74 52 -56 -16 0 -22 C 62 -22 92 38 84 128 Q 40 144 -64 134 Z';
  const clipB = clipForma(g, dCuerpo);
  svgEl('path', { d: dCuerpo, fill: c.base }, g);
  const bIn = svgEl('g', { 'clip-path': clipB }, g);
  // Pecho crema con mechones
  svgEl('path', { d: 'M -66 134 C -68 58 -52 6 -12 4 C 14 18 18 76 -4 136 Z', fill: LAB.blanco }, bIn);
  // Sombra curva 2.5D en el lomo + halftone
  svgEl('path', { d: 'M 22 -28 C 58 18 62 84 18 144 H 96 V -28 Z', fill: c.oscuro, opacity: '0.58' }, bIn);
  svgEl('path', { d: 'M 10 -28 C 48 18 52 84 8 144 H 96 V -28 Z', fill: tr.fina, opacity: '0.82' }, bIn);
  // Muslo trasero esculpido
  svgEl('path', { d: 'M 26 52 C 72 48 86 92 66 128', fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.2, opacity: '0.5' }, bIn);
  svgEl('path', { d: dCuerpo, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.2 }, g);

  // Patas delanteras + dedos crema
  svgEl('path', { d: 'M -48 64 L -56 134 Q -56 144 -34 144 L -24 144 Q -16 144 -18 132 L -22 68 Z', fill: c.base, stroke: LAB.tinta, 'stroke-width': 2 }, g);
  svgEl('path', { d: 'M -8 68 L -14 136 Q -14 146 10 146 L 22 146 Q 30 146 26 132 L 16 68 Z', fill: c.base, stroke: LAB.tinta, 'stroke-width': 2 }, g);
  svgEl('ellipse', { cx: -38, cy: 138, rx: 18, ry: 9, fill: LAB.blanco, stroke: LAB.tinta, 'stroke-width': 1.8 }, g);
  svgEl('ellipse', { cx: 8, cy: 140, rx: 20, ry: 9, fill: LAB.blanco, stroke: LAB.tinta, 'stroke-width': 1.8 }, g);

  // Collar de cuero con hebilla metálica y medalla lima grabada
  svgEl('path', { d: 'M -52 -16 Q -4 4 46 -18 L 48 -4 Q -4 18 -54 -2 Z', fill: '#1E293B', stroke: LAB.tinta, 'stroke-width': 2 }, g);
  svgEl('circle', { cx: -14, cy: 14, r: 12, fill: LAB.lima, stroke: LAB.tinta, 'stroke-width': 2 }, g);
  svgEl('circle', { cx: -17, cy: 11, r: 3, fill: LAB.blanco, opacity: '0.75' }, g);

  // Cabeza expresiva en 3/4 con orejas articuladas, mejillas y hocico
  const cabeza = svgEl('g', {}, g);
  // Oreja trasera (izq)
  svgEl('path', { d: 'M -64 -92 C -96 -144 -108 -96 -86 -52 Z', fill: c.oscuro, stroke: LAB.tinta, 'stroke-width': 2.2 }, cabeza);
  // Cráneo esculpido con mechón en la frente
  const dCab = 'M -74 -66 C -78 -124 -36 -154 14 -148 C 60 -144 82 -106 72 -58 C 62 -22 24 -10 -18 -14 C -56 -16 -72 -38 -74 -66 Z';
  const clipH = clipForma(cabeza, dCab);
  svgEl('path', { d: dCab, fill: c.base }, cabeza);
  const hIn = svgEl('g', { 'clip-path': clipH }, cabeza);
  // Máscara crema en mejillas y hocico
  svgEl('path', { d: 'M -76 -52 C -46 -62 -16 -46 8 -34 C 14 -10 -22 -6 -76 -16 Z', fill: LAB.blanco }, hIn);
  // Sombra halftone en el costado derecho de la cabeza
  svgEl('path', { d: 'M 28 -154 C 58 -118 62 -60 30 -10 H 88 V -154 Z', fill: c.oscuro, opacity: '0.52' }, hIn);
  svgEl('path', { d: 'M 18 -154 C 48 -118 52 -60 20 -10 H 88 V -154 Z', fill: tr.fina, opacity: '0.78' }, hIn);
  // Brillo superior
  svgEl('path', { d: 'M -44 -130 A 56 56 0 0 1 18 -140', fill: 'none', stroke: LAB.blanco, 'stroke-width': 4, 'stroke-linecap': 'round', opacity: '0.42' }, hIn);
  svgEl('path', { d: dCab, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.2 }, cabeza);

  // Oreja delantera caída con volumen y halftone
  const oreja = svgEl('path', {
    d: 'M 42 -118 C 86 -112 104 -54 76 -20 C 56 -18 40 -42 36 -84 Z',
    fill: c.oscuro, stroke: LAB.tinta, 'stroke-width': 2.2,
  }, cabeza);
  svgEl('path', { d: 'M 46 -110 C 82 -104 94 -58 74 -28 C 62 -36 52 -68 46 -110 Z', fill: tr.fina, opacity: '0.55' }, cabeza);

  // Hocico saliente + nariz brillante + boca + lengua jadeante
  svgEl('ellipse', { cx: -52, cy: -56, rx: 32, ry: 22, fill: LAB.blanco, stroke: LAB.tinta, 'stroke-width': 1.8 }, cabeza);
  svgEl('path', { d: 'M -82 -66 Q -70 -76 -56 -66 Q -64 -52 -72 -52 Q -80 -52 -82 -66 Z', fill: '#11131A' }, cabeza);
  svgEl('ellipse', { cx: -73, cy: -67, rx: 5, ry: 2.5, fill: LAB.blanco, opacity: '0.75' }, cabeza);
  const lengua = svgEl('path', { d: 'M -58 -40 Q -48 -12 -36 -40 Z', fill: '#FB7185', stroke: LAB.tinta, 'stroke-width': 1.6 }, cabeza);
  svgEl('path', { d: 'M -66 -44 Q -52 -36 -38 -46', fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, cabeza);

  // Ojos expresivos con iris oscuro, brillo y cejas claras
  [[-42, -92], [-4, -90]].forEach(([x, y]) => {
    svgEl('ellipse', { cx: x, cy: y, rx: 9.5, ry: 11, fill: '#11131A' }, cabeza);
    svgEl('circle', { cx: x - 3, cy: y - 4, r: 3.4, fill: LAB.blanco }, cabeza);
    svgEl('circle', { cx: x + 3, cy: y + 3, r: 1.5, fill: LAB.blanco, opacity: '0.7' }, cabeza);
    svgEl('ellipse', { cx: x + 2, cy: y - 18, rx: 9, ry: 4.5, fill: LAB.blanco, opacity: '0.85' }, cabeza);
  });

  return {
    puntos: { cabeza: [-10, -148], collar: [-14, 14] },
    actualizar(p, t) {
      const q = ease.out(lim(p));
      const men = Math.sin(t * (9 + 14 * q)) * (14 + 14 * q);
      cola.setAttribute('transform', `rotate(${men.toFixed(1)} 72 78)`);
      const lad = Math.sin(t * 2.2 + q * 5) * (3 + 7 * Math.sin(Math.PI * q));
      cabeza.setAttribute('transform', `rotate(${lad.toFixed(1)} 0 -24)`);
      oreja.setAttribute('transform', `rotate(${(-lad * 0.6).toFixed(1)} 44 -108)`);
      const jadeo = 0.85 + 0.25 * Math.abs(Math.sin(t * (5 + 8 * q)));
      lengua.setAttribute('transform', `translate(-47 -40) scale(1 ${jadeo.toFixed(2)}) translate(47 40)`);
    },
  };
}

/** 7. GATO — Gato felino estilizado 2.5D con lomo arqueado, rayas, ojos almendrados y cola S. */
function gato(g, kit, op) {
  const c = acento(op.acento || 'lila');
  const tr = tramasDe(g, kit);

  // Cola elegante en S detrás
  const cola = svgEl('path', {
    d: 'M 56 122 C 132 126 146 38 106 -14 C 92 -32 114 -58 132 -42',
    fill: 'none', stroke: c.oscuro, 'stroke-width': 20, 'stroke-linecap': 'round',
  }, g);
  const colaLuz = svgEl('path', {
    d: 'M 56 122 C 132 126 146 38 106 -14 C 92 -32 114 -58 132 -42',
    fill: 'none', stroke: c.base, 'stroke-width': 13, 'stroke-linecap': 'round',
  }, g);

  // Cuerpo felino esbelto sentado con pecho esponjoso y rayas atigradas
  const dCuerpo = 'M -58 136 C -64 62 -46 -12 -6 -20 C 48 -24 80 34 74 132 Q 12 146 -58 136 Z';
  const clipG = clipForma(g, dCuerpo);
  svgEl('path', { d: dCuerpo, fill: c.base }, g);
  const gIn = svgEl('g', { 'clip-path': clipG }, g);
  // Pecho crema felino
  svgEl('path', { d: 'M -44 134 C -46 68 -36 16 -12 8 C 8 24 10 78 -8 136 Z', fill: LAB.blanco, opacity: '0.92' }, gIn);
  // Rayas atigradas sutiles en el lomo
  for (let y = 16; y <= 96; y += 26) {
    svgEl('path', { d: `M 24 ${y} Q 54 ${y - 6} 80 ${y + 6}`, fill: 'none', stroke: c.oscuro, 'stroke-width': 9, 'stroke-linecap': 'round', opacity: '0.65' }, gIn);
  }
  // Sombra curva 2.5D + halftone
  svgEl('path', { d: 'M 18 -24 C 52 24 54 88 18 146 H 92 V -24 Z', fill: '#1E1B4B', opacity: '0.26' }, gIn);
  svgEl('path', { d: 'M 10 -24 C 44 24 46 88 10 146 H 92 V -24 Z', fill: tr.fina, opacity: '0.82' }, gIn);
  svgEl('path', { d: dCuerpo, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.2 }, g);

  // Patitas delanteras juntas con dedos finos
  svgEl('ellipse', { cx: -28, cy: 136, rx: 19, ry: 10, fill: LAB.blanco, stroke: LAB.tinta, 'stroke-width': 2 }, g);
  svgEl('ellipse', { cx: 12, cy: 138, rx: 19, ry: 10, fill: LAB.blanco, stroke: LAB.tinta, 'stroke-width': 2 }, g);
  svgEl('line', { x1: -32, y1: 132, x2: -32, y2: 144, stroke: LAB.tinta, 'stroke-width': 1.5 }, g);
  svgEl('line', { x1: 8, y1: 134, x2: 8, y2: 146, stroke: LAB.tinta, 'stroke-width': 1.5 }, g);

  // Cabeza felina angulosa con mechones de mejilla y orejas puntiagudas
  const cabeza = svgEl('g', {}, g);
  // Orejas triangulares con interior cálido
  svgEl('path', { d: 'M -62 -106 L -66 -172 L -14 -136 Z', fill: c.base, stroke: LAB.tinta, 'stroke-width': 2.2 }, cabeza);
  svgEl('path', { d: 'M -54 -116 L -56 -156 L -24 -132 Z', fill: '#FDA4AF', opacity: '0.78' }, cabeza);
  svgEl('path', { d: 'M 62 -106 L 66 -172 L 14 -136 Z', fill: c.oscuro, stroke: LAB.tinta, 'stroke-width': 2.2 }, cabeza);
  svgEl('path', { d: 'M 54 -116 L 56 -156 L 24 -132 Z', fill: '#F472B6', opacity: '0.62' }, cabeza);

  const dCab = 'M -74 -78 C -72 -128 -36 -146 0 -146 C 36 -146 72 -128 74 -78 L 84 -68 L 66 -54 C 52 -24 26 -14 0 -14 C -26 -14 -52 -24 -66 -54 L -84 -68 Z';
  const clipC = clipForma(cabeza, dCab);
  svgEl('path', { d: dCab, fill: c.base }, cabeza);
  const cIn = svgEl('g', { 'clip-path': clipC }, cabeza);
  // Tres marcas en la frente (M felina)
  svgEl('path', { d: 'M -14 -146 L -10 -122 M 0 -148 V -118 M 14 -146 L 10 -122', fill: 'none', stroke: c.oscuro, 'stroke-width': 5, 'stroke-linecap': 'round' }, cIn);
  // Sombra curva halftone derecha
  svgEl('path', { d: 'M 14 -150 C 44 -112 46 -56 14 -10 H 92 V -150 Z', fill: c.oscuro, opacity: '0.45' }, cIn);
  svgEl('path', { d: 'M 8 -150 C 38 -112 40 -56 8 -10 H 92 V -150 Z', fill: tr.fina, opacity: '0.76' }, cIn);
  svgEl('path', { d: dCab, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.2 }, cabeza);

  // Ojos almendrados luminosos lima con pupila vertical y brillo
  const ojo = (cx) => {
    const go = svgEl('g', { transform: `translate(${cx} -82)` }, cabeza);
    svgEl('path', { d: 'M -22 0 Q 0 -22 22 0 Q 0 20 -22 0 Z', fill: LAB.lima, stroke: LAB.tinta, 'stroke-width': 2.2 }, go);
    svgEl('ellipse', { cx: 0, cy: 0, rx: 5.5, ry: 13, fill: '#0B0D14' }, go);
    svgEl('circle', { cx: -6, cy: -5, r: 3.5, fill: '#FFFFFF' }, go);
    return go;
  };
  const o1 = ojo(-28);
  const o2 = ojo(28);

  // Nariz triangular rosa, boca felina en W y bigotes finos
  svgEl('path', { d: 'M -9 -56 H 9 L 0 -46 Z', fill: '#FB7185', stroke: LAB.tinta, 'stroke-width': 1.4 }, cabeza);
  svgEl('path', { d: 'M -16 -38 Q -8 -32 0 -42 Q 8 -32 16 -38', fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, cabeza);
  const bigotes = svgEl('g', {}, cabeza);
  [[-50, -56, -112, -66], [-52, -48, -116, -48], [-50, -40, -108, -32], [50, -56, 112, -66], [52, -48, 116, -48], [50, -40, 108, -32]].forEach(([x1, y1, x2, y2]) => {
    svgEl('line', { x1, y1, x2, y2, stroke: LAB.blanco, 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: '0.9' }, bigotes);
  });

  return {
    puntos: { ojos: [0, -82], orejas: [0, -168] },
    actualizar(p, t) {
      const q = ease.out(lim(p));
      const ond = Math.sin(t * 3.2 + q * 8) * (7 + 9 * q);
      cola.setAttribute('transform', `rotate(${ond.toFixed(1)} 56 122)`);
      colaLuz.setAttribute('transform', `rotate(${ond.toFixed(1)} 56 122)`);
      const parp = (t % 3.1) > 2.94 ? 0.14 : 1;
      o1.setAttribute('transform', `translate(-28 -82) scale(1 ${parp})`);
      o2.setAttribute('transform', `translate(28 -82) scale(1 ${parp})`);
      const cab = Math.sin(t * 1.9 + q * 6) * (2.5 + 5 * Math.sin(Math.PI * q));
      cabeza.setAttribute('transform', `rotate(${cab.toFixed(1)} 0 -22)`);
    },
  };
}

/** 8. PLANETA — Mundo anillado 2.5D con anillos divididos (atrás/adelante), atmósfera y luna. */
function planeta(g, kit, op) {
  const c = acento(op.acento || 'lila');
  const tr = tramasDe(g, kit);
  const R = 104;

  // Halo atmosférico suave detrás
  svgEl('circle', { cx: 0, cy: 0, r: R + 18, fill: c.base, opacity: '0.12' }, g);
  svgEl('circle', { cx: 0, cy: 0, r: R + 8, fill: c.base, opacity: '0.18' }, g);

  // Mitad TRASERA de los anillos (pasa detrás de la esfera)
  const anilloAtras = svgEl('g', { transform: 'rotate(-18)' }, g);
  svgEl('path', { d: 'M -186 0 A 186 52 0 0 1 186 0', fill: 'none', stroke: LAB.ambar, 'stroke-width': 16, opacity: '0.62' }, anilloAtras);
  svgEl('path', { d: 'M -156 0 A 156 42 0 0 1 156 0', fill: 'none', stroke: LAB.blanco, 'stroke-width': 7, opacity: '0.55' }, anilloAtras);

  // Esfera planetaria con bandas nubosas, cráteres y sombra creciente halftone
  const dEsfera = `M ${-R} 0 A ${R} ${R} 0 1 0 ${R} 0 A ${R} ${R} 0 1 0 ${-R} 0 Z`;
  const clipP = clipForma(g, dEsfera);
  svgEl('circle', { cx: 0, cy: 0, r: R, fill: c.base }, g);
  const pIn = svgEl('g', { 'clip-path': clipP }, g);
  // Bandas atmosféricas inclinadas
  const bandas = svgEl('g', { transform: 'rotate(-18)' }, pIn);
  svgEl('rect', { x: -130, y: -72, width: 260, height: 22, fill: LAB.blanco, opacity: '0.24' }, bandas);
  svgEl('rect', { x: -130, y: -22, width: 260, height: 30, fill: LAB.verde, opacity: '0.55' }, bandas);
  svgEl('rect', { x: -130, y: 26, width: 260, height: 20, fill: c.oscuro, opacity: '0.45' }, bandas);
  // Cráteres/tormentas ovaladas
  svgEl('ellipse', { cx: -32, cy: -34, rx: 22, ry: 12, fill: LAB.blanco, opacity: '0.32' }, bandas);
  svgEl('ellipse', { cx: 28, cy: 18, rx: 26, ry: 13, fill: LAB.ambar, opacity: '0.52' }, bandas);
  // Terminador lunar / sombra creciente profunda + semitono
  svgEl('path', { d: 'M 28 -116 A 116 116 0 0 1 -52 108 L 124 124 V -124 Z', fill: '#0B0D18', opacity: '0.48' }, pIn);
  svgEl('path', { d: 'M 10 -116 A 116 116 0 0 1 -72 108 L 124 124 V -124 Z', fill: tr.fina, opacity: '0.88' }, pIn);
  // Arco especular en el borde iluminado superior izquierdo
  svgEl('path', { d: 'M -78 -48 A 88 88 0 0 1 -16 -88', fill: 'none', stroke: LAB.blanco, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: '0.72' }, pIn);
  svgEl('circle', { cx: 0, cy: 0, r: R, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.2 }, g);

  // Mitad DELANTERA de los anillos (cruza por delante con sombra proyectada)
  const anilloFrente = svgEl('g', { transform: 'rotate(-18)' }, g);
  svgEl('path', { d: 'M 186 0 A 186 52 0 0 1 -186 0', fill: 'none', stroke: LAB.ambar, 'stroke-width': 18, 'stroke-linecap': 'round', opacity: '0.92' }, anilloFrente);
  svgEl('path', { d: 'M 156 0 A 156 42 0 0 1 -156 0', fill: 'none', stroke: LAB.blanco, 'stroke-width': 7, 'stroke-linecap': 'round', opacity: '0.88' }, anilloFrente);
  svgEl('path', { d: 'M 186 0 A 186 52 0 0 1 62 46', fill: 'none', stroke: '#0B0D18', 'stroke-width': 18, opacity: '0.35' }, anilloFrente);

  // Luna sombreada en órbita
  const luna = svgEl('g', {}, g);
  svgEl('circle', { cx: 0, cy: 0, r: 16, fill: LAB.lima, stroke: LAB.tinta, 'stroke-width': 2 }, luna);
  svgEl('circle', { cx: -5, cy: -4, r: 4, fill: LAB.blanco, opacity: '0.75' }, luna);
  svgEl('circle', { cx: 5, cy: 5, r: 3.5, fill: '#65A30D', opacity: '0.55' }, luna);

  return {
    puntos: { centro: [0, 0], anillo: [176, -42] },
    actualizar(p, t) {
      const q = ease.out(lim(p));
      const a = t * 1.15 + q * Math.PI * 2;
      const x = Math.cos(a) * 172;
      const y = Math.sin(a) * 48;
      const cosR = Math.cos(-18 * (Math.PI / 180));
      const sinR = Math.sin(-18 * (Math.PI / 180));
      const rx = x * cosR - y * sinR;
      const ry = x * sinR + y * cosR;
      luna.setAttribute('transform', `translate(${rx.toFixed(1)} ${ry.toFixed(1)}) scale(${(0.82 + 0.28 * Math.sin(a)).toFixed(2)})`);
    },
  };
}

/** 9. PIRÁMIDE — Gran Pirámide de Giza 2.5D con hiladas de piedra, punta dorada, dunas y sol. */
function piramide(g, kit, op) {
  const c = acento(op.acento || 'ambar');
  const tr = tramasDe(g, kit);

  // Sol con aureolas concéntricas detrás
  const sol = svgEl('g', { transform: 'translate(92 -106)' }, g);
  svgEl('circle', { cx: 0, cy: 0, r: 64, fill: LAB.naranja, opacity: '0.14' }, sol);
  svgEl('circle', { cx: 0, cy: 0, r: 46, fill: LAB.naranja, opacity: '0.26' }, sol);
  svgEl('circle', { cx: 0, cy: 0, r: 32, fill: LAB.naranja }, sol);
  svgEl('circle', { cx: -8, cy: -8, r: 10, fill: LAB.ambar, opacity: '0.7' }, sol);

  // Pirámide secundaria al fondo (da escala monumental)
  svgEl('polygon', { points: '-184,104 -108,-12 -52,104', fill: '#5C4326', stroke: LAB.tinta, 'stroke-width': 1.8 }, g);
  svgEl('polygon', { points: '-108,-12 -52,104 -88,104', fill: '#3A2917' }, g);

  // Cara iluminada (izquierda) con hiladas de sillares y textura
  const dIzq = 'M 0 -158 L -162 118 L 16 132 Z';
  const clipIzq = clipForma(g, dIzq);
  svgEl('path', { d: dIzq, fill: c.base }, g);
  const izqIn = svgEl('g', { 'clip-path': clipIzq }, g);
  for (let y = -110; y <= 110; y += 22) {
    svgEl('line', { x1: -170, y1: y, x2: 24, y2: y + 6, stroke: c.oscuro, 'stroke-width': 2.2, opacity: '0.55' }, izqIn);
  }
  // Bloques verticales alternos
  [[-42, -44], [-86, 22], [-18, 44], [-116, 88], [-44, 88]].forEach(([x, y]) => {
    svgEl('line', { x1: x, y1: y, x2: x, y2: y + 22, stroke: c.oscuro, 'stroke-width': 2, opacity: '0.45' }, izqIn);
  });
  // Brillo en la arista iluminada
  svgEl('line', { x1: 0, y1: -154, x2: -154, y2: 112, stroke: LAB.blanco, 'stroke-width': 3.5, opacity: '0.55' }, izqIn);
  svgEl('path', { d: dIzq, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.2 }, g);

  // Cara en sombra (derecha) con halftone denso e hiladas
  const dDer = 'M 0 -158 L 16 132 L 154 98 Z';
  const clipDer = clipForma(g, dDer);
  svgEl('path', { d: dDer, fill: c.oscuro }, g);
  const derIn = svgEl('g', { 'clip-path': clipDer }, g);
  svgEl('rect', { x: -10, y: -165, width: 180, height: 310, fill: tr.fina, opacity: '0.85' }, derIn);
  for (let y = -110; y <= 110; y += 22) {
    svgEl('line', { x1: 0, y1: y + 6, x2: 160, y2: y - 14, stroke: '#1E140A', 'stroke-width': 2, opacity: '0.42' }, derIn);
  }
  svgEl('path', { d: dDer, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.2 }, g);

  // Piramidión dorado en la cúspide con destello
  const punta = svgEl('g', {}, g);
  svgEl('polygon', { points: '0,-158 -24,-116 4,-112', fill: LAB.lima, stroke: LAB.tinta, 'stroke-width': 1.8 }, punta);
  svgEl('polygon', { points: '0,-158 4,-112 24,-118', fill: LAB.ambar, stroke: LAB.tinta, 'stroke-width': 1.8 }, punta);

  // Portal de entrada oscuro en la cara frontal
  svgEl('path', { d: 'M -52 126 V 86 Q -38 72 -24 86 V 128 Z', fill: '#14100C', stroke: LAB.tinta, 'stroke-width': 2 }, g);

  // Dunas de arena esculpidas en primer plano
  svgEl('path', { d: 'M -196 124 Q -108 98 -24 128 T 188 118 L 188 148 H -196 Z', fill: '#D99B38', stroke: LAB.tinta, 'stroke-width': 1.8 }, g);
  svgEl('path', { d: 'M -196 136 Q -90 116 14 140 T 188 134 L 188 152 H -196 Z', fill: '#A86E1D', opacity: '0.75' }, g);

  return {
    puntos: { cima: [0, -158], entrada: [-38, 102] },
    actualizar(p, t) {
      const q = ease.out(lim(p));
      const escS = 1 + 0.08 * Math.sin(t * 2.4) + 0.14 * Math.sin(Math.PI * q);
      sol.setAttribute('transform', `translate(92 -106) scale(${escS.toFixed(3)})`);
      punta.setAttribute('opacity', (0.88 + 0.12 * Math.sin(t * 6 + q * 12)).toFixed(3));
    },
  };
}

/** 10. CORAZÓN — Corazón anatómico-editorial 2.5D con arco aórtico, vasos y pulso ECG vivo. */
function corazon(g, kit, op) {
  const c = acento(op.acento || 'naranja');
  const tr = tramasDe(g, kit);
  const organo = svgEl('g', {}, g);

  // Vena cava superior (azul editorial) y arteria pulmonar
  svgEl('path', { d: 'M -52 -64 L -56 -136 H -28 L -24 -64 Z', fill: '#2563EB', stroke: LAB.tinta, 'stroke-width': 2.2 }, organo);
  svgEl('ellipse', { cx: -42, cy: -136, rx: 14, ry: 5, fill: '#1E3A8A', stroke: LAB.tinta, 'stroke-width': 1.8 }, organo);

  // Arco aórtico rojo/naranja con 3 ramas superiores saliendo del arco
  [-2, 16, 34].forEach((x) => {
    svgEl('rect', { x, y: -146, width: 12, height: 42, rx: 4, fill: LAB.rojo, stroke: LAB.tinta, 'stroke-width': 1.8 }, organo);
  });
  svgEl('path', { d: 'M -12 -64 C -12 -136 58 -144 64 -76 L 38 -70 C 34 -108 14 -108 14 -64 Z', fill: LAB.rojo, stroke: LAB.tinta, 'stroke-width': 2.2 }, organo);

  // Cuerpo muscular asimétrico del corazón con sombra halftone y arterias coronarias
  const dCor = 'M -6 124 C -84 74 -118 4 -94 -54 C -78 -92 -28 -96 -6 -62 C 18 -94 74 -84 94 -38 C 114 14 78 88 -6 124 Z';
  const clipCor = clipForma(organo, dCor);
  svgEl('path', { d: dCor, fill: LAB.rojo }, organo);
  const corIn = svgEl('g', { 'clip-path': clipCor }, organo);
  // Sombra curva 2.5D profunda + halftone
  svgEl('path', { d: 'M 18 -96 C 68 -48 76 34 -18 134 H 124 V -96 Z', fill: '#991B1B', opacity: '0.68' }, corIn);
  svgEl('path', { d: 'M 4 -96 C 54 -48 62 34 -32 134 H 124 V -96 Z', fill: tr.fina, opacity: '0.82' }, corIn);
  // Vasos coronarios finos ramificados
  svgEl('path', { d: 'M 8 -54 Q -4 -6 -22 44 M -2 -14 Q 24 8 38 42 M -14 16 Q -42 32 -54 58', fill: 'none', stroke: '#7F1D1D', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: '0.72' }, corIn);
  // Arco especular crema en el ventrículo izquierdo
  svgEl('path', { d: 'M -76 -40 C -84 -10 -76 28 -54 58', fill: 'none', stroke: LAB.blanco, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: '0.52' }, corIn);
  svgEl('path', { d: dCor, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.4 }, organo);

  // Trazo de electrocardiograma (ECG) luminoso cruzando por delante
  const ecg = svgEl('path', {
    d: 'M -154 8 H -64 L -46 -22 L -28 42 L -8 -54 L 14 26 L 32 8 H 154',
    fill: 'none', stroke: LAB.lima, 'stroke-width': 5.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    'stroke-dasharray': '420', 'stroke-dashoffset': '0',
  }, g);

  return {
    puntos: { centro: [0, 8], aorta: [16, -138] },
    actualizar(p, t) {
      const q = ease.out(lim(p));
      const fase = (t * (1.25 + 0.9 * q)) % 1;
      const lat = fase < 0.14 ? Math.sin((fase / 0.14) * Math.PI) : fase < 0.30 ? Math.sin(((fase - 0.14) / 0.16) * Math.PI) * 0.55 : 0;
      const s = 1 + lat * (0.09 + 0.08 * q);
      organo.setAttribute('transform', `scale(${s.toFixed(3)})`);
      ecg.setAttribute('stroke-dashoffset', (420 - ((t * 190 + q * 420) % 420)).toFixed(1));
    },
  };
}

/** 11. LIBRO — Libro de tapa dura 2.5D abierto con lomo, esquinas doradas, hoja animada y listón. */
function libro(g, kit, op) {
  const c = acento(op.acento || 'azul');
  const tr = tramasDe(g, kit);

  // Tapa dura con grosor 2.5D y esquinas doradas
  svgEl('path', { d: 'M -178 -72 H 178 V 104 Q 0 120 -178 104 Z', fill: c.oscuro, transform: 'translate(0 12)' }, g);
  svgEl('path', { d: 'M -178 -76 H 178 V 100 Q 0 116 -178 100 Z', fill: c.base, stroke: LAB.tinta, 'stroke-width': 2.2 }, g);
  // Esquinas metálicas doradas
  svgEl('polygon', { points: '-178,-76 -152,-76 -178,-50', fill: LAB.ambar }, g);
  svgEl('polygon', { points: '178,-76 152,-76 178,-50', fill: LAB.ambar }, g);
  svgEl('polygon', { points: '-178,100 -152,100 -178,74', fill: LAB.ambar }, g);
  svgEl('polygon', { points: '178,100 152,100 178,74', fill: LAB.ambar }, g);

  // Bloque de hojas apiladas en los costados
  svgEl('path', { d: 'M -164 88 Q -82 74 0 92 Q 82 74 164 88 V 98 Q 82 86 0 102 Q -82 86 -164 98 Z', fill: '#CBD5E1', stroke: LAB.tinta, 'stroke-width': 1.6 }, g);

  // Páginas arqueadas izquierda y derecha con sombra en el pliegue central
  svgEl('path', { d: 'M -162 -92 Q -82 -108 0 -86 V 90 Q -82 70 -162 86 Z', fill: LAB.blanco, stroke: LAB.tinta, 'stroke-width': 2 }, g);
  svgEl('path', { d: 'M 0 -86 Q 82 -108 162 -92 V 86 Q 82 70 0 90 Z', fill: '#EDEAE0', stroke: LAB.tinta, 'stroke-width': 2 }, g);
  // Sombra halftone en el pliegue central
  svgEl('rect', { x: -24, y: -90, width: 48, height: 180, fill: tr.fina, opacity: '0.55' }, g);

  // Renglones + esquema gráfico en la página izquierda
  for (let i = 0; i < 4; i += 1) {
    svgEl('line', { x1: -140, y1: -62 + i * 20, x2: -32, y2: -58 + i * 20, stroke: '#64748B', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
  }
  svgEl('rect', { x: -140, y: 22, width: 106, height: 42, rx: 6, fill: c.base, opacity: '0.25', stroke: c.base, 'stroke-width': 1.8 }, g);
  svgEl('path', { d: 'M -126 52 L -102 34 L -82 46 L -50 28', fill: 'none', stroke: LAB.naranja, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);

  // Renglones en la página derecha
  for (let i = 0; i < 6; i += 1) {
    svgEl('line', { x1: 26, y1: -60 + i * 22, x2: 140 - (i === 5 ? 40 : 0), y2: -64 + i * 22, stroke: '#64748B', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
  }

  // Hoja animada pasando de derecha a izquierda
  const hoja = svgEl('path', { d: 'M 0 -86 Q 76 -112 152 -94 V 84 Q 76 68 0 90 Z', fill: '#FFFFFF', stroke: LAB.tinta, 'stroke-width': 2 }, g);

  // Listón marcador rojo colgando del centro
  svgEl('path', { d: 'M -8 86 L -14 146 L -2 134 L 10 146 L 6 86 Z', fill: LAB.rojo, stroke: LAB.tinta, 'stroke-width': 1.8 }, g);

  return {
    puntos: { lomo: [0, 96], pagina: [84, -12] },
    actualizar(p, t) {
      const q = ease.out(lim(p));
      const sx = Math.cos((q * 0.92 + 0.04 * Math.sin(t * 2)) * Math.PI);
      hoja.setAttribute('transform', `scale(${sx.toFixed(3)} 1)`);
    },
  };
}

/** 12. TROFEO — Copa de campeonato 2.5D con asas barrocas, reflejo metálico, placa y destellos. */
function trofeo(g, kit, op) {
  const c = acento(op.acento || 'ambar');
  const tr = tramasDe(g, kit);
  const copa = svgEl('g', {}, g);

  // Pedestal escalonado de mármol oscuro con placa grabada dorada
  svgEl('path', { d: 'M -84 128 H 84 L 74 92 H -74 Z', fill: '#1A1F33', stroke: LAB.tinta, 'stroke-width': 2.2 }, copa);
  svgEl('rect', { x: -64, y: 78, width: 128, height: 16, rx: 4, fill: '#2B3352', stroke: LAB.tinta, 'stroke-width': 1.8 }, copa);
  svgEl('rect', { x: -42, y: 102, width: 84, height: 18, rx: 3, fill: c.base, stroke: LAB.tinta, 'stroke-width': 1.5 }, copa);
  svgEl('line', { x1: -28, y1: 111, x2: 28, y2: 111, stroke: c.oscuro, 'stroke-width': 3, 'stroke-linecap': 'round' }, copa);

  // Tallo torneado con anillos metálicos
  svgEl('path', { d: 'M -18 28 H 18 L 28 78 H -28 Z', fill: c.oscuro, stroke: LAB.tinta, 'stroke-width': 2 }, copa);
  svgEl('ellipse', { cx: 0, cy: 52, rx: 24, ry: 8, fill: c.base, stroke: LAB.tinta, 'stroke-width': 1.8 }, copa);

  // Asas laterales esculpidas en S con volumen
  svgEl('path', { d: 'M -84 -102 C -144 -102 -148 -18 -76 -4', fill: 'none', stroke: c.oscuro, 'stroke-width': 18, 'stroke-linecap': 'round' }, copa);
  svgEl('path', { d: 'M -84 -102 C -144 -102 -148 -18 -76 -4', fill: 'none', stroke: c.base, 'stroke-width': 11, 'stroke-linecap': 'round' }, copa);
  svgEl('path', { d: 'M 84 -102 C 144 -102 148 -18 76 -4', fill: 'none', stroke: c.oscuro, 'stroke-width': 18, 'stroke-linecap': 'round' }, copa);
  svgEl('path', { d: 'M 84 -102 C 144 -102 148 -18 76 -4', fill: 'none', stroke: c.base, 'stroke-width': 11, 'stroke-linecap': 'round' }, copa);

  // Cáliz principal con banda especular vertical metálica y sombra halftone
  const dCaliz = 'M -88 -124 H 88 C 88 -18 52 34 0 34 C -52 34 -88 -18 -88 -124 Z';
  const clipTr = clipForma(copa, dCaliz);
  svgEl('path', { d: dCaliz, fill: c.base }, copa);
  const trIn = svgEl('g', { 'clip-path': clipTr }, copa);
  // Banda especular vertical crema (aspecto metal pulido)
  svgEl('path', { d: 'M -58 -128 H -32 C -32 -32 -18 18 -8 38 H -36 C -48 16 -58 -36 -58 -128 Z', fill: LAB.blanco, opacity: '0.62' }, trIn);
  // Sombra curva 2.5D en el costado derecho + halftone
  svgEl('path', { d: 'M 22 -128 H 96 V 42 H -4 C 24 14 34 -42 22 -128 Z', fill: c.oscuro, opacity: '0.65' }, trIn);
  svgEl('path', { d: 'M 10 -128 H 96 V 42 H -16 C 14 14 24 -42 10 -128 Z', fill: tr.fina, opacity: '0.82' }, trIn);
  svgEl('path', { d: dCaliz, fill: 'none', stroke: LAB.tinta, 'stroke-width': 2.4 }, copa);

  // Borde superior 3D elíptico del cáliz
  svgEl('ellipse', { cx: 0, cy: -124, rx: 88, ry: 16, fill: c.oscuro, stroke: LAB.tinta, 'stroke-width': 2.2 }, copa);
  svgEl('ellipse', { cx: 0, cy: -124, rx: 74, ry: 10, fill: '#78350F' }, copa);

  // Estrella en relieve en el pecho del cáliz
  svgEl('polygon', { points: '0,-80 9,-58 32,-56 14,-41 20,-18 0,-30 -20,-18 -14,-41 -32,-56 -9,-58', fill: LAB.blanco, stroke: LAB.tinta, 'stroke-width': 1.8 }, copa);

  // Tres destellos de estrella animados
  const brillos = [[-96, -138, 16], [98, -118, 13], [46, -158, 11]].map(([x, y, r]) =>
    svgEl('path', {
      d: `M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z`,
      fill: LAB.lima,
    }, g)
  );

  return {
    puntos: { cima: [0, -136], placa: [0, 110] },
    actualizar(p, t) {
      const q = ease.out(lim(p));
      const esc = 1 + 0.08 * Math.sin(Math.PI * q);
      copa.setAttribute('transform', `scale(${esc.toFixed(3)})`);
      brillos.forEach((b, i) => {
        const s = 0.5 + 0.7 * Math.abs(Math.sin(t * 4.5 + i * 1.4 + q * 6));
        b.setAttribute('opacity', lim(s).toFixed(3));
      });
    },
  };
}

export const OBJETOS_EDITORIAL = Object.freeze({
  auto,
  avion,
  cohete,
  barco,
  arbol,
  perro,
  gato,
  planeta,
  piramide,
  corazon,
  libro,
  trofeo,
});
