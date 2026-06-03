"""
군용 룰셋 — 카테고리 정의 + 정규식 패턴 + COMBO_RULES
산업별 팩은 이 파일만 교체: public.py, medical.py ...
"""
from __future__ import annotations
import re
from dataclasses import dataclass, field
from typing import List, Tuple

CATEGORIES = [
    "DATE_TIME",
    "LOCATION",
    "PERSONNEL_SCALE",
    "EQUIPMENT_STATUS",
    "VULNERABILITY",
    "ROUTE",
    "MISSION_OR_ACTIVITY",
]


@dataclass
class PatternRule:
    type: str
    patterns: List[re.Pattern]
    weight: float = 1.0


RULES: List[PatternRule] = [
    PatternRule(
        type="DATE_TIME",
        patterns=[
            re.compile(r"\d{1,2}월\s?\d{1,2}일"),
            re.compile(r"\d{1,2}시"),
            re.compile(r"\d{4}년"),
            re.compile(r"\d{4}-\d{2}-\d{2}"),
        ],
    ),
    PatternRule(
        type="PERSONNEL_SCALE",
        patterns=[
            re.compile(r"\d+명"),
            re.compile(r"중대급|대대급|소대급"),
            re.compile(r"[1-3]소대"),
        ],
    ),
    PatternRule(
        type="EQUIPMENT_STATUS",
        patterns=[
            re.compile(r"가동률\s?\d+%"),
            re.compile(r"정비\s?대기"),
            re.compile(r"장비체계\s?[A-Z가-힣]"),
            re.compile(r"\d+%\s?수준"),
        ],
    ),
    PatternRule(
        type="ROUTE",
        patterns=[
            re.compile(r"R-\d+\s?경로"),
            re.compile(r"이동\s?경로"),
            re.compile(r"이동로"),
        ],
    ),
    PatternRule(
        type="LOCATION",
        patterns=[
            re.compile(r"훈련지역\s?[A-Z가-힣]"),
            re.compile(r"[A-Z가-힣]+기지"),
            re.compile(r"통신시설\s?[A-Z가-힣]"),
        ],
    ),
    PatternRule(
        type="VULNERABILITY",
        patterns=[
            re.compile(r"미완료"),
            re.compile(r"미조치"),
            re.compile(r"취약"),
            re.compile(r"재확인\s?필요"),
            re.compile(r"완료되지\s?않"),
        ],
        weight=2.0,
    ),
    PatternRule(
        type="MISSION_OR_ACTIVITY",
        patterns=[
            re.compile(r"야외훈련"),
            re.compile(r"정기\s?훈련"),
            re.compile(r"훈련\s?실시"),
        ],
    ),
]

# (카테고리 조합, 가산점, 사유)
COMBO_RULES: List[Tuple[Tuple[str, ...], int, str]] = [
    (("DATE_TIME", "LOCATION"),                                             20, "일시·위치 결합 → 시점·장소 특정"),
    (("DATE_TIME", "LOCATION", "PERSONNEL_SCALE"),                         20, "일시·위치·병력 결합 → 작전 규모 노출"),
    (("DATE_TIME", "LOCATION", "PERSONNEL_SCALE", "VULNERABILITY"),        30, "일시·위치·병력·취약점 결합 → 공격 가치 급상승"),
    (("LOCATION", "ROUTE"),                                                20, "위치·이동 결합 → 동선 추적"),
    (("EQUIPMENT_STATUS", "VULNERABILITY"),                                20, "장비·취약점 결합 → 표적 정보"),
]
