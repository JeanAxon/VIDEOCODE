@echo off
setlocal EnableExtensions
chcp 65001 >nul
title VIDEOCODE - Instalador de Dependencias (Windows)
cd /d "%~dp0..\.."

echo ==================================================
echo   VIDEOCODE - Instalador de Dependencias
echo ==================================================
echo.
echo   Instala todo lo necesario en este PC:
echo   - Node.js + dependencias npm
echo   - Entorno Python .venv_qwen3 (Qwen3-TTS, faster-whisper, Demucs, yt-dlp)
echo   - FFmpeg (mezcla de audio y render MP4)
echo.
echo   GPU: si hay NVIDIA se instala PyTorch CUDA.
echo        Con AMD/Intel (p. ej. RX 580) se instala PyTorch CPU:
echo        funciona, pero la voz se sintetiza mas lento.
echo.

REM --- [1/6] Node.js ---
echo [1/6] Verificando Node.js...
where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js no esta instalado.
  echo   Instala Node.js LTS desde https://nodejs.org/ y vuelve a ejecutar este script.
  pause
  exit /b 1
)
for /f "delims=" %%v in ('node --version') do echo [OK] Node.js %%v

REM --- [2/6] Dependencias npm ---
echo.
echo [2/6] Instalando dependencias npm...
call npm.cmd install
if errorlevel 1 (
  echo [ERROR] Fallo npm install.
  pause
  exit /b 1
)
echo [OK] Dependencias npm instaladas.

echo [2b/6] Instalando Chromium de Playwright (lo usa el render)...
call npx.cmd playwright-core install chromium
if errorlevel 1 echo [AVISO] No se pudo instalar Chromium; ejecuta luego:  npx playwright-core install chromium

REM --- [3/6] Python base ---
echo.
echo [3/6] Verificando Python base (se recomienda 3.11)...
set "PY_BASE="
py -3.11 --version >nul 2>&1 && set "PY_BASE=py -3.11"
if not defined PY_BASE (
  python --version >nul 2>&1 && set "PY_BASE=python"
)
if not defined PY_BASE (
  echo [ERROR] Python no encontrado.
  echo   Instala Python 3.11 desde https://www.python.org/downloads/ 
  echo   y marca "Add Python to PATH" durante la instalacion.
  pause
  exit /b 1
)
echo [OK] Python base: %PY_BASE%

REM --- [4/6] Entorno .venv_qwen3 + PyTorch ---
echo.
echo [4/6] Creando/verificando entorno .venv_qwen3...
if not exist ".venv_qwen3\Scripts\python.exe" (
  %PY_BASE% -m venv .venv_qwen3
  if errorlevel 1 (
    echo [ERROR] No se pudo crear .venv_qwen3.
    pause
    exit /b 1
  )
)
set "VENV_PY=%CD%\.venv_qwen3\Scripts\python.exe"
"%VENV_PY%" -m pip install --upgrade pip setuptools wheel >nul 2>&1

set "HAY_NVIDIA=0"
where nvidia-smi >nul 2>&1 && set "HAY_NVIDIA=1"
if "%HAY_NVIDIA%"=="1" (
  echo [INFO] GPU NVIDIA detectada: instalando PyTorch con CUDA 12.4...
  "%VENV_PY%" -m pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cu124
) else (
  echo [INFO] Sin NVIDIA: instalando PyTorch CPU ^(valido para AMD RX 580 / Intel^).
  echo [INFO] Nota: la RX 580 no tiene ROCm en Windows; en CPU la voz funciona pero es mas lenta.
  "%VENV_PY%" -m pip install torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cpu
)
if errorlevel 1 (
  echo [ERROR] Fallo la instalacion de PyTorch.
  pause
  exit /b 1
)

echo.
echo [4b/6] Instalando dependencias Python de requirements.txt...
"%VENV_PY%" -m pip install -r requirements.txt
if errorlevel 1 (
  echo [ERROR] Fallo la instalacion de requirements.txt.
  pause
  exit /b 1
)
echo [OK] Entorno Python listo.

REM --- [5/6] FFmpeg ---
echo.
echo [5/6] Verificando FFmpeg...
where ffmpeg >nul 2>&1
if errorlevel 1 (
  echo [AVISO] FFmpeg no encontrado en PATH. Intentando instalar con winget...
  winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements >nul 2>&1
  where ffmpeg >nul 2>&1
  if errorlevel 1 (
    echo [AVISO] No se pudo instalar automaticamente. Instala FFmpeg desde https://ffmpeg.org/download.html
    echo         o ejecuta:  winget install Gyan.FFmpeg
    echo         y abre una terminal nueva antes de usar VIDEOCODE.
  ) else (
    echo [OK] FFmpeg instalado.
  )
) else (
  echo [OK] FFmpeg encontrado.
)

REM --- [6/6] Verificacion de imports ---
echo.
echo [6/6] Verificando imports del entorno Python...
"%VENV_PY%" -c "import torch, qwen_tts, faster_whisper, soundfile, librosa, demucs, PIL, yt_dlp; print('OK | torch', torch.__version__, '| CUDA disponible:', torch.cuda.is_available())"
if errorlevel 1 (
  echo [AVISO] Algun import fallo. Revisa los mensajes de arriba.
) else (
  echo [OK] Todos los modulos Python cargan correctamente.
)

echo.
echo ==================================================
echo   INSTALACION COMPLETADA
echo ==================================================
echo.
echo   Notas:
echo   - La primera sintesis de voz descarga el modelo Qwen3-TTS (~1-2 GB) a la cache de HuggingFace.
echo   - La voz de referencia esta en libreria\audio\voces\narrador_principal.wav.
echo   - Si no hay NVIDIA, Qwen3-TTS usa CPU automaticamente (VIDEOCODE_TTS_DEVICE=cpu lo fuerza).
echo   - Siguiente paso: ejecuta iniciar_videocode.bat
echo.
pause
