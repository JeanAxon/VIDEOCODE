// utileria/cieloYTerreno.js
// Entorno 3D de alta fidelidad visual: domo de cielo con degradado pintado (día/noche),
// pradera suave con parches de tierra marrón bajo las atracciones, colinas lejanas,
// carpas de feria a rayas, noria detallada, alfombra roja con confeti y árboles estilizados.
// 100% determinista (sin Math.random).

import * as THREE from 'three';
import { crearTexturaLienzo } from '@libreria/texturasCanvas.js';

function crearRng(semilla = 1) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function matEstilizado(color, extras = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.78,
    metalness: 0.04,
    ...extras,
  });
}

function agregarContorno(malla, color = 0x16121c, angulo = 30) {
  const edges = new THREE.EdgesGeometry(malla.geometry, angulo);
  malla.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 })));
}

export function crearLetrero(texto, {
  anchoPx = 640,
  altoPx = 128,
  fondo = '#f7efe0',
  borde = '#b82525',
  colorTexto = '#b82525',
  tamFuente = 54,
  desgastado = false,
} = {}) {
  return crearTexturaLienzo(anchoPx, altoPx, (g) => {
    g.fillStyle = fondo;
    g.fillRect(0, 0, anchoPx, altoPx);
    if (desgastado) {
      const rnd = crearRng(77);
      for (let i = 0; i < 40; i++) {
        g.fillStyle = 'rgba(140, 110, 80, 0.09)';
        g.fillRect(rnd() * anchoPx, rnd() * altoPx, 20 + rnd() * 50, 8 + rnd() * 16);
      }
    }
    g.strokeStyle = borde;
    g.lineWidth = 10;
    g.strokeRect(5, 5, anchoPx - 10, altoPx - 10);
    g.fillStyle = colorTexto;
    g.font = `900 ${tamFuente}px "Arial Black", Impact, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(texto, anchoPx / 2, altoPx / 2 + 2);
  });
}

function crearDomoCielo(modo) {
  const esNoche = modo === 'noche';
  const tex = crearTexturaLienzo(1024, 512, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 512);
    if (!esNoche) {
      grad.addColorStop(0.0, '#1e5cc4');
      grad.addColorStop(0.32, '#3d82de');
      grad.addColorStop(0.56, '#8ac0f2');
      grad.addColorStop(0.70, '#c8e4fb');
      grad.addColorStop(1.0, '#d8ecfc');
    } else {
      grad.addColorStop(0.0, '#071128');
      grad.addColorStop(0.35, '#12264d');
      grad.addColorStop(0.58, '#203b6e');
      grad.addColorStop(0.75, '#2b4778');
      grad.addColorStop(1.0, '#18294a');
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, 1024, 512);

    const rnd = crearRng(esNoche ? 808 : 505);
    if (esNoche) {
      // Estrellas finas
      for (let i = 0; i < 320; i++) {
        const x = rnd() * 1024;
        const y = rnd() * 280;
        const r = 0.6 + rnd() * 1.4;
        g.fillStyle = `rgba(240, 246, 255, ${0.4 + rnd() * 0.6})`;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
      }
      // Nubes nocturnas suaves
      for (let i = 0; i < 18; i++) {
        const x = rnd() * 1024;
        const y = 120 + rnd() * 150;
        g.fillStyle = 'rgba(72, 105, 165, 0.28)';
        g.beginPath();
        g.ellipse(x, y, 55 + rnd() * 90, 12 + rnd() * 20, 0, 0, Math.PI * 2);
        g.fill();
      }
    } else {
      // Nubes esponjosas pintadas en el cielo diurno
      for (let i = 0; i < 14; i++) {
        const cx = rnd() * 1024;
        const cy = 150 + rnd() * 120;
        g.fillStyle = 'rgba(255, 255, 255, 0.88)';
        for (let b = -2; b <= 2; b++) {
          g.beginPath();
          g.arc(cx + b * 22, cy + Math.abs(b) * 5, 22 + (2 - Math.abs(b)) * 7, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
  });

  const geo = new THREE.SphereGeometry(140, 28, 18);
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false });
  return new THREE.Mesh(geo, mat);
}

function crearTexturaPradera(esNoche) {
  const tex = crearTexturaLienzo(1024, 1024, (g) => {
    g.fillStyle = esNoche ? '#1a3629' : '#4fa83c';
    g.fillRect(0, 0, 1024, 1024);

    // Variaciones suaves de tono orgánico (sin píxeles cuadrados)
    const rnd = crearRng(esNoche ? 202 : 101);
    for (let i = 0; i < 160; i++) {
      const x = rnd() * 1024;
      const y = rnd() * 1024;
      const r = 28 + rnd() * 75;
      const gr = g.createRadialGradient(x, y, 4, x, y, r);
      if (esNoche) {
        gr.addColorStop(0, rnd() > 0.5 ? 'rgba(38, 74, 56, 0.35)' : 'rgba(14, 30, 24, 0.35)');
      } else {
        gr.addColorStop(0, rnd() > 0.5 ? 'rgba(110, 192, 74, 0.32)' : 'rgba(54, 128, 42, 0.30)');
      }
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }

    // Briznas finas de césped pintadas
    g.lineWidth = 1.6;
    for (let i = 0; i < 1400; i++) {
      const x = rnd() * 1024;
      const y = rnd() * 1024;
      g.strokeStyle = esNoche
        ? (rnd() > 0.5 ? 'rgba(56, 108, 82, 0.45)' : 'rgba(10, 26, 20, 0.5)')
        : (rnd() > 0.5 ? 'rgba(132, 214, 86, 0.5)' : 'rgba(38, 102, 32, 0.45)');
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rnd() - 0.5) * 7, y - 6 - rnd() * 10);
      g.stroke();
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  return tex;
}

export function crearNoriaDetallada() {
  const grupo = new THREE.Group();
  const matBlanco = matEstilizado(0xf2f5f9);
  const matRojo = matEstilizado(0xd93829);
  const matAzul = matEstilizado(0x2874c7);
  const matAmarillo = matEstilizado(0xf5c438);
  const matGris = matEstilizado(0x525d6b);

  const radio = 10.5;
  const ejeY = 12.2;

  for (const dz of [-1.2, 1.2]) {
    for (const s of [-1, 1]) {
      const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 13.6, 8), matGris);
      pata.position.set(s * 2.9, ejeY * 0.5, dz);
      pata.rotation.z = s * 0.22;
      grupo.add(pata);
    }
  }

  const rueda = new THREE.Group();
  rueda.position.set(0, ejeY, 0);
  grupo.add(rueda);

  for (const dz of [-0.65, 0.65]) {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(radio, 0.16, 8, 42), matRojo);
    aro.position.z = dz;
    rueda.add(aro);
    const aroM = new THREE.Mesh(new THREE.TorusGeometry(radio * 0.68, 0.11, 8, 36), matAmarillo);
    aroM.position.z = dz;
    rueda.add(aroM);
    const aroI = new THREE.Mesh(new THREE.TorusGeometry(radio * 0.34, 0.09, 8, 24), matAzul);
    aroI.position.z = dz;
    rueda.add(aroI);
  }

  const cabinas = [];
  const colores = [matRojo, matAmarillo, matAzul];
  const n = 16;
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2;
    const rayo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, radio * 2, 6), matBlanco);
    rayo.rotation.z = ang;
    rueda.add(rayo);

    const cab = new THREE.Group();
    cab.position.set(Math.cos(ang) * radio, Math.sin(ang) * radio, 0);
    const caja = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 1.15), colores[i % 3]);
    caja.position.y = -0.68;
    agregarContorno(caja);
    cab.add(caja);
    rueda.add(cab);
    cabinas.push(cab);
  }

  return {
    grupo,
    actualizar(t) {
      rueda.rotation.z = t * 0.22;
      for (const c of cabinas) c.rotation.z = -rueda.rotation.z;
    },
  };
}

export function crearCarpaFeria(color1 = 0xd93829, color2 = 0xfff8eb) {
  const g = new THREE.Group();
  const texRayas = crearTexturaLienzo(256, 256, (c) => {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 === 0 ? `#${color1.toString(16).padStart(6, '0')}` : `#${color2.toString(16).padStart(6, '0')}`;
      c.fillRect(i * 32, 0, 32, 256);
    }
  });
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 3.2), matEstilizado(color2));
  base.position.y = 1.1;
  agregarContorno(base);
  g.add(base);

  const techo = new THREE.Mesh(
    new THREE.ConeGeometry(2.85, 1.85, 4),
    new THREE.MeshStandardMaterial({ map: texRayas, roughness: 0.7 })
  );
  techo.position.y = 3.1;
  techo.rotation.y = Math.PI / 4;
  g.add(techo);
  return g;
}

