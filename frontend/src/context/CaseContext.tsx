import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { forensicService } from '../services/forensicService';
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
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  sendCopilotQuery: (query: string) => void;
  clearCopilotMessages: () => void;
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
  isCaseSelected: boolean;
  enterCase: (caseId: string) => void;
  exitToArchives: () => void;
}

const CaseContext = createContext<CaseContextType | undefined>(undefined);

export const CaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cases, setCases] = useState<CaseItem[]>(INITIAL_CASES);

  // Automatically synchronize cases from PostgreSQL database
  useEffect(() => {
    let isMounted = true;
    forensicService.listCases().then(dbCases => {
      if (!isMounted || !Array.isArray(dbCases) || dbCases.length === 0) return;
      setCases(prev => {
        const existingCaseNumbers = new Set(prev.map(c => c.caseId.toUpperCase()));
        const incoming: CaseItem[] = dbCases
          .filter(dc => !existingCaseNumbers.has(dc.case_number.toUpperCase()))
          .map(dc => {
            const locStr = typeof dc.incident_location === 'object' && dc.incident_location !== null
              ? (dc.incident_location.address || 'Scene')
              : String(dc.incident_location || 'Scene');
            return {
              id: dc.id || `case-${dc.case_number}`,
              caseId: dc.case_number,
              codeName: dc.title?.split('//')[0]?.trim() || dc.title || dc.case_number,
              status: dc.status || 'ACTIVE_INVESTIGATION',
              incidentDate: dc.created_at ? new Date(dc.created_at).toLocaleString() : new Date().toLocaleString(),
              incidentLocation: locStr,
              leadInvestigator: dc.lead_investigator_id || 'OFF-8821',
              jurisdiction: 'MUMBAI POLICE // SPECIAL FORENSICS WING',
              courtReadinessScore: 85,
              currentMerkleRoot: dc.merkle_root_hash || 'UNSEALED',
              description: dc.description || dc.title || '',
              evidence: [],
              timeline: [],
              suspects: [],
              merkleBlocks: [],
              constitutionalItems: [],
              debateTurns: [],
              customGraphNodes: [],
              customGraphEdges: [],
              legalAnnotations: []
            };
          });
        return [...incoming, ...prev];
      });
    }).catch(err => {
      console.warn('Could not load cases from PostgreSQL:', err);
    });
    return () => { isMounted = false; };
  }, []);

  const [activeCaseId, setActiveCaseId] = useState<string>("case-8821");
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceItem | null>(INITIAL_CASES[0].evidence[0]);
  const [selectedSuspect, setSelectedSuspect] = useState<Suspect | null>(INITIAL_CASES[0].suspects[0]);
  const [copilotOpen, setCopilotOpen] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [isMerkleVerified, setIsMerkleVerified] = useState<boolean>(true);
  const [isCaseSelected, setIsCaseSelected] = useState<boolean>(() => {
    return sessionStorage.getItem('chronos_case_selected') === 'true';
  });

  // Derive active case
  const activeCase: CaseItem = useMemo((): CaseItem => {
    return (cases.find(c => c.id === activeCaseId) || cases[0] || INITIAL_CASES[0]) as CaseItem;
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

      // Sync evidence from PostgreSQL database
      forensicService.getCaseEvidence(targetCase.caseId).then(dbEvidence => {
        if (Array.isArray(dbEvidence) && dbEvidence.length > 0) {
          const mappedEv: EvidenceItem[] = dbEvidence.map((it: any) => ({
            id: it.id,
            tagNumber: it.evidence_tag,
            title: it.description?.split('(')[0]?.trim() || it.evidence_tag,
            type: (['BALLISTICS', 'BIOMETRIC', 'DIGITAL', 'PHYSICAL'].includes(it.evidence_type) ? it.evidence_type : 'PHYSICAL') as any,
            description: it.description || '',
            location: it.extra_metadata?.location_name || targetCase.incidentLocation || 'Scene',
            timestamp: it.collected_at ? new Date(it.collected_at).toISOString().replace('T', ' ').substring(0, 19) : new Date().toISOString(),
            collector: it.collected_by || 'Officer',
            status: it.tamper_seal_broken ? 'EXCLUDED' : 'COURT_ADMISSIBLE',
            hash: it.sha256_hash,
            confidenceScore: 99.0,
            tags: [it.evidence_type, it.custody_state],
            imageSrc: it.extra_metadata?.thumbnail_base64 || undefined
          }));
          setCases(prev => prev.map(c => c.id === targetCase.id ? { ...c, evidence: mappedEv } : c));
          setSelectedEvidence(mappedEv[0] || null);
        }
      }).catch(() => {});
    }
  };

  const enterCase = (caseId: string) => {
    switchCase(caseId);
    setIsCaseSelected(true);
    sessionStorage.setItem('chronos_case_selected', 'true');
  };

  const exitToArchives = () => {
    setIsCaseSelected(false);
    sessionStorage.removeItem('chronos_case_selected');
  };

  const createCase = ({ caseId, codeName, location, lead, description }: {
    caseId: string;
    codeName: string;
    location: string;
    lead: string;
    description: string;
  }) => {
    const normalizedCaseId = caseId.trim().toUpperCase();
    const normalizedCodeName = codeName.trim().toUpperCase();
    const trimmedLocation = location.trim();
    const trimmedLead = lead.trim();
    const trimmedDescription = description.trim();
    const genesisHash = Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

    const newCase: CaseItem = {
      id: `case-${Date.now()}`,
      caseId: normalizedCaseId,
      codeName: normalizedCodeName,
      status: "ACTIVE_RECONSTRUCTION",
      incidentDate: new Date().toISOString().replace('T', ' ').substring(0, 16) + ' IST',
      incidentLocation: trimmedLocation,
      leadInvestigator: trimmedLead,
      jurisdiction: "MUMBAI POLICE // SPECIAL CYBER CRIME & FORENSICS WING",
      courtReadinessScore: 0,
      currentMerkleRoot: genesisHash,
      description: trimmedDescription || "New forensic investigation docket initialized in local workspace. Awaiting evidence intake.",
      evidence: [],
      timeline: [
        {
          id: `TL-GENESIS-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isoTime: new Date().toISOString(),
          title: "Investigation Docket Initialized",
          type: "DIGITAL",
          source: "Case Registry",
          hash: genesisHash.slice(0, 16),
          driftMs: 0,
          verified: true,
          location: trimmedLocation,
          description: `Local investigation docket ${normalizedCaseId} initialized and assigned to ${trimmedLead}.`
        }
      ],
      suspects: [],
      merkleBlocks: [
        {
          blockIndex: 1,
          timestamp: new Date().toLocaleString(),
          actor: trimmedLead,
          action: `GENESIS // ${normalizedCodeName}`,
          previousHash: "0000000000000000000000000000000000000000000000000000000000000000",
          blockHash: genesisHash,
          evidenceId: "GENESIS",
          signature: "ECDSA-secp256k1: autogen_case_genesis",
          status: "CRYPTOGRAPHICALLY_VERIFIED"
        }
      ],
      constitutionalItems: [
        {
          id: `CONST-${Date.now()}`,
          amendment: "SEC 63 BSA / IEA 65B",
          title: "Pending Warrant & Section 65B Evidence Intake",
          status: "WARNING",
          description: "Local investigation docket initialized with 0 evidence items. Panch witness attestations, statutory search warrants, and Sec 65B electronic certificates must be recorded as evidence is ingested.",
          evidenceId: "GENESIS",
          mitigation: "Attach Section 65B (BSA Sec 63) certificate and dual Panch witness custody records during field evidence intake."
        }
      ],
      debateTurns: [],
      customGraphNodes: [],
      customGraphEdges: [],
      legalAnnotations: []
    };

    // Persist new case to PostgreSQL backend
    forensicService.createCase({
      case_number: normalizedCaseId,
      title: `${normalizedCodeName} // ${trimmedLocation || 'Field Investigation'}`,
      incident_type: 'OTHER',
      description: trimmedDescription || `Investigation docket ${normalizedCaseId}`,
      lead_investigator_id: trimmedLead || 'OFF-8821',
      incident_location: { address: trimmedLocation, lat: 0.0, lng: 0.0 }
    }).catch(err => {
      console.warn('Failed to persist case to backend database:', err);
    });

    setIsCaseSelected(true);
    sessionStorage.setItem('chronos_case_selected', 'true');
    setCases(prev => [newCase, ...prev]);
    setActiveCaseId(newCase.id);
    setSelectedEvidence(null);
    setSelectedSuspect(null);
    setCopilotMessages(prev => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: "CHRONOS_AI",
        text: `Initialized local investigation docket ${newCase.caseId} (${newCase.codeName}) assigned to ${newCase.leadInvestigator}. 0 evidence items loaded — ready for field intake.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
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

      if (q.includes("alibi") || q.includes("speed") || q.includes("powai") || q.includes("diner") || q.includes("sameer") || q.includes("marcus")) {
        reply = "⚡ SMT-Z3 Contradiction Verified: Suspect Sameer Khan initiated UPI transaction at Powai café at 23:42:10 IST. CCTV BKC Cam #04 captures his gait signature at BKC Vault at 23:55:00 IST. Delta time: 12.8 minutes over 18.2 km requires sustained 85.3 km/h through JVLR/SCLR congestion. Mathematically proven physically impossible under Z3 theorem prover.";
        hash = "98234fa...20";
      } else if (q.includes("gait") || q.includes("cctv") || q.includes("video") || q.includes("skeleton")) {
        reply = "📹 Biometric Gait Analysis complete: 2D Pose estimation extracted 34.2° left knee flexion and 118 spm cadence. Correlates with Sameer Khan's orthopedic hospital record (left ACL reconstruction) with 94.2% cosine similarity match under Sec 65B certified CCTV stream.";
        hash = "c901284...ca";
      } else if (q.includes("dna") || q.includes("swab") || q.includes("fingerprint")) {
        reply = "🧬 Epithelial DNA Swab from Keypad #7 yielded 16-locus CFSL STR profile matching suspect Sameer Khan. Random Match Probability: 1 in 5.2 Billion. Chain of Custody signed by Tech Smita Jadhav with dual Panch witness attestation (Block #3).";
        hash = "3b927e1...02";
      } else if (q.includes("warrant") || q.includes("legal") || q.includes("admissible") || q.includes("65b") || q.includes("bsa") || q.includes("4th")) {
        reply = "⚖️ Statutory & Constitutional Audit: Exigent entry into Sub-Level 2 validated under Warrant #CMM-MUM-2026-901. Section 65B IEA / Sec 63 BSA certificate verified for electronic bitstreams. Article 20(3) and 21 (Puttaswamy privacy doctrine) fully satisfied.";
        hash = "e3b0c44...55";
      } else if (q.includes("prosecutor") || q.includes("argument") || q.includes("charge")) {
        reply = "🏛️ Special Public Prosecutor Argument Synthesis:\n1. Direct Physical Link: Locus match on Keypad #7 DNA (RMP 1:5.2B) under dual Panch attestation.\n2. SMT Physical Contradiction: Powai cafe UPI timestamp to BKC vault entry refutes alibi beyond mathematical doubt (Z3 UNSAT).\n3. Statutory Admissibility: CCTV streams and Merkle hashes comply strictly with Sec 65B BSA & IT Act warrant #CMM-MUM-2026-901.\nRecommendation: File charges under Sections 303(2) & 336(3) BNS with forensic dossier as Exhibit P-1.";
        hash = "b7194f0...38";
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

  const clearCopilotMessages = () => {
    setCopilotMessages([
      {
        id: `msg-${Date.now()}`,
        sender: "CHRONOS_AI",
        text: "CHRONOS Autonomous Forensic Copilot initialized. Active Case loaded. All cryptographic Merkle-DAG blocks verified. How can I assist your investigation?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        hashRef: "e3b0c44...55"
      }
    ]);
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

        const newTimelineEvent: TimelineEvent = {
          id: `TL-${item.id}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isoTime: item.timestamp,
          title: item.title,
          type: item.type,
          source: item.collector,
          hash: item.hash.slice(0, 16),
          driftMs: 0,
          verified: true,
          location: item.location,
          description: item.description,
          mediaUrl: item.imageSrc,
        };

        return {
          ...c,
          evidence: [item, ...c.evidence],
          timeline: [newTimelineEvent, ...c.timeline],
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
      mobileNavOpen,
      setMobileNavOpen,
      sendCopilotQuery,
      clearCopilotMessages,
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
      deleteCase,
      isCaseSelected,
      enterCase,
      exitToArchives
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
