// Movimiento de cine: cada fotograma promedia varios instantes, con el obturador abierto media duración. Quita el chispeo de lo
// pequeño y lejano y da el desenfoque natural de la cámara. Cuesta tantos dibujos por fotograma como muestras; no cambia nada más.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

/**
 * dibujar(t, fps, pinta): `pinta(t)` coloca la cámara y dibuja en el lienzo el instante t.
 * camara: además se mueve menos de un píxel entre muestras, lo que alisa bordes finos aunque la cámara esté quieta.
 */
export function crearEstela(R, camara, { muestras = 8, obturador = 0.5 } = {}) {
  const tam = R.getDrawingBufferSize(new THREE.Vector2()), foto = new THREE.FramebufferTexture(tam.x, tam.y), suma = new THREE.WebGLRenderTarget(tam.x, tam.y, { type: THREE.HalfFloatType, depthBuffer: false });
  const cuadro = (cuerpo, o = {}) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { uT: { value: null }, uK: { value: 1 / muestras } }, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 vU; uniform sampler2D uT; uniform float uK; void main() { vec3 c = texture2D(uT, vU).rgb; ${cuerpo} }`, depthTest: false, depthWrite: false, toneMapped: false, ...o }));
  const junta = cuadro('gl_FragColor = vec4(pow(c, vec3(2.2)) * uK, 1.);', { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true }), sale = cuadro('gl_FragColor = vec4(pow(c, vec3(1. / 2.2)), 1.);');
  junta.material.uniforms.uT.value = foto; sale.material.uniforms.uT.value = suma.texture;
  const halton = (i, b) => { let f = 1, r = 0; for (let n = i; n > 0; n = Math.floor(n / b)) { f /= b; r += f * (n % b); } return r; };
  // Chrome entrega a veces el lienzo en negro. Promediado ya no se vería negro sino como un destello: cada muestra se comprueba antes de sumarla.
  const mini = new THREE.WebGLRenderTarget(8, 8, { depthBuffer: false }), ojo = cuadro('gl_FragColor = vec4(c, 1.);'), pix = new Uint8Array(256); ojo.material.uniforms.uT.value = foto;
  const vacia = () => { R.setRenderTarget(mini); ojo.render(R); R.readRenderTargetPixels(mini, 0, 0, 8, 8, pix); return pix.every((v, i) => i % 4 === 3 || v < 2); };
  let cola = Promise.resolve(); const estado = { repetidas: 0 };
  return {
    estado,
    // Un dibujo empieza cuando acaba el anterior: solapados sumarían sus muestras.
    dibujar(t, fps, pinta) { const p = cola.then(() => this.uno(t, fps, pinta)); cola = p.catch(() => {}); return p; },
    async uno(t, fps, pinta) {
      const auto = R.autoClear, color = R.getClearColor(new THREE.Color()), alfa = R.getClearAlpha();
      R.setRenderTarget(suma); R.setClearColor(0x000000, 1); R.clear(); R.setClearColor(color, alfa);
      for (let i = 0; i < muestras; i += 1) {
        camara.setViewOffset(tam.x, tam.y, halton(i + 1, 2) - 0.5, halton(i + 1, 3) - 0.5, tam.x, tam.y);
        for (let n = 0; n < 4; n += 1) { // una escena negra a propósito se acepta tras repetirla
          R.setRenderTarget(null); await pinta(t + ((i + 0.5) / muestras - 0.5) * (obturador / fps)); R.setRenderTarget(null); R.copyFramebufferToTexture(foto);
          if (!vacia()) break; estado.repetidas += 1;
        } 
        R.autoClear = false; R.setRenderTarget(suma); junta.render(R); R.autoClear = auto;
      }
      camara.clearViewOffset(); R.setRenderTarget(null); sale.render(R);
    },
  };
}
