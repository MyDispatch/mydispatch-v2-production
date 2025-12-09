@echo off
REM ========================================
REM Production Setup Script Wrapper
REM Nutzt CMD statt PowerShell
REM ========================================

echo.
echo ==========================================
echo   MyDispatch Production Setup
echo   Checking system readiness...
echo ==========================================
echo.

cd /d "%~dp0.."

REM Check Node.js
echo Checking Node.js...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js not found!
    exit /b 1
)
echo [OK] Node.js found
echo.

REM Check Git
echo Checking Git...
where git >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Git not found!
    exit /b 1
)
echo [OK] Git found
echo.

REM Check pnpm
echo Checking pnpm...
where pnpm >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] pnpm not found, using npm instead
    set PKG_MGR=npm
) else (
    echo [OK] pnpm found
    set PKG_MGR=pnpm
)
echo.

REM Run the setup script
echo Running production setup checks...
node scripts\production-setup-complete.js

if %errorlevel% equ 0 (
    echo.
    echo ==========================================
    echo   Setup completed successfully!
    echo ==========================================
    echo.
) else (
    echo.
    echo ==========================================
    echo   Setup completed with warnings
    echo   Check output above for details
    echo ==========================================
    echo.
)

echo Press any key to continue...
pause >nul
