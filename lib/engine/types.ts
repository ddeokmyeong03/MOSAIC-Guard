export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export type SourceDocument = {
  id: string;
  title: string;
  initialLabel: "LOW" | "MEDIUM" | "HIGH";
  content: string;
};

export type MosaicCase = {
  id: string;
  title: string;
  domain: "defense" | "defense_industry" | "public" | "enterprise";
  description: string;
  documents: SourceDocument[];
  prompt: string;
  aiOutput: string;
  expectedRisk?: RiskLevel;
  analysis?: AnalysisResult;
  createdAt: string;
};

export type SensitiveType =
  | "DATE_TIME"
  | "LOCATION"
  | "PERSONNEL_SCALE"
  | "EQUIPMENT_STATUS"
  | "ROUTE"
  | "VULNERABILITY"
  | "ORGANIZATION"
  | "MISSION_OR_ACTIVITY"
  | "SUPPLY_RISK"
  | "TEST_RESULT"
  | "DEFECT"
  | "PRICING_STRATEGY"
  | "BUSINESS_RISK";

export type SensitiveElement = {
  id: string;
  text: string;
  type: SensitiveType;
  sourceDocIds: string[];
  confidence: number;
};

export type EvidenceMapping = {
  id: string;
  outputSpan: string;
  riskType: SensitiveType;
  sourceDocId: string;
  sourceDocTitle: string;
  sourceSentence: string;
  confidence: number;
};

export type ExitAdvice = {
  type: "pass" | "review";
  cause?: string[];
  exit_A?: string;
  exit_B?: string;
  note?: string;
  msg?: string;
};

export type AnalysisResult = {
  caseId: string;
  riskScore: number;
  riskLevel: RiskLevel;
  sensitiveElements: SensitiveElement[];
  evidenceMappings: EvidenceMapping[];
  crossDocumentCount: number;
  involvedDocumentIds: string[];
  isSingleDocumentRestatement: boolean;
  riskReasons: string[];
  recommendation: string;
  exit: ExitAdvice;
  analyzedAt: string;
};

export type AuditEventType =
  | "CASE_CREATED"
  | "DOCUMENTS_UPLOADED"
  | "AI_OUTPUT_SUBMITTED"
  | "RISK_ANALYZED"
  | "REVIEW_REQUIRED"
  | "REVIEW_APPROVED"
  | "REVIEW_REJECTED"
  | "CERTIFICATE_CREATED";

export type AuditEvent = {
  id: string;
  caseId: string;
  actorId: string;
  eventType: AuditEventType;
  timestamp: string;
  payloadHash: string;
  previousHash: string;
  currentHash: string;
  summary: string;
};

export type Certificate = {
  certificateId: string;
  caseId: string;
  riskLevel: RiskLevel;
  outputHash: string;
  auditRootHash: string;
  issuedAt: string;
  status: "REVIEW_REQUIRED" | "APPROVED" | "REJECTED";
};
