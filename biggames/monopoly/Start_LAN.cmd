@echo off
chcp 65001 >nul
cd /d "%~dp0"
"runtime\node.exe" server.js --open
pause
