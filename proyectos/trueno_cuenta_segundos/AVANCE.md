# Avance — trueno_cuenta_segundos

## Decisiones del dueño
- 2026-12-24 · Tema elegido por el dueño: «¿A qué distancia cayó ese rayo? Cuenta los segundos» (unos 3 s por kilómetro).
- Encargo: video corto y sencillo de prueba. Mínimo gasto con la máxima calidad. No limitar rondas de corrección.
- Perfil `corto_dinamico`: unos 35–40 s, unas 100–115 palabras, 5 o 6 beats.
- Se le ofreció dibujo 2D reutilizando personajes, animales y lugares ya hechos. El estilo lo elige él con muestras.
- Voz y render siempre en Google Colab.
- 2026-12-24 · Guion aprobado por el dueño («Aprobar guion»), con los tres arreglos de la lectura en frío. No cambiar palabras.
- El auto cerrado con techo metálico va en la descripción, no en la voz.

## Estado
- [x] Investigación y guion aprobados y compilados. Lectura en frío aprobada por un agente nuevo que solo vio el texto.
- [x] Voz y anclas: Compuerta 1 aprobada (38,2 s, velocidadVoz 1).
- [ ] Diseño de sonido (va con las escenas)

## Los 6,0 segundos reales (para `vc-audio` y las escenas)
El público cuenta con el video: del relámpago al trueno deben pasar 6,0 s exactos (180 fotogramas a 30 fps). La voz no cuenta.
1. Genera la voz y mide en `audio_tiempos.json` dónde termina «trueno» (beat 01).
2. Coloca el trueno entre 0,1 y 0,3 s después de esa palabra y antes de «Fueron». El relámpago va 6,0 s antes: se mueve el relámpago, no la voz. Debe caer entre 0,2 s y el final de «Cae un rayo», más o menos.
3. Si la voz sale corta y el relámpago quedaría antes de 0,2 s, alarga el final del beat 01: primero `pausaPostSeg` (pausa previa + posterior: máximo 0,62 s) y, si no basta, `duracionMinSeg` del beat 01. La compuerta de pausas no cuenta ese relleno. El beat 01 completo no pasa de 7,0 s (compuerta del gancho).
4. Si sale larga y el beat 01 pasa de 7,0 s, baja su `pausaPostSeg` o sube `velocidadVoz` (máximo 1,12). Nunca acortes los 6,0 s.
- **Se ve:** un solo destello suave; lluvia, persona y perro bajo el árbol; un número grande por segundo, del 1 al 6. El 6 aparece con el trueno.
- **Se oye:** lluvia continua y, si cabe bajo la voz, un tic suave por número. Al acabar la voz queda un hueco breve, solo con lluvia, y entra el trueno. Su cola baja bajo «Fueron seis segundos».
- La voz ocupa casi todo el conteo: el hueco sin voz es solo el tramo final, no seis segundos de silencio.
- Las pausas de `guion.json` se ajustaron a mano para la media del perfil (0,37–0,47 s). Si se recompila el guion, hay que volver a ponerlas.

## Tiempos medidos con la voz real (2026-12-24)
- **Relámpago: 0,200 s (fotograma 6). Trueno: 6,200 s (fotograma 186).** Exactamente 6,0 s (180 fotogramas).
- Números del conteo: 1 a 6 en 1,2 · 2,2 · 3,2 · 4,2 · 5,2 · 6,2 s.
- La palabra «trueno.» termina en 5,68 s; el trueno entra 0,52 s después (la voz salió corta: se aplicó el paso 3, así que no se cumple el margen de 0,1 a 0,3 s).
- Beat 01: 6,30 s (`pausaPostSeg` de 0,3 a 0,5 en `guion.json`). «Fueron» empieza en 6,40 s.

## Estilo elegido por el dueño (2026-12-24)
- «Ella y su perro, de cerca» (`estilo.json` → `cerca`): dibujo animado de noche, laboratorio 2D con personajes. Muestra en `proyectos/trueno_cuenta_segundos/muestras/cerca/`.
- Se le dijo que los anillos del sonido de la otra muestra (`muestras/lejos/`) pueden servir para explicar los 2 km en el beat 02.
- Defectos que se le reconocieron y hay que mejorar: la cara de cerca es muy simple y el perro apenas se asusta.

## Storyboard aprobado por el dueño (2026-12-24)
- Aprobado completo, con el vecino mayor en los beats 04 y 06.
- Avisado y aceptado: el susto del perro se actúa con el cuerpo (sin orejas ni cejas); no se toca `libreria/`.

## Escenas, primera parte: fotogramas clave (2026-12-24)
- Montados los 21 planos de los 6 beats (`utileria/planos.js`), con `tormenta.js` (elenco, correa, aro, conteo) y `sitios.js` (lugares). `escenas.json` sale de la partitura.
- Fotogramas: `salida/trueno_cuenta_segundos/styleframes.png` y `styleframes/beat_01..06.png`; un cuadro de cada plano en `planos_montados.png`.
- [ ] Falta la aprobación del dueño antes de animar.

## Fotogramas aprobados por el dueño (2026-12-24)
Aprobó `styleframes.png` para animar, con estas cinco correcciones prometidas:
1. Beats 05 y 06: el subtítulo no puede tapar la cara del perro (recomponer; revisar también 02 y 03).
2. Beat 03: el ojo lejano de ella se corta en el borde de la cara.
3. Beat 04: el vecino se ve con un solo ojo.
4. Beat 05: la carrera parece caminata.
5. Beat 02: los seis puntos deben llenarse con los segundos, no vaciarse.

## Escenas terminadas y controles (2026-12-24)
- Beats 01 a 06 animados, con las cinco correcciones aplicadas y efectos por palabra. Nadie ha escuchado aún la mezcla.
- QA de color: fallaba con los rangos generales (brillo 0,31 y saturación 0,49). El coordinador declaró `modoCine: true` en `proyecto.json`, el modo que `limites_duros.json` prevé para escenas nocturnas y dramáticas. No se cambió ningún umbral ni ningún color.
- Defectos conocidos: la mano no toca la puerta al cerrarse (05-4 y 06-4) y el subtítulo pisa los pies en 05-3 y 05-4.

## Render (2026-12-24)
- ⚠ Primer render (18:10) dañado: unos 80 fotogramas con bloques negros o descolocados que ninguna compuerta detectó. Se activó `capturaSegura: true` en `proyecto.json` y se repite el render. No publicar ese MP4.
- En Windows, `npm run cerrar` se lanza desde PowerShell: desde Git Bash el `tar` de GNU no entiende `C:` y falla el empaquetado para Colab.
- [x] 2026-12-24 · El dueño aprobó el video final («Apruebo el video»).
- [x] Publicación preparada: `publicacion.md` y `salida/trueno_cuenta_segundos/exportes/`. Falta que el dueño la suba y elija fecha.
- Render bueno (18:35): `salida/trueno_cuenta_segundos/trueno_cuenta_segundos.mp4`, 38,2 s, 1.146 fotogramas, sin bloques negros ni imágenes descolocadas (revisados todos). Tardó 986 s: la captura segura va a 1,2 imágenes por segundo.
- `scripts/render_video.mjs`: `capturaSegura` añade ahora `--disable-gpu-compositing`. No bajar a una sola foto por imagen: en unos 150 fotogramas la primera foto aún no coincidía con la buena.
