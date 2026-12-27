# Dirección — desenchufas_tus_aparatos_todos (Estudio 3D)

**Metáfora maestra:** la luz se ve correr por los cables: un **hilo verde** son centavos y un **chorro coral** es dinero de verdad. Toda la noche ella persigue el hilo mientras el chorro le pasa por detrás.

**Recorrido, sin saltos:** enchufe junto a la mesita → mesita con el recibo → medidor, al otro lado de esa pared → la moneda rueda hasta el mueble del televisor → la caja y la consola de su repisa → la casa entera → aire, calefactor y calentador → enchufe del calefactor → vuelta al televisor antes de la tormenta → regleta → cocina → mesita del principio.

## Enfoque propio
- **Frente a `lavar_el_pollo` y `cuenta_congelada_definitivo`:** según el inventario de piezas, aquellos se cuentan con personas, papeles y lugares separados (cocina; banco y casa). Aquí la historia la lleva **lo que corre por los cables**, a la altura del zócalo y dentro de una sola casa abierta por delante. De la persona se ven sobre todo las manos. (Comparado con el inventario; no se abrieron sus storyboards.)
- **Gancho, incredulidad:** la mano arranca el cargador en el primer medio segundo y solo se apaga un hilito. Plano detalle.
- **Giro (partes 5 y 7), sorpresa:** aprieta el botón, la caja se apaga por fuera y su chorro no cambia. Después la cámara retrocede y aparece la casa entera.
- **Cierre, alivio con humor:** la mano va otra vez al cargador, se detiene y lo deja en paz. Plano igual al primero.

## La casa (un solo decorado, medidas en metros)
Corte frontal de dos plantas, sin pared delantera: 5,4 de ancho, 2,5 por planta, tejado de 1,2. Suelo de abajo en y = 0; el de arriba en y = 2,62. Origen x = 0 en el centro del mueble del televisor.

| Lugar | x | Contenido, siempre en el mismo sitio |
|---|---|---|
| Exterior izquierdo | menos de -2,85 | Medidor en la fachada, centro a 1,45 de alto; tubo que entra en la pared |
| Sala (abajo) | -2,7 a 0,7 | Enchufe A (-2,30; alto 0,35) · mesita y lámpara (-1,75) · ventana (-1,20) · enchufe B (-0,85; alto 0,35) · mueble y televisor (0) · aire sobre el televisor (0; alto 2,15) · puf delante de la mesita |
| Cocina (abajo) | 0,82 a 2,7 | Refrigerador (2,0) y suelo libre delante |
| Recámara (arriba) | -2,7 a 0,7 | Calefactor (-0,4) y su enchufe C (-0,95; alto 0,35); cama sencilla al fondo |
| Lavadero (arriba) | 0,82 a 2,7 | Calentador de agua (1,8) |

- La cámara va siempre por delante de la casa, y la pared exterior queda a la izquierda. Pasa de sala a medidor cruzando el canto de la pared.
- De noche, con lámpara encendida: sombras azules legibles, nunca negras. El hilo y el chorro se ven sin apagar la escena.

## Reglas de imagen
1. **Verde** `#4FB286` solo para el hilo y las cifras de centavos. **Coral** `#E8553A` solo para el chorro, «$30», «×20» y «40 %». El resto de rótulos, en `#2B2420` sobre `#FFF8EA`. Pilotos en blanco; billetes en crema y azul grisáceo; calor en ámbar; consola en ámbar porque su gasto no está medido.
2. **Tamaños honestos:** el chorro del decodificador tiene 20 veces la sección del hilo del televisor (4,5 veces su grosor). Un billete es un dólar: televisor 1, decodificador 30, recibo 100. Todos los billetes miden igual.
3. El flujo va siempre pegado a su cable y corre hacia el aparato. Si se saca la clavija, se apaga desde el enchufe.
4. **Agarres:** al desenchufar bien, los dedos sujetan la clavija. Solo en la parte 9 se tira del cable.
5. Rótulo arriba, protagonista en el centro y subtítulo abajo. Un rótulo a la vez, de 5 palabras como máximo.
6. Cortes solo con motivo: misma mano, mismo objeto o el flujo que se sigue.
7. **Persona:** `ella` de `crearPersona`, bata lisa y la misma ropa siempre. Cuerpo entero solo en 1, 10 y 13. En 1 y 13 va **sentada en el puf con el torso inclinado**: la librería da pose sentada y de pie, no en cuclillas. En los demás planos se ve la mano con su manga, entrando desde el borde del cuadro.

