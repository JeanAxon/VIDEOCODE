import fs from 'node:fs';
const base = JSON.parse(fs.readFileSync(new URL('../prueba_modo_auto/guion' + '.json', import.meta.url)));
const { beats: _, ...cab } = base;
cab.musica = { ...cab.musica, pista: 'fondo_casita_v1', archivo: 'libreria/audio/musica/fondo_casita_v1.wav', volumenDb: -16 };
const s = (nombre, enSeg, volumenDb = -12) => ({ nombre: `banco_ampliado/${nombre}`, enSeg, volumenDb, clase: 'ui', sinRotar: true });
const L = [
  ['Anoche ella le dijo: yo cociné, así que los platos son tuyos.', .12, [s('golpe_seco_01', .05), s('cubiertos_01', .9)]],
  ['Y él contestó que en esta casa los platos siempre los lava él.', .2, []],
  ['Aquí viene el problema: casi todos creemos que hacemos más de lo que el otro ve.', .25, []],
  ['En una encuesta a tres mil personas en pareja, la mitad de las mujeres dijo que los platos los lava ella.', .15, []],
  ['Cuando les preguntaron a los hombres, solo uno de cada tres estuvo de acuerdo.', .25, [s('error_negado_01', 2.4, -16)]],
  ['Además, casi uno de cada cuatro hombres dijo: en mi casa lavo yo.', .15, []],
  ['¿Y las mujeres? Apenas una de cada siete dijo que lava él.', .2, []],
  ['O hay alguien lavando platos invisibles, o alguien no está contando bien.', .3, []],
  ['Ella saca la cuenta: cocinó cinco noches esta semana.', .12, []],
  ['Él responde muy serio que también sacó la basura.', .12, []],
  ['La basura se saca en un minuto.', .25, [s('golpe_seco_02', 1.5)]],
  ['Pero ella tampoco sale limpia: usó tres ollas para hacer un huevo.', .3, [s('metal_golpe_01', 2.2, -16)]],
  ['Y esto no es un chiste. Un estudio vio que cuando ella lava casi sola, la pareja discute más.', .3, []],
  ['Mientras deciden quién tiene razón, los platos siguen ahí.', .15, [s('cubiertos_02', 1.8)]],
  ['Para mí, el que cocina ensucia con cuidado, y el que comió, lava.', .25, []],
  ['Mándaselo a quien dejó el plato en el fregadero, y pregúntale a quién le toca hoy.', .8, [s('campana_mostrador_01', 3.2, -16)]],
];
const beats = L.map(([texto, pausa, sfx], i) => ({ id: `beat_${String(i + 1).padStart(2, '0')}`, titularSugerido: 'PLATOS', texto, pausaPreSeg: 0, pausaPostSeg: pausa, sfx }));
fs.writeFileSync(new URL('./guion' + '.json', import.meta.url), JSON.stringify({ ...cab, beats }, null, 2) + '\n');
console.log(beats.length, 'partes,', L.map((x) => x[0]).join(' ').split(' ').length, 'palabras');
