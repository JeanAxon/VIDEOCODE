// Parte común de todos los videos directos: arranque, luces, reloj de la voz y ayudas de plano.
// Se monta como base.js + comun.js + escenas.js. escenas.js define VIDEO, escenario(), ocultar() y planos().
const AL = {};
const EXTRAS = [];
/** Objeto propio del video: se oculta al empezar cada plano y el plano que lo usa lo enciende. */
const extra = (o) => { EXTRAS.push(o); if (!o.parent) S.add(o); return o; };
const luzEn = (x) => { key.position.set(x - 4, 6, 10); key.target.position.set(x, 0, 0); };
const solo = (c) => { w.g.visible = c === w; m.g.visible = c === m; };
const habla = (t, k = 1) => talk(t) * k;
const dos = (u, d0 = 19.5, d1 = 18.3, y = -1.5) => cam(0, -.3, lerp(d0, d1, ss(0, 2.5, u)), 0, y, 0);
const titulo = (u, texto, y, tam, color, t0 = 0) => tx(texto, 540, y, tam, color, ap(u, t0), pop(u, t0));
const fuente = (u, texto) => tx(texto, 540, 1545, 32, '#e8f4ff', ap(u, .2));

function reset() {
  for (const o of EXTRAS) o.visible = false;
  room.visible = w.g.visible = m.g.visible = true;
  w.g.position.set(WX, 0, 0); m.g.position.set(MX, 0, 0); w.g.rotation.y = .42; m.g.rotation.y = -.42;
  key.position.set(-5, 6, 9); key.target.position.set(0, -1, 0);
  for (const c of [w, m]) for (const a of c.arms) a.prop.visible = false;
  ocultar(); restaurar();
}

async function iniciar() {
  await document.fonts.load('800 60px F'); await load(); VO = await (await fetch('voz.json')).json();
  R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H, false);
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  S = new T.Scene(); S.background = new T.Color(VIDEO.fondo); C = new T.PerspectiveCamera(30, W / H, .5, 80); env();
  const [cielo, suelo] = VIDEO.ambiente;
  hemi = new T.HemisphereLight(cielo, suelo, 1.1); S.add(hemi);
  key = new T.DirectionalLight(VIDEO.principal, 3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.radius = 4; S.add(key, key.target);
  rimC = new T.DirectionalLight(VIDEO.contraluz[0], 2.6); rimC.position.set(8, 3, -6);
  rimM = new T.DirectionalLight(VIDEO.contraluz[1], 2.8); rimM.position.set(-8, 3, -6); S.add(rimC, rimM);
  room = new T.Group(); S.add(room);
  w = new Char('W', VIDEO.ella); m = new Char('M', VIDEO.el); S.add(w.g, m.g);
  iniciarMetros(); await cargarLetra2d();
  await escenario(); await Promise.all(PENDIENTES);
  mkCaps();
  const porId = Object.fromEntries(VO.lines.map((l) => [l.id, l]));
  const limpia = (s) => s.toLowerCase().replace(/[^a-záéíóúñü]/g, '');
  /** Segundo en que la voz dice una palabra: at(3), at(3, 'casi'), at(8, 'o', 2). */
  const at = (parte, k = 0, veces = 1) => {
    const l = porId[`beat_${String(parte).padStart(2, '0')}`];
    if (typeof k === 'number') return l.words[k][1];
    let n = 0;
    for (const x of l.words) if (limpia(x[0]) === k && ++n === veces) return x[1];
    throw new Error(`No está «${k}» en la parte ${parte}`);
  };
  const add = (t, f) => shots.push([Math.max(0, t - .05), f]);
  planos({ at, add });
  shots.sort((a, b) => a[0] - b[0]);
  window.irAFrame = (f, fps) => window.frame(f / fps, 0);
  window.duracion = VO.dur;
  window.__VIDEOCODE_LISTO__ = true;
}

window.frame = async (t, q = .92) => {
  let s = shots[0]; for (const x of shots) if (t >= x[0] - 1e-4) s = x;
  reset(); AL.f = null; s[1](t, t - s[0]);
  if (MUNDO?.svg) X.drawImage(await imagen(MUNDO.svg), 0, 0, W, H);
  else { const c = CA(); c.updateMatrixWorld(); R.render(MUNDO ? S2 : S, c); X.drawImage(R.domElement, 0, 0); }
  const g = X.createRadialGradient(540, 900, 700, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  if (AL.f) AL.f(); caps(t);
  return q ? O.toDataURL('image/jpeg', q) : 0;
};
