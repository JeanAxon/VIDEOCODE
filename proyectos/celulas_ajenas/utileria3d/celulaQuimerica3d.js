// celulaQuimerica3d.js — Célula eucariota 3D detallada (membrana con receptores glicoproteicos, doble núcleo + nucléolo,
// retículo endoplasmático, mitocondrias) + variante anticuerpo IgG rojo en "Y" articulada
import * as THREE from 'three';
import { etiquetar } from '@motor/revisor.js';
import { COLORES_3D, materialToonOrganico } from './lucesToon.js';

export function crearCelulaQuimerica({ tipo = 'ajena', escala = 1, etiqueta = null } = {}) {
  const grupo = new THREE.Group();
  grupo.name = `celula_${tipo}`;

  if (tipo === 'anticuerpo') {
    const matPesada = materialToonOrganico(COLORES_3D.coral, {
      emisivo: 0x9b122c,
      intensidadEmisiva: 0.45,
    });
    const matLigera = materialToonOrganico(0xff8fa3, {
      emisivo: COLORES_3D.coral,
      intensidadEmisiva: 0.35,
    });
    const matReceptor = materialToonOrganico(0xffffff, {
      emisivo: COLORES_3D.coral,
      intensidadEmisiva: 0.65,
    });

    // Región Fc (tallo doble helicoidal)
    const talloL = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.16, 8, 12), matPesada);
    talloL.position.set(-0.022, -0.09, 0);
    const talloR = talloL.clone();
    talloR.position.x = 0.022;

    // Bisagra disulfuro
    const bisagra = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 16), matReceptor);
    bisagra.position.set(0, 0.01, 0);
    bisagra.rotation.x = Math.PI / 2;

    // Brazos Fab (cadena pesada + cadena ligera paralela)
    for (const s of [-1, 1]) {
      const fabPes = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.15, 8, 12), matPesada);
      fabPes.position.set(s * 0.085, 0.10, 0);
      fabPes.rotation.z = -s * 0.62;
      grupo.add(fabPes);

      const fabLig = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.11, 8, 10), matLigera);
      fabLig.position.set(s * 0.125, 0.075, 0.015);
      fabLig.rotation.z = -s * 0.62;
      grupo.add(fabLig);

      const sitioUnion = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), matReceptor);
      sitioUnion.position.set(s * 0.155, 0.175, 0);
      grupo.add(sitioUnion);
    }

    grupo.add(talloL, talloR, bisagra);
    grupo.scale.setScalar(escala);
    if (etiqueta) etiquetar(grupo, { nombre: etiqueta, prioridad: 'media', objeto: etiqueta });

    return {
      grupo,
      actualizar(t, estado = {}) {
        const fase = estado.fase || 0;
        const agitar = estado.agitar || 0;
        grupo.rotation.z = Math.sin(t * 4.2 + fase) * (0.14 + agitar * 0.25);
        grupo.rotation.y = t * 1.45 + fase;
      },
    };
  }

  const esDorada = tipo === 'ajena';
  const colorBase = esDorada ? COLORES_3D.dorado : COLORES_3D.cian;
  const colorOsc = esDorada ? 0xd97706 : 0x0284c7;

  // Membrana plasmática cristalina (depthWrite: false para revelar organelos nítidos)
  const matMembrana = new THREE.MeshPhongMaterial({
    color: colorOsc,
    emissive: colorBase,
    emissiveIntensity: esDorada ? 0.34 : 0.24,
    shininess: 100,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const membrana = new THREE.Mesh(new THREE.SphereGeometry(0.28, 26, 22), matMembrana);
  grupo.add(membrana);

  // Receptores proteicos de superficie (glicoproteínas en la membrana)
  const matRec = materialToonOrganico(esDorada ? 0xfff3c4 : 0xe0f2fe, {
    emisivo: colorBase,
    intensidadEmisiva: 0.5,
  });
  const direcciones = [
    [1, 0.3, 0.2], [-1, 0.4, -0.2], [0.2, 1, 0.3], [-0.3, -1, 0.2],
    [0.6, -0.5, 0.7], [-0.6, 0.4, 0.7], [0.5, 0.6, -0.6], [-0.5, -0.6, -0.6],
  ];
  for (const [dx, dy, dz] of direcciones) {
    const v = new THREE.Vector3(dx, dy, dz).normalize();
    const rec = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), matRec);
    rec.position.copy(v.multiplyScalar(0.285));
    grupo.add(rec);
  }

  // Envoltura nuclear translúcida + Nucléolo interno brillante
  const matEnvoltura = materialToonOrganico(colorBase, {
    emisivo: colorBase,
    intensidadEmisiva: 0.55,
    opacidad: 0.65,
  });
  const nucleo = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 16), matEnvoltura);
  grupo.add(nucleo);

  const matNucleolo = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const nucleolo = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), matNucleolo);
  nucleolo.position.set(0.02, 0.02, 0.02);
  grupo.add(nucleolo);

  // Retículo endoplasmático / Aparato de Golgi (anillos ondulados alrededor del núcleo)
  const matER = materialToonOrganico(esDorada ? 0xfbbf24 : 0x38bdf8, {
    emisivo: colorBase,
    intensidadEmisiva: 0.4,
  });
  const er1 = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.015, 8, 24, Math.PI * 1.45), matER);
  er1.rotation.set(0.55, 0.3, 0.4);
  const er2 = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.013, 8, 24, Math.PI * 1.25), matER);
  er2.rotation.set(-0.65, 0.9, 1.2);
  grupo.add(er1, er2);

  // Mitocondrias (cápsulas con bandas internas)
  const organelos = [];
  const matMito = materialToonOrganico(esDorada ? 0xf97316 : 0x0369a1, {
    emisivo: colorBase,
    intensidadEmisiva: 0.35,
  });
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.052, 6, 10), matMito);
    const ang = (i / 5) * Math.PI * 2;
    m.position.set(Math.cos(ang) * 0.18, Math.sin(ang) * 0.16, (i % 2 === 0 ? 1 : -1) * 0.08);
    m.rotation.set(ang * 0.5, ang, ang + 0.7);
    grupo.add(m);
    organelos.push({ m, ang });
  }

  // Halo energético exterior sutil
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.30, 0.335, 28),
    new THREE.MeshBasicMaterial({ color: colorBase, transparent: true, opacity: esDorada ? 0.42 : 0.20, side: THREE.DoubleSide })
  );
  grupo.add(halo);

  grupo.scale.setScalar(escala);
  if (etiqueta) etiquetar(grupo, { nombre: etiqueta, prioridad: esDorada ? 'alta' : 'media', objeto: etiqueta });

  return {
    grupo,
    nucleo,
    actualizar(t, estado = {}) {
      const fase = estado.fase || 0;
      const brillo = estado.brillo ?? 1;
      const squash = 1 + Math.sin(t * 3.8 + fase) * 0.055;
      membrana.scale.set(squash, 2 - squash, 1 + Math.cos(t * 3.2 + fase) * 0.04);
      nucleo.scale.setScalar((0.92 + Math.sin(t * 5.2 + fase) * 0.11) * Math.max(0.65, brillo));
      matEnvoltura.emissiveIntensity = (esDorada ? 0.62 : 0.45) * brillo;
      er1.rotation.z = t * 0.8 + fase;
      er2.rotation.x = -0.65 + Math.sin(t * 0.9 + fase) * 0.3;
      halo.rotation.z = t * 1.1 + fase;
      for (let i = 0; i < organelos.length; i++) {
        const o = organelos[i];
        const a = o.ang + t * 0.85;
        o.m.position.x = Math.cos(a) * 0.175;
        o.m.position.y = Math.sin(a) * 0.155;
      }
    },
  };
}
