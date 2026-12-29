# Investigación — codigo_seis_numeros_v2

**Premisa verificada:** con el código de registro de seis dígitos, otra persona activa tu cuenta de WhatsApp en su teléfono y cierra tu sesión al instante. Además del engaño por mensaje en cadena (caso real documentado por INCIBE), también pueden interceptar el código desviando la llamada de verificación al buzón de voz si conserva su clave de fábrica (`0000` o `1234`).
**Alcance del video:** universal (mecanismos de WhatsApp y telefonía móvil). Consultado el 2026-12-27.

## Hechos verificados
| # | Hecho / Mecanismo | Dato o cifra exacta | Alcance | Fuente (URL) |
|---|---|---|---|---|
| 1 | El código de seis dígitos nunca se comparte, ni con familiares o amigos | 6 dígitos (registro SMS o llamada) | Universal | https://faq.whatsapp.com/690494414810591/?locale=es_LA |
| 2 | Robo en cadena: el mensaje llega desde la cuenta ya robada de un familiar o contacto real | Excusa habitual: «puse tu número por error» | Universal | https://www.incibe.es/linea-de-ayuda-en-ciberseguridad/casos-reales/senior-pierde-el-acceso-su-whatsapp-debido-un-robo-de-cuentas-en-cadena |
| 3 | Al registrar el número en otro teléfono se cierra automáticamente la sesión anterior | Cierre inmediato | Universal | https://faq.whatsapp.com/1131652977717250 |
| 4 | Con la cuenta tomada, el atacante suplanta tu identidad para pedir dinero urgente a tus contactos | Peticiones urgentes por chat o grupos | Universal | https://www.ssc.cdmx.gob.mx/comunicacion/nota/2774-la-unidad-de-policia-cibernetica-de-la-ssc-y-meta-emiten-recomendaciones-para-evitar-el-robo-de-cuentas-de-whatsapp |
| 5 | El atacante NO puede leer tus conversaciones pasadas porque van cifradas de extremo a extremo y se guardan en tu dispositivo | 0 mensajes históricos visibles | Universal | https://faq.whatsapp.com/1131652977717250 |
| 6 | Ataque por buzón de voz: piden la llamada automática (suele hacerse de madrugada), salta al contestador y acceden con PIN de fábrica | PIN típicos por defecto: `0000` o `1234` | Universal | https://www.incibe.es/linea-de-ayuda-en-ciberseguridad/casos-reales/nuevo-metodo-de-robo-de-cuentas-de-whatsapp-traves-del-buzon-de-voz |
| 7 | WhatsApp ya NO atiende solicitudes de soporte enviadas al correo `support@whatsapp.com` (sin monitoreo) | Canal de correo cerrado | Universal | https://faq.whatsapp.com/1336994774516288 |
| 8 | Recuperar la cuenta: volver a registrar tu número e ingresar un nuevo código de 6 dígitos (requiere conservar tu SIM) expulsa al atacante al instante | Expulsión inmediata al introducir el código nuevo | Universal | https://faq.whatsapp.com/1131652977717250 |
| 9 | Si el atacante activó verificación en dos pasos, debes esperar 7 días para entrar tú sin su clave, pero él ya queda fuera desde que metes el código nuevo | Espera de 7 días (solo para ti, no para sacarlo) | Universal | https://faq.whatsapp.com/1131652977717250 |
| 10 | Verificación en dos pasos: WhatsApp está migrando del PIN de 6 dígitos a una contraseña (mínimo 8 caracteres, al menos 1 letra y 1 número) y permite añadir un correo para restablecerla | ≥ 8 caracteres (1 letra + 1 número) + correo opcional | Universal | https://faq.whatsapp.com/2183055648554771 |
| 11 | Prevención de buzón: cambiar el PIN de fábrica del contestador o pedir al operador desactivar el buzón de voz | Depende de cada operador | Universal | https://www.incibe.es/linea-de-ayuda-en-ciberseguridad/casos-reales/nuevo-metodo-de-robo-de-whatsapp-traves-del-buzon-de-voz |
| 12 | Verificación humana: si un familiar pide código o dinero por chat, confirmar por llamada o en persona por otra vía | Aviso inmediato a contactos | Universal | https://faq.whatsapp.com/690494414810591/?locale=es_LA |

## Matices y giros útiles para el guion
- **Cierre inmediato vs. 7 días:** meter un código nuevo saca al ladrón aunque exista PIN ajeno; el error mortal es esperar los 7 días *sin* pedir el código nuevo primero, porque eso le deja la cuenta libre al ladrón toda la semana.
- **Qué sí roba y qué no:** no lee tus mensajes anteriores (cifrados y locales), pero sí usa tu foto, tu nombre y el acceso a chats/grupos para escribir mensajes nuevos haciéndose pasar por ti.
- **Puerta silenciosa del buzón de voz:** ni siquiera hace falta responder un mensaje para perder la cuenta si la llamada de verificación cae al buzón con clave `0000` o `1234`.
- **Correo muerto:** mucha gente sigue reenviando el consejo de escribir a `support@whatsapp.com`, pero el centro oficial confirma que los correos ya no se monitorean.
- **En iPhone vs. Android:** en iPhone la ruta de menú empieza en «Tú», no en «Ajustes». En Android: Ajustes → Cuenta → Verificación en dos pasos.

## Qué NO afirmar (evitar errores o bulos)
- Que el ladrón puede leer tus conversaciones antiguas (WhatsApp confirma que no puede por el cifrado de extremo a extremo).
- Que `support@whatsapp.com` desactiva o recupera tu cuenta (ya no recibe atención).
- Que la cuenta se recupera siempre al instante o que el banco devuelve dinero enviado por engaño.
- Teléfonos de ayuda de un solo país (como el 017 de España) o sistemas de pago locales (Bizum, SPEI) presentados como universales.
- Cifras de víctimas o pérdidas globales sin fuente primaria.

## Base para el aviso legal (`descripcionPublicacion.avisoLegal`)
- Los nombres de menú varían según el teléfono y la versión de la aplicación; la desactivación del buzón de voz y los canales de denuncia dependen de tu operador y de tu país.
