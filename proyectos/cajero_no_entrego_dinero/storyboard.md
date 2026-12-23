# Storyboard — cajero_no_entrego_dinero (para aprobar antes de construir)

**Mundo único:** un cajero automático. La cámara mira su frente (pantalla y ranura), luego lo abre en corte para seguir los billetes por dentro. Retiro de ejemplo: **$100**, cinco billetes de $20. Saldo de ejemplo: $480 → $380.

| Beat | Frase | Qué se ve | Por qué explica | Piezas |
|---|---|---|---|---|
| 1 | "El cajero te descontó el dinero pero nunca te dio los billetes" | Frente del cajero. En la pantalla el saldo baja de **$480 a $380**. Debajo, la ranura cerrada y vacía. | Las dos mitades del problema en un solo cuadro. | `cajero.saldo` `cajero.ranura` |
| 1 | "Si te vas en ese momento otro puede llevárselos" | Tú sales por un lado y una sombra asoma por el otro. | Muestra el riesgo de irse. | `tu` `ladron` |
| 2 | "Escuchaste cómo la máquina contaba tus billetes uno por uno" | Corte lateral: cinco billetes pasan por los rodillos, uno por uno. | Es el sonido que todos conocen, visto por dentro. | `corte` `billetes` |
| 2 | "La ranura no soltó nada y aun así tu saldo ya bajó" | Vuelve el frente: ranura vacía y aviso **Retiro −$100** en tu celular. | Prueba del descuento donde la gente lo ve. | `cajero.ranura` `app.retiro` |
| 3 | "Casi todos piensan que el cajero se dañó y se marchan enojados" | Tú te enojas, das la vuelta y te alejas. | Es la reacción literal. | `tu` |
| 3 | "Esa reacción es justo la que espera un ladrón" | La cámara se abre y revela al ladrón esperando cerca. | La sorpresa estaba fuera de cuadro. | `ladron` |
| 4 | "A veces alguien tapó la ranura con una pieza de plástico" | Acercamiento: una tapa del color del cajero se despega un poco de la ranura. | Se aprende a reconocerla. | `tapa` |
| 4 | "Tus billetes sí salieron pero chocaron contra esa tapa" | En corte, los cinco billetes avanzan y se amontonan detrás de la tapa. | El mecanismo se ve entero. | `billetes` `tapa` |
| 5 | "Tú te vas a reclamar a otro lado y dejas todo solo" | Sales de cuadro. Los billetes siguen detrás de la tapa. | El dinero sigue ahí cuando te vas. | `tu` `billetes` |
| 5 | "Entonces el ladrón vuelve y arranca la tapa con todo tu dinero" | El ladrón se acerca, retira la tapa y los billetes viajan con él. | Causa y pérdida. | `ladron` `tapa` `billetes` |
| 6 | "Por eso lo primero es quedarte frente al cajero" | La escena regresa: ahora te quedas y el ladrón se aleja. | La misma situación con otra decisión. | `tu` `cajero` |
| 6 | "No repitas el retiro porque podrías dejar atrapados todavía más billetes" | El botón **Otro retiro** aparece y se tacha. | Es la tentación real en esa pantalla. | `cajero.otro_retiro` |
| 7 | "Mira la ranura sin forzarla y busca algo pegado o flojo" | Acercamiento a la ranura, un borde levantado se resalta. | Señala dónde mirar. | `cajero.ranura` `tapa` |
| 7 | "Rechaza la ayuda del desconocido que aparece justo a tiempo" | Un desconocido se acerca con la mano extendida y se tacha. | La advertencia tal cual. | `ladron` |
| 8 | "Llama desde ahí mismo al número que está detrás de tu tarjeta" | La tarjeta gira y se resalta el teléfono del reverso. | Enseña dónde está el número. | `tarjeta` |
| 8 | "Pide que te den un número de reporte y anótalo" | En el celular aparece **Reporte 48213**. | Es lo que debes obtener. | `app.reporte` |
| 9 | "Otras veces no hay ningún ladrón y la máquina simplemente falló por dentro" | El ladrón y la tapa desaparecen. El cajero se abre en corte y un rodillo se traba. | Separa los dos casos. | `corte_falla` |
| 9 | "Esos billetes suelen caer en una caja interna de rechazo" | Los cinco billetes caen en una bandeja rotulada **RECHAZO**. | Responde dónde quedó el dinero. | `billetes` `bandeja` |
| 10 | "El cajero también guarda un registro interno que casi nadie sabe pedir" | Sale una tira de papel con las líneas de tu operación. | El registro se vuelve un objeto. | `registro` |
| 10 | "Ahí debería quedar anotado si entregó los billetes o los recogió" | Se subraya **Billetes recogidos: 5**. | La línea exacta que importa. | `registro.recogidos` |
| 11 | "Luego alguien cuenta el efectivo que quedó dentro del cajero" | Dos montones: **Debe haber $9.900** y **Hay…**, que va contando. | El conteo se ve. | `esperado` `contado` |
| 11 | "Si no te entregó cien entonces ahí deberían sobrar cien" | El segundo llega a **$10.000** y el excedente de **$100** se enciende. Respiro. | La prueba es una resta visible. | `contado` `sobrante` |
| 12 | "A veces el error se corrige solo y el dinero regresa en días" | Pasan hojas del calendario y el saldo vuelve de $380 a $480. | El reembolso en la misma cifra del inicio. | `calendario` `app.saldo` |
| 12 | "Pero si no vuelve te toca reclamar por escrito" | El saldo se queda en $380 y aparece una hoja **RECLAMO**. | Lleva a la acción. | `app.saldo` `reclamo` |
| 13 | "En México la ley te da noventa días para pedir la aclaración" | Calendario **México · 90 días**. | Cifra con su país. | `plazo_mx` |
| 13 | "En Estados Unidos son sesenta desde tu estado de cuenta" | Al lado, **EE. UU. · 60 días**, desde un estado de cuenta. | El contraste invita a preguntar por tu país. | `plazo_us` |
| 14 | "No escribas solamente que el cajero se quedó con tu dinero" | En el reclamo esa línea se tacha. | Muestra el error. | `reclamo.queja` |
| 14 | "Pide el registro de esa operación y el conteo de efectivo de la máquina" | Se escriben dos líneas: **Registro de la operación** y **Conteo de efectivo**. | Se puede capturar en pantalla y copiar. | `reclamo.registro` `reclamo.conteo` |
| 15 | "Agrega la hora exacta y el monto y la dirección del cajero" | Se llenan **Hora 18:42**, **Monto $100** y **Dirección**. | Cada dato cae al nombrarlo. | `reclamo.hora` `reclamo.monto` `reclamo.lugar` |
| 15 | "Una foto de la pantalla ayuda mucho más que tu enojo" | El celular fotografía el cajero y la foto queda pegada al reclamo. | La prueba se suma al papel. | `foto` `reclamo` |
| 16 | "Mándaselo a tu mamá o a quien cobra su pensión en cajero" | Chat **Mamá**: se envía el video. | La acción literal. | `chat.video` |
| 16 | "Que sepa quedarse ahí antes de que le pase" | Ella está frente al cajero, se queda, y los billetes vuelven a su mano. | Cierra la imagen del inicio. | `mama` `cajero_mama` `billetes` |

## Piezas nuevas que habría que construir en la librería
1. **`cajero`**: frente con pantalla de filas y ranura, más vista en corte con rodillos y bandeja de rechazo. Es el héroe y hoy no existe.
2. **`tapa`** que se despega y se retira.
3. **`persona` como ladrón** (silueta) y persona que entra y sale caminando.
4. **`tarjeta`** que gira y muestra el reverso.

Todo cambio en la librería pasa por `regresion:visual`. Las cifras de dinero, el reporte y la hora son ejemplos.
