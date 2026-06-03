#!/bin/bash
# MOSAIC-Guard Linux systemd 서비스 등록 스크립트
# sudo 권한 필요
set -e

BASE="$(cd "$(dirname "$0")/.." && pwd)"

if [ "$EUID" -ne 0 ]; then
    echo "[오류] sudo 권한으로 실행하세요: sudo bash $0"
    exit 1
fi

echo "========================================"
echo " MOSAIC-Guard systemd 서비스 등록"
echo " 설치 경로: $BASE"
echo "========================================"

# ── Python 엔진 유닛 ───────────────────────────────
cat > /etc/systemd/system/mosaic-guard-engine.service << EOF
[Unit]
Description=MOSAIC-Guard Python Engine
After=network.target

[Service]
Type=simple
WorkingDirectory=$BASE/engine
Environment="LLM_PROVIDER=local"
Environment="LLM_MODEL_PATH=../models/qwen2.5-3b-instruct-q4_k_m.gguf"
Environment="ENGINE_HOST=127.0.0.1"
Environment="ENGINE_PORT=8000"
ExecStart=$BASE/engine/.venv/bin/python $BASE/engine/main.py
Restart=always
RestartSec=5
StandardOutput=append:$BASE/logs/engine.log
StandardError=append:$BASE/logs/engine-err.log

[Install]
WantedBy=multi-user.target
EOF

# ── Next.js 대시보드 유닛 ──────────────────────────
cat > /etc/systemd/system/mosaic-guard-dashboard.service << EOF
[Unit]
Description=MOSAIC-Guard Dashboard
After=mosaic-guard-engine.service
Requires=mosaic-guard-engine.service

[Service]
Type=simple
WorkingDirectory=$BASE/dashboard
Environment="PORT=3000"
Environment="HOSTNAME=127.0.0.1"
Environment="PYTHON_ENGINE_URL=http://127.0.0.1:8000"
ExecStart=/usr/bin/node $BASE/dashboard/server.js
Restart=always
RestartSec=5
StandardOutput=append:$BASE/logs/dashboard.log
StandardError=append:$BASE/logs/dashboard-err.log

[Install]
WantedBy=multi-user.target
EOF

mkdir -p "$BASE/logs"
systemctl daemon-reload
systemctl enable  mosaic-guard-engine
systemctl enable  mosaic-guard-dashboard
systemctl start   mosaic-guard-engine
sleep 5
systemctl start   mosaic-guard-dashboard

echo ""
echo "[완료] 서비스 등록 및 시작 완료"
echo "       브라우저: https://localhost"
echo ""
echo "[서비스 관리 명령어]"
echo "  상태 확인: systemctl status mosaic-guard-engine"
echo "  로그 확인: journalctl -u mosaic-guard-engine -f"
echo "  서비스 중지: systemctl stop mosaic-guard-engine mosaic-guard-dashboard"
echo "  서비스 제거: systemctl disable mosaic-guard-engine mosaic-guard-dashboard"
