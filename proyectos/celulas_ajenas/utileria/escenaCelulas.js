// escenaCelulas.js — Gestor compartido de permanencia de objetos 3D + overlays 2D para celulas_ajenas
import { crearGestorEscena } from '@libreria/estadoEscena.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { aplicarIluminacionCelulas, crearParticulasAmbiente } from '../utileria3d/lucesToon.js';
import { crearSiluetaQuimera } from '../utileria3d/siluetaQuimera3d.js';
import { crearCorazonOrganico } from '../utileria3d/corazonOrganico3d.js';
import { crearDocumentoAdn } from '../utileria3d/documentoAdn3d.js';
import { crearCelulaQuimerica } from '../utileria3d/celulaQuimerica3d.js';
import { crearPuentePlacentario } from '../utileria3d/puentePlacentario3d.js';
import { crearArbolGenealogico } from '../utileria3d/arbolGenealogico3d.js';
import { crearTejidoCicatriz } from '../utileria3d/tejidoCicatriz3d.js';
import { crearHeliceAdn } from '../utileria3d/heliceAdn3d.js';
import { crearLupaAdn } from '../utileria3d/lupaAdn3d.js';
import { crearUteroEmbrion } from '../utileria3d/uteroEmbrion3d.js';
import { crearMedulaPrision } from '../utileria3d/medulaPrision3d.js';
import { obtenerCapaEditorial } from './capaEditorial.js';

export function prepararEscenaCelulas(ctx, { modo = 'macro', mostrar = [] } = {}) {
  const gestor = crearGestorEscena(ctx, {
    clave: 'gestorCelulas',
    construir: (c, gs) => {
      const particulas = crearParticulasAmbiente(44);
      const silueta = crearSiluetaQuimera();
      const corazon = crearCorazonOrganico();
      const docLydia = crearDocumentoAdn({ titulo: 'PRUEBA DE ADN', subtitulo: 'PERFIL MATERNO', textoSello: 'NEGATIVO' });
      const docPolicia = crearDocumentoAdn({ titulo: 'EVIDENCIA POLICIAL', subtitulo: 'LABORATORIO ALASKA', textoSello: 'COINCIDENCIA' });
      const puente = crearPuentePlacentario();
      const arbol = crearArbolGenealogico();
      const cicatriz = crearTejidoCicatriz();
      const helice = crearHeliceAdn();
      const lupaAdn = crearLupaAdn();
      const utero = crearUteroEmbrion();
      const medulaPrision = crearMedulaPrision();

      // Enjambre reutilizable de células (4 doradas + 4 cian + 4 anticuerpos)
      const enjambre = [];
      for (let i = 0; i < 4; i++) enjambre.push(crearCelulaQuimerica({ tipo: 'ajena', escala: 1, etiqueta: i === 0 ? 'celula_rescatista' : null }));
      for (let i = 0; i < 4; i++) enjambre.push(crearCelulaQuimerica({ tipo: 'propia', escala: 0.92 }));
      const anticuerpos = [];
      for (let i = 0; i < 4; i++) anticuerpos.push(crearCelulaQuimerica({ tipo: 'anticuerpo', escala: 1.15, etiqueta: i === 0 ? 'anticuerpo_alerta' : null }));

      gs.registrar('particulas', particulas.grupo, { agregarAEscena: true });
      gs.registrar('silueta', silueta.grupo, { agregarAEscena: true });
      gs.registrar('corazon', corazon.grupo, { agregarAEscena: true });
      gs.registrar('docLydia', docLydia.grupo, { agregarAEscena: true });
      gs.registrar('docPolicia', docPolicia.grupo, { agregarAEscena: true });
      gs.registrar('puente', puente.grupo, { agregarAEscena: true });
      gs.registrar('arbol', arbol.grupo, { agregarAEscena: true });
      gs.registrar('cicatriz', cicatriz.grupo, { agregarAEscena: true });
      gs.registrar('helice', helice.grupo, { agregarAEscena: true });
      gs.registrar('lupaAdn', lupaAdn.grupo, { agregarAEscena: true });
      gs.registrar('utero', utero.grupo, { agregarAEscena: true });
      gs.registrar('medulaPrision', medulaPrision.grupo, { agregarAEscena: true });

      enjambre.forEach((cel, i) => gs.registrar(`cel_${i}`, cel.grupo, { agregarAEscena: true }));
      anticuerpos.forEach((ant, i) => gs.registrar(`ant_${i}`, ant.grupo, { agregarAEscena: true }));

      return {
        particulas,
        silueta,
        corazon,
        docLydia,
        docPolicia,
        puente,
        arbol,
        cicatriz,
        helice,
        enjambre,
        anticuerpos,
      };
    },
  });

  gestor.reiniciar(ctx);
  aplicarIluminacionCelulas(ctx, modo);

  const fx = crearFXPantalla(null, { ctx });
  fx.ocultarTodo();

  const editorial = obtenerCapaEditorial(ctx);
  editorial.ocultarTodo();
  editorial.fijarTemaVelo(modo);

  if (ctx?.objetos?.motorCgi25d) ctx.objetos.motorCgi25d.ocultar();

  const activos = new Set(['particulas', ...mostrar]);
  gestor.mostrarSolo(Array.from(activos));

  return {
    gestor,
    fx,
    editorial,
    props: ctx.objetos.gestorCelulas_props || (ctx.objetos.gestorCelulas_props = extraerProps(ctx, gestor)),
  };
}

