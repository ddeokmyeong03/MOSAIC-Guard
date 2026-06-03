#!/bin/bash
# MOSAIC-Guard 통합 실행 스크립트 (Linux / macOS)
# A안: 모든 서비스가 127.0.0.1(localhost)에만 Listen — 외부 접근 차단
set -e
cd "$(dirname "$0")"

echo "========================================"
echo "  MOSAIC-Guard v1.0 시작 (A안: 1인 전용)"
echo "  대시보드: https://localhost"
echo "  엔진 API: http://127.0.0.1:8000"
echo "========================================"

# Python 엔진 (127.0.0.1 고정)
echo "[1/3] Python 엔진 시작 중..."
ENGINE_HOST=127.0.0.1 ENGINE_PORT=8000 \
  (cd engine && bash run.sh) &
ENGINE_PID=$!

# 엔진 준비 대기
echo "[1/3] 엔진 준비 대기 중..."
for i in $(seq 1 30); do
  curl -s http://127.0.0.1:8000/health > /dev/null 2>&1 && break
  sleep 1
done
echo "[1/3] 엔진 준비 완료"

# Next.js 대시보드 (127.0.0.1 고정)
echo "[2/3] 대시보드 시작 중..."
PYTHON_ENGINE_URL=http://127.0.0.1:8000 \
  HOSTNAME=127.0.0.1 PORT=3000 \
  node dashboard/server.js &
DASHBOARD_PID=$!

# Nginx HTTPS (있으면 시작)
echo "[3/3] Nginx HTTPS 프록시 확인 중..."
if command -v nginx > /dev/null 2>&1; then
  if [ -f nginx/certs/server.crt ]; then
    nginx -c "$(pwd)/nginx/nginx.conf" -p "$(pwd)/nginx"
    echo "[완료] https://localhost 접속 가능"
    NGINX_STARTED=true
  else
    echo "[주의] 인증서 없음 — bash nginx/generate_cert.sh 실행 후 재시작"
    echo "       http://localhost:3000 으로 접속하세요."
  fi
else
  echo "[안내] Nginx 미설치 — http://localhost:3000 으로 접속하세요."
  echo "       sudo apt install nginx 또는 brew install nginx"
fi

echo ""
echo "[실행 중] 종료: Ctrl+C"
echo "          서비스 등록 (자동 시작): sudo bash scripts/install_service_linux.sh"
echo ""

trap "kill $ENGINE_PID $DASHBOARD_PID 2>/dev/null; ${NGINX_STARTED:+nginx -s stop}; exit 0" INT TERM
wait
