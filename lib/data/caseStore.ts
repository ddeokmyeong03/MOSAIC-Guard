import type { MosaicCase } from "@/lib/engine/types";
import { seedCases } from "./seedCases";

// 메모리 내 케이스 저장소 (PoC용 — 서버 재시작 시 초기화)
let store: MosaicCase[] = seedCases.map((c) => ({ ...c }));

export const caseStore = {
  getAll(): MosaicCase[] {
    return store;
  },
  getById(id: string): MosaicCase | undefined {
    return store.find((c) => c.id === id);
  },
  create(newCase: MosaicCase): MosaicCase {
    store.push(newCase);
    return newCase;
  },
  update(id: string, patch: Partial<MosaicCase>): MosaicCase | null {
    const idx = store.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    store[idx] = { ...store[idx], ...patch };
    return store[idx];
  },
};
