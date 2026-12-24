# AVANCE — cajero_billete_falso

## Decisiones del dueño
- 2026-12-23: aceptó hacer un video hermano de `cajero_no_entrego_dinero` con el tema «El cajero te dio un billete falso»: «Empieza el guion».
- 2026-12-23 (dicho en `cuenta_congelada_definitivo`, vale como criterio general): «mencionar paises puede limitra el alcance, a menos que tengas una justificacion para ello».
- 2026-12-23: «no quiero que el guion tenga el tipico CASI NADIE, debe haber otras formas mas interesantes de contar».
- 2026-12-23: «Apruebo el guion», en respuesta a la pregunta por el guion completo, con el bloque 12 y el retoque del bloque 10. Se le pidió leerlo entero antes de contestar: vale como lectura en frío humana. Gancho A incluido. El comentario fijado no se le ha mostrado: sigue sin aprobar.
- 2026-12-23: entre «Dibujo 2D del cajero», «Persona en 3D» y «El billete protagonista» eligió «Dibujo 2D del cajero». La opción decía: «Al elegirlo autorizas pasar esos personajes a la librería oficial, con su revisión visual» y que verá antes una muestra con este gancho. Falta esa muestra y su confirmación para registrar el estilo.
- 2026-12-23: autorizó cambiar la regla para aprobar los dibujos de la librería con un botón en el chat: «Sí, cámbiala».
- 2026-12-23: a la pregunta de guardar los 22 fotogramas de videos de prueba como referencia respondió primero «No aprobar»; luego dijo «Quiero aprobarlos» y pulsó «Aprobar». Referencia guardada y estilo 2D con personajes activado.
- 2026-12-23, estilo de este video: «Para este video quiero el mismo estilo de animacion que el video del cajero. La verdad el otro estilo 2d no me gusto. Incluso creo que deberia eliminarlo». No volver a proponerle el 2D de objetos («El billete protagonista») aquí.
- 2026-12-23: retirar el Laboratorio 2D de objetos de los videos nuevos: «Déjalo por ahora». No se toca.
- 2026-12-23, primeros styleframes NO aprobados: «frames 2,3,4,6,9, 13a,14, 15 se ven mal, en su mayoria por la forma extrana en la que se ven la posicion de sus brazos y manos [...] esos errroes se repiten en el resto de dibujos». Primero se corrigen esas ocho y se le enseñan; luego el resto.
- 2026-12-24: vio el antes y el después de las ocho tomas: «Sí, corrige el resto» (con retoques en 3, 4, 9, 14 y 15). Falta enseñarle las 52 y que las apruebe; no se anima antes.
- 2026-12-24: «Apruebo las 52». Autoriza animar por tandas con efectos; quiere ver el resultado antes del render. Toma 38: al animar, el cajón arranca más abierto para no tapar la cara (propuesto por el coordinador al pedir la aprobación).
- 2026-12-24: tras la vista previa animada, «Apruebo, renderiza». Autoriza: que `auditoria_contraste.mjs` ignore lo marcado `data-vc-ambiente` (todos los proyectos), `modoCine: true` solo en este video, retoques de las tomas 20 (filas vecinas más oscuras, pulgar sin tapar «K7 480») y 37 (corte de luz más suave), y el render en Colab si los controles pasan.

## Datos de `cajero_no_entrego_dinero` a las 13 h (capturas del dueño, versión actuada)
- 13.943 vistas, 28 % de retención media, 33 s de media, 32 compartidos, 1 comentario (del propio autor), 0 seguidores nuevos.
- Público: 28 % de 45-54, 22 % de 55-64, 22 % de 35-44, 11 % de 65+; mayoría hombres. México 46 %, EE. UU. 12 %, Colombia 7 %, Perú 6 %, España 6 %, Argentina 5 %.
- Caídas (leídas a ojo de la gráfica): 0:03-0:09 de 100 a 68 % (acaba el gancho y el beat 2 lo repite); 0:34-0:37 de 52 a 46 % (se da la respuesta principal); 1:26-1:31 de 25 a 18 % (beat de plazos de México y EE. UU.).

## Propuesto por el coordinador, sin confirmar por el dueño
- Durar unos 75-90 s; sin países en la voz; algo nuevo en el segundo 4; dilema de comentarios a mitad del video.

## Estado
- [x] Investigación y guion → aprobado por el dueño el 2026-12-23
- [x] Estilo → el dueño eligió «Dibujo 2D del cajero» el 2026-12-23, viendo la muestra. Por corregir en escenas: manos dobladas de la última toma y banco vacío
- [x] Dirección y storyboard (52 tomas) → «Apruebo el plan», 2026-12-23. Incluye: el mismo hombre intenta pasar el billete al tendero (imaginado), final con billete bueno, cuatro dibujos nuevos (billete por los dos lados, banco, cajón por dentro, multa que se vuelve barrotes) y pausa de 1 s tras el beat 5
- [x] Audio: voz de 84,1 s en Colab, texto comprobado contra el guion. Falta que el dueño la escuche (fijarse en beats 4, 5 y 11, algo rápidos), y la mezcla final: volver a medir rango dinámico (1,8 LU en la mezcla base; pide 3)
- [x] Escenas y styleframes → las 52 aprobadas y animadas; el dueño aprobó la vista previa el 2026-12-24. 32 efectos. Después se retocaron las tomas 20 y 37
- [x] Cierre (render en Colab) → 2026-12-24: MP4 final con sonido en `salida/cajero_billete_falso/cajero_billete_falso.mp4`. Estética 24,6/43,1: la autorizó el dueño en su terminal, solo para este video. Recalibrar con el cajero publicado se ensayó y no se aplicó (sube el mínimo a 48 y este saca 29,3). Usa `capturaSegura` (render de ~27 min) y el mezclador anterior, por decisión del dueño
- [ ] Publicación → textos y dos portadas listos (2026-12-24). «Apruebo todo» (2026-12-24): textos y portada 1. Luego cambió el comentario fijado por «Yo tampoco creía que un cajero pudiera dar un billete falso…». Versiones por red hechas. Segundo video apuntado en `proyectos/billete_falso_como_llega_al_cajero/`. Autoriza preparar las versiones por red, sin publicar. Falta la fecha
