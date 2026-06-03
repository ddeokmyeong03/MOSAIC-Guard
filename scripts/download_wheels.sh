#!/bin/bash
# 폐쇄망 배포 준비 — pip 패키지를 wheel 파일로 미리 다운로드
# 인터넷 연결되는 PC에서 1회 실행
# 사용법: bash download_wheels.sh [windows|linux]  (기본값: 현재 플랫폼)
set -e
cd "$(dirname "$0")/../engine"

TARGET=${1:-""}
mkdir -p wheels

echo "========================================"
echo "  pip wheels 다운로드"
echo "========================================"

# ── 1. 기본 패키지 (플랫폼 무관 — 현재 환경 기준 다운로드) ──
echo "[1/3] 기본 패키지 다운로드..."
pip download \
  fastapi \
  "uvicorn[standard]" \
  pydantic \
  anthropic \
  httpx \
  anyio \
  -d wheels \
  --quiet

# ── 2. llama-cpp-python pre-built wheel ──
echo "[2/3] llama-cpp-python CPU pre-built wheel 다운로드..."
LLAMA_VERSION="0.3.9"

if [ "$TARGET" = "windows" ]; then
  WHEEL_FILE="llama_cpp_python-${LLAMA_VERSION}-cp311-cp311-win_amd64.whl"
else
  # Linux x86_64
  WHEEL_FILE="llama_cpp_python-${LLAMA_VERSION}-cp311-cp311-linux_x86_64.whl"
fi

WHEEL_URL="https://github.com/abetlen/llama-cpp-python/releases/download/v${LLAMA_VERSION}/${WHEEL_FILE}"
echo "    URL: $WHEEL_URL"

if curl -fL "$WHEEL_URL" -o "wheels/${WHEEL_FILE}" 2>/dev/null; then
  echo "    → llama-cpp-python wheel 다운로드 완료"
else
  echo "    → [경고] llama-cpp-python wheel 다운로드 실패"
  echo "      LLM_PROVIDER=none 또는 anthropic 으로 사용 가능"
  echo "      GitHub Releases 에서 직접 다운로드:"
  echo "      https://github.com/abetlen/llama-cpp-python/releases/tag/v${LLAMA_VERSION}"
fi

# ── 3. 결과 확인 ────────────────────────────────────────
echo "[3/3] 완료"
echo ""
echo "다운로드된 패키지 ($(ls wheels/ | wc -l)개):"
ls wheels/
echo ""
echo "다음 단계: bash scripts/build_release.sh"
