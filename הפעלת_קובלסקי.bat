@echo off
chcp 65001 > nul
title 🐧 קובלסקי - עוזר אישי מנהלים | GOR MARKETING
color 0B

echo ======================================================================
echo   🐧 GOR MARKETING - KOWALSKI EXECUTIVE AI ASSISTANT 3.2
echo   הפעלת קובלסקי לוואטסאפ (משמעת ברזל | 14 כלים פעילים)
echo ======================================================================
echo.

cd /d "C:\Users\igorg\GOR_WORKSPACE\03_בוטים_ואוטומציות_AI\GOR_EXECUTIVE_WHATSAPP_ASSISTANT"

:: בדיקה ושחרור פורט 3000 אם יש תהליך קודם
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do (
    echo ⚠️ נמצא תהליך קודם שתופס את פורט 3000 (PID: %%a). סוגר אותו...
    taskkill /F /PID %%a > nul 2>&1
)

echo 🚀 מפעיל את קובלסקי כעת...
echo [טיפ: כדי לסגור את הבוט, פשוט סגור חלון זה או הרץ את "כיבוי קובלסקי"]
echo.

set "NODE_EXE=node"
where node >nul 2>&1 || (
    if exist "C:\Program Files\nodejs\node.exe" set "NODE_EXE=C:\Program Files\nodejs\node.exe"
    if exist "C:\Users\igorg\AppData\Local\ms-playwright-go\1.57.0\node.exe" set "NODE_EXE=C:\Users\igorg\AppData\Local\ms-playwright-go\1.57.0\node.exe"
)

"%NODE_EXE%" bot.js

echo.
echo ======================================================================
echo 🛑 קובלסקי נעצר.
echo ======================================================================
pause
