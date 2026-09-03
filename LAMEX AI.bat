@echo off
cd /d "%USERPROFILE%\Desktop\LAMEX-AI"
start "" cmd /k "node server.js"
timeout /t 3 /nobreak >nul
start "" "http://localhost:3000"