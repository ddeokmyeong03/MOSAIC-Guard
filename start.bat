@echo off
REM MOSAIC-Guard 통합 실행 스크립트 (Windows)
REM A안: 모든 서비스가 127.0.0.1(localhost)에만 Listen — 외부 접근 차단
cd /d "%~dp0"

echo ========================================
echo   MOSAIC-Guard v1.0 시작 (A안: 1인 전용)
echo   대시보드: https://localhost
echo   엔진 API: http://127.0.0.1:8000
echo ========================================

REM Python 엔진 (127.0.0.1 고정)
echo [1/3] Python 엔진 시작 중...
start "MOSAIC-Guard Engine" cmd /c "cd engine && set ENGINE_HOST=127.0.0.1 && set ENGINE_PORT=8000 && run.bat"

REM 엔진 준비 대기
echo [1/3] 엔진 준비 대기 중 (10초)...
timeout /t 10 /nobreak > nul

REM Next.js 대시보드 (127.0.0.1 고정)
echo [2/3] 대시보드 시작 중...
start "MOSAIC-Guard Dashboard" cmd /c "set PYTHON_ENGINE_URL=http://127.0.0.1:8000 && set HOSTNAME=127.0.0.1 && set PORT=3000 && node dashboard\server.js"

REM Nginx (HTTPS 443, 127.0.0.1 only)
echo [3/3] Nginx HTTPS 프록시 시작 중...
if exist nginx\nginx.exe (
    if not exist nginx\certs\server.crt (
        echo [주의] 인증서가 없습니다. nginx\generate_cert.bat 를 먼저 실행하세요.
        echo        인증서 없이 HTTP(3000)로만 접근됩니다.
    ) else (
        start "MOSAIC-Guard Nginx" cmd /c "cd nginx && nginx.exe -c nginx.conf"
        echo [완료] https://localhost 접속 가능
    )
) else (
    echo [안내] Nginx 미설치 — http://localhost:3000 으로 접속하세요.
    echo        HTTPS 적용 시: https://nginx.org/en/download.html 에서 다운로드 후
    echo        nginx\ 폴더에 압축 해제
)

echo.
echo [실행 중] 창을 닫으면 해당 서비스가 종료됩니다.
echo           서비스 등록 (자동 시작): scripts\install_service_windows.bat
echo.
pause
