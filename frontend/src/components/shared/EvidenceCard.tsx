import React, { useState } from 'react';
import type { EvidenceItem } from '../../types/forensic';
import { Hash, MapPin, User, Copy, Check } from 'lucide-react';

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

  const getTagColor = (type: string) => {
    switch (type) {
      case 'BALLISTICS': return 'text-[#f59e0b] bg-[#f59e0b]/10 border-[#f59e0b]/20';
      case 'DIGITAL': return 'text-[#00daf3] bg-[#00daf3]/10 border-[#00daf3]/20';
      case 'BIOMETRIC': return 'text-[#10b981] bg-[#10b981]/10 border-[#10b981]/20';
      default: return 'text-[#949ca8] bg-[#1e222b] border-[#232732]';
    }
  };

  return (
    <div
      onClick={onClick}
      className={`group relative cursor-pointer rounded-xl p-4 transition-all duration-200 border bg-[#121418]/60 backdrop-blur-md shadow-lg hover:bg-[#181b22]/80 ${
        isSelected 
          ? 'border-[#00daf3] shadow-[0_0_25px_rgba(0,218,243,0.25)] ring-1 ring-[#00daf3]' 
          : 'border-white/10 hover:border-[#00daf3]/40'
      }`}
    >
      {/* Header: Tag + Category */}
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-[11px] font-mono text-[#949ca8]">
          {item.tagNumber}
        </span>
        <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border ${getTagColor(item.type)}`}>
          {item.type}
        </span>
      </div>

      {/* Title */}
      <h3 className="font-semibold text-sm text-[#f0f2f5] mb-1.5 leading-snug group-hover:text-[#00daf3] transition-colors">
        {item.title}
      </h3>

      {/* Description */}
      <p className="text-xs text-[#949ca8] line-clamp-2 mb-3 leading-relaxed">
        {item.description}
      </p>

      {/* Image if available */}
      {item.imageSrc && (
        <div className="mb-3 h-32 w-full overflow-hidden rounded-lg border border-[#232732] bg-[#0a0b0d]">
          <img 
            src={item.imageSrc} 
            alt={item.title} 
            className="w-full h-full object-cover grayscale opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300" 
          />
        </div>
      )}

      {/* Metadata */}
      <div className="space-y-1 text-[11px] text-[#626a78] border-t border-[#1e222b] pt-2.5">
        <div className="flex items-center space-x-1.5 truncate">
          <MapPin className="w-3 h-3 text-[#949ca8] shrink-0" />
          <span className="truncate text-[#949ca8]">{item.location}</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <User className="w-3 h-3 text-[#949ca8] shrink-0" />
          <span className="truncate text-[#949ca8]">{item.collector}</span>
        </div>
      </div>

      {/* SHA-256 Bitstream Hash */}
      <div className="mt-2.5 pt-2 border-t border-[#1e222b] flex items-center justify-between text-[10px] font-mono text-[#626a78]">
        <div className="flex items-center space-x-1">
          <Hash className="w-3 h-3 text-[#00daf3]" />
          <span className="text-[#00daf3] tracking-tight truncate max-w-[150px]">{item.hash}</span>
        </div>
        <button 
          onClick={handleCopy}
          className="p-1 hover:bg-[#1e222b] rounded text-[#949ca8] hover:text-[#f0f2f5] transition-colors"
          title="Copy Hash"
        >
          {copied ? <Check className="w-3 h-3 text-[#10b981]" /> : <Copy className="w-3 h-3" />}
        </button>
      </div>
    </div>
  );
};
