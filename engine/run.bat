@echo off
REM MOSAIC-Guard Python 엔진 실행 스크립트 (Windows)
cd /d "%~dp0"

REM .env 파일 로드
if exist .env (
    for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
        if not "%%A"=="" if not "%%A:~0,1%"=="#" set %%A=%%B
    )
)

REM 가상환경 생성 (최초 1회)
if not exist .venv (
    echo [setup] 가상환경 생성 중...
    python -m venv .venv
)

call .venv\Scripts\activate.bat

REM wheels/ 폴더 있으면 오프라인 설치, 없으면 pip 온라인 설치
if exist wheels\ (
    echo [setup] 오프라인 패키지 설치 중 (wheels/)...
    pip install --no-index --find-links=wheels -r requirements.txt -q
) else (
    echo [setup] 패키지 설치 중 (인터넷)...
    pip install -r requirements.txt -q
)

echo [engine] MOSAIC-Guard 엔진 시작
python main.py
