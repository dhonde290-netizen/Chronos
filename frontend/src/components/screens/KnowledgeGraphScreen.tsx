import React, { useState, useMemo, useRef } from 'react';
import { ZoomIn, ZoomOut, Plus, Lock, X, Link, Layers, RotateCcw, Upload, Image as ImageIcon, Trash2, Move } from 'lucide-react';
import { useCase } from '../../context/CaseContext';
import type { Suspect, EvidenceItem, CustomGraphNode, CustomGraphEdge } from '../../types/forensic';

type NodeType = 'CASE' | 'SUSPECT' | 'EVIDENCE' | 'CUSTOM';

interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  subType: string;
  x: number;
  y: number;
  color: string;
  rawData: Suspect | EvidenceItem | CustomGraphNode | null;
}

interface GraphEdge {
  from: string;
  to: string;
  label: string;
  isConflict: boolean;
  weight?: number;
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
  CATEGORY_Suspect: '#ef4444',
  CATEGORY_Location: '#10b981',
  'CATEGORY_Digital Artifact': '#00daf3',
  CATEGORY_Vehicle: '#f59e0b',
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

export const KnowledgeGraphScreen: React.FC = () => {
  const { 
    suspects, 
    evidence, 
    metadata, 
    customGraphNodes, 
    customGraphEdges, 
    addGraphNode, 
    addGraphEdge, 
    addSuspect, 
    userRole 
  } = useCase();

  // Role gate: Unlocked for Lead Detective & Lab Examiner
  const isUnlocked = ['lead_detective', 'lab_examiner'].includes(userRole);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  // Draggable Node Positions State
  const [nodePositions, setNodePositions] = useState<Record<string, { x: number; y: number }>>({});
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [dragStartPoint, setDragStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [hasDragged, setHasDragged] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Intake Form State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [intakeTab, setIntakeTab] = useState<'NODE' | 'RELATION'>('NODE');

  // Node Creator state
  const [nodeName, setNodeName] = useState('');
  const [nodeCategory, setNodeCategory] = useState<'Suspect' | 'Location' | 'Digital Artifact' | 'Vehicle'>('Suspect');
  const [nodeDetails, setNodeDetails] = useState('');
  const [nodeImageUrl, setNodeImageUrl] = useState('');
  const [nodeImagePreview, setNodeImagePreview] = useState<string | null>(null);

  // Relationship Connector state
  const [sourceNodeId, setSourceNodeId] = useState('');
  const [targetNodeId, setTargetNodeId] = useState('');
  const [relation, setRelation] = useState<'Present At' | 'Communicated With' | 'Transferred Funds To' | 'Owns'>('Present At');
  const [edgeWeight, setEdgeWeight] = useState<number>(3);

  const SVG_W = 900;
  const SVG_H = 460;
  const CX = SVG_W / 2;
  const CY = SVG_H / 2;
  const R1 = 105; // suspects ring
  const R2 = 210; // evidence ring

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

    // Custom Ingested Nodes
    const customPositions = radialPositions(
      CX,
      CY,
      160,
      customGraphNodes.length,
      Math.PI / 6
    );
    const customNodes: GraphNode[] = customGraphNodes.map((cn, i) => ({
      id: cn.id,
      label: truncate(cn.name, 15),
      type: 'CUSTOM',
      subType: cn.category,
      x: customPositions[i].x,
      y: customPositions[i].y,
      color: TYPE_COLORS[`CATEGORY_${cn.category}`] || '#00daf3',
      rawData: cn,
    }));

    const allNodes: GraphNode[] = [caseNode, ...suspectNodes, ...evidenceNodes, ...customNodes];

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

    // Custom Ingested Relationships
    customGraphEdges.forEach((ce) => {
      graphEdges.push({
        from: ce.sourceNodeId,
        to: ce.targetNodeId,
        label: `${ce.relation} (w:${ce.weight})`,
        isConflict: ce.relation === 'Present At' && false,
        weight: ce.weight,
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
  }, [suspects, evidence, metadata, customGraphNodes, customGraphEdges]);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;

  const edgeDegree = useMemo(() => {
    const deg: Record<string, number> = {};
    edges.forEach((e) => {
      deg[e.from] = (deg[e.from] ?? 0) + 1;
      deg[e.to] = (deg[e.to] ?? 0) + 1;
    });
    return deg;
  }, [edges]);

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setNodeImagePreview(result);
      setNodeImageUrl(result);
    };
    reader.readAsDataURL(file);
  };

  const getNodePos = (node: GraphNode) => {
    return nodePositions[node.id] || { x: node.x, y: node.y };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingNodeId || !svgRef.current) return;
    if (dragStartPoint) {
      const dist = Math.hypot(e.clientX - dragStartPoint.x, e.clientY - dragStartPoint.y);
      if (dist > 3) setHasDragged(true);
    }
    const ctm = svgRef.current.getScreenCTM();
    if (!ctm) return;
    const svgX = (e.clientX - ctm.e) / ctm.a;
    const svgY = (e.clientY - ctm.f) / ctm.d;
    const clampedX = Math.max(30, Math.min(SVG_W - 30, Math.round(svgX)));
    const clampedY = Math.max(30, Math.min(SVG_H - 30, Math.round(svgY)));
    setNodePositions((prev) => ({
      ...prev,
      [draggingNodeId]: { x: clampedX, y: clampedY },
    }));
  };

  const handlePointerUp = () => {
    if (draggingNodeId) {
      setDraggingNodeId(null);
      setDragStartPoint(null);
    }
  };

  const handleCreateNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nodeName.trim()) return;

