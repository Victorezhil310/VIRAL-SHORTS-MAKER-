@echo off
cd /d "%~dp0ViralShortsStudio"
start "" http://127.0.0.1:8765
python server.py
pause
