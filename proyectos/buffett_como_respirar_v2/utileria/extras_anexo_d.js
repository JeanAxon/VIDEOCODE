// Props 3D v2 para Anexo C y Anexo D:
// 1. 3 Siluetas espejo (Anexo C.2: "¿Quién es el vecino nervioso de tu familia?")
// 2. Periódico crisis 2008 (Anexo D L5)
// 3. Burbuja puntocom 1999 (Anexo D L6)
// 4. Calendario 1942 · 11 AÑOS + 3 acciones físicas (Anexo D L7)
import * as THREE from 'three';
import { PALETA_BUFFETT, crearPiezaToon, crearPlacaCartel, sujetar, easeOutQuart } from './paleta.js';

export function crearSiluetasEspejo() {
  const grupo = new THREE.Group();
  grupo.name = 'siluetas_espejo_familia';

  const coloresBase = [PALETA_BUFFETT.tintaSuave, PALETA_BUFFETT.amarilloTitular, PALETA_BUFFETT.tintaSuave];
  const alturas = [1.35, 1.48, 1.25];
  const xPos = [-1.45, 0.0, 1.45];

  const figuras = xPos.map((x, i) => {
    const fig = new THREE.Group();
    const color = coloresBase[i];

    // Pedestal
    const base = crearPiezaToon(new THREE.CylinderGeometry(0.42, 0.48, 0.14, 16), PALETA_BUFFETT.papelSombra);
    base.position.y = 0.07;
    fig.add(base);

    // Torso
    const torso = crearPiezaToon(
      new THREE.CylinderGeometry(0.24, 0.36, alturas[i] * 0.62, 16),
      color
    );
    torso.position.y = 0.14 + alturas[i] * 0.31;
    fig.add(torso);

    // Cabeza
    const cabeza = crearPiezaToon(new THREE.SphereGeometry(0.26, 16, 14), color);
    cabeza.position.y = 0.14 + alturas[i] * 0.62 + 0.28;
    fig.add(cabeza);

    // Signo '?' flotante
    const signo = crearPlacaCartel('?', {
      ancho: 0.46,
      alto: 0.46,
      grosor: 0.08,
      fondoHex: i === 1 ? '#FFD23F' : '#FFFBF2',
      textoHex: i === 1 ? '#14161A' : '#E5372B',
      tamFuente: 120,
    });
    signo.position.set(0, alturas[i] + 0.72, 0);
    fig.add(signo);

    fig.position.set(x, 0, i === 1 ? 0.25 : -0.15);
    grupo.add(fig);
    return { fig, signo, baseY: alturas[i] + 0.72 };
  });

  function actualizar(tLocal, { entrada = 1.0, iluminarCentro = 0.0 } = {}) {
    const e = easeOutQuart(sujetar(entrada, 0, 1));
    for (let i = 0; i < figuras.length; i += 1) {
      const f = figuras[i];
      const delay = i * 0.12;
      const loc = easeOutQuart(sujetar((entrada - delay) / 0.5, 0, 1));
      f.fig.scale.setScalar(Math.max(0.001, loc * (i === 1 ? 1.0 + iluminarCentro * 0.18 : 1.0)));
      f.signo.position.y = f.baseY + Math.sin(tLocal * 4.0 + i) * 0.09;
      if (i === 1 && iluminarCentro > 0.1) {
        f.fig.rotation.y = Math.sin(tLocal * 3.0) * 0.08;
      }
    }
    grupo.position.y = (1 - e) * -0.5;
  }

  return { grupo, actualizar };
}

export function crearPeriodicoCrisis2008() {
  const grupo = new THREE.Group();
  grupo.name = 'periodico_crisis_2008';

  const diario = crearPlacaCartel('2008', {
    ancho: 2.35,
    alto: 2.65,
    grosor: 0.16,
    fondoHex: '#F5EFE4',
    textoHex: '#E5372B',
    bordeHex: '#14161A',
    subtexto: 'PÁNICO EN BOLSA',
    tamFuente: 112,
    colorCanto: PALETA_BUFFETT.papelSombra,
  });
  diario.position.set(0, 1.55, 0);
  grupo.add(diario);

  // Flecha roja cayendo delante del periódico
  const flecha = new THREE.Group();
  const cuerpoF = crearPiezaToon(new THREE.BoxGeometry(1.4, 0.22, 0.14), PALETA_BUFFETT.rojoAlerta);
  cuerpoF.rotation.z = -0.55;
  flecha.add(cuerpoF);
  const puntaF = crearPiezaToon(new THREE.ConeGeometry(0.28, 0.45, 4), PALETA_BUFFETT.rojoAlerta);
  puntaF.rotation.z = -2.12;
  puntaF.position.set(0.68, -0.42, 0);
  flecha.add(puntaF);
  flecha.position.set(0.15, 0.92, 0.25);
  grupo.add(flecha);

  // Maletín de efectivo de Buffett (verde dinero) que entra con calma
  const maletin = new THREE.Group();
  const cajaM = crearPiezaToon(new THREE.BoxGeometry(1.15, 0.78, 0.36), PALETA_BUFFETT.verdeDinero);
  maletin.add(cajaM);
  const asa = crearPiezaToon(new THREE.TorusGeometry(0.22, 0.05, 8, 16, Math.PI), PALETA_BUFFETT.amarilloTitular);
  asa.position.y = 0.39;
  maletin.add(asa);
  const placaCash = crearPlacaCartel('EFECTIVO', {
    ancho: 0.92,
    alto: 0.34,
    grosor: 0.06,
    fondoHex: '#FFD23F',
    textoHex: '#14161A',
    tamFuente: 64,
  });
  placaCash.position.set(0, 0, 0.20);
  maletin.add(placaCash);
  maletin.position.set(1.45, 0.48, 0.55);
  grupo.add(maletin);

  function actualizar(tLocal, { entrada = 1.0, mostrarEfectivo = 0.0 } = {}) {
    const e = easeOutQuart(sujetar(entrada, 0, 1));
    diario.scale.setScalar(Math.max(0.001, e));
    diario.rotation.z = -0.06 + Math.sin(tLocal * 2.5) * 0.025;
    flecha.position.y = 0.95 - Math.sin(tLocal * 5.0) * 0.08;

    const pEf = easeOutQuart(sujetar(mostrarEfectivo, 0, 1));
    maletin.visible = pEf > 0.02;
    maletin.position.x = 2.8 - pEf * 1.45;
    maletin.position.y = 0.50 + Math.abs(Math.sin(tLocal * 3.5)) * 0.06;
  }

  return { grupo, actualizar };
}

