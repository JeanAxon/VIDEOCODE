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
| `persona.js` | Personajes: todos salen de **una sola base por ficha**; lee solo `libreria/personajes3d/GUIA.md` | `crearPersona`, `FICHAS_PERSONA` |
| `cabeza_cine.js` | **La cabeza de los videos nuevos, en todos los modos**: silueta de cine animado, muy expresiva. `ponerCabezaCine(persona, { estilo: 'cine' \| 'comic', forma, peinado })` se la pone a cualquier persona ya hecha; ya viene puesta en `crearPersona` (`cabeza: 'clasica'` es la de antes). Pestañas en todos, más largas en ellas. `gorro` de quirófano y `cubrebocas` van en `rasgos`; el `medico` ya lleva gorro | `FORMAS_CINE` (`corazon cuadrada larga redonda peque`), `crearCabezaCine`, `rasgosDe`, `ponerCabezaCine` |
| `boca_fina.js` | Boca por dentro de `cabeza_cine`: 28 dientes, encías, paladar, campanilla y lengua. Ya va puesta en todos; no se llama aparte | `crearBocaFina` |
| `pelo_cine.js` | Peinados de mechones: `corto lado melena media mono cola trenzas rizos nino` | `crearPeloCine` |
| `acabado_comic.js` | Acabado de cómic impreso (tinta, trama, sombra en planos) para cualquier objeto | `comic` |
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
| `andar.js` | Andar y correr con talón y punta, curvas, escalones y terreno irregular (`suelo: (x, z) => altura`); y vida al estar quieto. En `actuar`, `natural: true` lo activa | `RITMOS`, `andar`, `pasar`, `vida`, `parpadeosVivos`, `vaiven` |
| `rodar.js` | Vehículos sobre terreno irregular: ruedas, cabeceo, ladeo y rebote (`campo3d/GUIA.md`, «Andar y rodar») | `rodar`, `apoyar`, `apoyosDe` |
| `movimiento.js` | Actuación por claves, manos en arco, boca sincronizada, pluma y objetos | `manoEntre`, `actua`, `parpadea`, `habla(ANCLAS, beat, t)`, `golpe`, `camaraEntre`, `manoQueEscribe`, `levanta`, `deGolpe`, `parado`, `recorre`, `marcoMano`, `pega`, `yema` |
| `naturaleza/` | Árboles, flores, pasto, animales con pelo (perro, gato, zorro, conejo, oso) e insectos (hormiga, cucaracha, mariquita, escarabajo, araña, mariposa, abeja, mosca, mosquito, gusano, oruga). Se importa aparte; lee solo `naturaleza/GUIA.md` | `crearArbol`, `crearFlor`, `crearPasto`, `siembra`, `crearAnimal`, `crearInsecto`, `crearFilaInsectos`, `crearViento` |
| `metales.js` | Pintura metalizada, cromo, aluminio, titanio, cristal y goma con reflejos propios; chapas, tubos, alas y piezas de torno ligeras | `pinturaMetal`, `cromo`, `aluminio`, `acero`, `titanio`, `cristal`, `foco`, `reflejos`, `chapa`, `cinta`, `ojal`, `torno`, `cano`, `ala`, `crearArmador`, `discoDeGiro`, `pesoDe` |
| `carro.js` | Sedán, camioneta y deportivo con interior, motor, puertas y cofre que abren | `CARROS`, `crearCarro` |
| `autobus.js` | Autobús urbano de piso bajo por dentro y por fuera: 29 asientos, puertas que abren, pasamanos, puesto del chofer y letrero | `AUTOBUS`, `crearAutobus` |
| `bicicleta.js` | Bicicleta urbana, de paseo (con canasta), de montaña e infantil, a la medida de quien la usa | `BICICLETAS`, `crearBicicleta` |
| `retroexcavadora.js` | Retroexcavadora: cucharón cargador delante, cabina y brazo excavador detrás, con pistones que siguen a los brazos | `RETROEXCAVADORA`, `crearRetroexcavadora` |
| `excavacion.js` | Suelo que se excava: zanja que se abre y montón de tierra que crece | `crearExcavacion` |
| `montar.js` | **Subir personas a un vehículo:** pedalear, montarse, abordar, sentarse, ir de pie, manejar y bajar | `pedalear`, `montarBici`, `subirAutobus`, `bajarAutobus`, `viajarSentado`, `viajarDePie`, `conducir`, `operarBrazo`, `seguir`, `posarEn`, `asirBarra` |
| `avion.js` | Avión comercial y jet privado con turbinas, tren, flaps y timón que se mueven | `AVIONES`, `crearAvion` |
| `helicoptero.js` | Helicóptero con cabina, rotor de cuatro palas y cola carenada | `crearHelicoptero` |

