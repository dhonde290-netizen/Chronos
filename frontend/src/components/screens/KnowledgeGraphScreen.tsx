import React, { useState, useMemo } from 'react';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Shield, 
  User, 
  AlertTriangle, 
  Copy, 
  Check, 
  Layers, 
  Activity,
  Sparkles,
  Info
} from 'lucide-react';
import { useCase } from '../../context/CaseContext';
import { useTheme } from '../../context/ThemeContext';
import type { Suspect, EvidenceItem } from '../../types/forensic';

type NodeType = 'CASE' | 'SUSPECT' | 'EVIDENCE';

interface GraphNode {
  id: string;
  label: string;
  subLabel: string;
  type: NodeType;
  subType: string;
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  color: string;
  rawData: Suspect | EvidenceItem | null;
}

interface GraphEdge {
  from: string;
  to: string;
  label: string;
  isConflict: boolean;
}

const TYPE_COLORS: Record<string, string> = {
  CASE: '#00daf3',
  SUSPECT_CRITICAL: '#ef4444',
  SUSPECT_HIGH: '#f59e0b',
  SUSPECT_ELEVATED: '#f59e0b',
  SUSPECT_LOW: '#949ca8',
  BALLISTICS: '#f59e0b',
  DIGITAL: '#00daf3',
  BIOMETRIC: '#10b981',
  PHYSICAL: '#ec4899',
  TESTIMONIAL: '#8b5cf6',
};

const truncate = (str: string, max: number) =>
  str.length > max ? str.slice(0, max) + '\u2026' : str;

const SVG_W = 1000;
const SVG_H = 580;
const CX = SVG_W / 2; // 500
const CY = 290;
const R1 = 135; // Suspects orbit radius
const R2 = 245; // Evidence orbit radius

