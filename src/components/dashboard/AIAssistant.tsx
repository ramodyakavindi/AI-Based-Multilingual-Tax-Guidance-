import { useState, useRef, useEffect } from 'react';
import { Send, Mic, Paperclip, Sparkles, Bot, User, RefreshCw, Clock } from 'lucide-react';

interface Message {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  time: string;
}

const suggestions = [
  'What tax reliefs am I eligible for?',
  'How do I calculate income tax?',
  'What is APIT?',
  'When is the tax filing deadline?',
  'What is the personal relief threshold?',
  'How are rental income taxes calculated?',
];

const botResponses: Record<string, string> = {
  default: `I'm your AI Tax Assistant for Sri Lanka's personal income tax system. I can help you understand tax laws, calculate estimates, and identify eligible reliefs.

**How can I assist you today?** You can ask me about:
- Income tax calculation
- Available tax reliefs and deductions
- APIT (Advance Personal Income Tax)
- Filing deadlines and procedures
- Tax obligations for different income types`,

  apit: `**APIT (Advance Personal Income Tax)** is a tax mechanism in Sri Lanka where employers deduct tax at source from employee salaries on behalf of the Inland Revenue Department.

**Key points:**
- Applied to employment income
- Calculated monthly based on annual income projection
- Rates: 6%, 12%, 18%, 24%, 30%, 36% based on income slab
- Employers must remit by the 15th of the following month

**Tax-free threshold:** The first Rs. 1,800,000 (Rs. 150,000/month) is tax-free.`,

  relief: `**Tax Reliefs Available in Sri Lanka (Y/A 2024/25):**

1. **Personal Relief** – Rs. 3,600,000 per annum (base exemption)
2. **Life Insurance Premiums** – Up to Rs. 100,000
3. **Rent Relief** – Up to Rs. 180,000 (if paying rent)
4. **Medical Expenses** – Qualifying expenses for self/dependents
5. **Educational Expenses** – For children's education
6. **Donations** – To approved charities (limited to 1/3 of assessable income)
7. **Interest on Housing Loans** – Qualifying home loan interest

I recommend using our **Tax Relief Calculator** to estimate your specific savings.`,

  calculate: `**How to Calculate Your Income Tax:**

**Step 1 – Determine Total Income:**
Add: Salary + Business Income + Rental Income + Other Sources

**Step 2 – Apply Personal Relief:**
Deduct Rs. 3,600,000 (personal exemption)

**Step 3 – Apply Tax Slabs (2024/25):**
| Taxable Income | Rate |
|---|---|
| Up to Rs. 500,000 | 6% |
| Next Rs. 500,000 | 12% |
| Next Rs. 500,000 | 18% |
| Next Rs. 500,000 | 24% |
| Next Rs. 500,000 | 30% |
| Above Rs. 3,000,000 | 36% |

**Use our Tax Calculator** for an accurate personalized estimate!`,
};

function getResponse(query: string): string {
  const q = query.toLowerCase();
  if (q.includes('apit') || q.includes('advance personal')) return botResponses.apit;
  if (q.includes('relief') || q.includes('deduction') || q.includes('eligible')) return botResponses.relief;
  if (q.includes('calculat') || q.includes('how') && q.includes('tax')) return botResponses.calculate;
  return botResponses.default;
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-3 animate-fade-in">
      <div className="w-8 h-8 bg-[#005BAC] rounded-full flex items-center justify-center flex-shrink-0">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="bg-white border border-slate-100 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
        <div className="flex gap-1.5 items-center h-4">
          <div className="w-2 h-2 bg-slate-400 rounded-full typing-dot" />
          <div className="w-2 h-2 bg-slate-400 rounded-full typing-dot" />
          <div className="w-2 h-2 bg-slate-400 rounded-full typing-dot" />
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex items-end gap-3 animate-fade-in ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isUser ? 'bg-[#F59E0B]' : 'bg-[#005BAC]'}`}>
        {isUser ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
      </div>
      <div className={`max-w-[75%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={`px-4 py-3 rounded-2xl shadow-sm text-sm font-inter leading-relaxed whitespace-pre-line ${
          isUser
            ? 'bg-[#005BAC] text-white rounded-br-md'
            : 'bg-white border border-slate-100 text-slate-700 rounded-bl-md'
        }`}>
          {msg.content}
        </div>
        <div className={`flex items-center gap-1 text-[10px] text-slate-400 font-inter px-1 ${isUser ? 'flex-row-reverse' : ''}`}>
          <Clock className="w-3 h-3" />
          {msg.time}
        </div>
      </div>
    </div>
  );
}

