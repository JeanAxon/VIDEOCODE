import {
  componerBeatPapel2D,
  componerEscenaCine,
  crearEscenarioCine,
  crearPropEstudio,
  crearPersonajeCine,
  crearPresetCamara2D,
  crearSiluetaPrimerPlano,
  aplicarActingObjeto,
  crearTrazoAnimado,
  crearClima2D,
  crearLineasVelocidad2D,
  crearOndaChoque2D,
  crearGloboDialogo2D,
  aplicarLookEstudio2D,
  tramo,
} from '@libreria/papel2d/index.js';
import {
  crearEscenaEditorial2D,
  crearPersonajeEditorial2D,
  crearAutoEditorial2D,
  crearFarolaEditorial2D,
  crearCajeroEditorial2D,
  calcularPlanoPersonaje,
  interpolarCamaraContinua,
  aplicarCamaraContinua,
  aplicarRespiracionCamara,
  aplicarAtmosferaEditorial,
} from '@libreria/editorial2d/index.js';

const ANCLAS = {
  beat_01: { duracion: 4.0, tBomba: 1.8, palabras: [] },
  beat_02: { duracion: 4.0, tBomba: 2.0, palabras: [] },
  beat_03: { duracion: 4.0, tBomba: 1.8, palabras: [] },
  beat_04: { duracion: 4.0, tBomba: 2.0, palabras: [] },
};

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  atmosfera: { emocion: 'calle_atardecer', dof: 'heroe', rayosLuz: true },
  titular: { texto: 'ACABADO DE ESTUDIO 2D', palabraAcento: 'ESTUDIO' },
  bomba: false,
  velos: false,
  subtitulos: false,
  transicion: { entra: null, sale: null },
  camara: crearPresetCamara2D('OTS_CONFRONTACION'),
  construir({ capas, paleta }) {
    const esc = crearEscenarioCine(capas, 'calle_ciudad', { hora: 'tarde', paleta, rotulo: 'AV. CENTRAL' });
    const auto = crearPropEstudio(capas.heroe, 'auto_urbano', { paleta, id: 'b1-auto' });
    const cel = crearPropEstudio(capas.heroe, 'celular_pro', { titulo: 'ALERTA', subtitulo: '$450', paleta, id: 'b1-cel' });
    const trazo = crearTrazoAnimado(capas.heroe, { tipo: 'flechaCurva', x: 350, y: 470, ancho: 200, alto: 70, color: paleta.luzClave, id: 'b1-trazo' });
    const onda = crearOndaChoque2D(capas.heroe, { color: paleta.luzClave, id: 'b1-onda' });
    const fg = crearSiluetaPrimerPlano(capas.frente, { tipo: 'hombro', lado: 'izq', color: paleta.sombraTinte, blurPx: 5 });
    aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 1.0, id: 'b1-look' });
    return { esc, auto, cel, trazo, onda, fg };
  },
  render(o, t) {
    o.esc.actualizar(t);
    o.auto.poner({ x: 250, y: 785, s: 0.92, op: 1 });
    o.auto.girarRuedas(t * 220);
    aplicarActingObjeto(o.cel, t, { tipo: 'aterrizar', tInicio: 0.1, duracion: 0.7, x: 515, y: 560, escala: 0.82 });
    o.trazo.actualizar(tramo(t, 0.6, 1.4));
    o.onda.actualizar(t, 1.8, { x: 515, y: 560 });
  },
});

