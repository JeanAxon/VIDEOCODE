# AVANCE — policoria_dos_pupilas

## Decisiones del dueño
- 2026-12-23 · Guion: ante la versión de 18 escenas (~147 s) respondió «Acórtalo». Propuesta aceptada: quitar las escenas 9, 12, 14 y 15 (~115 s) y sumar a la 13 una frase corta que diga que a otras personas sí les causa deslumbramiento o imagen doble.
- 2026-12-23 · Guion corto (14 escenas, ~114 s): respondió «Leído y aprobado» tras pedírsele la lectura en voz alta.
- 2026-12-23 · Estilo: eligió «El niño en 3D» entre tres muestras (la recomendada era «Ojo gigante»). Sin cambios pedidos.
- 2026-12-23 · Storyboard: «Aprobado», con un cambio propuesto por el coordinador: en la escena 11 el niño ve siempre un solo avión, porque la voz dice que no veía doble.
- 2026-12-23 · Primeros fotogramas: «Aprobado, corrige». Aprueba la dirección con la lista de correcciones que se le mostró (abajo).
- 2026-12-23 · Voz: «si suena bien el audio», tras pedírsele revisar «policoria» (7) y «al oculista si una» (13). La voz queda aprobada, sin cambios.
- 2026-12-23 · Escenas animadas: «Apruebo, corrige», mirando `ver_beats.png` (fotogramas, no movimiento). Aprueba las escenas con los arreglos de abajo y cuatro cambios frente al storyboard: 6, la cámara se acerca en «Destápalo» y se para antes de que cambie la pupila; 7, el médico a la derecha; 14, el envío visto desde los ojos del papá; subtítulos con contorno oscuro.
- 2026-12-23 · Mezcla con efectos (`mezcla_pro.wav`): «Suena bien», tras ver la hoja de los cinco arreglos. Da paso al render en Colab con los controles en verde.
- 2026-12-23 · Video final: «Apruebo el video». Da paso a preparar la publicación (textos, portada y versiones), sin publicar.

## Arreglos aprobados de las escenas animadas
- 14: papá reflejado reconocible (no silueta); chat con contenido en «Mándale esto»; el subtítulo no pisa la boca.
- 3: el subtítulo no roza la boca.
- 7: el niño no tapa al papá; ojos del niño bien abiertos mientras se lee «Policoria verdadera».
- 12: el subtítulo no cae sobre las letras del cartel.
- 10: la mano de la tijera entera en cuadro. 11: el avión con aire en el plano cercano.
- Tono de piel del papá igual en la 7 y la 11 que en las demás.

## Segunda ronda de arreglos aprobada
- 2026-12-23 · El dueño respondió «Corrige los cinco» (puntos de la crítica visual, antes del render):
- 12: en «menos vista» las filas pequeñas del cartel se ven borrosas, no nítidas.
- 9: la persona del ojo gris no se confunde con el papá (otra ropa y otro peinado).
- 1: las dos pupilas bien visibles en «en el mismo ojo»; el párpado no las tapa.
- 13: en «distinta» se ve también el otro ojo, para comparar.
- 10: en «A otras» el centro no queda vacío y el rótulo «De nacimiento» ya se ha ido.

## Correcciones aprobadas de los fotogramas
- Tono de piel igual en todo el video (niño: 7 más oscuro; papá: cambia entre 4, 6 y 12).
- 1: el título no pisa el pelo. Subtítulos sin rozar el avión ni las manos en ninguna escena.
- 3: pupilas más visibles y oreja del papá bien recortada.
- 4: rayo de luz con volumen, no una mancha plana.
- 6: cambio de pupila algo más marcado, sin contradecir «un poco».
- 7: el brazo del médico no cruza por delante del niño.
- 8: el celular a un lado, sin tapar la cara.
- 9: el cordón se insinúa desde el inicio.
- 10: telas sin encimarse y sin tanta mesa vacía.
- 11: avión completo en cuadro.
- 12: mano proporcionada al ojo que tapa.
- 14: papá reflejado reconocible.

## Cierre
- 2026-12-23 · `npm run cerrar` completo en verde: MP4 de 105,4 s, 1080×1920, estética 74/100, −14,2 LUFS, Colab apagado. Sin publicar.
- Detalles menores que quedan: 1, «DOS PUPILAS» pegado a la boca en el primer segundo; 9, subtítulo muy cerca de la boca; 6, tramo con poco cambio.

## Pendiente del dueño
- Aprobar los textos y la portada antes de publicar. Publica el dueño.
- Truco del espejo (escena 6): se le pidió probarlo; no ha dicho si lo hizo.

## Defectos vistos en la muestra elegida (para dirección y escenas)
- Los dedos del guante del médico parecen aros apilados.
- El párpado inferior del niño queda algo marcado.
- El iris de dibujo muestra poco detalle del músculo: hacen falta primeros planos donde se entienda el anillo.

## Estado de las escenas
Se construyen con `utileria/montaje.js` (planos por palabra) y `utileria/animar.js` (poses por clave). Cada beat se comprueba mirando fotogramas intermedios.
- Tanda 1 (beats 01 a 06): animados, mirados y comprobados.
- Tanda 2 (beats 07 a 12): animados, mirados y comprobados.
- Tanda 3 (beats 13 y 14): animados, mirados y comprobados.
- Efectos: 37 ligados a palabras; voz y texto sin cambios. Nadie ha escuchado la mezcla.
- Arreglos aprobados (2026-12-23): hechos los de 3, 7, 10, 11, 12 y 14, el tono del papá en 7 y 11, y el recorte de pelo alrededor de su oreja, que cambia en todas las escenas donde sale. El papá reflejado es el mismo personaje (`utileria/reflejo_papa.js`). Antes y después en `salida/policoria_dos_pupilas/arreglos.png`. Falta que el dueño los vea.
- Repetidos tras los arreglos y en verde: pre:vuelo, ritmo (tramo máximo 2 s), auditar:visual, contraste (mínimo 3,09:1) y ver:beats de los 14. El preview y el QA de abajo son anteriores a los arreglos.
- Compuertas en verde: pre:vuelo, ritmo, auditar:visual (14 rótulos, 38 rostros, 20 apoyos), contraste, ver:beats, preview y QA (4 avisos: beats sin efecto al inicio).
- Segunda ronda (los cinco, 2026-12-23), los cinco defectos existían en movimiento:
  - 01: hecho. El parpadeo pasa a «encuentran»; las dos pupilas quedan a la vista de «dos» al final.
  - 09: hecho. La persona del ojo gris lleva pelo corto rizado y canoso y suéter frambuesa (`ropa: 'sueter'` y `rizos` en `persona.js`).
  - 10: hecho. La cámara llega a la segunda tela al empezar «A otras» y el rótulo «De nacimiento» ya se ha ido.
  - 12: hecho. Las tres filas pequeñas están borrosas desde «menos»; la cámara se acerca menos para que la E no se corte.
  - 13: hecho. En «distinta» se ven los dos ojos enteros, hasta el final del beat.
  - Repetidos y en verde tras los cinco: pre:vuelo, ver:beats (14, ninguno congelado), auditar:visual (14 rótulos, 38 rostros, 20 apoyos), contraste (mínimo 3,09:1) y ritmo (tramo máximo 2 s, 6 cambios en los primeros 3 s). Preview y QA siguen siendo anteriores. Antes y después en `salida/policoria_dos_pupilas/arreglos_2.png`. Falta que el dueño los vea.
