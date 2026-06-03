@echo off
REM MOSAIC-Guard 통합 실행 스크립트 (Windows)
REM Python 엔진 + Next.js 대시보드를 동시에 실행
cd /d "%~dp0"

echo ========================================
echo   MOSAIC-Guard v1.0 시작
echo   엔진:      http://localhost:8000
echo   대시보드:  http://localhost:3000
echo ========================================

REM Python 엔진 새 창에서 실행
echo [1/2] Python 엔진 시작 중...
start "MOSAIC-Guard Engine" cmd /c "cd engine && run.bat"

REM 엔진 준비 대기
echo [1/2] 엔진 준비 대기 중 (10초)...
timeout /t 10 /nobreak > nul

REM Next.js 대시보드 새 창에서 실행
echo [2/2] 대시보드 시작 중...
start "MOSAIC-Guard Dashboard" cmd /c "set PYTHON_ENGINE_URL=http://localhost:8000 && node dashboard\server.js"

echo.
echo [완료] 브라우저에서 http://localhost:3000 열기
echo        각 창을 닫으면 해당 서비스가 종료됩니다.
echo.
pause