export const beat02 = componerEscenaCine({
  numero: 2,
  anclas: ANCLAS,
  subtitulos: false,
  planos: [
    {
      id: 'sala',
      desde: 0,
      hasta: 2.0,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'dolly', zoom: [1.0, 1.08] },
      construir({ capas, paleta }) {
        const esc = crearEscenarioCine(capas, 'sala_casa', { paleta });
        const med = crearPersonajeCine(capas.heroe, { id: 'med', rol: 'medico', x: 245, y: 845, escala: 1.25, mirar: 1 });
        const abu = crearPersonajeCine(capas.heroe, { id: 'abu', rol: 'abuelo', x: 495, y: 845, escala: 1.25, mirar: -1 });
        const globo = crearGloboDialogo2D(capas.heroe, { texto: '¡LEE BIEN!', ladoCola: 'izq', fondo: paleta.papel, id: 'b2-globo' });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.9, id: 'b2-look-a' });
        return { esc, med, abu, globo };
      },
      render(o, t) {
        o.esc.actualizar(t);
        o.med.hablar(t, { expresion: 'sorpresa' });
        o.abu.pensar(t, { tInicio: 0.1 });
        o.globo.actualizar(tramo(t, 0.2, 0.6), { x: 295, y: 455 });
      },
    },
    {
      id: 'clinica_alerta',
      desde: 2.0,
      hasta: 4.0,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe' },
      camara: { modo: 'holandes', zoom: [1.04, 1.12] },
      construir({ capas, paleta }) {
        const esc = crearEscenarioCine(capas, 'hospital_clinica', { paleta, sala: 'URGENCIA' });
        const doc = crearPropEstudio(capas.heroe, 'contrato_legal', { titulo: 'PÓLIZA', sello: 'TRAMPA', paleta, id: 'b2-doc' });
        const vel = crearLineasVelocidad2D(capas.frente, { color: paleta.luzClave, id: 'b2-vel' });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 1.0, id: 'b2-look-b' });
        return { esc, doc, vel };
      },
      render(o, t) {
        o.esc.actualizar(t);
        aplicarActingObjeto(o.doc, t, { tipo: 'selloImpacto', tInicio: 0.1, duracion: 0.65, x: 360, y: 580, escala: 1.18 });
        o.vel.actualizar(t, { intensidad: 0.35 });
      },
    },
  ],
});

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  atmosfera: { emocion: 'nocturno_cine', dof: 'heroe' },
  titular: { texto: 'NOCHE + LLUVIA + VÉRTIGO', palabraAcento: 'LLUVIA' },
  bomba: false,
  velos: false,
  subtitulos: false,
  transicion: { entra: null, sale: null },
  camara: crearPresetCamara2D('VERTIGO_GIRO'),
  construir({ capas, paleta }) {
    const esc = crearEscenarioCine(capas, 'carretera_auto', { hora: 'noche', paleta, velocidad: 1.2 });
    const lluvia = crearClima2D(capas.frente, { tipo: 'lluvia', cantidad: 30, id: 'b3-lluvia' });
    const caja = crearPropEstudio(capas.heroe, 'caja_paquete', { etiqueta: 'URGENTE', paleta, id: 'b3-caja' });
    const llave = crearPropEstudio(capas.heroe, 'llave_casa', { paleta, id: 'b3-llave' });
    aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.95, id: 'b3-look' });
    return { esc, lluvia, caja, llave };
  },
  render(o, t) {
    o.esc.actualizar(t);
    o.lluvia.actualizar(t);
    aplicarActingObjeto(o.caja, t, { tipo: 'flotarVivo', x: 245, y: 615, escala: 0.95 });
    aplicarActingObjeto(o.llave, t, { tipo: 'flotarVivo', x: 495, y: 550, escala: 0.9, semilla: 9 });
  },
});

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: '#9ad0eb',
  titular: false,
  bomba: false,
  velos: false,
  subtitulos: false,
  camara: false,
  transicion: { entra: null, sale: null },
  construir({ capas }) {
    const escena = crearEscenaEditorial2D(capas.heroe, { ambiente: 'comercio_dia', sueloY: 975 });
    const farola = crearFarolaEditorial2D(escena.capas.entidades, { x: 86, sueloY: 945, encendida: true });
    const auto = crearAutoEditorial2D(escena.capas.entidades, { x: 320, sueloY: 938, escala: 0.72 });
    const cajero = crearCajeroEditorial2D(escena.capas.entidades, { x: 625, sueloY: 955, escala: 0.85 });
    const doctora = crearPersonajeEditorial2D(escena.capas.entidades, { preset: 'doctora_editorial', x: 225, sueloY: 990, direccion: 1, escala: 0.76 });
    const tecnico = crearPersonajeEditorial2D(escena.capas.entidades, { preset: 'tecnico_editorial', x: 455, sueloY: 990, direccion: -1, escala: 0.76 });
    escena.registrarProp(farola);
    escena.registrarProp(cajero);
    escena.registrarProp(auto);
    escena.registrarPersonaje(doctora);
    escena.registrarPersonaje(tecnico);
    aplicarAtmosferaEditorial(escena.contenedorSvg, { preset: 'atardecer', intensidad: 0.72 });
    const pIni = calcularPlanoPersonaje(doctora, 'plano_general', { x: 360, sueloY: 975 });
    const pFin = calcularPlanoPersonaje(doctora, 'plano_americano', { x: 340, sueloY: 975, direccion: 1 });
    return { escena, doctora, tecnico, auto, pIni, pFin };
  },
  render(o, t, { progreso }) {
    o.doctora.actualizar(t, { accion: 'saludar', expresion: 'alegre', direccion: 1 });
    o.tecnico.actualizar(t, { accion: 'parado', expresion: 'sorpresa', direccion: -1 });
    o.auto.actualizar(t, { velocidad: 0.4 });
    o.escena.actualizar(t, { velocidadSuelo: 0 });
    const cam = aplicarRespiracionCamara(interpolarCamaraContinua(o.pIni, o.pFin, progreso), t);
    aplicarCamaraContinua(o.escena, cam);
  },
});
