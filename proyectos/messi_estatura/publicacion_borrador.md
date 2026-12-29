# Borrador de publicación multired — `messi_estatura`

> **Borrador, no es el paquete oficial.** `npm run paquete:publicacion` aún no lo genera porque falta `salida/messi_estatura/qa_resultados.json`. Cuando el QA pase, se ejecuta ese comando y se llevan estos textos al paquete.

## 1. Ficha y pendientes

| Campo | Valor |
|---|---|
| Titular base | Messi iba a medir 1,60 |
| Beats | 23 |
| Duración de la voz | 181,6 s |
| Calendario | Sin fecha asignada (máximo 1 por día) |

- [ ] **Duración:** YouTube solo cuenta como Short un video vertical de hasta 3 minutos (180 s). Sobran al menos 1,6 s ([ayuda de YouTube](https://support.google.com/youtube/answer/15424877?hl=en)). Instagram, según Buffer, no recomienda a personas que no te siguen los Reels de más de 3 minutos ([Buffer](https://buffer.com/resources/instagram-reels-length), visto en buscador, sin confirmar en la ayuda de Instagram).
- [ ] Video final y QA completo
- [ ] Escucha humana de `mezcla_pro.wav`
- [ ] Portada: titular y Messi limpios en `frame_0.png`
- [ ] Fecha reservada en el calendario
- [ ] Créditos de sonido: si tras la mezcla existe `salida/messi_estatura/creditos_sonido.txt`, copiarlo al final de cada descripción
- [ ] Alertas de QA, si las hay
- [ ] Comentario fijado en el minuto 1

**Idea central:** el tratamiento le dio a Messi centímetros; ver el partido antes que los demás lo puso él.

---

## 2. Facebook Reels (prioridad principal)

### Descripción
```text
¿Tu hijo es el más bajito del equipo? Messi iba a medir como mucho 1,60, según su propio médico.

El tratamiento le dio centímetros y el Barcelona le dio una oportunidad. Lo que hace sin la pelota casi nadie lo ve.

Mándaselo a ese papá que quiere sacar a su hijo por bajito.

Información general, no consejo médico: la hormona de crecimiento solo la indica un especialista. Estadísticas con corte a diciembre de 2026.

#Messi #CristianoRonaldo #futbol
```

### Comentario fijado (minuto 1)
> Cristiano tiene más goles y más Champions. Messi, más Balones de Oro y un Mundial. Si solo pudieras quedarte con uno en tu equipo, ¿a quién eliges?

---

## 3. TikTok

### Copy
```text
Cuánto iba a medir Messi sin tratamiento: como mucho 1,60. Terminó en 1,69 y le sacó provecho.

Información general, no consejo médico: la hormona de crecimiento solo la indica un especialista. Estadísticas con corte a diciembre de 2026.

#Messi #CristianoRonaldo #Barcelona #futbolinfantil
```

### Comentario fijado
> Haz la prueba en casa: corre con pasos cortos y gira de golpe. Luego, con zancadas largas. ¿Con cuál te costó más frenar?

---

## 4. YouTube Shorts

### Título
Messi iba a medir 1,60: qué lo hizo tan bueno

### Descripción
```text
Messi iba a medir como mucho 1,60, según su propio médico. Cómo creció, quién creyó en él y qué ventaja tiene sin la pelota.

- A los once años medía 1,30 y le tocaba una inyección cada noche.
- Al directivo Carles Rexach le bastó con verlo diez minutos.
- Empieza muchos partidos caminando: así estudia al rival, según contó Valverde.
- Cristiano suma más goles y más Champions; Messi, más Balones de Oro y más pases de gol.

Información general, no consejo médico: la hormona de crecimiento solo la indica un especialista. Estadísticas con corte a diciembre de 2026.

#Messi #CristianoRonaldo #futbol
```

### Comentario fijado
> Pon cualquier partido de Messi y míralo solo a él los primeros minutos. Vuelve y cuenta qué viste.

---

## 5. Instagram Reels

### Copy
```text
Messi iba a medir como mucho 1,60.

- A los once años medía 1,30.
- Con trece era el más bajito de la cancha en su prueba con el Barcelona.
- Terminó midiendo 1,69 y contó que por ser más chico también era más ágil.

Mándaselo por mensaje a ese papá que quiere sacar a su hijo por bajito.

Información general, no consejo médico: la hormona de crecimiento solo la indica un especialista. Estadísticas con corte a diciembre de 2026.

#Messi #CristianoRonaldo #futbolinfantil #Barcelona
```

### Comentario fijado
> ¿A quién conoces que era el más bajito del equipo y jugaba mejor que todos? Etiquétalo.

---

## 6. Piezas derivadas

### Post corto (Facebook / Threads / X)
Messi iba a medir como mucho 1,60, según su propio médico.

El tratamiento solo repuso la hormona que le faltaba.
Terminó midiendo 1,69.
Ver el partido antes que los demás lo puso él.

Si tu hijo es el más bajito del equipo, ¿lo sacas o lo dejas jugar?

### Esqueleto de carrusel
1. **Portada:** Messi iba a medir 1,60.
2. **El problema:** A los once años medía 1,30. Su cuerpo no fabricaba suficiente hormona de crecimiento.
3. **La oportunidad:** Con trece años era el más bajito de la cancha. A Rexach le bastó con verlo diez minutos.
4. **Lo que casi nadie ve:** Empieza muchos partidos caminando. Valverde contó que así estudia al rival.
5. **Qué hacer:** Pon cualquier partido suyo y míralo solo a él los primeros minutos.
6. **Cierre:** Mándaselo a ese papá que quiere sacar a su hijo por bajito. Que primero lo mire jugar y después lo mida.

---

## 7. Comprobación de datos (2026-12-24, uso interno)

Pendiente de pasar a `investigacion.md` por el agente de la estación `guion`: el reparto no deja que lo escriba `publicacion`.

Ningún dato revisado de los beats 16 y 18 a 21 resultó falso ni ha cambiado. Los totales varían según quién cuente; el guion no da totales exactos de goles.

| Beat | Afirmación | Resultado | Fuente abierta |
|---|---|---|---|
| 16 | Cristiano suma más goles | Vigente: 991 a 937 (corte 18-12-2026). Antes del partido del 23-12, 991 según la liga saudí y 990 según Opta | https://messixronaldo.com/all-time-stats/ y https://blog.ke.sportpesa.com/2026/12/23/cristiano-ronaldo-road-to-1000-goals/ |
| 16 | Cristiano suma más Champions | Vigente: 5 (2008, 2014, 2016, 2017, 2018) a 4 (2006, 2009, 2011, 2015) | https://messixronaldo.com/messi-vs-ronaldo-champions-league/ |
| 18 | Messi tiene 39 años | Vigente: nació el 24-06-1987; cumple 40 el 24-06-2027 | https://en.wikipedia.org/wiki/Lionel_Messi |
| 18 | Más regates completados que nadie en el último Mundial | Vigente: 28; Yamal, segundo, 27 (Squawka). Es el total, no el promedio por partido; el guion dice «completó más» | https://www.sofascore.com/news/world-cup-2026-season-review-who-ran-the-show y https://www.allfootballapp.com/articles/4858964-messi-tops-world-cup-successful-dribbles |
| 19 y 20 | De 2008 a 2017 solo ganaron ellos, 5 a 5; hoy 8 a 5 | Vigente: el de 2026 fue para Harry Kane | https://www.withinnigeria.com/2026/10/27/ballon-dor-winners-1956-to-2026-full-list-as-harry-kane-ends-englands-25-year-wait/?amp=1 |
| 20 | A Cristiano le falta el Mundial | Vigente: el de 2026 lo ganó España, 1-0 a Argentina | https://en.wikipedia.org/wiki/2026_FIFA_World_Cup |
| 21 | Unos 150 pases de gol más | Vigente: 419 a 269 = 150 (Transfermarkt vía Marca, octubre de 2026). Con una definición más amplia, 468 a 309 = 159 | https://www.beinsports.com/en-us/soccer/articles/messi-vs-cristiano-ronaldo-who-wins-the-goals-and-assists-battle-2026-10-30 y https://messixronaldo.com/all-time-stats/ |
