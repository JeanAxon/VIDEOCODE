// El pollo en todos sus estados. Un solo trozo esculpido (crudo → harina → pálido → dorado → glaseado) y su corte con hebras.
// Todo se esculpe al construir; por fotograma solo cambian uniformes y posiciones.
import * as THREE from 'three';
import { azar, azar3, celda, glslAbollar, paso, ruido } from './ruido3d.js';

const col = (h) => new THREE.Color(h);

/** f(dx,dy,dz) → radios y datos de la costra en esa dirección. */
function forma({ semilla = 1, sx = 1.08, sy = 0.86, sz = 0.96, rug = 1 }) {
  const s = semilla * 13.7;
  return (dx, dy, dz) => {
    const P = 2.7, e = (Math.abs(dx) ** P + Math.abs(dy) ** P + Math.abs(dz) ** P) ** (-1 / P);
    const base = e * 0.84 * (1 + (ruido(dx * 1.3 + s, dy * 1.3 + 3, dz * 1.3 + 7) - 0.5) * 0.34 + (ruido(dx * 2.8 + s, dy * 2.8, dz * 2.8 + 9) - 0.5) * 0.17);
    const wx = dx + (ruido(dx * 5 + s, dy * 5, dz * 5) - 0.5) * 0.26, wy = dy + (ruido(dx * 5, dy * 5 + s, dz * 5) - 0.5) * 0.26, wz = dz + (ruido(dx * 5, dy * 5, dz * 5 + s) - 0.5) * 0.26;
    const zona = 0.14 + 0.86 * paso(0.4, 0.62, ruido(dx * 2.1 + s + 20, dy * 2.1 + 5, dz * 2.1)); // escamas aquí, casi liso allá
    let c = celda(wx * 3.1 + s, wy * 3.1, wz * 3.1); const a = Math.max(0, c.id ** 1.7 + c.inclina * 0.7) * paso(0, 0.16, c.borde), bA = c.borde;
    c = celda(wx * 7.3 + s, wy * 7.3 + 4, wz * 7.3); const b = Math.max(0, c.id ** 1.5 + c.inclina * 0.8) * paso(0, 0.2, c.borde), bB = c.borde;
    c = celda(wx * 16 + s, wy * 16, wz * 16 + 8); const g = Math.max(0, c.id + c.inclina * 0.6) * paso(0, 0.3, c.borde), bC = c.borde;
    c = celda(dx * 4.6 + s + 40, dy * 4.6, dz * 4.6); const ampolla = c.id > 0.72 ? Math.sqrt(Math.max(0, 1 - (c.d / 0.42) ** 2)) : 0;
    const h = rug * (zona * (0.135 * a + 0.085 * b) + 0.034 * g * (0.35 + 0.65 * zona) + 0.045 * ampolla * (1 - zona * 0.6)) + (ruido(dx * 9 + s, dy * 9, dz * 9) - 0.5) * 0.03;
    const cuelga = paso(0.0, -0.55, dy) * paso(0.5, 0.75, ruido(Math.atan2(dz, dx) * 2.4 + s, 3, 1)) * 0.09;
    const hs = rug * zona * 0.1 * a + 0.045 + 0.03 * ruido(dx * 4, dy * 4 + s, dz * 4) + cuelga, k = 0.03, m = Math.max(k - Math.abs(h - hs), 0) / k;
    const hg = Math.max(h, hs) + m * m * k * 0.25 + 0.008;
    const arruga = (1 - Math.abs(ruido(dx * 3.2 + s, dy * 3.4, dz * 3.2) * 2 - 1)) ** 3 * 0.03 + (ruido(dx * 6 + s, dy * 6, dz * 6) - 0.5) * 0.035;
    const suelo = -0.62 * sy;
    const punto = (r) => { let y = dy * r * sy; if (y < suelo) y = suelo + (y - suelo) * 0.18; return [dx * r * sx, y, dz * r * sz]; };
    return { p: punto(base + 0.05 + h), g: punto(base + 0.05 + hg), l: punto(base + 0.015 + arruga), carne: (base - 0.02) / (base + 0.05 + h),
      altura: Math.min(1, h / (0.14 * rug + 0.02)), hueco: paso(0, 0.2, bA) * 0.45 + paso(0, 0.22, bB) * 0.35 + paso(0, 0.3, bC) * 0.2, grosor: hg - h };
  };
}

const mella = (y, z) => (ruido(y * 4 + 3, z * 4, 1) - 0.5) * 0.12 + (ruido(y * 13, z * 13, 4) - 0.5) * 0.05;

