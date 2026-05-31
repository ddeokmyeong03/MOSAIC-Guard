import { sha256 } from "@/lib/utils/hash";
import type { AuditEvent, AuditEventType } from "./types";

let chainStore: Record<string, AuditEvent[]> = {};

export function getAuditChain(caseId: string): AuditEvent[] {
  return chainStore[caseId] ?? [];
}

export function clearAuditChain(caseId: string): void {
  chainStore[caseId] = [];
}

export function appendAuditEvent(params: {
  caseId: string;
  actorId: string;
  eventType: AuditEventType;
  summary: string;
  payload?: object;
}): AuditEvent {
  const { caseId, actorId, eventType, summary, payload = {} } = params;

  const chain = getAuditChain(caseId);
  const previousHash = chain.length > 0 ? chain[chain.length - 1].currentHash : "0".repeat(64);
  const payloadHash = sha256(JSON.stringify(payload));
  const currentHash = sha256(previousHash + payloadHash + eventType + summary);

  const event: AuditEvent = {
    id: `audit-${caseId}-${String(chain.length + 1).padStart(3, "0")}`,
    caseId,
    actorId,
    eventType,
    timestamp: new Date().toISOString(),
    payloadHash,
    previousHash,
    currentHash,
    summary,
  };

  if (!chainStore[caseId]) chainStore[caseId] = [];
  chainStore[caseId].push(event);

  return event;
}
