@echo off
title Studio Medico - Frontend (Angular)
cd /d "%~dp0frontend"

if not exist "node_modules" (
    echo [frontend] node_modules non trovato. Eseguo npm install...
    npm install
    if errorlevel 1 (
        echo [frontend] ERRORE: npm install fallito.
        pause
        exit /b 1
    )
    echo [frontend] Dipendenze installate.
)

echo [frontend] Avvio server Angular su http://localhost:4200 ...
npm start
pause