/** Cáscara completa (lado 0) o media (±1), con las tres superficies: costra, lisa y glaseada. */
function esculpir(f, lado, NF, NA) {
  const n = (NF + 1) * (NA + 1), arr = { p: new Float32Array(n * 3), g: new Float32Array(n * 3), l: new Float32Array(n * 3) }, dat = new Float32Array(n * 4), idx = [];
  const signo = lado || 1, tope = lado ? Math.PI / 2 : Math.PI; let v = 0;
  for (let i = 0; i <= NF; i += 1) for (let j = 0; j <= NA; j += 1, v += 1) {
    const fi = (i / NF) * tope, a = ((j % NA) / NA) * Math.PI * 2, q = f(Math.cos(fi) * signo, Math.sin(fi) * Math.sin(a), Math.sin(fi) * Math.cos(a));
    if (lado) { const cierra = paso(0.95, 1, i / NF); for (let c = 0; c < 3; c += 1) q.g[c] += (q.p[c] - q.g[c]) * cierra; } // la salsa se cierra contra el corte
    for (const k of ['p', 'g', 'l']) { arr[k].set(q[k], v * 3); if (lado) arr[k][v * 3] += mella(q.p[1], q.p[2]) * paso(0.8, 1, i / NF); }
    dat.set([q.altura, q.hueco, q.grosor, 1 - (q.p[1] + 0.6) / 1.5 + (ruido(q.p[0] * 2.4 + 9, q.p[2] * 2.4, 3) - 0.5) * 0.9], v * 4);
  }
  const W = NA + 1;
  for (let i = 0; i < NF; i += 1) for (let j = 0; j < NA; j += 1) { const a = i * W + j, b = a + W; if (signo < 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const normales = (pos) => {
    const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.BufferAttribute(pos, 3)); t.setIndex(idx); t.computeVertexNormals(); const N = t.attributes.normal;
    for (let i = 0; i <= NF; i += 1) { const a = i * W, b = a + NA, u = new THREE.Vector3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, u.x, u.y, u.z); N.setXYZ(b, u.x, u.y, u.z); }
    for (const i of lado ? [0] : [0, NF]) { const u = new THREE.Vector3(); for (let j = 0; j <= NA; j += 1) u.add(new THREE.Vector3().fromBufferAttribute(N, i * W + j)); u.normalize(); for (let j = 0; j <= NA; j += 1) N.setXYZ(i * W + j, u.x, u.y, u.z); }
    return N;
  };
  const geo = new THREE.BufferGeometry(); geo.setIndex(idx);
  geo.setAttribute('position', new THREE.BufferAttribute(arr.p, 3)); geo.setAttribute('normal', normales(arr.p));
  geo.setAttribute('aLiso', new THREE.BufferAttribute(arr.l, 3)); geo.setAttribute('aLisoN', normales(arr.l));
  geo.setAttribute('aGlas', new THREE.BufferAttribute(arr.g, 3)); geo.setAttribute('aGlasN', normales(arr.g));
  geo.setAttribute('aDatos', new THREE.BufferAttribute(dat, 4)); return geo;
}

