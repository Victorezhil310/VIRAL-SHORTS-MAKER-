@echo off
cd /d "%~dp0ViralShortsStudio"
start "" http://127.0.0.1:3043
python server.py
pause
