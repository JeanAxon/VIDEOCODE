import * as THREE from 'three';
import { crearMaterialToon, agregarAristasNegras } from '@motor/materiales.js';
import {
  obtenerPapel,
  ocultarPapel,
  crearTitular,
  crearSubtitulos,
  crearDocumento,
  crearBillete,
  crearCandado,
  crearSelloCircular,
  objeto,
  mezcla,
} from '@libreria/papel2d/index.js';

/**
 * Construye o reutiliza el grupo 3D de demostración (pedestal, cubo cel-shaded,
 * icosaedro y toroide orbitando) y oculta/muestra según el tipo de beat.
 */
export function asegurarGrupo3D(ctx) {
  if (ctx.objetos.grupo3d) return ctx.objetos.grupo3d;

  const grupo = new THREE.Group();
  grupo.name = 'demo_temas_grupo3d';

  const matBase = crearMaterialToon(0xded2b8);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.55, 0.55, 24), matBase);
  pedestal.position.set(0, -0.35, 0);
  pedestal.receiveShadow = true;
  agregarAristasNegras(pedestal, { anguloUmbral: 28 });
  grupo.add(pedestal);

  const matHeroe = crearMaterialToon(0xff4f79);
  const bloque = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.7), matHeroe);
  bloque.position.set(0, 1.05, 0);
  bloque.castShadow = true;
  bloque.receiveShadow = true;
  agregarAristasNegras(bloque, { anguloUmbral: 20 });
  grupo.add(bloque);

  const matAcento = crearMaterialToon(0x009688);
  const anillo = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.22, 12, 24), matAcento);
  anillo.position.set(1.55, 1.45, 0.2);
  anillo.castShadow = true;
  agregarAristasNegras(anillo, { anguloUmbral: 25 });
  grupo.add(anillo);

  const matEsfera = crearMaterialToon(0xffb703);
  const prisma = new THREE.Mesh(new THREE.IcosahedronGeometry(0.58, 0), matEsfera);
  prisma.position.set(-1.55, 1.25, 0.45);
  prisma.castShadow = true;
  agregarAristasNegras(prisma, { anguloUmbral: 18 });
  grupo.add(prisma);

  ctx.escena.add(grupo);
  ctx.objetos.grupo3d = { grupo, pedestal, bloque, anillo, prisma, matBase, matHeroe, matAcento, matEsfera };
  return ctx.objetos.grupo3d;
}

export function mostrarSolo2D(ctx) {
  const g3d = ctx.objetos.grupo3d;
  if (g3d) g3d.grupo.visible = false;
  if (ctx.hud) ctx.hud.fijarTitular('', 'negro', 0);
}

export function mostrarSolo3D(ctx, { titulo, colorTitular = 'negro', tLocal = 1, progreso = 0.5 }) {
  ocultarPapel(ctx);
  const g3d = asegurarGrupo3D(ctx);
  g3d.grupo.visible = true;

  const ent = ctx.tema?.entorno3dNumerico || {};
  ctx.configurarEntorno({
    preset: ctx.tema?.entorno3d?.presetBase || 'estudio_claro',
    fondoHex: ent.cieloHorizonte ?? 0xf6efe0,
    mostrarCesped: false,
  });

  g3d.matBase.color.setHex(ent.suelo ?? 0xded2b8);
  g3d.matHeroe.color.setHex(ent.acento1 ?? 0xff4f79);
  g3d.matAcento.color.setHex(ent.acento2 ?? 0x009688);
  g3d.matEsfera.color.setHex(ent.cieloAlto ?? 0xffb703);

  const ang = progreso * Math.PI * 1.1;
  g3d.bloque.rotation.set(0.25 + Math.sin(ang) * 0.2, ang, 0);
  g3d.bloque.position.y = 1.05 + Math.sin(progreso * Math.PI) * 0.25;

  g3d.anillo.position.set(Math.cos(ang) * 1.75, 1.4 + Math.sin(ang * 2) * 0.22, Math.sin(ang) * 1.35);
  g3d.anillo.rotation.set(ang * 1.4, ang, 0.3);

  g3d.prisma.position.set(-Math.cos(ang) * 1.65, 1.15 + Math.cos(ang * 2) * 0.2, -Math.sin(ang) * 1.25);
  g3d.prisma.rotation.set(ang, -ang * 1.2, 0.2);

  const radioCam = 12.2;
  const azimut = 0.72 + (progreso - 0.5) * 0.42;
  ctx.camaraRig.posicion.set(Math.cos(azimut) * radioCam, 8.6, Math.sin(azimut) * radioCam);
  ctx.camaraRig.objetivo.set(0, 0.9, 0);
  ctx.camaraRig.zoom = 1.08;
  ctx.camaraRig.aplicar();

  ctx.hud.fijarTitular(titulo, colorTitular, 1, 0, 1);
  return tLocal;
}

