
import React, { useState, useRef, useEffect } from 'react';
import { InventoryItem, ChatMessage } from '../types';
import { chatWithInventoryBot, getInventoryInsights } from '../services/geminiService';
import { Send, Bot, User, Sparkles, Loader2, BarChart3 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AIAssistantProps { items: InventoryItem[]; }

const AIAssistant: React.FC<AIAssistantProps> = ({ items }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: '1', role: 'model', text: 'Power Stock Neural Agent active. I have full context of your inventory. How may I assist your operations today?', timestamp: new Date() }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    const reply = await chatWithInventoryBot(input, items);
    setMessages(prev => [...prev, { id: (Date.now()+1).toString(), role: 'model', text: reply, timestamp: new Date() }]);
    setLoading(false);
  };

  return (
    <div className="h-full flex flex-col luxury-card overflow-hidden">
      <div className="p-6 border-b border-slate-100 bg-white flex justify-between items-center flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center luxury-shadow">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-slate-900 uppercase tracking-tight text-sm">Command AI</h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Neural Logistics Hub</p>
          </div>
        </div>
        <button 
          onClick={async () => { setLoading(true); const insight = await getInventoryInsights(items); setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: insight, timestamp: new Date() }]); setLoading(false); }} 
          className="text-[10px] font-black uppercase tracking-widest bg-white border border-slate-200 px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-50 transition-all flex items-center gap-2 luxury-shadow"
        >
          <BarChart3 className="w-3.5 h-3.5" /> Intelligence Report
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/30 custom-scrollbar">
        {messages.map(m => (
          <div key={m.id} className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 luxury-shadow ${m.role === 'user' ? 'bg-slate-900 text-white' : 'bg-white text-indigo-600 border border-indigo-100'}`}>{m.role === 'user' ? <User size={18} /> : <Bot size={18} />}</div>
            <div className={`max-w-[80%] rounded-2xl px-5 py-4 text-sm luxury-shadow ${m.role === 'user' ? 'bg-slate-900 text-white rounded-tr-none' : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none prose prose-sm prose-slate max-w-none shadow-sm font-medium'}`}>
              <ReactMarkdown>{m.text}</ReactMarkdown>
            </div>
          </div>
        ))}
        {loading && <div className="flex items-center gap-3 text-slate-400 text-[10px] font-bold uppercase tracking-widest"><Loader2 className="animate-spin w-3 h-3" /> Processing Request...</div>}
        <div ref={endRef} />
      </div>
      <form onSubmit={e => { e.preventDefault(); handleSend(); }} className="p-6 bg-white border-t border-slate-100 flex gap-3 flex-shrink-0">
        <input 
          type="text" 
          value={input} 
          onChange={e => setInput(e.target.value)} 
          placeholder="Enter command (e.g. List low stock items or write a restocking email)..." 
          className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 outline-none focus:ring-2 focus:ring-indigo-500 font-semibold text-sm transition-all" 
        />
        <button type="submit" className="bg-slate-900 text-white p-4 rounded-2xl luxury-shadow hover:bg-slate-800 active:scale-95 transition-all"><Send size={20} /></button>
      </form>
    </div>
  );
};

export default AIAssistant;
