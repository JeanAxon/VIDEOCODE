# Interfaz web local

```bash
npm run interfaz            # http://127.0.0.1:3456 (otro puerto: -- --puerto=4000)
```

Es para **administrar** videos, no para producirlos: el dueño no debe ver estaciones, beats, compuertas, rutas, registros ni Colab.

- **Videos:** en producción, por publicar, publicados y archivados.
- **Un video:** verlo, en qué va, pedirle algo a Claude, ponerle fecha, descargar, copiar los textos de cada red, marcarlo como publicado, corregir lo que dice o archivarlo.
- **Verificar:** una sola pregunta por reel («¿Es el mismo video?») con los dos videos a la vista; se puede deshacer y pasar al anterior o al siguiente, también si ya está verificado. Lo secundario va plegado. En «Ordenar videos»: cola, archivo y papelera.
- **Videos cuyo MP4 ya no está:** la imagen sale de `salida/<id>/fotos/identificar/`. Se genera en Colab con `npm run fotos -- --proyecto=<id> --fotos="s:1.5,s:3,s:6" --carpeta=identificar`.
- **Capturas de rendimiento:** en cada video publicado y al verificar su reel, con botón, arrastrando o pegando. Las lee Claude con `vc-aprender`.
- **Rendimiento:** los reportes «Resumen» de Meta que haya en `Reportes de rendimiento/`, cruzados con cada video.

| Archivo | Qué hace |
|---|---|
| `servidor.mjs` | Páginas, API, archivos de `salida/` y avisos en vivo. Sin Vite ni dependencias. |
| `datos.mjs` | Lee los proyectos y traduce el pizarrón a palabras del dueño (`ETAPAS`). Recalcula solo lo que cambió. |
| `proyectos/<id>/idea.json` | Lo que se lee en «Ideas»: `titulo`, `resumen` y `texto` (frases propuestas), sin nada técnico. Una carpeta con un plan y sin guion ni proyecto es una idea; al guardar una nueva, escribe este archivo. |
| `administracion.mjs` | Archivado, cola, fecha y publicado, en `salida/_administracion.json`. |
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
