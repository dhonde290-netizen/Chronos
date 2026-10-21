import React from 'react';
import type { EvidenceItem } from '../../types/forensic';
import { AlertTriangle, ShieldCheck } from 'lucide-react';

interface EvidenceCardProps {
  item: EvidenceItem;
  isSelected?: boolean;
  onClick?: () => void;
  styleMode?: string;
}

export const EvidenceCard: React.FC<EvidenceCardProps> = ({
  item,
  isSelected,
  onClick
}) => {
  const getTypeConfig = (type: string) => {
    switch (type) {
      case 'BALLISTICS':
        return {
          badge: 'text-[#f59e0b] bg-[#f59e0b]/10 border-[#f59e0b]/20',
          bar: 'bg-[#f59e0b]',
          glow: 'hover:shadow-[0_0_20px_rgba(245,158,11,0.12)] hover:border-[#f59e0b]/40',
        };
      case 'DIGITAL':
        return {
          badge: 'text-[#00daf3] bg-[#00daf3]/10 border-[#00daf3]/20',
          bar: 'bg-[#00daf3]',
          glow: 'hover:shadow-[0_0_20px_rgba(0,218,243,0.12)] hover:border-[#00daf3]/40',
        };
      case 'BIOMETRIC':
        return {
          badge: 'text-[#10b981] bg-[#10b981]/10 border-[#10b981]/20',
          bar: 'bg-[#10b981]',
          glow: 'hover:shadow-[0_0_20px_rgba(16,185,129,0.12)] hover:border-[#10b981]/40',
        };
      default:
        return {
          badge: 'text-[var(--theme-text-muted)] bg-[var(--theme-bg-elevated)] border-[var(--theme-border-grid)]',
          bar: 'bg-[var(--theme-text-muted)]',
          glow: 'hover:border-[#00daf3]/30',
        };
    }
  };

  const typeConfig = getTypeConfig(item.type);
  const isVideoMedia = item.imageSrc && (
    item.imageSrc.startsWith('blob:') || 
    item.imageSrc.startsWith('data:video') || 
    item.imageSrc.endsWith('.mp4') ||
    item.tags?.some(t => t.toUpperCase().includes('CCTV') || t.toUpperCase().includes('VIDEO'))
  );

  return (
    <div
      onClick={onClick}
      className={`evidence-card group relative cursor-pointer rounded-2xl transition-all duration-300 ease-out border backdrop-blur-md shadow-lg overflow-hidden hover-lift active:scale-[0.99] ${typeConfig.glow} ${
        isSelected
          ? 'evidence-card-selected'
          : 'evidence-card-idle'
      }`}
    >
      {/* Selected-state left accent strip */}
      {isSelected && (
        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#00daf3] shadow-[0_0_12px_#00daf3] z-10" />
      )}

      {/* Alibi Violation top-strip */}
      {item.alibiViolation && (
        <div className="flex items-center space-x-2 px-4 py-1.5 bg-[#ef4444]/10 border-b border-[#ef4444]/25">
          <AlertTriangle className="w-3 h-3 text-[#ef4444] shrink-0" />
          <span className="text-[9px] font-mono font-bold tracking-widest text-[#ef4444] uppercase">
            SMT Solver: Alibi Contradiction
          </span>
        </div>
      )}

      <div className="p-4 sm:p-5">
        {/* Header: Tag + Category badge */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-mono text-[var(--theme-text-dim)] tracking-wider font-semibold">
            {item.tagNumber}
          </span>
          <div className="flex items-center space-x-1.5">
            {item.status === 'COURT_ADMISSIBLE' && (
              <span title="Court Admissible">
                <ShieldCheck className="w-3.5 h-3.5 text-[#10b981]" />
              </span>
            )}
            <span className={`text-[9px] font-mono font-bold px-2.5 py-0.5 rounded-full border tracking-wider ${typeConfig.badge}`}>
              {item.type}
            </span>
          </div>
        </div>

        {/* Title */}
        <h3 className={`font-bold text-sm mb-1.5 leading-snug transition-colors ${
          isSelected ? 'text-[#00daf3]' : 'text-[var(--theme-text-primary)] group-hover:text-[#00daf3]'
        }`}>
          {item.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-[var(--theme-text-muted)] line-clamp-2 mb-3 leading-relaxed">
          {item.description}
        </p>

        {/* Confidence Score Bar with Dashed Separator */}
        {item.confidenceScore !== undefined && (
          <div className="dashed-separator pt-2.5 mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[9px] font-mono text-[var(--theme-text-dim)] tracking-widest uppercase font-semibold">Forensic Confidence</span>
              <span className={`text-[10px] font-mono font-bold ${
                item.confidenceScore >= 95 ? 'text-[#10b981]' : item.confidenceScore >= 80 ? 'text-[#00daf3]' : 'text-[#f59e0b]'
              }`}>
                {item.confidenceScore}%
              </span>
            </div>
            <div className="w-full h-1.5 evidence-track-bar rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${typeConfig.bar}`}
                style={{ width: `${item.confidenceScore}%`, opacity: 0.8 }}
              />
            </div>
          </div>
        )}

        {/* Media (Video or Image) if available */}
        {item.imageSrc && (
          <div className="h-28 w-full overflow-hidden rounded-xl border border-[var(--theme-border-grid)] bg-[#0a0b0d] relative mb-2.5">
            {isVideoMedia && (item.imageSrc.startsWith('blob:') || item.imageSrc.startsWith('data:video') || item.imageSrc.endsWith('.mp4')) ? (
              <video
                src={item.imageSrc}
                muted
                loop
                playsInline
                onMouseOver={(e) => (e.currentTarget as HTMLVideoElement).play().catch(() => {})}
                onMouseOut={(e) => (e.currentTarget as HTMLVideoElement).pause()}
                className="w-full h-full object-cover opacity-75 group-hover:opacity-100 transition-all duration-300"
              />
            ) : (
              <img
                src={item.imageSrc}
                alt={item.title}
                className="w-full h-full object-cover grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0b0d]/60 to-transparent pointer-events-none" />
            {isVideoMedia && (
              <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/80 text-[8px] font-mono text-[#00daf3] border border-[#00daf3]/30 pointer-events-none">
                CCTV STREAM
              </div>
            )}
          </div>
        )}

        {/* Footer Pill Action (Matching Screenshot Pill Buttons) */}
        <div className="pt-2 flex items-center justify-between text-[10px] font-mono text-[var(--theme-text-dim)]">
          <span className="truncate max-w-[140px]">{item.location}</span>
          <span className="pill-chip px-2.5 py-0.5 text-[9px] font-bold text-[#00daf3] group-hover:bg-[#00daf3]/10 transition-colors">
            INSPECT →
          </span>
        </div>
      </div>
    </div>
  );
};
