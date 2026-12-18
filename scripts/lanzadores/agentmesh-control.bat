@echo off
rem Lanzador del panel de agentmesh desde la raiz de VIDEOCODE.
setlocal EnableExtensions
for %%I in ("%~dp0..\..") do set "HERE=%%~fI"
call "C:\Users\Jean\Desktop\agentmesh\agentmesh-control.bat" --proyecto "%HERE%" %*
endlocal
