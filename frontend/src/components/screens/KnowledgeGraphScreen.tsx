import React, { useState, useMemo } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { useCase } from '../../context/CaseContext';
import type { Suspect, EvidenceItem } from '../../types/forensic';

type NodeType = 'CASE' | 'SUSPECT' | 'EVIDENCE';

interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  subType: string;
  x: number;
  y: number;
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

const radialPositions = (
  cx: number,
  cy: number,
  radius: number,
  count: number,
  angleOffset = 0
): Array<{ x: number; y: number }> => {
  if (count === 0) return [];
  return Array.from({ length: count }, (_, i) => {
    const angle = angleOffset + (2 * Math.PI * i) / count - Math.PI / 2;
    return {
      x: Math.round(cx + radius * Math.cos(angle)),
      y: Math.round(cy + radius * Math.sin(angle)),
    };
  });
};

const truncate = (str: string, max: number) =>
  str.length > max ? str.slice(0, max) + '\u2026' : str;

const SVG_W = 900;
const SVG_H = 460;
const CX = SVG_W / 2;
const CY = SVG_H / 2;
const R1 = 105; // suspects ring
const R2 = 210; // evidence ring

export const KnowledgeGraphScreen: React.FC = () => {
  const { suspects, evidence, metadata } = useCase();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  const { nodes, edges } = useMemo<{ nodes: GraphNode[]; edges: GraphEdge[] }>(() => {
    // Central case node
    const caseNode: GraphNode = {
      id: 'NODE-CASE',
      label: metadata.caseId,
      type: 'CASE',
      subType: 'CASE',
      x: CX,
      y: CY,
      color: TYPE_COLORS.CASE,
      rawData: null,
    };

    // Suspect nodes on inner ring
    const suspectPositions = radialPositions(CX, CY, R1, suspects.length);
    const suspectNodes: GraphNode[] = suspects.map((s, i) => ({
      id: `NODE-SUSPECT-${s.id}`,
      label: truncate(s.name, 15),
      type: 'SUSPECT',
      subType: s.threatLevel,
      x: suspectPositions[i].x,
      y: suspectPositions[i].y,
      color: TYPE_COLORS[`SUSPECT_${s.threatLevel}`] ?? '#949ca8',
      rawData: s,
    }));

    // Evidence nodes on outer ring — angle-offset to avoid overlap with suspects
    const evidencePositions = radialPositions(
      CX,
      CY,
      R2,
      evidence.length,
      evidence.length > 0 ? Math.PI / evidence.length : 0
    );
    const evidenceNodes: GraphNode[] = evidence.map((ev, i) => ({
      id: `NODE-EV-${ev.id}`,
      label: truncate(ev.title, 18),
      type: 'EVIDENCE',
      subType: ev.type,
      x: evidencePositions[i].x,
      y: evidencePositions[i].y,
      color: TYPE_COLORS[ev.type] ?? '#949ca8',
      rawData: ev,
    }));

    const allNodes: GraphNode[] = [caseNode, ...suspectNodes, ...evidenceNodes];

    const graphEdges: GraphEdge[] = [];

    // Case → Suspects
    suspectNodes.forEach((sn) => {
      const s = sn.rawData as Suspect;
      graphEdges.push({
        from: 'NODE-CASE',
        to: sn.id,
        label: s.role.split('//')[0].trim().slice(0, 22),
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

    // Evidence with alibiViolation=true → the BUSTED_SMT suspect (data-derived link)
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

  const renderInspector = () => {
    if (!selectedNode) {
      return (
        <div className="text-xs text-[#626a78] text-center py-8 border border-dashed border-[#232732] rounded-lg">
          Select a node to inspect
        </div>
      );
    }

    if (selectedNode.type === 'CASE') {
      return (
        <>
          <div className="text-[10px] font-mono text-[#00daf3] mb-1 uppercase tracking-wider">Case Node</div>
          <h3 className="text-base font-bold text-[#f0f2f5] mb-3">{metadata.caseId}</h3>
          <div className="space-y-2 text-xs font-mono">
            <div className="text-[#626a78]">CODE NAME: <span className="text-[#f0f2f5] font-sans font-medium">{metadata.codeName}</span></div>
            <div className="text-[#626a78]">STATUS: <span className="text-[#10b981]">{metadata.status.replace(/_/g, ' ')}</span></div>
            <div className="text-[#626a78]">SUSPECTS: <span className="text-[#00daf3]">{suspects.length}</span></div>
            <div className="text-[#626a78]">EVIDENCE ITEMS: <span className="text-[#00daf3]">{evidence.length}</span></div>
            <div className="text-[#626a78]">COURT READINESS: <span className="text-[#10b981]">{metadata.courtReadinessScore}%</span></div>
          </div>
        </>
      );
    }

    if (selectedNode.type === 'SUSPECT') {
      const s = selectedNode.rawData as Suspect;
      return (
        <>
          <div className="text-[10px] font-mono text-[#626a78] mb-1 uppercase tracking-wider">Suspect Node</div>
          <h3 className="text-sm font-bold text-[#f0f2f5] mb-0.5 leading-snug">{s.name}</h3>
          <div className="text-xs text-[#626a78] italic mb-3">"{s.alias}"</div>
          <div className="space-y-2 text-xs font-mono">
            <div className="text-[#626a78]">ROLE: <span className="text-[#f0f2f5] font-sans">{s.role.split('//')[0].trim()}</span></div>
            <div className="text-[#626a78]">THREAT LEVEL: <span style={{ color: selectedNode.color }} className="font-bold">{s.threatLevel}</span></div>
            <div className="text-[#626a78]">ALIBI STATUS: <span className={s.alibiStatus === 'BUSTED_SMT' ? 'text-[#ef4444] font-bold' : 'text-[#f59e0b]'}>{s.alibiStatus.replace(/_/g, ' ')}</span></div>
            <div className="text-[#626a78]">GAIT MATCH: <span className="text-[#00daf3]">{s.gaitMatchConfidence}%</span></div>
            <div className="text-[#626a78]">VEHICLE: <span className="text-[#949ca8] font-sans">{s.vehicle}</span></div>
          </div>
          {s.notes && (
            <p className="mt-3 text-[11px] text-[#626a78] leading-relaxed border-t border-white/5 pt-3">
              {s.notes}
            </p>
          )}
        </>
      );
    }

    if (selectedNode.type === 'EVIDENCE') {
      const ev = selectedNode.rawData as EvidenceItem;
      return (
        <>
          <div className="text-[10px] font-mono text-[#626a78] mb-1 uppercase tracking-wider">Evidence Node</div>
          <h3 className="text-sm font-bold text-[#f0f2f5] mb-0.5 leading-snug">{ev.title}</h3>
          <div className="text-[10px] text-[#626a78] font-mono mb-3">{ev.tagNumber}</div>
          <div className="space-y-2 text-xs font-mono">
            <div className="text-[#626a78]">TYPE: <span style={{ color: selectedNode.color }} className="font-bold">{ev.type}</span></div>
            <div className="text-[#626a78]">STATUS: <span className="text-[#10b981]">{ev.status.replace(/_/g, ' ')}</span></div>
            {ev.confidenceScore !== undefined && (
              <div className="text-[#626a78]">CONFIDENCE: <span className="text-[#00daf3] font-bold">{ev.confidenceScore}%</span></div>
            )}
            {ev.alibiViolation && (
              <div className="text-[#ef4444] font-bold text-[11px]">&#9888; ALIBI CONTRADICTION</div>
            )}
            <div className="pt-2 border-t border-white/5 space-y-1">
              <div className="text-[10px] text-[#626a78]">HASH</div>
              <div className="text-[10px] text-[#626a78] font-mono break-all bg-[#0a0b0d] p-1.5 rounded">
                {ev.hash.slice(0, 28)}&hellip;
              </div>
            </div>
          </div>
        </>
      );
    }

    return null;
  };

  const LEGEND = [
    { color: '#ef4444', label: 'SUSPECT' },
    { color: '#f59e0b', label: 'BALLISTICS' },
    { color: '#00daf3', label: 'DIGITAL' },
    { color: '#10b981', label: 'BIOMETRIC' },
    { color: '#ec4899', label: 'PHYSICAL' },
    { color: '#8b5cf6', label: 'TESTIMONIAL' },
  ];

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-4rem)] p-6 lg:p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto w-full">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--theme-border-subtle)]">
        <div>
          <div className="flex items-center space-x-2 text-[10px] sm:text-[11px] font-mono font-semibold text-[var(--theme-cyan)] uppercase tracking-wider mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--theme-cyan)]" />
            <span>Hetero-Temporal Crime Graph</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--theme-text-primary)] tracking-tight">
            Case Knowledge Graph
          </h1>
          <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] mt-1.5 max-w-2xl leading-relaxed">
            Multi-hop relational pathways between suspect, physical evidence, and digital logs
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          {/* Legend */}
          <div className="hidden lg:flex flex-wrap gap-x-3 gap-y-1">
            {LEGEND.map(({ color, label }) => (
              <div key={label} className="flex items-center space-x-1.5 text-[9px] font-mono text-[#626a78]">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span>{label}</span>
              </div>
            ))}
          </div>
          {/* Zoom Controls */}
          <div className="flex items-center bg-[#121418] border border-[#1e222b] rounded-lg p-1 space-x-1">
            <button
              onClick={() => setZoomLevel(Math.min(zoomLevel + 0.1, 1.8))}
              className="p-1.5 hover:bg-[#181b22] rounded text-[#949ca8] hover:text-[#f0f2f5] transition-colors"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono text-[#626a78] px-1.5 min-w-[32px] text-center">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={() => setZoomLevel(Math.max(zoomLevel - 0.1, 0.5))}
              className="p-1.5 hover:bg-[#181b22] rounded text-[#949ca8] hover:text-[#f0f2f5] transition-colors"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* SVG Canvas (8 cols) */}
        <div className="lg:col-span-8 bg-[#121418]/60 backdrop-blur-md border border-white/10 rounded-xl p-4 min-h-[460px] relative overflow-hidden flex items-center justify-center shadow-xl">
          <svg
            className="w-full h-full min-h-[420px]"
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            style={{
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'center center',
              transition: 'transform 0.2s ease-out',
            }}
          >
            {/* Edges */}
            {edges.map((edge, i) => {
              const src = nodes.find((n) => n.id === edge.from);
              const dst = nodes.find((n) => n.id === edge.to);
              if (!src || !dst) return null;
              const mx = (src.x + dst.x) / 2;
              const my = (src.y + dst.y) / 2;
              return (
                <g key={i}>
                  <line
                    x1={src.x}
                    y1={src.y}
                    x2={dst.x}
                    y2={dst.y}
                    stroke={edge.isConflict ? '#ef4444' : '#232732'}
                    strokeWidth={1.5}
                    strokeDasharray={edge.isConflict ? '5 3' : undefined}
                    opacity={edge.isConflict ? 0.65 : 0.75}
                  />
                  <text
                    x={mx}
                    y={my - 5}
                    fill={edge.isConflict ? '#7f1d1d' : '#3a404d'}
                    fontSize="9"
                    textAnchor="middle"
                    className="select-none"
                  >
                    {truncate(edge.label, 22)}
                  </text>
                </g>
              );
            })}

            {/* Nodes */}
            {nodes.map((node) => {
              const isSelected = selectedNodeId === node.id;
              const isCaseNode = node.type === 'CASE';
              const r = isCaseNode ? 32 : isSelected ? 26 : 22;
              return (
                <g
                  key={node.id}
                  onClick={() => setSelectedNodeId(isSelected ? null : node.id)}
                  className="cursor-pointer"
                  style={{
                    filter: isSelected
                      ? `drop-shadow(0 0 8px ${node.color}90)`
                      : undefined,
                  }}
                >
                  {/* Selection glow ring */}
                  {isSelected && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={r + 7}
                      fill="none"
                      stroke={node.color}
                      strokeWidth={1}
                      opacity={0.2}
                    />
                  )}
                  {/* Node body */}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={r}
                    fill="#14171f"
                    stroke={node.color}
                    strokeWidth={isSelected ? 2.5 : isCaseNode ? 2 : 1.5}
                  />
                  {/* Inner dot */}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isCaseNode ? 10 : 6}
                    fill={node.color}
                    opacity={0.85}
                  />
                  {/* Label */}
                  <text
                    x={node.x}
                    y={node.y + r + 14}
                    fill={isSelected ? node.color : '#c8cad0'}
                    fontSize={isCaseNode ? 12 : 10}
                    fontWeight={isSelected || isCaseNode ? '700' : '500'}
                    textAnchor="middle"
                    className="select-none"
                  >
                    {node.label}
                  </text>
                  {/* Sub-type label */}
                  <text
                    x={node.x}
                    y={node.y + r + 25}
                    fill="#3a404d"
                    fontSize="8"
                    textAnchor="middle"
                    className="select-none"
                  >
                    {node.type === 'EVIDENCE' ? node.subType : node.type}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Inspector + Stats (4 cols) */}
        <div className="lg:col-span-4 space-y-4">

          {/* Node Inspector */}
          <div className="bg-[#121418]/60 backdrop-blur-md border border-white/10 rounded-xl p-5 shadow-xl min-h-[220px]">
            <div className="text-[10px] font-mono text-[#00daf3] mb-3 uppercase tracking-wider">Node Inspector</div>
            {renderInspector()}
            {selectedNode && (
              <div className="mt-4 pt-3 border-t border-white/5 space-y-1.5 text-xs font-mono">
                <div className="text-[#626a78]">
                  DEGREE CENTRALITY:{' '}
                  <span className="text-[#00daf3]">{edgeDegree[selectedNode.id] ?? 0} edges</span>
                </div>
                <div className="text-[#626a78]">
                  NODE ID: <span className="text-[#3a404d]">{selectedNode.id}</span>
                </div>
              </div>
            )}
          </div>

          {/* Graph Summary */}
          <div className="bg-[#121418]/60 backdrop-blur-md border border-white/10 rounded-xl p-4 shadow-lg">
            <div className="text-[10px] font-mono text-[#626a78] mb-3 uppercase tracking-wider">Graph Summary</div>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-[#626a78]">Total Nodes</span>
                <span className="text-[#f0f2f5] font-bold">{nodes.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#626a78]">Relationships</span>
                <span className="text-[#f0f2f5] font-bold">{edges.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#626a78]">Suspects</span>
                <span className="text-[#ef4444] font-bold">{suspects.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#626a78]">Evidence Items</span>
                <span className="text-[#00daf3] font-bold">{evidence.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#626a78]">Alibi Conflicts</span>
                <span className="text-[#ef4444] font-bold">
                  {evidence.filter((e) => e.alibiViolation).length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#626a78]">Court Readiness</span>
                <span className="text-[#10b981] font-bold">{metadata.courtReadinessScore}%</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

