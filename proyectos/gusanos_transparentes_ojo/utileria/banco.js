// Banco de piezas de gusanos_transparentes_ojo: las 5 piezas heroicas quietas con la luz real del video.
import * as THREE from 'three';
import { V3, mate, lienzo, caja } from './malla.js';
import { lucesEscena } from './montaje.js';
import { crearOjoRostroMacro } from './ojo_rostro_macro.js';
import { crearCamaraVitreaYGrumos } from './camara_vitrea_y_grumos.js';
import { crearRetinaYDesgarroLaser } from './retina_y_desgarro_laser.js';
import { crearGoteroYManoCercana } from './gotero_y_mano_cercana.js';
import { crearLamparaHendidura } from './lampara_hendidura_consultorio.js';

/** Telón radial suave de estudio / entorno para dar contexto limpio sin distraer. */
function telonDegradado(c0, c1, c2, z = -4.5, w = 16, h = 20) {
  const tex = lienzo(512, 512, (g) => {
    const gr = g.createRadialGradient(260, 220, 24, 256, 256, 330);
    gr.addColorStop(0, c0);
    gr.addColorStop(0.55, c1);
    gr.addColorStop(1, c2);
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 512);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  m.position.set(0, 0, z);
  return m;
}

/** Fondo suave de consultorio oftalmológico con contraste sereno para destacar la lámpara blanca y su haz. */
function fondoConsultorio(g) {
  const pared = telonDegradado('#c8dce6', '#9db8c7', '#7391a3', -1.35, 5.2, 5.2);
  pared.position.y = 0.36;
  g.add(pared);
  g.add(caja(3.6, 0.04, 0.04, mate('#89a6b7', { roughness: 0.65 }), 0, 0.02, -1.25, 0.008));
  // Cuadro luminoso clínico discreto desenfocado al fondo (cartilla visual estilizada sin texto legible)
  g.add(caja(0.46, 0.64, 0.028, mate('#6e8999', { roughness: 0.70 }), -0.46, 0.60, -1.24, 0.01));
  const texCartilla = lienzo(128, 192, (c) => {
    c.fillStyle = '#eef6fa';
    c.fillRect(0, 0, 128, 192);
    c.fillStyle = '#5c7280';
    c.fillRect(46, 24, 36, 18);
    c.fillRect(34, 58, 60, 11);
    c.fillRect(28, 84, 72, 8);
    c.fillRect(24, 106, 80, 6);
    c.fillStyle = '#2d9e78';
    c.fillRect(20, 124, 88, 3);
    c.fillStyle = '#6f8796';
    c.fillRect(26, 138, 76, 5);
  });
  const hoja = new THREE.Mesh(new THREE.PlaneGeometry(0.40, 0.56), new THREE.MeshBasicMaterial({ map: texCartilla }));
  hoja.position.set(-0.46, 0.60, -1.224);
  g.add(hoja);
}

export const VISTAS = {
  // 1. Ojo integrado al tercio superior del rostro humano (ceja visible, puente nasal, pliegue, mejilla, reflejo cielo orgánico)
  ojo_rostro_macro: ({ g, cam, ambiente }) => {
    ambiente(0.42);
    lucesEscena(g, 'cielo');
    g.add(telonDegradado('#79c5f2', '#3d8fd9', '#1c5a9e', -4.5, 18, 22));
    const pieza = crearOjoRostroMacro();
    pieza.actualizar({ parpadeo: 0.0, mirada: [-0.04, 0.04], contraccionPupila: 0.24, modoReflejo: 'cielo', cejaArriba: 0.04 });
    pieza.grupo.rotation.y = -0.22;
    g.add(pieza.grupo);
    cam([0.48, 0.34, 7.65], [-0.22, 0.34, 0.30], 40);
  },

  ojo_rostro_macro_34: ({ g, cam, ambiente }) => {
    ambiente(0.42);
    lucesEscena(g, 'cielo');
    g.add(telonDegradado('#79c5f2', '#3d8fd9', '#1c5a9e', -4.5, 18, 22));
    const pieza = crearOjoRostroMacro();
    pieza.actualizar({ parpadeo: 0.0, mirada: [0.06, 0.03], contraccionPupila: 0.30, modoReflejo: 'cielo' });
    g.add(pieza.grupo);
    cam([2.65, 0.34, 6.85], [-0.15, 0.32, 0.35], 40);
  },

  // 2. Corte anatómico COMPLETO del globo ocular (córnea, iris, cristalino, gel 3 capas Z, grumos, sombras en retina y nervio óptico)
  camara_vitrea_y_grumos: ({ g, cam, ambiente }) => {
    ambiente(0.32);
    lucesEscena(g, 'clinico_oscuro');
    g.add(telonDegradado('#193c62', '#0b1e36', '#040b15', -6.8, 22, 28));
    const pieza = crearCamaraVitreaYGrumos();
    pieza.actualizar(0.8, { encogimiento: 0.24, densidadGrumos: 0.38, intensidadHaz: 1.05, traccion: 0.35 });
    pieza.grupo.rotation.set(0.06, -0.20, -0.10);
    g.add(pieza.grupo);
    cam([0.36, 0.16, 9.85], [0.06, 0.02, -0.15], 39);
  },

  camara_vitrea_cerca: ({ g, cam, ambiente }) => {
    ambiente(0.32);
    lucesEscena(g, 'clinico_oscuro');
    g.add(telonDegradado('#193c62', '#0b1e36', '#040b15', -6.2, 20, 26));
    const pieza = crearCamaraVitreaYGrumos();
    pieza.actualizar(1.4, { encogimiento: 0.30, densidadGrumos: 0.52, intensidadHaz: 1.10, traccion: 0.52 });
    pieza.grupo.rotation.set(0.05, -0.16, 0);
    g.add(pieza.grupo);
    cam([0.05, 0.10, 4.95], [-0.30, 0.02, -0.40], 38);
  },

  // 3. Copa retiniana posterior vascularizada completa con desgarro 3D en herradura, fibras vítreas y corona láser verde
  retina_y_desgarro_laser: ({ g, cam, ambiente }) => {
    ambiente(0.28);
    lucesEscena(g, 'retina_macro');
    g.add(telonDegradado('#1c263e', '#0d1424', '#050810', -5.8, 22, 28));
    const pieza = crearRetinaYDesgarroLaser();
    pieza.actualizar(0.6, {
      traccion: 0.78,
      aperturaDesgarro: 0.88,
      nivelLiquido: 0.56,
      progresoLaser: 0.78,
      intensidadHaz: 1.0,
      modoArco7: false,
    });
    pieza.grupo.rotation.set(0.08, -0.18, 0);
    g.add(pieza.grupo);
    cam([0.34, 0.16, 7.25], [0.02, 0.02, 0.15], 39);
  },

  retina_arco7: ({ g, cam, ambiente }) => {
    ambiente(0.28);
    lucesEscena(g, 'retina_macro');
    g.add(telonDegradado('#1c263e', '#0d1424', '#050810', -5.6, 20, 26));
    const pieza = crearRetinaYDesgarroLaser();
    pieza.actualizar(1.0, {
      traccion: 0.85,
      aperturaDesgarro: 0.72,
      nivelLiquido: 0.25,
      progresoLaser: 0,
      intensidadHaz: 0,
      modoArco7: true,
    });
    pieza.grupo.rotation.set(0.06, -0.14, 0);
    g.add(pieza.grupo);
    cam([0.15, 0.28, 5.95], [0.02, 0.20, 0.15], 39);
  },

  // 4. Frasco gotero oftálmico con etiqueta, boquilla, gota gravitatoria y mano anatómica completa en pinza real
  gotero_y_mano_cercana: ({ g, cam, ambiente }) => {
    ambiente(0.45);
    lucesEscena(g, 'interior_calido');
    g.add(telonDegradado('#dce9f0', '#b7cedb', '#8eaab9', -1.05, 3.6, 4.6));
    const pieza = crearGoteroYManoCercana();
    pieza.actualizar(0.4, { modo: 'gotero', presion: 0.30, faseGota: 0.32 });
    g.add(pieza.grupo);
    cam([0.02, -0.01, 0.59], [0.04, -0.02, 0.02], 35);
  },

  gotero_agarre_lado: ({ g, cam, ambiente }) => {
    ambiente(0.45);
    lucesEscena(g, 'interior_calido');
    g.add(telonDegradado('#dce9f0', '#b7cedb', '#8eaab9', -1.05, 3.6, 4.6));
    const pieza = crearGoteroYManoCercana();
    pieza.actualizar(0.8, { modo: 'gotero', presion: 0.38, faseGota: 0.65 });
    g.add(pieza.grupo);
    cam([-0.26, -0.01, 0.44], [0.01, -0.02, 0.02], 35);
  },

  // 5. Lámpara de hendidura / biomicroscopio COMPLETO sobre mesa de consultorio con mentonera despejada y haz visible
  lampara_hendidura_consultorio: ({ g, cam, ambiente }) => {
    ambiente(0.42);
    lucesEscena(g, 'consultorio');
    fondoConsultorio(g);
    const pieza = crearLamparaHendidura({ conMesa: true });
    // Con rotación -0.64 la cámara mira desde el flanco izquierdo-frontal; anguloTorre +0.76 aparta la torre hacia el fondo despejando la mentonera
    pieza.actualizar(0.5, { anguloTorre: 0.76, intensidadHaz: 1.25, modoLaser: 0 });
    pieza.grupo.rotation.y = -0.64;
    g.add(pieza.grupo);
    cam([0.12, 0.44, 1.54], [0.00, 0.24, 0.00], 36);
  },

  lampara_modo_laser: ({ g, cam, ambiente }) => {
    ambiente(0.38);
    lucesEscena(g, 'consultorio');
    fondoConsultorio(g);
    const pieza = crearLamparaHendidura({ conMesa: true });
    pieza.actualizar(0.5, { anguloTorre: -0.58, intensidadHaz: 1.25, modoLaser: 1 });
    pieza.grupo.rotation.y = 0.62;
    g.add(pieza.grupo);
    cam([-0.12, 0.44, 1.56], [0.00, 0.24, 0.00], 36);
  },
};
void V3;
