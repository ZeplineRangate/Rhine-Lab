@echo off
cd /d "%~dp0"
title Rhine Lab v2
where py >nul 2>nul && goto py
where python >nul 2>nul && goto python
rem No Python: the pages also work when opened directly.
start "" "index.html"
goto :eof
:py
py tools\serve.py --open || start "" "index.html"
goto :eof
:python
python tools\serve.py --open || start "" "index.html"
