#!/bin/bash
# MOSAIC-Guard Python 엔진 실행 스크립트 (Linux / macOS)
set -e
cd "$(dirname "$0")"

# .env 파일이 있으면 로드
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

# 가상환경 생성 (최초 1회)
if [ ! -d .venv ]; then
  echo "[setup] 가상환경 생성 중..."
  python3 -m venv .venv
fi

source .venv/bin/activate

# 패키지 설치 — wheels/ 폴더 있으면 오프라인 설치, 없으면 pip 온라인 설치
if [ -d wheels ] && [ "$(ls -A wheels)" ]; then
  echo "[setup] 오프라인 패키지 설치 중 (wheels/)..."
  pip install --no-index --find-links=wheels -r requirements.txt -q
else
  echo "[setup] 패키지 설치 중 (인터넷)..."
  pip install -r requirements.txt -q
fi

echo "[engine] MOSAIC-Guard 엔진 시작 (http://0.0.0.0:${ENGINE_PORT:-8000})"
python main.py