let msgId = 0;

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: ++msgId,
      role: 'assistant',
      content: botResponses.default,
      time: 'Now',
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  async function sendMessage(text: string) {
    if (!text.trim() || isTyping) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setMessages(m => [...m, { id: ++msgId, role: 'user', content: text, time: now }]);
    setInput('');
    setIsTyping(true);

    await new Promise(r => setTimeout(r, 1200 + Math.random() * 800));

    setIsTyping(false);
    setMessages(m => [...m, {
      id: ++msgId,
      role: 'assistant',
      content: getResponse(text),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }]);
  }

  function handleReset() {
    setMessages([{ id: ++msgId, role: 'assistant', content: botResponses.default, time: 'Now' }]);
  }

  return (
    <div className="h-full flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex-shrink-0 px-4 lg:px-6 py-4 bg-white border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#005BAC] rounded-xl flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-poppins font-bold text-slate-800 text-base">AI Tax Assistant</h2>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 bg-green-400 rounded-full" />
              <p className="font-inter text-xs text-slate-500">Online &bull; Powered by NLP</p>
            </div>
          </div>
        </div>
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-700 text-sm font-inter px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          New Chat
        </button>
      </div>

      {/* Suggested questions (when only 1 message) */}
      {messages.length === 1 && (
        <div className="flex-shrink-0 px-4 lg:px-6 py-4 bg-[#F8FAFC] border-b border-slate-100">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-[#F59E0B]" />
            <p className="font-inter text-xs font-medium text-slate-500">Suggested Questions</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {suggestions.map(s => (
              <button
                key={s}
                onClick={() => sendMessage(s)}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-inter text-slate-600 hover:border-[#005BAC] hover:text-[#005BAC] hover:bg-[#005BAC]/5 transition-all"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-4 lg:px-6 py-6 space-y-5">
        {messages.map(msg => <MessageBubble key={msg.id} msg={msg} />)}
        {isTyping && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="flex-shrink-0 px-4 lg:px-6 py-4 bg-white border-t border-slate-100">
        {/* Quick suggestions row */}
        {messages.length > 1 && (
          <div className="flex gap-2 mb-3 overflow-x-auto scrollbar-thin pb-1">
            {suggestions.slice(0, 3).map(s => (
              <button
                key={s}
                onClick={() => sendMessage(s)}
                className="flex-shrink-0 px-3 py-1.5 bg-slate-100 rounded-full text-xs font-inter text-slate-600 hover:bg-[#005BAC]/10 hover:text-[#005BAC] transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-end gap-3">
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
              placeholder="Ask about income tax, reliefs, APIT..."
              rows={1}
              className="w-full px-4 py-3 pr-12 bg-slate-50 border border-slate-200 rounded-2xl font-inter text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:border-[#005BAC] focus:bg-white transition-colors resize-none"
              style={{ minHeight: '48px', maxHeight: '120px' }}
            />
          </div>
          <button
            title="Attach file"
            className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0"
          >
            <Paperclip className="w-4 h-4" />
          </button>
          <button
            title="Voice input"
            className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0"
          >
            <Mic className="w-4 h-4" />
          </button>
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isTyping}
            className="w-11 h-11 rounded-xl bg-[#005BAC] hover:bg-[#004d94] disabled:bg-slate-200 flex items-center justify-center text-white transition-all flex-shrink-0 shadow-md shadow-[#005BAC]/20 disabled:shadow-none"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-center text-slate-400 font-inter text-[10px] mt-2">
          AI responses are for guidance only. Consult a tax professional for official advice.
        </p>
      </div>
    </div>
  );
}
