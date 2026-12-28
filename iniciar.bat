@echo off
title Rich Presence
chcp 65001 >nul
cd /d "%~dp0"

rem Eu confiro se o Node.js esta instalado antes de rodar.
where node >nul 2>nul
if errorlevel 1 (
  echo Falta instalar o Node.js. Baixe a versao LTS em https://nodejs.org e abra este arquivo de novo.
  pause
  exit /b 1
)

node index.js %*
pause