export function crearArbolPino(escala = 1) {
  const g = new THREE.Group();
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * escala, 0.34 * escala, 1.8 * escala, 8), matEstilizado(0x6e4427));
  tronco.position.y = 0.9 * escala;
  g.add(tronco);

  const matH = matEstilizado(0x2d7d32);
  for (let i = 0; i < 3; i++) {
    const cono = new THREE.Mesh(new THREE.ConeGeometry((1.55 - i * 0.32) * escala, 1.9 * escala, 9), matH);
    cono.position.y = (2.1 + i * 1.05) * escala;
    g.add(cono);
  }
  return g;
}

export function crearArbolFrondoso(escala = 1, semilla = 1) {
  const rnd = crearRng(semilla);
  const g = new THREE.Group();
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * escala, 0.34 * escala, 2.1 * escala, 8), matEstilizado(0x74492b));
  tronco.position.y = 1.05 * escala;
  g.add(tronco);

  const matCopa = matEstilizado(rnd() > 0.5 ? 0x3b8f38 : 0x4ca643);
  const offsets = [[0, 2.6, 0, 1.35], [-0.7, 2.2, 0.3, 0.98], [0.72, 2.3, -0.25, 1.02], [0.1, 3.2, -0.2, 0.9]];
  for (const [x, y, z, r] of offsets) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * escala, 1), matCopa);
    b.position.set(x * escala, y * escala, z * escala);
    g.add(b);
  }
  return g;
}

