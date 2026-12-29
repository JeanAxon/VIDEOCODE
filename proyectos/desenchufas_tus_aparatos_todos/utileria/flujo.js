// Flujo de luz por un cable: gotas de luz que avanzan del enchufe (0) al aparato (1). Entre gota y gota se ve la funda opaca del cable: nada de tubo encendido.
//   const f = crearFlujo('hilo' | 'chorro'); grupo.add(f); f.poner(ruta);
//   f.actualizar(t, { fuerza: 0..1, corte: 0..1, llega: 0..1, latido: 0..1 })
// corte: se vacía desde el enchufe (al sacar la clavija) · llega: hasta dónde ha entrado · latido: engorda en golpes. · tapa: [desde, hasta] en metros de ruta, tramo que cubre una mano cerrada.
// Medidas honestas: hilo 3 mm y chorro 13,4 mm de grosor (20 veces la sección). `escala` agranda los dos por igual en planos lejanos.
import * as THREE from 'three';
import { PALETA } from './materiales.js';
import { crearTuboRuta } from './cable.js';

export const GROSOR = { hilo: 0.0030, chorro: 0.0134 };
const VERT = 'uniform float uGordo; varying float vS; varying vec3 vN; varying vec3 vV; void main(){ vS=uv.x; vec4 p=modelViewMatrix*vec4(position+normal*uGordo,1.); vN=normalize(normalMatrix*normal); vV=normalize(-p.xyz); gl_Position=projectionMatrix*p; }';
const FRAG = `uniform vec3 uColor,uBrillo; uniform float uT,uFuerza,uA,uB,uPaso,uHalo,uLargo,uBase,uH0,uH1; varying float vS; varying vec3 vN; varying vec3 vV;
void main(){ // En las puntas se desvanece sobre el cable (no se afila) y la funda deja ver el cable por dentro.
 float punta=smoothstep(.004,.050,vS)*(1.-smoothstep(uLargo-.050,uLargo-.004,vS))*(1.-smoothstep(uH0-.005,uH0+.005,vS)*(1.-smoothstep(uH1-.005,uH1+.005,vS))); float dentro=smoothstep(uA-.012,uA+.012,vS)*(1.-smoothstep(uB-.012,uB+.012,vS)); if(dentro*uFuerza<.004) discard;
 float cara=clamp(dot(normalize(vN),normalize(vV)),0.,1.); float f=fract(vS/uPaso-uT); float pulso=smoothstep(.34,.80,f)*(1.-smoothstep(.80,.94,f));
 vec3 c; float a;
 if(uHalo>.5){ c=uColor; a=pow(cara,2.6)*(.25*uBase+.30*pulso); } else { c=mix(uColor*.90,uColor*1.04,cara); c=mix(c,uBrillo,pulso*.45*pow(cara,3.)); a=max(uBase*cara,pulso*.95*smoothstep(.62-.50*pulso,.95-.45*pulso,cara)); }
 gl_FragColor=vec4(c,a*dentro*uFuerza*punta);
 #include <colorspace_fragment>
}`;
export function crearFlujo(tipo = 'hilo', { color = null, escala = 1, velocidad = null } = {}) {
  const chorro = tipo === 'chorro'; const g = new THREE.Group(); const r = (GROSOR[tipo] / 2) * escala; const paso = (chorro ? 0.17 : 0.085) * Math.sqrt(escala);
  const hacer = (halo) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.NormalBlending, uniforms: { uColor: { value: new THREE.Color(color || (chorro ? PALETA.gasto : PALETA.centavos)) }, uBrillo: { value: new THREE.Color(chorro ? '#FF9A6E' : '#A4EBC8') }, uBase: { value: escala >= 4 ? 0.5 : 0.07 }, uLargo: { value: 1 }, uH0: { value: -2 }, uH1: { value: -1 }, uT: { value: 0 }, uFuerza: { value: 1 }, uA: { value: -1 }, uB: { value: 1e3 }, uPaso: { value: paso }, uHalo: { value: halo ? 1 : 0 }, uGordo: { value: 0 } } });
  const nucleo = crearTuboRuta(hacer(false), { lados: 18, sombra: false }); const halo = crearTuboRuta(hacer(true), { lados: 18, sombra: false }); nucleo.renderOrder = 4; halo.renderOrder = 3; g.add(nucleo, halo); let largo = 1;
  const vel = (velocidad ?? (chorro ? 0.55 : 0.26)) / paso;
  let rutaAntes = null;
  // El grueso apoya sobre el piso en vez de hundirse: la funda sube lo justo donde el cable va tendido.
  g.poner = (ru) => { if (ru === rutaAntes) return g; rutaAntes = ru; largo = ru.largo; for (const m of [nucleo, halo]) m.material.uniforms.uLargo.value = largo; const alza = ru.suelo === null ? ru : { ...ru, puntos: ru.puntos.map((p) => { const q = p.clone(); const y = (ru.suelo ?? 0) + r * 0.96; const d = y - q.y; if (d > -r) q.y += d > r ? d : (d + r) ** 2 / (4 * r); return q; }) }; nucleo.poner(alza, r); halo.poner(alza, r * (chorro ? 1.3 : 2.0)); return g; };
  g.actualizar = (t, { fuerza = 1, corte = 0, llega = 1, latido = 0, tapa = null } = {}) => {
    g.visible = fuerza > 0.004 && corte < 1 && llega > 0; const golpe = latido * r * 0.35 * Math.max(0, Math.sin(t * Math.PI * 2.4)) ** 3;
    for (const m of [nucleo, halo]) { const u = m.material.uniforms; u.uT.value = t * vel; u.uFuerza.value = fuerza; u.uA.value = corte <= 0 ? -1 : corte * largo; u.uB.value = llega >= 1 ? 1e3 : llega * largo; u.uGordo.value = golpe; u.uH0.value = tapa ? tapa[0] : -2; u.uH1.value = tapa ? tapa[1] : -1; }
    return g;
  };
  return g;
}
