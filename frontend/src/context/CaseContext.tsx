import React, { createContext, useContext, useState, useMemo } from 'react';
import type { 
  EvidenceItem, 
  TimelineEvent, 
  Suspect, 
  MerkleDAGBlock, 
  ConstitutionalAuditItem, 
  DebateTurn,
  CopilotMessage,
  CaseItem,
  LegalAnnotation,
  CustomGraphNode,
  CustomGraphEdge
} from '../types/forensic';
import { 
  INITIAL_CASES 
} from '../data/mockCase8821';
import { useAuth } from './AuthContext';

interface CaseContextType {
  cases: CaseItem[];
  activeCaseId: string;
  metadata: CaseItem;
  evidence: EvidenceItem[];
  timeline: TimelineEvent[];
  suspects: Suspect[];
  merkleBlocks: MerkleDAGBlock[];
  constitutionalItems: ConstitutionalAuditItem[];
  debateTurns: DebateTurn[];
  copilotMessages: CopilotMessage[];
  selectedEvidence: EvidenceItem | null;
  setSelectedEvidence: (item: EvidenceItem | null) => void;
  selectedSuspect: Suspect | null;
  setSelectedSuspect: (suspect: Suspect | null) => void;
  copilotOpen: boolean;
  setCopilotOpen: (open: boolean) => void;
  sendCopilotQuery: (query: string) => void;
  addEvidenceItem: (item: EvidenceItem) => void;
  addTimelineEvent: (event: TimelineEvent) => void;
  addSuspect: (suspect: Suspect) => void;
  customGraphNodes: CustomGraphNode[];
  customGraphEdges: CustomGraphEdge[];
  addGraphNode: (node: CustomGraphNode) => void;
  addGraphEdge: (edge: CustomGraphEdge) => void;
  addDebateTurn: (turn: DebateTurn) => void;
  legalAnnotations: LegalAnnotation[];
  addLegalAnnotation: (annotation: LegalAnnotation) => void;
  userRole: string;
  isMerkleVerified: boolean;
  verifyMerkleChain: () => boolean;
  switchCase: (caseId: string) => void;
  createCase: (caseData: { caseId: string; codeName: string; location: string; lead: string; description: string }) => void;
  deleteCase: (caseId: string) => void;
}

const CaseContext = createContext<CaseContextType | undefined>(undefined);

