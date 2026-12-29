# Mecánica 3D (`@libreria/mecanica3d`)

Carros que se reparan: motor, llanta, humo, fugas, tablero, pintura, herramientas y taller. En metros, suelo en y = 0; el mismo estado da siempre la misma imagen. **No leas el código; basta esta guía.** Sirve en cualquier modo 3D (en Flash: `npm run piezas:reutilizar -- --proyecto=<id> --pieza=piezas_directo/mecanica.js`).

```js
import { crearCarroTaller, crearTaller, crearMotor, crearHumoAveria } from '@libreria/mecanica3d/index.js';
const c = crearCarroTaller({ tipo: 'sedan', color: '#27508c', esquina: 'delanteraDer' }); escena.add(c.grupo, crearTaller().grupo);
c.poner({ carro: { cofre: 1 }, vano: { ventilador: t * 20, motor: { giro: t * 40 } }, llanta: {}, pintura: null }); // en cada fotograma, estado completo
```
`tipo`: `sedan suv deportivo`. Mira a +X; el conductor va en −Z y el lado derecho (+Z) es el que ve la cámara. `carro` es lo de siempre (`piezas3d/GUIA.md`, «Vehículos»). `c.punto('varilla')` da el lugar en el mundo para la cámara, una mano o el humo: `tapaRadiador refrigerante frenos limpia bateriaMas bateriaMenos fusibles varilla tapaAceite filtro correa alternador bujia1 motor rueda gato tuerca1..5`.

## Bajo el cofre (`vano`)
`motor: {…}` · `ventilador` (rad) · niveles `refrigerante frenos limpia` 0..1 (la marca baja está en 0.3 y la alta en 0.78) · se sacan con 0..1: `tapaRadiador bateria filtroAire` · `despiece` 0..1.

## Motor (`crearMotor`, o `vano.motor`)
`poner({ giro, corte, explotar, gases, varilla, correa, filtro, vibra })`. `corte: 1` lo abre por la mitad: pistones, bielas, cigüeñal, válvulas y árbol de levas se mueven juntos, en orden 1-3-4-2. `giro` = radianes: `t * 5` se entiende, `t * 60` es en marcha. Color de cada tiempo: azul admisión, morado compresión, naranja explosión, gris escape; `tiempoDe(cilindro, giro)` da su nombre. `correa: 0` = rota o quitada. Para explicarlo, solo y de frente (cámara en +Z), no dentro del carro.

## Cambiar una llanta (`llanta`)
Todo de 0 a 1. El orden correcto, que el video debe respetar:
1. `pinchada: 1` · 2. `llave: 0, giraLlave: -k` afloja un poco **con la rueda en el suelo** · 3. `gato` 0→1 (hasta 0.22 sube la cabeza; después levanta) · 4. `tuercas` 0→1 salen en estrella · 5. `quitada` 0→1 · 6. `repuesto` 0→1 (`verRepuesto: true` para que ya esté en el suelo) · 7. `tuercas` 1→0 · 8. `gato` 1→0 · 9. aprieta con `llave` 0, 2, 4, 1, 3.
Mantén los valores anteriores mientras avanzas (con el repuesto puesto: `quitada: 1, repuesto: 1`). `esquina`: `delanteraDer delanteraIzq traseraDer traseraIzq`; las de la izquierda se graban desde −Z.

## Señales de avería
- **Humo:** `const h = crearHumoAveria({ tipo: 'vapor', tam: 0.6 }); h.poner(t, { en: c.punto('tapaRadiador'), hacia: [0.1, 0.8, 0], desde: 2, fuerza: 1 })`. `tipo`: `vapor blanco azul negro gris` (`HUMOS[tipo].dice`: lo que suele indicar). Por el escape: `tam: 0.25, hacia: [-0.7, 0.15, 0]`. El blanco y el vapor piden detrás algo oscuro.
- **Fuga:** `crearFuga({ liquido })` con `aceite refrigerante agua frenos transmision gasolina`; `poner(t, { en, desde, cada })`.
- **Tablero:** `crearTableroAvisos()`; `poner({ temperatura: 0.95, rpm, velocidad, testigos: ['temperatura', 'aceite', 'bateria', 'motor', 'llanta', 'frenos'] })`. En vertical, acerca la cámara al centro.

## Pintar (`pintura`)
`{ zona: { centro: [0.35, 0.68, 0.9], radio: 0.34 }, dano, lijado, masilla, fondo, color, barniz, tono }`, cada capa 0..1 y en ese orden, sin bajar las anteriores; avanza de atrás hacia delante. `zona: 'todo'` repinta el carro entero con `tono` (sin daño ni masilla). La zona no sigue a una puerta abierta. Pistola: `crearPistolaPintura` + `crearRocio({ color })` en su `punta`.

## Herramientas y lugar
`crearGatoTijera crearLlaveCruz crearLlaveFija crearMatraca crearDestornillador crearAlicate crearTorre crearTriangulo crearExtintor crearCablesCorriente crearBidonAceite crearRefrigerante crearEmbudo crearBandejaAceite crearCajaHerramientas crearCompresor crearManometro crearPistolaPintura crearTacoLija crearEspatula crearAerosol crearBujia`. Traen `agarre` (dónde va la mano) y `punta` (qué toca), en sus medidas.
`crearTaller({ elevador })` · `crearElevador` (el carro sube con `grupo.position.y = alto - 0.15`) · `crearPilaLlantas`. Mecánico: ficha con `ropa: 'overol'` (`personajes3d/GUIA.md`).

## Antes de escribir el guion
- Estas piezas enseñan, no diagnostican: cada consejo se comprueba con `vc-investigar` (manual del fabricante o autoridad de tránsito). Un mal consejo aquí puede herir a alguien.
- Nunca se dibuja como correcto: abrir el radiador caliente, meterse bajo un carro sostenido solo por el gato, o levantarlo en pendiente o tierra blanda.
- Es un motor de gasolina genérico, de árbol simple. No hay aún: diésel, eléctrico, caja de cambios por dentro, frenos desarmados, suspensión ni moto. No lo prometas sin construirlo.

Banco: `npm run fotos -- --proyecto=_pruebas/mecanica_3d --pagina=banco --fotos="v:motor,v:corte,v:vano,v:quitada"`.
