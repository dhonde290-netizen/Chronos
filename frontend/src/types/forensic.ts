export type EvidenceType = 'PHYSICAL' | 'DIGITAL' | 'BIOMETRIC' | 'TESTIMONIAL' | 'BALLISTICS';

export type EvidenceStatus = 
  | 'COLLECTED' 
  | 'IN_VAULT' 
  | 'LAB_ANALYSIS' 
  | 'PROSECUTION_REVIEW' 
  | 'COURT_ADMISSIBLE' 
  | 'EXCLUDED';

export interface EvidenceItem {
  id: string;
  tagNumber: string;
  title: string;
  type: EvidenceType;
  status: EvidenceStatus;
  hash: string;
  location: string;
  timestamp: string;
  collector: string;
  description: string;
  pinX?: number;
  pinY?: number;
  tags: string[];
  alibiViolation?: boolean;
  confidenceScore?: number;
  imageSrc?: string;
  dualSignatures?: {
    officer: string;
    custodian: string;
    timestamp: string;
  };
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  isoTime: string;
  title: string;
  type: EvidenceType;
  source: string;
  hash: string;
  driftMs: number;
  verified: boolean;
  alibiViolation?: {
    contradictionWith: string;
    distanceMiles: number;
    deltaMinutes: number;
    requiredSpeedMph: number;
    physicsSolver: string;
  };
  location: string;
  description: string;
  suspectId?: string;
  mediaUrl?: string;
}

export interface Suspect {
  id: string;
  name: string;
  alias: string;
  role: string;
  threatLevel: 'CRITICAL' | 'HIGH' | 'ELEVATED' | 'LOW';
  gaitMatchConfidence: number;
  alibiStatus: 'BUSTED_SMT' | 'CONTRADICTED' | 'VERIFYING' | 'CORROBORATED';
  avatarUrl: string;
  knownLocation: string;
  vehicle: string;
  notes: string;
}

export interface MerkleDAGBlock {
  blockIndex: number;
  timestamp: string;
  actor: string;
  action: string;
  previousHash: string;
  blockHash: string;
  evidenceId: string;
  signature: string;
  status: 'CRYPTOGRAPHICALLY_VERIFIED' | 'PENDING_ATTESTATION' | 'EXCLUSIONARY_TAINT';
}

export interface ConstitutionalAuditItem {
  id: string;
  amendment: '4TH AMENDMENT' | '5TH AMENDMENT' | '6TH AMENDMENT' | 'FRUIT_OF_POISONOUS_TREE' | 'SEC 63 BSA / IEA 65B' | 'ART 20(3) CONSTITUTION' | 'ART 21 PRIVACY' | 'SEC 69 IT ACT' | string;
  title: string;
  status: 'COMPLIANT' | 'WARNING' | 'EXCLUDED';
  description: string;
  warrantRef?: string;
  evidenceId: string;
  mitigation: string;
}

export interface DebateTurn {
  id: string;
  speaker: 'PROSECUTION_AGENT' | 'DEFENSE_AGENT' | 'CONSTITUTIONAL_AUDITOR' | 'JUDGE_SYNTHESIZER';
  speakerTitle: string;
  argument: string;
  citationHash: string;
  timestamp: string;
  confidenceScore: number;
  statusBadge: string;
}

export interface CopilotMessage {
  id: string;
  sender: 'USER' | 'CHRONOS_AI' | 'SMT_SOLVER' | 'GRAPH_RAG';
  text: string;
  timestamp: string;
  hashRef?: string;
  sources?: string[];
  structuredData?: Record<string, any>;
}

export interface LegalAnnotation {
  id: string;
  statutoryCode: string;
  isExculpatory: boolean;
  exculpatoryNote: string;
  signerBadgeId: string;
  timestamp: string;
  evidenceRef?: string;
}

export interface CustomGraphNode {
  id: string;
  name: string;
  category: 'Suspect' | 'Location' | 'Digital Artifact' | 'Vehicle';
  details?: string;
  createdAt: string;
  imageUrl?: string;
}

export interface CustomGraphEdge {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  relation: 'Present At' | 'Communicated With' | 'Transferred Funds To' | 'Owns';
  weight: number;
  createdAt: string;
}

export interface CaseItem {
  evidenceCount?: number;
  id: string;
  caseId: string;
  codeName: string;
  status: 'ACTIVE_RECONSTRUCTION' | 'COURT_ADMISSIBLE' | 'UNDER_REVIEW' | 'COLD_CASE';
  incidentDate: string;
  incidentLocation: string;
  leadInvestigator: string;
  jurisdiction: string;
  courtReadinessScore: number;
  currentMerkleRoot: string;
  description: string;
  evidence: EvidenceItem[];
  timeline: TimelineEvent[];
  suspects: Suspect[];
  merkleBlocks: MerkleDAGBlock[];
  constitutionalItems: ConstitutionalAuditItem[];
  debateTurns: DebateTurn[];
  legalAnnotations?: LegalAnnotation[];
  customGraphNodes?: CustomGraphNode[];
  customGraphEdges?: CustomGraphEdge[];
}
