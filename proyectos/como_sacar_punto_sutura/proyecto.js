// Proyecto 3D anatómico en PLANO SECUENCIA CONTINUO (99.70 s): `como_sacar_punto_sutura`
// Un solo consultorio clínico 3D + paciente anatómico v5 sentado en la camilla + cutaway in situ sobre la rodilla.
import * as THREE from 'three';
import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
import manifiesto from './proyecto.json';
import { crearEntornoClinicoIBL } from './utileria/texturasPBR.js';
import { construirConsultorioYPaciente } from './utileria/pacienteConsultorio3D.js';
import {
  construirPielCorte,
  construirLazoAzul,
  construirInstrumental,
  construirBiologiaFX,
} from './utileria/piezasAnatomicas.js';
import {
  construirFlechaTraccion3D,
  construirPuntosInternos,
  construirMarcasViasTren3D,
} from './utileria/piezasTanda2.js';
import { crearCapaRotulos2D } from './utileria/rotulos2D.js';
import { crearPlanoSecuencia } from './escenas/planoSecuencia.js';

const contenedor = document.getElementById('app');
const base = crearEscenaBase({
  contenedor,
  colorFondo: 0x475c58,
  tipoCamara: 'perspectiva',
  fov: 38,
  grosorContorno: 0,
});

// Plano cercano corto (0.01 m) para tomas macro in situ sin clipping del cutaway
base.camara.near = 0.01;
base.camara.far = 30;
base.camara.updateProjectionMatrix();

base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.toneMappingExposure = 1.06;
base.renderizador.shadowMap.enabled = true;
base.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
base.escena.environment = crearEntornoClinicoIBL(base.renderizador);
base.escena.fog = new THREE.Fog(0x475c58, 3.2, 8.5);

// Iluminación de consultorio clínico 3 puntos con sombras proyectadas reales
base.escena.add(new THREE.HemisphereLight(0xf1f8ff, 0x4b3b36, 0.96));

const luzClave = new THREE.DirectionalLight(0xfff5e8, 1.55);
luzClave.position.set(1.6, 2.6, 1.8);
luzClave.castShadow = true;
luzClave.shadow.mapSize.set(1024, 1024);
luzClave.shadow.camera.near = 0.2;
luzClave.shadow.camera.far = 9;
luzClave.shadow.camera.left = -1.6;
luzClave.shadow.camera.right = 1.6;
luzClave.shadow.camera.top = 1.6;
luzClave.shadow.camera.bottom = -1.6;
luzClave.shadow.bias = -0.0004;
base.escena.add(luzClave);

const luzBorde = new THREE.DirectionalLight(0x7cc4ff, 0.85);
luzBorde.position.set(-1.8, 1.4, -1.5);
base.escena.add(luzBorde);

const luzRelleno = new THREE.DirectionalLight(0xffe0cc, 0.44);
luzRelleno.position.set(-1.2, 0.6, 1.8);
base.escena.add(luzRelleno);

// 1) Mundo continuo: Consultorio clínico 3D + Paciente anatómico v5 sentado en la camilla
const consultorioPaciente = construirConsultorioYPaciente();
base.escena.add(consultorioPaciente.grupo);

// 2) Cutaway anatómico de alta precisión acoplado in situ sobre la rodilla derecha (0, -0.022, 0.066)
const cutawayGrupo = new THREE.Group();
const piel = construirPielCorte();
const sutura = construirLazoAzul();
const instrumental = construirInstrumental();
const biologia = construirBiologiaFX();
const flechaTraccion = construirFlechaTraccion3D();
const puntosInternos = construirPuntosInternos();
const marcasTren = construirMarcasViasTren3D();

cutawayGrupo.add(
  piel.grupo,
  sutura.grupo,
  instrumental.tijeraGrupo,
  instrumental.pinzaGrupo,
  instrumental.goteroGrupo,
  instrumental.grupoGotas,
  biologia.grupo,
  flechaTraccion.grupo,
  puntosInternos.grupo,
  marcasTren.grupo
);
base.escena.add(cutawayGrupo);

// 3) Capa 2D de rótulos clínicos + subtítulos sincronizados
const rotulos = crearCapaRotulos2D(contenedor);
const hud = crearHUD({ contenedor });
const titularHud = contenedor.querySelector('#hud-titular');
if (titularHud) {
  titularHud.style.left = '60px';
  titularHud.style.right = '60px';
  titularHud.style.maxWidth = '600px';
  titularHud.style.fontSize = '46px';
  titularHud.style.textShadow = '0 4px 16px rgba(0, 0, 0, 0.65)';
}

// 4) Timeline único en plano secuencia continuo (Beats 01–13)
const beats = crearPlanoSecuencia({
  consultorioPaciente,
  cutawayGrupo,
  piel,
  sutura,
  instrumental,
  biologia,
  flechaTraccion,
  puntosInternos,
  marcasTren,
  rotulos,
});

crearTimeline(base, hud, sincronizarBeatsConProyecto(beats, manifiesto), { fpsPorDefecto: 30 });
