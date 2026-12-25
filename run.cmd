@echo off
setlocal
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
  py -3.11 -m venv .venv || exit /b 1
)
".venv\Scripts\python.exe" -m pip install -r requirements.txt || exit /b 1
if not exist "frontend\dist\index.html" (
  pushd frontend
  call npm ci || exit /b 1
  call npm run build || exit /b 1
  popd
)
echo Open http://127.0.0.1:8000 after the server starts.
".venv\Scripts\python.exe" -m backend.main
