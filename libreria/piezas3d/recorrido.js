// Plano secuencia: una sola cámara que pasa por varios encuadres sin frenar en cada uno. Solo cuentas, sin estado: el mismo segundo da la misma cámara.
// Un encuadre es { mira: [x, y, z], d, az, el, rollo, fov } (grados) o { pos: [x, y, z], mira, fov }. Puede cambiar en cada fotograma (seguir a alguien, sus ojos).
const G = Math.PI / 180;
const BASE = { rollo: 0, fov: 30, foco: 0, piso: 0 };

/** Cualquier encuadre, dicho como distancia y ángulos alrededor de lo que mira. */
export function encuadreDe(s) {
  if (!s.pos) return { ...BASE, az: 0, el: 0, ...s };
  const { pos, ...r } = s, [x, y, z] = pos.map((v, i) => v - s.mira[i]), d = Math.max(1e-4, Math.hypot(x, y, z));
  return { ...BASE, ...r, d, az: Math.atan2(x, z) / G, el: Math.asin(Math.max(-1, Math.min(1, y / d))) / G };
}
/** Dónde queda la cámara de un encuadre. Nunca baja del suelo: se frena con suavidad a 12 cm (piso: null lo quita). */
export function posicionDe({ mira: [x, y, z], d, az, el, piso = 0 }) {
  const p = [x + d * Math.sin(az * G) * Math.cos(el * G), y + d * Math.sin(el * G), z + d * Math.cos(az * G) * Math.cos(el * G)];
  if (piso !== null) { const m = piso + .12, k = .12, h = Math.max(0, k - Math.abs(p[1] - m)) / k; p[1] = Math.max(p[1], m) + h * h * k / 4; }
  return p;
}

/** Pendiente en cada punto: sigue de largo si el movimiento continúa, y es cero donde se espera o se da la vuelta. */
const pendientes = (t, v) => v.map((_, i) => {
  if (!i || i === v.length - 1) return v[i].map(() => 0);
  const h0 = t[i] - t[i - 1], h1 = t[i + 1] - t[i], a = v[i].map((q, k) => (q - v[i - 1][k]) / h0), b = v[i].map((q, k) => (v[i + 1][k] - q) / h1);
  const la = Math.hypot(...a), lb = Math.hypot(...b); if (la < 1e-9 || lb < 1e-9 || (a.length === 1 && a[0] * b[0] <= 0)) return a.map(() => 0);
  const m = a.map((q, k) => (q * h1 + b[k] * h0) / (h0 + h1)), l = Math.hypot(...m), tope = 3 * Math.min(la, lb); return l > tope ? m.map((q) => q * tope / l) : m;
});

/**
 * claves: [{ t, queda, vuelta, ...encuadre }], en orden. t: segundo en que llega; queda: segundos que espera ahí; vuelta: giros enteros de más al llegar (1 o -1).
 * Entre dos claves gira por el lado corto. La distancia cambia por proporción: alejarse de 0,5 a 20 m se siente parejo.
 */
export function recorrer(u, claves) {
  const l = []; let az = null;
  for (const { t = 0, queda = 0, vuelta = 0, ...s } of claves) {
    const e = encuadreDe(s); if (az !== null) e.az += 360 * (Math.round((az - e.az) / 360) + vuelta); az = e.az;
    if (l.length && t <= l.at(-1).t) throw new Error(`recorrido: la clave de ${t} s llega antes de que acabe la anterior (${l.at(-1).t.toFixed(2)} s)`);
    l.push({ t, e }); if (queda > 0) l.push({ t: t + queda, e });
  }
  if (!l.length) throw new Error('recorrido: faltan claves');
  if (u <= l[0].t || l.length === 1) return { ...l[0].e }; if (u >= l.at(-1).t) return { ...l.at(-1).e };
  let i = 0; while (u > l[i + 1].t) i += 1;
  const t = l.map((q) => q.t), h = t[i + 1] - t[i], x = (u - t[i]) / h, x2 = x * x, x3 = x2 * x;
  const en = (saca) => { const v = l.map((q) => saca(q.e)), m = pendientes(t, v); return v[i].map((q, k) => (2 * x3 - 3 * x2 + 1) * q + (x3 - 2 * x2 + x) * h * m[i][k] + (3 * x2 - 2 * x3) * v[i + 1][k] + (x3 - x2) * h * m[i + 1][k]); };
  const r = { mira: en((e) => e.mira), d: Math.exp(en((e) => [Math.log(e.d)])[0]) }; for (const n of ['az', 'el', 'rollo', 'fov', 'foco']) r[n] = en((e) => [e[n]])[0];
  const A = l[i].e.piso, B = l[i + 1].e.piso; r.piso = A === null || B === null ? null : A + (B - A) * (3 * x2 - 2 * x3); return r;
}
