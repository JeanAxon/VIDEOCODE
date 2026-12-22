// Principios de animación 2D y Acting determinista (@libreria/papel2d/acting2d.js).
// Squash & stretch con conservación de volumen, anticipación/overshoot, follow-through, arcos y micro-acting.
import { lim, mezcla, ease, tramo, hash01 } from './fx2d.js';
import { posicionarGrupo } from './svgPapel.js';

/**
 * Calcula escala `{ sx, sy }` conservando el volumen (área = 1).
 * `energia > 0` estira verticalmente (sy > 1, sx < 1); `energia < 0` aplasta (sy < 1, sx > 1).
 */
export function calcularSquashStretch(energia = 0, { escalaBase = 1, maxDeformacion = 0.35 } = {}) {
  const e = lim(Number.isFinite(energia) ? energia : 0, -maxDeformacion, maxDeformacion);
  const sy = 1 + e;
  const sx = 1 / Math.max(0.45, sy);
  return {
    sx: sx * escalaBase,
    sy: sy * escalaBase,
  };
}

/**
 * Coreografía determinista de 4 fases sobre progreso `p` [0..1]:
 * 1. Anticipación (retroceso + squash breve)
 * 2. Impulso rápido (stretch en dirección del movimiento)
 * 3. Impacto / llegada (squash de absorción)
 * 4. Asentamiento (overshoot amortiguado hacia 1)
 */
export function evaluarAccionConPeso(
  p,
  {
    fAnticipacion = 0.18,
    fImpulso = 0.44,
    fuerzaAnticipacion = 0.14,
    fuerzaStretch = 0.22,
    fuerzaSquash = 0.24,
    overshoot = 0.1,
  } = {}
) {
  const u = lim(p, 0, 1);
  if (u <= 0) return { q: 0, sx: 1, sy: 1, rotExtra: 0, fase: 'reposo' };
  if (u >= 1) return { q: 1, sx: 1, sy: 1, rotExtra: 0, fase: 'asentado' };

  const tAnt = lim(fAnticipacion, 0.05, 0.35);
  const tImp = lim(fImpulso, tAnt + 0.12, 0.8);

  if (u < tAnt) {
    const k = u / tAnt;
    const seno = Math.sin(k * Math.PI);
    const { sx, sy } = calcularSquashStretch(-fuerzaAnticipacion * 1.1 * seno);
    return {
      q: -fuerzaAnticipacion * seno,
      sx,
      sy,
      rotExtra: -6 * seno,
      fase: 'anticipacion',
    };
  }

  if (u < tImp) {
    const k = (u - tAnt) / (tImp - tAnt);
    const q = ease.inOut(k);
    const seno = Math.sin(k * Math.PI);
    const { sx, sy } = calcularSquashStretch(fuerzaStretch * seno);
    return {
      q,
      sx,
      sy,
      rotExtra: 8 * seno,
      fase: 'impulso',
    };
  }

  const k = (u - tImp) / (1 - tImp);
  const amort = Math.exp(-5.2 * k);
  const rebote = Math.sin(k * Math.PI * 2.5) * amort;
  const q = 1 + overshoot * Math.sin(k * Math.PI) * Math.exp(-3.2 * k);
  const { sx, sy } = calcularSquashStretch(-fuerzaSquash * rebote);
  return {
    q,
    sx,
    sy,
    rotExtra: -4 * rebote,
    fase: 'asentamiento',
  };
}

/**
 * Follow-through / acción secundaria amortiguada tras un evento en `tEvento`.
 * Ideal para partes secundarias (cabello, corbata, papel, brazo libre, insignia) que reaccionan 2–4 frames después.
 */
export function calcularFollowThrough(
  t,
  tEvento = 0,
  { retardo = 0.07, duracion = 0.55, amplitud = 1, frecuencia = 13, amortiguacion = 5.5 } = {}
) {
  const dt = t - (tEvento + retardo);
  if (dt <= 0 || dt > duracion) return 0;
  const u = dt / duracion;
  const envolvente = Math.exp(-amortiguacion * u) * (1 - u * u);
  return Math.sin(dt * frecuencia) * amplitud * envolvente;
}

/**
 * Calcula una inclinación secundaria natural por desplazamiento/arrastre horizontal.
 */
export function evaluarPenduloSecundario(t, velocidadX = 0, { inercia = 0.08, fase = 0, amplitudBase = 2.2 } = {}) {
  const arrastre = lim(-velocidadX * inercia, -18, 18);
  const vaiven = Math.sin(t * 3.4 + fase) * amplitudBase;
  return arrastre + vaiven;
}

