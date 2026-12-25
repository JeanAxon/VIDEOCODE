# Storyboard

> Lo escribe npm run chat:recibir a partir de escenas.json.

| Beat | Frase | Qué se ve | Por qué explica | Piezas |
|---|---|---|---|---|
| 1 | "El cajero te descontó el dinero pero nunca te dio los billetes." | cajero aparece; cajero cambia saldo a 380; cajero subraya ranura | Ocurre en la palabra que lo nombra. | `cajero` `cajero.saldo` `cajero.ranura` |
| 1 | "Si te vas en ese momento otro puede llevárselos." | tu aparece; ladron aparece; ladron actúa | Ocurre en la palabra que lo nombra. | `tu` `ladron` |
| 2 | "Escuchaste cómo la máquina contaba tus billetes uno por uno." | tu se va; ladron se va; corte aparece; corte actúa; billetes aparece; billetes suma 1; billetes suma 2; billetes suma 2 | Ocurre en la palabra que lo nombra. | `corte` `billetes` |
| 2 | "La ranura no soltó nada y aun así tu saldo ya bajó." | billetes se va; cajero aparece; cajero subraya ranura; app aparece; app muestra retiro | Ocurre en la palabra que lo nombra. | `cajero` `cajero.ranura` `app` `app.retiro` |
| 3 | "Casi todos piensan que el cajero se dañó y se marchan enojados." | app se va; tu aparece; cajero tiembla; tu actúa; tu se achica; tu tiembla | Ocurre en la palabra que lo nombra. | `tu` `cajero` |
| 3 | "Esa reacción es justo la que espera un ladrón." | ladron aparece; ladron actúa; ladron se resalta | Ocurre en la palabra que lo nombra. | `ladron` |
| 4 | "A veces alguien tapó la ranura con una pieza de plástico." | tu se va; ladron actúa; tapa aparece ranura; tapa se resalta | Ocurre en la palabra que lo nombra. | `ladron` `tapa` |
| 4 | "Tus billetes sí salieron pero chocaron contra esa tapa." | ladron se va; corte aparece; tapa se mueve; billetes aparece; billetes suma 5; corte actúa; billetes se mueve; billetes tiembla; tapa se resalta | Ocurre en la palabra que lo nombra. | `corte` `tapa` `billetes` |
| 5 | "Tú te vas a reclamar a otro lado y dejas todo solo." | tu aparece; tu actúa; tu se va; billetes se resalta | Ocurre en la palabra que lo nombra. | `tu` `billetes` |
| 5 | "Entonces el ladrón vuelve y arranca la tapa con todo tu dinero." | ladron aparece; ladron actúa; tapa actúa; billetes vuela hasta ladron 5 | Ocurre en la palabra que lo nombra. | `ladron` `tapa` `billetes` |
| 6 | "Por eso lo primero es quedarte frente al cajero." | ladron se va; tapa se va; cajero aparece; tu aparece; tu se resalta | Ocurre en la palabra que lo nombra. | `cajero` `tu` |
| 6 | "No repitas el retiro porque podrías dejar atrapados todavía más billetes." | cajero muestra otro retiro; cajero se tacha otro retiro; tapa aparece ranura; tapa tiembla | Ocurre en la palabra que lo nombra. | `cajero.otro_retiro` `tapa` |
| 7 | "Mira la ranura sin forzarla y busca algo pegado o flojo." | tu se va; cajero subraya ranura; tapa se resalta; tapa tiembla | Ocurre en la palabra que lo nombra. | `cajero.ranura` `tapa` |
| 7 | "Rechaza la ayuda del desconocido que aparece justo a tiempo." | ladron aparece; ladron actúa; ladron se resalta; ladron se tacha | Ocurre en la palabra que lo nombra. | `ladron` |
| 8 | "Llama desde ahí mismo al número que está detrás de tu tarjeta." | ladron se va; tapa se va; tarjeta aparece; tarjeta se resalta; tarjeta actúa; tarjeta se resalta | Ocurre en la palabra que lo nombra. | `tarjeta` |
| 8 | "Pide que te den un número de reporte y anótalo." | app aparece; app muestra reporte; app subraya reporte | Ocurre en la palabra que lo nombra. | `app` `app.reporte` |
| 9 | "Otras veces no hay ningún ladrón y la máquina simplemente falló por dentro." | cajero aparece; cajero se resalta; corte falla aparece; billetes aparece; billetes suma 5; corte falla actúa | Ocurre en la palabra que lo nombra. | `cajero` `corte_falla` `billetes` |
| 9 | "Esos billetes suelen caer en una caja interna de rechazo." | bandeja aparece; billetes vuela hasta bandeja 5; bandeja actúa; bandeja se resalta | Ocurre en la palabra que lo nombra. | `bandeja` `billetes` |
| 10 | "El cajero también guarda un registro interno que casi nadie sabe pedir." | corte falla se va; billetes se va; registro aparece; registro subraya hora; registro subraya pedido | Ocurre en la palabra que lo nombra. | `registro` `registro.hora` `registro.pedido` |
| 10 | "Ahí debería quedar anotado si entregó los billetes o los recogió." | registro se resalta; registro subraya entregados; registro subraya recogidos | Ocurre en la palabra que lo nombra. | `registro` `registro.entregados` `registro.recogidos` |
| 11 | "Luego alguien cuenta el efectivo que quedó dentro del cajero." | esperado aparece; esperado cuenta hasta 9900; contado aparece; contado cuenta hasta 9900 | Ocurre en la palabra que lo nombra. | `esperado` `contado` |
| 11 | "Si no te entregó cien entonces ahí deberían sobrar cien." | esperado se resalta; contado cuenta hasta 10000; sobrante aparece; sobrante se resalta | Ocurre en la palabra que lo nombra. | `esperado` `contado` `sobrante` |
| 12 | "A veces el error se corrige solo y el dinero regresa en días." | esperado se va; sobrante se va; app aparece; app subraya saldo; app cambia saldo a 480; calendario aparece; calendario actúa | Ocurre en la palabra que lo nombra. | `app` `app.saldo` `calendario` |
| 12 | "Pero si no vuelve te toca reclamar por escrito." | app cambia saldo a 380; calendario se va; reclamo aparece; reclamo se resalta | Ocurre en la palabra que lo nombra. | `app.saldo` `reclamo` |
| 13 | "En México la ley te da noventa días para pedir la aclaración." | plazo mx aparece; plazo mx actúa; nota mx aparece; plazo mx se resalta | Ocurre en la palabra que lo nombra. | `plazo_mx` `nota_mx` |
| 13 | "En Estados Unidos son sesenta desde tu estado de cuenta." | plazo us aparece; plazo us actúa; nota us aparece | Ocurre en la palabra que lo nombra. | `plazo_us` `nota_us` |
| 14 | "No escribas solamente que el cajero se quedó con tu dinero." | plazo us se va; nota us se va; nota mx se va; reclamo aparece; reclamo subraya queja; reclamo se tacha queja | Ocurre en la palabra que lo nombra. | `reclamo` `reclamo.queja` |
| 14 | "Pide el registro de esa operación y el conteo de efectivo de la máquina." | reclamo muestra registro; reclamo subraya registro; reclamo muestra conteo; reclamo subraya conteo | Ocurre en la palabra que lo nombra. | `reclamo.registro` `reclamo.conteo` |
| 15 | "Agrega la hora exacta y el monto y la dirección del cajero." | reclamo muestra hora; reclamo muestra monto; reclamo muestra lugar | Ocurre en la palabra que lo nombra. | `reclamo.hora` `reclamo.monto` `reclamo.lugar` |
| 15 | "Una foto de la pantalla ayuda mucho más que tu enojo." | foto aparece hora; foto actúa; reclamo subraya monto; foto se resalta | Ocurre en la palabra que lo nombra. | `foto` `reclamo.monto` |
| 16 | "Mándaselo a tu mamá o a quien cobra su pensión en cajero." | foto se va; reclamo se convierte en chat; chat muestra video; cajero mama aparece | Ocurre en la palabra que lo nombra. | `chat` `chat.video` `cajero_mama` |
| 16 | "Que sepa quedarse ahí antes de que le pase." | mama aparece; cajero mama se resalta; billetes aparece ranura; billetes suma 5; billetes vuela hasta mama 5; mama se resalta | Ocurre en la palabra que lo nombra. | `mama` `cajero_mama` `billetes` |
