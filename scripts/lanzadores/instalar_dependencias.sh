#!/usr/bin/env bash
# ============================================================
#  VIDEOCODE - Instalador de dependencias para Ubuntu/Linux
#  Instala: Node.js, ffmpeg, Python venv y las librerias del audio.
#  Uso:  chmod +x instalar_dependencias.sh && ./instalar_dependencias.sh
#  (pide sudo para los paquetes del sistema)
# ============================================================
set -u
cd "$(dirname "$0")/../.." || { echo "[ERROR] No se pudo entrar a la carpeta del proyecto."; exit 1; }

echo "=================================================="
echo "  VIDEOCODE - Instalacion de dependencias (Linux)"
echo "=================================================="

# 1) Paquetes del sistema
echo "[1/5] Paquetes del sistema (ffmpeg, python3-venv, build-essential)..."
sudo apt update
sudo apt install -y ffmpeg python3 python3-venv python3-pip build-essential curl ca-certificates || {
  echo "[ERROR] Fallo la instalacion de paquetes apt."; exit 1;
}

# 2) Node.js
if ! command -v node >/dev/null 2>&1; then
  echo "[2/5] Instalando Node.js LTS (NodeSource 20.x)..."
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt install -y nodejs
else
  echo "[2/5] Node.js ya instalado: $(node -v)"
fi

# 3) Dependencias Node del proyecto
echo "[3/5] npm install..."
npm install || { echo "[ERROR] Fallo npm install."; exit 1; }

# 4) Entorno Python para Qwen3-TTS + faster_whisper
echo "[4/5] Creando entorno Python (.venv_qwen3)..."
python3 -m venv .venv_qwen3 || { echo "[ERROR] No se pudo crear el venv."; exit 1; }
# shellcheck disable=SC1091
source .venv_qwen3/bin/activate
pip install -U pip setuptools wheel
pip install soundfile numpy faster-whisper || echo "[AVISO] Fallo instalar soundfile/numpy/faster-whisper."

# PyTorch segun GPU
if command -v nvidia-smi >/dev/null 2>&1; then
  echo "  NVIDIA detectada: instalando PyTorch con CUDA (12.1)..."
  pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu121 \
    || echo "[AVISO] Fallo torch CUDA; puedes usar respaldo CPU con VIDEOCODE_TTS_DEVICE=cpu."
else
  echo "  Sin NVIDIA detectada: instalando PyTorch CPU (funciona, pero mas lento)."
  pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu \
    || echo "[AVISO] Fallo torch CPU."
  if command -v lspci >/dev/null 2>&1 && lspci | grep -Ei "vga|3d" | grep -qi "amd"; then
    echo "  [NOTA] GPU AMD detectada. Para acelerar con ROCm instala PyTorch ROCm:"
    echo "         https://pytorch.org/get-started/locally/ (elige ROCm). Si no, usara CPU."
  fi
fi

# qwen_tts (paquete de Qwen3-TTS). Nombre del paquete puede variar segun su repo.
if python -c "import qwen_tts" >/dev/null 2>&1; then
  echo "  qwen_tts ya disponible."
else
  echo "  Intentando instalar qwen_tts..."
  pip install -U qwen-tts >/dev/null 2>&1 || true
  if python -c "import qwen_tts" >/dev/null 2>&1; then
    echo "  qwen_tts instalado."
  else
    echo "  [PENDIENTE] Falta el paquete qwen_tts. Instalalo desde el repositorio oficial de Qwen3-TTS,"
    echo "              por ejemplo:  pip install -U qwen-tts   (o el nombre que indique su repo)."
    echo "              Verifica luego con:  .venv_qwen3/bin/python -c 'import qwen_tts'"
  fi
fi

deactivate 2>/dev/null || true

# 5) Avisos
echo "[5/5] Comprobaciones finales..."
[ -f libreria/audio/voces/narrador_principal.wav ] \
  && echo "  Voz de referencia: OK" \
  || echo "  [AVISO] Falta libreria/audio/voces/narrador_principal.wav (voz de referencia)."
command -v ffmpeg >/dev/null && echo "  ffmpeg: OK" || echo "  [AVISO] ffmpeg no encontrado."

echo
echo "Listo. Ejecuta:  ./iniciar_videocode.sh"
echo "El modelo Qwen3-TTS se descargara la primera vez (necesita internet),"
echo "o define VIDEOCODE_TTS_MODEL=<ruta local> si ya lo tienes descargado."