export const KnowledgeGraphScreen: React.FC = () => {
  const { suspects, evidence, metadata } = useCase();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'SUSPECTS' | 'EVIDENCE' | 'CONFLICTS'>('ALL');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [copiedHash, setCopiedHash] = useState<boolean>(false);

  // Dynamic Theme Colors for SVG Canvas & HUD Elements
  const palette = useMemo(() => {
    return {
      cardBg: isDark ? '#0f1217' : '#ffffff',
      cardBorder: isDark ? 'rgba(0, 218, 243, 0.2)' : 'rgba(125, 160, 202, 0.3)',
      cardShadow: isDark 
        ? '0 20px 50px -10px rgba(0, 0, 0, 0.7), 0 0 30px rgba(0, 218, 243, 0.05)'
        : '0 20px 40px -10px rgba(5, 38, 89, 0.08), 0 0 1px rgba(125, 160, 202, 0.5)',
      gridLine: isDark ? 'rgba(0, 218, 243, 0.04)' : 'rgba(84, 131, 179, 0.1)',
      radarRing: isDark ? 'rgba(0, 218, 243, 0.12)' : 'rgba(84, 131, 179, 0.18)',
      radarAxis: isDark ? 'rgba(0, 218, 243, 0.15)' : 'rgba(84, 131, 179, 0.22)',
      edgeBase: isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(84, 131, 179, 0.35)',
      edgeHighlight: isDark ? '#00daf3' : '#052659',
      nodeFill: isDark ? '#141720' : '#ffffff',
      pillBg: isDark ? 'rgba(18, 22, 30, 0.94)' : 'rgba(255, 255, 255, 0.98)',
      pillBorder: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(84, 131, 179, 0.30)',
      pillTextTitle: isDark ? '#f0f2f5' : '#021024',
      pillTextMuted: isDark ? '#949ca8' : '#5483B3',
      edgePillBg: isDark ? 'rgba(14, 17, 23, 0.92)' : 'rgba(244, 248, 252, 0.95)',
      edgePillBorder: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(125, 160, 202, 0.35)',
      edgePillText: isDark ? '#949ca8' : '#052659',
    };
  }, [isDark]);

  // Graph topology calculation with mathematically guaranteed non-colliding outward labels
  const { nodes, edges } = useMemo<{ nodes: GraphNode[]; edges: GraphEdge[] }>(() => {
    // 1. Case Node (Center Anchor)
    const caseNode: GraphNode = {
      id: 'NODE-CASE',
      label: metadata.caseId,
      subLabel: 'MASTER CASE FILE',
      type: 'CASE',
      subType: 'CASE',
      x: CX,
      y: CY,
      labelX: CX,
      labelY: CY + 48,
      color: TYPE_COLORS.CASE,
      rawData: null,
    };

    // 2. Suspect Nodes (Inner Orbit R1)
    const suspectNodes: GraphNode[] = suspects.map((s, i) => {
      // 2 suspects: Index 0 is Top (-PI/2), Index 1 is Bottom (+PI/2)
      const count = Math.max(suspects.length, 1);
      const angle = (2 * Math.PI * i) / count - Math.PI / 2;
      const x = Math.round(CX + R1 * Math.cos(angle));
      const y = Math.round(CY + R1 * Math.sin(angle));

      // Outward label placement: if in top half, place above; if in bottom half, place below
      const isTop = Math.sin(angle) < 0;
      const labelX = x;
      const labelY = isTop ? y - 38 : y + 42;

      return {
        id: `NODE-SUSPECT-${s.id}`,
        label: truncate(s.name, 16),
        subLabel: `${s.role.split('//')[0].trim().toUpperCase()} // ${s.gaitMatchConfidence}%`,
        type: 'SUSPECT',
        subType: s.threatLevel,
        x,
        y,
        labelX,
        labelY,
        color: TYPE_COLORS[`SUSPECT_${s.threatLevel}`] ?? '#949ca8',
        rawData: s,
      };
    });

    // 3. Evidence Nodes (Outer Orbit R2)
    // Angled at 45-degree quadrants (PI/4, 3PI/4, 5PI/4, 7PI/4) to perfectly clear cardinal axes
    const evidenceNodes: GraphNode[] = evidence.map((ev, i) => {
      const count = Math.max(evidence.length, 1);
      const angle = (Math.PI / 4) + (2 * Math.PI * i) / count - Math.PI / 2;
      const x = Math.round(CX + R2 * Math.cos(angle));
      const y = Math.round(CY + R2 * Math.sin(angle));

      // Radially project label outward along angle vector
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const labelX = Math.round(x + (cosA > 0 ? 46 : -46));
      const labelY = Math.round(y + (sinA > 0 ? 38 : -38));

      return {
        id: `NODE-EV-${ev.id}`,
        label: truncate(ev.title, 18),
        subLabel: `${ev.type} • ${ev.tagNumber}`,
        type: 'EVIDENCE',
        subType: ev.type,
        x,
        y,
        labelX,
        labelY,
        color: TYPE_COLORS[ev.type] ?? '#949ca8',
        rawData: ev,
      };
    });

    const allNodes: GraphNode[] = [caseNode, ...suspectNodes, ...evidenceNodes];

    const graphEdges: GraphEdge[] = [];

    // Case → Suspects
    suspectNodes.forEach((sn) => {
      const s = sn.rawData as Suspect;
      graphEdges.push({
        from: 'NODE-CASE',
        to: sn.id,
        label: s.role.split('//')[0].trim().slice(0, 18),
        isConflict: false,
      });
    });

    // Case → Evidence
    evidenceNodes.forEach((en) => {
      const ev = en.rawData as EvidenceItem;
      graphEdges.push({
        from: 'NODE-CASE',
        to: en.id,
        label: ev.tagNumber,
        isConflict: false,
      });
    });

    // Evidence with alibiViolation → BUSTED_SMT Suspect
    const bustedSuspectNode = suspectNodes.find(
      (sn) => (sn.rawData as Suspect).alibiStatus === 'BUSTED_SMT'
    );
    if (bustedSuspectNode) {
      evidenceNodes.forEach((en) => {
        const ev = en.rawData as EvidenceItem;
        if (ev.alibiViolation === true) {
          graphEdges.push({
            from: en.id,
            to: bustedSuspectNode.id,
            label: 'Alibi Contradiction',
            isConflict: true,
          });
        }
      });
    }

    return { nodes: allNodes, edges: graphEdges };
  }, [suspects, evidence, metadata]);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;

  const edgeDegree = useMemo(() => {
    const deg: Record<string, number> = {};
    edges.forEach((e) => {
      deg[e.from] = (deg[e.from] ?? 0) + 1;
      deg[e.to] = (deg[e.to] ?? 0) + 1;
    });
    return deg;
  }, [edges]);

  // Determine node dimming state based on active filter or selected node
  const getNodeOpacity = (node: GraphNode): number => {
    if (activeFilter === 'SUSPECTS' && node.type !== 'SUSPECT' && node.type !== 'CASE') return 0.2;
    if (activeFilter === 'EVIDENCE' && node.type !== 'EVIDENCE' && node.type !== 'CASE') return 0.2;
    if (activeFilter === 'CONFLICTS') {
      const isConflicted = 
        (node.type === 'EVIDENCE' && (node.rawData as EvidenceItem)?.alibiViolation) ||
        (node.type === 'SUSPECT' && (node.rawData as Suspect)?.alibiStatus === 'BUSTED_SMT');
      if (!isConflicted) return 0.15;
    }
    if (hoveredNodeId && hoveredNodeId !== node.id) {
      const isConnected = edges.some(
        (e) => (e.from === hoveredNodeId && e.to === node.id) || (e.to === hoveredNodeId && e.from === node.id)
      );
      if (!isConnected && node.id !== hoveredNodeId) return 0.35;
    }
    return 1;
  };

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  // Render SVG Node Icon Path with pixel precision
  const renderNodeIcon = (type: NodeType, subType: string, color: string, r: number) => {
    const scale = (r * 0.9) / 24;
    const offset = -(r * 0.9) / 2;

    let path = '';
    if (type === 'CASE') {
      // Shield
      path = 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z';
    } else if (type === 'SUSPECT') {
      // User silhouette
      path = 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z';
    } else {
      switch (subType) {
        case 'BALLISTICS':
          // Crosshair / Target
          path = 'M12 2v20 M2 12h20 M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z';
          break;
        case 'DIGITAL':
          // Laptop
          path = 'M4 4h16c1.1 0 2 .9 2 2v10c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z M2 18h20';
          break;
        case 'BIOMETRIC':
          // Heartbeat / Kinematics Activity
          path = 'M22 12h-4l-3 9L9 3l-3 9H2';
          break;
        default:
          // Evidence Box
          path = 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z';
      }
    }

    return (
      <g transform={`translate(${offset}, ${offset}) scale(${scale})`}>
        <path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  };

  const renderInspector = () => {
    if (!selectedNode) {
      return (
        <div className="text-center py-12 px-4 rounded-xl border border-dashed border-[var(--theme-border-subtle)] bg-[var(--theme-bg-elevated)]/30 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--theme-cyan-dim)] text-[var(--theme-cyan)] flex items-center justify-center mx-auto">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-[var(--theme-text-primary)]">No Node Selected</div>
            <p className="text-[11px] text-[var(--theme-text-muted)] mt-1 max-w-xs mx-auto">
              Click any node in the topology canvas to inspect forensic provenance, biometric confidence & cryptographic hashes.
            </p>
          </div>
        </div>
      );
    }

    if (selectedNode.type === 'CASE') {
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--theme-border-subtle)]">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded-lg bg-[#00daf3]/10 text-[#00daf3] border border-[#00daf3]/25">
                <Shield className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-mono font-bold text-[#00daf3] tracking-widest uppercase">CASE ANCHOR</span>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30">
              {metadata.status.replace(/_/g, ' ')}
            </span>
          </div>

          <div>
            <h3 className="text-base font-bold text-[var(--theme-text-primary)] tracking-tight">{metadata.caseId}</h3>
            <div className="text-xs text-[var(--theme-text-muted)] mt-0.5">{metadata.codeName}</div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="p-2.5 rounded-lg bg-[var(--theme-bg-elevated)] border border-[var(--theme-border-subtle)]">
              <span className="text-[10px] text-[var(--theme-text-dim)] block">SUSPECTS</span>
              <span className="text-[#00daf3] font-bold text-sm">{suspects.length} POIs</span>
            </div>
            <div className="p-2.5 rounded-lg bg-[var(--theme-bg-elevated)] border border-[var(--theme-border-subtle)]">
              <span className="text-[10px] text-[var(--theme-text-dim)] block">EVIDENCE</span>
              <span className="text-[#00daf3] font-bold text-sm">{evidence.length} Items</span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[var(--theme-bg-elevated)] border border-[var(--theme-border-subtle)] space-y-1">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-[var(--theme-text-dim)]">Court Readiness</span>
              <span className="text-[#10b981] font-bold">{metadata.courtReadinessScore}%</span>
            </div>
            <div className="h-1.5 bg-[var(--theme-border-grid)] rounded-full overflow-hidden">
              <div className="h-full bg-[#10b981] rounded-full" style={{ width: `${metadata.courtReadinessScore}%` }} />
            </div>
          </div>
        </div>
      );
    }

    if (selectedNode.type === 'SUSPECT') {
      const s = selectedNode.rawData as Suspect;
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--theme-border-subtle)]">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded-lg bg-[#ef4444]/10 text-[#ef4444] border border-[#ef4444]/25">
                <User className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-mono font-bold text-[#ef4444] tracking-widest uppercase">SUSPECT DOSSIER</span>
            </div>
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
              s.threatLevel === 'CRITICAL' || s.threatLevel === 'HIGH'
                ? 'bg-[#ef4444]/15 text-[#ef4444] border border-[#ef4444]/30'
                : 'bg-[#f59e0b]/15 text-[#f59e0b] border border-[#f59e0b]/30'
            }`}>
              {s.threatLevel} THREAT
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <img 
              src={s.avatarUrl} 
              alt={s.name} 
              className="w-12 h-12 rounded-xl object-cover border border-[#00daf3]/40 shrink-0" 
            />
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-[var(--theme-text-primary)] truncate">{s.name}</h3>
              <div className="text-xs font-mono text-[var(--theme-cyan)] font-semibold truncate">AKA "{s.alias}"</div>
              <div className="text-[10px] text-[var(--theme-text-dim)] uppercase truncate">{s.role.split('//')[0].trim()}</div>
            </div>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="p-2.5 rounded-lg bg-[var(--theme-bg-elevated)] border border-[var(--theme-border-subtle)] flex items-center justify-between">
              <span className="text-[10px] text-[var(--theme-text-dim)]">ALIBI SMT STATUS</span>
              <span className={`font-bold flex items-center space-x-1 ${
                s.alibiStatus === 'BUSTED_SMT' ? 'text-[#ef4444]' : 'text-[#f59e0b]'
              }`}>
                {s.alibiStatus === 'BUSTED_SMT' && <AlertTriangle className="w-3 h-3 shrink-0" />}
                <span>{s.alibiStatus.replace(/_/g, ' ')}</span>
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-[var(--theme-bg-elevated)] border border-[var(--theme-border-subtle)] space-y-1">
              <div className="flex justify-between">
                <span className="text-[10px] text-[var(--theme-text-dim)] flex items-center space-x-1">
                  <Activity className="w-3 h-3 text-[#00daf3]" />
                  <span>GAIT SIMILARITY</span>
                </span>
                <span className="text-[#00daf3] font-bold">{s.gaitMatchConfidence}%</span>
              </div>
              <div className="h-1 bg-[var(--theme-border-grid)] rounded-full overflow-hidden">
                <div className="h-full bg-[#00daf3] rounded-full" style={{ width: `${s.gaitMatchConfidence}%` }} />
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-[var(--theme-bg-elevated)] border border-[var(--theme-border-subtle)] text-[11px]">
              <span className="text-[10px] text-[var(--theme-text-dim)] block mb-0.5">TRANSIT / VEHICLE</span>
              <span className="text-[var(--theme-text-secondary)] font-sans">{s.vehicle}</span>
            </div>
          </div>

          {s.notes && (
            <div className="p-3 rounded-lg bg-[var(--theme-bg-elevated)]/60 border border-[var(--theme-border-subtle)] text-[11px] text-[var(--theme-text-muted)] leading-relaxed">
              {s.notes}
            </div>
          )}
        </div>
      );
    }

    if (selectedNode.type === 'EVIDENCE') {
      const ev = selectedNode.rawData as EvidenceItem;
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--theme-border-subtle)]">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded-lg bg-[#00daf3]/10 text-[#00daf3] border border-[#00daf3]/25">
                <Layers className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-mono font-bold text-[#00daf3] tracking-widest uppercase">{ev.type} EVIDENCE</span>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30">
              {ev.status.replace(/_/g, ' ')}
            </span>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[var(--theme-text-primary)] leading-snug">{ev.title}</h3>
            <div className="text-[11px] font-mono text-[var(--theme-text-dim)] mt-0.5">{ev.tagNumber}</div>
          </div>

          {ev.alibiViolation && (
            <div className="p-3 rounded-xl bg-[#ef4444]/10 border border-[#ef4444]/30 flex items-start space-x-2 text-[#ef4444]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold">SMT Theorem Prover: Alibi Contradiction</div>
                <div className="text-[10px] opacity-90 mt-0.5">This evidence mathematically refutes the suspect's stated timeline coordinates.</div>
              </div>
            </div>
          )}

          <div className="space-y-2 text-xs font-mono">
            {ev.confidenceScore !== undefined && (
              <div className="p-2.5 rounded-lg bg-[var(--theme-bg-elevated)] border border-[var(--theme-border-subtle)] flex items-center justify-between">
                <span className="text-[10px] text-[var(--theme-text-dim)]">MATCH CONFIDENCE</span>
                <span className="text-[#10b981] font-bold text-sm">{ev.confidenceScore}%</span>
              </div>
            )}

            <div className="p-2.5 rounded-lg bg-[var(--theme-bg-elevated)] border border-[var(--theme-border-subtle)]">
              <span className="text-[10px] text-[var(--theme-text-dim)] block">COLLECTED BY / CUSTODIAN</span>
              <span className="text-[var(--theme-text-secondary)] font-semibold mt-0.5 block">{ev.collector}</span>
            </div>

            <div className="p-3 rounded-lg bg-[var(--theme-bg-elevated)] border border-[var(--theme-border-subtle)] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[var(--theme-text-dim)]">SHA-256 BITSTREAM HASH</span>
                <button
                  type="button"
                  onClick={() => handleCopyHash(ev.hash)}
                  className="flex items-center space-x-1 text-[10px] text-[#00daf3] hover:underline cursor-pointer"
                >
                  {copiedHash ? <Check className="w-3 h-3 text-[#10b981]" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedHash ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <div className="text-[10px] font-mono break-all bg-[var(--theme-bg-surface)] p-2 rounded border border-[var(--theme-border-subtle)] text-[var(--theme-text-muted)] select-all">
                {ev.hash}
              </div>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  const LEGEND = [
    { color: '#00daf3', label: 'CASE NEXUS' },
    { color: '#ef4444', label: 'CRITICAL POI' },
    { color: '#f59e0b', label: 'BALLISTICS' },
    { color: '#00daf3', label: 'DIGITAL' },
    { color: '#10b981', label: 'BIOMETRIC' },
  ];

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-4rem)] p-4 md:p-6 lg:p-8 space-y-6 overflow-y-auto max-w-7xl mx-auto w-full">

      {/* Screen Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--theme-border-subtle)]">
        <div>
          <div className="flex items-center space-x-2 text-[10px] sm:text-[11px] font-mono font-semibold text-[var(--theme-cyan)] uppercase tracking-wider mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--theme-cyan)]" />
            <span>Evidentiary Synthesis</span>
            <span className="opacity-40">///</span>
            <span>Hetero-Temporal Crime Graph (HT-FG)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--theme-text-primary)] tracking-tight">
            Case Knowledge Graph
          </h1>
          <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] mt-1.5 max-w-2xl leading-relaxed">
            Multi-hop relational pathways between suspects, physical crime scene artifacts, and digital forensic timelines.
          </p>
        </div>
      </div>

      {/* Main Grid: Graph Deck (8 cols) + Inspector Panel (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

        {/* Tactical Graph Card Deck (8 cols) */}
        <div 
          className="lg:col-span-8 rounded-2xl border transition-all duration-300 overflow-hidden flex flex-col"
          style={{
            backgroundColor: palette.cardBg,
            borderColor: palette.cardBorder,
            boxShadow: palette.cardShadow,
          }}
        >
          {/* Card Top Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[var(--theme-border-subtle)] bg-[var(--theme-bg-elevated)]/30 backdrop-blur-md">
            {/* Left: Engine Status Badge */}
            <div className="flex items-center space-x-2.5">
              <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-[#00daf3]/10 border border-[#00daf3]/25 text-[#00daf3] text-[10px] font-mono font-bold tracking-wider uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00daf3] animate-pulse" />
                <span>HT-FG TOPOLOGY</span>
              </div>
              <span className="text-xs font-mono font-bold text-[var(--theme-text-primary)]">
                {metadata.caseId}
              </span>
            </div>

            {/* Center: Category Filter Chips */}
            <div className="flex items-center space-x-1 bg-[var(--theme-bg-surface)] p-1 rounded-lg border border-[var(--theme-border-subtle)] shadow-inner">
              {[
                { id: 'ALL', label: `All (${nodes.length})` },
                { id: 'SUSPECTS', label: `Suspects (${suspects.length})` },
                { id: 'EVIDENCE', label: `Evidence (${evidence.length})` },
                { id: 'CONFLICTS', label: `Conflicts (${evidence.filter((e) => e.alibiViolation).length})`, isAlert: true },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setActiveFilter(f.id as any)}
                  className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold transition-all cursor-pointer ${
                    activeFilter === f.id
                      ? f.isAlert
                        ? 'bg-[#ef4444] text-white shadow-sm'
                        : 'bg-[#00daf3] text-[#05282e] shadow-sm'
                      : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] hover:bg-[var(--theme-bg-elevated)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Right: Zoom & Reset Tools */}
            <div className="flex items-center space-x-1 bg-[var(--theme-bg-surface)] border border-[var(--theme-border-subtle)] rounded-lg p-0.5">
              <button
                onClick={() => setZoomLevel((prev) => Math.min(prev + 0.15, 1.8))}
                className="p-1 hover:bg-[var(--theme-bg-elevated)] rounded text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] transition-colors cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono text-[var(--theme-text-muted)] px-1.5 min-w-[36px] text-center font-bold">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                onClick={() => setZoomLevel((prev) => Math.max(prev - 0.15, 0.65))}
                className="p-1 hover:bg-[var(--theme-bg-elevated)] rounded text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] transition-colors cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  setZoomLevel(1);
                  setSelectedNodeId(null);
                  setActiveFilter('ALL');
                }}
                className="p-1 hover:bg-[var(--theme-bg-elevated)] rounded text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] transition-colors border-l border-[var(--theme-border-subtle)] ml-0.5 pl-1 cursor-pointer"
                title="Reset View"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* SVG Canvas Viewport */}
          <div className="relative w-full overflow-hidden flex items-center justify-center p-2 sm:p-4 min-h-[480px]">
            <svg
              className="w-full h-auto max-h-[580px] select-none"
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              style={{
                transform: `scale(${zoomLevel})`,
                transformOrigin: 'center center',
                transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <defs>
                {/* Tactical Radar Grid Pattern */}
                <pattern id="radarGridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke={palette.gridLine}
                    strokeWidth="1"
                  />
                </pattern>

                {/* Glowing drop shadow filter for active nodes */}
                <filter id="neonGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Pulsing glow filter for conflict edges */}
                <filter id="conflictGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Background Grid */}
              <rect width="100%" height="100%" fill="url(#radarGridPattern)" />

              {/* Tactical Radar Range Rings */}
              <g className="pointer-events-none opacity-80">
                <circle cx={CX} cy={CY} r="80" fill="none" stroke={palette.radarRing} strokeWidth="1" strokeDasharray="3 3" />
                <circle cx={CX} cy={CY} r={R1} fill="none" stroke={palette.radarRing} strokeWidth="1.2" strokeDasharray="4 4" />
                <circle cx={CX} cy={CY} r={R2} fill="none" stroke={palette.radarRing} strokeWidth="1.2" strokeDasharray="6 4" />
                <circle cx={CX} cy={CY} r="390" fill="none" stroke={palette.radarRing} strokeWidth="0.8" strokeDasharray="8 6" opacity="0.6" />

                {/* Cardinal Axis Lines & Radar Crosshairs */}
                <line x1={CX - 400} y1={CY} x2={CX + 400} y2={CY} stroke={palette.radarAxis} strokeWidth="1" strokeDasharray="4 4" />
                <line x1={CX} y1={CY - 280} x2={CX} y2={CY + 280} stroke={palette.radarAxis} strokeWidth="1" strokeDasharray="4 4" />

                {/* Radar Degree Markings */}
                <text x={CX} y={CY - 288} fill={palette.pillTextMuted} fontSize="9" fontStyle="italic" textAnchor="middle" className="font-mono">000° NORTH [RADAR HORIZON]</text>
                <text x={CX} y={CY + 296} fill={palette.pillTextMuted} fontSize="9" fontStyle="italic" textAnchor="middle" className="font-mono">180° SOUTH [OUTER PERIMETER]</text>
              </g>

              {/* Edge Connections */}
              <g className="edges-layer">
                {edges.map((edge, i) => {
                  const src = nodes.find((n) => n.id === edge.from);
                  const dst = nodes.find((n) => n.id === edge.to);
                  if (!src || !dst) return null;

                  const isConnectedToSelected = selectedNodeId === src.id || selectedNodeId === dst.id;
                  const isHovered = hoveredNodeId === src.id || hoveredNodeId === dst.id;

                  // 1. Conflict Edge: Render curved laser beam with warning badge
                  if (edge.isConflict) {
                    const curveControlY = Math.min(src.y, dst.y) - 62;
                    const badgeX = 412;
                    const badgeY = curveControlY + 6;
                    const pathD = `M ${src.x} ${src.y} Q ${badgeX} ${curveControlY} ${dst.x} ${dst.y}`;

                    return (
                      <g key={i} className="transition-all duration-300" filter="url(#conflictGlow)">
                        {/* Background glowing aura */}
                        <path
                          d={pathD}
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth="4"
                          opacity="0.3"
                        />
                        {/* Foreground animated dashed line */}
                        <path
                          d={pathD}
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth="2.2"
                          strokeDasharray="6 4"
                          opacity="0.9"
                        />

                        {/* Floating Alibi Warning Badge */}
                        <g transform={`translate(${badgeX}, ${badgeY})`} className="pointer-events-none">
                          <rect
                            x="-85"
                            y="-10"
                            width="170"
                            height="20"
                            rx="5"
                            fill="#ef4444"
                            stroke="#ff9999"
                            strokeWidth="1.2"
                            filter="drop-shadow(0 2px 8px rgba(239,68,68,0.5))"
                          />
                          <text
                            x="0"
                            y="3"
                            fill="#ffffff"
                            fontSize="8.5"
                            fontWeight="800"
                            textAnchor="middle"
                            letterSpacing="0.04em"
                            className="font-mono"
                          >
                            ⚠ ALIBI CONTRADICTION (SMT)
                          </text>
                        </g>
                      </g>
                    );
                  }

                  // 2. Normal Edges: Clean radial link with non-colliding masked pill badge
                  let mx = (src.x + dst.x) / 2;
                  let my = (src.y + dst.y) / 2;

                  // Clear vertical space between Case and Suspect nodes
                  if (src.id === 'NODE-CASE' && dst.id.includes('NODE-SUSPECT')) {
                    my = dst.y > CY ? CY + 84 : CY - 68;
                  }

                  const edgeStroke = isConnectedToSelected || isHovered ? palette.edgeHighlight : palette.edgeBase;
                  const edgeWidth = isConnectedToSelected || isHovered ? 2.2 : 1.4;

                  return (
                    <g key={i} className="transition-all duration-200">
                      <line
                        x1={src.x}
                        y1={src.y}
                        x2={dst.x}
                        y2={dst.y}
                        stroke={edgeStroke}
                        strokeWidth={edgeWidth}
                        opacity={isConnectedToSelected || isHovered ? 1 : 0.8}
                      />
                      {/* Subtle Edge Label Pill (Masks line beneath text) */}
                      <g transform={`translate(${mx}, ${my})`} className="pointer-events-none">
                        <rect
                          x="-42"
                          y="-7.5"
                          width="84"
                          height="15"
                          rx="4"
                          fill={palette.edgePillBg}
                          stroke={isConnectedToSelected || isHovered ? palette.edgeHighlight : palette.edgePillBorder}
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y="2.5"
                          fill={isConnectedToSelected || isHovered ? palette.edgeHighlight : palette.edgePillText}
                          fontSize="7.5"
                          fontWeight="700"
                          textAnchor="middle"
                          className="font-mono"
                        >
                          {truncate(edge.label, 14)}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </g>

              {/* Nodes Layer */}
              <g className="nodes-layer">
                {nodes.map((node) => {
                  const isSelected = selectedNodeId === node.id;
                  const isHovered = hoveredNodeId === node.id;
                  const isCaseNode = node.type === 'CASE';
                  const isBustedSuspect = node.type === 'SUSPECT' && (node.rawData as Suspect)?.alibiStatus === 'BUSTED_SMT';
                  const opacity = getNodeOpacity(node);

                  // Sizing
                  const r = isCaseNode ? 32 : isSelected ? 26 : 22;

                  return (
                    <g
                      key={node.id}
                      onClick={() => setSelectedNodeId(isSelected ? null : node.id)}
                      onMouseEnter={() => setHoveredNodeId(node.id)}
                      onMouseLeave={() => setHoveredNodeId(null)}
                      className="cursor-pointer transition-opacity duration-200"
                      style={{ opacity }}
                    >
                      {/* Outer Beacon Pulsing Halo for Case or Busted POI */}
                      {isCaseNode && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={r + 14}
                          fill="none"
                          stroke="#00daf3"
                          strokeWidth="1"
                          strokeDasharray="4 3"
                          opacity="0.35"
                        />
                      )}

                      {isBustedSuspect && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={r + 12}
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth="1.5"
                          strokeDasharray="4 2"
                          opacity="0.75"
                        />
                      )}

                      {/* Selection Glow Ring */}
                      {(isSelected || isHovered) && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={r + 8}
                          fill="none"
                          stroke={node.color}
                          strokeWidth="2"
                          opacity="0.8"
                          filter="url(#neonGlow)"
                        />
                      )}

                      {/* Node Circle Body */}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={r}
                        fill={palette.nodeFill}
                        stroke={node.color}
                        strokeWidth={isSelected ? 3 : isCaseNode ? 2.5 : 2}
                        filter={isSelected ? 'url(#neonGlow)' : undefined}
                      />

                      {/* Embedded Center Vector Icon */}
                      <g transform={`translate(${node.x}, ${node.y})`}>
                        {renderNodeIcon(node.type, node.subType, node.color, r)}
                      </g>

                      {/* High-Contrast Non-Colliding Label Capsule */}
                      <g transform={`translate(${node.labelX}, ${node.labelY})`} className="pointer-events-none select-none">
                        <rect
                          x="-75"
                          y="-14"
                          width="150"
                          height="29"
                          rx="7"
                          fill={palette.pillBg}
                          stroke={isSelected ? node.color : palette.pillBorder}
                          strokeWidth={isSelected ? 1.8 : 1}
                          filter="drop-shadow(0 2px 6px rgba(0,0,0,0.12))"
                        />
                        <text
                          x="0"
                          y="-1"
                          textAnchor="middle"
                          fill={palette.pillTextTitle}
                          fontSize="9.5"
                          fontWeight="700"
                          className="font-sans"
                        >
                          {node.label}
                        </text>
                        <text
                          x="0"
                          y="9.5"
                          textAnchor="middle"
                          fill={node.color}
                          fontSize="7.5"
                          fontWeight="700"
                          letterSpacing="0.04em"
                          className="font-mono uppercase"
                        >
                          {node.subLabel}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          {/* Card Bottom Bar: Legend & Interactive Summary */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-[var(--theme-border-subtle)] bg-[var(--theme-bg-elevated)]/30 backdrop-blur-md">
            {/* Color Legend */}
            <div className="flex flex-wrap items-center gap-3">
              {LEGEND.map((item) => (
                <div key={item.label} className="flex items-center space-x-1.5 text-[10px] font-mono text-[var(--theme-text-muted)]">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>

            {/* SMT Conflict Warning Tag or Active Prompt */}
            <div className="flex items-center space-x-2">
              {evidence.some((e) => e.alibiViolation) && (
                <span className="flex items-center space-x-1.5 text-[10px] font-mono font-bold text-[#ef4444] bg-[#ef4444]/10 border border-[#ef4444]/30 px-2 py-0.5 rounded">
                  <AlertTriangle className="w-3 h-3 shrink-0" />
                  <span>1 ACTIVE SMT CONFLICT</span>
                </span>
              )}
              <span className="text-[10px] font-mono text-[var(--theme-text-dim)] hidden sm:inline">
                CLICK NODE TO INSPECT PROVENANCE
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Node Inspector & Graph Summary (4 cols) */}
        <div className="lg:col-span-4 space-y-4">

          {/* Forensic Node Inspector Card */}
          <div 
            className="rounded-2xl border p-5 backdrop-blur-md space-y-4 transition-all"
            style={{
              backgroundColor: palette.cardBg,
              borderColor: palette.cardBorder,
              boxShadow: palette.cardShadow,
            }}
          >
            <div className="flex items-center justify-between border-b border-[var(--theme-border-subtle)] pb-3">
              <span className="text-[10px] font-mono text-[var(--theme-cyan)] font-bold uppercase tracking-wider flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Forensic Inspector</span>
              </span>
              {selectedNode && (
                <button
                  type="button"
                  onClick={() => setSelectedNodeId(null)}
                  className="text-[10px] font-mono text-[var(--theme-text-dim)] hover:text-[var(--theme-text-primary)] hover:underline cursor-pointer"
                >
                  Clear Selection
                </button>
              )}
            </div>

            {renderInspector()}

            {selectedNode && (
              <div className="pt-3 border-t border-[var(--theme-border-subtle)] space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[var(--theme-text-dim)]">RELATIONAL DEGREE:</span>
                  <span className="text-[var(--theme-cyan)] font-bold">{edgeDegree[selectedNode.id] ?? 0} active links</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-[var(--theme-text-dim)]">INTERNAL ID:</span>
                  <span className="text-[var(--theme-text-muted)]">{selectedNode.id}</span>
                </div>
              </div>
            )}
          </div>

          {/* Graph Summary Card */}
          <div 
            className="rounded-2xl border p-4 backdrop-blur-md space-y-3 transition-all"
            style={{
              backgroundColor: palette.cardBg,
              borderColor: palette.cardBorder,
              boxShadow: palette.cardShadow,
            }}
          >
            <div className="text-[10px] font-mono text-[var(--theme-text-dim)] font-bold uppercase tracking-wider">
              Network Graph Summary
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-[var(--theme-text-muted)]">Total Topology Nodes</span>
                <span className="text-[var(--theme-text-primary)] font-bold">{nodes.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--theme-text-muted)]">Synthesized Relationships</span>
                <span className="text-[var(--theme-text-primary)] font-bold">{edges.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--theme-text-muted)]">Suspect Profiles</span>
                <span className="text-[#ef4444] font-bold">{suspects.length} POIs</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--theme-text-muted)]">Evidence Artifacts</span>
                <span className="text-[#00daf3] font-bold">{evidence.length} Items</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--theme-text-muted)]">SMT Alibi Inconsistencies</span>
                <span className="text-[#ef4444] font-bold">
                  {evidence.filter((e) => e.alibiViolation).length} Contradictions
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[var(--theme-border-subtle)]">
                <span className="text-[var(--theme-text-muted)]">Court Admissibility</span>
                <span className="text-[#10b981] font-bold">{metadata.courtReadinessScore}%</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
