// Maniquí sentado, dibujado como una sola superficie continua (campo de distancias): sin juntas en las articulaciones.
// Unidades en metros. El cuerpo mira hacia +z; su lado derecho es x < 0. Ampliación de la muestra aprobada `_pruebas/maniqui_silla`:
// piernas, tobillos y brazos móviles, zonas rojas por lado y cámara por parámetros. Los ángulos se calculan en `esqueleto.js`.
import { brazos, camara, pierna, puntosPierna } from './esqueleto.js';

const VERTICE = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENTO = `#version 300 es
precision highp float;
uniform vec2 uTam; uniform float uRespiro;
// [0] = derecha, [1] = izquierda. uHueso: cos y sen de muslo y espinilla. uPie: cos y sen del pie, extensión. uZona: cadera, muslo, pantorrilla, hombro.
uniform vec4 uHueso[2]; uniform vec3 uPie[2]; uniform vec4 uZona[2];
uniform vec3 uHombro; uniform vec3 uCodo; uniform vec3 uMuneca; uniform mat3 uRB; uniform mat3 uRA; uniform mat3 uRM; uniform float uAlza; uniform float uAbierta;
uniform vec3 uOjo; uniform vec3 uCw; uniform vec3 uCs; uniform vec3 uCv; uniform float uFocal; uniform float uLado; uniform vec3 uBA; uniform vec3 uBB;
out vec4 salida;

float su(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float elip(vec3 p, vec3 r){ float a = length(p / r); float b = length(p / (r * r)); return a * (a - 1.) / max(b, 1e-4); }
float cono(vec3 p, vec3 a, vec3 b, float r1, float r2){ vec3 d = b - a; float h = clamp(dot(p - a, d) / dot(d, d), 0., 1.); return length(p - a - d * h) - mix(r1, r2, h); }
float huso(vec3 p, vec3 a, vec3 b, float r){ vec3 c = (a + b) * .5; vec3 e = b - a; float l = length(e); e /= l; float y = dot(p - c, e); float x = length(p - c - e * y); vec2 q = vec2(x, y); vec2 s = vec2(r, l * .5); float k = length(q / s); return k * (k - 1.) / max(length(q / (s * s)), 1e-4); }
float caja(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }

/* ---- piernas ---- */
const float LM = .44; const float LP = .43;
struct Pierna { vec3 m; vec3 e; vec3 f; float o; };
Pierna pierna(vec3 p, float lado){
  Pierna r; r.o = lado; int i = lado < 0. ? 0 : 1; vec4 h = uHueso[i]; vec2 g = uPie[i].xy;
  vec3 a = vec3(0., -h.y, h.x); vec3 fa = vec3(0., h.x, h.y);
  vec3 cad = vec3(lado * .098, .548, .0); vec3 q = p - cad; q.x -= lado * .02 * clamp(dot(q, a) / LM, 0., 1.);
  r.m = vec3(q.x, dot(q, a), dot(q, fa));
  vec3 rod = cad + a * LM + vec3(lado * .02, 0., 0.);
  vec3 b = vec3(0., -h.z, h.w); vec3 fb = vec3(0., h.w, h.z); q = p - rod;
  r.e = vec3(q.x, dot(q, b), dot(q, fb));
  vec3 tob = q - b * LP; vec3 pt = fb * g.x - b * g.y; vec3 pb = b * g.x + fb * g.y;
  r.f = vec3(tob.x, dot(tob, pb), dot(tob, pt));
  return r;
}
float cuadriceps(vec3 m, float o, float k){
  float c = 1. + .10 * k;
  float recto = elip(m - vec3(0., .205, .040), vec3(.036 * c, .190, .042 * c));
  float ext = elip(m - vec3(o * .044, .235, .014), vec3(.037 * c, .170, .047 * c));
  float inte = elip(m - vec3(-o * .037, .325, .018), vec3(.034 * c, .090, .038 * c));
  return min(recto, min(ext, inte));
}
float carne(Pierna r){
  vec3 m = r.m; float o = r.o; vec4 zn = uZona[o < 0. ? 0 : 1]; float k = zn.y; float g = 1. + .10 * zn.z; float c = 1. + .10 * k;
  float d = cono(m, vec3(0.), vec3(0., LM - .01, 0.), .078, .047);
  d = su(d, elip(m - vec3(0., .19, -.030), vec3(.056, .19, .050)), .03);
  d = su(d, elip(m - vec3(0., .205, .040), vec3(.036 * c, .190, .042 * c)), .012);
  d = su(d, elip(m - vec3(o * .044, .235, .014), vec3(.037 * c, .170, .047 * c)), .012);
  d = su(d, elip(m - vec3(-o * .037, .325, .018), vec3(.034 * c, .090, .038 * c)), .012);
  vec3 e = r.e;
  float s = cono(e, vec3(0., 0., 0.), vec3(0., LP, -.004), .047, .031);
  s = su(s, elip(e - vec3(o * .019, .125, -.034), vec3(.032 * g, .115, .035 * g)), .018);
  s = su(s, elip(e - vec3(-o * .020, .140, -.032), vec3(.031 * g, .125, .034 * g)), .018);
  s = su(s, elip(e - vec3(o * .014, .150, .016), vec3(.026, .140, .028)), .02);
  float rot = elip(m - vec3(0., LM + .004 - .012 * uPie[o < 0. ? 0 : 1].z, .038), vec3(.026, .030, .020));
  d = su(d, s, .035); return su(d, rot, .022);
}
float pantalon(Pierna r){
  vec3 m = r.m; float d = cono(m, vec3(0., -.02, 0.), vec3(0., .165, .006), .092, .088);
  return max(d, m.y - .150);
}
float planta(vec3 f){ float z = clamp((f.z + .062) / .235, 0., 1.); float an = .034 + .012 * smoothstep(.25, .72, z); float x = f.x; vec2 q = vec2(x * .040 / an, f.z - clamp(f.z, -.030, .130)); return length(q) - .040; }
float zapato(vec3 f){
  float d = cono(f, vec3(0., .046, -.026), vec3(0., .062, .125), .043, .034);
  d = su(d, cono(f, vec3(0., -.020, -.010), vec3(0., .040, .070), .043, .034), .045);
  float base = max(planta(f), abs(f.y - .070) - .016); d = su(d, base - .002, .030);
  return max(d, f.y - .083);
}
float suela(vec3 f){ vec2 w = vec2(planta(f) - .001, abs(f.y - .088 + .006 * smoothstep(.09, .17, f.z)) - .009); return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - .004; }

/* ---- tronco, cabeza y brazos ---- */
const vec3 H0 = vec3(.196, 1.070, -.012); const vec3 C0 = vec3(.262, .806, -.078); const vec3 M0 = vec3(.244, .560, .040);
float tronco(vec3 p){
  float a = .0025 * uRespiro; vec3 q = vec3(abs(p.x), p.y, p.z);
  float d = elip(p - vec3(0., .74, -.004), vec3(.124, .175, .088));
  d = su(d, elip(p - vec3(0., .945, -.012), vec3(.156 + a, .180, .108 + a)), .05);
  d = su(d, elip(p - vec3(0., .585, -.010), vec3(.150, .115, .112)), .05);
  d = su(d, elip(q - vec3(.112, .915, -.032), vec3(.060, .150, .070)), .03);
  d = su(d, elip(q - vec3(.070, 1.005, .050 + a), vec3(.088, .070, .050)), .030);
  if (p.z > 0.) { for (int i = 0; i < 3; i++) d = su(d, elip(q - vec3(.030, .700 + .064 * float(i), .064), vec3(.031, .034, .0225)), .024); }
  d = su(d, cono(q, vec3(0., 1.165, -.022), vec3(.165, 1.088, -.014) + (uHombro - H0) * .8, .047, .046), .055);
  d = su(d, cono(p, vec3(0., 1.09, -.014), vec3(0., 1.255, .006), .054, .050), .035);
  p.y += .026; q.y += .026; float c = elip(p - vec3(0., 1.342, .000), vec3(.076, .094, .094));
  c = su(c, elip(p - vec3(0., 1.283, .030), vec3(.054, .068, .062)), .045);
  c = su(c, elip(p - vec3(0., 1.306, .090), vec3(.011, .030, .015)), .028);
  c = su(c, elip(q - vec3(.077, 1.312, -.004), vec3(.009, .029, .018)), .008);
  return su(d, c, .022);
}
// Cada hueso se dibuja en la postura de la muestra; aquí solo se lleva el punto a ese hueso (A brazo, B antebrazo, G mano).
vec3 alBrazo(vec3 q){ return H0 + (q - uHombro) * uRB; }
float brazo(vec3 p){
  vec3 q = vec3(abs(p.x), p.y, p.z); vec3 A = alBrazo(q); vec3 B = C0 + (q - uCodo) * uRA; vec3 G = M0 + (q - uMuneca) * uRM;
  float d = cono(A, H0, C0, .043, .033);
  d = su(d, elip(A - vec3(.204, 1.045, -.010), vec3(.053, .092, .057) * (1. + .13 * uAlza)), .035);
  d = su(d, huso(A, vec3(.212, 1.03, .012), vec3(.256, .815, -.052), .037), .014);
  d = su(d, huso(A, vec3(.216, 1.04, -.040), vec3(.264, .825, -.098), .036), .014);
  float f = cono(B, C0, M0, .034, .023);
  f = su(f, huso(B, vec3(.262, .840, -.070), vec3(.250, .625, .006), .041), .016);
  d = su(d, f, mix(.022, .012, uAbierta));
  // Con el brazo en alto, el pecho y la espalda acompañan al hombro: así la axila es un pliegue suave y no un corte.
  if (uAlza > .001) { vec3 x = uHombro + (uCodo - uHombro) * .24; float e = (1. - smoothstep(0., .45, uAlza)) * .07;
    d = su(d, cono(q, vec3(.098, .970, .018), x + vec3(0., -.004, .008), .044, .030) + e, .028);
    d = su(d, cono(q, vec3(.108, .930, -.045), x + vec3(0., -.004, -.016), .044, .030) + e, .028); }
  float m = cono(G, M0, vec3(.238, .482, .050), .023, .024);
  m = su(m, caja(G - vec3(.238, .490, .050), vec3(.014, .034, .040), .013), .02);
  vec3 p1 = mix(vec3(.208, .486, .092), vec3(.230, .488, .103), uAbierta); vec3 p2 = mix(vec3(.186, .474, .100), vec3(.226, .456, .122), uAbierta);
  m = su(m, min(cono(G, vec3(.228, .520, .062), p1, .014, .011), cono(G, p1, p2, .011, .009)), .014);
  for (int i = 0; i < 4; i++) { float n = float(i); float z = .017 + .0215 * n; float l = i == 0 ? .006 : (i == 3 ? .002 : 0.); float s = (n - 1.5) * .0045 * uAbierta;
    float c = i == 0 ? .014 : (i == 2 ? -.004 : 0.); vec3 k1 = vec3(.234, .420 + l, z + s); vec3 k2 = mix(vec3(.198, .402 + l, z), vec3(.229, .379 + c, z + s * 2.), uAbierta);
    m = su(m, min(cono(G, vec3(.238, .470, z), k1, .0112, .0104), cono(G, k1, k2, .0104, .0090)), .005); }
  return su(d, m, mix(.016, .006, uAbierta));
}

/* ---- silla ---- */
float asiento(vec3 p){ vec3 q = p; q.y += .012 * smoothstep(.12, .21, p.z); float d = caja(q - vec3(0., .437, .0), vec3(.212, .020, .212), .018);
  q = p - vec3(0., .860, -.232 + .28 * p.x * p.x); return min(d, caja(q, vec3(.205, .088, .012), .012)); }
float patas(vec3 p){ vec3 q = vec3(abs(p.x), p.yz); float d = cono(q, vec3(.178, .42, .175), vec3(.200, .012, .205), .013, .011);
  d = min(d, cono(q, vec3(.178, .42, -.185), vec3(.200, .012, -.265), .013, .011));
  d = min(d, cono(q, vec3(.178, .42, -.185), vec3(.182, .930, -.240), .013, .012));
  return min(d, cono(q, vec3(.180, .405, .175), vec3(.180, .405, -.185), .010, .010)); }

const int CARNE = 1, TELA = 2, ZAPATO = 3, SUELA = 4, MADERA = 5, METAL = 6;
vec2 junta(vec2 a, float d, int id){ return d < a.x ? vec2(d, float(id)) : a; }
vec2 mapa(vec3 p){
  Pierna D = pierna(p, -1.); Pierna I = pierna(p, 1.);
  float d = tronco(p); d = su(d, brazo(p), mix(.018, .060, smoothstep(.93, 1.06, p.y) * (1. - smoothstep(1.17, 1.27, p.y))));
  d = min(d, min(carne(D), carne(I)));
  vec2 r = vec2(d, 1.);
  float cinta = max(elip(p - vec3(0., .592, -.010), vec3(.162, .118, .122)), p.y - .665);
  float t = su(su(pantalon(D), pantalon(I), .02), cinta, .03);
  r = junta(r, t, TELA);
  r = junta(r, min(zapato(D.f), zapato(I.f)), ZAPATO); r = junta(r, min(suela(D.f), suela(I.f)), SUELA);
  r = junta(r, asiento(p), MADERA); return junta(r, patas(p), METAL);
}
vec3 normal(vec3 p){ vec2 e = vec2(1., -1.) * .0006; return normalize(e.xyy * mapa(p + e.xyy).x + e.yyx * mapa(p + e.yyx).x + e.yxy * mapa(p + e.yxy).x + e.xxx * mapa(p + e.xxx).x); }

vec2 cajon(vec3 o, vec3 d, float m){ vec3 a = (uBA - m - o) / d; vec3 b = (uBB + m - o) / d; vec3 n = min(a, b); vec3 f = max(a, b); return vec2(max(max(n.x, n.y), n.z), min(min(f.x, f.y), f.z)); }
float sombra(vec3 o, vec3 l, float k){ vec2 c = cajon(o, l, k < 9. ? .30 : 0.); if (c.y < max(c.x, 0.)) return 1.; float t = max(c.x, .012); float s = 1.;
  for (int i = 0; i < 110; i++){ float h = mapa(o + l * t).x; s = min(s, h * k / t); if (s < .004 || t > c.y) break; t += clamp(h * .5, .004, .032); }
  s = clamp(s, 0., 1.); return s * s * (3. - 2. * s); }
float oclusion(vec3 p, vec3 n){ float s = 0.; float w = 1.; for (int i = 1; i <= 5; i++){ float h = .018 * float(i) * float(i) * .55 + .006; s += (h - mapa(p + n * h).x) * w; w *= .72; } return clamp(1. - 3.2 * s, 0., 1.); }

// La luz acompaña al lado de la cámara: la vista izquierda es el espejo exacto de la derecha.
#define LUZ normalize(vec3(-.62 * uLado, .95, .50))
#define CONTRA normalize(vec3(.55 * uLado, .55, -.75))
const vec3 ROJO = vec3(1., .055, .025);
vec3 fondo(vec2 u){ float h = exp(-dot(u - vec2(0., .05), u - vec2(0., .05)) * 1.5); return mix(vec3(.003, .011, .016), vec3(.014, .052, .066), h); }

vec3 pintar(vec3 o, vec3 d, vec2 u){
  vec2 c = cajon(o, d, 0.); float t = max(c.x, 0.); vec2 h = vec2(1., 0.); bool toca = false;
  if (c.y > t) for (int i = 0; i < 130; i++){ h = mapa(o + d * t); if (h.x < .0004 * t) { toca = true; break; } t += h.x * .8; if (t > c.y) break; }
  if (!toca) {
    vec3 f = fondo(u); if (d.y >= 0.) return f;
    float s = -o.y / d.y; vec3 p = o + d * s; float r = length(p.xz - vec2(0., .28)); float zona = smoothstep(3.2, .3, r);
    float sm = r < 3.2 ? sombra(p + vec3(0., .001, 0.), LUZ, 7.) : 1.; float oc = r < 1.6 ? oclusion(p, vec3(0., 1., 0.)) : 1.;
    vec3 suelo = vec3(.020, .064, .078) * (.22 + .95 * sm) * mix(.35, 1., oc);
    for (int i = 0; i < 2; i++) { vec3 pm = p - vec3(i == 0 ? -.10 : .10, .52, .30); suelo += ROJO * .02 * uZona[i].y / (1. + 7. * dot(pm, pm)); }
    return mix(f, suelo, zona);
  }
  vec3 p = o + d * t; vec3 n = normal(p); int id = int(h.y + .5);
  vec3 col = vec3(.205, .220, .240); float brillo = .20; float rug = 38.; float luz = 0.;
  int l = p.x < 0. ? 0 : 1; float o1 = p.x < 0. ? -1. : 1.; vec4 zn = uZona[l]; float fz = 0.;
  if (id == TELA) { col = vec3(.022, .040, .055); brillo = .06; rug = 12.; }
  if (id == CARNE) {
    Pierna r = pierna(p, o1); float enPierna = step(carne(r), .003);
    float q = cuadriceps(r.m, o1, zn.y);
    float zm = smoothstep(.0085, .0005, q) * smoothstep(-.06, .02, r.m.z + .03) * smoothstep(.445, .405, r.m.y) * enPierna;
    float zp = smoothstep(.010, -.010, r.e.z) * smoothstep(.015, .050, r.e.y) * smoothstep(.275, .215, r.e.y) * enPierna;
    vec3 A = alBrazo(vec3(abs(p.x), p.yz)); float bj = 1.07 - A.y; vec2 eje = A.xz - vec2(.196 + .25 * bj, -.012 - .25 * bj); float cs = dot(eje, vec2(.78, .626)) / max(length(eje), 1e-4);
    // Deltoides: ancho sobre la articulación y en punta hacia la mitad del brazo.
    float lim = mix(-.45, .72, smoothstep(-.02, .150, bj)); float zh = smoothstep(lim - .12, lim + .18, cs) * smoothstep(.175, .095, bj) * smoothstep(-.075, -.040, bj) * smoothstep(.040, .014, elip(A - vec3(.214, 1.020, -.018), vec3(.058, .120, .064)));
    float ang = atan(r.m.x, r.m.z + .03) * 46. + 5. * sin(r.m.y * 9.); luz = zm; fz = zn.y;
    if (zp * zn.z > luz * fz) { luz = zp; fz = zn.z; ang = atan(r.e.x, .012 - r.e.z) * 30. + 4. * sin(r.e.y * 11.); }
    if (zh * zn.w > luz * fz) { luz = zh; fz = zn.w; ang = atan(A.x - .204, A.z + .010) * 26. + 3. * sin(A.y * 14.); }
    float fib = .5 + .5 * sin(ang); luz *= smoothstep(0., .22, fz);
    col = mix(col, vec3(.62, .030, .018) * (.60 + .40 * fib), luz * mix(.50, 1., fz)); luz *= .55 + .45 * fib;
  }
  // La cadera queda bajo el pantalón: se tiñe la tela, del pliegue de la ingle al borde.
  if (id == TELA) { Pierna r = pierna(p, o1); float an = atan(r.m.x, r.m.z + .03); luz = smoothstep(-.05, .06, r.m.y) * (1. - smoothstep(.45, .95, an * o1 - .10)) * (1. - smoothstep(l == 1 ? 1.15 : .45, l == 1 ? 1.65 : .95, .10 - an * o1)) * smoothstep(.0, .22, zn.x); fz = zn.x;
    float fib = .5 + .5 * sin(an * 46. + 5. * sin(r.m.y * 9.)); col = mix(col, vec3(.50, .024, .016) * (.60 + .40 * fib), luz * mix(.5, .9, fz)); luz *= .30 + .25 * fib; }
  if (id == ZAPATO) { col = vec3(.030, .050, .065); brillo = .16; rug = 22.; }
  if (id == SUELA) { col = vec3(.62, .66, .68); brillo = .10; }
  if (id == MADERA) { col = vec3(.46, .235, .095) * (.92 + .08 * sin(p.x * 95. + 3. * sin(p.z * 8. + p.y * 9.))); brillo = .16; }
  if (id == METAL) { col = vec3(.10, .12, .135); brillo = .5; rug = 60.; }
  float sm = sombra(p + n * .003, LUZ, 11.); float oc = oclusion(p, n);
  float dif = max(dot(n, LUZ), 0.) * sm; float fr = pow(1. - max(dot(n, -d), 0.), 3.);
  float con = max(dot(n, CONTRA), 0.); float cielo = .5 + .5 * n.y;
  vec3 r = col * (vec3(1.95, 1.84, 1.68) * dif + vec3(.20, .30, .36) * cielo * oc + vec3(.10, .085, .07) * oc * max(dot(n, vec3(-.6 * uLado, 0., .8)), 0.) * 2. + vec3(.35, .62, .72) * con * .7 * oc);
  r += brillo * sm * pow(max(dot(n, normalize(LUZ - d)), 0.), rug) * vec3(1., .96, .9);
  r += vec3(.30, .62, .72) * fr * oc * (id == CARNE ? .42 : .18) * (1. - luz);
  r += ROJO * luz * (.02 + .40 * fz) * (.75 + .25 * oc);
  return r;
}
void main(){
  vec3 o = uOjo;
  vec3 r = vec3(0.);
  for (int i = 0; i < 4; i++){ vec2 q = vec2(float(i & 1), float(i >> 1)) * .5 + .25; vec2 u = (floor(gl_FragCoord.xy) + q - .5 * uTam) / uTam.y;
    vec3 c = pintar(o, normalize(uCw * uFocal + uCs * u.x + uCv * u.y), u); c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); r += pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
  r *= .25; r += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.;
  salida = vec4(r, 1.);
}`;

