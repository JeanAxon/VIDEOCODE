import * as THREE from 'three';
import {
  crearMaterialToon,
  agregarAristasNegras,
} from '@motor/materiales.js';
import { PALETA_LOCAL } from './entornoLocal.js';

function cajaAristas(w, h, d, mat, nombre = '', umbral = 26) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  if (nombre) m.name = nombre;
  m.castShadow = true;
  m.receiveShadow = true;
  agregarAristasNegras(m, { umbralGrados: umbral });
  return m;
}

/**
 * Estación de monitoreo interior: repisas de madera, monitor con pantalla dinámica
 * (CanvasTexture determinista), grabadora NVR con disco duro, batería UPS con barras
 * de carga y central de alarma con sirena.
 */
export function crearRackControl() {
  const grupo = new THREE.Group();
  grupo.name = 'rack_control';

  const matPared = crearMaterialToon(PALETA_LOCAL.paredInterior);
  const matRepisa = crearMaterialToon(PALETA_LOCAL.rackMadera);
  const matChasis = crearMaterialToon(0x526578);
  const matOscuro = crearMaterialToon(0x465566);
  const matCable = crearMaterialToon(0x3a4654);
  const matPanel = crearMaterialToon(0x8899ab);

  // Nicho / pared trasera del rack para encuadres cerrados limpios
  const fondoNicho = cajaAristas(3.6, 5.2, 0.16, matPared, 'pared_nicho', 30);
  fondoNicho.position.set(0, 1.4, -0.58);
  fondoNicho.castShadow = false;
  grupo.add(fondoNicho);

  // Dos repisas de madera
  const repisaSup = cajaAristas(3.1, 0.14, 0.92, matRepisa, 'repisa_sup');
  repisaSup.position.set(0, 1.12, -0.06);
  grupo.add(repisaSup);

  const repisaInf = cajaAristas(3.1, 0.14, 0.92, matRepisa, 'repisa_inf');
  repisaInf.position.set(0, -0.18, -0.06);
  grupo.add(repisaInf);

  // Cables verticales detrás del rack
  for (let i = 0; i < 4; i++) {
    const cable = cajaAristas(0.045, 3.6, 0.045, matCable, `cable_${i}`, 35);
    cable.position.set(-1.15 + i * 0.14, 1.45, -0.47);
    cable.castShadow = false;
    grupo.add(cable);
  }

  // --- MONITOR sobre la repisa superior ---
  const monitor = new THREE.Group();
  monitor.name = 'monitor_seguridad';
  monitor.position.set(0, 1.19, -0.04);
  grupo.add(monitor);

  const baseMon = cajaAristas(0.76, 0.06, 0.42, matOscuro, 'base_monitor');
  baseMon.position.set(0, 0.03, 0);
  monitor.add(baseMon);

  const cuelloMon = cajaAristas(0.16, 0.34, 0.1, matOscuro, 'cuello_monitor');
  cuelloMon.position.set(0, 0.22, -0.06);
  monitor.add(cuelloMon);

  const marcoMon = cajaAristas(2.26, 1.38, 0.12, matOscuro, 'marco_monitor');
  marcoMon.position.set(0, 1.0, 0);
  monitor.add(marcoMon);

  // Pantalla CanvasTexture determinista (512×320)
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx2d = canvas.getContext('2d');
  const texturaPantalla = new THREE.CanvasTexture(canvas);
  texturaPantalla.colorSpace = THREE.SRGBColorSpace;
  texturaPantalla.minFilter = THREE.LinearFilter;
  texturaPantalla.magFilter = THREE.LinearFilter;

  const pantalla = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 1.22),
    new THREE.MeshBasicMaterial({ map: texturaPantalla })
  );
  pantalla.position.set(0, 1.0, 0.065);
  pantalla.userData.excluirContorno = true;
  monitor.add(pantalla);

  // --- GRABADORA NVR sobre la repisa inferior izquierda ---
  const nvr = new THREE.Group();
  nvr.name = 'grabadora_nvr';
  nvr.position.set(-0.62, -0.11, -0.02);
  grupo.add(nvr);

  const cuerpoNvr = cajaAristas(1.38, 0.32, 0.72, matChasis, 'cuerpo_nvr');
  cuerpoNvr.position.set(0, 0.16, 0);
  nvr.add(cuerpoNvr);

  const ledNvr = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.06, 0.04),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  ledNvr.position.set(0.48, 0.16, 0.365);
  ledNvr.userData.excluirContorno = true;
  nvr.add(ledNvr);

  // Disco duro interno asomándose por arriba cuando se destaca
  const discoDuro = cajaAristas(0.68, 0.14, 0.48, crearMaterialToon(0x94a3b8), 'disco_duro_hdd');
  discoDuro.position.set(0, 0.22, 0);
  discoDuro.visible = false;
  nvr.add(discoDuro);

  // --- BATERÍA UPS (NO-BREAK) sobre la repisa inferior derecha ---
  const ups = new THREE.Group();
  ups.name = 'bateria_ups';
  ups.position.set(0.78, -0.11, -0.02);
  grupo.add(ups);

  const cuerpoUps = cajaAristas(0.64, 0.88, 0.68, matOscuro, 'cuerpo_ups');
  cuerpoUps.position.set(0, 0.44, 0);
  ups.add(cuerpoUps);

  const barrasUps = [];
  for (let i = 0; i < 4; i++) {
    const barra = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.07, 0.04),
      new THREE.MeshBasicMaterial({ color: 0x22c55e })
    );
    barra.position.set(0, 0.24 + i * 0.13, 0.35);
    barra.userData.excluirContorno = true;
    ups.add(barra);
    barrasUps.push(barra);
  }

  // --- CENTRAL DE ALARMA Y SIRENA arriba del monitor ---
  const alarma = new THREE.Group();
  alarma.name = 'central_alarma';
  alarma.position.set(0.72, 2.95, -0.44);
  grupo.add(alarma);

  const cajaAlarma = cajaAristas(0.76, 0.88, 0.2, matPanel, 'caja_alarma');
  alarma.add(cajaAlarma);

  // Teclado numérico simple
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const tecla = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.1, 0.04),
        crearMaterialToon(0xe2e8f0)
      );
      tecla.position.set(-0.16 + c * 0.16, -0.22 + r * 0.15, 0.11);
      tecla.userData.excluirContorno = true;
      alarma.add(tecla);
    }
  }

  const sirena = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.18, 0.18, 16),
    new THREE.MeshBasicMaterial({ color: 0x7f1d1d })
  );
  sirena.rotation.x = Math.PI / 2;
  sirena.position.set(0, 0.28, 0.14);
  sirena.userData.excluirContorno = true;
  alarma.add(sirena);

  let ultimaFirma = '';

  function dibujarPantalla(modo = 'en_vivo', progreso = 0) {
    const paso = Math.round(progreso * 30);
    const firma = `${modo}|${paso}`;
    if (firma === ultimaFirma) return;
    ultimaFirma = firma;

    const W = canvas.width;
    const H = canvas.height;
    ctx2d.clearRect(0, 0, W, H);

    if (modo === 'apagado' || modo === 'noche_negra') {
      ctx2d.fillStyle = '#334155';
      ctx2d.fillRect(0, 0, W, H);
      if (modo === 'apagado') {
        ctx2d.fillStyle = '#fca5a5';
        ctx2d.font = 'bold 28px monospace';
        ctx2d.textAlign = 'center';
        ctx2d.fillText('SIN SEÑAL / APAGÓN', W / 2, H / 2 + 8);
      } else {
        ctx2d.fillStyle = '#cbd5e1';
        ctx2d.font = 'bold 22px monospace';
        ctx2d.textAlign = 'left';
        ctx2d.fillText('CAM 01  02:14 AM', 20, 36);
        ctx2d.fillStyle = '#94a3b8';
        ctx2d.textAlign = 'center';
        ctx2d.fillText('SIN LUZ', W / 2, H / 2 + 10);
      }
      texturaPantalla.needsUpdate = true;
      return;
    }

    if (modo === 'deslumbramiento') {
      ctx2d.fillStyle = '#111827';
      ctx2d.fillRect(0, 0, W, H);
      const grad = ctx2d.createRadialGradient(W * 0.5, H * 0.5, 20, W * 0.5, H * 0.5, 220);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.55, '#f1f5f9');
      grad.addColorStop(1, 'rgba(20, 24, 32, 0.95)');
      ctx2d.fillStyle = grad;
      ctx2d.fillRect(0, 0, W, H);
      ctx2d.fillStyle = '#ef4444';
      ctx2d.font = 'bold 24px monospace';
      ctx2d.textAlign = 'center';
      ctx2d.fillText('REFLEJO IR EN VIDRIO', W / 2, H - 22);
      texturaPantalla.needsUpdate = true;
      return;
    }

    if (modo === 'cuadricula') {
      // 4 cámaras simultáneas
      const colores = ['#7da86b', '#879ea8', '#a39b8b', '#75917a'];
      for (let i = 0; i < 4; i++) {
        const cx = (i % 2) * (W / 2);
        const cy = Math.floor(i / 2) * (H / 2);
        ctx2d.fillStyle = colores[i];
        ctx2d.fillRect(cx + 2, cy + 2, W / 2 - 4, H / 2 - 4);
        ctx2d.fillStyle = '#e5dac3';
        ctx2d.fillRect(cx + 24, cy + 44, W / 2 - 48, H / 2 - 64);
        ctx2d.fillStyle = '#0f172a';
        ctx2d.font = 'bold 18px monospace';
        ctx2d.textAlign = 'left';
        ctx2d.fillText(`CAM 0${i + 1}`, cx + 14, cy + 26);
      }
      ctx2d.strokeStyle = '#0f172a';
      ctx2d.lineWidth = 5;
      ctx2d.beginPath();
      ctx2d.moveTo(W / 2, 0);
      ctx2d.lineTo(W / 2, H);
      ctx2d.moveTo(0, H / 2);
      ctx2d.lineTo(W, H / 2);
      ctx2d.stroke();
      texturaPantalla.needsUpdate = true;
      return;
    }

    // Escena base de cámara frontal (en_vivo, grabacion, noche_ir, color_rosa)
    const esNocheIR = modo === 'noche_ir';
    const esRosa = modo === 'color_rosa';

    // Cielo/fondo
    ctx2d.fillStyle = esNocheIR ? '#2b2f36' : esRosa ? '#d8a7c7' : '#9cc2dd';
    ctx2d.fillRect(0, 0, W, H * 0.42);
    // Acera + calle
    ctx2d.fillStyle = esNocheIR ? '#9ca3af' : esRosa ? '#d4b3c4' : '#c8c3b8';
    ctx2d.fillRect(0, H * 0.42, W, H * 0.25);
    ctx2d.fillStyle = esNocheIR ? '#4b5563' : esRosa ? '#7d5a70' : '#4b535c';
    ctx2d.fillRect(0, H * 0.67, W, H * 0.33);

    // Intruso caminando por la pantalla
    const xIntruso = modo === 'perdido' ? -100 : 85 + progreso * 320;
    if (xIntruso > -40) {
      ctx2d.fillStyle = esNocheIR ? '#e5e7eb' : esRosa ? '#b85094' : '#262d36';
      ctx2d.beginPath();
      ctx2d.roundRect(xIntruso - 22, H * 0.44, 44, 88, 18);
      ctx2d.fill();
      ctx2d.fillStyle = esNocheIR ? '#ffffff' : esRosa ? '#ff66cc' : '#c93b3b';
      ctx2d.beginPath();
      ctx2d.arc(xIntruso, H * 0.41, 20, 0, Math.PI * 2);
      ctx2d.fill();
    }

    // Barra superior estilo DVR/NVR
    ctx2d.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx2d.fillRect(0, 0, W, 44);
    ctx2d.fillStyle = '#ffffff';
    ctx2d.font = 'bold 20px monospace';
    ctx2d.textAlign = 'left';
    if (modo === 'grabacion') {
      ctx2d.fillStyle = '#22c55e';
      ctx2d.fillText('▶ REPLAY · AYER 21:14', 18, 29);
    } else if (modo === 'noche_ir') {
      ctx2d.fillStyle = '#f8fafc';
      ctx2d.fillText('● VISIÓN IR · B/N', 18, 29);
    } else if (modo === 'color_rosa') {
      ctx2d.fillStyle = '#f472b6';
      ctx2d.fillText('⚠ SIN FILTRO IR · COLOR FALSO', 18, 29);
    } else {
      ctx2d.fillStyle = '#ef4444';
      ctx2d.fillText('● EN VIVO · CAM 01', 18, 29);
    }

    texturaPantalla.needsUpdate = true;
  }

  return {
    grupo,
    nvr,
    ups,
    alarma,
    discoDuro,
    dibujarPantalla,
    fijarComponentes({ mostrarNvr = false, mostrarDisco = false, mostrarUps = false, mostrarAlarma = false, alarmaSonando = false, cargaUps = 4, energiaActiva = true } = {}, tSeg = 0) {
      nvr.visible = !!mostrarNvr;
      discoDuro.visible = !!mostrarDisco;
      ups.visible = !!mostrarUps;
      alarma.visible = !!mostrarAlarma;

      ledNvr.material.color.setHex(energiaActiva ? 0x22c55e : 0x334155);
      for (let i = 0; i < barrasUps.length; i++) {
        barrasUps[i].material.color.setHex(i < cargaUps ? 0x22c55e : 0x334155);
      }

      if (alarmaSonando) {
        const destello = Math.sin(tSeg * 24) > 0;
        sirena.material.color.setHex(destello ? 0xff2222 : 0xfbbf24);
      } else {
        sirena.material.color.setHex(0x7f1d1d);
      }
    },
  };
}