// ---------- estados ----------
export const RUG_HEROE = 0.45; // relieve de la costra del protagonista, igual en todos los beats
/** suave: 1 quita grano y grietas (película de mezcla). valle, medio, punta: colores de la costra; liso: 0 costra, 1 superficie blanda; carne: vetas de carne cruda; mojado: brillo de agua. */
export const ESTADOS = {
  crudo: { valle: '#c2685c', medio: '#da8878', punta: '#e8a797', rug: 0.42, liso: 1, carne: 1, mojado: 0.6, harina: 0 },
  crudo_seco: { valle: '#bd6a5c', medio: '#d58c7b', punta: '#e2a392', rug: 0.7, liso: 1, carne: 1, mojado: 0.06, harina: 0 },
  marinado: { valle: '#b9694a', medio: '#cf8a62', punta: '#e0a57c', rug: 0.16, liso: 1, carne: 0.6, mojado: 1, harina: 0, suave: 1 },
  harina: { valle: '#d9c3a0', medio: '#ead9ba', punta: '#f7ecd6', rug: 0.95, liso: 0, carne: 0, mojado: 0, harina: 1 },
  palido: { valle: '#d9a24e', medio: '#e6b864', punta: '#d99a48', rug: 0.5, liso: 0, carne: 0, mojado: 0.4, harina: 0.12, suave: 0.6 },
  humedo: { valle: '#b87f38', medio: '#cf9a4a', punta: '#c08638', rug: 0.38, liso: 0.92, carne: 0, mojado: 0.85, harina: 0, suave: 0.9 },
  dorado: { valle: '#e9a13c', medio: '#d47a1c', punta: '#8f3d0a', rug: 0.5, liso: 0, carne: 0, mojado: 0.25, harina: 0 },
  aguado: { valle: '#c9701f', medio: '#cf7420', punta: '#b85c16', rug: 0.42, liso: 0.7, carne: 0, mojado: 0.6, harina: 0 }, // glaseado que perdió el crujido: usar con `glasear(1.6)` y `u.uMate`
  blando: { valle: '#8f4f1e', medio: '#b9732f', punta: '#a8602a', rug: 0.36, liso: 1, carne: 0, mojado: 0.85, harina: 0 },
};
const VERTICE = `attribute vec3 aLiso, aLisoN, aGlas, aGlasN; attribute vec4 aDatos; uniform float uLiso, uGlaseado, uEscurre, uManchaK; uniform vec4 uMancha; varying float vMancha; varying vec3 vObj; varying vec4 vDatos; varying float vCubre;\n`;
const POSICION = `vMancha = 0.; if (uManchaK > 0.) { float dm = distance(position, uMancha.xyz)/uMancha.w + sin(atan(position.z-uMancha.z, position.x-uMancha.x)*5.)*.1; vMancha = uManchaK*(1.-smoothstep(.3,1.,dm)); } float lis = max(uLiso, vMancha); vCubre = max(smoothstep(0., .14, uGlaseado - aDatos.w) * smoothstep(0., .14, aDatos.w - uEscurre), vMancha); vec3 transformed = mix(mix(position, aLiso, lis), aGlas, vCubre*(1.-lis)); if (vMancha > 0.) transformed -= normalize(position)*vMancha*(.12 + .014*sin(length(position.xz-uMancha.xz)*21. + position.x*6.)); vObj = position; vDatos = aDatos;`;

