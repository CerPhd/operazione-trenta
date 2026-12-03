@echo off
rem Avvia il server di lavoro di Operazione Trenta e apre il provino dei modelli nel browser.
rem Per fermarlo: chiudi questa finestra oppure premi Ctrl+C.
cd /d "%~dp0.."
where python >nul 2>nul
if errorlevel 1 (
  py strumenti\servi.py 8080 --apri
) else (
  python strumenti\servi.py 8080 --apri
)
if errorlevel 1 (
  echo.
  echo Non sono riuscito ad avviare il server: serve Python 3 ^(python.org^), oppure la porta 8080 e' gia' occupata.
  pause
)
