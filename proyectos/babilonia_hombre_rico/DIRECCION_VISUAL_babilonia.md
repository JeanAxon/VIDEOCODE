# Dirección visual — `babilonia_hombre_rico`

> Reglas obligatorias para reescribir los beats. El beat de referencia **implementado y aprobado** es
> `proyectos/babilonia_hombre_rico/beats/beat_01.js`: cópialo como plantilla.
> Helpers disponibles en `proyectos/babilonia_hombre_rico/utileria/puestaEnEscena.js`.

## 1. Leyes de física (no negociables)

1. **Nada flota.** Todo objeto tiene apoyo: el suelo (`SUELO_Y = 0.09`), una mesa, una pared o la mano de un personaje.
   Usa `plantarEn(grupo, x, z)` o `anclarAlSuelo(grupo)`; nunca dejes un prop a media altura con `position.set(x, 0.18, z)`.
2. **Los pies tocan el suelo.** Los personajes se colocan con `plantarEn(personaje.grupo, x, z)`. Prohibido `y = 0.18` heredado.
3. **Nadie atraviesa nada.** Deja ≥ 0.6 unidades entre personajes y ≥ 0.4 entre un personaje y un prop.
4. **La escala es humana.** Ningún prop supera 1.6 × la altura de un personaje (2.55 u) salvo arquitectura y el árbol de oro.
   Monedas, joyas y bolsas de la suerte: entre 0.3 y 1.2 u.
5. **La gravedad existe.** Lo que cae usa `caerAlSuelo(objeto, t, { tInicio, duracion, alturaInicial })`
   o `fisicaProyectil`/`animarReboteCaida` de la librería. Nada de joyas o vidrios suspendidos en el aire.
6. **Quien habla, mira.** Usa `mirarA(personaje.grupo, [x, y, z])` hacia el interlocutor u objeto del beat.
   Si el personaje se desplaza, debe usar `caminar` y girar hacia su dirección de avance.
7. **La cámara no atraviesa el suelo** (`alto` mínimo 0.42) ni entra dentro de un personaje.

## 2. Gramática de cámara (2–3 planos por beat)

| Recurso | Cuándo | Helper |
|---|---|---|
| General de contexto | abrir el beat / establecer lugar | `planoGeneral(centro, {dist, fov, alto})` |
| Plano medio | diálogo, reacción, decisión | `planoMedio(centro)` |
| Detalle / inserto | el objeto que la frase nombra (bolsa, tablilla, monedas, joyas, escudo) | `planoDetalle(centro)` |
| Contrapicado | poder, amenaza, frase de Algamish | `contrapicado(centro)` |
| Picado | derrota, pérdida, soledad | `picado(centro)` |
| Perfil | dos personajes enfrentados | `perfil(centro, {lado})` |
| Dolly / grúa | un solo movimiento largo, solo si el beat lo pide | `tomaDesliz(desde, hasta)` |

Reparto: `montarSecuencia(duracion, [{peso, plano}, ...])` devuelve los planos con `t0/t1`
y se ejecutan con `r.camaraCine.secuenciaPlanos(tLocal, planos)`.

Reglas:
- Primer plano: contexto o acción clara (30–40 % del beat).
- Segundo plano: el sujeto de la frase (30 %).
- Tercer plano: inserto o emoción (30–40 %), nunca repetir el mismo encuadre.
- Cada corte cae sobre un cambio de frase del guion, no a mitad de palabra.
- Respeta el eje (180°): si Algamish está a la derecha, no lo cruces al otro lado.

## 3. Guion de planos por beat

