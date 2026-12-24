@echo off
rem نسخة احتياطية لو الـ VBScript متعطّل على الجهاز.
rem بتشغل السيرفر في نافذة مصغّرة.
setlocal
cd /d "%~dp0"

if exist "%~dp0node\node.exe" (
  start "" /min "%~dp0node\node.exe" "%~dp0app\server.js"
) else (
  start "" /min node "%~dp0app\server.js"
)
endlocal
