#!/usr/bin/env bash
# ============================================================
#  VIDEOCODE - Instalador de dependencias para Ubuntu/Linux
#  Instala: Node.js, ffmpeg, Chromium y entorno Python (.venv_qwen3)
#  Permite elegir entre:
#    - Modo Colab (por defecto): ligero, sin PyTorch ni modelo local de voz
#    - Modo Local: instala PyTorch + Qwen3-TTS + faster-whisper + Demucs
#                  y permite pre-descargar el modelo local de voz
#
#  Uso:
#    bash scripts/lanzadores/instalar_dependencias.sh
#    bash scripts/lanzadores/instalar_dependencias.sh --solo-colab
#    bash scripts/lanzadores/instalar_dependencias.sh --con-voz-local
#    bash scripts/lanzadores/instalar_dependencias.sh --descargar-modelo-voz
# ============================================================
set -u
cd "$(dirname "$0")/../.." || { echo "[ERROR] No se pudo entrar a la carpeta del proyecto."; exit 1; }

MODELO_VOZ_DEFECTO="${VIDEOCODE_TTS_MODEL:-Qwen/Qwen3-TTS-12Hz-1.7B-Base}"
INSTALAR_VOZ_LOCAL=""
DESCARGAR_MODELO_VOZ=""

for arg in "$@"; do
  case "$arg" in
    --solo-colab|--sin-voz-local)
      INSTALAR_VOZ_LOCAL="0"
      DESCARGAR_MODELO_VOZ="0"
      ;;
    --con-voz-local)
      INSTALAR_VOZ_LOCAL="1"
      [ -z "$DESCARGAR_MODELO_VOZ" ] && DESCARGAR_MODELO_VOZ="0"
      ;;
    --descargar-modelo-voz)
      INSTALAR_VOZ_LOCAL="1"
      DESCARGAR_MODELO_VOZ="1"
      ;;
    -h|--help)
      echo "Uso: $0 [--solo-colab | --con-voz-local | --descargar-modelo-voz]"
      echo "  --solo-colab           Instalacion ligera para Google Colab (sin PyTorch ni Qwen3-TTS local)."
      echo "  --con-voz-local        Instala PyTorch + Qwen3-TTS + faster-whisper para generar voces en local."
      echo "  --descargar-modelo-voz Igual que --con-voz-local y pre-descarga el modelo $MODELO_VOZ_DEFECTO."
      exit 0
      ;;
    *)
      echo "[AVISO] Opcion desconocida ignorada: $arg"
      ;;
  esac
done

echo "=================================================="
echo "  VIDEOCODE - Instalacion de dependencias (Linux)"
echo "=================================================="

# Pregunta interactiva si no se indico por flag
if [ -z "$INSTALAR_VOZ_LOCAL" ]; then
  if [ -t 0 ]; then
    echo
    echo "VIDEOCODE usa Google Colab (GPU T4) por defecto para generar voces y renderizar."
    echo "¿Deseas instalar el motor y modelo LOCAL para generar voces en este PC?"
    echo "  [n] No (Recomendado — modo Colab ligero: omite PyTorch y Qwen3-TTS local, ahorra ~5-10 GB)"
    echo "  [s] Si (Instala PyTorch + Qwen3-TTS + faster-whisper + Demucs para generar voces en local)"
    printf "Elige [s/N]: "
    read -r resp_local
    case "$resp_local" in
      s|S|si|SI|Si|y|Y|yes|YES)
        INSTALAR_VOZ_LOCAL="1"
        echo
        echo "¿Quieres pre-descargar ahora el modelo local de voz ($MODELO_VOZ_DEFECTO, ~3.5 GB)?"
        echo "  [s] Si, descargarlo ahora a la cache de HuggingFace"
        echo "  [n] No, se descargara automaticamente la primera vez que sintetices en local"
        printf "Elige [s/N]: "
        read -r resp_modelo
        case "$resp_modelo" in
          s|S|si|SI|Si|y|Y|yes|YES) DESCARGAR_MODELO_VOZ="1" ;;
          *) DESCARGAR_MODELO_VOZ="0" ;;
        esac
        ;;
      *)
        INSTALAR_VOZ_LOCAL="0"
        DESCARGAR_MODELO_VOZ="0"
        ;;
    esac
  else
    INSTALAR_VOZ_LOCAL="0"
    DESCARGAR_MODELO_VOZ="0"
    echo "[INFO] Entrada no interactiva: usando modo Colab ligero (pasa --con-voz-local para instalar voz local)."
  fi
fi

echo
if [ "$INSTALAR_VOZ_LOCAL" = "1" ]; then
  echo "  Modo seleccionado: VOZ LOCAL (PyTorch + Qwen3-TTS)"
  [ "$DESCARGAR_MODELO_VOZ" = "1" ] && echo "  Pre-descarga de modelo: SI ($MODELO_VOZ_DEFECTO)" || echo "  Pre-descarga de modelo: NO (bajo demanda)"
