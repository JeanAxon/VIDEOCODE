# Fuentes y cálculos — demo_pago_minimo

Todas las cifras son un **ejemplo calculado** (no datos de un banco concreto):

- Deuda inicial: 1.000 dólares. Interés: 2,5 % mensual sobre el saldo.
- Pago mínimo: 3 % del saldo, con piso de 10 dólares.
- Simulación mes a mes (script en la conversación del 2026-12-22): 263 meses (21,9 años), total pagado 4.288 dólares, intereses 3.288 dólares.
- Pago fijo de 100 dólares al mes con el mismo interés: 12 meses, total pagado 1.165 dólares.
- "En muchas tarjetas el mínimo ronda el tres por ciento": rango habitual 2–5 % según el emisor; el guion lo presenta como ejemplo, no como regla.

## Convención de la v4 (2026-12-22)
- El interés se suma al saldo antes de calcular el mínimo: saldo total $1.025, mínimo 3 % = $30,75 (se muestra como $31). De ese pago, $25 son intereses y $5,75 bajan la deuda, que queda en $994.
- Pago de $50: la fecha de fin pasa a 2029 (29 meses, $1.403,59 en total) y la deuda queda en $975 tras el primer pago.
- Pago de $100 fijos: 12 meses y $1.165,33 en total (termina en 2027). Ahorro frente al mínimo: 4.288 − 1.165 = $3.123.
