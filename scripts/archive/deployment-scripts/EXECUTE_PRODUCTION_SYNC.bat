@echo off
REM ============================================================================
REM PRODUCTION SYNC - WINDOWS BATCH VERSION
REM ============================================================================
REM Synchronisiert Master-Stand zum Production Repository
REM
REM Verwendung: EXECUTE_PRODUCTION_SYNC.bat
REM ============================================================================

echo.
echo ========================================================================
echo   PRODUCTION DEPLOYMENT - MyDispatch v2
echo ========================================================================
echo.

cd /d c:\Users\pcour\MyDispatch_Fresh_Clone_20251208_212917

echo [1/6] Starte Node.js Deployment Script...
echo.

node scripts\deploy-to-production.mjs

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo FEHLER: Deployment fehlgeschlagen
    echo Fehlercode: %ERRORLEVEL%
    echo.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo ========================================================================
echo   DEPLOYMENT ERFOLGREICH ABGESCHLOSSEN!
echo ========================================================================
echo.
echo Naechste Schritte:
echo 1. Pruefe GitHub: https://github.com/MyDispatch/mydispatch-v2-production
echo 2. Pruefe Vercel Deployment: https://vercel.com
echo 3. Teste Production: https://my-dispatch.de
echo 4. Pruefe Health Check: https://my-dispatch.de/api/health
echo.

pause
