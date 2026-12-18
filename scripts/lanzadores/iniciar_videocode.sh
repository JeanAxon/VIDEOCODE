#!/usr/bin/env bash
# ============================================================
#  VIDEOCODE - Lanzador para Linux (Ubuntu y derivados)
#  Uso:  ./iniciar_videocode.sh [PUERTO]
#  (por defecto 3456; tambien respeta la variable PORT)
# ============================================================
set -u

# Ir a la carpeta del script (funciona aunque se lance desde otro lugar)
cd "$(dirname "$0")/../.." || { echo "[ERROR] No se pudo entrar a la carpeta del proyecto."; exit 1; }

PUERTO="${1:-${PORT:-3456}}"
URL="http://127.0.0.1:${PUERTO}"

echo "=================================================="
echo "  VIDEOCODE - Estudio Unificado (v2)"
echo "=================================================="
echo "  Panel: ${URL}/panel"
echo

# --- Node.js ---
if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] No se encontro Node.js en PATH."
  echo "        Instala Node.js LTS (>= 18) con:"
  echo "          sudo apt update && sudo apt install -y nodejs npm"
  echo "        (o usa nvm: https://github.com/nvm-sh/nvm)"
  exit 1
fi

# --- ffmpeg (miniaturas y render) ---
if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "[AVISO] ffmpeg no esta instalado. Las portadas se veran mas pesadas y no habra render."
  echo "        Instalalo con:  sudo apt install -y ffmpeg"
  echo
fi

# --- Dependencias ---
if [ ! -d node_modules ]; then
  echo "[INFO] Instalando dependencias por primera vez (npm install)..."
  if ! npm install; then
    echo "[ERROR] Fallo la instalacion de dependencias."
    exit 1
  fi
fi

# --- Funcion: abrir navegador ---
abrir_navegador() {
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "${URL}/panel" >/dev/null 2>&1 &
  elif command -v gio >/dev/null 2>&1; then
    gio open "${URL}/panel" >/dev/null 2>&1 &
  else
    echo "[INFO] Abre manualmente: ${URL}/panel"
  fi
}

# --- Detectar si el puerto ya esta escuchando ---
puerto_ocupado() {
  if command -v ss >/dev/null 2>&1; then
    ss -ltn 2>/dev/null | grep -Eq "127\.0\.0\.1:${PUERTO}([[:space:]]|$)|0\.0\.0\.0:${PUERTO}([[:space:]]|$)|\[::\]:${PUERTO}([[:space:]]|$)"
  elif command -v lsof >/dev/null 2>&1; then
    lsof -iTCP:"${PUERTO}" -sTCP:LISTEN >/dev/null 2>&1
  elif command -v netstat >/dev/null 2>&1; then
    netstat -ltn 2>/dev/null | grep -Eq ":${PUERTO}([[:space:]]|$)"
  else
    return 1
  fi
}

if puerto_ocupado; then
  echo "[INFO] VIDEOCODE ya esta en ejecucion en ${URL}"
  echo "[INFO] Abriendo el panel de produccion..."
  abrir_navegador
  exit 0
fi

echo "[INFO] Iniciando servidor local + Vite en ${URL}"
echo "[INFO] Presiona Ctrl+C o cierra esta terminal para detenerlo."
echo

# Abrir el navegador automaticamente tras ~3 segundos
( sleep 3; abrir_navegador ) &

# Iniciar servidor (reemplaza el proceso para que Ctrl+C lo detenga limpiamente)
node interfaz/servidor.mjs --puerto="${PUERTO}"
CODIGO=$?

echo
if [ "${CODIGO}" -ne 0 ]; then
  echo "[ERROR] El servidor se detuvo con codigo ${CODIGO}."
fi
exit "${CODIGO}"