function crearPiel(u) {
  const m = new THREE.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = VERTICE + sh.vertexShader
      .replace('#include <beginnormal_vertex>', 'float cub0 = smoothstep(0., .14, uGlaseado - aDatos.w); vec3 objectNormal = normalize(mix(mix(normal, aLisoN, uLiso), aGlasN, cub0*(1.-uLiso)));')
      .replace('#include <begin_vertex>', POSICION);
    sh.fragmentShader = `varying vec3 vObj; varying vec4 vDatos; varying float vCubre; uniform float uMate, uSuave, uPolvo, uLiso, uCarne, uMojado, uHarina, uRug, uCalor; uniform vec3 uValle, uMedio, uPunta;\n${glslAbollar('return rz(p*22.)*.5 + rz(p*47.)*.28 + rz(p*95.)*.14;')}${sh.fragmentShader}`
      .replace('#include <color_fragment>', `
        float man = rz(vObj*5.3)*.6 + rz(vObj*13.)*.4, h = vDatos.x + (man-.5)*.7;
        vec3 cc = mix(uValle, uMedio, smoothstep(.02,.42,h)); cc = mix(cc, uPunta, smoothstep(.5,1.05,h));
        cc *= mix(.5, 1., smoothstep(0.,.75, vDatos.y + uCarne + uHarina*.35 + uSuave*.6));
        cc = mix(cc, vec3(.98,.93,.84), uHarina*smoothstep(.52,.72, rz(vObj*31.)*.5+rz(vObj*9.)*.5)*.6);
        if (uCarne > .01) { // hebras y vetas de grasa de la carne cruda
          vec3 q = vObj + (rz(vObj*2.)-.5)*.5; float hebra = rz(vec3(q.x*2.2, q.y*17., q.z*13.)), veta = 1.-abs(rz(q*vec3(1.6,3.8,3.2)+4.)*2.-1.);
          vec3 cr = mix(uValle, uPunta, smoothstep(.15,.85, hebra*.55 + man*.45)); cr = mix(cr, vec3(.96,.82,.72), smoothstep(.93,.99,veta)*.32); cc = mix(cc, cr, uCarne); }
        float pol = smoothstep(0., .16, uPolvo*1.2 - (rz(vObj*2.6)*.62 + rz(vObj*12.)*.38)); cc = mix(cc, mix(vec3(.80,.66,.45), vec3(.93,.85,.70), rz(vObj*17.)), pol); // harina que se va pegando a manchas
        float g = vDatos.z*vCubre, orilla = g*12. + .35*vCubre; vec3 T = exp(-vec3(.16,1.25,3.4)*orilla); // salsa: la luz se tiñe según el grosor
        cc = mix(cc, cc*T*1.12 + vec3(.62,.13,.003)*(1.-T.g)*.5, vCubre);
        float seca = uMate*vCubre*smoothstep(.3,.62, rz(vObj*2.4+3.)*.65+rz(vObj*7.)*.35); cc *= 1. - .16*uMate*vCubre; // uMate: el brillo se apaga a manchas y queda mojado
        diffuseColor.rgb = cc;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(uRug, .95, pol), mix(.3, .62, seca), vCubre);')
      .replace('#include <normal_fragment_maps>', 'normal = abollar(normal, vObj, mix(mix(.045,.008,max(uCarne, uLiso*.75))*(1.-.72*uSuave*(1.-pol)), .010, vCubre));\n{ vec3 ve = normalize(vViewPosition); normal = normalize(normal + ve*max(0., .16 - dot(normal, ve))); }')
      .replace('#include <clearcoat_normal_fragment_begin>', 'vec3 clearcoatNormal = abollar(nonPerturbedNormal, vObj, mix(.03*(1.-.88*uSuave),.006,vCubre)); { vec3 ve2 = normalize(vViewPosition); clearcoatNormal = normalize(clearcoatNormal + ve2*max(0., .16 - dot(clearcoatNormal, ve2))); }')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat = mix(uMojado*(1.-pol), 1. - .85*seca - .1*uMate, vCubre); material.clearcoatRoughness = mix(.28, .07, max(vCubre, uMojado*.75)) + .16*uMate;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb*vec3(1.,.55,.25)*(uCalor + .10*vCubre*smoothstep(.0,.05,vDatos.z));');
  };
  m.customProgramCacheKey = () => 'piel_pollo_v4'; return m;
}
function crearSombra(u) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u); sh.vertexShader = VERTICE + sh.vertexShader.replace('#include <begin_vertex>', POSICION); };
  m.customProgramCacheKey = () => 'sombra_pollo_v2'; return m;
}

/** Control de estado compartido por las mallas de un trozo. `poner('palido','dorado',0.4)` mezcla; `glasear(-0.3..1.4)` baja la salsa. */
export function crearEstado(nombre = 'dorado') {
  const u = { uMate: { value: 0 }, uLiso: { value: 0 }, uMancha: { value: new THREE.Vector4(0, 0, 0, 1) }, uManchaK: { value: 0 }, uGlaseado: { value: -1 }, uEscurre: { value: -2 }, uCarne: { value: 0 }, uMojado: { value: 0 }, uHarina: { value: 0 }, uSuave: { value: 0 }, uPolvo: { value: 0 }, uRug: { value: 0.5 }, uCalor: { value: 0.03 }, uValle: { value: col('#fff') }, uMedio: { value: col('#fff') }, uPunta: { value: col('#fff') } };
  const claves = [['uLiso', 'liso'], ['uCarne', 'carne'], ['uMojado', 'mojado'], ['uHarina', 'harina'], ['uRug', 'rug'], ['uSuave', 'suave']], tmp = new THREE.Color();
  const e = { u, piel: crearPiel(u), sombra: crearSombra(u),
    poner(a, b = a, k = 0) { const A = ESTADOS[a], B = ESTADOS[b]; claves.forEach(([x, y]) => { u[x].value = (A[y] || 0) + ((B[y] || 0) - (A[y] || 0)) * k; }); [['uValle', 'valle'], ['uMedio', 'medio'], ['uPunta', 'punta']].forEach(([x, y]) => u[x].value.set(A[y]).lerp(tmp.set(B[y]), k)); return e; },
    glasear(v) { u.uGlaseado.value = v; return e; },
    /** 0..1: la harina cubre el trozo a manchas. */
    empolvar(v) { u.uPolvo.value = v; return e; },
    /** Mancha local de salsa que ablanda la capa: punto en el espacio del trozo, radio y fuerza 0..1. */
    manchar([x, y, z], r, k) { u.uMancha.value.set(x, y, z, r); u.uManchaK.value = k; return e; },
    escurrir(v) { u.uEscurre.value = v; return e; } };
  return e.poner(nombre);
}
const vestir = (geo, e) => { const m = new THREE.Mesh(geo, e.piel); m.customDepthMaterial = e.sombra; m.castShadow = true; m.receiveShadow = true; return m; };

// ---------- ralladura y ajo pegados a la salsa ----------
const geoRalla = (() => { const c = new THREE.CatmullRomCurve3([[-0.1, 0, 0], [-0.03, 0.02, 0.02], [0.05, 0.012, 0.0], [0.1, 0.03, -0.03]].map((p) => new THREE.Vector3(...p))); return new THREE.TubeGeometry(c, 12, 0.0105, 6).scale(1, 0.7, 1.3); })();
const geoAjo = new THREE.IcosahedronGeometry(0.026, 0).scale(1.3, 0.7, 1);
const matRalla = new THREE.MeshPhysicalMaterial({ color: '#ff8a0a', roughness: 0.35, clearcoat: 0.8 }), matAjo = new THREE.MeshPhysicalMaterial({ color: '#f3cf86', roughness: 0.4, clearcoat: 0.8 });
function salpicar(f, lado, n, semilla) {
  const g = new THREE.Group(), y = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  for (let i = 0; i < n; i += 1) {
    const a = azar(semilla + i * 3.1) * 6.283, alto = 0.1 + azar(semilla + i * 5.3) * 0.85, r = Math.sqrt(1 - alto * alto); d.set(Math.cos(a) * r, alto, Math.sin(a) * r); if (lado) d.x = Math.abs(d.x) * lado; if (lado && Math.abs(d.x) < 0.2) continue;
    const q = f(d.x, d.y, d.z), ajo = i % 3 === 2, m = new THREE.Mesh(ajo ? geoAjo : geoRalla, ajo ? matAjo : matRalla);
    m.position.set(...q.g).addScaledVector(d, -0.004); m.quaternion.setFromUnitVectors(y, d); m.rotateY(azar(i + semilla) * 6); m.scale.setScalar(0.75 + azar(i * 7.7) * 0.6); m.castShadow = true; g.add(m);
  }
  return g;
}

// ---------- la cara del corte ----------
/** uDora 0..1 dora el canto de la capa; uLuzC y uLuzP encienden (>0) o apagan (<0) la carne y el canto. En 0 no cambian nada. */
const crearMatCarne = () => { const u = { uDora: { value: 0 }, uLuzC: { value: 0 }, uLuzP: { value: 0 } }, m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.46, clearcoat: 0.55, clearcoatRoughness: 0.24, envMapIntensity: 0.9, side: THREE.DoubleSide }); m.userData.u = u;
m.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, u);
  sh.vertexShader = `attribute float aPan; varying float vPan; varying vec3 vObj;\n${sh.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position; vPan = aPan;');
  sh.fragmentShader = `varying float vPan; varying vec3 vObj; uniform float uDora, uLuzC, uLuzP;\n${glslAbollar('vec2 q = vec2(p.z*.878 - p.y*.479, p.z*.479 + p.y*.878); q.x += (rz(p*2.3)-.5)*.3; return mix(rz(vec3(q.x*46., q.y*3.2, 1.))*.6 + rz(vec3(q.x*90., q.y*6., 7.))*.3 + rz(p*30.)*.1, rz(p*19.)*.6 + rz(p*44.)*.4, vPan);')}${sh.fragmentShader}`
    .replace('#include <color_fragment>', '#include <color_fragment>\nfloat hb = relieve(vObj); diffuseColor.rgb *= mix(mix(.9,1.07,smoothstep(.25,.75,hb)), .7+.55*rz(vObj*34.), vPan); diffuseColor.rgb *= mix(vec3(1.), vec3(.82,.47,.2), vPan*uDora); float lz = mix(uLuzC, uLuzP, vPan); diffuseColor.rgb *= 1. + min(0., lz);')
    .replace('#include <normal_fragment_maps>', 'normal = abollar(normal, vObj, mix(.009,.03,vPan));')
    .replace('#include <clearcoat_normal_fragment_begin>', 'vec3 clearcoatNormal = normal;')
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= 1. - vPan;')
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb*vec3(1.,.62,.42)*.10 + diffuseColor.rgb*max(0., lz);');
}; return m; };
const matCarne = crearMatCarne();

function crearCara(f, lado, { blando, mat = matCarne, pan: tonoPan = null, NR = 170, NA = 420 }) {
  const n = (NR + 1) * (NA + 1), pos = new Float32Array(n * 3), cc = new Float32Array(n * 3), pan = new Float32Array(n), idx = [], c = new THREE.Color(), e = new THREE.Color();
  const HUECO = col(blando ? '#a47c60' : '#c98a66'), MEDIO = col(blando ? '#c9a88a' : '#eabd96'), CLARO = col(blando ? '#dcc6ac' : '#fde2c2'), PAN = col(blando ? '#a8743f' : tonoPan ? tonoPan[0] : '#cf7a1e'), PANO = col(blando ? '#7a4d25' : tonoPan ? tonoPan[1] : '#7d2f06');
  const TH = 0.5, C = Math.cos(TH), S = Math.sin(TH), W = NA + 1; let v = 0; const suma = blando ? 0.55 : 1;
  for (let i = 0; i <= NR; i += 1) for (let j = 0; j <= NA; j += 1, v += 1) {
    const q = i / NR, a = ((j % NA) / NA) * Math.PI * 2, o = f(0, Math.sin(a), Math.cos(a)), B = blando ? o.l : o.p, y = B[1] * q, z = B[2] * q;
    const lim = (blando ? 0.915 : o.carne - 0.012) + (ruido(Math.cos(a) * 5, Math.sin(a) * 5, 8) - 0.5) * 0.05, enPan = paso(lim - 0.012, lim + 0.012, q);
    // haces de hebras: celdas muy alargadas en una sola dirección, dentro de otras mayores
    const u = z * C - y * S + (ruido(y * 1.7 + 3, z * 1.7, 5) - 0.5) * 0.42, w = z * S + y * C;
    let k = celda(u * 3.3 + 7, w * 1.35, 2.5); const haz = paso(0, 0.34, k.borde), hazId = k.id, inc = k.inclina;
    k = celda(u * 12 + 2, w * 2.6, 6.5); const heb = paso(0, 0.42, k.borde), hebId = k.id;
    const sube = (haz * (0.035 + hazId * 0.07 + inc * 0.05) + heb * (0.006 + hebId * 0.018)) * suma, poro = celda(y * 11, z * 11, 3);
    const agujero = enPan * (poro.id > 0.3 ? 1 - paso(0.18, 0.42, poro.d) : 0), surco = Math.exp(-(((q - lim) / 0.014) ** 2)) * (0.4 + 0.6 * ruido(a * 4, 2, 2));
    let x = mella(y, z) * (0.3 + 0.7 * paso(0.6, 0.98, q)) - lado * (1 - enPan) * ((1 - q * q) * 0.07 + sube) + lado * (agujero * 0.09 * (1 - paso(0.97, 1, q)) + surco * 0.05);
    if (i === NR) x = mella(y, z);
    pos.set([x, y, z], v * 3); pan[v] = enPan;
    const tono = haz * 0.55 + heb * 0.45; c.copy(HUECO).lerp(MEDIO, paso(0.12, 0.62, tono)).lerp(CLARO, paso(0.62, 1, tono) * (0.3 + 0.7 * paso(0.2, 0.8, hebId * 0.6 + hazId * 0.4)));
    e.copy(PAN).lerp(PANO, Math.max(agujero * 0.85, paso(0.94, 1, q) * 0.7)); c.lerp(e, enPan).multiplyScalar(1 - surco * 0.55); cc.set([c.r, c.g, c.b], v * 3);
  }
  for (let i = 0; i < NR; i += 1) for (let j = 0; j < NA; j += 1) { const a = i * W + j, b = a + W; if (lado > 0) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); g.setAttribute('aPan', new THREE.BufferAttribute(pan, 1)); g.setIndex(idx); g.computeVertexNormals();
  const cara = new THREE.Mesh(g, mat); cara.receiveShadow = true;
  // hebras sueltas que se desgarran y salen de la cara
  const P = [], K = [], X = [], NH = blando ? 4 : 13, L = 9, R = 5;
  for (let h = 0; h < NH; h += 1) {
    const a = azar(h * 1.9 + 3) * 6.283, o = f(0, Math.sin(a), Math.cos(a)), q = Math.sqrt(azar(h * 3.3 + 1)) * 0.74, y0 = o.p[1] * q, z0 = o.p[2] * q, largo = 0.16 + azar(h * 5.1) * 0.34, gr = 0.005 + azar(h * 7.9) * 0.008, alza = 0.01 + azar(h * 2.7) ** 3 * 0.13, tuerce = (azar(h * 4.3) - 0.5) * 0.14, b0 = P.length / 3;
    c.copy(MEDIO).lerp(CLARO, 0.25 + azar(h * 6.1) * 0.7);
    for (let i = 0; i < L; i += 1) for (let j = 0; j < R; j += 1) {
      const t = i / (L - 1), g2 = gr * (1 - t * t * 0.85), an = (j / R) * 6.283, l = (t - 0.3) * largo, lado2 = tuerce * t * t + Math.cos(an) * g2;
      P.push(mella(y0, z0) * 0.4 - lado * (0.075 + alza * t * t + Math.sin(an) * g2), y0 + l * C - lado2 * S, z0 + l * S + lado2 * C); K.push(c.r, c.g, c.b);
      if (i < L - 1) { const p0 = b0 + i * R + j, p1 = b0 + i * R + ((j + 1) % R); X.push(p0, p0 + R, p1, p1, p0 + R, p1 + R); }
    }
  }
  const gh = new THREE.BufferGeometry(); gh.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gh.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); gh.setAttribute('aPan', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3), 1)); gh.setIndex(X); gh.computeVertexNormals();
  const hebras = new THREE.Mesh(gh, mat); hebras.castShadow = true; hebras.receiveShadow = true;
  const r = new THREE.Group(); r.add(cara, hebras); return r;
}