/**
 * Trayectoria orgánica en arco parabólico de `desde` a `hasta` con squash/stretch e inclinación tangente.
 * Reemplaza traslaciones robóticas en línea recta.
 */
export function evaluarArcoOrganico(
  p,
  desde = { x: 200, y: 600 },
  hasta = { x: 520, y: 560 },
  { alturaArco = 110, escalaInicio = 1, escalaFin = 1, inclinacionMax = 14, squash = 0.2 } = {}
) {
  const u = lim(p, 0, 1);
  const e = ease.inOut(u);
  const x = mezcla(desde.x, hasta.x, e);
  const yBase = mezcla(desde.y, hasta.y, e);
  const arco = Math.sin(Math.PI * e) * alturaArco;
  const y = yBase - arco;

  // Derivada aproximada del arco para inclinar suavemente en la dirección del vuelo
  const dirX = hasta.x >= desde.x ? 1 : -1;
  const pendiente = Math.cos(Math.PI * e) * dirX;
  const rot = lim(-pendiente * inclinacionMax, -24, 24) * Math.sin(Math.PI * u);

  // Estiramiento en vuelo, ligero squash al despegar y aterrizar
  let energia = 0;
  if (u < 0.14) energia = -squash * Math.sin((u / 0.14) * Math.PI);
  else if (u > 0.82) energia = -squash * 1.15 * Math.sin(((u - 0.82) / 0.18) * Math.PI);
  else energia = squash * 0.85 * Math.sin(Math.PI * ((u - 0.14) / 0.68));

  const sBase = mezcla(escalaInicio, escalaFin, e);
  const { sx, sy } = calcularSquashStretch(energia, { escalaBase: sBase });
  return { x, y, sx, sy, rot, op: u <= 0.002 ? 0 : 1 };
}

/**
 * Micro-acting vivo y determinista para holds de personajes y objetos (evita planos congelados).
 * Incluye respiración en doble frecuencia, parpadeo natural no-senoidal y pulso de habla.
 */
export function evaluarMicroActing(
  t,
  { semilla = 1, hablando = false, intensidad = 1.0, periodoParpadeo = 3.3 } = {}
) {
  const ts = Number.isFinite(t) ? t : 0;
  const sem = Number.isFinite(Number(semilla)) ? Number(semilla) : 1;
  const fase = hash01(sem * 31) * Math.PI * 2;

  // Respiración orgánica (dos frecuencias no armónicas)
  const respiracionY = (Math.sin(ts * 2.1 + fase) * 0.72 + Math.sin(ts * 0.95 + fase * 1.7) * 0.28) * 3.5 * intensidad;
  const inclinacionRot = Math.sin(ts * 1.35 + fase * 0.6) * 1.4 * intensidad;

  // Parpadeo natural cada ~periodoParpadeo segundos (duración ~0.13 s)
  const faseCiclo = ((ts + hash01(sem * 53) * periodoParpadeo) % periodoParpadeo) / periodoParpadeo;
  const parpadeo = faseCiclo > 0.94 && faseCiclo < 0.985 ? 1 : 0;

  // Pulso de habla y mirada sutil
  const pulsoHabla = hablando
    ? lim(0.5 + 0.5 * Math.sin(ts * 24 + fase) * Math.cos(ts * 9.3 + sem), 0, 1)
    : 0;
  const miradaX = Math.sin(ts * 0.65 + fase) * 2.2 * intensidad;
  const miradaY = Math.cos(ts * 0.48 + fase * 1.3) * 1.2 * intensidad;

  return {
    respiracionY,
    inclinacionRot,
    parpadeo,
    pulsoHabla,
    miradaX,
    miradaY,
  };
}

function posicionarDestino(obj, { x, y, sx, sy, rot, op }) {
  if (!obj) return;
  if (typeof obj.poner === 'function') {
    obj.poner({ x, y, sx, sy, r: rot, op });
  } else if (obj.tagName) {
    posicionarGrupo(obj, { x, y, sx, sy, rot, opacidad: op });
  }
}

/**
 * Aplica un gesto expresivo completo de principio de animación a cualquier objeto `papel2d` o `<g>` SVG.
 * Tipos: `'aterrizar' | 'selloImpacto' | 'sobresalto' | 'asentir' | 'negar' | 'empujar' | 'flotarVivo'`.
 */
