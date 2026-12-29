@echo off
chcp 65001 > nul
title 🛑 כיבוי קובלסקי | GOR MARKETING
color 0C

echo ======================================================================
echo   🛑 GOR MARKETING - כיבוי קובלסקי ושחרור תהליכים
echo ======================================================================
echo.

:: סגירת תהליכים על פורט 3000
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do (
    echo 🔄 סוגר שרת פורט 3000 (PID: %%a)...
    taskkill /F /PID %%a > nul 2>&1
)

:: סגירת תהליכי node הרצים מתוך תיקיית קובלסקי
echo 🔄 מוודא סגירה מלאה של תהליכי קובלסקי...
wmic process where "name='node.exe' and CommandLine like '%%bot.js%%'" call terminate > nul 2>&1

echo.
echo ======================================================================
echo ✅ קובלסקי כובה בהצלחה! כל המשאבים והפורטים שוחררו.
echo ======================================================================
timeout /t 3 > nul
