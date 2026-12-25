#!/bin/sh
# Puerta de entrada del guardián para Gemini, Antigravity y OpenCode (ver guardian_universal.mjs): sh guardian.sh <programa>
# Busca Node y, si no puede usarlo, no deja la acción sin control. Siempre termina en 0 con un JSON: con otro código, Gemini y
# Antigravity dejarían pasar la acción.
aqui=$(dirname "$0")
accion=$(cat)

for node in "$(command -v node)" "$HOME/.nodejs/bin/node" /usr/local/bin/node /usr/bin/node; do
  [ -x "$node" ] || continue
  respuesta=$(printf '%s' "$accion" | "$node" "$aqui/guardian_universal.mjs" "$1" 2>/dev/null)
  estado=$?
  # 126 y 127: ese Node existe pero este programa no puede ejecutarlo (está aislado, como los snap).
  [ $estado -eq 126 ] || [ $estado -eq 127 ] && continue
  case $respuesta in
    '{'*'}') printf '%s' "$respuesta" ;;
    *) printf '%s' '{"decision":"deny","reason":"[guardian] El control de VIDEOCODE fallo, asi que la accion no se ejecuta. Avisa al dueno."}' ;;
  esac
  exit 0
done

# Sin Node no funciona ninguna orden de VIDEOCODE ni se puede abrir su navegador. Queda proteger los archivos de los videos y los permisos.
if printf '%s' "$accion" | grep -Eq 'proyectos/|salida/_agente|regresion_visual|\.env\.local|ms-playwright|hooks\.json|guardian|candado|permiso_'; then
  printf '%s' '{"decision":"deny","reason":"[guardian] Este programa esta aislado y no puede ejecutar Node, asi que aqui no se pueden hacer videos ni comprobar los permisos. Pide al dueno que abra VIDEOCODE en la app de Antigravity, OpenCode o Claude Code."}'
else
  printf '{}'
fi