/** Crea el lienzo del maniquí. `dibujar(estado)` recibe lo que devuelve `estado(t)` de `movimiento.js` y es determinista. */
export function crearManiqui(padre) {
  const lienzo = document.createElement('canvas'); lienzo.id = 'cuerpo'; padre.appendChild(lienzo);
  const escala = window.devicePixelRatio || 1; lienzo.width = Math.round(720 * escala); lienzo.height = Math.round(1280 * escala);
  const gl = lienzo.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false });
  if (!gl) throw new Error('El navegador no ofrece WebGL2.');
  const parte = (tipo, texto) => { const s = gl.createShader(tipo); gl.shaderSource(s, texto); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`Maniquí: ${gl.getShaderInfoLog(s)}`); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, parte(gl.VERTEX_SHADER, VERTICE)); gl.attachShader(prog, parte(gl.FRAGMENT_SHADER, FRAGMENTO)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`Maniquí: ${gl.getProgramInfoLog(prog)}`);
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const sitio = new Map(); const u = (n) => { if (!sitio.has(n)) sitio.set(n, gl.getUniformLocation(prog, n)); return sitio.get(n); };
  const v3 = (n, v) => gl.uniform3f(u(n), v.x, v.y, v.z); const m3 = (n, m) => gl.uniformMatrix3fv(u(n), false, m.elements);
  gl.viewport(0, 0, lienzo.width, lienzo.height);
  return { dibujar({ der, izq, alza, alzaAnte, alzaMano, suelta, camara: vista, respiro }) {
    gl.uniform2f(u('uTam'), lienzo.width, lienzo.height); gl.uniform1f(u('uRespiro'), respiro);
    let fondoZ = 0.7;
    [der, izq].forEach(({ postura, zona }, i) => {
      const a = pierna(postura); const p = puntosPierna(i ? 1 : -1, a); fondoZ = Math.max(fondoZ, p.punta.z + 0.08, p.talon.z + 0.08);
      gl.uniform4f(u(`uHueso[${i}]`), Math.cos(a.muslo), Math.sin(a.muslo), Math.cos(a.espinilla), Math.sin(a.espinilla));
      gl.uniform3f(u(`uPie[${i}]`), Math.cos(a.pie), Math.sin(a.pie), a.extension);
      gl.uniform4f(u(`uZona[${i}]`), zona.cadera, zona.muslo, zona.pantorrilla, zona.hombro);
    });
    const b = brazos({ alza, alzaAnte, alzaMano, suelta }); v3('uHombro', b.hombro); v3('uCodo', b.codo); v3('uMuneca', b.muneca); m3('uRB', b.rBrazo); m3('uRA', b.rAnte); m3('uRM', b.rMano);
    gl.uniform1f(u('uAlza'), alza); gl.uniform1f(u('uAbierta'), b.abierta);
    const ancho = Math.max(0.36, b.codo.x + 0.08, b.muneca.x + 0.13, b.punta.x + 0.13);
    gl.uniform3f(u('uBA'), -ancho, -0.001, -0.36); gl.uniform3f(u('uBB'), ancho, Math.max(1.46, b.codo.y + 0.08, b.muneca.y + 0.13, b.punta.y + 0.13), fondoZ);
    const c = camara(vista); v3('uOjo', c.ojo); v3('uCw', c.w); v3('uCs', c.s); v3('uCv', c.v); gl.uniform1f(u('uFocal'), c.focal); gl.uniform1f(u('uLado'), c.lado);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
  } };
}
