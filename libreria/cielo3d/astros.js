// Luna y sol pintados en el cielo. Van en la bóveda, no como objetos: así quedan siempre detrás de todo y pesan casi nada. Lee solo GUIA.md.
import * as THREE from 'three';
import { CARA, LADO } from './cara_luna.js';

const G = Math.PI / 180, v = (value) => ({ value });
/** Dirección del cielo: rumbo en grados (0 = -z, 90 = +x) y altura sobre el horizonte. */
export const haciaCielo = (rumbo, alto, d = new THREE.Vector3()) => d.set(Math.sin(rumbo * G) * Math.cos(alto * G), Math.sin(alto * G), -Math.cos(rumbo * G) * Math.cos(alto * G));

let cara = null;
function texturaCara() {
  if (cara) return cara; const s = atob(CARA), n = s.length, d = new Uint8Array(n);
  for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) d[(LADO - 1 - y) * LADO + x] = s.charCodeAt(y * LADO + x);
  cara = new THREE.DataTexture(d, LADO, LADO, THREE.RedFormat); cara.magFilter = THREE.LinearFilter; cara.minFilter = THREE.LinearMipmapLinearFilter; cara.generateMipmaps = true; cara.anisotropy = 4; cara.needsUpdate = true; return cara;
}

/** Marco de un astro en el cielo: centro, derecha y arriba. */
function marco(u, rumbo, alto) { const c = haciaCielo(rumbo, alto, u[0].value), x = u[1].value.set(Math.cos(rumbo * G), 0, Math.sin(rumbo * G)); u[2].value.crossVectors(x, c).normalize(); return c; }

// ------------------------------------------------------------------ luna
export const uniformesLuna = () => ({ uLuna: v(new THREE.Vector3(0, 1, 0)), uLunaX: v(new THREE.Vector3(1, 0, 0)), uLunaY: v(new THREE.Vector3(0, 0, 1)), uLunaR: v(0), uLunaSol: v(new THREE.Vector3(0, 0, 1)), uLunaGiro: v(new THREE.Vector2(1, 0)), uLunaColor: v(new THREE.Color('#ffffff')), uLunaLuz: v(0), uLunaCara: v(null) });
/**
 * fase: 0 nueva, 0.25 creciente, 0.5 llena, 0.75 menguante · rumbo y alto: dónde está, en grados · tamano: diámetro en grados (la real mide 0.5; en cine se agranda)
 * Cerca del horizonte sale sola más grande y anaranjada. Devuelve { direccion, luz, color }, para que la luz de la escena venga de ella.
 */
