// Banco de piezas del video: ?hoja=poses | objetos | lugares. Se mira a tamaño completo antes de animar.
import { precargarFuentes } from '@libreria/laboratorio2d/index.js';
import { DEFS_ESCENA, g, rect } from '@libreria/personajes2d/index.js';
import { DEFS, pon, dePie } from '../utileria/puesta.js';
import { pasoEspaldas, celebraEspaldas, POSES, camisetaColgada } from '../utileria/cuerpo.js';
import { copa, copaHueca, balonOro, trofeoBalon, balonHueco } from '../utileria/trofeos.js';
import { campo, tunel, vestuario, cajon, escalon, cespedArriba, boca } from '../utileria/lugares.js';
import * as R from '../utileria/rotulos.js';

await precargarFuentes('/libreria/fuentes');
const liso = rect(-10, -10, 740, 1300, '#8FA9BC'), oro = campo(640, 'oro');
const c = (t, s, f = liso) => `<figure><svg viewBox="0 0 720 1000">${DEFS_ESCENA}${DEFS}${f}${s}</svg>${t}</figure>`;
const esp = { cara: 'espaldas', tinta: 14 };
const HOJAS = {
  poses: () => [0, 0.125, 0.25, 0.375, 0.5, 0.75].map((f) => c(`paso ${f}`, dePie({ ...esp, equipo: 'madrid', pose: pasoEspaldas(f) }, 360, 960, 0.2)))
    .concat([[0, 0], [0.5, 0], [1, 1], [1, 0]].map(([p, k]) => c(`celebra ${p} ${k}`, dePie({ ...esp, pose: celebraEspaldas(p, k) }, 360, 960, 0.2))))
    .concat([['cruzados', 'madrid', 'seguro'], ['jarras', 'juventus', 'seria'], ['atras', 'madrid', 'seria'], ['cruzados', 'juventus', 'pensativo'], ['cruzados', 'city', 'espejo']].map(([p, e, k]) => c(p, pon({ equipo: e, cara: k, pose: POSES[p](), tinta: 11 }, 360, 230, 0.4)))),
  siluetas: () => ['corto', 'rizado', 'largo', 'rapado'].map((v) => c(v, pon({ cara: 'silueta', variante: v, equipo: 'madrid', pose: 'arriba', tinta: 12, numero: false }, 360, 330, 0.34)))
    .concat([c('10', `<g filter="url(#puContraluz)">${pon({ cara: 'silueta', variante: 'largo', equipo: 'madrid', dorsal: '10', pose: 'arriba', tinta: 12 }, 360, 330, 0.34)}</g>`, campo(640, 'noche'))]),
  objetos: () => [c('copa', g(360, 900, 1.9, copa())), c('hueca', g(360, 900, 1.9, copaHueca(0.5)), oro), c('balon', g(360, 480, 3, balonOro(20))), c('trofeo', g(360, 800, 2, trofeoBalon())), c('balón hueco', g(360, 480, 2.4, balonHueco()), oro),
    ...['madrid', 'juventus', 'city'].map((e) => c(e, g(360, 90, 0.48, camisetaColgada(e)))), c('rótulos', R.quiza(200, 120) + R.paso(540, 120) + R.placa('2018', 200, 300) + R.placa('2022', 540, 300, 1, true) + R.sinPruebas(360, 460) + R.marcador(360, 700, 1, 1)), c('sello', R.selloRumor() + R.marcador(360, 700, 1, 0) + R.dato('2021', 360, 900))],
  lugares: () => [c('noche', '', campo(640, 'noche', 1)), c('oro', '', oro), c('túnel', '', tunel(1)), c('túnel apagado', '', tunel(0)), c('vestuario', '', vestuario([1, 0, 1], (i, x) => g(x, 250, 0.2, camisetaColgada(['madrid', 'city', 'united'][i])))), c('boca', '', boca(oro, true)), c('césped', g(360, 500, 1.2, balonOro()), cespedArriba()), c('podio', escalon(200, 500, 400, '1') + escalon(560, 640, 340, '2', 1), campo(700, 'noche'))],
};
document.body.innerHTML = `<div class="f">${HOJAS[new URLSearchParams(location.search).get('hoja') || 'poses']().join('')}</div>`;
window.__LISTA__ = true;
