"""
환경변수 + 모델 경로 설정
.env 또는 시스템 환경변수에서 읽음.
"""
from __future__ import annotations

import os
from pathlib import Path


# ─── LLM 공급자 설정 ────────────────────────────────
# LLM_PROVIDER=anthropic  → Claude API (ANTHROPIC_API_KEY 필요)
# LLM_PROVIDER=local      → 로컬 GGUF 모델 (LLM_MODEL_PATH 필요)
# LLM_PROVIDER=none       → 규칙 기반 only
LLM_PROVIDER: str = os.getenv("LLM_PROVIDER", "none")

ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")
ANTHROPIC_MODEL: str = os.getenv("ANTHROPIC_MODEL", "claude-haiku-4-5-20251001")

# 로컬 GGUF 모델 경로 (llama-cpp-python 사용 시)
LLM_MODEL_PATH: Path = Path(os.getenv("LLM_MODEL_PATH", "./models/model.gguf"))
LLM_N_CTX: int = int(os.getenv("LLM_N_CTX", "4096"))
LLM_N_GPU_LAYERS: int = int(os.getenv("LLM_N_GPU_LAYERS", "0"))  # 0 = CPU only

# ─── 서버 설정 ───────────────────────────────────────
# A안 보안 원칙: 기본값 127.0.0.1 (루프백만 Listen, 외부 접근 차단)
# B안 공용 서버 전환 시: ENGINE_HOST=0.0.0.0 으로 변경
ENGINE_HOST: str = os.getenv("ENGINE_HOST", "127.0.0.1")
ENGINE_PORT: int = int(os.getenv("ENGINE_PORT", "8000"))
