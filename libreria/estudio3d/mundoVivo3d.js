// Mundo Vivo 3D y Cinemática Ambiental/Fauna (@libreria/estudio3d/mundoVivo3d.js).
// Nubes en movimiento, viento + hojas, agua corriente, ciclo solar, cinemática vehicular sin patinaje y animales 3D.
// 100 % determinista (solo depende de t, p y semilla vía crearRng).
import * as THREE from 'three';
import { crearRng, lim, mezcla, curvas } from './nucleo.js';
import { crearMaterialEstilizado, agregarTinta } from './materiales3d.js';

function crearCanvasTex(w, h, pintar, { repetir = [1, 1] } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  pintar(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repetir[0], repetir[1]);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** 1. Nubes volumétricas 3D estilizadas desplazándose suavemente por el cielo. */
export function crearNubes3D({
  cantidad = 6,
  altura = 8.5,
  rangoX = 28,
  rangoZ = [-18, -6],
  velocidad = 0.85,
  color = 0xfffaf2,
  semilla = 1,
} = {}) {
  const rng = crearRng(semilla * 41);
  const grupo = new THREE.Group();
  grupo.name = 'nubes_3d';
  const matNube = crearMaterialEstilizado({ color, rugosidad: 0.92 });
  const nubes = [];

  for (let i = 0; i < cantidad; i += 1) {
    const nube = new THREE.Group();
    const bolitas = 3 + Math.floor(rng() * 3);
    for (let b = 0; b < bolitas; b += 1) {
      const r = 0.65 + rng() * 0.65;
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), matNube);
      m.position.set((b - bolitas / 2) * 0.72, (rng() - 0.3) * 0.32, (rng() - 0.5) * 0.45);
      m.scale.set(1.25, 0.72, 0.88);
      nube.add(m);
    }
    const x0 = (rng() - 0.5) * rangoX;
    const y0 = altura + (rng() - 0.5) * 2.4;
    const z0 = mezcla(rangoZ[0], rangoZ[1], rng());
    const vel = velocidad * (0.65 + rng() * 0.75);
    nube.position.set(x0, y0, z0);
    grupo.add(nube);
    nubes.push({ nube, x0, y0, z0, vel, fase: rng() * Math.PI * 2 });
  }

  return {
    grupo,
    actualizar(t = 0) {
      const ts = Number.isFinite(t) ? t : 0;
      const mitad = rangoX / 2;
      for (const n of nubes) {
        const x = (((n.x0 + ts * n.vel + mitad) % rangoX) + rangoX) % rangoX - mitad;
        const y = n.y0 + Math.sin(ts * 0.6 + n.fase) * 0.14;
        n.nube.position.set(x, y, n.z0);
      }
    },
  };
}

/** 2. Viento 3D: hojas/pétalos volando en ráfagas + helper `aplicarVientoObjeto` para árboles/plantas. */
export function crearViento3D({
  cantidadHojas = 24,
  area = [14, 5.5, 10],
  velocidad = 3.2,
  color = 0x57b86f,
  semilla = 2,
} = {}) {
  const rng = crearRng(semilla * 67);
  const grupo = new THREE.Group();
  grupo.name = 'viento_3d';
  const [ax, ay, az] = area;
  const geoHoja = new THREE.PlaneGeometry(0.18, 0.09);
  const matHoja = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.7 });
  const hojas = [];

  for (let i = 0; i < cantidadHojas; i += 1) {
    const m = new THREE.Mesh(geoHoja, matHoja);
    const x0 = (rng() - 0.5) * ax;
    const y0 = 0.5 + rng() * ay;
    const z0 = (rng() - 0.5) * az;
    const vel = velocidad * (0.7 + rng() * 0.7);
    const fase = rng() * Math.PI * 2;
    grupo.add(m);
    hojas.push({ m, x0, y0, z0, vel, fase });
  }

  return {
    grupo,
    actualizar(t = 0) {
      const ts = Number.isFinite(t) ? t : 0;
      const mitadX = ax / 2;
      for (const h of hojas) {
        const x = (((h.x0 + ts * h.vel + mitadX) % ax) + ax) % ax - mitadX;
        const y = h.y0 + Math.sin(ts * 2.8 + h.fase) * 0.45;
        const z = h.z0 + Math.cos(ts * 1.9 + h.fase) * 0.35;
        h.m.position.set(x, y, z);
        h.m.rotation.set(ts * 3.2 + h.fase, ts * 2.4, Math.sin(ts * 4 + h.fase) * 0.9);
      }
    },
  };
}