else
  echo "  Modo seleccionado: GOOGLE COLAB LIGERO (sin PyTorch ni modelo local de voz)"
fi
echo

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

# 3) Dependencias Node del proyecto + Chromium de Playwright (lo usa el render y vistas previas)
echo "[3/5] npm install..."
npm install || { echo "[ERROR] Fallo npm install."; exit 1; }
echo "  Instalando Chromium de Playwright (con librerias del sistema)..."
npx playwright-core install --with-deps chromium \
  || npx playwright-core install chromium \
  || echo "[AVISO] No se pudo instalar Chromium; ejecuta luego:  npx playwright-core install --with-deps chromium"

# 4) Entorno Python (.venv_qwen3)
echo "[4/5] Creando entorno Python (.venv_qwen3)..."
[ -d .venv_qwen3 ] || python3 -m venv .venv_qwen3 || { echo "[ERROR] No se pudo crear el venv."; exit 1; }
VENV_PY="$PWD/.venv_qwen3/bin/python"
"$VENV_PY" -m pip install --upgrade pip setuptools wheel

if [ "$INSTALAR_VOZ_LOCAL" = "1" ]; then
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

  echo "  Instalando requirements.txt (motor local de voz + utilidades)..."
  "$VENV_PY" -m pip install -r requirements.txt || { echo "[ERROR] Fallo requirements.txt."; exit 1; }

  if [ "$DESCARGAR_MODELO_VOZ" = "1" ]; then
    echo "  Pre-descargando modelo local de voz: $MODELO_VOZ_DEFECTO..."
    "$VENV_PY" -c "from huggingface_hub import snapshot_download; ruta = snapshot_download('$MODELO_VOZ_DEFECTO'); print('  Modelo descargado en:', ruta)" \
      || echo "[AVISO] No se pudo pre-descargar el modelo; se descargara en la primera sintesis."
  fi

  echo "  Verificando imports (modo local)..."
  "$VENV_PY" -c "import torch, qwen_tts, faster_whisper, soundfile, librosa, demucs, PIL, yt_dlp; print('OK | torch', torch.__version__, '| CUDA disponible:', torch.cuda.is_available())" \
    || echo "[AVISO] Algun import fallo."
else
  echo "  Instalando requirements-base.txt (utilidades ligeras para modo Colab)..."
  "$VENV_PY" -m pip install -r requirements-base.txt || { echo "[ERROR] Fallo requirements-base.txt."; exit 1; }

  if ! command -v colab >/dev/null 2>&1; then
    echo "  Instalando google-colab-cli en .venv_qwen3..."
    "$VENV_PY" -m pip install google-colab-cli \
      || echo "[AVISO] No se pudo instalar google-colab-cli automaticamente. Instalalo con: uv tool install google-colab-cli"
  else
    echo "  google-colab-cli ya instalado: $(command -v colab)"
  fi

  if [ ! -f .env.local ] && [ -f .env.local.ejemplo ]; then
    cp .env.local.ejemplo .env.local
    echo "  Creado .env.local desde .env.local.ejemplo (modo Colab activado)."
  fi

  echo "  Verificando imports (modo Colab ligero)..."
  "$VENV_PY" -c "import numpy, scipy, soundfile, PIL, yt_dlp; print('OK | entorno Python ligero listo para Colab')" \
    || echo "[AVISO] Algun import fallo."
fi

# 5) Comprobaciones finales
echo "[5/5] Comprobaciones finales..."
[ -f libreria/audio/voces/narrador_principal.wav ] \
  && echo "  Voz de referencia: OK" \
  || echo "  [AVISO] Falta libreria/audio/voces/narrador_principal.wav (voz de referencia)."
command -v ffmpeg >/dev/null && echo "  ffmpeg: OK" || echo "  [AVISO] ffmpeg no encontrado."

echo
echo "Listo. Ejecuta:  bash scripts/lanzadores/iniciar_videocode.sh"
if [ "$INSTALAR_VOZ_LOCAL" = "1" ]; then
  if [ "$DESCARGAR_MODELO_VOZ" != "1" ]; then
    echo "El modelo Qwen3-TTS se descargara la primera vez que sintetices en local (necesita internet),"
    echo "o define VIDEOCODE_TTS_MODEL=<ruta local> si ya lo tienes descargado."
  fi
else
  echo "Siguiente paso para Google Colab: inicia sesion ejecutando 'colab usage' (o '.venv_qwen3/bin/colab usage')."
  echo "Si en el futuro quieres instalar el modelo local de voz, vuelve a ejecutar:"
  echo "  bash scripts/lanzadores/instalar_dependencias.sh --con-voz-local"
fi