/**
 * Crea un beat 2D en `papel2d` con 4 capas, prop ilustrado animado, titular y subtítulos karaoke.
 */
export function crearBeatPapelDemo({
  id,
  indiceEscena,
  titulo,
  palabraAcento,
  subtituloPalabras,
  tipoProp = 'documento',
  etiquetaSello = 'DEMO 2D',
}) {
  const anclas = {
    palabras: subtituloPalabras.map((txt, idx) => ({
      txt,
      t0: Number((0.15 + idx * 0.45).toFixed(3)),
      t1: Number((0.58 + idx * 0.45).toFixed(3)),
    })),
  };

  return {
    id,
    duracion: 2.0,
    actualizar(ctx, tLocal, progreso) {
      mostrarSolo2D(ctx);
      const pal = ctx.tema?.paleta || {};
      const papel = obtenerPapel(ctx);
      const esc = papel.escena(
        indiceEscena,
        pal.fondo || '#FBF6EE',
        (cont) => {
          const halo = objeto(
            cont.capas.fondo,
            `<div style="width:480px;height:480px;border-radius:50%;background:${pal.fondoSecundario || '#F3EDE2'};border:6px solid ${pal.borde || '#14121F'};opacity:0.85;"></div>`,
            480,
            480,
            { sombra: 0 }
          );

          const banda = objeto(
            cont.capas.medio,
            `<div style="width:620px;height:130px;border-radius:28px;background:${pal.superficie || '#FFFFFF'};border:6px solid ${pal.borde || '#14121F'};"></div>`,
            620,
            130,
            { sombra: 8, colorSombra: pal.borde || '#14121F' }
          );

          let propHeroe;
          if (tipoProp === 'billete') {
            propHeroe = crearBillete(cont.capas.heroe, { color: pal.acento || '#FFBE0B', simbolo: '$' });
          } else if (tipoProp === 'candado') {
            propHeroe = crearCandado(cont.capas.heroe, { color: pal.primario || '#38BDF8' });
          } else {
            propHeroe = crearDocumento(cont.capas.heroe, {
              titulo: 'CONTRATO',
              sub: 'VALIDACIÓN 2D',
              acento: pal.primario || '#5B2EFF',
              conFirmas: 2,
            });
          }

          const sello = crearSelloCircular(cont.capas.frente, {
            texto: etiquetaSello,
            color: pal.peligro || '#FF3B30',
            ancho: 250,
          });

          const esOscuro = (pal.fondo || '').toLowerCase().startsWith('#0');
          const titular = crearTitular(cont.ui.titular, {
            texto: titulo,
            palabraAcento,
            colorAcento: pal.acento || '#FF3B30',
            relleno: pal.tinta || '#14121F',
            trazoColor: esOscuro ? '#0A192F' : '#FFFFFF',
            fs: 50,
            t0: 0.0,
          });

          const subtitulos = crearSubtitulos(cont.ui.subtitulos, anclas, {
            colorBomba: pal.acento || '#FFDD00',
          });

          return { halo, banda, propHeroe, sello, titular, subtitulos };
        },
        progreso
      );

      const { halo, banda, propHeroe, sello, titular, subtitulos } = esc.api;
      halo.poner({ x: 360 + Math.sin(progreso * Math.PI) * 18, y: 560, s: 1.0, op: 1 });
      banda.poner({ x: 360, y: 690, r: mezcla(-3, 3, progreso), op: 1 });
      propHeroe.poner({
        x: 360 + mezcla(-24, 24, progreso),
        y: 555 - Math.sin(progreso * Math.PI) * 26,
        s: 1.15,
        r: mezcla(-6, 6, progreso),
        op: 1,
      });
      sello.poner({
        x: 525,
        y: 410,
        s: 0.72,
        r: -12 + progreso * 8,
        op: 1,
      });
      titular.poner(tLocal);
      subtitulos.poner(tLocal);
    },
  };
}