## Alternativas
| Frase | Idea A | Idea B | Idea C | Elegida y por qué |
|---|---|---|---|---|
| "Desenchufar el cargador cada noche casi no te ahorra luz" | la casa se queda a oscuras | la mano arranca el cargador y se apaga un hilito | un recibo que no baja | B: acción física desde el primer instante y se ve lo poco que se corta |
| "el medidor sigue corriendo" | un contador digital | cruzar la pared y ver el disco girar igual | ella mira el medidor | B: causa y efecto en un solo movimiento |
| "puede consumir veinte veces más aunque esté apagado" | dos barras | una balanza | hilo y chorro en dos cables vecinos; el botón no cambia nada | C: se compara sin leer y trae la sorpresa |
| "cerca del cuarenta por ciento de la luz" | gráfico circular | el recibo teñido | de un fajo de 100 billetes se apartan 40 | C: la misma unidad que en las partes 4 y 6 |
| "Mándaselo a quien en tu familia desenchufa todo" | flecha gigante | una familia en el sofá | deja el cargador puesto, conecta el celular y manda este video | C: el cargador por fin sirve para algo |

## Piezas
**Ya existen, no se modelan:** enchufe doble, cargador con cable, mesita, lámpara, ventana y monedas (`muestras/estudio/proyecto.js` del proyecto) · persona, manos y agarres (`@libreria/piezas3d`) · billetes y celular (`cuenta_congelada_definitivo/papeles.js`) · refrigerador (`lavar_el_pollo/refri.js`; quitar los papeles de la puerta).

**Nuevas (14):**

| # | Pieza | Medidas (m) | Rasgos que la hacen reconocible | Partes |
|---|---|---|---|---|
| 1 | `casa` | 5,4 × 6,3 × 3 | Corte con canto de pared visible, forjado, tejado a dos aguas con tejas, zócalo, ventanas; puf de 0,42 de alto | todas |
| 2 | `clavija` y su cable | cuerpo 0,03 × 0,025 × 0,04 | Dos patas planas metálicas, cuello estriado, cable que apoya en el suelo | 4, 5, 9, 10, 11 |
| 3 | `flujo` | hilo de 4 mm; chorro de 18 mm | Funda de luz pegada al cable, con pulsos que avanzan; color, grosor y corte por parámetro | 1 a 6, 8 a 13 |
| 4 | `recibo` | 0,21 × 0,28 | Papel con doblez, rayo, barras de consumo, «TOTAL $100» grande; sin marca ni país | 2, 3, 7, 8, 12 |
| 5 | `medidor` | 0,18 de diámetro, 0,16 de fondo | Cúpula de vidrio, aro metálico, cinco cifras y disco horizontal con marca negra que gira | 3, 7 |
| 6 | `televisor` y mueble | 1,11 × 0,64; mueble 1,30 × 0,45 × 0,40 | Marco fino, pie, reflejo de la lámpara y piloto blanco; mueble con repisa abierta | 4 a 8, 10 a 12 |
| 7 | `decodificador` | 0,30 × 0,05 × 0,21 | Caja negra con ranuras, frontal brillante, hora en blanco, botón redondo y piloto | 5, 6, 10, 11 |
| 8 | `consola` | 0,30 × 0,07 × 0,24 | Consola antigua gris con ranura de disco, dos puertos y mando con cable; diseño propio | 5, 6, 11 |
| 9 | `aire` | 0,85 × 0,29 × 0,20 | Equipo de pared blanco, lama que se abre, rejilla superior, piloto; cintas de aire azul | 7, 8, 12 |
| 10 | `calefactor` | 0,50 × 0,60 × 0,15 | Radiador de aceite: 9 aletas, perilla, ruedas y cable; aire ámbar encima | 7, 8, 9 |
| 11 | `calentador` | 0,48 de diámetro × 1,30 | Tanque blanco vertical, dos tubos de cobre arriba, termostato, válvula y patas | 7, 8 |
| 12 | `reloj` de mesa | 0,14 de diámetro | Esfera clara, dos agujas gruesas y pies | 6 |
| 13 | `regleta` | 0,32 × 0,055 × 0,04 | Cinco tomas, interruptor basculante con luz blanca y cable propio | 11 |
| 14 | `maleta` | 0,42 × 0,62 × 0,25 | Rígida, estrías, asa extraíble y cuatro ruedas | 10 |

