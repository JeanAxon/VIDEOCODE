// Detalle sin geometría: suciedad, chorreo, juntas, grietas y sombra de rincón calculados en el material, y habitaciones simuladas
// detrás de cada vidrio (el rayo de la cámara se corta con una caja imaginaria). No añade triángulos ni órdenes de dibujo.
import * as THREE from 'three';
import { sorteo } from './lote.js';

let ruido = null;
/** Un solo dibujo que se repite sin costura. R manchas grandes · G medias · B grano · A otra mancha, para grietas. */
export function dibujoRuido() {
  if (ruido) return ruido;
  const N = 512, az = sorteo(77), d = new Uint8Array(N * N * 4), redes = {}, red = (n, k) => (redes[`${n}_${k}`] ??= Float32Array.from({ length: n * n }, () => az()));
  const suma = (x, y, base, oct, k) => { let s = 0, a = 0.5, n = base, t = 0; for (let o = 0; o < oct; o += 1) { const r = red(n, k), u = x / N * n, v = y / N * n, i = Math.floor(u), j = Math.floor(v); let f = u - i, g = v - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const e = (p, q) => r[(q % n) * n + (p % n)]; s += a * ((e(i, j) * (1 - f) + e(i + 1, j) * f) * (1 - g) + (e(i, j + 1) * (1 - f) + e(i + 1, j + 1) * f) * g); t += a; a *= 0.55; n *= 2; } return s / t; };
  const pasa = (v, k) => Math.max(0, Math.min(255, 128 + (v - 0.5) * 255 * k));
  for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) d.set([pasa(suma(x, y, 4, 5, 0), 1.9), pasa(suma(x, y, 8, 5, 1), 1.9), pasa(suma(x, y, 128, 2, 2), 1.3), pasa(suma(x, y, 6, 5, 3), 1.7)], (y * N + x) * 4);
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; ruido = t; return t;
}

const CABEZA = `varying vec3 vMundo; varying vec3 vNorM; uniform sampler2D uRuido; uniform float uDia;
float gOculta = 1., gMedio = .5, gGrano = .5, gVid = 0.; vec3 gCuarto = vec3(0.);
float az1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
`;
/** Lo común: manchas a tres escalas y menos luz ambiente cerca del suelo y entre edificios. */
const SUPERFICIE = `
{ vec3 nM = normalize(vNorM); bool llano = abs(nM.y) > .5; vec2 pl = llano ? vMundo.xz : vec2(dot(vMundo.xz, vec2(nM.z, -nM.x)), vMundo.y);
  float grande = texture2D(uRuido, pl * .0135).r; gMedio = texture2D(uRuido, pl * .061 + .37).g; gGrano = texture2D(uRuido, pl * .55).b;
  float y = max(vMundo.y, 0.); vec3 tono = vec3(1.);
  tono *= mix(.8, 1.12, grande) * mix(.86, 1.1, gMedio) * mix(1. - GRANO, 1. + GRANO, gGrano);
  if (!llano) { float chorro = smoothstep(.52, .86, texture2D(uRuido, vec2(pl.x * .19, pl.y * .012)).g); tono *= mix(vec3(1.), vec3(.66, .63, .58), chorro * CHORRO); tono *= mix(vec3(.62, .58, .53), vec3(1.), smoothstep(0., 1.1 + gMedio, y)); gOculta = mix(.42, 1., 1. - exp(-y / 3.2)) * mix(.72, 1., smoothstep(0., 28., y)); }
  else if (nM.y > 0.) gOculta = y < 1. ? .88 : 1.; else gOculta = .5;
  EXTRA
  diffuseColor.rgb *= mix(vec3(1.), tono, 1. - gVid); }`;
const SUELO = `if (llano && nM.y > 0.) { vec2 g = vMundo.y < 1. ? vMundo.xz / 1.55 : vMundo.xz / 3.9, f = abs(fract(g) - .5), w = fwidth(g); float junta = max(smoothstep(.5 - .012 - w.x, .5 - .004, f.x), smoothstep(.5 - .012 - w.y, .5 - .004, f.y)) * smoothstep(.5, .1, max(w.x, w.y)); tono *= 1. - .42 * junta; tono *= .93 + .12 * az1(floor(g + .5)); }`;
const ASFALTO = `float grieta = abs(texture2D(uRuido, pl * .043 + (gGrano - .5) * .006).a - .5) + .02 * smoothstep(.62, .5, texture2D(uRuido, pl * .031 + .6).g); float w = fwidth(pl.x) + fwidth(pl.y); tono *= 1. - .38 * smoothstep(.006, .001, grieta) * smoothstep(.25, .03, w);
  vec2 c = floor(pl / vec2(7.3, 5.1)), q = fract(pl / vec2(7.3, 5.1)); if (az1(c) > .86) { vec2 b = min(q, 1. - q); if (min(b.x, b.y) > .12) tono *= .72; }
  tono *= mix(1., .62, smoothstep(.74, .95, texture2D(uRuido, pl * .17).g) * .8);`;
const HOJA = `tono *= mix(.45, 1.4, smoothstep(.2, .8, texture2D(uRuido, (vMundo.xy + vMundo.zx * .7) * .21).b)) * mix(.8, 1.15, gMedio) * mix(.55, 1.12, smoothstep(-.6, .7, nM.y));
  vec3 aCam = normalize(cameraPosition - vMundo); if (dot(nM, aCam) < .5 && texture2D(uRuido, (vMundo.xy + vMundo.zy) * .62).b * .9 > dot(nM, aCam) + .14 && fwidth(vMundo.x) < .12) discard; gOculta = mix(.5, 1., smoothstep(-.7, .6, nM.y));`;

