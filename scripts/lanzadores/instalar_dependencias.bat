@echo off
setlocal EnableExtensions
chcp 65001 >nul
title VIDEOCODE - Instalador de Dependencias (Windows)
cd /d "%~dp0..\.."

set "MODELO_VOZ_DEFECTO=Qwen/Qwen3-TTS-12Hz-1.7B-Base"
if defined VIDEOCODE_TTS_MODEL set "MODELO_VOZ_DEFECTO=%VIDEOCODE_TTS_MODEL%"
set "INSTALAR_VOZ_LOCAL="
set "DESCARGAR_MODELO_VOZ="

:parse_args
if "%~1"=="" goto args_done
if /I "%~1"=="--solo-colab" (
  set "INSTALAR_VOZ_LOCAL=0"
  set "DESCARGAR_MODELO_VOZ=0"
) else if /I "%~1"=="--sin-voz-local" (
  set "INSTALAR_VOZ_LOCAL=0"
  set "DESCARGAR_MODELO_VOZ=0"
) else if /I "%~1"=="--con-voz-local" (
  set "INSTALAR_VOZ_LOCAL=1"
  if not defined DESCARGAR_MODELO_VOZ set "DESCARGAR_MODELO_VOZ=0"
) else if /I "%~1"=="--descargar-modelo-voz" (
  set "INSTALAR_VOZ_LOCAL=1"
  set "DESCARGAR_MODELO_VOZ=1"
)
shift
goto parse_args
:args_done

echo ==================================================
echo   VIDEOCODE - Instalador de Dependencias
echo ==================================================
echo.
echo   Instala lo necesario en este PC:
echo   - Node.js + dependencias npm + Chromium
echo   - Entorno Python .venv_qwen3 (ligero para Colab o completo para voz local)
echo   - FFmpeg (mezcla de audio y render MP4)
echo.

if not defined INSTALAR_VOZ_LOCAL (
  echo   VIDEOCODE usa Google Colab ^(GPU T4^) por defecto para generar voces y renderizar.
  echo   Deseas instalar el motor y modelo LOCAL para generar voces en este PC?
  echo     [N] No ^(Recomendado - modo Colab ligero: omite PyTorch y Qwen3-TTS local, ahorra ~5-10 GB^)
  echo     [S] Si ^(Instala PyTorch + Qwen3-TTS + faster-whisper + Demucs para generar voces en local^)
  echo.
  set "RESP_LOCAL=N"
  set /p "RESP_LOCAL=  Elige [S/N] (Enter = N): "
  if /I "%RESP_LOCAL%"=="S" (
    set "INSTALAR_VOZ_LOCAL=1"
  ) else if /I "%RESP_LOCAL%"=="SI" (
    set "INSTALAR_VOZ_LOCAL=1"
  ) else if /I "%RESP_LOCAL%"=="Y" (
    set "INSTALAR_VOZ_LOCAL=1"
  ) else (
    set "INSTALAR_VOZ_LOCAL=0"
    set "DESCARGAR_MODELO_VOZ=0"
  )
)

if "%INSTALAR_VOZ_LOCAL%"=="1" if not defined DESCARGAR_MODELO_VOZ (
  echo.
  echo   Quieres pre-descargar ahora el modelo local de voz ^(%MODELO_VOZ_DEFECTO%, ~3.5 GB^)?
  echo     [S] Si, descargarlo ahora a la cache de HuggingFace
  echo     [N] No, se descargara automaticamente la primera vez que sintetices en local
  echo.
  set "RESP_MODELO=N"
  set /p "RESP_MODELO=  Elige [S/N] (Enter = N): "
  if /I "%RESP_MODELO%"=="S" (
    set "DESCARGAR_MODELO_VOZ=1"
  ) else if /I "%RESP_MODELO%"=="SI" (
    set "DESCARGAR_MODELO_VOZ=1"
  ) else if /I "%RESP_MODELO%"=="Y" (
    set "DESCARGAR_MODELO_VOZ=1"
  ) else (
    set "DESCARGAR_MODELO_VOZ=0"
  )
)

