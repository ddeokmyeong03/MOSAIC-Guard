import type { SensitiveType } from "@/lib/engine/types";

export type PatternRule = {
  type: SensitiveType;
  patterns: RegExp[];
  weight: number;
};

export const defenseRules: PatternRule[] = [
  {
    type: "DATE_TIME",
    patterns: [
      /\d{1,2}월\s?\d{1,2}일/g,
      /\d{1,2}시/g,
      /오전|오후/g,
      /\d{4}-\d{2}-\d{2}/g,
    ],
    weight: 1,
  },
  {
    type: "PERSONNEL_SCALE",
    patterns: [
      /\d+명/g,
      /중대급|대대급|소대급/g,
      /[1-3]소대/g,
    ],
    weight: 1,
  },
  {
    type: "EQUIPMENT_STATUS",
    patterns: [
      /가동률\s?\d+%/g,
      /정비 대기/g,
      /장비체계\s?[A-Z가-힣]/g,
      /\d+%\s?수준/g,
    ],
    weight: 1,
  },
  {
    type: "ROUTE",
    patterns: [
      /R-\d+\s?경로/g,
      /이동 경로/g,
      /이동로/g,
    ],
    weight: 1,
  },
  {
    type: "LOCATION",
    patterns: [
      /훈련지역\s?[A-Z가-힣]/g,
      /[A-Z가-힣]+기지/g,
      /통신시설\s?[A-Z가-힣]/g,
    ],
    weight: 1,
  },
  {
    type: "VULNERABILITY",
    patterns: [
      /미완료/g,
      /미조치/g,
      /취약/g,
      /재확인\s?필요/g,
      /50%\s?수준/g,
      /완료되지 않/g,
    ],
    weight: 2,
  },
  {
    type: "MISSION_OR_ACTIVITY",
    patterns: [
      /야외훈련/g,
      /정기 훈련/g,
      /훈련\s?실시/g,
    ],
    weight: 1,
  },
];
