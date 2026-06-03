#!/bin/bash
# MOSAIC-Guard 릴리스 zip 빌드 스크립트
# 실행 결과: release/mosaic-guard-v{VERSION}.zip
set -e
cd "$(dirname "$0")/.."

VERSION=${1:-"1.0.0"}
RELEASE_DIR="release/mosaic-guard-v${VERSION}"
ZIP_NAME="release/mosaic-guard-v${VERSION}.zip"

echo "========================================"
echo "  MOSAIC-Guard 릴리스 빌드 v${VERSION}"
echo "========================================"

# ── 1. Next.js standalone 빌드 ───────────────────────
echo "[1/4] Next.js 빌드 중..."
npm run build

# ── 2. 릴리스 디렉토리 초기화 ────────────────────────
echo "[2/4] 릴리스 디렉토리 구성 중..."
rm -rf "$RELEASE_DIR"
mkdir -p "$RELEASE_DIR/dashboard"
mkdir -p "$RELEASE_DIR/engine"
mkdir -p "$RELEASE_DIR/models"

# ── 3. 파일 복사 ─────────────────────────────────────
# Next.js standalone 대시보드
cp -r .next/standalone/. "$RELEASE_DIR/dashboard/"
cp -r .next/static "$RELEASE_DIR/dashboard/.next/static"
cp -r public "$RELEASE_DIR/dashboard/public" 2>/dev/null || true

# Python 엔진 (venv, __pycache__, .env 제외)
rsync -a --exclude='.venv' \
          --exclude='__pycache__' \
          --exclude='*.pyc' \
          --exclude='.env' \
          --exclude='models' \
          engine/ "$RELEASE_DIR/engine/"

# models 폴더 — GGUF 파일 자동 포함 (온디바이스 LLM 필수)
GGUF_FILES=(engine/models/*.gguf)
if [ -f "${GGUF_FILES[0]}" ]; then
  echo "      → GGUF 모델 파일 자동 포함:"
  for f in "${GGUF_FILES[@]}"; do
    cp "$f" "$RELEASE_DIR/models/"
    echo "        $(basename "$f")  ($(du -sh "$f" | cut -f1))"
  done
else
  echo "      → [주의] engine/models/ 에 GGUF 파일 없음"
  echo "               LLM_PROVIDER=none 으로 배포됩니다 (규칙 기반 only)"
  echo "               온디바이스 LLM 필요 시: engine/models/ 에 .gguf 파일 추가 후 재빌드"
fi

# 루트 실행 스크립트 + .env 예시
cp start.sh start.bat "$RELEASE_DIR/"
cp engine/.env.example "$RELEASE_DIR/engine/.env.example"

# Nginx 설정 (인증서 제외 — 배포 시 현장에서 발급)
mkdir -p "$RELEASE_DIR/nginx/certs"
cp nginx/nginx.conf "$RELEASE_DIR/nginx/"
cp nginx/generate_cert.sh nginx/generate_cert.bat "$RELEASE_DIR/nginx/"
touch "$RELEASE_DIR/nginx/certs/.gitkeep"
echo "      → nginx/ 설정 포함 (인증서는 현장 발급 후 certs/ 에 배치)"

# 서비스 등록 스크립트
cp scripts/install_service_windows.bat "$RELEASE_DIR/scripts/"   2>/dev/null || true
cp scripts/uninstall_service_windows.bat "$RELEASE_DIR/scripts/" 2>/dev/null || true
cp scripts/install_service_linux.sh "$RELEASE_DIR/scripts/"      2>/dev/null || true
mkdir -p "$RELEASE_DIR/scripts"

# 설치 가이드
cat > "$RELEASE_DIR/설치가이드.txt" << 'EOF'
========================================
MOSAIC-Guard v1.0 설치 가이드
========================================

[ 사전 요구사항 ]
  - Python 3.10 이상  (PATH 등록 필수)
  - Node.js 20 이상
  - Nginx (HTTPS 적용 시)

[ 폴더 구조 ]
  engine/    Python 분석 엔진
  dashboard/ 웹 대시보드 (Next.js standalone)
  models/    온디바이스 LLM 모델 파일
  nginx/     HTTPS 리버스 프록시 설정
  scripts/   서비스 등록 스크립트

[ 빠른 실행 (개발/테스트) ]
  Windows: start.bat 더블클릭  → http://localhost:3000
  Linux  : bash start.sh       → http://localhost:3000

[ HTTPS 설정 (국방망 반입 필수) ]
  1. 인증서 준비
     - 부대 CA 발급 인증서: server.crt, server.key → nginx\certs\ 에 복사
     - 테스트용 자체 서명:  nginx\generate_cert.bat 실행
  2. Nginx 설치
     - Windows: nginx.org/en/download.html → nginx\ 폴더에 압축 해제
     - Linux  : sudo apt install nginx
  3. start.bat 재실행 → https://localhost 접속

[ Windows 서비스 등록 (CMD 창 없이 백그라운드 실행) ]
  1. NSSM 다운로드: nssm.cc/download → tools\nssm.exe 에 저장
  2. scripts\install_service_windows.bat 관리자 권한 실행
  → OS 부팅 시 자동 시작, CMD 창 없음

[ Linux systemd 서비스 등록 ]
  sudo bash scripts/install_service_linux.sh

[ LLM 모드 설정 ]
  engine\.env 파일 수정:
    LLM_PROVIDER=local  + LLM_MODEL_PATH=../models/파일명.gguf
    LLM_PROVIDER=none   (규칙 기반 only)

[ 완전 오프라인 패키지 ]
  engine/wheels/ 폴더가 있으면 인터넷 없이 자동 설치됩니다.

========================================
EOF

# ── 4. zip 압축 ──────────────────────────────────────
echo "[3/4] zip 압축 중..."
mkdir -p release
(cd release && zip -r "mosaic-guard-v${VERSION}.zip" "mosaic-guard-v${VERSION}/")

echo "[4/4] 완료!"
echo ""
echo "  출력 파일: ${ZIP_NAME}"
echo "  크기: $(du -sh "${ZIP_NAME}" | cut -f1)"