export function crearPizarraBlueprint() {
  const g = new THREE.Group();
  const matBlanco = matEstilizado(0xf2efe9);
  for (const s of [-1, 1]) {
    const pata = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.6, 0.14), matBlanco);
    pata.position.set(s * 0.92, 1.25, 0);
    pata.rotation.z = s * 0.08;
    agregarContorno(pata);
    g.add(pata);
  }
  const repisa = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.3), matBlanco);
  repisa.position.set(0, 0.92, 0.12);
  g.add(repisa);

  const tex = crearTexturaLienzo(512, 320, (c) => {
    c.fillStyle = '#0f233d';
    c.fillRect(0, 0, 512, 320);
    c.strokeStyle = 'rgba(110, 185, 255, 0.2)';
    c.lineWidth = 1.5;
    for (let x = 0; x <= 512; x += 28) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 320); c.stroke(); }
    for (let y = 0; y <= 320; y += 28) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); }
    c.strokeStyle = '#7cd8ff';
    c.lineWidth = 5;
    c.beginPath(); c.moveTo(36, 252); c.lineTo(476, 252); c.stroke();
    c.beginPath(); c.arc(270, 162, 86, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255, 224, 102, 0.75)';
    c.lineWidth = 2;
    c.setLineDash([6, 5]);
    c.beginPath(); c.moveTo(270, 162); c.lineTo(356, 162); c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#d8f3ff';
    c.font = 'bold 20px monospace';
    c.fillText('BUCLE 360°', 36, 52);
    c.fillStyle = '#ffe066';
    c.font = 'bold 17px monospace';
    c.fillText('COPIA EXACTA', 36, 80);
  });

  const tablero = new THREE.Mesh(
    new THREE.BoxGeometry(2.75, 1.72, 0.12),
    [matBlanco, matBlanco, matBlanco, matBlanco, new THREE.MeshBasicMaterial({ map: tex }), matBlanco]
  );
  tablero.position.set(0, 1.82, 0.08);
  agregarContorno(tablero);
  g.add(tablero);
  return g;
}

export function crearTelescopioConFarol() {
  const g = new THREE.Group();
  const matLaton = new THREE.MeshStandardMaterial({ color: 0xdca836, roughness: 0.35, metalness: 0.65 });
  const matMadera = matEstilizado(0x4b3324);

  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2 + 0.3;
    const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.35, 8), matMadera);
    pata.position.set(Math.cos(ang) * 0.45, 1.0, Math.sin(ang) * 0.45);
    pata.rotation.z = Math.cos(ang) * 0.35;
    pata.rotation.x = -Math.sin(ang) * 0.35;
    g.add(pata);
  }

  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 1.75, 14), matLaton);
  tubo.rotation.z = Math.PI * 0.5;
  tubo.position.set(-0.15, 2.08, 0);
  agregarContorno(tubo);
  g.add(tubo);

  // Farol brillante colgando del trípode (detalle exacto de S11A/B!)
  const farol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.11, 0.32, 10),
    new THREE.MeshBasicMaterial({ color: 0xffdf78 })
  );
  farol.position.set(0, 1.38, 0);
  g.add(farol);
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xffb833, transparent: true, opacity: 0.3 })
  );
  halo.position.set(0, 1.38, 0);
  g.add(halo);
  return g;
}

