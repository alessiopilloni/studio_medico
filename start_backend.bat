@echo off
title Studio Medico - Backend (Express)
cd /d "%~dp0backend\backend_express"

if not exist "node_modules" (
    echo [backend] node_modules non trovato. Eseguo npm install...
    npm install
    if errorlevel 1 (
        echo [backend] ERRORE: npm install fallito.
        pause
        exit /b 1
    )
    echo [backend] Dipendenze installate.
)

if not exist ".env" (
    echo.
    echo [backend] ATTENZIONE: file .env non trovato in backend_express\.
    echo            Copia .env.example in .env e compila le variabili prima di avviare.
    echo.
    pause
    exit /b 1
)

echo [backend] Avvio server Express su porta 3000...
npm start
pause
