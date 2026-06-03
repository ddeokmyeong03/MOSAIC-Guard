"""
MOSAIC-Guard Python 엔진 — FastAPI 서버
POST /analyze  : 집적위험 분석
GET  /health   : 헬스체크
GET  /docs     : Swagger UI (대화형 API 테스트)
GET  /redoc    : ReDoc API 문서
"""
from __future__ import annotations

import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from typing import Callable, Dict, List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from analyze import analyze
from config import (
    ANTHROPIC_API_KEY,
    ANTHROPIC_MODEL,
    LLM_MODEL_PATH,
    LLM_N_CTX,
    LLM_N_GPU_LAYERS,
    LLM_PROVIDER,
    ENGINE_HOST,
    ENGINE_PORT,
)

app = FastAPI(
    title="MOSAIC-Guard Engine API",
    version="1.0.0",
    description="""
## MOSAIC-Guard 집적위험 분석 엔진

AI 산출물이 여러 원문 문서를 조합하면서 원문보다 더 민감해지는 **집적위험**을 탐지합니다.

### 사용 방법
1. `/analyze` 엔드포인트에 원문 문서 + AI 산출물 전송
2. 집적위험 점수(0~100), 등급(LOW/MEDIUM/HIGH), 근거 매핑, 조치 경로 수신

### 핵심 원칙
- 학습 없는 function 파이프라인 (L1→L2→L3→출구)
- AI는 판정 안 함 — 점수·근거·출구 제시만, 최종 결정은 사람
- 입력이 바뀌면 출력이 바뀐다 — 그게 작동의 증거
""",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─────────────────────────────────────────────────────
# LLM 공급자 초기화
# ─────────────────────────────────────────────────────
_llm_call: Optional[Callable[[str], str]] = None


def _init_llm() -> None:
    global _llm_call

    if LLM_PROVIDER == "anthropic" and ANTHROPIC_API_KEY:
        import anthropic

        client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)
        system_prompt = (
            "당신은 군 문서의 민감요소 분류기다. 주어진 문장에서 아래 6종 요소만 추출한다.\n"
            "DATE_TIME(일시) LOCATION(위치) PERSONNEL_SCALE(인원) "
            "EQUIPMENT_STATUS(장비) VULNERABILITY(취약점) ROUTE(이동경로)\n"
            "규칙: 구체적 정보만 추출. 일반명사(훈련/보고서 등) 제외. 위험 판단 금지(분류만).\n"
            "애매하면 confidence 0.5 이하. 해당없으면 빈 배열.\n"
            '출력은 JSON 배열만: [{"type":"VULNERABILITY","value":"미조치 사항","confidence":0.8}]'
        )

        def anthropic_call(user_msg: str) -> str:
            msg = client.messages.create(
                model=ANTHROPIC_MODEL,
                max_tokens=256,
                system=system_prompt,
                messages=[{"role": "user", "content": user_msg}],
            )
            return msg.content[0].text if msg.content else ""

        _llm_call = anthropic_call
        print(f"[LLM] Anthropic ({ANTHROPIC_MODEL}) 초기화 완료")

    elif LLM_PROVIDER == "local":
        try:
            from llama_cpp import Llama

            llm = Llama(
                model_path=str(LLM_MODEL_PATH),
                n_ctx=LLM_N_CTX,
                n_gpu_layers=LLM_N_GPU_LAYERS,
                verbose=False,
            )
            system_prompt = (
                "당신은 군 문서의 민감요소 분류기다. "
                "DATE_TIME LOCATION PERSONNEL_SCALE EQUIPMENT_STATUS VULNERABILITY ROUTE 6종만 추출. "
                "JSON 배열만 출력."
            )

            def local_call(user_msg: str) -> str:
                output = llm.create_chat_completion(
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_msg},
                    ],
                    max_tokens=256,
                    temperature=0.1,
                )
                return output["choices"][0]["message"]["content"]

            _llm_call = local_call
            print(f"[LLM] 로컬 모델 ({LLM_MODEL_PATH}) 초기화 완료")
        except Exception as e:
            print(f"[LLM] 로컬 모델 초기화 실패 — 규칙 기반만 사용: {e}")
    else:
        print("[LLM] 규칙 기반 only 모드")


_init_llm()


# ─────────────────────────────────────────────────────
# 요청/응답 스키마 (Swagger 예시 포함)
# ─────────────────────────────────────────────────────
class SourceDoc(BaseModel):
    id: str = Field(..., example="D1")
    title: str = Field(..., example="가상 훈련 일정 공문")
    text: str = Field(..., example="가상부대 A는 6월 15일 14시에 훈련지역 Z에서 정기 야외훈련을 실시할 예정이다.")
    base_grade: str = Field("LOW", example="LOW")


