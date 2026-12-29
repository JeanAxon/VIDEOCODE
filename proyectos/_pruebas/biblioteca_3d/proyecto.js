// Escena con formato de Pesado (página propia, sin el motor de Flash) hecha solo con la biblioteca.
import * as THREE from 'three';
import { crearActuacion } from '@libreria/actuacion3d/index.js';
import { crearPersona } from './utileria/_reuso/piezas_directo/utileria/persona.js';
import { crearSalaHogar, crearConfeti } from './utileria/_reuso/piezas_directo/utileria/estudio.js';
import { crearGato } from './utileria/_reuso/piezas_directo/utileria/naturaleza.js';
import { crearVaporCaliente } from './utileria/_reuso/piezas_directo/utileria/efectos.js';
import { crearTrapoColgado } from './utileria/_reuso/piezas_directo/utileria/telas.js';
import { crearOlla } from './utileria/_reuso/piezas_directo/utileria/cocina.js';
setTimeout(async () => {
  const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(window.devicePixelRatio); R.setSize(720, 1280); R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; document.getElementById('app').appendChild(R.domElement);
  const escena = new THREE.Scene(); escena.background = new THREE.Color('#e8d9c4'); const camara = new THREE.PerspectiveCamera(30, 720 / 1280, 0.03, 80);
  const A = crearActuacion({ escena, camara, renderizador: R, luces: true });
  const ana = A.persona('madre', { crear: crearPersona, ropa: 'sueter' }), el = A.persona('el');
  const sala = crearSalaHogar(), gato = crearGato({ raza: 'naranja' }), confeti = crearConfeti({ area: [2, 2.4, 1.5] }), olla = crearOlla(), vapor = crearVaporCaliente(), trapo = crearTrapoColgado();
  A.pieza(sala, [0, 0, 0], 0, 0.45); A.pieza(gato, [0.75, 0, 0.6], -0.4); A.pieza(confeti); A.pieza(olla); A.pieza(vapor); A.pieza(trapo);
  const calle = A.fondo2d({ lugar: 'calle', hora: 'atardecer' }, 0);
  const PLANOS = [
    [0, (t, u) => { A.mundo({ ver: [ana, sala, gato] }); A.camina(ana, u, { de: [-0.9, -0.2], a: [0.1, 0.3] }, A.CARA.feliz); gato.poner(u, { sentado: 1, gesto: 'alegre' }); A.toma(u, A.enc([0, 0.95, 0.2], 'amplio')); }],
    [3, (t, u) => { A.mundo({ ver: [ana, el, sala] }); A.gente(el, u, [{ en: [0.42, 0], giro: -0.5, cara: A.cara('susto') }]); A.gente(ana, u, [{ en: [-0.4, 0.1], giro: 0.4, cara: A.cara('enojo') }, { t: 0.4, gesto: 'señalar', a: [0.4, 1.4, 0.1], dura: 1.5 }]); A.acercar(u, A.enc([0, 1.25, 0], 'medio')); }],
    [5, (t, u) => { A.mundo({ ver: [el, sala, olla, vapor] }); A.lleva(el, u, olla, [0, 1.0, 0.38], 0.26, [{ en: [0, 0], cara: A.cara('feliz') }]); vapor.poner(u); (vapor.grupo || vapor).position.set(0, 1.12, 0.38); A.acercar(u, A.enc(el, 'medio')); }],
    [7, (t, u) => { A.mundo({ ver: [ana, sala, trapo, confeti] }); A.cuelga(ana, u, trapo, [0, 1.15, 0.36], 0.34, [{ en: [0, 0], cara: A.cara('risa') }]); confeti.actualizar(u); A.toma(u, A.enc(ana, 'medio')); }],
    [9, (t, u) => { A.mundo({ fondo: calle, ver: [ana, gato] }); A.gente(ana, u, [{ en: [0, 0], cara: A.cara('feliz') }]); gato.poner(u, { gesto: 'alegre' }); A.toma(u, A.enc([0.2, 0.95, 0.2], 'amplio')); }],
  ];
  const dibujar = (t) => { let n = 0; PLANOS.forEach((p, i) => { if (t >= p[0]) n = i; }); A.plano(n, PLANOS[n][0], PLANOS[n][1], t); R.render(escena, camara); };
  window.__MUESTRA__ = { A, ana, gato, escena, camara };
  await A.listo(); dibujar(0);
  window.irAFrame = (f, fps) => dibujar(f / fps); window.duracion = 11; window.__VIDEOCODE_LISTO__ = true;
}, 0);