**Para `piezas.json`:** `recibo`, `medidor`, `televisor`, `decodificador`, `aire`, `calefactor`, `calentador`, `regleta`.

## Reparto por tandas
| Tanda | Partes | Construye |
|---|---|---|
| 1 | 1 a 4 | **Todas las comunes:** `casa`, `clavija`, `flujo`, `recibo`, `medidor`, `televisor`, `decodificador`, `consola`, `aire`, `calefactor`. Además prepara persona y manga, enchufe, cargador, mesita, lámpara, monedas, billetes, celular y refrigerador |
| 2 | 5 a 8 | `calentador`, `reloj` |
| 3 | 9 a 13 | `regleta`, `maleta`; nubes, relámpago y los 100 cargadores repetidos (copias del existente) |

La tanda 1 es la más pesada: conviene dividirla en un agente de piezas y otro de escenas. Las tandas 2 y 3 empiezan con las comunes ya aprobadas. Los 100 billetes y los 100 cargadores se dibujan como copias (`InstancedMesh`), y la casa entera solo se muestra en 7, 8 y 12.

## Riesgos que hay que mirar
- **Parte 9:** calor, marca oscura y un hilo de humo. Sin llamas.
- **Parte 10:** la última clavija sale en «Desconectar». El relámpago solo aparece en «picos», con todo ya fuera y las manos lejos. La parte 11 empieza con la tormenta pasada.
- **Parte 11:** en la regleta van solo decodificador y consola, nunca aire, calefactor ni refrigerador.
- **Parte 8:** aire y calefactor no trabajan a la vez; se enciende uno, se apaga y sigue el otro.
- **Parte 12:** los 100 cargadores juntos son una cinta verde de sección menor (55 % o menos) que el chorro del refrigerador.

## Crítica visual
Mirado en `ver_beats.png` y en fotos antes y después de cada cambio.

| Beat | Qué se veía mal | Corrección |
|---|---|---|
| 3, 5, 8, 9 y 11 | El chorro parecía una manguera naranja: opaco, muy grueso y afilado en las puntas | Funda de luz translúcida con el cable a la vista, 26 % más fina y desvanecida en las puntas (sigue 20 a 1 con el hilo) |
| 2 | La manga tapaba media pantalla y la mano, la moneda | El brazo entra por la izquierda con la muñeca recta; cámara más atrás: caben mano, moneda y recibo |
| 8 | Entre aparatos la cámara solo veía pared y el aire salía cortado | Una toma por aparato, con corte en su palabra; el calefactor cabe entero con su enchufe |
| 10 | Seis tomas en 8,7 s: iba y venía entre ella y el enchufe | Una sola toma: ella entra, asoma el enchufe conectado y suelta la maleta |
| 11 | Al final, regleta y consola cortadas | Vista en diagonal desde la izquierda: regleta, caja, consola y televisor en un cuadro |
| 13 | Mano doblada y sin brazo; vuelta al inicio con otro corte | Mano recta con su puño; el cierre viaja sin corte del celular al enchufe |
| 3 y 7 | La cúpula del medidor asomaba fuera del aro | Cámara casi de frente al medidor |
