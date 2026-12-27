// Maniquí sentado, dibujado como una sola superficie continua (campo de distancias): sin juntas en las articulaciones.
// Unidades en metros. El cuerpo mira hacia +z; la pierna que trabaja es la derecha (x < 0), la más cercana a la cámara.
const VERTICE = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENTO = `#version 300 es
precision highp float;
uniform vec2 uTam; uniform float uExt; uniform float uFuerza; uniform float uT;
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
  Pierna r; r.o = lado; float k = lado < 0. ? uExt : 0.;
  float am = mix(.035, -.03, k); vec3 a = vec3(0., -sin(am), cos(am)); vec3 fa = vec3(0., cos(am), sin(am));
  vec3 cad = vec3(lado * .098, .548, .0); vec3 q = p - cad; q.x -= lado * .02 * clamp(dot(q, a) / LM, 0., 1.);
  r.m = vec3(q.x, dot(q, a), dot(q, fa));
  vec3 rod = cad + a * LM + vec3(lado * .02, 0., 0.); float th = mix(-.03, 1.40, k);
  vec3 b = vec3(0., -cos(th), sin(th)); vec3 fb = vec3(0., sin(th), cos(th)); q = p - rod;
  r.e = vec3(q.x, dot(q, b), dot(q, fb));
  vec3 tob = q - b * LP; float d = mix(.03, .22, k) ; vec3 pt = fb * cos(d) - b * sin(d); vec3 pb = b * cos(d) + fb * sin(d);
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
float carne(Pierna r, float k){
  vec3 m = r.m; float o = r.o; float c = 1. + .10 * k;
  float d = cono(m, vec3(0.), vec3(0., LM - .01, 0.), .078, .047);
  d = su(d, elip(m - vec3(0., .19, -.030), vec3(.056, .19, .050)), .03);
  d = su(d, elip(m - vec3(0., .205, .040), vec3(.036 * c, .190, .042 * c)), .012);
  d = su(d, elip(m - vec3(o * .044, .235, .014), vec3(.037 * c, .170, .047 * c)), .012);
  d = su(d, elip(m - vec3(-o * .037, .325, .018), vec3(.034 * c, .090, .038 * c)), .012);
  vec3 e = r.e;
  float s = cono(e, vec3(0., 0., 0.), vec3(0., LP, -.004), .047, .031);
  s = su(s, elip(e - vec3(o * .019, .125, -.034), vec3(.032, .115, .035)), .018);
  s = su(s, elip(e - vec3(-o * .020, .140, -.032), vec3(.031, .125, .034)), .018);
  s = su(s, elip(e - vec3(o * .014, .150, .016), vec3(.026, .140, .028)), .02);
  float rot = elip(m - vec3(0., LM + .004 - .012 * uExt * step(o, 0.), .038), vec3(.026, .030, .020));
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
float tronco(vec3 p){
  float a = .0025 * sin(uT * 1.5708); vec3 q = vec3(abs(p.x), p.y, p.z);
  float d = elip(p - vec3(0., .74, -.004), vec3(.124, .175, .088));
  d = su(d, elip(p - vec3(0., .945, -.012), vec3(.156 + a, .180, .108 + a)), .05);
  d = su(d, elip(p - vec3(0., .585, -.010), vec3(.150, .115, .112)), .05);
  d = su(d, elip(q - vec3(.112, .915, -.032), vec3(.060, .150, .070)), .03);
  d = su(d, elip(q - vec3(.070, 1.005, .050 + a), vec3(.088, .070, .050)), .030);
  if (p.z > 0.) { for (int i = 0; i < 3; i++) d = su(d, elip(q - vec3(.030, .700 + .064 * float(i), .064), vec3(.031, .034, .0225)), .024); }
  d = su(d, cono(q, vec3(0., 1.165, -.022), vec3(.165, 1.088, -.014), .047, .046), .055);
  d = su(d, cono(p, vec3(0., 1.09, -.014), vec3(0., 1.255, .006), .054, .050), .035);
  p.y += .026; q.y += .026; float c = elip(p - vec3(0., 1.342, .000), vec3(.076, .094, .094));
  c = su(c, elip(p - vec3(0., 1.283, .030), vec3(.054, .068, .062)), .045);
  c = su(c, elip(p - vec3(0., 1.306, .090), vec3(.011, .030, .015)), .028);
  c = su(c, elip(q - vec3(.077, 1.312, -.004), vec3(.009, .029, .018)), .008);
  return su(d, c, .022);
}
float brazo(vec3 p){
  vec3 q = vec3(abs(p.x), p.y, p.z); vec3 H = vec3(.196, 1.070, -.012); vec3 C = vec3(.262, .806, -.078); vec3 M = vec3(.244, .560, .040);
  float d = cono(q, H, C, .043, .033);
  d = su(d, elip(q - vec3(.204, 1.045, -.010), vec3(.053, .092, .057)), .035);
  d = su(d, huso(q, vec3(.212, 1.03, .012), vec3(.256, .815, -.052), .037), .014);
  d = su(d, huso(q, vec3(.216, 1.04, -.040), vec3(.264, .825, -.098), .036), .014);
  float f = cono(q, C, M, .034, .023);
  f = su(f, huso(q, vec3(.262, .840, -.070), vec3(.250, .625, .006), .041), .016);
  d = su(d, f, .022);
  float m = cono(q, M, vec3(.238, .482, .050), .023, .024);
  m = su(m, caja(q - vec3(.238, .490, .050), vec3(.014, .034, .040), .013), .02);
  m = su(m, min(cono(q, vec3(.228, .520, .062), vec3(.208, .486, .092), .014, .011), cono(q, vec3(.208, .486, .092), vec3(.186, .474, .100), .011, .009)), .014);
  for (int i = 0; i < 4; i++) { float z = .017 + .0215 * float(i); float l = i == 0 ? .006 : (i == 3 ? .002 : 0.);
    m = su(m, min(cono(q, vec3(.238, .470, z), vec3(.234, .420 + l, z), .0112, .0104), cono(q, vec3(.234, .420 + l, z), vec3(.198, .402 + l, z), .0104, .0090)), .005); }
  return su(d, m, .016);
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
  float d = tronco(p); d = su(d, brazo(p), mix(.018, .060, smoothstep(.93, 1.06, p.y)));
  d = min(d, min(carne(D, uFuerza), carne(I, 0.)));
  vec2 r = vec2(d, 1.);
  float cinta = max(elip(p - vec3(0., .592, -.010), vec3(.162, .118, .122)), p.y - .665);
  float t = su(su(pantalon(D), pantalon(I), .02), cinta, .03);
  r = junta(r, t, TELA);
  r = junta(r, min(zapato(D.f), zapato(I.f)), ZAPATO); r = junta(r, min(suela(D.f), suela(I.f)), SUELA);
  r = junta(r, asiento(p), MADERA); return junta(r, patas(p), METAL);
}
vec3 normal(vec3 p){ vec2 e = vec2(1., -1.) * .0006; return normalize(e.xyy * mapa(p + e.xyy).x + e.yyx * mapa(p + e.yyx).x + e.yxy * mapa(p + e.yxy).x + e.xxx * mapa(p + e.xxx).x); }

const vec3 BA = vec3(-.36, -.001, -.36); const vec3 BB = vec3(.36, 1.46, 1.06);
vec2 cajon(vec3 o, vec3 d){ vec3 a = (BA - o) / d; vec3 b = (BB - o) / d; vec3 n = min(a, b); vec3 f = max(a, b); return vec2(max(max(n.x, n.y), n.z), min(min(f.x, f.y), f.z)); }
float sombra(vec3 o, vec3 l, float k){ vec2 c = cajon(o, l); if (c.y < max(c.x, 0.)) return 1.; float t = max(c.x, .012); float s = 1.;
  for (int i = 0; i < 110; i++){ float h = mapa(o + l * t).x; s = min(s, h * k / t); if (s < .004 || t > c.y) break; t += clamp(h * .5, .004, .032); }
  s = clamp(s, 0., 1.); return s * s * (3. - 2. * s); }
float oclusion(vec3 p, vec3 n){ float s = 0.; float w = 1.; for (int i = 1; i <= 5; i++){ float h = .018 * float(i) * float(i) * .55 + .006; s += (h - mapa(p + n * h).x) * w; w *= .72; } return clamp(1. - 3.2 * s, 0., 1.); }

const vec3 LUZ = normalize(vec3(-.62, .95, .50)); const vec3 CONTRA = normalize(vec3(.55, .55, -.75)); const vec3 ROJO = vec3(1., .055, .025);
vec3 fondo(vec2 u){ float h = exp(-dot(u - vec2(0., .05), u - vec2(0., .05)) * 1.5); return mix(vec3(.003, .011, .016), vec3(.014, .052, .066), h); }

vec3 pintar(vec3 o, vec3 d, vec2 u){
  vec2 c = cajon(o, d); float t = max(c.x, 0.); vec2 h = vec2(1., 0.); bool toca = false;
  if (c.y > t) for (int i = 0; i < 130; i++){ h = mapa(o + d * t); if (h.x < .0004 * t) { toca = true; break; } t += h.x * .8; if (t > c.y) break; }
  if (!toca) {
    vec3 f = fondo(u); if (d.y >= 0.) return f;
    float s = -o.y / d.y; vec3 p = o + d * s; float r = length(p.xz - vec2(0., .28)); float zona = smoothstep(3.2, .3, r);
    float sm = r < 2.2 ? sombra(p + vec3(0., .001, 0.), LUZ, 7.) : 1.; float oc = r < 1.6 ? oclusion(p, vec3(0., 1., 0.)) : 1.;
    vec3 suelo = vec3(.020, .064, .078) * (.22 + .95 * sm) * mix(.35, 1., oc);
    vec3 pm = p - vec3(-.10, .52, .30); suelo += ROJO * .02 * uFuerza / (1. + 7. * dot(pm, pm));
    return mix(f, suelo, zona);
  }
  vec3 p = o + d * t; vec3 n = normal(p); int id = int(h.y + .5);
  vec3 col = vec3(.205, .220, .240); float brillo = .20; float rug = 38.; float luz = 0.;
  if (id == CARNE) {
    Pierna r = pierna(p, -1.); float q = cuadriceps(r.m, -1., uFuerza);
    luz = smoothstep(.0085, .0005, q) * smoothstep(-.06, .02, r.m.z + .03) * smoothstep(.445, .405, r.m.y) * step(p.x, 0.);
    float ang = atan(r.m.x, r.m.z + .03); float fib = .5 + .5 * sin(ang * 46. + 5. * sin(r.m.y * 9.)); 
    col = mix(col, vec3(.62, .030, .018) * (.60 + .40 * fib), luz * mix(.50, 1., uFuerza)); luz *= .55 + .45 * fib;
  }
  if (id == TELA) { col = vec3(.022, .040, .055); brillo = .06; rug = 12.; }
  if (id == ZAPATO) { col = vec3(.030, .050, .065); brillo = .16; rug = 22.; }
  if (id == SUELA) { col = vec3(.62, .66, .68); brillo = .10; }
  if (id == MADERA) { col = vec3(.46, .235, .095) * (.92 + .08 * sin(p.x * 95. + 3. * sin(p.z * 8. + p.y * 9.))); brillo = .16; }
  if (id == METAL) { col = vec3(.10, .12, .135); brillo = .5; rug = 60.; }
  float sm = sombra(p + n * .003, LUZ, 11.); float oc = oclusion(p, n);
  float dif = max(dot(n, LUZ), 0.) * sm; float fr = pow(1. - max(dot(n, -d), 0.), 3.);
  float con = max(dot(n, CONTRA), 0.); float cielo = .5 + .5 * n.y;
  vec3 r = col * (vec3(1.95, 1.84, 1.68) * dif + vec3(.20, .30, .36) * cielo * oc + vec3(.10, .085, .07) * oc * max(dot(n, vec3(-.6, 0., .8)), 0.) * 2. + vec3(.35, .62, .72) * con * .7 * oc);
  r += brillo * sm * pow(max(dot(n, normalize(LUZ - d)), 0.), rug) * vec3(1., .96, .9);
  r += vec3(.30, .62, .72) * fr * oc * (id == CARNE ? .42 : .18) * (1. - luz);
  r += ROJO * luz * (.02 + .40 * uFuerza) * (.75 + .25 * oc);
  return r;
}
void main(){
  vec3 mira = vec3(0., .950, .270); vec3 o = mira + vec3(-3.35, .42, 2.15) * 1.14; vec3 w = normalize(mira - o); vec3 s = normalize(cross(w, vec3(0., 1., 0.))); vec3 v = cross(s, w);
  vec3 r = vec3(0.);
  for (int i = 0; i < 4; i++){ vec2 q = vec2(float(i & 1), float(i >> 1)) * .5 + .25; vec2 u = (floor(gl_FragCoord.xy) + q - .5 * uTam) / uTam.y;
    vec3 c = pintar(o, normalize(w * 1.80 + s * u.x + v * u.y), u); c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); r += pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
  r *= .25; r += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.;
  salida = vec4(r, 1.);
}`;

/** Crea el lienzo del maniquí. `dibujar({ extension, esfuerzo, t })` es determinista. */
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
  const u = (n) => gl.getUniformLocation(prog, n); const [tam, ext, fuerza, tiempo] = ['uTam', 'uExt', 'uFuerza', 'uT'].map(u);
  gl.viewport(0, 0, lienzo.width, lienzo.height);
  return { dibujar({ extension, esfuerzo, t }) { gl.uniform2f(tam, lienzo.width, lienzo.height); gl.uniform1f(ext, extension); gl.uniform1f(fuerza, esfuerzo); gl.uniform1f(tiempo, t); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); } };
}
