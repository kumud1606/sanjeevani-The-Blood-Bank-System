@echo off
echo.
echo  ====================================================
echo   Sanjeevani Blood Bank Management System - Setup
echo  ====================================================
echo.

echo [1/3] Checking Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
  echo  ERROR: Node.js not found. Download from https://nodejs.org
  pause
  exit /b 1
)
echo  Node.js OK

echo.
echo [2/3] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
  echo  ERROR: npm install failed
  pause
  exit /b 1
)
echo  Dependencies installed

echo.
echo [3/3] Ready to start!
echo.
echo  Before starting, make sure you have:
echo  1. PostgreSQL running
echo  2. Created database: sanjeevani
echo  3. Set your DB password in .env file
echo.
echo  Then run:  npm run start:dev
echo.
pause
