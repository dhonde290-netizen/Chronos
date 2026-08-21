import React, { useState } from 'react';
import { useCase } from '../../context/CaseContext';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  UserCheck
} from 'lucide-react';

export const GaitAnalysisScreen: React.FC = () => {
  const { suspects } = useCase();
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentFrame, setCurrentFrame] = useState<number>(4928);
  const [showSkeleton, setShowSkeleton] = useState<boolean>(true);

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-3.5rem)] p-6 lg:p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto w-full">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-[#00daf3] mb-1">BIOMETRIC RE-IDENTIFICATION</div>
          <h1 className="text-2xl font-bold text-[#f0f2f5] tracking-tight">
            Gait & Pose Analysis
          </h1>
          <p className="text-xs text-[#949ca8] mt-1">
            2D keypoint joint tracking, stride dynamics, and orthopedic profile matching
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-[#121418] border border-[#1e222b] px-4 py-2 rounded-xl">
          <div className="text-right">
            <span className="text-[10px] text-[#949ca8] block">MATCH CONFIDENCE</span>
            <span className="text-lg font-bold text-[#00daf3]">94.2% IDENTIFIED</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Video Player + Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Video Scrubber (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl bg-[#121418]/60 backdrop-blur-md border border-white/10 p-4 space-y-3 shadow-lg">
            {/* Video Viewport */}
            <div className="relative aspect-video rounded-lg overflow-hidden border border-[#232732] bg-[#0a0b0d]">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAsEiwQ4KEPEZC6gMqgNes7z-ldVYvNp3f44lME12ILqnL_-MccGWf7s4alcs9OV_r6PnFWvLX21E9GCXkljXC2ZuojLt1t1XKWfSSnVzmM1vnxwF2gQEgnbiQGl4Gw2e0btKLbrQ-g-8BQVh_9D_n05vdvad7sT_Ukuszf6taaBh9ixdt_CxPALNAO4LdBjU81tB8226_x5PyrYCYJtWQ_bKPMAuLbj411tgmqgh1L-9wGsibExZm5"
                alt="CCTV Feed"
                className="w-full h-full object-cover grayscale opacity-85"
              />

              {/* Clean Telemetry Tag */}
              <div className="absolute top-3 left-3 bg-[#0b0c0e]/80 backdrop-blur px-2.5 py-1 rounded text-xs font-mono text-[#00daf3]">
                CAM-04 // FRAME #{currentFrame}
              </div>

              {/* Skeleton Keypoint Overlay */}
              {showSkeleton && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 640 360">
                  <g stroke="#00daf3" strokeWidth="2.5" strokeLinecap="round">
                    <circle cx="300" cy="85" r="14" fill="#00daf3" fillOpacity="0.2" stroke="#00daf3" />
                    <line x1="300" y1="100" x2="300" y2="170" />
                    <line x1="300" y1="120" x2="260" y2="150" />
                    <line x1="260" y1="150" x2="245" y2="195" />
                    <line x1="300" y1="120" x2="340" y2="150" />
                    <line x1="340" y1="150" x2="355" y2="190" />
                    <line x1="300" y1="170" x2="275" y2="220" />
                    <line x1="300" y1="170" x2="325" y2="220" />
                    <line x1="275" y1="220" x2="265" y2="270" stroke="#ef4444" strokeWidth="3" />
                    <line x1="265" y1="270" x2="250" y2="315" stroke="#ef4444" strokeWidth="3" />
                    <line x1="325" y1="220" x2="340" y2="265" />
                    <line x1="340" y1="265" x2="355" y2="315" />
                    {[
                      [300, 100], [260, 150], [245, 195], [340, 150], [355, 190],
                      [300, 170], [275, 220], [325, 220], [340, 265], [355, 315]
                    ].map(([cx, cy], i) => (
                      <circle key={i} cx={cx} cy={cy} r="3.5" fill="#00daf3" />
                    ))}
                    <circle cx="265" cy="270" r="5" fill="#ef4444" />
                  </g>
                </svg>
              )}
            </div>

            {/* Video Controls */}
            <div className="flex items-center justify-between pt-1 text-xs">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-2 rounded-lg bg-[#00daf3] text-[#05282e] font-semibold"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setCurrentFrame(4910)}
                  className="p-2 rounded-lg bg-[#181b22]/70 text-[#949ca8] hover:text-[#f0f2f5]"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono text-[#949ca8]">
                  Frame {currentFrame} / 4950
                </span>
              </div>

              <button
                onClick={() => setShowSkeleton(!showSkeleton)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                  showSkeleton 
                    ? 'bg-[#00daf3]/10 border-[#00daf3]/30 text-[#00daf3]' 
                    : 'bg-[#181b22]/70 border-white/10 text-[#949ca8]'
                }`}
              >
                Pose Skeleton
              </button>
            </div>

            <input
              type="range"
              min="4910"
              max="4950"
              value={currentFrame}
              onChange={(e) => setCurrentFrame(parseInt(e.target.value))}
              className="w-full accent-[#00daf3]"
            />
          </div>
        </div>

        {/* Biometric Telemetry (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl bg-[#121418]/60 backdrop-blur-md border border-white/10 p-5 space-y-4 shadow-lg">
            <div className="flex items-center space-x-2 text-sm font-semibold text-[#f0f2f5] pb-3 border-b border-white/10">
              <UserCheck className="w-4 h-4 text-[#00daf3]" />
              <span>Suspect Match Profile</span>
            </div>

            <div className="flex items-center space-x-3">
              <img
                src={suspects[0].avatarUrl}
                alt={suspects[0].name}
                className="w-14 h-14 rounded-lg object-cover border border-[#232732] grayscale"
              />
              <div>
                <div className="font-semibold text-sm text-[#f0f2f5]">{suspects[0].name}</div>
                <div className="text-xs font-mono text-[#00daf3]">{suspects[0].alias}</div>
                <div className="text-[11px] text-[#949ca8]">History: 2024 Left ACL Repair</div>
              </div>
            </div>

            <div className="space-y-3 pt-2 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-[#949ca8]">
                  <span>Left Knee Flexion (34.2°):</span>
                  <span className="text-[#00daf3] font-semibold">96.8%</span>
                </div>
                <div className="h-1.5 bg-[#181b22]/80 rounded-full overflow-hidden">
                  <div className="h-full bg-[#00daf3] w-[96.8%]"></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-[#949ca8]">
                  <span>Stride Cadence (118 spm):</span>
                  <span className="text-[#00daf3] font-semibold">93.4%</span>
                </div>
                <div className="h-1.5 bg-[#181b22]/80 rounded-full overflow-hidden">
                  <div className="h-full bg-[#00daf3] w-[93.4%]"></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-[#949ca8]">
                  <span>Torso Tilt Asymmetry:</span>
                  <span className="text-[#f59e0b] font-semibold">92.5%</span>
                </div>
                <div className="h-1.5 bg-[#181b22]/80 rounded-full overflow-hidden">
                  <div className="h-full bg-[#f59e0b] w-[92.5%]"></div>
                </div>
              </div>
            </div>

            <p className="text-xs text-[#949ca8] leading-relaxed pt-2">
              The 8.4% left-leg favorability ratio in CCTV Frame #04928 matches physical therapy records on file for Marcus Vance.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
