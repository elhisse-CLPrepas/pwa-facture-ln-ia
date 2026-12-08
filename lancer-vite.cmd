@echo off
cd /d "%~dp0"
if not exist node_modules\vite (
  echo Installez les dependances avec npm ci, puis relancez.
  pause
  exit /b 1
)
echo Ouvrez http://127.0.0.1:5173/ dans votre navigateur.
call npm.cmd run dev
pause
