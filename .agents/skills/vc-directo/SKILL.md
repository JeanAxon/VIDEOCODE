---
name: vc-directo
description: Modo directo de VIDEOCODE. Un solo agente, en un chat nuevo, escribe el guion y el código de un video 3D a medida, sin preguntas en medio. Rápido, con pocos tokens y con una revisión a ojos nuevos. Úsala cuando el dueño pida un «video directo», «en modo directo» o «como el del chat».
---

# Modo directo

Tú haces todo el video en esta conversación. Lo que gasta es releer el contexto en cada paso: **pocos pasos, escritos de una vez, y nada que no haga falta leer.**

## Reglas
- Chat nuevo y un video por chat. Si este chat ya trae otro trabajo, dilo en una línea antes de empezar.
- No preguntes modo, estilo, pasos ni aprobaciones: al pedir este modo, el dueño ya contestó (todo automático, él mira el video terminado).
- No abras otras skills, guías ni la librería. Lee solo esta página, `reglas/directo_dinamicas.md` y, si vas a usar algo que no sale aquí, el trozo de `motor/web/` que lo define.
- Única pregunta permitida: si Colab está ocupado, si quiere usar su gráfica o esperar (`--esperar-cola`). Con su sí, cada paso va así: `npm run permiso:local -- --confirmado-en-chat --motivo="..." -- node scripts/directo.mjs --proyecto=<id> --paso=<paso> --en-pc`. El sí vale para este video, no para otros.
- No cambies guardianes ni la librería. Si algo se bloquea, lee el motivo; si no hay vía prevista, detente y dilo.

## Recorrido

**1. Decidir la dinámica (antes de escribir código).** Lee `reglas/directo_dinamicas.md`. Elige lugar, forma de contar, recurso visual y remate que **no** estén ahí; en el mismo mensaje añade tu línea. No tiene que ser una pareja discutiendo con cifras: puede ser un juicio, un concurso, un antes y después, una cuenta atrás, un recorrido por una casa, un solo personaje que la va liando.

**2. Datos y guion.** Busca todas las cifras en un solo mensaje y abre la página antes de citar; sin página abierta, no entra. Una sola historia, gancho en los primeros 3 s, 150 a 200 palabras, sin nombrar países en la voz, sin «casi nadie». Fuente en pantalla.

```bash
npm run directo -- --proyecto=<id> --paso=nuevo
```

Escribe `proyectos/<id>/directo.json`:

```json
{ "titulo": "PLATOS", "musica": "fondo_casita_v1",
  "partes": [ { "texto": "Frase.", "pausa": 0.15, "sfx": [["banco_ampliado/golpe_seco_01", 0.05]] } ] }
```

Sonidos: `libreria/audio/sfx/banco_ampliado/` (nombre sin `.wav`). Música: `libreria/audio/musica/fondo_*.wav`.

**3. Voz.** `npm run directo -- --proyecto=<id> --paso=voz` en segundo plano. Mientras tanto, escribe las escenas.

**4. Escenas.** Reescribe entero `motor/escenas.js`, de una vez. Define `VIDEO`, `escenario()`, `ocultar()` y `planos({ at, add })`.

- `add(segundo, (t, u) => {...})`: un plano desde ese segundo; `u` es el tiempo dentro del plano. `at(parte, 'palabra')` da el segundo en que la voz la dice.
- Personajes `w` (ella) y `m` (él): `PO(c, t, { ...pose, op, lx, ly, yaw, pitch, roll, ar, al })`. Poses: `ANG SAD LAU SMK SHO FAKE`, `mx(a, b, k)`, `habla(t)` para la boca. Brazo: `{ p: muñeca, f: dedos, n: palma, e: codo, h: 'open|relax|grip|fist|point|pinch' }`.
- Cámara: `cu(c, distancia, altura, dx)`, `dos(u)`, `cam(px,py,pz, tx,ty,tz)`, `loc(c, x,y,z)` para poner un objeto en su mano.
- Construir: `mesh(geo, mat({color}), pos, padre)`, `lathe(perfil, mat, pos, padre)`, `rr(ancho,alto,fondo,radio)`, `cvt(w,h,dibujar)` (textura de lienzo), `glow(pos,color,tam,padre)`. `extra(obj)` para lo que sale en algunos planos (se oculta solo).
- Texto: `titulo(u, texto, y, tam, color, t0)`, `fuente(u, texto)`, dentro de `AL.f = () => {...}`. Los subtítulos salen solos (línea y≈1412).

**Los personajes son medio cuerpo:** siempre necesitan delante una mesa, mostrador, atril o ventanilla que tape de y≈-3.5 hacia abajo (hacia z≈2.3); sin eso flotan.

Calidad, lo que se nota:
- Un plano nuevo cada 1 a 3 s y **nunca el mismo encuadre más de dos veces**.
- Los personajes **hacen cosas** (cogen, rompen, esconden, señalan un objeto); no solo se miran.
- Al menos un chiste que se entienda sin sonido.
- En primer plano, nada tapa la cara; títulos por encima de la cabeza; nada bajo los subtítulos.

**5. Fotos.** `npm run directo -- --proyecto=<id> --paso=fotos` (32 repartidas). Para repetir algunas: `--fotos="s:3.1,s:40"`.

**6. Ojos nuevos.** Lanza **un** agente (`general-purpose`, modelo `sonnet`) con este encargo y las rutas completas de `salida/<id>/fotos/ultima/hoja*.jpg`:

> Mira solo estas hojas de fotogramas de un video vertical. No leas código ni otros archivos y no edites nada. Di como mucho 8 defectos, del peor al menor, con el segundo de cada uno: caras u objetos tapados, texto pisado, cosas cortadas o flotando, manos raras, encuadres repetidos, planos en los que no pasa nada, algo que no se entienda.

Corrige en **una sola ronda** lo que sea real y repite solo esas fotos.

**7. Video.** `npm run directo -- --proyecto=<id> --paso=video` en segundo plano. Sin consultar su avance.

**8. Entrega.** Envía `salida/<id>/<id>.mp4` y, con `--paso=medir`, el tiempo y los tokens. Tres líneas: duración, peor defecto que veas y qué no comprobaste (audio y movimiento, si no los revisaste). No se publica en redes; antes de publicar, el dueño sigue `vc-aprender`.

## Qué no hace este modo
No pasa por `npm run cerrar` ni por las compuertas de ritmo, visual y piezas: solo voz, nota de estética (informativa), ojos nuevos y el dueño. Dilo si el tema es legal, de salud o de dinero: nadie más leyó el guion.
