import React, { useState } from 'react';
import { 
  ZoomIn, 
  ZoomOut 
} from 'lucide-react';

export const KnowledgeGraphScreen: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<string | null>('SUSPECT-VANCE');
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  const nodes = [
    { id: 'SUSPECT-VANCE', label: 'Marcus Vance', type: 'SUSPECT', x: 260, y: 160, color: '#ef4444' },
    { id: 'WEAPON-SIG', label: 'Sig Sauer 9mm', type: 'BALLISTICS', x: 480, y: 120, color: '#f59e0b' },
    { id: 'VAULT-48', label: '48 Wall St Vault', type: 'LOCATION', x: 480, y: 260, color: '#00daf3' },
    { id: 'KEYPAD-DNA', label: 'Keypad DNA Swab', type: 'BIOMETRIC', x: 700, y: 220, color: '#10b981' },
    { id: 'CCTV-04', label: 'Alleyway CCTV', type: 'DIGITAL', x: 260, y: 320, color: '#00daf3' },
  ];

  const edges = [
    { from: 'SUSPECT-VANCE', to: 'WEAPON-SIG', label: 'Recovered in trunk', strength: '0.98' },
    { from: 'SUSPECT-VANCE', to: 'VAULT-48', label: 'Presence at 23:54', strength: '0.94' },
    { from: 'VAULT-48', to: 'KEYPAD-DNA', label: 'Swab match 16-locus', strength: '0.99' },
    { from: 'SUSPECT-VANCE', to: 'CCTV-04', label: 'Gait match', strength: '0.94' },
  ];

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-3.5rem)] p-6 lg:p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto w-full">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-[#00daf3] mb-1">HETERO-TEMPORAL CRIME GRAPH</div>
          <h1 className="text-2xl font-bold text-[#f0f2f5] tracking-tight">
            Case Knowledge Graph
          </h1>
          <p className="text-xs text-[#949ca8] mt-1">
            Multi-hop relational pathways between suspect, physical evidence, and digital logs
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-2">
          <div className="flex items-center bg-[#121418] border border-[#1e222b] rounded-lg p-1 space-x-1">
            <button 
              onClick={() => setZoomLevel(Math.min(zoomLevel + 0.1, 1.5))}
              className="p-1.5 hover:bg-[#181b22] rounded text-[#949ca8] hover:text-[#f0f2f5]"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={() => setZoomLevel(Math.max(zoomLevel - 0.1, 0.7))}
              className="p-1.5 hover:bg-[#181b22] rounded text-[#949ca8] hover:text-[#f0f2f5]"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* SVG Canvas & Node Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Canvas (8 cols) */}
        <div className="lg:col-span-8 bg-[#121418]/60 backdrop-blur-md border border-white/10 rounded-xl p-4 min-h-[460px] relative overflow-hidden flex items-center justify-center shadow-xl">
          <svg 
            className="w-full h-full min-h-[420px]" 
            viewBox="0 0 900 420"
            style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center', transition: 'transform 0.2s ease-out' }}
          >
            {/* Edges */}
            {edges.map((edge, i) => {
              const src = nodes.find(n => n.id === edge.from)!;
              const dst = nodes.find(n => n.id === edge.to)!;
              return (
                <g key={i}>
                  <line 
                    x1={src.x} 
                    y1={src.y} 
                    x2={dst.x} 
                    y2={dst.y} 
                    stroke="#232732" 
                    strokeWidth="2" 
                  />
                  <text
                    x={(src.x + dst.x) / 2}
                    y={(src.y + dst.y) / 2 - 6}
                    fill="#626a78"
                    fontSize="10"
                    textAnchor="middle"
                    className="font-mono select-none"
                  >
                    {edge.label}
                  </text>
                </g>
              );
            })}

            {/* Nodes */}
            {nodes.map((node) => {
              const isSelected = selectedNode === node.id;
              return (
                <g 
                  key={node.id} 
                  onClick={() => setSelectedNode(node.id)}
                  className="cursor-pointer"
                >
                  <circle 
                    cx={node.x} 
                    cy={node.y} 
                    r={isSelected ? 26 : 22} 
                    fill="#14171f" 
                    stroke={node.color} 
                    strokeWidth={isSelected ? 3 : 1.5}
                  />
                  <circle 
                    cx={node.x} 
                    cy={node.y} 
                    r={6} 
                    fill={node.color} 
                  />
                  <text 
                    x={node.x} 
                    y={node.y + 36} 
                    fill="#f0f2f5" 
                    fontSize="11" 
                    fontWeight="600" 
                    textAnchor="middle"
                    className="select-none"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Node Inspector (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#121418]/60 backdrop-blur-md border border-white/10 rounded-xl p-5 space-y-3 shadow-xl">
            <div className="text-xs font-mono text-[#00daf3]">NODE INSPECTOR</div>
            <h3 className="text-base font-bold text-[#f0f2f5]">
              {selectedNode ? nodes.find(n => n.id === selectedNode)?.label : 'Select a node'}
            </h3>
            
            <p className="text-xs text-[#949ca8] leading-relaxed">
              Confidence path score: <strong>0.965</strong> across 3 evidentiary hops.
            </p>

            <div className="pt-3 border-t border-white/10 space-y-2 text-xs font-mono">
              <div className="text-[#626a78]">ADMISSIBILITY: <span className="text-[#10b981]">COURT APPROVED</span></div>
              <div className="text-[#626a78]">DEGREE CENTRALITY: <span className="text-[#00daf3]">4 EDGES</span></div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
