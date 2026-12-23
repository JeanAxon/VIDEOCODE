# Storyboard v4 — demo_pago_minimo (para aprobar antes de construir)

Columna **Piezas**: nombres de `escenas.json` que deben actuar y leerse en esa frase (la verifica `npm run juez:direccion`).

Regla: cada imagen sale de lo que la frase dice, en la escena concreta que el espectador ya conoce (su app del banco, su estado de cuenta, sus billetes). Un solo mundo continuo: el celular con la app de la tarjeta.

| Beat | Frase | Qué se ve | Por qué explica la frase | Piezas |
|---|---|---|---|---|
| 1 | "Pagar solo el mínimo… se siente como alivio" | La app de la tarjeta. Dos botones: **Pago mínimo $30** y **Pago total $1.000**. Un dedo toca "mínimo", sale un check verde y la persona suelta el aire. | Es exactamente lo que hace la gente; el alivio es el check. | `app.minimo` |
| 1 | "Pero así mil dólares… te pueden durar veintidós años" | En la misma app, debajo del saldo **$1.000**, una línea "Terminas de pagar en:" que corre de **2026 a 2048**. | La consecuencia aparece donde la persona mira. | `app.fecha` |
| 2 | "Haz la cuenta con dos y medio por ciento de interés al mes" | La cámara entra al estado de cuenta y se subraya la línea **Interés mensual 2,5 % = $25**. | Es el dato en su sitio real. | `estado.interes` |
| 2 | "El mínimo es solo el tres por ciento del saldo" | Se subraya **Pago mínimo 3 % = $30**. | Igual. | `estado.minimo` |
| 3 | "¿Adónde va ese pago cada mes?" | Los $30 salen del celular como **6 billetes de $5**. | El pago se vuelve algo físico que se puede seguir. | `billetes` |
| 3 | "Casi todo se queda en intereses para el banco" | **5 billetes** se van al banco (etiqueta *intereses*). | Se ve la proporción sin explicarla. | `billetes` `banco` |
| 3 | "Tu deuda real apenas se mueve" | **1 billete** va a la deuda: $1.000 → **$995**. | El número casi no cambia. | `deuda_real` |
| 4 | "tarda doscientos sesenta y tres meses en desaparecer" | Un calendario arranca meses rápido; cada mes salen los mismos billetes y el saldo baja muy despacio. Contador **263 meses**. | Se siente la repetición. | `calendario` |
| 4 | "casi veintidós años pagando la misma tarjeta" | La persona **envejece** (de 25 a 47 años) con la misma tarjeta en la mano. | Los años se ven en la cara, no en una cifra. | `tu` |
| 5 | "pagas cuatro mil doscientos ochenta y ocho dólares por esos mil" | Dos montones de billetes: **$1.000** que te prestaron y **$4.288** que pagaste, que crece hasta cuadruplicarlo. | La comparación se ve sola. | `pagado` `prestado` |
| 5 | "Si pagas cien fijos… terminas en un año" | Al lado, 12 meses y un montón de **$1.165**. La fecha queda en **2027**. | Es la alternativa en el mismo lenguaje. | `fijo` `cal_fijo` |
| 6 | "Sube tu pago aunque sea un poco" | En la app, el monto pasa de **$30 a $50**. | Es la acción concreta. | `app.pago` |
| 6 | "Cada dólar extra baja tu deuda real y no engorda al banco" | El reparto de billetes cambia: ahora la mayoría va a la deuda y el banco recibe menos. La fecha salta de 2048 a 2028. | La causa y el efecto en la misma imagen. | `billetes` `deuda_real` |
| 7 | "Mándale esto a esa persona de tu familia…" | El celular abre un chat familiar y se envía el video. | Es la llamada a la acción tal cual. | `chat` `chat.video` |
| 7 | "…le puede ahorrar miles" | En el chat aparece **$3.123 ahorrados**. | Cierra con el número. | `chat.ahorro` |

Piezas que hay que construir: pantalla de la app de la tarjeta (con botones, saldo y fecha), estado de cuenta con líneas que se subrayan, billetes que salen y se reparten, persona que envejece y chat familiar.

Números a recalcular antes de construir: con $1.000, 2,5 % y un mínimo del 3 %, el primer pago se reparte $25 de intereses y $5 de capital, así que el saldo queda en $995 y no en $994 como en la v3.
