// Huesos del maniquí: ángulos de la postura -> puntos y giros que usa el dibujo (`cuerpo.js`). Metros; x < 0 es su lado derecho.
// Con todo en 0 el resultado es exactamente la postura de la muestra aprobada (manos agarradas al asiento).
import { MathUtils, Matrix3, Matrix4, Vector3 } from 'three';

const { lerp, degToRad } = MathUtils;
const suave = (x) => MathUtils.smootherstep(x, 0, 1);
export const HOMBRO = new Vector3(0.196, 1.070, -0.012);
export const CODO = new Vector3(0.262, 0.806, -0.078);
export const MUNECA = new Vector3(0.244, 0.560, 0.040);
const MUSLO = 0.44; const ESPINILLA = 0.43;

/** Altura del punto más bajo de la suela (borde de la punta o del talón). */
export function alturaSuela({ muslo, espinilla, pie }) {
  const giro = espinilla + pie; const tobillo = 0.548 - Math.sin(muslo) * MUSLO - Math.cos(espinilla) * ESPINILLA;
  return tobillo + Math.min(Math.sin(giro) * 0.168, Math.sin(giro) * -0.068) - Math.cos(giro) * 0.101;
}
const SUELO = alturaSuela({ muslo: 0.035, espinilla: -0.03, pie: 0.03 });

/** Ángulos absolutos de una pierna. rodilla y extension van de 0 a 1; tobillo de -1 (punta lejos) a 1 (hacia ti); talon: radianes que se despega. */
export function pierna({ rodilla = 0, extension = 0, tobillo = 0, talon = 0 }) {
  let muslo = lerp(lerp(0.035, -0.05, extension), -0.61, rodilla); // negativo = por encima de la horizontal (rodilla arriba: 35°)
  const espinilla = lerp(-0.03, 1.45, extension);
  const neutro = lerp(0.03, 0.15, extension);
  const pie = (tobillo < 0 ? lerp(neutro, -0.61, -tobillo) : lerp(neutro, 0.32, tobillo)) - talon;
  // El suelo empuja: si la suela lo atravesara, sube el muslo lo justo (con un margen suave de 2 mm).
  const falta = SUELO - alturaSuela({ muslo, espinilla, pie }); const sube = (falta + Math.hypot(falta, 0.002) - 0.002) / 2;
  if (sube > 0) muslo = Math.asin(Math.sin(muslo) - sube / MUSLO);
  return { muslo, espinilla, pie, extension };
}

/** Puntos de una pierna, para medir el encuadre. */
export function puntosPierna(lado, a) {
  const cad = new Vector3(lado * 0.098, 0.548, 0);
  const rod = cad.clone().add(new Vector3(lado * 0.02, -Math.sin(a.muslo) * MUSLO, Math.cos(a.muslo) * MUSLO));
  const b = new Vector3(0, -Math.cos(a.espinilla), Math.sin(a.espinilla)); const fb = new Vector3(0, Math.sin(a.espinilla), Math.cos(a.espinilla));
  const tob = rod.clone().addScaledVector(b, ESPINILLA);
  const pt = fb.clone().multiplyScalar(Math.cos(a.pie)).addScaledVector(b, -Math.sin(a.pie)); const pb = b.clone().multiplyScalar(Math.cos(a.pie)).addScaledVector(fb, Math.sin(a.pie));
  return { rod, tob, punta: tob.clone().addScaledVector(pt, 0.175).addScaledVector(pb, 0.075), talon: tob.clone().addScaledVector(pt, -0.07).addScaledVector(pb, 0.10) };
}

// Marco de un hueso: y' contra el hueso, z' al frente; `giro` lo tuerce sobre su eje.
function marco(dir, giro = 0) {
  const y = dir.clone().normalize().negate(); const z = new Vector3(0, 0, 1).addScaledVector(y, -y.z).normalize(); const x = new Vector3().crossVectors(y, z);
  return new Matrix4().makeBasis(x, y, z).multiply(new Matrix4().makeRotationY(giro));
}
const giroDesde = (base, ahora) => new Matrix3().setFromMatrix4(ahora.multiply(base.clone().transpose()));
const DIR_BRAZO = CODO.clone().sub(HOMBRO); const DIR_ANTE = MUNECA.clone().sub(CODO); const LB = DIR_BRAZO.length(); const LA = DIR_ANTE.length();
const uB = DIR_BRAZO.clone().normalize(); const uA = DIR_ANTE.clone().normalize(); const ABAJO = new Vector3(0, -1, 0);
const enPlano = (grados, z) => new Vector3(Math.sin(degToRad(grados)), -Math.cos(degToRad(grados)), z).normalize();

/** Los dos brazos son simétricos. alza: 0 = mano en la silla, 1 = brazo arriba (165°) con la palma al frente. Antebrazo y mano siguen con un poco de retraso; suelta: 1 = dedos abiertos. */
export function brazos({ alza, alzaAnte = alza, alzaMano = alza, suelta = 0 }) {
  const de = (a) => lerp(14, 165, a);
  const angulo = lerp(14, 165, alza); const libre = suave(alza / 0.4);
  const hombro = HOMBRO.clone().add(new Vector3(-0.012, 0.022, 0).multiplyScalar(suave((alza - 0.3) / 0.7)));
  const db = uB.clone().lerp(enPlano(angulo, 0.05), libre).normalize(); if (libre < 1) { const e = enPlano(angulo, lerp(uB.z, 0.05, libre)); db.copy(e); if (alza === 0) db.copy(uB); }
  const da = uA.clone().lerp(enPlano(de(alzaAnte) + lerp(15, 6, alzaAnte), 0.10), libre).normalize();
  const dm = ABAJO.clone().lerp(enPlano(de(alzaMano) + lerp(12, 3, alzaMano), 0.06), libre).normalize();
  const codo = hombro.clone().addScaledVector(db, LB); const muneca = codo.clone().addScaledVector(da, LA);
  const t = libre * Math.PI / 2; const palma = MathUtils.smoothstep(Math.max(alza, alzaMano), 0, 0.3) * Math.PI / 2; // la palma mira al frente pronto: si no, queda en sombra a media altura
  return {
    hombro, codo, muneca, alza, abierta: suelta, punta: muneca.clone().addScaledVector(dm, 0.19),
    rBrazo: giroDesde(marco(uB), marco(db, t * 0.25)), rAnte: giroDesde(marco(uA), marco(da, palma * 0.65)), rMano: giroDesde(marco(ABAJO), marco(dm, palma)),
  };
}

/** Cámara: giro 0 = de frente, 90 = su perfil derecho, negativo = lado izquierdo. */
export function camara({ giro, altura, escala, mira }) {
  const g = degToRad(giro); const e = degToRad(altura); const m = new Vector3(...mira);
  const ojo = m.clone().add(new Vector3(-Math.sin(g) * Math.cos(e), Math.sin(e), Math.cos(g) * Math.cos(e)).multiplyScalar(4.56));
  const w = m.clone().sub(ojo).normalize(); const s = new Vector3().crossVectors(w, new Vector3(0, 1, 0)).normalize();
  return { ojo, w, s, v: new Vector3().crossVectors(s, w), focal: 1.8 * escala, lado: giro < 0 ? -1 : 1 };
}
/** Punto del mundo -> píxel del lienzo de 720×1280. */
export function proyectar(c, p) {
  const d = p.clone().sub(c.ojo); const k = (1280 * c.focal) / d.dot(c.w);
  return [360 + d.dot(c.s) * k, 640 - d.dot(c.v) * k];
}
