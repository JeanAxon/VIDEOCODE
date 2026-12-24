// La tela en el bastidor: el iris es la tela, la pupila es el agujero y el músculo es el cordón.
// Agujero con cordón → se cierra y frunce la tela. Agujero sin cordón → la luz pasa y no se mueve.
import * as THREE from 'three';
import { V3, mez, lim, gauss, malla, caja, cilindro, bola, crearTubo, tubo, madera, mate, lienzo, grano } from './malla.js';

const COLORES = { turquesa: ['#2f9fb0', '#86dcd8', '#0d5568'], cafe: ['#8a5227', '#c98d4e', '#43220d'], gris: ['#8f999f', '#c3cacd', '#535c63'] };
const azar = (i) => { const s = Math.sin(i * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };

/** color: turquesa | cafe | gris · agujeros: [{ x, y, r, cordon }] en metros, r = radio en reposo (abierto). */
export function crearTela({ color = 'cafe', radio = 0.5, agujeros = [{ x: 0, y: 0, r: 0.17, cordon: true }], pie = 0.2, escala = 1 } = {}) {
  const g = new THREE.Group(); const disco = new THREE.Group(); g.add(disco); g.scale.setScalar(escala); const centroY = radio + pie; disco.position.y = centroY; const [med, cla, osc] = COLORES[color];
  const px = (v) => 512 + (v / radio) * 480;
  const tex = lienzo(1024, 1024, (c) => {
    const f = c.createRadialGradient(512, 512, 60, 512, 512, 500); f.addColorStop(0, cla); f.addColorStop(0.45, med); f.addColorStop(1, osc); c.fillStyle = f; c.fillRect(0, 0, 1024, 1024);
    // hebras que nacen de cada agujero, como las fibras del iris
    const cs = agujeros.length ? agujeros : [{ x: 0, y: 0, r: 0.05 }];
    for (let i = 0; i < 900; i += 1) { const h = cs[i % cs.length]; const a = azar(i) * Math.PI * 2; const r0 = px(h.r) - 512 + 6 + 60 * azar(i + 7); const l = 60 + 330 * azar(i + 3); c.strokeStyle = i % 2 ? `rgba(255,255,255,${0.05 + 0.1 * azar(i + 1)})` : `rgba(10,14,20,${0.05 + 0.13 * azar(i + 2)})`; c.lineWidth = 1.5 + 3.5 * azar(i + 5); c.beginPath(); c.moveTo(px(h.x) + Math.cos(a) * r0, 1024 - px(h.y) + Math.sin(a) * r0); c.lineTo(px(h.x) + Math.cos(a) * (r0 + l), 1024 - px(h.y) + Math.sin(a) * (r0 + l)); c.stroke(); }
    c.globalAlpha = 0.16; for (let i = 0; i < 1024; i += 7) { c.fillStyle = '#000'; c.fillRect(i, 0, 2, 1024); c.fillStyle = '#fff'; c.fillRect(0, i, 1024, 2); }
  });
  const mat = mate('#ffffff', { map: tex, roughness: 0.86, bumpMap: grano('tela', 26, 26), bumpScale: 1.1, side: THREE.DoubleSide, sheen: 0.4, sheenRoughness: 0.5, sheenColor: new THREE.Color(cla), emissive: new THREE.Color(med), emissiveMap: tex, emissiveIntensity: 0 });

  // malla: rejilla recortada con el borde de cada agujero ajustado al círculo exacto
  const N = 230; const base = []; const idx = new Int32Array((N + 1) * (N + 1)).fill(-1); const ind = []; const uv2 = (h, x, y) => { const c = Math.cos(h.giro || 0); const s = Math.sin(h.giro || 0); return [((x - h.x) * c + (y - h.y) * s) / (h.ex || 1), (y - h.y) * c - (x - h.x) * s]; }; const dentro = (x, y) => agujeros.findIndex((h) => Math.hypot(...uv2(h, x, y)) < h.r);
  const P = (i, j) => [((i / N) * 2 - 1) * radio, ((j / N) * 2 - 1) * radio]; const ok = (i, j) => { const [x, y] = P(i, j); return Math.hypot(x, y) <= radio * 1.01 && dentro(x, y) < 0; };
  const v = (i, j) => { const k = i + j * (N + 1); if (idx[k] < 0) { let [x, y] = P(i, j); const h = dentro(x, y); if (h >= 0) { const o = agujeros[h]; const [uu, vv] = uv2(o, x, y); const f = o.r / (Math.hypot(uu, vv) || 1e-6); const c = Math.cos(o.giro || 0); const q = Math.sin(o.giro || 0); const U = uu * f * (o.ex || 1); const W = vv * f; x = o.x + U * c - W * q; y = o.y + U * q + W * c; } const l = Math.hypot(x, y); if (l > radio) { x *= radio / l; y *= radio / l; } idx[k] = base.length / 2; base.push(x, y); } return idx[k]; };
  for (let j = 0; j < N; j += 1) for (let i = 0; i < N; i += 1) for (const t of [[[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]]) if (t.some(([a, b]) => ok(a, b))) ind.push(...t.map(([a, b]) => v(a, b)));
  const geo = new THREE.BufferGeometry(); const n = base.length / 2; const pos = new Float32Array(n * 3); const uv = new Float32Array(n * 2); for (let i = 0; i < n; i += 1) { uv[i * 2] = px(base[i * 2]) / 1024; uv[i * 2 + 1] = px(base[i * 2 + 1]) / 1024; }
  geo.setIndex(ind); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const paño = malla(geo, mat); paño.frustumCulled = false; disco.add(paño);

  // bastidor: dos aros de madera, tornillo y pie
  const m1 = madera('#c98f52', 6, 1); const m2 = madera('#a9713a', 6, 1);
  const aro = (r, a, b, m, z) => { const t = malla(new THREE.TorusGeometry(r, a, 18, 120), m, 0, 0, z); t.scale.z = b; return t; };
  disco.add(aro(radio + 0.004, 0.021, 1.5, m2, 0), aro(radio + 0.034, 0.019, 1.8, m1, 0));
  const laton = new THREE.MeshStandardMaterial({ color: '#d9a83f', metalness: 0.9, roughness: 0.28 }); disco.add(caja(0.035, 0.055, 0.05, laton, -0.027, radio + 0.07, 0, 0.008), caja(0.035, 0.055, 0.05, laton, 0.027, radio + 0.07, 0, 0.008)); const tor = cilindro(0.009, 0.009, 0.15, laton, 0.02, radio + 0.075, 0); tor.rotation.z = Math.PI / 2; const per = cilindro(0.023, 0.023, 0.022, laton, 0.10, radio + 0.075, 0); per.rotation.z = Math.PI / 2; disco.add(tor, per);
  g.add(caja(radio * 1.15, 0.05, 0.30, m2, 0, 0.025, 0, 0.02)); for (const s of [-1, 1]) { const x = s * radio * 0.42; const y = centroY - Math.sqrt((radio + 0.045) ** 2 - x * x); g.add(caja(0.055, y + 0.03, 0.075, m1, x, (y + 0.03) / 2 + 0.02, 0, 0.015)); }

  // cordón coral: tres hebras trenzadas, dos cabos con su cuenta de madera
  const cuerdas = agujeros.map((h) => {
    if (!h.cordon) return null; const c = new THREE.Group(); disco.add(c); const mt = mate('#ee4a30', { roughness: 0.7, sheen: 0.5, sheenColor: new THREE.Color('#ffb09c'), emissive: new THREE.Color('#ff3a1e'), emissiveIntensity: 0.12 });
    const heb = [0, 1, 2].map(() => { const gg = new THREE.BufferGeometry(); const S = 220; const L = 9; gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array((S + 1) * (L + 1) * 3), 3)); const ii = []; for (let i = 0; i < S; i += 1) for (let j = 0; j < L; j += 1) { const a = i * (L + 1) + j; const b = a + L + 1; ii.push(a, b, a + 1, b, b + 1, a + 1); } gg.setIndex(ii); const m = malla(gg, mt); m.frustumCulled = false; c.add(m); return m; });
    const cabos = [0, 1].map(() => { const t = crearTubo(mt, { seg: 30, lados: 12 }); c.add(t); return t; }); const cuentas = [0, 1].map(() => { const b = bola(0.021, madera('#e0b070', 1, 1)); c.add(b); return b; });
    return { c, heb, cabos, cuentas, mt, h };
  });

  const api = { grupo: g, disco, radio, agujeros, mat, centroY, pañoMalla: paño, r: agujeros.map((h) => h.r) };
  /** aprieta: por agujero, 0 = abierto · 1 = fruncido (los que no tienen cordón se ignoran). cordon: 0..1 cuánto se ve. */
  api.poner = ({ aprieta = agujeros.map(() => 0), cordon = 1, luz = 0, cierre = 0.30, abre = null, vuelta = 1 } = {}) => {
    const R = agujeros.map((h, i) => (h.cordon ? h.r * mez(1, cierre, aprieta[i]) : h.r) * (abre ? Math.max(0.002, abre[i]) : 1)); api.r = R; mat.emissiveIntensity = 0.35 * luz;
    for (let k = 0; k < n; k += 1) {
      const x0 = base[k * 2]; const y0 = base[k * 2 + 1]; let x = x0; let y = y0; let z = 0; const borde = 1 - gauss(radio - Math.hypot(x0, y0), 0.09);
      agujeros.forEach((h, i) => {
        const cg = Math.cos(h.giro || 0); const sg = Math.sin(h.giro || 0); const [dx, dy] = uv2(h, x0, y0); const d = Math.hypot(dx, dy) || 1e-6; const e = d - h.r; const L = 0.17; const ap = h.cordon ? aprieta[i] : 0;
        // el borde de los demás agujeros queda quieto: apretar uno nunca deforma al vecino (el falso no cambia)
        let q = borde; agujeros.forEach((o, j) => { if (j !== i) q *= 1 - gauss(Math.max(0, Math.hypot(x0 - o.x, y0 - o.y) - o.r), 0.055); }); const mv = (R[i] - h.r) * Math.exp(-e / L) * q; const du = (dx / d) * mv * (h.ex || 1); const dv = (dy / d) * mv; x += du * cg - dv * sg; y += du * sg + dv * cg;
        if (h.cordon) { const a = Math.atan2(dy, dx); const pl = Math.cos(a * 19 + 0.8 * Math.sin(a * 3)) * 0.62 + Math.cos(a * 11 + 1.3 + Math.sin(a * 2)) * 0.38; const en = Math.exp(-e / mez(0.05, 0.15, ap)) * q; z += (0.003 + 0.026 * ap) * pl * en * lim(0.25 + e / 0.03) + 0.022 * ap * Math.exp(-e / 0.05) * q; }
      });
      pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    cuerdas.forEach((q, i) => {
      if (!q) return; q.c.visible = cordon > 0.02; const { h } = q; const ap = aprieta[i]; const gr = 0.0125 * mez(0.30, 1, cordon); const rr = R[i] + 0.012; const vuel = Math.round(mez(20, 12, ap)); const z0 = 0.016 + 0.024 * ap;
      q.mt.emissiveIntensity = 0.10 + 0.25 * ap; q.heb.forEach((m) => m.geometry.setDrawRange(0, Math.floor(lim(vuelta) * 220) * 54)); const fin = vuelta > 0.985; q.cabos.forEach((m) => { m.visible = fin; }); q.cuentas.forEach((m) => { m.visible = fin; });
      q.heb.forEach((m, f) => { const p = m.geometry.attributes.position; const S = 220; const L = 9; for (let a = 0; a <= S; a += 1) { const t = (a / S) * Math.PI * 2; const fi = t * vuel + (f * Math.PI * 2) / 3; const ox = rr + Math.cos(fi) * gr * 0.62; const oz = z0 + Math.sin(fi) * gr * 0.62; for (let b = 0; b <= L; b += 1) { const w = (b / L) * Math.PI * 2; const q1 = ox + Math.cos(w) * gr * 0.72; p.setXYZ(a * (L + 1) + b, h.x + Math.cos(t) * q1, h.y + Math.sin(t) * q1, oz + Math.sin(w) * gr * 0.72); } } p.needsUpdate = true; m.geometry.computeVertexNormals(); });
      // al apretar, los cabos salen más largos
      q.cabos.forEach((t, j) => { const s = j ? 1 : -1; const o = V3(h.x + s * 0.012, h.y - rr, z0 + 0.012); const la = mez(0.075, 0.19, ap) * mez(0.35, 1, cordon); const p1 = o.clone().add(V3(s * 0.022, -la * 0.45, 0.022)); const p2 = o.clone().add(V3(s * mez(0.03, 0.055, ap), -la, 0.018)); t.poner([o, p1, p2], [gr * 0.8, gr * 0.75, gr * 0.75]); q.cuentas[j].position.copy(p2).add(V3(0, -0.012, 0)); });
      const nud = q.nudo || (q.nudo = (() => { const b = bola(0.02, q.mt); q.c.add(b); return b; })()); nud.visible = fin; nud.position.set(h.x, h.y - rr, z0 + 0.008); nud.scale.set(1.2, 0.85, 0.8);
    });
    return api;
  };
  /** Centro del agujero i en el mundo. */
  api.centro = (i) => { disco.updateWorldMatrix(true, false); return disco.localToWorld(V3(agujeros[i].x, agujeros[i].y, 0.01)); };
  api.poner(); return api;
}

/** Haz que cruza un agujero desde `foco` y la mancha que deja en un plano (y = piso, o pared z = fondo). */
export function crearHaz({ color = '#ffe2a0' } = {}) {
  const g = new THREE.Group(); const S = 64; const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((S + 1) * 2 * 3), 3)); const u = new Float32Array((S + 1) * 2); for (let i = 0; i <= S; i += 1) { u[i * 2] = 0; u[i * 2 + 1] = 1; } geo.setAttribute('largo', new THREE.BufferAttribute(u, 1)); const ii = []; for (let i = 0; i < S; i += 1) ii.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); geo.setIndex(ii);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(color) }, uK: { value: 1 } }, vertexShader: 'attribute float largo; varying float vL; varying vec3 vP; void main(){ vL=largo; vec4 m=modelViewMatrix*vec4(position,1.); vP=m.xyz; gl_Position=projectionMatrix*m; }', fragmentShader: 'uniform vec3 uC; uniform float uK; varying float vL; varying vec3 vP; void main(){ vec3 n=normalize(cross(dFdx(vP),dFdy(vP))); float f=pow(abs(dot(n,normalize(vP))),1.3); gl_FragColor=vec4(uC*uK*(.05+.20*f)*mix(1.,.35,vL)*smoothstep(0.,.2,vL),1.); }' });
  const cono = new THREE.Mesh(geo, mat); cono.frustumCulled = false; g.add(cono);
  const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.BufferAttribute(new Float32Array((S + 2) * 2 * 3), 3)); const al = new Float32Array((S + 2) * 2); const jj = []; const K = S + 1; al[0] = 1; for (let i = 0; i <= S; i += 1) { al[1 + i] = 1; al[1 + K + i] = 0; } for (let i = 0; i < S; i += 1) { jj.push(0, 1 + i, 2 + i, 1 + i, 1 + K + i, 2 + i, 1 + K + i, 2 + K + i, 2 + i); } gm.setAttribute('al', new THREE.BufferAttribute(al, 1)); gm.setIndex(jj);
  const mm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { uC: { value: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.45) }, uK: { value: 1 } }, vertexShader: 'attribute float al; varying float vA; void main(){ vA=al; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 uC; uniform float uK; varying float vA; void main(){ gl_FragColor=vec4(uC*uC*2.6,smoothstep(0.,1.,vA)*uK); }' });
  const man = new THREE.Mesh(gm, mm); man.frustumCulled = false; man.renderOrder = 3; g.add(man);
  g.poner = ({ foco, borde, plano, fuerza = 1, mancha = 0.95 }) => {
    // borde: puntos del agujero en el mundo · plano: { n, d } con n·p = d
    const q = geo.attributes.position; const w = gm.attributes.position; const F = foco.clone(); const cen = V3(); const fin = [];
    for (let i = 0; i <= S; i += 1) { const b = borde(i / S); const d = b.clone().sub(F); const t = (plano.d - plano.n.dot(F)) / plano.n.dot(d); const e = F.clone().addScaledVector(d, t).addScaledVector(plano.n, 0.004); fin.push(e); cen.add(e); q.setXYZ(i * 2, b.x, b.y, b.z); q.setXYZ(i * 2 + 1, e.x, e.y, e.z); }
    cen.multiplyScalar(1 / (S + 1)); w.setXYZ(0, cen.x, cen.y, cen.z); fin.forEach((e, i) => { const o = e.clone().sub(cen); const a = cen.clone().addScaledVector(o, 0.93); const b = cen.clone().addScaledVector(o, 1.10); w.setXYZ(1 + i, a.x, a.y, a.z); w.setXYZ(1 + K + i, b.x, b.y, b.z); });
    q.needsUpdate = true; w.needsUpdate = true; mat.uniforms.uK.value = fuerza; mm.uniforms.uK.value = mancha; g.visible = fuerza > 0.01; return cen;
  };
  return g;
}
/** Borde (0..1) de un agujero de la tela, en el mundo. */
export const bordeAgujero = (tela, i) => (k) => { const a = k * Math.PI * 2; const h = tela.agujeros[i]; tela.disco.updateWorldMatrix(true, false); return tela.disco.localToWorld(V3(h.x + Math.cos(a) * tela.r[i] * 0.98, h.y + Math.sin(a) * tela.r[i] * 0.98, 0.02)); };
/** Rayo con volumen: capas concéntricas de borde suave, vetas y polvo que flota. Para el interior del ojo. */
export function crearRayo({ color = '#ffdca0', capas = 9, polvo = 170 } = {}) {
  const g = new THREE.Group(); const S = 72; const hechas = Array.from({ length: capas }, (_, c) => {
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((S + 1) * 6), 3)); const q = new Float32Array((S + 1) * 4); for (let i = 0; i <= S; i += 1) { q.set([i / S, 0, i / S, 1], i * 4); } geo.setAttribute('uvR', new THREE.BufferAttribute(q, 2)); const ii = []; for (let i = 0; i < S; i += 1) ii.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); geo.setIndex(ii);
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(color) }, uK: { value: 0 }, uF: { value: c } }, vertexShader: 'attribute vec2 uvR; varying vec2 vU; varying vec3 vP; void main(){ vU=uvR; vec4 m=modelViewMatrix*vec4(position,1.); vP=m.xyz; gl_Position=projectionMatrix*m; }', fragmentShader: 'uniform vec3 uC; uniform float uK; uniform float uF; varying vec2 vU; varying vec3 vP; void main(){ vec3 n=normalize(cross(dFdx(vP),dFdy(vP))); float f=pow(abs(dot(n,normalize(vP))),1.6); float a=vU.x*6.28318; float v=.72+.28*sin(a*3.+uF*1.7)*sin(a*7.+uF); float l=smoothstep(0.,.10,vU.y)*mix(1.,.42,vU.y)*(1.-smoothstep(.86,1.,vU.y)*.7); gl_FragColor=vec4(uC*uK*f*v*l,1.); }' });
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; g.add(m); return { geo, mat, r: (c + 1) / capas };
  });
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(polvo * 3), 3)); const punto = lienzo(64, 64, (c) => { const f = c.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, 'rgba(255,244,214,1)'); f.addColorStop(0.4, 'rgba(255,232,180,.45)'); f.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = f; c.fillRect(0, 0, 64, 64); }); const pm = new THREE.PointsMaterial({ map: punto, size: 0.035, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }); const pts = new THREE.Points(pg, pm); pts.frustumCulled = false; g.add(pts);
  /** largo: 0..1 cuánto ha avanzado el rayo desde el hueco. Devuelve el centro de llegada. */
  g.poner = ({ foco, borde, plano, fuerza = 1, largo = 1, t = 0 }) => {
    const B = []; const E = []; const cb = V3(); const ce = V3(); for (let i = 0; i <= S; i += 1) { const b = borde(i / S); const d = b.clone().sub(foco); const e = foco.clone().addScaledVector(d, (plano.d - plano.n.dot(foco)) / plano.n.dot(d)); B.push(b); E.push(e); if (i < S) { cb.addScaledVector(b, 1 / S); ce.addScaledVector(e, 1 / S); } }
    hechas.forEach(({ geo, mat, r }) => { const p = geo.attributes.position; for (let i = 0; i <= S; i += 1) { const b = cb.clone().lerp(B[i], r); const e = b.clone().lerp(ce.clone().lerp(E[i], r), Math.max(0.01, largo)); p.setXYZ(i * 2, b.x, b.y, b.z); p.setXYZ(i * 2 + 1, e.x, e.y, e.z); } p.needsUpdate = true; mat.uniforms.uK.value = (fuerza * 0.30 * (1.15 - 0.5 * r)) / Math.sqrt(capas / 4); });
    const q = pg.attributes.position; for (let i = 0; i < polvo; i += 1) { const u = (azar(i) + t * (0.010 + 0.012 * azar(i + 900))) % 1; const k = Math.floor(azar(i + 300) * S); const r = 0.92 * Math.sqrt(azar(i + 600)); const b = cb.clone().lerp(B[k], r); const e = ce.clone().lerp(E[k], r); b.lerp(e, u * largo).add(V3(0.02 * Math.sin(t * 0.7 + i), 0.02 * Math.cos(t * 0.6 + i * 2), 0)); q.setXYZ(i, b.x, b.y, b.z); } q.needsUpdate = true; pm.opacity = 0.85 * Math.min(1, fuerza) * largo; g.visible = fuerza > 0.005; return ce;
  };
  return g;
}
void tubo;
