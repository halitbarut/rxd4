@echo off
cd /d "%~dp0"
where py >nul 2>nul && (py -3 server.py) || (python server.py)
if errorlevel 1 (
  echo.
  echo Python bulunamadi. https://www.python.org/downloads/ adresinden kurup tekrar deneyin.
  pause
)
