// Escena de contraste Beat 08: Cohete de papel rojo apresurado vs. marcha sólida de paciencia
import * as THREE from 'three';
import { PALETA_BUFFETT, crearPiezaToon, sujetar } from './paleta.js';

export function crearEscenaPaciencia() {
  const grupo = new THREE.Group();
  grupo.name = 'prop_escena_paciencia';

  // --- LADO IZQUIERDO: Cohete de papel rojo apresurado ---
  const grupoCohete = new THREE.Group();
  grupoCohete.position.set(-1.35, 0, 0.1);
  grupo.add(grupoCohete);

  const cuerpoCohete = crearPiezaToon(
    new THREE.ConeGeometry(0.30, 0.98, 6),
    PALETA_BUFFETT.terracota,
    { nombre: 'cohete_papel' }
  );
  cuerpoCohete.position.y = 0.49;
  grupoCohete.add(cuerpoCohete);

  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2;
    const aleta = crearPiezaToon(
      new THREE.BoxGeometry(0.06, 0.32, 0.24),
      PALETA_BUFFETT.terracotaOscuro
    );
    aleta.position.set(Math.sin(ang) * 0.25, 0.18, Math.cos(ang) * 0.25);
    aleta.rotation.y = ang;
    grupoCohete.add(aleta);
  }

  const llama = crearPiezaToon(
    new THREE.ConeGeometry(0.16, 0.38, 6),
    PALETA_BUFFETT.mostazaLuz,
    { conAristas: false }
  );
  llama.rotation.x = Math.PI;
  llama.position.y = -0.18;
  grupoCohete.add(llama);

  // --- LADO DERECHO: Riel de madera sólido con marcha constante (botella, pan, péndulo) ---
  const grupoRiel = new THREE.Group();
  grupoRiel.position.set(0.95, 0, 0);
  grupo.add(grupoRiel);

  const rielBase = crearPiezaToon(
    new THREE.BoxGeometry(2.55, 0.18, 0.95),
    PALETA_BUFFETT.madera
  );
  rielBase.position.y = 0.09;
  grupoRiel.add(rielBase);

  // 3 bloques ordenados que marchan suavemente sobre el riel
  const grupoMarcha = new THREE.Group();
  grupoMarcha.position.y = 0.18;
  grupoRiel.add(grupoMarcha);

  // 1) Mini botella verde
  const miniBotella = crearPiezaToon(
    new THREE.CylinderGeometry(0.12, 0.15, 0.62, 12),
    PALETA_BUFFETT.verdeArbol
  );
  miniBotella.position.set(-0.72, 0.31, 0);
  grupoMarcha.add(miniBotella);

  // 2) Pan dorado
  const miniPan = crearPiezaToon(
    new THREE.CapsuleGeometry(0.16, 0.22, 6, 12),
    PALETA_BUFFETT.mostaza
  );
  miniPan.rotation.z = Math.PI / 2;
  miniPan.position.set(0.0, 0.18, 0);
  grupoMarcha.add(miniPan);

  // 3) Relojito de latón firme
  const miniReloj = crearPiezaToon(
    new THREE.CylinderGeometry(0.28, 0.28, 0.14, 20),
    PALETA_BUFFETT.mostazaLuz
  );
  miniReloj.rotation.x = Math.PI / 2;
  miniReloj.position.set(0.75, 0.30, 0);
  grupoMarcha.add(miniReloj);

  const centroReloj = crearPiezaToon(
    new THREE.CylinderGeometry(0.20, 0.20, 0.16, 20),
    PALETA_BUFFETT.papelLuz,
    { conAristas: false }
  );
  centroReloj.rotation.x = Math.PI / 2;
  centroReloj.position.set(0.75, 0.30, 0);
  grupoMarcha.add(centroReloj);

  function actualizar(t, estado = {}) {
    const { progresoCohete = 0, progresoMarcha = 0 } = estado;
    const pc = sujetar(progresoCohete, 0, 1);

    if (pc < 0.45) {
      // Despegue errático en zig-zag
      const q = pc / 0.45;
      grupoCohete.position.set(
        -1.35 + Math.sin(q * Math.PI * 5) * 0.38,
        q * 2.65,
        0.1
      );
      grupoCohete.rotation.z = Math.cos(q * Math.PI * 5) * 0.42;
      grupoCohete.scale.set(1, 1, 1);
      llama.visible = true;
      llama.scale.setScalar(0.8 + Math.sin(t * 35) * 0.35);
    } else {
      // Se desinfla y cae de lado
      const q = (pc - 0.45) / 0.55;
      const y = Math.max(0.16, 2.65 * (1 - q * q));
      grupoCohete.position.set(-1.35 - q * 0.45, y, 0.1);
      grupoCohete.rotation.z = q * 1.48;
      grupoCohete.scale.set(1 + q * 0.15, Math.max(0.45, 1 - q * 0.55), 1);
      llama.visible = false;
    }

    // Marcha firme y serena a la derecha
    const pm = sujetar(progresoMarcha, 0, 1);
    const paso = Math.sin(pm * Math.PI * 6);
    miniBotella.position.y = 0.31 + Math.abs(paso) * 0.08;
    miniPan.position.y = 0.18 + Math.abs(Math.sin(pm * Math.PI * 6 + 1.0)) * 0.08;
    miniReloj.position.y = 0.30 + Math.abs(Math.sin(pm * Math.PI * 6 + 2.0)) * 0.08;
    centroReloj.position.y = miniReloj.position.y;
    grupoMarcha.position.x = -0.22 + pm * 0.44;
  }

  return { grupo, actualizar };
}
