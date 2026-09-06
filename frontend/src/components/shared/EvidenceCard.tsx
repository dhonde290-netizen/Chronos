import React, { useState } from 'react';
import type { EvidenceItem } from '../../types/forensic';
import { Hash, MapPin, User, Copy, Check, AlertTriangle, Clock, ShieldCheck } from 'lucide-react';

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
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(item.hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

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
          badge: 'text-[#949ca8] bg-[#1e222b] border-[#232732]',
          bar: 'bg-[#949ca8]',
          glow: 'hover:border-[#00daf3]/30',
        };
    }
  };

  const typeConfig = getTypeConfig(item.type);

  // Compact hash: first 10 chars + ellipsis + last 6 chars
  const compactHash = item.hash.length > 20
    ? `${item.hash.slice(0, 10)}...${item.hash.slice(-6)}`
    : item.hash;

  return (
    <div
      onClick={onClick}
      className={`group relative cursor-pointer rounded-xl transition-all duration-200 border bg-[#121418]/60 backdrop-blur-md shadow-lg overflow-hidden ${typeConfig.glow} ${
        isSelected
          ? 'border-[#00daf3]/60 shadow-[0_0_25px_rgba(0,218,243,0.18)] bg-[#121418]/80'
          : 'border-white/10 hover:bg-[#181b22]/80'
      }`}
    >
      {/* Selected-state left accent strip */}
      {isSelected && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#00daf3] shadow-[0_0_10px_#00daf3] z-10" />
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

      <div className="p-4">
        {/* Header: Tag + Category badge */}
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[11px] font-mono text-[#626a78] tracking-wider">
            {item.tagNumber}
          </span>
          <div className="flex items-center space-x-1.5">
            {item.status === 'COURT_ADMISSIBLE' && (
              <span title="Court Admissible">
                <ShieldCheck className="w-3 h-3 text-[#10b981]" />
              </span>
            )}
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border tracking-wider ${typeConfig.badge}`}>
              {item.type}
            </span>
          </div>
        </div>

        {/* Title */}
        <h3 className={`font-bold text-sm mb-1.5 leading-snug transition-colors ${
          isSelected ? 'text-[#00daf3]' : 'text-[#f0f2f5] group-hover:text-[#e2e4e9]'
        }`}>
          {item.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-[#949ca8] line-clamp-2 mb-3 leading-relaxed">
          {item.description}
        </p>

        {/* Confidence Score Bar */}
        {item.confidenceScore !== undefined && (
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[9px] font-mono text-[#626a78] tracking-widest uppercase">Forensic Confidence</span>
              <span className={`text-[10px] font-mono font-bold ${
                item.confidenceScore >= 95 ? 'text-[#10b981]' : item.confidenceScore >= 80 ? 'text-[#00daf3]' : 'text-[#f59e0b]'
              }`}>
                {item.confidenceScore}%
              </span>
            </div>
            <div className="w-full h-1 bg-[#1e222b] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${typeConfig.bar}`}
                style={{ width: `${item.confidenceScore}%`, opacity: 0.8 }}
              />
            </div>
          </div>
        )}

        {/* Image if available */}
        {item.imageSrc && (
          <div className="mb-3 h-28 w-full overflow-hidden rounded-lg border border-[#232732] bg-[#0a0b0d] relative">
            <img
              src={item.imageSrc}
              alt={item.title}
              className="w-full h-full object-cover grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0b0d]/60 to-transparent pointer-events-none" />
          </div>
        )}

        {/* Tags micro-chips */}
        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#1a1d24] border border-white/5 text-[#626a78] tracking-wider"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Metadata: location + collector + timestamp */}
        <div className="space-y-1 text-[11px] border-t border-[#1e222b] pt-2.5">
          <div className="flex items-center space-x-1.5 truncate">
            <MapPin className="w-3 h-3 text-[#626a78] shrink-0" />
            <span className="truncate text-[#949ca8]">{item.location}</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <User className="w-3 h-3 text-[#626a78] shrink-0" />
            <span className="truncate text-[#949ca8]">{item.collector}</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <Clock className="w-3 h-3 text-[#626a78] shrink-0" />
            <span className="truncate text-[#626a78] font-mono">{item.timestamp}</span>
          </div>
        </div>

        {/* SHA-256 Hash Footer */}
        <div className="mt-2.5 pt-2 border-t border-[#1e222b] flex items-center justify-between text-[10px] font-mono">
          <div className="flex items-center space-x-1.5 min-w-0">
            <Hash className="w-3 h-3 text-[#00daf3] shrink-0" />
            <span className="text-[#00daf3] tracking-tight truncate" title={item.hash}>
              {compactHash}
            </span>
          </div>
          <button
            onClick={handleCopy}
            className="p-1 hover:bg-[#1e222b] rounded text-[#626a78] hover:text-[#f0f2f5] transition-colors shrink-0 ml-2"
            title="Copy Full Hash"
          >
            {copied ? <Check className="w-3 h-3 text-[#10b981]" /> : <Copy className="w-3 h-3" />}
          </button>
        </div>
      </div>
    </div>
  );
};
