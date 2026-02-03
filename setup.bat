@echo off
REM Job Importer - Windows Quick Setup Script

setlocal enabledelayedexpansion

echo.
echo ========================================
echo   Job Importer Setup Script (Windows)
echo ========================================
echo.

REM Check Node.js
echo Checking prerequisites...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed
    echo Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo [OK] Node.js !NODE_VERSION!

REM Check npm
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm is not installed
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo [OK] npm !NPM_VERSION!

REM Check Docker
docker --version >nul 2>&1
if %errorlevel% equ 0 (
    for /f "tokens=*" %%i in ('docker --version') do set DOCKER_VERSION=%%i
    echo [OK] !DOCKER_VERSION!
) else (
    echo [OPTIONAL] Docker not found - recommended for Redis
)

echo.
echo Setting up directories...
if not exist "server\src\models" mkdir "server\src\models"
if not exist "server\src\services" mkdir "server\src\services"
if not exist "server\src\routes" mkdir "server\src\routes"
if not exist "server\src\config" mkdir "server\src\config"
if not exist "client\components" mkdir "client\components"
if not exist "client\lib" mkdir "client\lib"
if not exist "docs" mkdir "docs"
echo [OK] Directories created

echo.
echo Installing dependencies...
if exist "server" (
    echo Installing server dependencies...
    cd server
    call npm install
    cd ..
    echo [OK] Server dependencies installed
)

echo.
echo Setting up environment files...
if not exist "server\.env" (
    echo Creating server\.env from .env.example...
    if exist "server\.env.example" (
        copy "server\.env.example" "server\.env" >nul
        echo [OK] server\.env created
        echo [WARNING] Please verify MongoDB URI and settings in server\.env
    ) else (
        echo [ERROR] server\.env.example not found
    )
) else (
    echo [WARNING] server\.env already exists
)

echo.
echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo Next steps:
echo.
echo 1. Start Redis:
echo    - Option A (Local): Install Redis from https://github.com/microsoftarchive/redis/releases
echo    - Option B (Docker): docker run -d -p 6379:6379 redis:7-alpine
echo.
echo 2. Start Backend:
echo    - cd server
echo    - npm run dev
echo.
echo 3. Start Frontend (in another terminal):
echo    - npm run dev
echo.
echo 4. Open http://localhost:3000 in your browser
echo.
echo Documentation:
echo   - Setup Guide: docs\setup.md
echo   - Architecture: docs\architecture.md
echo   - API Reference: docs\api.md
echo   - Deployment: docs\deployment.md
echo.
pause
