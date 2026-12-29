@echo off
title KOWALSKI AI Assistant 4.5
cd /d "%~dp0"
set "NODE_EXE=node"
where node >nul 2>&1 || (
    if exist "C:\Program Files\nodejs\node.exe" set "NODE_EXE=C:\Program Files\nodejs\node.exe"
    if exist "C:\Users\igorg\AppData\Local\ms-playwright-go\1.57.0\node.exe" set "NODE_EXE=C:\Users\igorg\AppData\Local\ms-playwright-go\1.57.0\node.exe"
)
"%NODE_EXE%" bot.js
pause