export function crearPlazaInauguracion() {
  const g = new THREE.Group();

  // Alfombra roja con confeti pintado
  const texAlfombra = crearTexturaLienzo(256, 512, (c) => {
    c.fillStyle = '#b81d24';
    c.fillRect(0, 0, 256, 512);
    c.fillStyle = '#f2c14e';
    c.fillRect(0, 0, 14, 512);
    c.fillRect(242, 0, 14, 512);
    const rnd = crearRng(909);
    const cols = ['#ffe066', '#ffffff', '#4cc9f0', '#ff99c8', '#a9def9'];
    for (let i = 0; i < 110; i++) {
      c.fillStyle = cols[i % cols.length];
      c.fillRect(18 + rnd() * 220, rnd() * 512, 5 + rnd() * 4, 5 + rnd() * 4);
    }
  });
  texAlfombra.wrapT = THREE.RepeatWrapping;
  texAlfombra.repeat.set(1, 3);

  const alfombra = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.06, 22),
    new THREE.MeshStandardMaterial({ map: texAlfombra, roughness: 0.85 })
  );
  alfombra.position.set(0, 0.04, 7);
  g.add(alfombra);

  // Arco con cartel GRAN INAUGURACIÓN
  const matPoste = matEstilizado(0xf0f4f8);
  for (const sx of [-3.6, 3.6]) {
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 5.2, 10), matPoste);
    poste.position.set(sx, 2.6, -2);
    g.add(poste);
  }
  const texBanner = crearLetrero('GRAN INAUGURACIÓN', {
    anchoPx: 640, altoPx: 112, fondo: '#fff8e8', borde: '#d62828', colorTexto: '#d62828', tamFuente: 44,
  });
  const cartel = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 1.15, 0.15),
    new THREE.MeshBasicMaterial({ map: texBanner })
  );
  cartel.position.set(0, 4.7, -2);
  agregarContorno(cartel);
  g.add(cartel);

  // Carpas de feria a los lados
  const carpa1 = crearCarpaFeria(0xd62828, 0xfff8e8);
  carpa1.position.set(-6.2, 0, 2);
  g.add(carpa1);
  const carpa2 = crearCarpaFeria(0xf4a261, 0xfff8e8);
  carpa2.position.set(-6.8, 0, -4);
  g.add(carpa2);
  const carpa3 = crearCarpaFeria(0x2a9d8f, 0xfff8e8);
  carpa3.position.set(6.5, 0, 1);
  g.add(carpa3);

  // Globo rojo gigante flotando en el centro (detalle icónico de S13–S14!)
  const globoGigante = new THREE.Group();
  const esfG = new THREE.Mesh(new THREE.SphereGeometry(1.45, 18, 16), matEstilizado(0xe62937, { roughness: 0.35 }));
  globoGigante.add(esfG);
  const hiloG = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 6.2, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  hiloG.position.y = -4.0;
  globoGigante.add(hiloG);
  globoGigante.position.set(0.8, 7.6, -3.5);
  g.add(globoGigante);

  // Globos laterales
  const globos = [{ obj: globoGigante, y0: 7.6, fase: 0 }];
  const specs = [
    [-4.2, 6.2, 1.0, 0xffbe0b],
    [4.4, 6.8, 2.2, 0x3a86ff],
    [5.2, 5.8, -1.0, 0xe63946],
    [-4.6, 5.6, -2.5, 0x2ec4b6],
  ];
  for (let i = 0; i < specs.length; i++) {
    const [x, y, z, col] = specs[i];
    const gb = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 12), matEstilizado(col, { roughness: 0.35 }));
    gb.position.set(x, y, z);
    g.add(gb);
    globos.push({ obj: gb, y0: y, fase: i * 1.3 + 0.7 });
  }

  return {
    grupo: g,
    actualizar(t) {
      for (const b of globos) b.obj.position.y = b.y0 + Math.sin(t * 2.0 + b.fase) * 0.35;
    },
  };
}

