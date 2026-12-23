# Investigación — cajero_no_entrego_dinero

**Premisa verificada:** Un cajero puede descontar un retiro sin entregar los billetes, por falla o porque un ladrón bloqueó la ranura (*cash trapping*). Irse deja el dinero al alcance del ladrón. El cajero deja rastro: registro de la operación, bandeja de rechazo y conteo de efectivo.
**Alcance del video:** Universal en el mecanismo; plazos solo de México y Estados Unidos, nombrados como tales.

## Por qué este tema (reporte 23-nov a 21-dic 2026)
- Bancos y dinero propio es el eje con más alcance: `cuenta_congelada` 97.690 vistas, `transferencia_equivocada_v2` 12.293 y unos 7 guardados por cada 1.000 vistas en ambos.
- Repetir el ángulo del fallecimiento rinde menos: `cuenta_congelada_v2` 5.862 vistas, `trampa_cuenta_conjunta` 3.927.
- La acción se explica pronto (beats 6-8): lección del postmortem de `transferencia_equivocada_v2`.
- Son hipótesis: ningún dato del canal prueba que este tema vaya a funcionar.

## Hechos verificados
| # | Hecho / Mecanismo | Dato | Alcance | Fuente (URL) |
|---|---|---|---|---|
| 1 | El ladrón bloquea el dispensador, la víctima se va creyendo que falló y él retira el bloqueo con el dinero | — | Universal (documentado en España) | https://www.ocu.org/dinero/tarjetas/consejos/problemas-dinero-cajero |
| 2 | Se coloca un plástico en la ranura; la gente hace varios intentos de retiro; se recomienda permanecer en el lugar | — | Documentado en México | https://www.nmas.com.mx/ciudad-de-mexico/seguridad/tapa-negra-estafa-monta-trampas-cajeros-automaticos-aumento-cdmx/ |
| 3 | No marcharse, revisar la ranura, llamar, pedir número de incidencia, fotos, hora y datos del cajero | — | Universal | OCU (misma URL del hecho 1) |
| 4 | Los billetes recogidos se esperan en el compartimento de rechazo o purga, y la recogida normalmente queda registrada | — | Mecanismo general (caso Reino Unido) | https://www.financial-ombudsman.org.uk/decision/DRN-5215072.pdf |
| 5 | Si la operación no se completó se esperaría un sobrante de efectivo en el cajero | — | Mecanismo general (mismo caso) | DRN-5215072 |
| 6 | En retiros de efectivo la entidad debe acreditar con registros propios o del dueño del cajero que la operación fue correcta | — | España | https://www.bde.es/f/webbe/SES/Secciones/Publicaciones/PublicacionesAnuales/Compendio/25/CCBPBJunio2025.pdf (leído solo en extracto de búsqueda) |
| 7 | El error a veces se corrige solo | 1-2 días en ese banco | Banco de Irlanda | https://www.bankofireland.com/help-centre/faq/cash-did-not-come-out-of-atm-what-do-i-do |
| 8 | Recibir una cantidad incorrecta de un cajero es "error"; aviso hasta 60 días desde el envío del estado de cuenta | 60 días | Estados Unidos | https://www.consumerfinance.gov/rules-policy/regulations/1005/11/ |
| 9 | Solicitud de aclaración | 90 días naturales desde el corte o la operación | México | Art. 23 fr. I LTOSF, texto leído en https://www.gob.mx/cms/uploads/attachment/file/315328/Ley_para_la_Transparencia_y_Ordenamiento_de_los_Servicios_Financieros.pdf |

## Matices y giros útiles para el guion
- La falla aparente puede ser un robo en curso.
- El número de teléfono hablado es el de la tarjeta y no el pegado en el cajero: decisión editorial prudente, OCU menciona el del cajero.

## Qué NO afirmar
- Que siempre es un robo, ni que el banco siempre devuelve el dinero.
- Que el registro siempre da la razón al cliente: en DRN-5215072 se la dio al banco.
- El "+284 %" de casos: sin periodo ni fuente clara. Descartado.
- Un plazo único para toda Latinoamérica.

## Base para el aviso legal
- Los plazos y pasos cambian según país, banco y dueño del cajero.