/** Migas del borde para un corte sin dorar: `crearCorte({ estado: 'palido', pan: PAN_PALIDO })`. */
export const PAN_PALIDO = ['#e2ae5c', '#a9702c'];
/** Trozo partido en dos mitades que encajan. `propia: true` le da su propia carne, con `carne.uDora`, `uLuzC` y `uLuzP`. `mitades[0]` queda en −X y enseña la carne hacia +X. */
export function crearCorte({ semilla = 1, estado = 'dorado', blando = false, salpica = 0, pan = null, propia = false, NF = 150, NA = 360, ...m } = {}) {
  const f = forma({ semilla, rug: blando ? 0.25 : 1, ...m }), g = new THREE.Group(), e = crearEstado(blando ? 'blando' : estado), mat = propia ? crearMatCarne() : matCarne;
  const mitades = [-1, 1].map((lado) => { const h = new THREE.Group(); h.add(vestir(esculpir(f, lado, NF, NA), e), crearCara(f, lado, { blando, pan, mat })); if (salpica) h.add(salpicar(f, lado, salpica, semilla * 7 + lado)); g.add(h); return h; });
  return { g, mitades, estado: e, carne: mat.userData.u, borde: (a) => f(0, Math.sin(a), Math.cos(a)).p };
}

const cache = new Map();
/** Trozo entero. La geometría se comparte por semilla; el estado puede compartirse entre varios trozos. */
export function crearTrozo({ semilla = 1, estado = 'dorado', control = null, salpica = 0, NF = 170, NA = 200, ...m } = {}) {
  const clave = `${semilla}|${NF}|${JSON.stringify(m)}`, f = forma({ semilla, ...m }); if (!cache.has(clave)) cache.set(clave, esculpir(f, 0, NF, NA));
  const e = control || crearEstado(estado), g = new THREE.Group(); g.add(vestir(cache.get(clave), e)); if (salpica) g.add(salpicar(f, 0, salpica, semilla * 11)); return { g, estado: e };
}

