@echo off
REM MOSAIC-Guard Windows 서비스 등록 스크립트
REM NSSM (Non-Sucking Service Manager) 사용
REM 관리자 권한으로 실행 필요
cd /d "%~dp0\.."

echo ========================================
echo  MOSAIC-Guard 서비스 등록 (Windows)
echo  관리자 권한 확인 중...
echo ========================================

net session >nul 2>&1
if %errorlevel% neq 0 (
    echo [오류] 관리자 권한으로 실행하세요.
    echo        이 파일을 우클릭 후 "관리자 권한으로 실행" 선택
    pause
    exit /b 1
)

REM NSSM 경로 확인 (PATH에 없으면 tools\nssm.exe 사용)
where nssm >nul 2>&1
if %errorlevel% neq 0 (
    if exist tools\nssm.exe (
        set NSSM=tools\nssm.exe
    ) else (
        echo [오류] NSSM이 없습니다.
        echo        https://nssm.cc/download 에서 다운로드 후
        echo        tools\nssm.exe 에 복사하세요.
        pause
        exit /b 1
    )
) else (
    set NSSM=nssm
)

set BASE=%~dp0..
set PYTHON=%BASE%\engine\.venv\Scripts\python.exe
set ENGINE_SCRIPT=%BASE%\engine\main.py
set NODE=%BASE%\dashboard\node.exe
if not exist "%NODE%" set NODE=node
set DASHBOARD_SCRIPT=%BASE%\dashboard\server.js

echo [1/4] 기존 서비스 정리 중...
%NSSM% stop  MosaicGuardEngine    >nul 2>&1
%NSSM% remove MosaicGuardEngine confirm >nul 2>&1
%NSSM% stop  MosaicGuardDashboard >nul 2>&1
%NSSM% remove MosaicGuardDashboard confirm >nul 2>&1

echo [2/4] Python 엔진 서비스 등록 중...
%NSSM% install MosaicGuardEngine "%PYTHON%" "%ENGINE_SCRIPT%"
%NSSM% set MosaicGuardEngine AppDirectory "%BASE%\engine"
%NSSM% set MosaicGuardEngine AppEnvironmentExtra "LLM_PROVIDER=local" "LLM_MODEL_PATH=../models/qwen2.5-3b-instruct-q4_k_m.gguf" "ENGINE_HOST=127.0.0.1" "ENGINE_PORT=8000"
%NSSM% set MosaicGuardEngine DisplayName "MOSAIC-Guard Python Engine"
%NSSM% set MosaicGuardEngine Description "MOSAIC-Guard 집적위험 분석 엔진"
%NSSM% set MosaicGuardEngine Start SERVICE_AUTO_START
%NSSM% set MosaicGuardEngine AppStdout "%BASE%\logs\engine.log"
%NSSM% set MosaicGuardEngine AppStderr "%BASE%\logs\engine-err.log"

echo [3/4] 대시보드 서비스 등록 중...
%NSSM% install MosaicGuardDashboard "%NODE%" "%DASHBOARD_SCRIPT%"
%NSSM% set MosaicGuardDashboard AppDirectory "%BASE%\dashboard"
%NSSM% set MosaicGuardDashboard AppEnvironmentExtra "PYTHON_ENGINE_URL=http://127.0.0.1:8000" "PORT=3000" "HOSTNAME=127.0.0.1"
%NSSM% set MosaicGuardDashboard DisplayName "MOSAIC-Guard Dashboard"
%NSSM% set MosaicGuardDashboard Description "MOSAIC-Guard 웹 대시보드"
%NSSM% set MosaicGuardDashboard Start SERVICE_AUTO_START
%NSSM% set MosaicGuardDashboard AppStdout "%BASE%\logs\dashboard.log"
%NSSM% set MosaicGuardDashboard AppStderr "%BASE%\logs\dashboard-err.log"

echo [4/4] 서비스 시작 중...
mkdir "%BASE%\logs" >nul 2>&1
%NSSM% start MosaicGuardEngine
timeout /t 10 /nobreak >nul
%NSSM% start MosaicGuardDashboard

echo.
echo [완료] 서비스 등록 및 시작 완료
echo        브라우저: https://localhost
echo        로그 위치: logs\engine.log / logs\dashboard.log
echo.
echo [서비스 관리 명령어]
echo   서비스 중지: nssm stop MosaicGuardEngine
echo   서비스 상태: nssm status MosaicGuardEngine
echo   서비스 제거: scripts\uninstall_service_windows.bat
echo.
pause