export function crearMundoParque() {
  const grupo = new THREE.Group();

  const domoDia = crearDomoCielo('dia');
  const domoNoche = crearDomoCielo('noche');
  domoNoche.visible = false;
  grupo.add(domoDia);
  grupo.add(domoNoche);

  const matSueloDia = new THREE.MeshStandardMaterial({ map: crearTexturaPradera(false), roughness: 0.92 });
  const matSueloNoche = new THREE.MeshStandardMaterial({ map: crearTexturaPradera(true), roughness: 0.92 });

  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), matSueloDia);
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  grupo.add(suelo);

  // Parche de tierra marrón cálida bajo la base de la montaña rusa (detalle exacto de S01/S21/S28!)
  const matTierraDia = matEstilizado(0xa67042, { roughness: 0.95 });
  const matTierraNoche = matEstilizado(0x3a2a1e, { roughness: 0.95 });
  const parcheTierra = new THREE.Mesh(new THREE.CircleGeometry(8.5, 28), matTierraDia);
  parcheTierra.rotation.x = -Math.PI / 2;
  parcheTierra.position.set(0, 0.02, 0);
  grupo.add(parcheTierra);

  // Colinas lejanas suaves
  const matColinaDia = matEstilizado(0x46963a);
  const matColinaNoche = matEstilizado(0x162e26);
  const colinas = [];
  const specsColinas = [
    [-35, -55, 32, 8.5], [28, -62, 36, 9.5], [-2, -70, 42, 10.5],
    [-55, -24, 24, 6.5], [52, -28, 28, 7.0],
  ];
  for (const [x, z, r, h] of specsColinas) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), matColinaDia);
    c.scale.set(1.2, h / r, 0.85);
    c.position.set(x, -0.5, z);
    grupo.add(c);
    colinas.push(c);
  }

  // Árboles del parque
  const rnd = crearRng(42);
  const posArboles = [
    [-19, -14], [-26, -24], [-13, -30], [16, -18], [24, -26],
    [11, -34], [-30, -4], [30, -10], [-9, -38], [22, -38],
    [-17, 10], [19, 8],
  ];
  posArboles.forEach(([x, z], idx) => {
    const a = idx % 3 === 0 ? crearArbolPino(0.95 + rnd() * 0.55) : crearArbolFrondoso(0.95 + rnd() * 0.5, idx + 11);
    a.position.set(x, 0, z);
    grupo.add(a);
  });

  // Noria giratoria al fondo derecho
  const noria = crearNoriaDetallada();
  noria.grupo.position.set(16, 0, -22);
  noria.grupo.rotation.y = -0.32;
  grupo.add(noria.grupo);

  // Luna llena brillante con halo suave (noche)
  const grupoLuna = new THREE.Group();
  const luna = new THREE.Mesh(new THREE.SphereGeometry(3.1, 22, 18), new THREE.MeshBasicMaterial({ color: 0xfafcff, fog: false }));
  luna.position.set(2.5, 16.5, -42);
  grupoLuna.add(luna);
  const haloLuna = new THREE.Mesh(
    new THREE.SphereGeometry(5.2, 22, 18),
    new THREE.MeshBasicMaterial({ color: 0x9ec5ff, transparent: true, opacity: 0.22, fog: false })
  );
  haloLuna.position.copy(luna.position);
  grupoLuna.add(haloLuna);
  grupoLuna.visible = false;
  grupo.add(grupoLuna);

  function establecerModo(ctx, modo = 'dia') {
    const esNoche = modo === 'noche';
    domoDia.visible = !esNoche;
    domoNoche.visible = esNoche;
    grupoLuna.visible = esNoche;
    suelo.material = esNoche ? matSueloNoche : matSueloDia;
    parcheTierra.material = esNoche ? matTierraNoche : matTierraDia;
    for (const c of colinas) c.material = esNoche ? matColinaNoche : matColinaDia;

    if (ctx?.escena) {
      ctx.escena.background = new THREE.Color(esNoche ? 0x0f1f3d : 0x5d9ce6);
      ctx.escena.fog = new THREE.Fog(esNoche ? 0x182e54 : 0xb5d8f7, 34, 125);
    }
    if (ctx?.luzSol) {
      ctx.luzSol.intensity = esNoche ? 0.72 : 1.75;
      ctx.luzSol.color.setHex(esNoche ? 0xa3c9ff : 0xfffdf2);
    }
    if (ctx?.luzHemi) {
      ctx.luzHemi.intensity = esNoche ? 0.55 : 0.95;
    }
  }

  return {
    grupo,
    noria,
    parcheTierra,
    establecerModo,
    actualizar(t) {
      noria.actualizar(t);
    },
  };
}