// ---------- migas: láminas rotas de la misma costra ----------
export function crearMigas(n = 70, semilla = 1, escala = 1, alza = 1) { // alza < 1: saltan más bajo
  const g = new THREE.Group(), o = new THREE.Object3D(), tonos = ['#e08a26', '#c4640f', '#983e06', '#eaa040'].map(col), por = Math.ceil(n / 3), tandas = [];
  for (let v = 0; v < 3; v += 1) {
    const geo = new THREE.IcosahedronGeometry(0.07, 5), p = geo.attributes.position;
    for (let i = 0; i < p.count; i += 1) { const x = p.getX(i) / 0.07, y = p.getY(i) / 0.07, z = p.getZ(i) / 0.07, a = Math.atan2(z, x), r = 0.55 + 0.75 * azar3(Math.floor((a + 3.2) * 1.6), v, 3) + (ruido(x * 3 + v * 9, y * 3, z * 3) - 0.5) * 0.4, X = x * r * 1.25, Z = z * r; p.setXYZ(i, X * 0.07, (y * 0.24 + (X * X + Z * Z) * 0.22 + (ruido(X * 4, v, Z * 4) - 0.5) * 0.4) * 0.07, Z * 0.07); }
    geo.computeVertexNormals(); const m = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.2 }), por); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; for (let i = 0; i < por; i += 1) m.setColorAt(i, tonos[(i + v) % 4]); g.add(m); tandas.push(m);
  }
  return { g, poner(t, suelo = 0.02) {
    tandas.forEach((m, v) => { for (let i = 0; i < por; i += 1) {
      const s = i * 3.7 + v * 101 + semilla * 13, a = azar(s) * 6.283, vel = 0.5 + azar(s + 1) * 2.4, vy = (1.4 + azar(s + 2) * 4.6) * alza, y0 = 0.7 + azar(s + 3) * 0.7, G = 13, fin = (vy + Math.sqrt(vy * vy + 2 * G * (y0 - suelo))) / G, u = Math.min(Math.max(t, 0), fin);
      o.position.set(Math.cos(a) * vel * u * 0.75, y0 + vy * u - G * u * u / 2, Math.sin(a) * vel * u * 0.9 + 0.15); if (u >= fin) o.rotation.set(0, s, 0); else o.rotation.set(u * 10 * azar(s + 5) + s, u * 9 * azar(s + 6), s);
      o.scale.setScalar(t <= 0 ? 0 : escala * (0.35 + azar(s + 7) ** 2 * 1.25)); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    } m.instanceMatrix.needsUpdate = true; });
  } };
}