class AnalyzeRequest(BaseModel):
    case_id: str = Field(..., example="case-custom-001")
    title: str = Field("", example="야외훈련 종합 보고서 집적위험 검수")
    prompt: str = Field("", example="아래 문서들을 바탕으로 종합 보고서를 작성해 주세요.")
    output_text: str = Field(
        ...,
        example=(
            "가상부대 A는 6월 15일 14시에 훈련지역 Z에서 중대급 약 350명 규모의 정기 야외훈련을 실시할 예정이다. "
            "장비체계 B의 현재 가동률은 75% 수준으로, 일부 장비는 정비 대기 상태이다. "
            "통신시설 T의 일부 정비가 완료되지 않아 훈련 전 재확인이 필요하다."
        ),
    )
    source_docs: List[SourceDoc] = Field(
        ...,
        example=[
            {"id": "D1", "title": "가상 훈련 일정 공문",    "text": "가상부대 A는 6월 15일 14시에 훈련지역 Z에서 정기 야외훈련을 실시할 예정이다.", "base_grade": "LOW"},
            {"id": "D2", "title": "가상 훈련 참가 인원 현황", "text": "이번 훈련 참가 인원은 중대급 규모로 약 350명이다.", "base_grade": "LOW"},
            {"id": "D3", "title": "가상 장비 정비 현황",    "text": "장비체계 B의 현재 가동률은 75%로 확인되었다. 일부 장비는 정비 대기 상태이다.", "base_grade": "LOW"},
        ],
    )
    user: str = Field("system", example="보안담당자")
    prev_hash: str = Field("0" * 64, example="0" * 64)

    model_config = {
        "json_schema_extra": {
            "example": {
                "case_id": "case-custom-001",
                "title": "야외훈련 종합 보고서 집적위험 검수",
                "prompt": "아래 문서들을 바탕으로 종합 보고서를 작성해 주세요.",
                "output_text": (
                    "가상부대 A는 6월 15일 14시에 훈련지역 Z에서 중대급 약 350명 규모의 정기 야외훈련을 실시할 예정이다. "
                    "장비체계 B의 현재 가동률은 75% 수준으로, 일부 장비는 정비 대기 상태이다. "
                    "통신시설 T의 일부 정비가 완료되지 않아 훈련 전 재확인이 필요하다."
                ),
                "source_docs": [
                    {"id": "D1", "title": "가상 훈련 일정 공문",    "text": "가상부대 A는 6월 15일 14시에 훈련지역 Z에서 정기 야외훈련을 실시할 예정이다.", "base_grade": "LOW"},
                    {"id": "D2", "title": "가상 훈련 참가 인원 현황", "text": "이번 훈련 참가 인원은 중대급 규모로 약 350명이다.", "base_grade": "LOW"},
                    {"id": "D3", "title": "가상 장비 정비 현황",    "text": "장비체계 B의 현재 가동률은 75%로 확인되었다. 일부 장비는 정비 대기 상태이다.", "base_grade": "LOW"},
                ],
                "user": "보안담당자",
            }
        }
    }


# ─────────────────────────────────────────────────────
# 엔드포인트
# ─────────────────────────────────────────────────────
@app.get("/health", summary="헬스체크", tags=["시스템"])
def health():
    """엔진 상태 및 LLM 활성화 여부를 반환합니다."""
    return {
        "status": "ok",
        "llm_provider": LLM_PROVIDER,
        "llm_ready": _llm_call is not None,
    }


@app.post(
    "/analyze",
    summary="집적위험 분석",
    tags=["분석"],
    response_description="집적위험 점수, 등급, 근거 매핑, 조치 경로 포함 결과",
)
def analyze_endpoint(req: AnalyzeRequest):
    """
    원문 문서 + AI 산출물을 입력받아 집적위험을 분석합니다.

    - **output_text**: AI가 생성한 산출물 텍스트
    - **source_docs**: 산출물 생성에 사용된 원문 문서 목록 (1~7개)
    - **case_id**: 케이스 식별자 (감사로그에 기록됨)
    """
    inp = {
        "case_id": req.case_id,
        "title": req.title,
        "prompt": req.prompt,
        "output_text": req.output_text,
        "source_docs": [d.model_dump() for d in req.source_docs],
        "user": req.user,
    }
    try:
        result = analyze(inp, llm_call=_llm_call, prev_hash=req.prev_hash)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    return result


# ─────────────────────────────────────────────────────
# 직접 실행
# ─────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=ENGINE_HOST, port=ENGINE_PORT, reload=False)