    const newNodeId = `NODE-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`;
    const finalImageUrl = nodeImageUrl.trim() || undefined;

    const newNode: CustomGraphNode = {
      id: newNodeId,
      name: nodeName.trim(),
      category: nodeCategory,
      details: nodeDetails.trim(),
      imageUrl: finalImageUrl,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    addGraphNode(newNode);
    if (nodeCategory === 'Suspect') {
      addSuspect({
        id: newNodeId,
        name: nodeName.trim(),
        alias: 'Ingested Suspect',
        role: 'Suspect // Field Ingestion',
        threatLevel: 'HIGH',
        gaitMatchConfidence: 50,
        alibiStatus: 'VERIFYING',
        avatarUrl: finalImageUrl || '',
        knownLocation: nodeDetails.trim() || 'NYC Metro Area',
        vehicle: 'Unknown',
        notes: nodeDetails.trim()
      });
    }
    setSelectedNodeId(newNodeId);
    setNodeName('');
    setNodeDetails('');
    setNodeImageUrl('');
    setNodeImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setIsDrawerOpen(false);
  };

  const handleCreateRelation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceNodeId || !targetNodeId || sourceNodeId === targetNodeId) return;

    const newEdge: CustomGraphEdge = {
      id: `EDGE-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`,
      sourceNodeId,
      targetNodeId,
      relation,
      weight: edgeWeight,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    addGraphEdge(newEdge);
    setIsDrawerOpen(false);
  };

  const renderInspector = () => {
    if (!selectedNode) {
      return (
        <div className="text-xs text-[#626a78] text-center py-8 border border-dashed border-[#232732] rounded-lg">
          Select a node to inspect
        </div>
      );
    }

    if (selectedNode.type === 'CUSTOM' || (selectedNode.rawData as any)?.category) {
      const cn = selectedNode.rawData as CustomGraphNode;
      return (
        <>
          <div className="text-[10px] font-mono text-[#00daf3] mb-1 uppercase tracking-wider">{cn.category} Node</div>
          {cn.imageUrl && (
            <div className="mb-3 flex items-center space-x-3 bg-[#0a0b0d] p-2 rounded-lg border border-white/5">
              <img
                src={cn.imageUrl}
                alt={cn.name}
                className="w-12 h-12 rounded-lg object-cover border border-[#00daf3]/40 shrink-0"
                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
              />
              <div className="overflow-hidden">
                <div className="text-[9px] font-mono text-[#00daf3] uppercase">Ingested Image</div>
                <div className="text-xs text-[#f0f2f5] font-semibold truncate">{cn.name}</div>
              </div>
            </div>
          )}
          <h3 className="text-sm font-bold text-[#f0f2f5] mb-2 leading-snug">{cn.name}</h3>
          <div className="space-y-2 text-xs font-mono">
            <div className="text-[#626a78]">CATEGORY: <span style={{ color: selectedNode.color }} className="font-bold">{cn.category}</span></div>
            {cn.details && (
              <div className="text-[#626a78]">NOTES: <span className="text-[#f0f2f5] font-sans">{cn.details}</span></div>
            )}
            <div className="text-[#626a78]">INGESTED: <span className="text-[#949ca8] font-sans">{cn.createdAt}</span></div>
          </div>
        </>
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
          {s.avatarUrl && (
            <div className="mb-3 flex items-center space-x-3 bg-[#0a0b0d] p-2 rounded-lg border border-white/5">
              <img
                src={s.avatarUrl}
                alt={s.name}
                className="w-12 h-12 rounded-lg object-cover border border-[#ef4444]/40 shrink-0"
                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
              />
              <div className="overflow-hidden">
                <div className="text-[9px] font-mono text-[#ef4444] uppercase">Suspect Biometric Photo</div>
                <div className="text-xs text-[#f0f2f5] font-semibold truncate">{s.name}</div>
              </div>
            </div>
          )}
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-[#00daf3] mb-1">HETERO-TEMPORAL CRIME GRAPH</div>
          <h1 className="text-2xl font-bold text-[#f0f2f5] tracking-tight">Case Knowledge Graph</h1>
          <p className="text-xs text-[#949ca8] mt-1">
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
          {/* Zoom & Layout Controls */}
          <div className="flex items-center bg-[#121418] border border-[#1e222b] rounded-lg p-1 space-x-1">
            <button
              onClick={() => setZoomLevel(Math.min(zoomLevel + 0.1, 1.8))}
              className="p-1.5 hover:bg-[#181b22] rounded text-[#949ca8] hover:text-[#f0f2f5] transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono text-[#626a78] px-1.5 min-w-[32px] text-center">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={() => setZoomLevel(Math.max(zoomLevel - 0.1, 0.5))}
              className="p-1.5 hover:bg-[#181b22] rounded text-[#949ca8] hover:text-[#f0f2f5] transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <div className="w-[1px] h-3.5 bg-white/10 mx-0.5" />
            <button
              onClick={() => setNodePositions({})}
              className="p-1.5 hover:bg-[#181b22] rounded text-[#949ca8] hover:text-[#00daf3] transition-colors"
              title="Reset Draggable Nodes to Default Radial Layout"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Role-Gated Graph Intake Button */}
          {isUnlocked ? (
            <button
              onClick={() => {
                if (!sourceNodeId && nodes.length > 0) setSourceNodeId(nodes[0].id);
                if (!targetNodeId && nodes.length > 1) setTargetNodeId(nodes[1].id);
                setIsDrawerOpen(true);
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-semibold text-xs shadow-[0_0_15px_rgba(0,218,243,0.25)] transition-all shrink-0"
              title="Unlocked for Lead Detective & Lab Examiner"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Node / Relation</span>
            </button>
          ) : (
            <div 
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#181b22]/70 border border-white/5 text-[#626a78] text-xs font-mono shrink-0 cursor-not-allowed select-none"
              title="Restricted: Graph intake requires Lead Detective or Lab Examiner role"
            >
              <Lock className="w-3.5 h-3.5 text-[#626a78]" />
              <span className="hidden sm:inline">Intake Locked</span>
              <span className="sm:hidden">Locked</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* SVG Canvas (8 cols) */}
        <div className="lg:col-span-8 bg-[#121418]/60 backdrop-blur-md border border-white/10 rounded-xl p-4 min-h-[480px] relative overflow-hidden flex flex-col items-center justify-between shadow-xl">
          <div className="w-full flex items-center justify-between text-[10px] font-mono text-[#626a78] mb-1 px-1">
            <span className="flex items-center gap-1">
              <Move className="w-3 h-3 text-[#00daf3]" />
              DRAGGABLE CANVAS: Click and drag nodes to adjust graph layout and line routing
            </span>
            {Object.keys(nodePositions).length > 0 && (
              <span className="text-[#00daf3] font-semibold">
                {Object.keys(nodePositions).length} nodes repositioned
              </span>
            )}
          </div>

          <svg
            ref={svgRef}
            className="w-full h-full min-h-[440px] select-none"
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'center center',
              transition: draggingNodeId ? 'none' : 'transform 0.2s ease-out',
              touchAction: 'none'
            }}
          >
            {/* Edges with Dynamic Position Routing */}
            {edges.map((edge, i) => {
              const src = nodes.find((n) => n.id === edge.from);
              const dst = nodes.find((n) => n.id === edge.to);
              if (!src || !dst) return null;
              const srcPos = getNodePos(src);
              const dstPos = getNodePos(dst);
              const mx = (srcPos.x + dstPos.x) / 2;
              const my = (srcPos.y + dstPos.y) / 2;
              return (
                <g key={i}>
                  <line
                    x1={srcPos.x}
                    y1={srcPos.y}
                    x2={dstPos.x}
                    y2={dstPos.y}
                    stroke={edge.isConflict ? '#ef4444' : '#232732'}
                    strokeWidth={edge.weight ? Math.min(1.2 + edge.weight * 0.4, 3.2) : 1.5}
                    strokeDasharray={edge.isConflict ? '5 3' : undefined}
                    opacity={edge.isConflict ? 0.85 : 0.75}
                  />
                  <text
                    x={mx}
                    y={my - 5}
                    fill={edge.isConflict ? '#ef4444' : '#626a78'}
                    fontSize="9"
                    textAnchor="middle"
                    className="select-none font-mono pointer-events-none"
                  >
                    {truncate(edge.label, 24)}
                  </text>
                </g>
              );
            })}

            {/* Nodes with Dragging & Suspect Avatar Rendering */}
            {nodes.map((node) => {
              const isSelected = selectedNodeId === node.id;
              const isCaseNode = node.type === 'CASE';
              const r = isCaseNode ? 32 : isSelected ? 26 : 22;
              const pos = getNodePos(node);

              // Extract avatar / suspect image
              const rawDataAny = node.rawData as (Suspect & CustomGraphNode) | null;
              const avatarUrl = (rawDataAny?.avatarUrl || rawDataAny?.imageUrl || '').trim();
              const isSuspect = node.type === 'SUSPECT' || (node.type === 'CUSTOM' && node.subType === 'Suspect');
              const hasAvatar = isSuspect && Boolean(avatarUrl);

              return (
                <g
                  key={node.id}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setDraggingNodeId(node.id);
                    setHasDragged(false);
                    setDragStartPoint({ x: e.clientX, y: e.clientY });
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (hasDragged) return;
                    setSelectedNodeId(isSelected ? null : node.id);
                  }}
                  className={draggingNodeId === node.id ? 'cursor-grabbing' : 'cursor-grab'}
                  style={{
                    filter: isSelected
                      ? `drop-shadow(0 0 8px ${node.color}90)`
                      : undefined,
                  }}
                >
                  {/* Clip Path for Circular Suspect Photo */}
                  {hasAvatar && (
                    <defs>
                      <clipPath id={`clip-${node.id}`}>
                        <circle cx={pos.x} cy={pos.y} r={r - 1.5} />
                      </clipPath>
                    </defs>
                  )}

                  {/* Selection glow ring */}
                  {isSelected && (
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={r + 7}
                      fill="none"
                      stroke={node.color}
                      strokeWidth={1}
                      opacity={0.3}
                    />
                  )}

                  {/* Node body background */}
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={r}
                    fill="#14171f"
                    stroke={node.color}
                    strokeWidth={isSelected ? 2.5 : isCaseNode ? 2 : 1.5}
                  />

                  {/* Suspect Photo / Avatar or Node Inner Dot */}
                  {hasAvatar ? (
                    <>
                      <image
                        href={avatarUrl}
                        x={pos.x - r + 1.5}
                        y={pos.y - r + 1.5}
                        width={(r - 1.5) * 2}
                        height={(r - 1.5) * 2}
                        clipPath={`url(#clip-${node.id})`}
                        preserveAspectRatio="xMidYMid slice"
                      />
                      {/* Crisp circular outer border */}
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={r}
                        fill="none"
                        stroke={node.color}
                        strokeWidth={isSelected ? 2.5 : 1.5}
                      />
                    </>
                  ) : (
                    /* Inner dot for non-avatar nodes */
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isCaseNode ? 10 : 6}
                      fill={node.color}
                      opacity={0.85}
                    />
                  )}

                  {/* Label */}
                  <text
                    x={pos.x}
                    y={pos.y + r + 14}
                    fill={isSelected ? node.color : '#c8cad0'}
                    fontSize={isCaseNode ? 12 : 10}
                    fontWeight={isSelected || isCaseNode ? '700' : '500'}
                    textAnchor="middle"
                    className="select-none pointer-events-none"
                  >
                    {node.label}
                  </text>
                  {/* Sub-type label */}
                  <text
                    x={pos.x}
                    y={pos.y + r + 25}
                    fill="#626a78"
                    fontSize="8"
                    textAnchor="middle"
                    className="select-none pointer-events-none font-mono"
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

      {/* Role-Gated Graph Intake Modal (Unlocked for Lead Detective & Lab Examiner) */}
      {isDrawerOpen && isUnlocked && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#121418] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-[#0e1015]/60">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-[#00daf3]/10 border border-[#00daf3]/30 flex items-center justify-center text-[#00daf3]">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#f0f2f5]">Graph Intake Console</h2>
                  <div className="text-[10px] font-mono text-[#00daf3]">AUTHORIZED // {userRole.toUpperCase()}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="text-[#626a78] hover:text-[#f0f2f5] p-1 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tab Selector */}
            <div className="flex border-b border-white/5 bg-[#0b0c0e]/50 px-6 pt-3">
              <button
                type="button"
                onClick={() => setIntakeTab('NODE')}
                className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all flex items-center space-x-1.5 ${
                  intakeTab === 'NODE'
                    ? 'border-[#00daf3] text-[#00daf3]'
                    : 'border-transparent text-[#949ca8] hover:text-[#f0f2f5]'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Node Creator</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!sourceNodeId && nodes.length > 0) setSourceNodeId(nodes[0].id);
                  if (!targetNodeId && nodes.length > 1) setTargetNodeId(nodes[1].id);
                  setIntakeTab('RELATION');
                }}
                className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all flex items-center space-x-1.5 ${
                  intakeTab === 'RELATION'
                    ? 'border-[#00daf3] text-[#00daf3]'
                    : 'border-transparent text-[#949ca8] hover:text-[#f0f2f5]'
                }`}
              >
                <Link className="w-3.5 h-3.5" />
                <span>Relationship Connector</span>
              </button>
            </div>

            {/* Tab 1: Node Creator */}
            {intakeTab === 'NODE' ? (
              <form onSubmit={handleCreateNode} className="p-6 space-y-4">
                <div>
                  <label className="block text-[11px] font-mono text-[#949ca8] mb-1 uppercase">Node Name</label>
                  <input
                    type="text"
                    value={nodeName}
                    onChange={(e) => setNodeName(e.target.value)}
                    placeholder="e.g. Marcus Vance / Stash House 4B / Audi S5"
                    required
                    className="w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] placeholder-[#626a78] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-[#949ca8] mb-1 uppercase">Category</label>
                  <select
                    value={nodeCategory}
                    onChange={(e) => setNodeCategory(e.target.value as any)}
                    className="w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] outline-none"
                  >
                    <option value="Suspect">Suspect</option>
                    <option value="Location">Location</option>
                    <option value="Digital Artifact">Digital Artifact</option>
                    <option value="Vehicle">Vehicle</option>
                  </select>
                </div>

                {/* Optional Suspect Photo / Node Image Upload */}
                <div className="p-3 bg-[#0b0c0e]/70 border border-white/5 rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-mono text-[#949ca8] uppercase flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-[#00daf3]" />
                      <span>{nodeCategory === 'Suspect' ? 'Suspect Photo / Biometric Avatar' : 'Node Photo / Image'} (Optional)</span>
                    </label>
                    {nodeImagePreview && (
                      <button
                        type="button"
                        onClick={() => {
                          setNodeImageUrl('');
                          setNodeImagePreview(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="text-[10px] font-mono text-[#ef4444] hover:underline flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {nodeImagePreview ? (
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-[#00daf3] shrink-0 bg-[#121418]">
                        <img
                          src={nodeImagePreview}
                          alt="Suspect Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-xl border border-dashed border-[#232732] flex items-center justify-center text-[#626a78] shrink-0 bg-[#121418]">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                    )}

                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <label className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-[#181b22] hover:bg-[#202530] border border-white/10 text-xs text-[#f0f2f5] cursor-pointer transition-colors">
                          <Upload className="w-3 h-3 text-[#00daf3]" />
                          <span>Upload File</span>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageFileUpload}
                            className="hidden"
                          />
                        </label>
                        <span className="text-[10px] text-[#626a78] font-mono">PNG / JPG / WEBP</span>
                      </div>

                      <input
                        type="text"
                        value={nodeImageUrl}
                        onChange={(e) => {
                          setNodeImageUrl(e.target.value);
                          setNodeImagePreview(e.target.value.trim() || null);
                        }}
                        placeholder="Or enter photo URL (https://...)"
                        className="w-full bg-[#121418] border border-[#232732] focus:border-[#00daf3] rounded px-2.5 py-1 text-[11px] text-[#e2e4e9] placeholder-[#626a78] outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-[#949ca8] mb-1 uppercase">Notes / Forensic Context</label>
                  <textarea
                    value={nodeDetails}
                    onChange={(e) => setNodeDetails(e.target.value)}
                    placeholder="Enter contextual details or geo coordinates..."
                    rows={2}
                    className="w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] placeholder-[#626a78] outline-none resize-none"
                  />
                </div>

                <div className="flex items-center justify-end space-x-2 pt-3 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setIsDrawerOpen(false)}
                    className="px-3 py-2 rounded-lg text-xs font-semibold text-[#949ca8] hover:text-[#f0f2f5] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-bold text-xs shadow-[0_0_15px_rgba(0,218,243,0.3)] transition-all"
                  >
                    Create Node
                  </button>
                </div>
              </form>
            ) : (
              /* Tab 2: Relationship Connector */
              <form onSubmit={handleCreateRelation} className="p-6 space-y-4">
                <div className="text-[11px] text-[#949ca8] font-mono bg-[#0b0c0e]/60 p-2.5 rounded-lg border border-white/5">
                  Inter-Node Link: Connect any arbitrary Node A to Node B (suspects, evidence, artifacts, vehicles, locations) with weighted relational edges.
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-[#949ca8] mb-1 uppercase">Source Node (Node A)</label>
                  <select
                    value={sourceNodeId}
                    onChange={(e) => setSourceNodeId(e.target.value)}
                    className="w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] outline-none"
                    required
                  >
                    {nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        [{n.subType || n.type}] {n.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-[#949ca8] mb-1 uppercase">Target Node (Node B)</label>
                  <select
                    value={targetNodeId}
                    onChange={(e) => setTargetNodeId(e.target.value)}
                    className="w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] outline-none"
                    required
                  >
                    {nodes.map((n) => (
                      <option key={n.id} value={n.id} disabled={n.id === sourceNodeId}>
                        [{n.subType || n.type}] {n.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-[#949ca8] mb-1 uppercase">Relation</label>
                  <select
                    value={relation}
                    onChange={(e) => setRelation(e.target.value as any)}
                    className="w-full bg-[#0b0c0e] border border-[#232732] focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] outline-none"
                  >
                    <option value="Present At">Present At</option>
                    <option value="Communicated With">Communicated With</option>
                    <option value="Transferred Funds To">Transferred Funds To</option>
                    <option value="Owns">Owns</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-mono text-[#949ca8] uppercase">Weight</label>
                    <span className="text-xs font-mono font-bold text-[#00daf3]">{edgeWeight} / 5</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={edgeWeight}
                    onChange={(e) => setEdgeWeight(parseInt(e.target.value))}
                    className="w-full accent-[#00daf3]"
                  />
                </div>

                <div className="flex items-center justify-end space-x-2 pt-3 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setIsDrawerOpen(false)}
                    className="px-3 py-2 rounded-lg text-xs font-semibold text-[#949ca8] hover:text-[#f0f2f5] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!sourceNodeId || !targetNodeId || sourceNodeId === targetNodeId}
                    className="px-4 py-2 rounded-lg bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-bold text-xs shadow-[0_0_15px_rgba(0,218,243,0.3)] transition-all disabled:opacity-50"
                  >
                    Connect Nodes
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