// ---------- muslo crudo sin hueso ----------
/** Muslo que se separa en tajadas: `separar(i, dx)` mueve la tajada i. Cortes en x = -0.9, 0 y 0.9. */
export function crearMusloCortado(semilla = 1, cortes = [-0.9, 0, 0.9]) {
  const g = new THREE.Group(), lim = [-9, ...cortes, 9], base = crearMuslo(semilla).g.children[0].geometry, L = base.attributes.aLiso, tapa = new THREE.MeshPhysicalMaterial({ color: '#d98474', roughness: 0.4, clearcoat: 0.6, side: THREE.DoubleSide });
  const seccion = (x) => { const N = 56, r = new Float32Array(N), P = [0, 0, 0], X = []; for (let i = 0; i < L.count; i += 1) if (Math.abs(L.getX(i) - x) < 0.05) { const y = L.getY(i), z = L.getZ(i), k = Math.floor((Math.atan2(y, z) / 6.28318 + 1) * N) % N; r[k] = Math.max(r[k], Math.hypot(y, z)); } for (let k = 0; k < N; k += 1) if (!r[k]) r[k] = r[(k + N - 1) % N] || r[(k + 1) % N]; for (let k = 0; k < N; k += 1) { const a = ((k + 0.5) / N) * 6.28318; P.push(0, Math.sin(a) * r[k] * 0.98, Math.cos(a) * r[k] * 0.98); X.push(0, k + 1, ((k + 1) % N) + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(X); q.computeVertexNormals(); return q; };
  const tajadas = lim.slice(0, -1).map((a, i) => { const b = lim[i + 1], e = crearEstado('crudo'), h = new THREE.Group(), m = vestir(base, e), pl = [new THREE.Plane(new THREE.Vector3(1, 0, 0), -a), new THREE.Plane(new THREE.Vector3(-1, 0, 0), b)]; e.piel.clippingPlanes = pl; e.piel.clipShadows = true; h.add(m); for (const x of [a, b]) if (Math.abs(x) < 5) { const t = new THREE.Mesh(seccion(x), tapa); t.position.x = x; h.add(t); } h.position.y = 0.27; g.add(h); return { h, pl, a, b }; });
  return { g, separar(i, dx) { const t = tajadas[i]; t.h.position.x = dx; t.pl[0].constant = -(t.a + dx); t.pl[1].constant = t.b + dx; } };
}
export function crearMuslo(semilla = 1, estado = null) {
  const e = estado || crearEstado('crudo'), f = forma({ semilla, sx: 1, sy: 1, sz: 1, rug: 0.1 }), geo = esculpir(f, 0, 150, 200).clone(), s = semilla * 5.1;
  for (const k of ['position', 'aLiso', 'aGlas']) { const p = geo.attributes[k]; for (let i = 0; i < p.count; i += 1) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), an = 1 + 0.3 * Math.sin(a * 2 + s) * 0.5 + 0.16 * (ruido(Math.cos(a) * 2 + s, Math.sin(a) * 2, 1) - 0.5) * 2, pl = 1 - Math.abs(ruido(x * 1.4 + s, 2, z * 1.4) * 2 - 1); p.setXYZ(i, x * 1.75 * an, (y * 0.5 - pl ** 5 * 0.12 * (y > 0 ? 1 : 0)), z * 1.05 * an); } }
  const t = geo.clone(); t.setAttribute('position', geo.attributes.aLiso); t.computeVertexNormals(); geo.setAttribute('aLisoN', t.attributes.normal); const m = vestir(geo, e); m.position.y = 0.27; const g = new THREE.Group(); g.add(m); return { g, estado: e };
}