/** Aplica balanceo orgánico de viento a un árbol, planta o bandera 3D. */
export function aplicarVientoObjeto(obj3D, t = 0, { fuerza = 0.08, frecuencia = 2.1, fase = 0 } = {}) {
  if (!obj3D) return;
  const rafaga = Math.sin(t * frecuencia + fase) * 0.7 + Math.sin(t * frecuencia * 1.73 + fase) * 0.3;
  obj3D.rotation.z = rafaga * fuerza;
  obj3D.rotation.x = Math.cos(t * frecuencia * 0.8 + fase) * (fuerza * 0.45);
}

/** 3. Superficie de agua corriente 3D con textura animada de ondas y espuma. */
export function crearAguaCorriente3D({
  ancho = 4.2,
  largo = 20,
  velocidad = 0.55,
  colorAgua = '#2c8ec9',
  colorEspuma = '#dff6ff',
} = {}) {
  const texAgua = crearCanvasTex(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = colorAgua;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = colorEspuma;
      g.lineWidth = 5;
      for (let y = 16; y < h; y += 32) {
        g.globalAlpha = 0.35;
        g.beginPath();
        for (let x = 0; x <= w; x += 16) {
          const dy = Math.sin((x / w) * Math.PI * 4 + y) * 6;
          if (x === 0) g.moveTo(x, y + dy);
          else g.lineTo(x, y + dy);
        }
        g.stroke();
      }
      g.globalAlpha = 1;
    },
    { repetir: [2, 6] }
  );

  const mat = new THREE.MeshStandardMaterial({
    map: texAgua,
    roughness: 0.18,
    metalness: 0.15,
    transparent: true,
    opacity: 0.9,
  });
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(ancho, largo), mat);
  malla.rotation.x = -Math.PI / 2;
  malla.position.y = 0.03;

  return {
    grupo: malla,
    actualizar(t = 0) {
      texAgua.offset.y = -((t * velocidad) % 1);
      texAgua.offset.x = Math.sin(t * 1.4) * 0.06;
    },
  };
}

/** 4. Ciclo solar 3D: disco solar con halo aditivo que sale/sube/baja y mueve la luz clave + cielo. */
export function crearCicloSolar3D({ radioArco = 18, zFondo = -16, tamanoSol = 1.65 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'ciclo_solar_3d';

  const sol = new THREE.Mesh(
    new THREE.SphereGeometry(tamanoSol, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff1b8 })
  );
  const texHalo = crearCanvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,248,210,0.95)');
    gr.addColorStop(0.38, 'rgba(255,190,95,0.45)');
    gr.addColorStop(1, 'rgba(255,160,60,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texHalo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  halo.scale.set(tamanoSol * 5.2, tamanoSol * 5.2, 1);
  sol.add(halo);
  grupo.add(sol);

  const colAmanecer = new THREE.Color(0xf4a261);
  const colMediodia = new THREE.Color(0x8ecae6);
  const colAtardecer = new THREE.Color(0xe76f51);

  return {
    grupo,
    sol,
    /** `progreso` [0..1]: 0 = amanecer en horizonte izquierdo, 0.5 = mediodía alto, 1 = atardecer derecho. */
    actualizar(progreso = 0.25, ctx = null) {
      const p = lim(progreso, 0, 1);
      const ang = mezcla(0.12, Math.PI - 0.12, p);
      const x = -Math.cos(ang) * radioArco * 0.65;
      const y = Math.sin(ang) * (radioArco * 0.68);
      sol.position.set(x, y, zFondo);

      if (ctx && ctx.escena) {
        const colCielo = p < 0.5
          ? colAmanecer.clone().lerp(colMediodia, p * 2)
          : colMediodia.clone().lerp(colAtardecer, (p - 0.5) * 2);
        ctx.escena.background = colCielo;
        if (ctx.escena.fog) ctx.escena.fog.color.copy(colCielo);
        const rig = ctx.escena.getObjectByName('__look_cine_3d__');
        const key = rig?.getObjectByName('key');
        if (key) key.position.set(x * 0.7, Math.max(3, y), 9);
      }
    },
  };
}

