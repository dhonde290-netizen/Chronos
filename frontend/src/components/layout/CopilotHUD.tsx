import React, { useState, useRef, useEffect } from 'react';
import { useCase } from '../../context/CaseContext';
import { useAuth } from '../../context/AuthContext';
import { 
  X, 
  Send, 
  BrainCircuit, 
  RotateCcw, 
  Copy, 
  Check, 
  ShieldCheck, 
  User, 
  Zap, 
  Scale, 
  Activity, 
  CornerDownLeft 
} from 'lucide-react';

export const CopilotHUD: React.FC = () => {
  const { 
    copilotOpen, 
    setCopilotOpen, 
    copilotMessages, 
    sendCopilotQuery,
    clearCopilotMessages,
    metadata 
  } = useCase();
  const { user } = useAuth();

  const [inputVal, setInputVal] = useState<string>('');
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedHashId, setCopiedHashId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (copilotOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [copilotMessages, copilotOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim() || isThinking) return;
    setIsThinking(true);
    sendCopilotQuery(inputVal.trim());
    setInputVal('');
    setTimeout(() => setIsThinking(false), 700);
  };

  const handleQuickPrompt = (prompt: string) => {
    if (isThinking) return;
    setIsThinking(true);
    sendCopilotQuery(prompt);
    setTimeout(() => setIsThinking(false), 700);
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyHash = (id: string, hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHashId(id);
    setTimeout(() => setCopiedHashId(null), 2000);
  };

  const quickPrompts = [
    { label: "Z3 SMT Alibi Verification", query: "Run Z3 SMT Alibi Verification on Suspect Sameer Khan", icon: Zap },
    { label: "Sec 65B BSA & Warrant Audit", query: "Check Section 65B BSA & IT Act warrant compliance", icon: Scale },
    { label: "Synthesize Special Public Prosecutor Argument", query: "Synthesize Special Public Prosecutor argument", icon: ShieldCheck },
    { label: "Biometric Gait & 2D Pose Correlation", query: "Run Biometric Gait and CCTV skeleton pose analysis", icon: Activity },
  ];

  return (
    <>
      {/* Smooth Backdrop Overlay */}
      <div
        onClick={() => setCopilotOpen(false)}
        className={`fixed inset-0 top-16 bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 z-30 ${
          copilotOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Sliding HUD Drawer */}
      <div 
        aria-hidden={!copilotOpen}
        className={`fixed top-16 right-0 h-[calc(100vh-4rem)] w-full sm:w-[480px] md:w-[500px] copilot-hud-panel z-40 flex flex-col justify-between shadow-2xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          copilotOpen 
            ? 'translate-x-0 opacity-100 pointer-events-auto' 
            : 'translate-x-full opacity-0 pointer-events-none'
        }`}
      >
        {/* HUD Header */}
        <div className="p-4 copilot-hud-header flex items-center justify-between backdrop-blur-md">
          <div className="flex items-center space-x-3">
            {/* Futuristic Glowing Copilot AI Emblem */}
            <div className="relative group">
              <div className="w-10 h-10 rounded-xl copilot-badge-icon flex items-center justify-center transition-all duration-200 group-hover:scale-105">
                <BrainCircuit className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
              </div>
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-[14px] tracking-wide text-gray-900 dark:text-[#f0f2f5]">
                  Neuro-Symbolic Copilot
                </h3>
                <span className="flex items-center space-x-1 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>ONLINE</span>
                </span>
              </div>
              <div className="flex items-center space-x-2 text-[10px] font-mono tracking-wider mt-0.5">
                <span className="text-[#052659] dark:text-[#00daf3] font-semibold uppercase">SMT Prover + GraphRAG</span>
                <span className="text-gray-400 dark:text-gray-600">•</span>
                <span className="text-gray-500 dark:text-gray-400 truncate max-w-[140px]">{metadata?.caseId || 'Active Case'}</span>
              </div>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center space-x-1">
            <button
              onClick={clearCopilotMessages}
              title="Reset Conversation"
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:text-[#949ca8] dark:hover:text-[#f0f2f5] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCopilotOpen(false)}
              title="Close Copilot"
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:text-[#949ca8] dark:hover:text-[#f0f2f5] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages Thread */}
        <div className="flex-1 p-4 space-y-4 overflow-y-auto custom-scrollbar smooth-scroll">
          {copilotMessages.map((msg) => {
            const isUser = msg.sender === 'USER';

            return (
              <div
                key={msg.id}
                className={`flex flex-col group/msg animate-slide-up ${isUser ? 'items-end' : 'items-start'}`}
              >
              {/* Message Meta Header */}
              <div className={`flex items-center space-x-2 text-[11px] mb-1 px-1 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
                <div className={`flex items-center justify-center w-5 h-5 rounded-md ${
                  isUser 
                    ? 'bg-blue-600/10 text-blue-600 dark:bg-cyan-400/20 dark:text-cyan-300' 
                    : 'copilot-badge-icon'
                }`}>
                  {isUser ? <User className="w-3 h-3" /> : <BrainCircuit className="w-3 h-3" />}
                </div>

                <span className="font-semibold text-gray-700 dark:text-gray-300">
                  {isUser ? (user?.officer_id ? `Inv. ${user.officer_id}` : 'Lead Investigator') : 'CHRONOS AI'}
                </span>

                <span className="text-[10px] text-gray-400 dark:text-gray-500 font-mono">
                  {msg.timestamp}
                </span>

                {!isUser && (
                  <button
                    onClick={() => handleCopyMessage(msg.id, msg.text)}
                    className="opacity-0 group-hover/msg:opacity-100 transition-opacity p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                    title="Copy message"
                  >
                    {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  </button>
                )}
              </div>

              {/* Message Bubble Content */}
              <div
                className={`max-w-[88%] rounded-2xl p-3.5 text-xs leading-relaxed transition-all ${
                  isUser
                    ? 'copilot-msg-user rounded-tr-xs'
                    : 'copilot-msg-ai rounded-tl-xs space-y-2.5'
                }`}
              >
                <div className="whitespace-pre-wrap select-text font-sans">
                  {msg.text}
                </div>

                {/* Cryptographic Merkle Citation Card */}
                {!isUser && msg.hashRef && (
                  <div className="mt-2.5 pt-2 border-t border-black/5 dark:border-white/10 flex flex-wrap items-center justify-between gap-1.5 text-[10px]">
                    <button
                      type="button"
                      onClick={() => handleCopyHash(msg.id, msg.hashRef!)}
                      title="Click to copy SHA-256 block hash"
                      className="flex items-center space-x-1 copilot-citation-pill px-2 py-0.5 rounded font-mono hover:opacity-80 active:scale-95 transition-all cursor-pointer"
                    >
                      <ShieldCheck className="w-3 h-3 shrink-0" />
                      <span className="truncate max-w-[180px]">
                        {copiedHashId === msg.id ? '✓ Copied Hash!' : `Block SHA: ${msg.hashRef}`}
                      </span>
                    </button>

                    <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                      <Check className="w-3 h-3" />
                      <span>Court-Admissible</span>
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Reasoning / Thinking State */}
        {isThinking && (
          <div className="flex flex-col items-start animate-fade-in">
            <div className="flex items-center space-x-2 text-[11px] mb-1 px-1">
              <div className="w-5 h-5 rounded-md copilot-badge-icon flex items-center justify-center">
                <BrainCircuit className="w-3 h-3 animate-spin" />
              </div>
              <span className="font-semibold text-gray-700 dark:text-gray-300">CHRONOS AI</span>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 font-mono">Synthesizing...</span>
            </div>

            <div className="copilot-msg-ai rounded-2xl rounded-tl-xs p-3 max-w-[85%] flex items-center space-x-3">
              <div className="flex space-x-1">
                <div className="w-2 h-2 rounded-full bg-cyan-500 dark:bg-cyan-400 animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 rounded-full bg-cyan-500 dark:bg-cyan-400 animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 rounded-full bg-cyan-500 dark:bg-cyan-400 animate-bounce"></div>
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-300 font-medium">
                Traversing Knowledge Graph & SMT Theorem Prover...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts & Interactive Input Area */}
      <div className="p-4 copilot-hud-footer space-y-3">
        {/* Suggestion Chips */}
        <div>
          <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1.5 px-0.5">
            <span className="flex items-center space-x-1">
              <Zap className="w-3 h-3 text-[#052659] dark:text-[#00daf3]" />
              <span>Investigative Shortcuts</span>
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((item, i) => {
              const IconComp = item.icon;
              return (
                <button
                  key={i}
                  disabled={isThinking}
                  onClick={() => handleQuickPrompt(item.query)}
                  className="copilot-quick-chip text-[11px] font-medium px-2.5 py-1 rounded-lg flex items-center space-x-1.5 max-w-full truncate disabled:opacity-50"
                  title={item.query}
                >
                  <IconComp className="w-3 h-3 shrink-0 text-[#052659] dark:text-[#00daf3]" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSubmit} className="flex items-center space-x-2">
          <div className="flex-1 relative flex items-center rounded-xl copilot-input-container transition-all">
            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Ask Copilot or query case evidence..."
              disabled={isThinking}
              className="w-full bg-transparent px-3.5 py-2.5 text-xs text-gray-900 dark:text-[#e2e4e9] placeholder-gray-400 dark:placeholder-gray-500 outline-none pr-14"
            />
            <div className="absolute right-2.5 flex items-center space-x-1 text-[10px] text-gray-400 dark:text-gray-500 font-mono pointer-events-none">
              <CornerDownLeft className="w-3 h-3 opacity-60" />
            </div>
          </div>

          <button
            type="submit"
            disabled={!inputVal.trim() || isThinking}
            title="Send query"
            className="p-2.5 rounded-xl bg-gradient-to-r from-[#052659] to-[#021024] dark:from-[#00daf3] dark:to-[#00b5cc] text-white dark:text-[#05282e] hover:shadow-lg hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 disabled:shadow-none transition-all duration-150 flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
    </>
  );
};