echo.
if "%INSTALAR_VOZ_LOCAL%"=="1" (
  echo   Modo seleccionado: VOZ LOCAL ^(PyTorch + Qwen3-TTS^)
  if "%DESCARGAR_MODELO_VOZ%"=="1" (
    echo   Pre-descarga de modelo: SI ^(%MODELO_VOZ_DEFECTO%^)
  ) else (
    echo   Pre-descarga de modelo: NO ^(bajo demanda^)
  )
) else (
  echo   Modo seleccionado: GOOGLE COLAB LIGERO ^(sin PyTorch ni modelo local de voz^)
)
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

REM --- [4/6] Entorno .venv_qwen3 ---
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

if "%INSTALAR_VOZ_LOCAL%"=="1" (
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
  echo [4b/6] Instalando dependencias Python completas ^(requirements.txt^)...
  "%VENV_PY%" -m pip install -r requirements.txt
  if errorlevel 1 (
    echo [ERROR] Fallo la instalacion de requirements.txt.
    pause
    exit /b 1
  )

  if "%DESCARGAR_MODELO_VOZ%"=="1" (
    echo.
    echo [4c/6] Pre-descargando modelo local de voz ^(%MODELO_VOZ_DEFECTO%^)...
    "%VENV_PY%" -c "from huggingface_hub import snapshot_download; ruta = snapshot_download('%MODELO_VOZ_DEFECTO%'); print('Modelo descargado en:', ruta)"
    if errorlevel 1 echo [AVISO] No se pudo pre-descargar el modelo; se descargara en la primera sintesis.
  )
) else (
  echo [4b/6] Instalando utilidades Python ligeras ^(requirements-base.txt^)...
  "%VENV_PY%" -m pip install -r requirements-base.txt
  if errorlevel 1 (
    echo [ERROR] Fallo la instalacion de requirements-base.txt.
    pause
    exit /b 1
  )
  if not exist ".env.local" if exist ".env.local.ejemplo" (
    copy /Y ".env.local.ejemplo" ".env.local" >nul
    echo [OK] Creado .env.local desde .env.local.ejemplo ^(modo Colab activado^).
  )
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
if "%INSTALAR_VOZ_LOCAL%"=="1" (
  "%VENV_PY%" -c "import torch, qwen_tts, faster_whisper, soundfile, librosa, demucs, PIL, yt_dlp; print('OK | torch', torch.__version__, '| CUDA disponible:', torch.cuda.is_available())"
) else (
  "%VENV_PY%" -c "import numpy, scipy, soundfile, PIL, yt_dlp; print('OK | entorno Python ligero listo para Colab')"
)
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
if "%INSTALAR_VOZ_LOCAL%"=="1" (
  if "%DESCARGAR_MODELO_VOZ%"=="1" (
    echo   - Modelo local Qwen3-TTS pre-descargado en la cache de HuggingFace.
  ) else (
    echo   - La primera sintesis local descarga el modelo Qwen3-TTS ^(~3.5 GB^) a la cache de HuggingFace.
  )
  echo   - Si no hay NVIDIA, Qwen3-TTS usa CPU automaticamente ^(VIDEOCODE_TTS_DEVICE=cpu lo fuerza^).
) else (
  echo   - Modo Colab ligero instalado ^(no se descargo PyTorch ni el modelo local de voz^).
  echo   - En Windows, google-colab-cli se ejecuta desde WSL2 ^(ver seccion 3 del README^).
  echo   - Si luego quieres instalar voz local: scripts\lanzadores\instalar_dependencias.bat --con-voz-local
)
echo   - La voz de referencia esta en libreria\audio\voces\narrador_principal.wav.
echo   - Siguiente paso: ejecuta iniciar_videocode.bat
echo.
pause
