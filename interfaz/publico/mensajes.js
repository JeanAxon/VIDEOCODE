// Mensajes que el dueño pega en Claude. Lo técnico (rutas y skills) va dentro del mensaje, nunca en la pantalla.
import { sinVersion } from './util.js';

const pedido = (nota) => (nota.trim() ? `\n\nIndicaciones del dueño:\n${nota.trim()}` : '');

export const mensajeContinuar = (p, nota = '', partesSinVoz = []) => `Continúa el video «${sinVersion(p.titulo)}» (${p.id}).
Lee primero proyectos/${p.id}/PIZARRON.md y sigue su «Siguiente paso»: carga solo la skill y los archivos que indica.${p.version ? `\nEs otra versión de ${p.version.de}, que se queda como está: ya trae el guion, la voz y las escenas. Aplica primero las correcciones, con las piezas y animaciones actuales de VIDEOCODE donde mejoren lo que hay (en Flash 3D, compara motor/ con .agents/skills/vc-directo/base/), y vuelve a hacer el video. No rehagas lo que ya está bien.${p.version.nota ? `\nQué corregir: ${p.version.nota}` : ''}` : ''}${partesSinVoz.length ? `\nEl texto de estos beats cambió y su voz ya no coincide; vuelve a grabarla: ${partesSinVoz.join(', ')}.` : ''}${pedido(nota)}`;

export const mensajeEmpezar = (p, nota = '') => p.esIdea ? `Produce el video «${sinVersion(p.titulo)}» (${p.id}): es una idea que tenía guardada. Usa la skill vc-producir-video. En proyectos/${p.id}/ está el plan; idea.json trae el resumen y el texto propuesto. El plan puede ser antiguo: aprovecha el tema y el texto, comprueba todos los datos y, en lo demás, sigue las reglas actuales de VIDEOCODE.${pedido(nota)}` : `Produce el video «${sinVersion(p.titulo)}» (${p.id}): Usa la skill vc-producir-video. Revisa primero lo que ya hay hecho en proyectos/${p.id}/ y dime qué se aprovecha antes de rehacer nada.${pedido(nota)}`;

export const mensajeOficial = (p) => `Me gusta el video de prueba «${sinVersion(p.titulo)}» (${p.id}) y quiero publicarlo. Pásalo a oficial con npm run prueba -- --proyecto=${p.id} --oficial --confirmado-en-chat, corrige lo que esa orden indique y prepara sus textos de publicación con la skill distribucion-multired.`;

export const mensajeTextos = (p) => `Prepara los textos para publicar el video «${sinVersion(p.titulo)}» (${p.id}) en Facebook, TikTok, YouTube e Instagram: título, texto y primer comentario de cada red. Usa la skill distribucion-multired y guárdalos en proyectos/${p.id}/publicacion.md.`;

export const mensajeCapturas = () => 'Añadí capturas de rendimiento de mis videos publicados. Usa la skill vc-aprender: lee en una sola pasada todas las que falten, guarda los datos y dime en pocas palabras qué funcionó, qué falló y qué cambiar en el próximo video.';

export const mensajeNuevo = (tema) => `Quiero producir un video nuevo. Usa la skill vc-producir-video.${pedido(tema)}`;