export function ponerLuna(u, o) {
  if (!o) { u.uLunaR.value = u.uLunaLuz.value = 0; return null; }
  const { fase = 0.5, rumbo = 12, alto = 30, tamano = 3.6, giro = -18 } = o === true ? {} : o, bajo = Math.exp(-Math.max(alto, 0) / 11), a = Math.PI * (1 - 2 * fase);
  const direccion = marco([u.uLuna, u.uLunaX, u.uLunaY], rumbo, alto); u.uLunaCara.value = texturaCara();
  u.uLunaR.value = tamano * (1 + 0.55 * bajo) * 0.5 * G; u.uLunaSol.value.set(Math.sin(a), 0, Math.cos(a)); u.uLunaGiro.value.set(Math.cos(giro * G), Math.sin(giro * G));
  u.uLunaColor.value.set('#fff8ea').lerp(new THREE.Color('#ff9a4a'), Math.min(1, bajo * 1.25)); u.uLunaLuz.value = ((1 + Math.cos(a)) / 2) ** 1.4;
  return { direccion, luz: u.uLunaLuz.value, color: u.uLunaColor.value };
}
/** Pide antes `tapa(d)`, las nubes: n. conLuna pinta el disco, su halo y el borde encendido de las nubes; trasLuna quita las estrellas de detrás. */
export const GLSL_LUNA = `uniform vec3 uLuna, uLunaX, uLunaY, uLunaSol, uLunaColor; uniform float uLunaR, uLunaLuz; uniform vec2 uLunaGiro;
float trasLuna(vec3 d) { if (uLunaR <= 0.) return 1.; float a = acos(clamp(dot(d, uLuna), -1., 1.)); return step(uLunaR, a) * (1. - .55 * uLunaLuz) * (1. - .8 * uLunaLuz * exp(-(a - uLunaR) / .12)); }`;
export const GLSL_LUNA_DISCO = `uniform sampler2D uLunaCara;
vec3 conLuna(vec3 c, vec3 d, float n) {
  if (uLunaR <= 0.) return c; float a = acos(clamp(dot(d, uLuna), -1., 1.)), f = max(a - uLunaR, 0.), hz = smoothstep(-.02, .10, d.y);
  float halo = (.13 * exp(-f / .022) + .055 * exp(-f / .085) + .022 * exp(-f / .30)) * uLunaLuz;
  c += uLunaColor * vec3(.86, .94, 1.) * halo * (1. - n * .35) * hz + uLunaColor * n * uLunaLuz * (.20 * exp(-f / .07) + .05 * exp(-f / .25)) * hz; // las nubes se encienden a su lado
  if (a > uLunaR * 1.08) return c;
  vec2 p = vec2(dot(d, uLunaX), dot(d, uLunaY)) / sin(uLunaR); float r = length(p), borde = max(fwidth(r), .004), disco = 1. - smoothstep(1. - borde * 1.5, 1., r); r = min(r, .999);
  vec3 N = vec3(p, sqrt(1. - r * r)); vec2 q = mat2(uLunaGiro.x, uLunaGiro.y, -uLunaGiro.y, uLunaGiro.x) * p; float s = texture2D(uLunaCara, q * .5 + .5).r, k = dot(N, uLunaSol);
  float dia = pow(smoothstep(-.03, .75, k + (s - .5) * .10), .75), suelo = mix(.20, 1., pow(s, 1.25)); // la luna llena se ve casi plana, sin borde oscuro
  vec3 L = uLunaColor * suelo * (dia * .98 + .012);
  return mix(c, c + L, disco * (1. - n * .93));
}`;

// ------------------------------------------------------------------ sol
export const uniformesSol = () => ({ uAstro: v(new THREE.Vector3(0, 1, 0)), uAstroR: v(0), uAstroBajo: v(0), uAstroK: v(1), uAstroColor: v(new THREE.Color('#ffffff')) });
/** De día es un punto que deslumbra; bajo, un disco dorado que se puede mirar. direccion: Vector3, o usa rumbo y alto. */
export function ponerSol(u, o, direccion = null) {
  if (!o) { u.uAstroR.value = 0; return null; }
  const { rumbo = 14, alto = 9, tamano = null, color = null } = o === true ? {} : o, d = u.uAstro.value; if (direccion) d.copy(direccion).normalize(); else haciaCielo(rumbo, alto, d);
  const bajo = 1 - THREE.MathUtils.smoothstep(Math.asin(d.y) / G, 8, 32); u.uAstroBajo.value = bajo; u.uAstroR.value = (tamano ?? 1.3 + 2.1 * bajo) * 0.5 * G;
  u.uAstroColor.value.set(color ?? new THREE.Color('#fff4dc').lerp(new THREE.Color('#ffa24e'), bajo)); return { direccion: d, luz: 1, color: u.uAstroColor.value };
}
/** n: nubes delante. Suma luz al color del cielo; lo que pasa de 1 se ve blanco. */
export const GLSL_SOL = `uniform vec3 uAstro, uAstroColor; uniform float uAstroR, uAstroBajo, uAstroK;
vec3 conSol(vec3 c, vec3 d, float n) {
  if (uAstroR <= 0.) return c; float a = acos(clamp(dot(d, uAstro), -1., 1.)), f = max(a - uAstroR, 0.), w = max(fwidth(a), .0004), disco = 1. - smoothstep(uAstroR - w, uAstroR + w, a);
  float halo = .85 * exp(-f / mix(.030, .020, uAstroBajo)) + .30 * exp(-f / .10) + .16 * exp(-f / .32);
  vec3 h = uAstroColor * halo * uAstroK; c = c + h * (1. - n * .75) * (1. - .45 * clamp(c, 0., 1.)) + uAstroColor * uAstroK * n * (.34 * exp(-f / .09) + .16 * exp(-f / .30)); // borde de nube encendido
  return mix(c, mix(vec3(1.), uAstroColor, .62 * uAstroBajo) * mix(2.2, 1.7, uAstroBajo) * uAstroK * uAstroK, disco * (1. - n * .9));
}`;