/**
 * 5. Cinemática vehicular 3D sin patinaje: mueve el vehículo entre `desde` y `hasta`,
 * orienta su frente tangente a la ruta, gira las 4 ruedas exactamente `distancia / radioRueda`
 * y añade vibración realista de suspensión.
 */
export function animarVehiculoConRuedas(
  vehiculo,
  {
    desde = [-4, 0, 0],
    hasta = [4, 0, 0],
    progreso = 0,
    radioRueda = 0.42,
    curva = curvas.smootherstep,
    conSuspension = true,
    t = 0,
  } = {}
) {
  if (!vehiculo || !vehiculo.grupo) return;
  const p = lim(progreso, 0, 1);
  const q = typeof curva === 'function' ? curva(p) : p;

  const x = mezcla(desde[0], hasta[0], q);
  const y = mezcla(desde[1], hasta[1], q);
  const z = mezcla(desde[2], hasta[2], q);
  vehiculo.grupo.position.set(x, y, z);

  const dx = hasta[0] - desde[0];
  const dz = hasta[2] - desde[2];
  const distTotal = Math.hypot(dx, dz);
  if (distTotal > 0.001) {
    vehiculo.grupo.rotation.y = Math.atan2(dx, dz);
  }

  // Rodadura física exacta: ángulo = distancia_recorrida / radio_rueda
  const distRecorrida = distTotal * q;
  if (typeof vehiculo.girarRuedas === 'function') {
    vehiculo.girarRuedas(distRecorrida / Math.max(0.1, radioRueda));
  }

  if (conSuspension && typeof vehiculo.establecerSuspension === 'function') {
    const moviendo = p > 0.02 && p < 0.98 ? 1 : 0;
    const pitch = p < 0.2 ? -0.025 * Math.sin((p / 0.2) * Math.PI) : p > 0.8 ? 0.03 * Math.sin(((p - 0.8) / 0.2) * Math.PI) : 0;
    const reboteY = moviendo * Math.sin(t * 18) * 0.015;
    vehiculo.establecerSuspension(pitch, 0, reboteY);
  }
}