/** Cuarto detrás del vidrio. La celda es un vano por un piso; cada una sale con su pared, sus muebles y su luz. */
const CUARTO = (tienda) => `
{ vec3 nM = normalize(vNorM); vec2 cel = vMapUv * 8., id = floor(cel), c = fract(cel); vec2 w = fwidth(cel); float nitido = smoothstep(.3, .07, max(w.x, w.y)); // lejos, solo su color medio: así no chispea
  gVid = texture2D(bumpMap, vMapUv).g * step(abs(nM.y), .5); float s1 = az1(id + vColor.rg * 91.), s2 = az1(id.yx + vColor.gb * 57. + 3.);
  if (gVid > .02) {
    vec3 d = normalize(vMundo - cameraPosition), r = vec3(dot(d, vec3(nM.z, 0., -nM.x)) / ANCHO, d.y / ALTO, max(-dot(d, nM), .02)); float hondo = ${tienda ? '5.5' : '3.2 + 2.4 * s2'};
    vec2 cara = (step(vec2(0.), r.xy) - c) / (abs(r.xy) + 1e-4) * sign(r.xy); float tx = abs(cara.x), ty = abs(cara.y), tz = hondo / r.z, t = min(min(tx, ty), tz); vec3 h = vec3(c, 0.) + r * t; float z = h.z / hondo;
    vec3 pared = mix(mix(vec3(.62, .5, .36), vec3(.4, .5, .52), step(.45, s1)), mix(vec3(.7, .66, .58), vec3(.5, .3, .22), step(.8, s2)), step(.7, s1)), k;
    if (t == tz) { k = pared;
      ${tienda ? `vec2 e = vec2(h.x * 7., h.y * 6.); float it = az1(floor(e) + id * 13.); k = mix(vec3(.2, .14, .1), mix(vec3(.55, .3, .2), vec3(.75, .68, .5), it) * (.5 + .7 * az1(floor(e) + 9.)), step(.14, fract(e.y)) * step(.1, fract(e.x)) * step(fract(e.y), .5 + .45 * it));` : `float m = step(.12 + .4 * s1, h.x) * step(h.x, .5 + .4 * s1) * step(h.y, .3 + .25 * s2); k = mix(k, vec3(.16, .1, .07), m); float cu = step(abs(h.x - .3 - .4 * s2), .11) * step(abs(h.y - .66), .1) * step(.35, s1); k = mix(k, mix(vec3(.15, .25, .35), vec3(.75, .6, .4), s2), cu);`} }
    else if (t == ty) k = r.y > 0. ? vec3(.8, .77, .7) + 1.6 * smoothstep(.16, .05, abs(h.x - .5)) * smoothstep(.18, .1, abs(z - .45)) * step(.5, ${tienda ? '1.' : 's2'}) : vec3(.3, .2, .13); else k = pared * .78;
    k *= mix(1.1, .5, z) * (.72 + .28 * smoothstep(0., .12, min(min(h.x, 1. - h.x) + step(t, tx - 1e-5) * 0. + .02, 1.)));
    gCuarto = mix(vec3(.5, .43, .34) * .8, k, nitido); } }`;

/** Prepara un material. tipo: fachada · local · suelo · asfalto · hoja · simple. `dia` es un uniforme compartido: 1 de día, 0 de noche. */
export function realzar(m, tipo, dia) {
  const fachada = tipo === 'fachada' || tipo === 'local', extra = { suelo: SUELO, asfalto: ASFALTO, hoja: HOJA }[tipo] || '', grano = { asfalto: '.3', suelo: '.12', hoja: '.12' }[tipo] || '.07', chorro = fachada ? '.8' : tipo === 'suelo' ? '.6' : '.15';
  m.onBeforeCompile = (q) => {
    q.uniforms.uRuido = { value: dibujoRuido() }; q.uniforms.uDia = dia;
    q.vertexShader = `varying vec3 vMundo; varying vec3 vNorM;\n${q.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMundo = (modelMatrix * vec4(position, 1.)).xyz; vNorM = mat3(modelMatrix) * normal;');
    const color = fachada ? 'diffuseColor.rgb *= mix(vColor.rgb, vec3(1.), texture2D(roughnessMap, vRoughnessMapUv).r);' : '#include <color_fragment>';
    let f = q.fragmentShader.replace('#include <common>', `#include <common>\n${CABEZA}`).replace('#include <color_fragment>', `${color}\n${fachada ? CUARTO(tipo === 'local').replace('ANCHO', tipo === 'local' ? '4.' : '3.2').replace('ALTO', tipo === 'local' ? '4.4' : '3.3') : ''}${SUPERFICIE.replaceAll('GRANO', grano).replace('CHORRO', chorro).replace('EXTRA', extra)}`);
    f = f.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor * mix(mix(.74, 1.16, gMedio), 1., gVid), .04, 1.);`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= gOculta; reflectedLight.indirectSpecular *= mix(gOculta, 1., gVid * .75);');
    if (fachada) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec2 h = floor(vMapUv * 16.) + vColor.rg * 40.; vec3 o = vec3(az1(h), az1(h + 7.), az1(h + 13.)) - .5; normal = normalize(normal + (viewMatrix * vec4(o, 0.)).xyz * .035 * gVid * smoothstep(.3, .07, max(fwidth(vMapUv.x), fwidth(vMapUv.y)) * 8.)); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec2 q = fwidth(vMapUv * 8.); totalEmissiveRadiance *= mix(vec3(1.), gCuarto * 1.9, step(.02, gVid)) * mix(.45, 1., smoothstep(.2, .06, max(q.x, q.y))); } totalEmissiveRadiance += gCuarto * gVid * uDia * INTERIOR;'.replace('INTERIOR', tipo === 'local' ? '.5' : '.2'));
    q.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `ciudad_${tipo}`; return m;
}
