# Piezas 3D reutilizables (`@libreria/piezas3d`)

Piezas 3D esculpidas, personajes con IK, ropa, pelo, iluminación y movimientos deterministas probados en los videos del canal. Impórtalos directo sin volver a escribir `malla.js`, `persona.js`, `mano.js`, `cabeza.js`, `ropa.js`, `pelo.js`, `animar.js`, `movimiento.js` ni `luces.js`. **No leas el código completo**; esta guía basta.

```js
import {
  V3, mate, pielSSS, paño, tejido, madera, crearTubo, lienzo, sombraApoyo,
  crearPersona, crearCabeza, crearMano, POSES_MANO, crearGlobo, crearOreja,
  peloEl, peloElla, barbaCerrada, melenaCorta, crearZapato, crearLuces,
  sujetar, AGARRE, manoCon, pellizcar, escribirCon, sujetarTarjeta, espejoAtras,
  palabras, actuar, caminar, viaje, actua, manoEntre, parpadea, habla, golpe, camaraEntre, recorre,
} from '@libreria/piezas3d/index.js';
```

## Módulos incluidos

| Módulo | Qué aporta | Exports principales |
|---|---|---|
| `malla.js` | Primitivas deterministas, materiales PBR y fusión SDF sin costuras | `V3`, `aV3`, `lim`, `suave`, `paso`, `mez`, `gauss`, `azar`, `grano`, `mate`, `pielSSS`, `paño`, `tejido`, `madera`, `metal`, `malla`, `caja`, `bola`, `cilindro`, `crearTubo`, `tubo`, `lienzo`, `sombraApoyo`, `distCadena`, `fundir`, `alisarUnion`, `empalmarNormal` |
| `persona.js` | Personaje adulto 3D completo con IK (de pie o sentado, ropa por capas, cabeza y manos) | `FICHAS_PERSONA` (`el`, `ella`, `amiga`, `vecino`), `crearPersona` |
| `cabeza.js` | Cabeza adulta esculpida en una sola piel con expresiones, ojos y orejas | `CENTRO`, `CARAS`, `OJO`, `BOCA_Y`, `CARA0`, `crearCabeza` |
| `ojo.js` | Globo ocular procedural con shader GLSL de iris (1 o 2 pupilas) | `GLSL_IRIS`, `uniformesIris`, `crearGlobo` |
| `oreja.js` | Oreja esculpida en una sola cáscara | `crearOreja` |
| `pelo.js` | Peinados esculpidos sin casquete liso + barba | `peloEl`, `peloElla`, `barbaCerrada`, `melenaCorta` |
| `ropa.js` | Prendas por capas, arrugas, cuellos, puños, botones, pantalón y lazo | `tela`, `arrugar`, `arrugasTorso`, `boton`, `puñoCamisa`, `puñoTejido`, `cuelloTejido`, `bajo`, `cuelloCamisa`, `tapeta`, `pliegueManga`, `caidaPantalon`, `crearZapatoRopa`, `crearLazo` |
| `mano.js` | Mano articulada de una sola piel (campo SDF + caché por pose + uñas + muñeca) | `POSES_MANO`, `BASE`, `LARGO`, `pielDe`, `crearMano` |
| `mano_fina.js` | Piel continua para primerísimos planos de mano | `crearPielFina` |
| `agarres.js` | Contacto exacto mano–objeto (llaves, botella, vaso, celular, papel, pluma, tarjeta, volante) | `AGARRE`, `sujetar`, `muñecaPara`, `manoCon`, `sujetarLapiz`, `centroPuño`, `conIndice`, `escalaDe`, `PINZA`, `PINZA_CERRADA`, `pellizcar`, `CANTO`, `agarrarCanto`, `escribirCon`, `ofrecerPluma`, `indiceEn`, `TARJETA`, `TARJETA_FRENTE`, `sujetarTarjeta` |
| `zapato.js` | Pie calzado (`'ella'` o `'el'`) con origen en el tobillo | `crearZapato` |
| `espejo.js` | Retrovisor/espejo en tiempo real con cámara reflejada | `espejoAtras` |
| `luces.js` | Presets de iluminación 3D por momento del día (`atardecer`, `manana`, `banco`, `sol`, `noche`, `oscuro`) | `crearLuces` |
| `animar.js` | Coreografía determinista por tiempo y palabras | `palabras(ANCLAS, beat)`, `curva`, `sube`, `gesto`, `pulso`, `onda`, `mezclar`, `actuar`, `caminar`, `viaje` |
| `movimiento.js` | Actuación por claves, manos en arco, boca sincronizada, pluma y objetos | `manoEntre`, `actua`, `parpadea`, `habla(ANCLAS, beat, t)`, `golpe`, `camaraEntre`, `manoQueEscribe`, `levanta`, `deGolpe`, `parado`, `recorre`, `marcoMano`, `pega`, `yema` |

## Poses listas en `POSES_MANO`
`relajada`, `abierta`, `apoyada`, `copa`, `uno`, `dos`, `puño`, `lapiz`, `placa`, `agarre`, `pinza`, `botella`, `vaso`, `celular`, `escribir`, `volante`, `ofrecer`, `pellizco`, `suelta`.

## Uso rápido
- **Personaje completo:** `const p = crearPersona('ella', { color: '#3b4e6b' }); actuar(p, t, claves, { parpadea: [1.4, 4.2] });`
- **Boca sincronizada:** `const abreBoca = habla(ANCLAS, 'beat_01', t);`
- **Tiempos por palabra:** `const w = palabras(ANCLAS, 'beat_01'); const tGiro = w('pero');`
- **Luces:** `const luces = crearLuces(escena); luces.poner('atardecer');`
- **Piezas específicas de otros videos** (carro, cabina, comedor, cajero, etc.): `npm run piezas:inventario -- --estilo=3d` + `npm run piezas:reutilizar`.
