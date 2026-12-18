#!/usr/bin/env bash
# ============================================================
#  VIDEOCODE - Instalador de dependencias para Ubuntu/Linux
#  Instala: Node.js, ffmpeg, Python venv (.venv_qwen3) y requirements.txt
#  Uso:  chmod +x scripts/lanzadores/instalar_dependencias.sh && ./scripts/lanzadores/instalar_dependencias.sh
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

# 3) Dependencias Node del proyecto + Chromium de Playwright (lo usa el render)
echo "[3/5] npm install..."
npm install || { echo "[ERROR] Fallo npm install."; exit 1; }
echo "  Instalando Chromium de Playwright (con librerias del sistema)..."
npx playwright-core install --with-deps chromium \
  || npx playwright-core install chromium \
  || echo "[AVISO] No se pudo instalar Chromium; ejecuta luego:  npx playwright-core install --with-deps chromium"

# 4) Entorno Python para Qwen3-TTS + faster_whisper + Demucs + yt-dlp
echo "[4/5] Creando entorno Python (.venv_qwen3)..."
[ -d .venv_qwen3 ] || python3 -m venv .venv_qwen3 || { echo "[ERROR] No se pudo crear el venv."; exit 1; }
VENV_PY="$PWD/.venv_qwen3/bin/python"
"$VENV_PY" -m pip install --upgrade pip setuptools wheel

# PyTorch segun GPU
if command -v nvidia-smi >/dev/null 2>&1; then
  echo "  NVIDIA detectada: instalando PyTorch con CUDA 12.4..."
  "$VENV_PY" -m pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cu124 \
    || echo "[AVISO] Fallo torch CUDA; la voz usara respaldo CPU (VIDEOCODE_TTS_DEVICE=cpu)."
else
  echo "  Sin NVIDIA detectada: instalando PyTorch CPU (funciona, pero mas lento)."
  "$VENV_PY" -m pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cpu \
    || echo "[AVISO] Fallo torch CPU."
  if command -v lspci >/dev/null 2>&1 && lspci | grep -Ei "vga|3d" | grep -qi "amd"; then
    echo "  [NOTA] GPU AMD detectada. ROCm en Linux solo acelera GPUs soportadas oficialmente"
    echo "         (RDNA2+; la RX 580/gfx803 no esta soportada por PyTorch ROCm actual)."
    echo "         Con RX 580 se usara CPU. Para forzar CPU: VIDEOCODE_TTS_DEVICE=cpu"
  fi
fi

echo "  Instalando requirements.txt..."
"$VENV_PY" -m pip install -r requirements.txt || { echo "[ERROR] Fallo requirements.txt."; exit 1; }

echo "  Verificando imports..."
"$VENV_PY" -c "import torch, qwen_tts, faster_whisper, soundfile, librosa, demucs, PIL, yt_dlp; print('OK | torch', torch.__version__, '| CUDA disponible:', torch.cuda.is_available())" \
  || echo "[AVISO] Algun import fallo."

# 5) Avisos
echo "[5/5] Comprobaciones finales..."
[ -f libreria/audio/voces/narrador_principal.wav ] \
  && echo "  Voz de referencia: OK" \
  || echo "  [AVISO] Falta libreria/audio/voces/narrador_principal.wav (voz de referencia)."
command -v ffmpeg >/dev/null && echo "  ffmpeg: OK" || echo "  [AVISO] ffmpeg no encontrado."

echo
echo "Listo. Ejecuta:  ./iniciar_videocode.sh   (o scripts/lanzadores/iniciar_videocode.sh)"
echo "El modelo Qwen3-TTS se descargara la primera vez (necesita internet),"
echo "o define VIDEOCODE_TTS_MODEL=<ruta local> si ya lo tienes descargado."