/** 6. Perro 3D estilizado articulado con trote diagonal real, orejas y cola animadas. */
export function crearPerro3D({ colorPelaje = 0xc68642, colorMancha = 0x5c3a21, escala = 1.0 } = {}) {
  const grupo = new THREE.Group();
  grupo.name = 'perro_3d';
  const matPelo = crearMaterialEstilizado({ color: colorPelaje, rugosidad: 0.82 });
  const matOsc = crearMaterialEstilizado({ color: colorMancha, rugosidad: 0.8 });
  const matNariz = crearMaterialEstilizado({ color: 0x1a1718, rugosidad: 0.35 });

  const cuerpo = new THREE.Group();
  cuerpo.position.y = 0.48;
  grupo.add(cuerpo);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.46, 10, 14), matPelo);
  torso.rotation.x = Math.PI / 2;
  agregarTinta(torso, { color: 0x1a1412, grosor: 1.025, opacidad: 0.45 });
  cuerpo.add(torso);

  // Cabeza + hocico + orejas
  const cabeza = new THREE.Group();
  cabeza.position.set(0, 0.16, 0.36);
  cuerpo.add(cabeza);
  const craneo = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), matPelo);
  const hocico = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.16), matPelo);
  hocico.position.set(0, -0.04, 0.16);
  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), matNariz);
  nariz.position.set(0, -0.01, 0.24);
  cabeza.add(craneo, hocico, nariz);

  const orejas = [];
  for (const sx of [-1, 1]) {
    const ojo = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), matNariz);
    ojo.position.set(sx * 0.075, 0.04, 0.15);
    const oreja = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.13, 6, 8), matOsc);
    oreja.position.set(sx * 0.15, 0.04, -0.02);
    oreja.rotation.z = sx * 0.25;
    cabeza.add(ojo, oreja);
    orejas.push(oreja);
  }

  // Cola
  const cola = new THREE.Group();
  cola.position.set(0, 0.08, -0.34);
  const mallaCola = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.24, 6, 8), matOsc);
  mallaCola.position.set(0, 0.12, -0.06);
  mallaCola.rotation.x = -0.5;
  cola.add(mallaCola);
  cuerpo.add(cola);

  // 4 patas articuladas (pivote en hombro/cadera)
  const patas = {};
  const coordsPata = [
    ['delIzq', -0.11, 0.22],
    ['delDer', 0.11, 0.22],
    ['trasIzq', -0.11, -0.22],
    ['trasDer', 0.11, -0.22],
  ];
  for (const [nombre, px, pz] of coordsPata) {
    const piv = new THREE.Group();
    piv.position.set(px, -0.08, pz);
    const pata = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.3, 6, 10), matPelo);
    pata.position.y = -0.18;
    piv.add(pata);
    cuerpo.add(piv);
    patas[nombre] = piv;
  }

  grupo.scale.setScalar(escala);

  return {
    grupo,
    actualizar(t = 0, { accion = 'trotar', velocidad = 7.5 } = {}) {
      const ts = Number.isFinite(t) ? t : 0;
      cola.rotation.z = Math.sin(ts * 12) * 0.45;
      if (accion === 'trotar') {
        const f = Math.sin(ts * velocidad);
        // Trote diagonal real: delantera izquierda + trasera derecha en fase
        patas.delIzq.rotation.x = f * 0.55;
        patas.trasDer.rotation.x = f * 0.55;
        patas.delDer.rotation.x = -f * 0.55;
        patas.trasIzq.rotation.x = -f * 0.55;
        cuerpo.position.y = 0.48 + Math.abs(Math.cos(ts * velocidad)) * 0.06;
        cabeza.rotation.x = Math.sin(ts * velocidad) * 0.08;
        orejas[0].rotation.z = -0.25 - Math.abs(f) * 0.18;
        orejas[1].rotation.z = 0.25 + Math.abs(f) * 0.18;
      } else {
        for (const k of Object.keys(patas)) patas[k].rotation.x = 0;
        cuerpo.position.y = 0.48 + Math.sin(ts * 2.5) * 0.015;
        cabeza.rotation.y = Math.sin(ts * 1.4) * 0.18;
      }
    },
  };
}

/** 7. Bandada de pájaros 3D con alas articuladas batiendo en el cielo. */
export function crearBandadaPajaros3D({
  cantidad = 5,
  altura = 6.2,
  radio = 7.5,
  velocidad = 0.65,
  color = 0x222938,
  semilla = 3,
} = {}) {
  const rng = crearRng(semilla * 89);
  const grupo = new THREE.Group();
  grupo.name = 'bandada_pajaros_3d';
  const mat = crearMaterialEstilizado({ color, rugosidad: 0.7 });
  const aves = [];

  for (let i = 0; i < cantidad; i += 1) {
    const ave = new THREE.Group();
    const cuerpo = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 8), mat);
    cuerpo.rotation.x = Math.PI / 2;
    const alaIzq = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.12), mat);
    alaIzq.position.x = -0.16;
    const alaDer = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.12), mat);
    alaDer.position.x = 0.16;
    ave.add(cuerpo, alaIzq, alaDer);
    grupo.add(ave);
    aves.push({
      ave,
      alaIzq,
      alaDer,
      fase: (i / cantidad) * Math.PI * 2 + rng() * 0.5,
      r: radio * (0.75 + rng() * 0.45),
      y: altura + (rng() - 0.5) * 1.6,
      velAleteo: 10 + rng() * 4,
    });
  }

  return {
    grupo,
    actualizar(t = 0) {
      const ts = Number.isFinite(t) ? t : 0;
      for (const a of aves) {
        const ang = a.fase + ts * velocidad;
        const x = Math.cos(ang) * a.r;
        const z = -9 + Math.sin(ang) * (a.r * 0.55);
        const y = a.y + Math.sin(ts * 2.2 + a.fase) * 0.25;
        a.ave.position.set(x, y, z);
        a.ave.rotation.y = -ang;
        const batir = Math.sin(ts * a.velAleteo + a.fase) * 0.65;
        a.alaIzq.rotation.z = batir;
        a.alaDer.rotation.z = -batir;
      }
    },
  };
}
