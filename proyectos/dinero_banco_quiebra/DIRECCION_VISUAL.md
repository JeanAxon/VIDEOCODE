# Dirección visual v2 — `dinero_banco_quiebra`

> Reemplaza la v1 (letreros de texto en primer plano, rechazada por el autor). Principios de `reglas/DIRECCION_2D_EDITORIAL.md` §1–2 adaptados al rig editorial 2D: **una idea por beat, metáfora-objeto que se mueve, personaje + escena + un dato, golpes visuales en `tBomba`, movimiento con significado, sistema por actos** (parque / calle / casa). Nada de tarjetas de texto flotantes: todo prop es un objeto físico anclado al suelo o a la mesa, con su `zSuelo` para el Y-sort. Cifras: solo `$12.000` ficticio etiquetado y `$32.000` verificado en `fuentes.md`.

## Tabla por beat (prop principal → acción → plano)

| # | Beat | Metáfora / prop | Acción y cámara |
|---|---|---|---|
| 01 | Gancho | Mini-banco (izq.) vs. colchón con monedas (der.) | Chica camina al centro y mira alterno a cada lado; plano general → medio |
| 02 | Giro | Mini-banco protegido por escudo + lluvia de monedas sobre el escudo | Hombre entra caminando; el escudo se planta en `tBomba`; plano americano |
| 03 | Ejemplo | Tarjeta de cuenta `$12.000` ficticio apoyada junto a la banca | Niño saluda presentando la tarjeta; plano americano |
| 04 | Noticia | Periódico de pie «CIERRA EL BANCO» | Chica + perro caminan hacia el periódico; barrido tronco al salir |
| 05 | Fila | Marcas de fila en el suelo + cajero «SIN RED» ya en el mundo calle | Fila diagonal ordenada (niño→chica→hombre, `sueloY` distinto); plano americano |
| 06 | Congelado | Frasco con monedas bajo bloque de hielo | Niño sorprendido mira el frasco; rack focus suave |
| 07 | Mito | Frasco roto con monedas grises (sin escudo) | Hombre: plano medio → primer plano, fondo desenfocado |
| 08 | Seguro | Escudo sobre poste «$32.000» frente a la fachada del banco | Chica señala el escudo; plano medio |
| 09 | No cubre | Frasco protegido (izq.) vs. gráfico de inversión cayendo (der.) | Chica + niño comparan; plano medio |
| 10 | Plazos | Reloj de pared andando + calendario de hoja que pasa | Niño mira el reloj; plano americano |
| 11 | Feriado | Calendario gigante «MARZO 1999 · 8» | Hombre testigo en plano americano |
| 12 | Pregunta | Globo con «?» sobre poste, perro sentado | Mirada a cámara; barrido de poste al salir |
| 13 | Casa divide | Mini-banco vs. colchón sobre la mesa | Chica sentada vs. hombre parado debatiendo; plano medio |
| 14 | Colchón falla | Colchón en la mesa + gráfico de inflación cayendo + bolsa de botín en el suelo | Hombre parado argumenta; plano medio |
| 15 | A favor del banco | Huella digital, pila de monedas y escudo mini sobre la mesa | Niño saluda rompiendo la tensión; americano → medio |
| 16 | Concentrar | Frasco único con grieta al centro de la mesa | Los tres + perro en plano general |
| 17 | Checklist 1 | Carpeta de papeles en la mesa + lista con checks en atril | Chica sentada revisa; plano medio |
| 18 | Checklist 2 | Dos mini-bancos en la mesa con lluvia de monedas entre ambos | Niño reparte (gesto); plano general |
| 19 | Checklist 3 | Lista con checks que aparecen uno a uno en atril | Niño señala la lista; la atmósfera cálida se intensifica |
| 20 | Pánico | Marcas de fila en el parque + megáfono con ondas | Fila corta caminando; plano general → americano |
| 21 | Qué hacer | Carpeta de documentos en manos del hombre | Paso decidido; plano medio |
| 22 | Comparativa | Balanza banco/colchón equilibrándose | Chica + perro caminan hacia la balanza; plano medio |
| 23 | Mitos | Tarjeta de saldo ficticio + mini-banco restaurado | Rack focus breve a la tarjeta; plano americano |
| 24 | Cierre | Lista guardada (atril) + mini-banco al fondo, loop al beat 1 | Niño saluda a cámara; plano general → medio |

## Reglas de montaje v2

- Props en `escena.capas.entidades` con `registrarProp` y `zSuelo` propio; los props de un beat se apagan (opacidad 0) al construir el siguiente del mismo mundo.
- Entrada del prop con escala en su ancla coincidiendo con `tBomba`; vida continua después (monedas caen, agujas giran, checks aparecen, balanza se balancea).
- Fila siempre diagonal con `x`/`sueloY` distintos por personaje; nadie comparte suelo.
- Texto solo dentro de los props (tarjeta, escudo, calendario, periódico); nada de letreros de frase completa.
