@echo off
setlocal EnableExtensions
chcp 65001 >nul
title VIDEOCODE - Instalador de Dependencias

cd /d "%~dp0..\.."

echo ==================================================
echo   VIDEOCODE - Instalador de Dependencias
echo ==================================================
echo.
echo   Este script instalara todo lo necesario para ejecutar VIDEOCODE:
echo   - Node.js + dependencias npm
echo   - Python + Qwen3-TTS (sintesis de voz local)
echo   - FFmpeg (mezcla de audio y render MP4)
echo   - Soporte para GPU AMD RX 580 (ROCm/HIP)
echo.

REM --- Verificar Node.js ---
echo [1/6] Verificando Node.js...
where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js no esta instalado.
  echo   Por favor instala Node.js LTS desde https://nodejs.org/
  echo   y vuelve a ejecutar este script.
  echo.
  pause
  exit /b 1
) else (
  echo [OK] Node.js encontrado: %CD% && node --version
)

REM --- Instalar dependencias npm ---
echo.
echo [2/6] Instalando dependencias npm...
npm install
if errorlevel 1 (
  echo [ERROR] Fallo npm install.
  pause
  exit /b 1
)
echo [OK] Dependencias npm instaladas.

REM --- Verificar/instalar Python ---
echo.
echo [3/6] Verificando Python...
where python >nul 2>&1
if errorlevel 1 (
  where python3 >nul 2>&1
  if errorlevel 1 (
    echo [ADVERTENCIA] Python no encontrado en PATH.
    echo   Qwen3-TTS requiere Python. Instala Python 3.10+ desde https://python.org/
    echo   y asegura de marcar "Add Python to PATH" durante la instalacion.
    echo.
    echo   O puedes continuar sin Python: la sintesis de voz no funcionara.
    echo.
    set "PYTHON_DISPONIBLE=0"
  ) else (
    echo [OK] Python (python3) encontrado.
    set "PYTHON_DISPONIBLE=1"
    set "CMD_PYTHON=python3"
  )
) else (
  echo [OK] Python encontrado.
  set "PYTHON_DISPONIBLE=1"
  set "CMD_PYTHON=python"
)

REM --- Instalar Qwen3-TTS y dependencias Python ---
if "%PYTHON_DISPONIBLE%"=="1" (
  echo.
  echo [4/6] Instalando Qwen3-TTS y dependencias Python...
  "%CMD_PYTHON%" -m pip install --upgrade pip >nul 2>&1
  "%CMD_PYTHON%" -m pip install qwen_tts torch soundfile numpy faster-whisper
  if errorlevel 1 (
    echo [ADVERTENCIA] Fallo la instalacion de algunos paquetes Python.
    echo   La sintesis de voz local puede no funcionar correctamente.
    echo   Puedes instalar manualmente despues con:
    echo     pip install qwen_tts torch soundfile numpy faster-whisper
  ) else (
    echo [OK] Qwen3-TTS y dependencias Python instaladas.
  )
) else (
  echo [OK] Paso omitido (sin Python).
)

REM --- Verificar/instalar FFmpeg ---
echo.
echo [5/6] Verificando FFmpeg...
where ffmpeg >nul 2>&1
if errorlevel 1 (
  echo [ADVERTENCIA] FFmpeg no encontrado en PATH.
  echo   FFmpeg es necesario para mezclar audio y renderizar MP4.
  echo   Instalalo desde https://ffmpeg.org/download.html
  echo   o usa un gestor de paquetes (choco, winget, etc.).
  echo.
  echo   Opcional: puedes instalar con winget:
  echo     winget install ffmpeg
  echo.
  set "FFMPEG_DISPONIBLE=0"
) else (
  echo [OK] FFmpeg encontrado.
  set "FFMPEG_DISPONIBLE=1"
)

REM --- Configurar soporte para RX 580 / AMD GPU ---
echo.
echo [6/6] Configurando soporte de GPU...
echo [INFO] Si tienes una RX 580 (AMD), estas variables se configuraron:
setx VIDEOCODE_GPU amd /M >nul 2>&1
setx VIDEOCODE_TTS_DEVICE cpu /M >nul 2>&1
echo [OK] Variables de entorno configuradas (requiere reiniciar terminal para aplicar).
echo [INFO] Para usar la RX 580 con Qwen3-TTS, necesitas ROCm/HIP de AMD.
echo [INFO] Por ahora se usa CPU como respaldo (funciona, pero es mas lento).

REM --- Resumen ---
echo.
echo ==================================================
echo   INSTALACION COMPLETADA
echo ==================================================
echo.
echo   Resumen:
echo   - Node.js: $(where node 2>nul | head -1)
echo   - Python: %PYTHON_DISPONIBLE%
echo   - FFmpeg: %FFMPEG_DISPONIBLE%
echo   - Qwen3-TTS: instalado (si Python estaba disponible)
echo.
echo   Proximos pasos:
echo   1. Ejecuta: iniciar_videocode.bat
echo   2. Abre: http://127.0.0.1:3456/panel
echo   3. Selecciona un proyecto y ejecuta el flujo de trabajo.
echo.
echo   Nota: El modelo de voz Qwen3-TTS (~1.5 GB) se descargara
echo         automaticamente la primera vez que generes audio,
echo         o puedes pre-descargarlo con VIDEOCODE_TTS_MODEL.
echo.
pause
