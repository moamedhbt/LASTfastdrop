@echo off
echo 🚀 FastDrop - Local Development Setup
echo =======================================

echo.
echo Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed!
    echo Please install Node.js 18+ from https://nodejs.org
    pause
    exit /b 1
)

echo ✅ Node.js found
echo.

echo Installing dependencies...
echo This may take a few minutes...
echo.
npm install --no-optional

if %errorlevel% equ 0 (
    echo.
    echo ✅ Dependencies installed successfully!
    echo.
    echo 🎉 Setup complete!
    echo.
    echo Starting development server...
    echo.
    npm run dev
) else (
    echo.
    echo ❌ Failed to install dependencies
    echo Please check the error messages above
    pause
    exit /b 1
)