| Beat | Escena | Plano 1 | Plano 2 | Plano 3 |
|---|---|---|---|---|
| 1 | Arkad y la bolsa vacía | general Puerta de Ishtar | detalle bolsa en el suelo | medio Arkad decidido |
| 2 | Escribe tablilla, gana poco | medio escribiendo | detalle tablilla | detalle bolsa desinflada |
| 3 | Llega Algamish | general entrada | perfil Algamish/Arkad | detalle pergamino sellado |
| 4 | Trato nocturno, trabaja toda la noche | general nocturno | perfil del trato | detalle tablilla + chispas |
| 5 | Amanecer, copia perfecta | general amanecer | detalle tablilla terminada | medio Algamish paga |
| 6 | La ley del 10 % | contrapicado Algamish | medio Arkad escucha | detalle placa `LEY IX · 10 %` |
| 7 | "¿No es todo mío?" señala oficios | perfil discusión | plano medio Arkad | detalle bolsa / mercado |
| 8 | "Les pagas a todos menos a ti" | medio Algamish señala | detalle bolsa vacía | picado Arkad |
| 9 | Empieza a ahorrar | detalle monedas en el suelo | medio Arkad | detalle pilas creciendo |
| 10 | Un año después | general plaza | perfil Algamish pregunta | medio Arkad orgulloso |
| 11 | Invierte con Azmur (joyas) | general mercado | medio Azmur | detalle joyas sobre un paño en el suelo |
| 12 | Le estafaron, vidrio pintado | contrapicado carcajada | detalle vidrios cayendo (física) | picado Arkad hundido |
| 13 | Lo perdió todo, pero vuelve | picado Arkad | medio se levanta | detalle monedas nuevas |
| 14 | Presta a Agger (escudos) | general taller | medio Agger con el escudo apoyado | detalle monedas devueltas |
| 15 | Se come las ganancias | general festín | detalle pilas vaciándose | contrapicado Algamish |
| 16 | Interés compuesto | detalle monedas apiladas | medio Arkad | general árbol de oro |
| 17 | Años después, hereda tierras | general plaza | perfil Algamish entrega | contrapicado Arkad rico |
| 18 | Cierre y pregunta | general heroico | medio Arkad | tarjeta de pregunta (ya existe) |

## 4. Props: dónde se apoyan

| Prop | Apoyo | Escala |
|---|---|---|
| `bolsa` | suelo, junto al pie del personaje | ≤ 1.0 |
| `pilas` | suelo | 0.8–1.2 |
| `cofre` | suelo | 1.0 |
| `joyas` | suelo sobre un paño (no en el aire) | 1.0 |
| `escudo` | apoyado de canto contra el suelo/pared o en la mano | 1.0 |
| `tablilla` | suelo o en las manos del escriba | 0.86 |
| `arbolOro` | nace del suelo | 1.0 |
| `cartelOro` | suspendido con cuerdas visibles o sobre su poste; si no hay soporte, no lo uses | 0.92 |

Si un prop debe estar "en el aire" por la historia, debe verse el soporte (cuerda, poste, brasero) o caer con física.

## 6. Acciones literales (el personaje HACE lo que dice el narrador)

Usa `utileria/acciones.js`; cada acción llama a la animación base y luego corrige el rig.

| Frase / idea | Acción obligatoria | Helper |
|---|---|---|
| "copiaba textos a mano" / "trabajó toda la noche" | sentado al banco, inclinado sobre la tablilla en la mesa, mano derecha trazando signos | `escribirSentado(personaje, {t, progreso})` |
| "la copia estaba perfecta" | de pie sosteniendo la tablilla con las dos manos | `sostenerTablilla(...)` |
| "empezó a ahorrar / pagate primero" | en cuclillas dejando caer la moneda en la bolsa | `depositarEnBolsa(...)` |
| "le prestó su plata" / "se lo dio" | brazo extendido entregando | `entregarObjeto(...)` |
| "recibió con intereses" | dos manos al frente recibiendo | `recibirObjeto(...)` |
| "lo perdió todo" | de rodillas, cabeza baja | `derrotadoDeRodillas(...)` |
| "pero no se rindió" | se yergue, mentón alto | `erguirse(...)` |
| "señaló al panadero" | brazo extendido señalando | `señalarHacia(...)` |
| "gastó sus ganancias en una fiesta" | copa en alto, torso meciéndose | `festejar(...)` |

Reglas: la acción debe ser reconocible en el primer segundo del plano y no debe contradecir el texto; si el personaje está sentado o arrodillado, la cadera baja y las piernas se doblan (nunca se mueve de pie "celebrando" mientras el narrador dice que trabaja).

## 7. Errores que el revisor rechaza

- Objetos gigantes o flotando sin apoyo.
- Personajes con los pies en el aire o hundidos hasta la rodilla.
- Un único plano estático de 7 s.
- Dos beats con el mismo encuadre.
- Texto 3D ilegible o cartel cortado por el encuadre (los carteles deben caber con 5 % de margen).
- Personaje mirando a cámara sin motivo.
- Subtítulos tapados por props.
