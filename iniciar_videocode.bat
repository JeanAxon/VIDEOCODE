@echo off
setlocal EnableExtensions
chcp 65001 >nul
title VIDEOCODE - Interfaz local

cd /d "%~dp0"

set "PUERTO=%PORT%"
if not "%~1"=="" set "PUERTO=%~1"
if "%PUERTO%"=="" set "PUERTO=3456"
set "URL=http://127.0.0.1:%PUERTO%"

echo ==================================================
echo   VIDEOCODE - Interfaz local
echo ==================================================
echo.
echo   Direccion: %URL%
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] No se encontro Node.js en PATH.
  echo Instala Node.js LTS y vuelve a ejecutar este archivo.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo [INFO] Instalando dependencias por primera vez...
  call npm.cmd install
  if errorlevel 1 (
    echo [ERROR] Fallo la instalacion de dependencias.
    pause
    exit /b 1
  )
)

rem Si ya hay un servidor escuchando, abrir navegador directamente
netstat -ano | findstr /R /C:"127\.0\.0\.1:%PUERTO% .*LISTENING" >nul 2>&1
if not errorlevel 1 (
  echo [INFO] VIDEOCODE ya esta en ejecucion en %URL%
  echo [INFO] Abriendo la interfaz...
  start "" "%URL%"
  timeout /t 2 /nobreak >nul
  exit /b 0
)

echo [INFO] Iniciando la interfaz en %URL%
echo [INFO] Presiona Ctrl+C o cierra esta ventana para detenerlo.
echo.

rem Abrir el navegador automaticamente tras 3 segundos
start "" /b cmd /c "ping -n 4 127.0.0.1 >nul & start %URL%"

node interfaz/servidor.mjs --puerto=%PUERTO%
set "CODIGO=%ERRORLEVEL%"

echo.
if not "%CODIGO%"=="0" (
  echo [ERROR] El servidor se detuvo con codigo %CODIGO%.
  pause
)

endlocal & exit /b %CODIGO%