// Recupera los wrappers completos de forma segura desde la primera construcción
function extraerProps(ctx, gestor) {
  return gestor._recursosConstruidos || {};
}

// Versión limpia sin depender de internals de crearGestorEscena: guardamos wrappers en ctx.objetos.celulasWrappers
export function obtenerMundoCelulas(ctx, { modo = 'macro', mostrar = [] } = {}) {
  const gestor = crearGestorEscena(ctx, {
    clave: 'gestorCelulas',
    construir: (c, gs) => {
      const particulas = crearParticulasAmbiente(44);
      const silueta = crearSiluetaQuimera();
      const corazon = crearCorazonOrganico();
      const docLydia = crearDocumentoAdn({ titulo: 'PRUEBA DE ADN', subtitulo: 'PERFIL MATERNO', textoSello: 'NEGATIVO' });
      const docPolicia = crearDocumentoAdn({ titulo: 'EVIDENCIA POLICIAL', subtitulo: 'LABORATORIO ALASKA', textoSello: 'COINCIDENCIA' });
      const puente = crearPuentePlacentario();
      const arbol = crearArbolGenealogico();
      const cicatriz = crearTejidoCicatriz();
      const helice = crearHeliceAdn();
      const lupaAdn = crearLupaAdn();
      const utero = crearUteroEmbrion();
      const medulaPrision = crearMedulaPrision();

      const celDoradas = [];
      const celCian = [];
      const anticuerpos = [];
      for (let i = 0; i < 5; i++) celDoradas.push(crearCelulaQuimerica({ tipo: 'ajena', escala: 1, etiqueta: i === 0 ? 'celula_rescatista' : null }));
      for (let i = 0; i < 4; i++) celCian.push(crearCelulaQuimerica({ tipo: 'propia', escala: 0.9 }));
      for (let i = 0; i < 4; i++) anticuerpos.push(crearCelulaQuimerica({ tipo: 'anticuerpo', escala: 1.15, etiqueta: i === 0 ? 'anticuerpo_alerta' : null }));

      gs.registrar('particulas', particulas.grupo, { agregarAEscena: true });
      gs.registrar('silueta', silueta.grupo, { agregarAEscena: true });
      gs.registrar('corazon', corazon.grupo, { agregarAEscena: true });
      gs.registrar('docLydia', docLydia.grupo, { agregarAEscena: true });
      gs.registrar('docPolicia', docPolicia.grupo, { agregarAEscena: true });
      gs.registrar('puente', puente.grupo, { agregarAEscena: true });
      gs.registrar('arbol', arbol.grupo, { agregarAEscena: true });
      gs.registrar('cicatriz', cicatriz.grupo, { agregarAEscena: true });
      gs.registrar('helice', helice.grupo, { agregarAEscena: true });
      gs.registrar('lupaAdn', lupaAdn.grupo, { agregarAEscena: true });
      gs.registrar('utero', utero.grupo, { agregarAEscena: true });
      gs.registrar('medulaPrision', medulaPrision.grupo, { agregarAEscena: true });
      celDoradas.forEach((cel, i) => gs.registrar(`celDor_${i}`, cel.grupo, { agregarAEscena: true }));
      celCian.forEach((cel, i) => gs.registrar(`celCian_${i}`, cel.grupo, { agregarAEscena: true }));
      anticuerpos.forEach((ant, i) => gs.registrar(`ant_${i}`, ant.grupo, { agregarAEscena: true }));

      c.objetos.celulasWrappers = {
        particulas,
        silueta,
        corazon,
        docLydia,
        docPolicia,
        puente,
        arbol,
        cicatriz,
        helice,
        lupaAdn,
        utero,
        medulaPrision,
        celDoradas,
        celCian,
        anticuerpos,
      };
    },
  });

  gestor.reiniciar(ctx);
  aplicarIluminacionCelulas(ctx, modo);

  const fx = crearFXPantalla(null, { ctx });
  fx.ocultarTodo();

  const editorial = obtenerCapaEditorial(ctx);
  editorial.ocultarTodo();
  editorial.fijarTemaVelo(modo);

  if (ctx?.objetos?.motorCgi25d) ctx.objetos.motorCgi25d.ocultar();

  const activos = ['particulas', ...mostrar];
  gestor.mostrarSolo(activos);

  return {
    gestor,
    fx,
    editorial,
    m: ctx.objetos.celulasWrappers,
  };
}
