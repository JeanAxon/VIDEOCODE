# Plantilla de `borrador_guion.md` (Fase A) — con mapa de retención

Copia y rellena. Los comentarios `> Nota:` no se leen en voz: ahí va el mapa de cada beat (tipo, pregunta abierta, valor nuevo) y `siente:`, lo que debe sentir el público en ese momento. De ahí sale la música: escribe una sensación («le da pena reírse»), no un tema («habla de dinero»). Sin `> Nota:` útil en un beat, el beat no tiene mapa: vuelve al Paso 1 de la skill. Formato exacto del frontmatter: `reglas/GUIA_BORRADOR_GUION.md`.

```markdown
---
perfil: stupy_doo
estilo: papel2d
voz_perfil: reel_qwen3_natural
voz_referencia: voz_propia
musica_pista: misterio
musica_volumen_db: -10
---

<!-- Mapa (no hablado): pregunta grande = <la única pregunta, cerrada solo en el pago final> -->
<!-- Disparador de comentarios: <mecanismo voz-canal y n.º de beat, tramo 25–88%> -->
<!-- Motivo de compartir: <persona concreta + razón> -->

## Beat 01 | <titular corto en pantalla>
> Nota: gancho — escena: <quién hace qué> · error: <…> · consecuencia: <…> · pregunta abierta: <…> · siente: <…>
<1.ª frase ≤16 palabras. Escena + error + consecuencia en 2.ª persona. Solo puntos.>

## Beat 02 | <titular>
> Nota: mecanismo en palabras comunes — valor nuevo: <mecanismo explicado sin jerga> · siente: <…>
<Frases de 7 a 14 palabras. Cada idea con su punto.>

## Beat 03 | <titular>
> Nota: primer micro-pago — prueba de 5 s / cifra-umbral: <…> · siente: <…>
<…>

## Beat NN | <…>
> Nota: <tipo> — cierra: <mini-pregunta de este beat> · abre: <siguiente pregunta en 3–7 palabras> · valor nuevo: <hecho/mecanismo/acción/límite> · siente: <…>
<…>

## Beat final | <titular>
> Nota: pago de la pregunta grande + acción concreta + motivo de compartir (sin ritual ni disclaimer) · siente: <…>
<…>
```

## Antes de auditar, comprueba el mapa a mano (10 segundos)

1. ¿La pregunta grande aparece solo pagada en el último beat y prometida sin inflar en el primero?
2. ¿Cada beat tiene `valor nuevo` distinto? Si dos beats comparten valor, fusiona.
3. ¿Hay re-enganche declarativo al menos cada ~2 beats (costura que cierra y abre)?
4. ¿`primer micro-pago` llega antes del primer tercio y el disparador de comentarios cae en el tramo 25–88 %?
5. ¿Ningún beat abre con comodín ni anuncia sin decir? Si un `> Nota:` dice «introduce el tema», reescríbelo con el hecho.

## Gancho: variantes antes de fijar el Beat 01

```bash
npm run gancho -- --texto="<variante A>" --texto="<variante B>" --texto="<variante C>"
```

El script ordena por lo comprobable por máquina; la elección final usa la rúbrica completa (también lo semántico) de `references/retencion-y-ganchos.md`. Guarda las variantes no elegidas como nota al pie del borrador.
