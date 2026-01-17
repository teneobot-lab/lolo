
import React, { useState } from 'react';
import { User, AppSettings } from '../types';
import { Eye, EyeOff, LogIn, ShieldCheck, Database, Loader2, Sparkles } from 'lucide-react';
import { verifyPassword } from '../utils/security';

interface LoginPageProps {
  users: User[];
  onLogin: (user: User) => void;
  isLoadingData: boolean;
  settings?: AppSettings;
  onUpdateSettings?: (settings: AppSettings) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ users, onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    
    setTimeout(async () => {
      const found = users.find(u => u.username.toLowerCase() === username.trim().toLowerCase());
      if (found && await verifyPassword(password.trim(), found.password || '')) {
        onLogin(found);
      } else {
        setError('Invalid credentials. Access denied.');
      }
      setIsSubmitting(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#0F172A 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-500/5 rounded-full blur-[100px]"></div>
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px]"></div>

      <div className="bg-white border border-slate-200 p-12 rounded-[2.5rem] shadow-2xl w-full max-w-md relative z-10">
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-slate-900 rounded-2xl mx-auto flex items-center justify-center shadow-xl mb-6 transform -rotate-3">
            <ShieldCheck className="text-white w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 mb-2 tracking-tight uppercase">Power Inventory</h1>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">Authorized Access Only</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] block ml-1">Username</label>
            <input 
              required 
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-slate-900 font-semibold outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm" 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              placeholder="System ID"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] block ml-1">Access Token</label>
            <div className="relative">
              <input 
                required 
                type={showPass ? 'text' : 'password'} 
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-slate-900 font-semibold outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all shadow-sm" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600 transition-colors">
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          
          {error && (
            <div className="bg-rose-50 border border-rose-100 text-rose-500 text-[10px] font-black uppercase text-center py-3 rounded-xl tracking-widest animate-pulse">
              {error}
            </div>
          )}

          <button 
            disabled={isSubmitting}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-4 rounded-2xl shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="animate-spin w-5 h-5" /> : (
              <>
                <LogIn size={18} />
                <span className="uppercase tracking-widest text-xs">Verify Credentials</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-10 text-center flex flex-col items-center gap-4">
           <div className="h-[1px] w-full bg-slate-100"></div>
           <div className="text-[10px] text-slate-400 uppercase font-black tracking-widest flex items-center gap-2">
              <Database size={12} /> Root Default Access: <span className="text-slate-900 underline">admin / admin22</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
