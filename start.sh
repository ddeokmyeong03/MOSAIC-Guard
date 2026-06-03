#!/bin/bash
# MOSAIC-Guard 통합 실행 스크립트 (Linux / macOS)
# Python 엔진 + Next.js 대시보드를 동시에 실행
set -e
cd "$(dirname "$0")"

echo "========================================"
echo "  MOSAIC-Guard v1.0 시작"
echo "  엔진:      http://localhost:8000"
echo "  대시보드:  http://localhost:3000"
echo "========================================"

# Python 엔진 백그라운드 실행
echo "[1/2] Python 엔진 시작 중..."
(cd engine && bash run.sh) &
ENGINE_PID=$!

# 엔진 준비 대기 (최대 30초)
echo "[1/2] 엔진 준비 대기 중..."
for i in $(seq 1 30); do
  if curl -s http://localhost:8000/health > /dev/null 2>&1; then
    echo "[1/2] 엔진 준비 완료"
    break
  fi
  sleep 1
done

# Next.js 대시보드 실행
echo "[2/2] 대시보드 시작 중..."
PYTHON_ENGINE_URL=http://localhost:8000 \
  node dashboard/server.js &
DASHBOARD_PID=$!

echo ""
echo "[완료] 브라우저에서 http://localhost:3000 열기"
echo "       종료: Ctrl+C"
echo ""

# Ctrl+C 시 두 프로세스 모두 종료
trap "kill $ENGINE_PID $DASHBOARD_PID 2>/dev/null; exit 0" INT TERM
wait
