#!/usr/bin/env bash
set -u

RAIZ="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)"
cd "$RAIZ" || exit 1

PUERTO="${1:-${PORT:-3456}}"
URL="http://127.0.0.1:${PUERTO}"

pausar_si_interactivo() {
  if [ -t 0 ]; then
    echo
    read -r -p "Presiona Enter para cerrar..." _
  fi
}

abrir_navegador() {
  if command -v xdg-open >/dev/null 2>&1; then
    nohup xdg-open "$1" >/dev/null 2>&1 &
  elif command -v gio >/dev/null 2>&1; then
    nohup gio open "$1" >/dev/null 2>&1 &
  elif command -v sensible-browser >/dev/null 2>&1; then
    nohup sensible-browser "$1" >/dev/null 2>&1 &
  else
    echo "[AVISO] No se pudo abrir el navegador automaticamente. Abre manualmente: $1"
  fi
}

puerto_activo() {
  node -e '
    const net = require("node:net");
    const socket = net.connect({ host: "127.0.0.1", port: Number(process.argv[1]) });
    socket.setTimeout(500);
    socket.on("connect", () => { socket.destroy(); process.exit(0); });
    socket.on("timeout", () => { socket.destroy(); process.exit(1); });
    socket.on("error", () => process.exit(1));
  ' "$1" 2>/dev/null
}

echo "=================================================="
echo "  VIDEOCODE - Interfaz local"
echo "=================================================="
echo
echo "  Direccion: ${URL}"
echo

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] No se encontro Node.js en PATH."
  echo "Instala Node.js LTS y vuelve a ejecutar este archivo."
  pausar_si_interactivo
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "[INFO] Instalando dependencias por primera vez..."
  if ! npm install; then
    echo "[ERROR] Fallo la instalacion de dependencias."
    pausar_si_interactivo
    exit 1
  fi
fi

# Si ya hay un servidor escuchando, abrir navegador directamente
if puerto_activo "$PUERTO"; then
  echo "[INFO] VIDEOCODE ya esta en ejecucion en ${URL}"
  echo "[INFO] Abriendo la interfaz..."
  abrir_navegador "$URL"
  sleep 2
  exit 0
fi

echo "[INFO] Iniciando la interfaz en ${URL}"
echo "[INFO] Presiona Ctrl+C o cierra esta ventana para detenerlo."
echo

# Abrir el navegador automaticamente en cuanto el servidor responda
(
  for _ in $(seq 1 20); do
    if puerto_activo "$PUERTO"; then
      abrir_navegador "$URL"
      exit 0
    fi
    sleep 0.3
  done
) &

node interfaz/servidor.mjs --puerto="$PUERTO"
CODIGO=$?

echo
if [ "$CODIGO" -ne 0 ] && [ "$CODIGO" -ne 130 ]; then
  echo "[ERROR] El servidor se detuvo con codigo ${CODIGO}."
  pausar_si_interactivo
fi

exit "$CODIGO"
