import React, { useState, useRef, useEffect } from 'react';
import { useCase } from '../../context/CaseContext';
import { 
  X, 
  Send, 
  Terminal, 
  Sparkles 
} from 'lucide-react';

export const CopilotHUD: React.FC = () => {
  const { 
    copilotOpen, 
    setCopilotOpen, 
    copilotMessages, 
    sendCopilotQuery 
  } = useCase();

  const [inputVal, setInputVal] = useState<string>('');
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (copilotOpen) {
      scrollToBottom();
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

  const quickPrompts = [
    "Run Z3 SMT Alibi Verification on Suspect Marcus Vance",
    "Check 4th Amendment warrant compliance",
    "Synthesize prosecution argument"
  ];

  if (!copilotOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[440px] bg-[#0e1015]/80 backdrop-blur-2xl border-l border-white/10 shadow-2xl z-50 flex flex-col justify-between">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-[#121418]/80 backdrop-blur-md">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-lg bg-[#00daf3]/10 border border-[#00daf3]/30 flex items-center justify-center text-[#00daf3]">
            <Terminal className="w-3.5 h-3.5" />
          </div>
          <div>
            <h3 className="font-semibold text-xs text-[#f0f2f5]">Neuro-Symbolic Copilot</h3>
            <div className="text-[10px] text-[#949ca8]">SMT Prover + GraphRAG</div>
          </div>
        </div>

        <button
          onClick={() => setCopilotOpen(false)}
          className="p-1.5 rounded-lg hover:bg-[#1e222b] text-[#949ca8] hover:text-[#f0f2f5] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        {copilotMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'USER' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-xl p-3.5 text-xs leading-relaxed ${
                msg.sender === 'USER'
                  ? 'bg-[#00daf3] text-[#05282e] font-medium rounded-tr-none'
                  : 'bg-[#14171f] text-[#e2e4e9] border border-[#1e222b] rounded-tl-none space-y-2'
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.text}</div>
            </div>

            <span className="text-[10px] text-[#626a78] mt-1 px-1">
              {msg.timestamp}
            </span>
          </div>
        ))}

        {isThinking && (
          <div className="flex items-center space-x-2 text-xs text-[#00daf3] bg-[#14171f] border border-[#1e222b] p-3 rounded-xl max-w-[85%]">
            <Sparkles className="w-4 h-4 animate-spin" />
            <span>Formulating theorem proof...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Suggestions & Input Bar */}
      <div className="p-4 border-t border-[#1e222b] bg-[#121418] space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => {
                setIsThinking(true);
                sendCopilotQuery(prompt);
                setTimeout(() => setIsThinking(false), 700);
              }}
              className="text-[11px] px-2.5 py-1 rounded-md bg-[#181b22] text-[#949ca8] hover:text-[#00daf3] hover:bg-[#20242e] transition-all text-left truncate max-w-full"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center space-x-2">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Ask a question..."
            className="flex-1 bg-[#14171f] border border-[#232732] focus:border-[#00daf3] rounded-lg px-3 py-2 text-xs text-[#e2e4e9] placeholder-[#626a78] outline-none"
          />
          <button
            type="submit"
            disabled={!inputVal.trim() || isThinking}
            className="p-2 rounded-lg bg-[#00daf3] hover:bg-[#00daf3]/90 disabled:opacity-50 text-[#05282e] transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
