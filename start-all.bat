@echo off
setlocal

cd /d "%~dp0"

echo [coin-empire] Checking dependencies...
if not exist "node_modules" (
  echo [coin-empire] node_modules not found. Installing...
  call npm install
  if errorlevel 1 (
    echo [coin-empire] npm install failed.
    pause
    exit /b 1
  )
)

echo [coin-empire] Starting dev server...
call npm run dev

endlocal
