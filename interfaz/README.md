# Interfaz web local

```bash
npm run interfaz            # http://127.0.0.1:3456 (otro puerto: -- --puerto=4000)
```

Es para **administrar** videos, no para producirlos: el dueño no debe ver estaciones, beats, compuertas, rutas, registros ni Colab.

- **Videos:** dos niveles, en el orden en que avanza un video. Borradores (ideas, de prueba), Activos (en producción, por publicar) y Cerrados (publicados, archivados). Están en `GRUPOS`, de `publico/secciones.js`; de ahí salen las pestañas y el menú.
- **Cola:** la única lista de lo que toca hacer, en orden. No es una sección: un video sigue en la suya y además puede estar en la cola. Lo pendiente entra solo; el dueño y los agentes la ordenan, añaden y quitan con las mismas funciones (`ponerEnCola` y `quitarDeCola`, de `scripts/cola.mjs`), y todos leen `calcularCola().lista`. No crees otra lista aparte.
- **Un video:** verlo, en qué va, pedirle algo a Claude, ponerle fecha, descargar, copiar los textos de cada red, corregir lo que dice o moverlo de sección.
- **Mover de sección:** clic derecho sobre cualquier video, su botón ⋯ o «Mover a…». El menú enseña todas las secciones y por qué no puede ir a alguna; después se puede deshacer. Con varios elegidos vale para todos.
- **Otra versión:** en el menú ⋯ o en la página del video. Copia guion, voz y escenas a `<id>_v2`, `_v3`… con lo que el dueño quiere corregir; el original no cambia. Lo hace `scripts/versiones.mjs`, igual que `npm run version:nueva`. Con varias versiones, el título lleva delante «Versión 2 · » y la página del video enseña todas para pasar de una a otra (`versiones`, de `datos.mjs`). Pruebas: `npm run probar:versiones`.
- **Verificar:** una sola pregunta por reel («¿Es el mismo video?») con los dos videos a la vista; se puede deshacer y pasar al anterior o al siguiente, también si ya está verificado. Lo secundario va plegado. En «Ordenar videos», varios a la vez: marcar como publicados (con día o sin recordarlo), mover de sección y papelera.
- **Videos cuyo MP4 ya no está:** la imagen sale de `salida/<id>/fotos/identificar/`. Se genera en Colab con `npm run fotos -- --proyecto=<id> --fotos="s:1.5,s:3,s:6" --carpeta=identificar`.
- **Capturas de rendimiento:** en cada video publicado, al verificar su reel y en «Verificar → Faltan capturas», que reúne los publicados sin ninguna aunque su reel no esté en el reporte de Meta. Con botón, arrastrando o pegando. Las lee Claude con `vc-aprender`.
- **Rendimiento:** los reportes «Resumen» de Meta que haya en `Reportes de rendimiento/`, cruzados con cada video.

| Archivo | Qué hace |
|---|---|
| `servidor.mjs` | Páginas, API, archivos de `salida/` y avisos en vivo. Sin Vite ni dependencias. |
| `datos.mjs` | Lee los proyectos y traduce el pizarrón a palabras del dueño (`ETAPAS`). Recalcula solo lo que cambió. |
| `proyectos/<id>/idea.json` | Lo que se lee en «Ideas»: `titulo`, `resumen` y `texto` (frases propuestas), sin nada técnico. Una carpeta con un plan y sin guion ni proyecto es una idea; al guardar una nueva, escribe este archivo. |
| `secciones.mjs` | **Única** fuente de las secciones: en cuál está cada video (`faseDe`), a cuáles puede ir (`destinosDe`) y cómo pasa (`mover`). Las pantallas muestran `fase` y `destinos`; no repitas reglas en `publico/`. Una prueba solo llega a «Por publicar» si pasa sus revisiones, salvo que antes fuera un video normal y no haya cambiado. Pruebas: `npm run probar:secciones`. |
| `administracion.mjs` | Día para publicar. Todo lo que decide el dueño lo guarda `scripts/registro_canal.mjs` en `reglas/cola.json`, el mismo registro de `npm run cola` y de los agentes: no guardes aparte ninguna de sus decisiones. |
| `capturas.mjs` | Capturas de Meta en `proyectos/<id>/rendimiento/`. Quitar una la mueve a `salida/_capturas_quitadas/`. |
| `papelera.mjs` | Eliminar mueve a `salida/_papelera/`; solo desde ahí se borra del todo. No deja quitar un proyecto que use otro video o el sistema. |
| `textos_publicacion.mjs` | Título, texto y primer comentario de cada red, desde `publicacion.md`. Descarta notas internas. |
| `trabajos.mjs` | Lista cerrada de trabajos. Hoy solo «Terminar el video» (`cerrar_video.mjs`). |
| `rendimiento.mjs` | Reportes de Meta. A qué video pertenece cada reel lo decide `scripts/aprendizajes.mjs`; no lo adivines aquí. |
| `miniaturas.mjs` | Portadas en `salida/_miniaturas/`, de una en una y con prioridad baja. |
| `publico/` | Pantallas sin compilar. `mensajes.js` guarda los mensajes para pegar en Claude: lo técnico va ahí. |

## Reglas

- Todo texto en pantalla debe entenderlo alguien que no sabe cómo se fabrica el video. Si un fallo es técnico, lo atiende Claude: aquí solo se dice que hay detalles por corregir.
- La PC no hace trabajo pesado: voz, render y revisiones van a Colab por sus propios scripts. Nunca uses aquí `--local` ni `--forzar`.
- No recorras `salida/` entera (miles de archivos, varios GB). La única excepción es medir el peso de cada proyecto en «Verificar».
- Un reel está verificado cuando su clave está en `publicaciones` de `salida/_rendimientos_enlaces.json`; `scripts/aprendizajes.mjs` lo respeta.
- El estado sale de `scripts/pizarron.mjs`; no lo calcules otra vez aquí.
- Cerrar la interfaz detiene el trabajo que se haya lanzado desde ella.

Las interfaces anteriores (`/panel`, `/estudio` y `npm run panel`) están en `_retirado/interfaz_2026-12-25/`.