export function crearBurbujaPuntocom() {
  const grupo = new THREE.Group();
  grupo.name = 'burbuja_puntocom_1999';

  // Esfera opaca cel-shaded roja/naranja que se infla demasiado y estalla en fragmentos
  const esfera = crearPiezaToon(new THREE.IcosahedronGeometry(1.05, 2), PALETA_BUFFETT.rojoAlerta);
  esfera.position.set(0, 1.55, 0);
  grupo.add(esfera);

  const placa = crearPlacaCartel('1999', {
    ancho: 1.35,
    alto: 0.58,
    fondoHex: '#14161A',
    textoHex: '#FFD23F',
    subtexto: 'BURBUJA .COM',
    tamFuente: 78,
  });
  placa.position.set(0, 1.55, 1.08);
  grupo.add(placa);

  // 8 fragmentos opacos para el estallido determinista
  const fragmentos = [];
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const frag = crearPiezaToon(new THREE.TetrahedronGeometry(0.28), i % 2 === 0 ? PALETA_BUFFETT.rojoAlerta : PALETA_BUFFETT.amarilloTitular);
    frag.visible = false;
    grupo.add(frag);
    fragmentos.push({ mesh: frag, vx: Math.cos(ang) * 2.4, vy: 1.4 + (i % 3) * 0.5, vz: Math.sin(ang) * 1.6 });
  }

  function actualizar(tLocal, { inflar = 0.5, estallido = 0.0 } = {}) {
    const est = sujetar(estallido, 0, 1);
    if (est < 0.05) {
      esfera.visible = true;
      placa.visible = true;
      const esc = 0.65 + easeOutQuart(sujetar(inflar, 0, 1)) * 0.85 + Math.sin(tLocal * 12) * 0.04;
      esfera.scale.setScalar(esc);
      placa.position.z = 1.05 * esc + 0.08;
      for (const f of fragmentos) f.mesh.visible = false;
    } else {
      esfera.visible = false;
      placa.visible = false;
      for (let i = 0; i < fragmentos.length; i += 1) {
        const f = fragmentos[i];
        f.mesh.visible = est < 0.95;
        f.mesh.position.set(f.vx * est, 1.55 + f.vy * est - 2.6 * est * est, f.vz * est);
        f.mesh.rotation.set(est * 6 + i, est * 5, i);
        f.mesh.scale.setScalar(Math.max(0.001, 1 - est));
      }
    }
  }

  return { grupo, actualizar };
}

export function crearCalendarioAcciones11() {
  const grupo = new THREE.Group();
  grupo.name = 'calendario_1942_11_anios';

  const cal = crearPlacaCartel('1942', {
    ancho: 1.9,
    alto: 1.5,
    grosor: 0.16,
    fondoHex: '#FFFBF2',
    textoHex: '#14161A',
    bordeHex: '#14161A',
    subtexto: '11 AÑOS',
    tamFuente: 100,
    colorCanto: PALETA_BUFFETT.terracota,
  });
  cal.position.set(-0.55, 1.35, -0.2);
  grupo.add(cal);

  // 3 certificados de acciones físicas en abanico
  const certificados = [];
  for (let i = 0; i < 3; i += 1) {
    const cert = crearPlacaCartel(`ACCIÓN #${i + 1}`, {
      ancho: 1.35,
      alto: 0.88,
      grosor: 0.06,
      fondoHex: '#1FA463',
      textoHex: '#FFFFFF',
      subtexto: 'PRIMER PASO',
      tamFuente: 68,
    });
    cert.position.set(0.85 + i * 0.14, 0.85 + i * 0.16, 0.25 + i * 0.12);
    cert.rotation.z = -0.18 + i * 0.14;
    grupo.add(cert);
    certificados.push(cert);
  }

  function actualizar(tLocal, { entrada = 1.0 } = {}) {
    const e = easeOutQuart(sujetar(entrada, 0, 1));
    cal.scale.setScalar(Math.max(0.001, e));
    cal.rotation.z = Math.sin(tLocal * 2.2) * 0.025;
    for (let i = 0; i < certificados.length; i += 1) {
      const loc = easeOutQuart(sujetar((entrada - 0.18 - i * 0.14) / 0.4, 0, 1));
      certificados[i].visible = loc > 0.02;
      certificados[i].scale.setScalar(Math.max(0.001, loc));
    }
  }

  return { grupo, actualizar };
}
