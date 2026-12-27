// Flujo de luz por un cable: funda luminosa pegada a la ruta, con pulsos que avanzan del enchufe (0) al aparato (1).
//   const f = crearFlujo('hilo' | 'chorro'); grupo.add(f); f.poner(ruta);
//   f.actualizar(t, { fuerza: 0..1, corte: 0..1, llega: 0..1, latido: 0..1 })
// corte: se vacía desde el enchufe (al sacar la clavija) · llega: hasta dónde ha entrado · latido: engorda en golpes.
// Medidas honestas: hilo 4 mm y chorro 18 mm de grosor (20 veces la sección). `escala` agranda los dos por igual en planos lejanos.
import * as THREE from 'three';
import { PALETA } from './materiales.js';
import { crearTuboRuta } from './cable.js';

export const GROSOR = { hilo: 0.004, chorro: 0.018 };
const VERT = 'uniform float uGordo; varying float vS; varying vec3 vN; varying vec3 vV; void main(){ vS=uv.x; vec4 p=modelViewMatrix*vec4(position+normal*uGordo,1.); vN=normalize(normalMatrix*normal); vV=normalize(-p.xyz); gl_Position=projectionMatrix*p; }';
const FRAG = `uniform vec3 uColor; uniform float uT,uFuerza,uA,uB,uPaso,uHalo; varying float vS; varying vec3 vN; varying vec3 vV;
void main(){ float dentro=smoothstep(uA-.012,uA+.012,vS)*(1.-smoothstep(uB-.012,uB+.012,vS)); if(dentro*uFuerza<.004) discard;
 float cara=clamp(dot(normalize(vN),normalize(vV)),0.,1.); float f=fract(vS/uPaso-uT); float pulso=smoothstep(.45,.93,f)*(1.-smoothstep(.93,1.,f));
 vec3 c; float a;
 if(uHalo>.5){ c=uColor; a=pow(cara,2.2)*(.20+.26*pulso); } else { c=mix(uColor*.80,uColor*1.04,cara); c=mix(c,mix(uColor,vec3(1.),.62),pulso*(.35+.65*cara)); a=.96; }
 gl_FragColor=vec4(c,a*dentro*uFuerza);
 #include <colorspace_fragment>
}`;
export function crearFlujo(tipo = 'hilo', { color = null, escala = 1, velocidad = null } = {}) {
  const chorro = tipo === 'chorro'; const g = new THREE.Group(); const r = (GROSOR[tipo] / 2) * escala; const paso = (chorro ? 0.17 : 0.085) * Math.sqrt(escala);
  const hacer = (halo) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: !halo, toneMapped: false, blending: THREE.NormalBlending, uniforms: { uColor: { value: new THREE.Color(color || (chorro ? PALETA.gasto : PALETA.centavos)) }, uT: { value: 0 }, uFuerza: { value: 1 }, uA: { value: -1 }, uB: { value: 1e3 }, uPaso: { value: paso }, uHalo: { value: halo ? 1 : 0 }, uGordo: { value: 0 } } });
  const nucleo = crearTuboRuta(hacer(false), { lados: 18, sombra: false }); const halo = crearTuboRuta(hacer(true), { lados: 18, sombra: false }); nucleo.renderOrder = 3; halo.renderOrder = 4; g.add(nucleo, halo); let largo = 1;
  const vel = (velocidad ?? (chorro ? 0.55 : 0.26)) / paso;
  g.poner = (ru) => { largo = ru.largo; nucleo.poner(ru, r); halo.poner(ru, r * (chorro ? 1.75 : 2.6)); return g; };
  g.actualizar = (t, { fuerza = 1, corte = 0, llega = 1, latido = 0 } = {}) => {
    g.visible = fuerza > 0.004 && corte < 1 && llega > 0; const golpe = latido * r * 0.35 * Math.max(0, Math.sin(t * Math.PI * 2.4)) ** 3;
    for (const m of [nucleo, halo]) { const u = m.material.uniforms; u.uT.value = t * vel; u.uFuerza.value = fuerza; u.uA.value = corte <= 0 ? -1 : corte * largo; u.uB.value = llega >= 1 ? 1e3 : llega * largo; u.uGordo.value = golpe; }
    return g;
  };
  return g;
}
