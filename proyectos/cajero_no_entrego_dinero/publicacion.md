# Paquete de publicación multired — `cajero_no_entrego_dinero`

> Generado desde `proyectos/cajero_no_entrego_dinero/guion.json` y `proyecto.json`.
> Afina cada bloque siguiendo las skills `voz-canal` y `distribucion-multired` antes de subir.

## 1. Ficha y checklist pre-publicación

| Campo | Valor |
|---|---|
| Proyecto | `cajero_no_entrego_dinero` |
| Titular base | El cajero te descontó el dinero pero no te dio los billetes |
| Beats / Palabras | 16 beats · 350 palabras |
| Duración medida | 114.3 s |
| Calendario editorial (máx. 1/día) | Sin fecha asignada (ejecuta `npm run calendario -- --planificar=cajero_no_entrego_dinero --fecha=YYYY-MM-DD`) |
| Compuerta 1 (guion/audio) | `aprobado` |
| QA completo | `aprobado` |
| Compuerta de publicación (`qaPublicacion`) | `superada` |

- [x] Video final generado (`salida/cajero_no_entrego_dinero/cajero_no_entrego_dinero.mp4`)
- [x] Mezcla masterizada (`salida/cajero_no_entrego_dinero/mezcla_pro.wav`)
- [ ] Escucha humana completa de la mezcla (pendiente del dueño)
- [x] Portada verificada (`salida/cajero_no_entrego_dinero/frame_0.png` sin iris negro ni texto cortado)
- [ ] Fecha reservada en calendario editorial (1 publicación/día)
- [ ] Comentario fijado copiado y listo para publicar en el **minuto 1**

**Idea central:** Si el cajero descuenta y no entrega, quédate ahí y pide el registro y el conteo de la máquina.
**Motivo para compartir:** Proteger a la mamá o al familiar que cobra su pensión en cajero.

---

## 2. Facebook Reels (prioridad principal)

### Descripción
El cajero contó tus billetes, no soltó nada y tu saldo ya bajó. Si te vas a reclamar a otro lado, puede que el dinero siga atrapado ahí y otro se lo lleve.

Mira qué hacer sin moverte del cajero y qué dos cosas pedirle por escrito al banco.

Mándaselo a quien cobra su pensión en cajero.

Información general. Los plazos y pasos cambian según el país, el banco y el dueño del cajero; confirma con tu entidad o con el regulador de tu país.

#cajeroautomatico #finanzaspersonales #estafas

### Comentario fijado (publicar en el minuto 1)
> En México tienes noventa días para pedir la aclaración. En Estados Unidos son sesenta desde tu estado de cuenta. En tu país ¿cuánto te dieron a ti o a tu familia?

---

## 3. TikTok

### Copy (SEO directo, 1–2 líneas)
El cajero no me dio el dinero pero sí lo descontó: quédate ahí, no repitas el retiro y revisa la ranura.

#cajeroautomatico #cajeronoentregodinero #estafas #finanzaspersonales

### Comentario fijado
> Unos llaman al banco ahí mismo frente al cajero. Otros se van y reclaman después en la sucursal. ¿Tú de cuáles eres?

---

## 4. YouTube Shorts

### Título (≤ 70 caracteres recomendado)
El cajero te descontó el dinero y no te dio los billetes

### Descripción
Qué hacer en el momento si el cajero te descuenta el dinero y no salen los billetes, y qué pedirle al banco para reclamarlo.

- Quédate frente al cajero y no repitas el retiro.
- Llama al número que está detrás de tu tarjeta y anota el número de reporte.
- Pide por escrito el registro de la operación y el conteo de efectivo de la máquina.

Información general. Los plazos y pasos cambian según el país, el banco y el dueño del cajero; confirma con tu entidad o con el regulador de tu país.

#cajeroautomatico #finanzaspersonales

### Comentario fijado
> Guárdalo para ese día. En el reclamo van la hora exacta, el monto y la dirección del cajero.

---

## 5. Instagram Reels

### Copy
Tu saldo bajó y la ranura no soltó nada. No te vayas todavía.

1. Quédate ahí y no repitas el retiro.
2. Mira si hay algo pegado o flojo en la ranura.
3. Llama al número de tu tarjeta y anota el reporte.

Envíaselo a tu mamá o a quien cobra su pensión en cajero.

Información general. Los plazos y pasos cambian según el país, el banco y el dueño del cajero; confirma con tu entidad o con el regulador de tu país.

#cajeroautomatico #finanzaspersonales #estafas

### Comentario fijado
> El desconocido que aparece justo a tiempo para ayudarte. ¿A alguien de tu familia ya le pasó?

---

## 6. Piezas derivadas (reutilización de texto y carrusel)

### Post corto (Facebook / Threads / X)
El cajero te descontó cien y no te dio nada.

A veces alguien tapó la ranura y tus billetes siguen ahí atrapados.
Otras veces la máquina falló y cayeron en una caja interna de rechazo.
En ese caso, cuando cuenten el efectivo, deberían sobrar cien.

Unos se van enojados. Otros se quedan, llaman y piden el registro.

### Esqueleto de carrusel
1. **Portada:** El cajero te lo descontó y no te dio los billetes.
2. **Problema:** Si te vas en ese momento, otro puede llevárselos.
3. **Trampa:** Alguien tapó la ranura. Tus billetes chocaron contra esa tapa.
4. **Falla:** Sin ladrón, los billetes suelen caer en una caja interna de rechazo.
5. **Qué hacer:** Quédate, no repitas el retiro, llama y anota el reporte. Por escrito: registro de la operación y conteo de efectivo.
6. **Cierre:** Mándaselo a tu mamá o a quien cobra su pensión en cajero.

---

## Alertas de QA

- `beat_sfx_inicio` (beats 13, 14, 15 y 16): no abren con un efecto en los primeros 0,25 s. Es a propósito: menos efectos hacia el cierre.
- Regresión visual de la librería: sin comprobar; no existe el set dorado (lo crea el dueño con `npm run regresion:aprobar`).