export function aplicarActingObjeto(
  obj,
  t,
  {
    tipo = 'aterrizar',
    tInicio = 0.08,
    duracion = 0.65,
    x = 360,
    y = 560,
    escala = 1,
    rotBase = 0,
    altura = 160,
    direccion = 1,
    intensidad = 1,
    semilla = 1,
  } = {}
) {
  const ts = Number.isFinite(t) ? t : 0;
  const u = lim((ts - tInicio) / Math.max(0.05, duracion), 0, 1);

  if (tipo === 'flotarVivo') {
    const m = evaluarMicroActing(ts, { semilla, intensidad });
    const { sx, sy } = calcularSquashStretch(m.respiracionY * 0.008, { escalaBase: escala });
    posicionarDestino(obj, {
      x: x + m.miradaX * 2.2,
      y: y + m.respiracionY * 1.8,
      sx,
      sy,
      rot: rotBase + m.inclinacionRot * 1.5,
      op: 1,
    });
    return;
  }

  if (ts < tInicio && (tipo === 'aterrizar' || tipo === 'selloImpacto')) {
    posicionarDestino(obj, { x, y: y - altura, sx: escala, sy: escala, rot: rotBase, op: 0 });
    return;
  }

  if (tipo === 'aterrizar') {
    const op = tramo(u, 0, 0.12, ease.out);
    if (u < 0.58) {
      const k = u / 0.58;
      const caida = k * k;
      const { sx, sy } = calcularSquashStretch(0.24 * k * intensidad, { escalaBase: escala });
      posicionarDestino(obj, { x, y: mezcla(y - altura, y, caida), sx, sy, rot: rotBase, op });
    } else {
      const k = (u - 0.58) / 0.42;
      const amort = Math.exp(-5.5 * k);
      const energia = -0.28 * Math.sin(k * Math.PI * 2.2) * amort * intensidad;
      const { sx, sy } = calcularSquashStretch(energia, { escalaBase: escala });
      const reboteY = Math.max(0, Math.sin(k * Math.PI)) * 14 * amort * intensidad;
      posicionarDestino(obj, { x, y: y - reboteY, sx, sy, rot: rotBase, op: 1 });
    }
    return;
  }

  if (tipo === 'selloImpacto') {
    const act = evaluarAccionConPeso(u, {
      fAnticipacion: 0.16,
      fImpulso: 0.42,
      fuerzaStretch: 0.25 * intensidad,
      fuerzaSquash: 0.28 * intensidad,
    });
    const sc = mezcla(1.85, 1.0, lim(act.q, -0.2, 1.12)) * escala;
    const op = tramo(u, 0, 0.15, ease.out);
    posicionarDestino(obj, {
      x,
      y,
      sx: sc * act.sx,
      sy: sc * act.sy,
      rot: rotBase + act.rotExtra * 0.7,
      op,
    });
    return;
  }

  if (tipo === 'sobresalto') {
    const salto = Math.sin(u * Math.PI) * 34 * intensidad;
    const energia = (u < 0.22 ? -0.2 : u < 0.62 ? 0.22 : -0.14 * (1 - u)) * intensidad;
    const { sx, sy } = calcularSquashStretch(energia, { escalaBase: escala });
    const temblor = u > 0.25 && u < 0.85 ? Math.sin(u * 48) * 4 * (1 - u) * intensidad : 0;
    posicionarDestino(obj, { x: x + temblor, y: y - salto, sx, sy, rot: rotBase + temblor * 0.5, op: 1 });
    return;
  }

  if (tipo === 'asentir') {
    const ciclo = Math.sin(u * Math.PI * 4) * (1 - u * 0.55) * intensidad;
    const { sx, sy } = calcularSquashStretch(-ciclo * 0.06, { escalaBase: escala });
    posicionarDestino(obj, { x, y: y + ciclo * 9, sx, sy, rot: rotBase + ciclo * 5, op: 1 });
    return;
  }

  if (tipo === 'negar') {
    const ciclo = Math.sin(u * Math.PI * 5) * (1 - u * 0.5) * intensidad;
    posicionarDestino(obj, { x: x + ciclo * 12, y, sx: escala, sy: escala, rot: rotBase + ciclo * 6, op: 1 });
    return;
  }

  if (tipo === 'empujar') {
    const act = evaluarAccionConPeso(u, {
      fAnticipacion: 0.24,
      fImpulso: 0.52,
      fuerzaAnticipacion: 0.22,
      fuerzaStretch: 0.2 * intensidad,
      fuerzaSquash: 0.18 * intensidad,
    });
    const dx = act.q * 48 * direccion * intensidad;
    posicionarDestino(obj, {
      x: x + dx,
      y,
      sx: escala * act.sx,
      sy: escala * act.sy,
      rot: rotBase + act.rotExtra * direccion,
      op: 1,
    });
  }
}