## Vehículos
Miden lo real (1 = 1 m), miran hacia +X y apoyan en y = 0. Pesan entre 19 000 y 39 000 triángulos. `poner()` recibe siempre el estado completo: lo que no se nombra vuelve a su reposo.
- **Carro:** `const c = crearCarro({ tipo: 'suv', color: '#2c4a3e', placa: 'ABC 123' }); c.poner({ avance: metros, direccion: 0.3, puertas: 1, puertasAtras: 0, cofre: 0, faros: 1, frenos: 0, intermitente: 0 });` Las ruedas giran solas con `avance`; al carro lo mueve quien lo usa (`c.grupo.position.x`).
- **Repararlo** (motor detallado, llanta, humo, pintura, herramientas): `libreria/mecanica3d/GUIA.md`.
- **Avión:** `const a = crearAvion({ tipo: 'comercial', nombre: 'NUBE' }); a.poner({ giro: t * 40, velocidad: 1, tren: 0, flaps: 0.4, timon: 0, alerones: 0, luces: 1 });`
- **Helicóptero:** `const h = crearHelicoptero({ color: '#b3171d' }); h.poner({ rotor: t * 30, velocidad: 1, luces: 1, enTierra: false });`
- **Autobús:** `const b = crearAutobus({ color: '#1d6fa5', franja: '#f4f1e8', letrero: 'CENTRO', ruta: '12' }); b.poner({ avance, direccion, puertaDelante: 1, puertaMedio: 0, faros: 1, interior: 1, baja: 0, vaiven: 0 });` La banqueta y las puertas quedan a su derecha (+Z): con la banqueta en z = 6, va en z = 4.64.
- **Bicicleta:** `const c = crearBicicleta({ tipo: 'paseo', para: ana, color: '#58a79b' }); c.poner({ avance, pedaleo, direccion, ladeo, pata: 0, luz: 0 });` `para` ajusta sillín y manillar a esa persona, ya con su escala puesta. Estacionada: `pata: 1`.
- **Retroexcavadora:** cava, carga y se maneja; pesa unos 70 000 triángulos, así que una o dos por escena.
```js
const r = crearRetroexcavadora({ color: '#f0a90c', mugre: 0.35 }); const s = crearExcavacion({ color: '#8a6a48' }); escena.add(r.grupo, s.grupo); // s ya trae el terreno alrededor: no pongas otro suelo
s.trabajo(r, t / 9, { paladas: 4, segundos: 9 }); operarBrazo(leo, r, t); // brazo, zanja, tierra que cae y montón a la vez
r.poner({ avance: metros, cargador: r.cargar(t / 8) }); conducir(leo, r, t); // con el cucharón delantero, mirando al frente
```
  - A mano, todo de 0 a 1: `brazo: { giro: -1..1, pluma, balancin, cucharon, llena }` (pluma 1 = arriba, balancin 1 = estirado, cucharon 1 = recogido) y `cargador: { alto, vuelca: -1..1, llena }` (−1 recoge, 1 vacía). `r.alcanzar(lejos, y, postura)` da el brazo con los dientes en ese punto. Además: `apoyos puertas asiento faros trabajo baliza direccion`.
  - Sin `brazo` queda plegada para circular. Para cavar: máquina quieta, `apoyos: 1`, `asiento: 1`. `excavar(k, { hondo, lado, giro, lejos })`; si cambias `lado`, pásalo también a `crearExcavacion`.
  - Si mueves o giras la máquina, pon igual `s.grupo`. `r.punto('dientes')` da el lugar en el mundo para cámara, polvo o sonido: `dientes cucharon pluma cuchilla cargador cabina escape motor palancas`.
  - **En el campo** no uses `crearExcavacion`: `crearCampo({ excava: true })` abre su propia tierra, y ahí también raspa con el cucharón delantero, deja huellas y deja entrar el riego (`libreria/campo3d/GUIA.md`, «Excavar»). Banco: `_pruebas/retroexcavadora_3d`.
