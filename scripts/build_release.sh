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

# 설치 가이드
cat > "$RELEASE_DIR/설치가이드.txt" << 'EOF'
========================================
MOSAIC-Guard v1.0 설치 가이드
========================================

[ 사전 요구사항 ]
  - Python 3.10 이상  (PATH 등록 필수)
  - Node.js 20 이상

[ 폴더 구조 ]
  engine/    Python 분석 엔진
  dashboard/ 웹 대시보드 (Next.js standalone)
  models/    온디바이스 LLM 모델 파일

[ 실행 방법 ]
  Windows: start.bat 더블클릭
  Linux  : bash start.sh

  → 브라우저에서 http://localhost:3000 접속

[ LLM 모드 확인 ]
  models/ 폴더에 .gguf 파일이 있으면 → 온디바이스 LLM 사용
  models/ 폴더가 비어있으면          → 규칙 기반 only (LLM 없음)

  LLM 모드 변경 시 engine/.env 파일 수정:
    LLM_PROVIDER=local   (온디바이스)
    LLM_PROVIDER=none    (규칙 기반 only)
    LLM_MODEL_PATH=../models/파일명.gguf

[ 완전 오프라인 패키지인 경우 ]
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
