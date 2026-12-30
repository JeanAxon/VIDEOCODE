# Casa habitable 3D (`@libreria/casa3d`)

Una casa de un piso, amueblada, donde las personas viven: sala, cocina con comedor, dos dormitorios, baño, lavadero, pasillo, jardín y patio. En metros, suelo en `y = 0`, frente a +z. **No leas el código**; esta guía basta.

```js
import { crearCasa } from '@libreria/casa3d/index.js';

const casa = pieza(crearCasa({ tema: 'calida', estudio: true })); // Flash 3D o `A.pieza`. Con `crearAmbienteCiudad`: sin `estudio` y escena.add(casa.grupo)

// en cada fotograma, dentro del plano:
casa.centrar('cocina').poner({ hora: 'dia', t, refri: 0.6 * Math.min(1, u), tv: 1 }); // 1. el cuarto, bajo la luz; estado completo: lo que no nombras está cerrado o apagado
const s = casa.sitio('refri');                                       // 2. dónde se pone la persona
gente(ana, u, [{ en: s.en, giro: s.giro, inclina: s.inclina, baja: s.baja,
  [`mano${s.mano}`]: asir(ana, s.mano, casa.punto('refri'), { giro: s.giro }) }]);  // 3. su mano sigue el tirador mientras la puerta se abre
acercar(u, enc(ana, 'medio', { az: 25 }));
casa.ver(CA(), ana);                                                 // 4. al final: aparta el muro o mueble que tape y alumbra ese cuarto
```

`CA()` es la cámara de Flash; en otro modo, la tuya de Three.js. En `mundo({ ver: [ana, casa] })` hay que nombrar la casa. Si la cámara se mueve en el plano, pasa todos sus puntos, `casa.ver([[x, y, z], …], ana)`, para que nada aparezca ni desaparezca a mitad.

## Crear
`tema`: `calida` `moderna` `barrio` · `colores: { sofa, fachada, dormitorio, acento… }` cambia los que nombres · `techo`: `plano` `tejas` · `jardin: false` · `luces: false` · `estudio: true` (con las luces de Flash: paredes y techo no las tapan; `centrar(cuarto o sitio)` en cada plano, porque solo alumbran 2,4 m alrededor del centro; sin él donde el sol es de verdad). No repitas tema y colores de un video a otro.

## Qué se abre y se enciende (`poner`, de 0 a 1)
- **Puertas:** `puerta_entrada puerta_patio puerta_dormitorio puerta_dormitorio2 puerta_bano puerta_lavadero puerta_reja`.
- **Cocina:** `refri congelador alacena cajon horno hornilla llaveCocina`. **Baño:** `llaveLavabo llaveDucha mampara inodoro` (tapa). **Lavadero:** `lavadora girando` (radianes) `llavePileta`.
- **Dormitorios:** `closet closet2 tocador laptop`, `cobija: [1, 0]` (bulto bajo la colcha de cada lado) y `cobija2`. **Sala:** `tv`.
- **Sillas:** `silla1` a `silla4` y `sillaEstudio`: 1 las aparta. Para comer o escribir, `0.35`.
- `cortinas` (1 abiertas) · `lamparas`: 0 a 1, o `{ sala: 1 }`; solas se encienden al atardecer y de noche · `hora`: `dia atardecer noche`.

## Sitios (`casa.sitio(nombre)`)
- **Sentarse** (`sienta(p, u, { ...casa.sitio('sofa') })`): `sofa sofa_izquierda sofa_derecha sillon silla1..4 escritorio inodoro cama cama2`.
- **Acostarse** (`acostado(p, u, { ...casa.sitio('cama_acostado'), postura: 'arriba' })`): `cama_acostado cama_acostado2 cama2_acostado`. Con `cobija` queda tapado.
- **De pie, con algo que tocar:** `tv librero fregadero encimera estufa horno alacena refri lavabo ducha closet closet2 tocador librero2 lavadora pileta`. `sitio()` da también qué toca (`agarra`), con qué mano (`mano`) y cuánto se dobla (`inclina`, `baja`). Una puerta se acompaña con la mano hasta 0,7 (la lavadora, hasta 0,5); de ahí a 1, que la suelte. En `fregadero`, `lavabo` y `pileta` toca el agua: pon las dos manos, a 3 cm de `casa.punto('aguaCocina')` (`aguaLavabo`, `aguaPileta`). Para la llave: `casa.sitio('fregadero', 'llaveCocina')`.

## Caminar (`casa.ruta(de, a)`)
`camina(ana, u, { ...casa.ruta('calle', 'fregadero'), ritmo: 'normal' })` rodea muebles y cruza las puertas de frente. Entre cualquier sitio, cuarto (`sala cocina comedor pasillo dormitorio dormitorio2 bano lavadero`), `calle`, `porche` o `patio`. `ruta().puertas` dice cuáles hay que abrir: ábrelas en `poner`. Termina delante del asiento: el siguiente plano empieza con `sienta`. Para una silla, apártala (`silla2: 1`) antes de llegar.

## Cámara
- **Desde fuera, no llames a `ver`:** la fachada sale entera, con sus cuartos tras las ventanas. `ver` es para mirar a alguien que está dentro.
- Dentro, `fov` 50 a 62 y altura de 1,3 a 1,6 m. `casa.centro('cocina')` da un punto para apuntar.
- **Casa abierta vista desde arriba:** `casa.ver(camara, mira, { maqueta: true })` quita el techo. Sirve para enseñar varios cuartos o a varias personas a la vez.
- Con `crearAmbienteCiudad`, por dentro usa `amb.seguir(camara, { alcance: 13 })`: más metros dan sombras borrosas.

## En la ciudad
```js
const ciudad = crearCiudad({ casas: true, semilla: 4 }); ciudad.grupo.position.y = -0.17; // la acera queda en y = 0, como el suelo de la casa
const casa = ciudad.solar.poner(crearCasa({ tema: 'barrio' }));                          // un barrio de casas, con la tuya en medio
```
`sitio`, `punto` y `ruta` ya responden en el lugar donde esté la casa, aunque la gires. Las vecinas son solo fachada.

## Límites
- Un piso, sin escaleras: así `gente`, `sienta` y `camina` funcionan en toda la casa.
- **La mesa del comedor** está en `[-2.35, -2.1]` de la casa, mide 1,45 × 0,86 y su tabla queda a 0,74 m. Lleva un frutero en el centro (radio 0,17): lo que pongas encima, a 0,2 m o más de él. Para centrar la luz en ella: `casa.centrar('silla1')` (el comedor es parte de `cocina`).
- Sus sillas quedan a z = -1,36 (lado de la sala) y z = -2,84 (lado de la cocina): una cámara desde la sala las ve delante. Pásala por x = -1,5 o más, a 1,3 m de alto, o quita las que estorben: `casa.muebles.silla2.visible = false` después de `casa.ver`. Si algo choca de verdad con la mesa: `casa.muebles.mesa`.
- El espejo refleja de verdad (dibuja el cuarto dos veces): solo trabaja cuando se mira el baño o el dormitorio.
- Mueble, medida o sitio nuevo: `planta.js`, y su dibujo en `muebles.js` (así sale también suelto en `libreria/objetos3d`). Después, `npm run probar:casa` (0 fallos) y `npm run fotos -- --proyecto=_pruebas/casa_3d --pagina=banco --fotos="v:p_mesa,v:cocina"`.
