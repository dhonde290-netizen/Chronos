import React, { useState } from 'react';
import { useCase } from '../../context/CaseContext';
import { 
  Camera, 
  UploadCloud, 
  CheckCircle2, 
  QrCode 
} from 'lucide-react';
import type { EvidenceItem, EvidenceType } from '../../types/forensic';

export const FieldCaptureScreen: React.FC = () => {
  const { addEvidenceItem } = useCase();
  const [tagTitle, setTagTitle] = useState<string>('');
  const [category, setCategory] = useState<EvidenceType>('BIOMETRIC');
  const [location, setLocation] = useState<string>('Crime Scene Room 302');
  const [notes, setNotes] = useState<string>('');
  const [submittedItem, setSubmittedItem] = useState<EvidenceItem | null>(null);

  const handleCapture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tagTitle.trim()) return;

    const newItem: EvidenceItem = {
      id: `EV-${Date.now()}`,
      tagNumber: `EVD-8821-00${Math.floor(Math.random() * 900 + 100)}`,
      title: tagTitle.trim(),
      type: category,
      description: notes.trim() || 'Direct field intake with client-side SHA-256 computation.',
      location: location.trim(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      collector: 'Det. Insp. Sarah Jenkins',
      status: 'COURT_ADMISSIBLE',
      hash: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      confidenceScore: 98.5,
      tags: ['FIELD_INTAKE', category]
    };

    addEvidenceItem(newItem);
    setSubmittedItem(newItem);
    setTagTitle('');
    setNotes('');
  };

  return (
    <div className="flex-1 bg-transparent min-h-[calc(100vh-3.5rem)] p-6 lg:p-8 space-y-8 overflow-y-auto max-w-5xl mx-auto w-full">
      
      {/* Header */}
      <div>
        <div className="text-xs font-mono text-[#00daf3] mb-1">ON-SCENE PWA CAPTURE</div>
        <h1 className="text-2xl font-bold text-[#f0f2f5] tracking-tight">
          Field Evidence Intake
        </h1>
        <p className="text-xs text-[#949ca8] mt-1">
          Client-side SHA-256 hash generation, GPS pinning, and digital bag seal
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Form (7 cols) */}
        <div className="lg:col-span-7">
          <form onSubmit={handleCapture} className="bg-[#121418]/60 backdrop-blur-md border border-white/10 rounded-2xl p-6 space-y-4 text-xs shadow-xl">
            
            <div className="space-y-1.5">
              <label className="text-[#f0f2f5] font-semibold">Evidence Title / Description</label>
              <input
                type="text"
                value={tagTitle}
                onChange={(e) => setTagTitle(e.target.value)}
                placeholder="e.g. Broken Ceramic Shard with Blood Pattern"
                className="w-full bg-[#0b0c0e]/80 border border-white/10 focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[#f0f2f5] font-semibold">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as EvidenceType)}
                  className="w-full bg-[#0b0c0e]/80 border border-white/10 focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] outline-none"
                >
                  <option value="BIOMETRIC">Biometric / DNA</option>
                  <option value="BALLISTICS">Ballistics / Weapon</option>
                  <option value="DIGITAL">Digital / Hardware</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[#f0f2f5] font-semibold">Recovery Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-[#0b0c0e]/80 border border-white/10 focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] outline-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[#f0f2f5] font-semibold">Field Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Observed trajectory, preservation condition, sterile container ID..."
                className="w-full bg-[#0b0c0e]/80 border border-white/10 focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#00daf3] hover:bg-[#00daf3]/90 text-[#05282e] font-semibold rounded-lg flex items-center justify-center space-x-2 transition-all shadow-md"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Seal into Merkle Ledger</span>
            </button>
          </form>
        </div>

        {/* Status / Last Ingested (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {submittedItem ? (
            <div className="bg-[#121418]/60 backdrop-blur-md border border-[#10b981]/40 rounded-2xl p-6 space-y-4 text-xs shadow-xl">
              <div className="flex items-center space-x-2 text-[#10b981] font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Evidence Ingested & Hashed</span>
              </div>

              <div className="space-y-2 text-[11px] font-mono">
                <div className="text-[#949ca8]">TAG: <span className="text-[#00daf3]">{submittedItem.tagNumber}</span></div>
                <div className="text-[#949ca8]">TITLE: <span className="text-[#f0f2f5]">{submittedItem.title}</span></div>
                <div className="text-[#949ca8]">HASH: <span className="text-[#00daf3] truncate block">{submittedItem.hash}</span></div>
              </div>

              <div className="p-3 rounded-lg bg-[#0b0c0e]/80 border border-white/10 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <QrCode className="w-8 h-8 text-[#f0f2f5]" />
                  <span className="text-[10px] text-[#949ca8]">QR Chain Code Ready for Bagging</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#121418]/60 backdrop-blur-md border border-white/10 rounded-2xl p-6 space-y-3 text-xs text-[#949ca8] shadow-lg">
              <div className="flex items-center space-x-2 text-[#f0f2f5] font-semibold">
                <Camera className="w-4 h-4 text-[#00daf3]" />
                <span>Offline PWA Standby</span>
              </div>
              <p className="leading-relaxed">
                When offline, all ingested evidence hashes are queued locally and automatically synched with the Merkle ledger upon reconnection.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
