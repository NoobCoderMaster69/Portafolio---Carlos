@echo off
if exist "%~dp0index.html" (
  start "" "%~dp0index.html"
) else (
  echo No se encontro index.html en la raiz del proyecto.
  pause
)