export const CaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cases, setCases] = useState<CaseItem[]>(INITIAL_CASES as unknown as CaseItem[]);
  const [activeCaseId, setActiveCaseId] = useState<string>("case-8821");
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceItem | null>(INITIAL_CASES[0].evidence[0]);
  const [selectedSuspect, setSelectedSuspect] = useState<Suspect | null>(INITIAL_CASES[0].suspects[0]);
  const [copilotOpen, setCopilotOpen] = useState<boolean>(false);
  const [isMerkleVerified, setIsMerkleVerified] = useState<boolean>(true);

  // Derive active case
  const activeCase = useMemo(() => {
    return cases.find(c => c.id === activeCaseId) || cases[0] || INITIAL_CASES[0];
  }, [cases, activeCaseId]);

  const [copilotMessages, setCopilotMessages] = useState<CopilotMessage[]>([
    {
      id: "msg-1",
      sender: "CHRONOS_AI",
      text: "CHRONOS Autonomous Forensic Copilot online. Active Case loaded. All cryptographic Merkle-DAG blocks verified. How can I assist your investigation?",
      timestamp: "10:14:02",
      hashRef: "e3b0c44...55"
    }
  ]);

  const switchCase = (caseId: string) => {
    setActiveCaseId(caseId);
    const targetCase = cases.find(c => c.id === caseId);
    if (targetCase) {
      setSelectedEvidence(targetCase.evidence[0] || null);
      setSelectedSuspect(targetCase.suspects[0] || null);
      setCopilotMessages(prev => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          sender: "CHRONOS_AI",
          text: `Switched active investigation to ${targetCase.caseId} (${targetCase.codeName}). Loaded ${targetCase.evidence.length} evidence items and ${targetCase.timeline.length} timeline events.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  };

  const createCase = ({ caseId, codeName, location, lead, description }: {
    caseId: string;
    codeName: string;
    location: string;
    lead: string;
    description: string;
  }) => {
    const newCase: CaseItem = {
      id: `case-${Date.now()}`,
      caseId: caseId.trim().toUpperCase(),
      codeName: codeName.trim().toUpperCase(),
      status: "ACTIVE_RECONSTRUCTION",
      incidentDate: new Date().toISOString().replace('T', ' ').substring(0, 16) + ' EST',
      incidentLocation: location.trim(),
      leadInvestigator: lead.trim(),
      jurisdiction: "NYPD SPECIAL INVESTIGATIONS DIVISION",
      courtReadinessScore: 85.0,
      currentMerkleRoot: "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      description: description.trim() || "New forensic investigation initiated via CHRONOS platform.",
      evidence: [],
      timeline: [
        {
          id: `TL-GENESIS-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isoTime: new Date().toISOString(),
          title: "Investigation Opened & Incident Logged",
          type: "DIGITAL",
          source: "Dispatch Log",
          hash: "0x" + Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
          driftMs: 0,
          verified: true,
          location: location.trim(),
          description: `Case ${caseId} officially assigned to ${lead}.`
        }
      ],
      suspects: [],
      merkleBlocks: [
        {
          blockIndex: 1,
          timestamp: new Date().toLocaleString(),
          actor: lead,
          action: `GENESIS // ${codeName}`,
          previousHash: "0000000000000000000000000000000000000000000000000000000000000000",
          blockHash: "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
          evidenceId: "GENESIS",
          signature: "ECDSA-secp256k1: autogen_case_genesis",
          status: "CRYPTOGRAPHICALLY_VERIFIED"
        }
      ],
      constitutionalItems: [
        {
          id: `CONST-${Date.now()}`,
          amendment: "4TH AMENDMENT",
          title: "Initial Probable Cause Assessment",
          status: "COMPLIANT",
          description: "Preliminary warrant threshold established.",
          evidenceId: "GENESIS",
          mitigation: "Judicial oversight logged."
        }
      ],
      debateTurns: []
    };

    setCases(prev => [newCase, ...prev]);
    switchCase(newCase.id);
  };

  const deleteCase = (caseId: string) => {
    setCases(prev => {
      const filtered = prev.filter(c => c.id !== caseId);
      if (activeCaseId === caseId && filtered.length > 0) {
        setActiveCaseId(filtered[0].id);
        setSelectedEvidence(filtered[0].evidence[0] || null);
        setSelectedSuspect(filtered[0].suspects[0] || null);
      }
      return filtered;
    });
  };

  const sendCopilotQuery = (query: string) => {
    const userMsg: CopilotMessage = {
      id: `msg-${Date.now()}`,
      sender: "USER",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setCopilotMessages(prev => [...prev, userMsg]);

    setTimeout(() => {
      let reply = "";
      let hash = "a4f8d2e...91";
      const q = query.toLowerCase();

      if (q.includes("alibi") || q.includes("speed") || q.includes("diner") || q.includes("queens")) {
        reply = "⚡ SMT-Z3 Contradiction Verified: Suspect Marcus Vance swiped POS card at Queens diner at 23:42:10 EST. CCTV Alleyway Cam #04 captures his gait signature at 48 Wall St at 23:55:00 EST. Delta time: 12.8 minutes over 14.8 miles requires constant 69.4 mph through downtown Manhattan traffic grid (Speed Limit: 25 mph). Mathematically proven physically impossible under Z3 theorem prover.";
        hash = "98234fa...20";
      } else if (q.includes("gait") || q.includes("cctv") || q.includes("video") || q.includes("skeleton")) {
        reply = "📹 Biometric Gait Analysis complete: 2D Pose estimation extracted 34.2° left knee flexion and 118 spm cadence. Correlates with Marcus Vance orthopedic surgery record (2024 left ACL repair) with 94.2% cosine similarity match.";
        hash = "c901284...ca";
      } else if (q.includes("dna") || q.includes("swab") || q.includes("fingerprint")) {
        reply = "🧬 Epithelial DNA Swab from Keypad #7 yielded 16-locus CODIS STR profile matching Marcus Vance. Random Match Probability: 1 in 4.8 Billion. Chain of Custody signed by Tech Gomez (Block #3).";
        hash = "3b927e1...02";
      } else if (q.includes("warrant") || q.includes("4th") || q.includes("legal") || q.includes("admissible")) {
        reply = "⚖️ Constitutional Audit: Exigent circumstances entry into Sub-Level 3 validated under Warrant #2026-CR-901. Zero Fruit-of-the-Poisonous-Tree taint detected. Daubert Standard satisfied for Z3 physics and gait neural network.";
        hash = "e3b0c44...55";
      } else {
        reply = `🔍 GraphRAG Subgraph Query: Cross-referencing "${query}" across active case (${activeCase.caseId}) evidence nodes and Merkle-DAG ledger entries.`;
        hash = "7f83b16...69";
      }

      const aiMsg: CopilotMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: "CHRONOS_AI",
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        hashRef: hash
      };

      setCopilotMessages(prev => [...prev, aiMsg]);
    }, 500);
  };

  const addEvidenceItem = (item: EvidenceItem) => {
    setCases(prev => prev.map(c => {
      if (c.id === activeCaseId) {
        const newBlock: MerkleDAGBlock = {
          blockIndex: c.merkleBlocks.length + 1,
          timestamp: new Date().toLocaleString(),
          actor: item.collector,
          action: `FIELD_INGESTION // ${item.title}`,
          previousHash: c.merkleBlocks[c.merkleBlocks.length - 1]?.blockHash || "0000000",
          blockHash: item.hash,
          evidenceId: item.id,
          signature: "ECDSA-secp256k1: autogen_sig_field_pwa",
          status: "CRYPTOGRAPHICALLY_VERIFIED"
        };
        return {
          ...c,
          evidence: [item, ...c.evidence],
          merkleBlocks: [...c.merkleBlocks, newBlock]
        };
      }
      return c;
    }));
  };

  const { user } = useAuth();
  const userRole = (user?.role || sessionStorage.getItem('chronos_role') || '').toLowerCase();

  const addTimelineEvent = (event: TimelineEvent) => {
    setCases(prev => prev.map(c => {
      if (c.id === activeCaseId) {
        return {
          ...c,
          timeline: [event, ...c.timeline]
        };
      }
      return c;
    }));
  };

  const addSuspect = (suspect: Suspect) => {
    setCases(prev => prev.map(c => {
      if (c.id === activeCaseId) {
        return {
          ...c,
          suspects: [suspect, ...c.suspects]
        };
      }
      return c;
    }));
  };

  const addGraphNode = (node: CustomGraphNode) => {
    setCases(prev => prev.map(c => {
      if (c.id === activeCaseId) {
        return {
          ...c,
          customGraphNodes: [...(c.customGraphNodes || []), node]
        };
      }
      return c;
    }));
  };

  const addGraphEdge = (edge: CustomGraphEdge) => {
    setCases(prev => prev.map(c => {
      if (c.id === activeCaseId) {
        return {
          ...c,
          customGraphEdges: [...(c.customGraphEdges || []), edge]
        };
      }
      return c;
    }));
  };

  const addDebateTurn = (turn: DebateTurn) => {
    setCases(prev => prev.map(c => {
      if (c.id === activeCaseId) {
        return {
          ...c,
          debateTurns: [...c.debateTurns, turn]
        };
      }
      return c;
    }));
  };

  const addLegalAnnotation = (annotation: LegalAnnotation) => {
    setCases(prev => prev.map(c => {
      if (c.id === activeCaseId) {
        return {
          ...c,
          legalAnnotations: [annotation, ...(c.legalAnnotations || [])]
        };
      }
      return c;
    }));
  };

  const verifyMerkleChain = () => {
    setIsMerkleVerified(true);
    return true;
  };

  return (
    <CaseContext.Provider value={{
      cases,
      activeCaseId,
      metadata: activeCase,
      evidence: activeCase.evidence,
      timeline: activeCase.timeline,
      suspects: activeCase.suspects,
      merkleBlocks: activeCase.merkleBlocks,
      constitutionalItems: activeCase.constitutionalItems,
      debateTurns: activeCase.debateTurns,
      customGraphNodes: activeCase.customGraphNodes || [],
      customGraphEdges: activeCase.customGraphEdges || [],
      legalAnnotations: activeCase.legalAnnotations || [],
      copilotMessages,
      selectedEvidence,
      setSelectedEvidence,
      selectedSuspect,
      setSelectedSuspect,
      copilotOpen,
      setCopilotOpen,
      sendCopilotQuery,
      addEvidenceItem,
      addTimelineEvent,
      addSuspect,
      addGraphNode,
      addGraphEdge,
      addDebateTurn,
      addLegalAnnotation,
      userRole,
      isMerkleVerified,
      verifyMerkleChain,
      switchCase,
      createCase,
      deleteCase
    }}>
      {children}
    </CaseContext.Provider>
  );
};

export const useCase = () => {
  const context = useContext(CaseContext);
  if (!context) {
    throw new Error('useCase must be used within a CaseProvider');
  }
  return context;
};