- **Despiece:** `x.explotar(0..1)` separa las piezas; `x.parte('puertaDer')` da una sola. **Luz:** `entorno: 'dia' | 'estudio' | 'atardecer' | 'noche'`, y `x.cambiarEntorno('noche')` en marcha. `x.asientos` dice dónde sentar a cada persona.

## Personas en autobús y bicicleta (`montar.js`)
Primero se mueve y se pone el vehículo; después, cada fotograma, la persona (en metros, con `grupo.scale` ya puesto). `cara` es la de siempre y `mira: [giro, inclinación]` va en radianes (+ = a su izquierda).
```js
montarBici(ana, bici, t, { t0: 1, velocidad: 3.4, via: (m) => [x0 + m, z, 0] }); // de pie → pasa la pierna → pedalea; mueve también la bici
bici.poner({ avance: m }); bici.grupo.position.x = m; pedalear(ana, bici, t, { saluda: 0, mira: [0.3, 0] }); // ya en marcha
const r = subirAutobus(leo, bus, t, { t0: 2, asiento: 'izq1_ventana', acera: 0.16 }); // camina, sube, va por el pasillo y se sienta; r.fin
bajarAutobus(leo, bus, t, { t0: 20, asiento: 'izq1_ventana', puerta: 'medio' });
viajarSentado(eva, bus, t, { asiento: 'der2_ventana' }); viajarDePie(teo, bus, t, { poste: 5 }); conducir(raul, bus, t);
```
- Asientos: `izq1` a `izq7` y `der1` a `der5`, cada uno `_ventana` o `_pasillo`, y `fondo1` a `fondo5`. `izq1` es el de más adelante. Abordar tarda de 7 a 9 s: corta a mitad si hace falta.
- Si el vehículo se mueve después de posar (desenfoque), `seguir(ana)` la lleva sin volver a posarla. En la de paseo la pierna pasa por el hueco; en las otras, por detrás del sillín.
- Ejemplo entero: `proyectos/_pruebas/transporte_ciudad/proyecto.js`; vistas sueltas, en su `banco`.
- Límites: aún no hay bajarse de la bicicleta ni dos personas en una; nadie esquiva a quien ya ocupa el pasillo.

## Poses listas en `POSES_MANO`
`relajada`, `abierta`, `apoyada`, `copa`, `uno`, `dos`, `puño`, `lapiz`, `placa`, `agarre`, `pinza`, `botella`, `vaso`, `celular`, `escribir`, `volante`, `ofrecer`, `pellizco`, `suelta`.

## Uso rápido
- **Personaje completo:** `const p = crearPersona('ella'); actuar(p, t, claves, { parpadea: [1.4, 4.2] });`
- **Boca sincronizada:** `const abreBoca = habla(ANCLAS, 'beat_01', t);`
- **Acercamiento a los dientes:** en la cara, `{ abreBoca: 0.115, ancho: 0.095, arriba: 0.5, dientes: 1, detalle: 1 }` (en Flash 3D, `cara('dentista')`). `detalle: 1` pone los dientes finos solo mientras dure el plano; `encias: 0..1` sube el labio y `lengua: 0..1` la saca. Cámara a `persona.punto('boca')`.
- **Tiempos por palabra:** `const w = palabras(ANCLAS, 'beat_01'); const tGiro = w('pero');`
- **Luces:** `const luces = crearLuces(escena); luces.poner('atardecer');` En videos nuevos, `crearLuces(escena, { relieve: true })` y, con la cámara puesta, `luces.seguir(az)` (grados): sol de lado, poco relleno y contraluz.
- **Que no parezca recién comprado:** `gastar(pieza, { nivel })` una vez, ya montada: brillo desigual, cantos gastados y polvo; 1 casa cuidada, 1.5 transporte o taller. De personas y animales solo toca la ropa. En Flash 3D lo pone `VIDEO.foto`.
- **Piezas específicas de otros videos** (carro, cabina, comedor, cajero, etc.): `npm run piezas:inventario -- --buscar=<x> --estilo=3d` + `npm run piezas:reutilizar`.
- **Que las personas actúen** (caminar, señalar, agarrar, cargar) en cualquier modo: `libreria/actuacion3d/GUIA.md`.
