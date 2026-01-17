
import React, { useState, useEffect } from 'react';
import { User, AppSettings } from '../types';
import { Database, FileSpreadsheet, Save, Wifi, CheckCircle2, AlertCircle, RefreshCw, Clock, ExternalLink, ShieldCheck } from 'lucide-react';
import { checkServerConnection } from '../services/api';

interface AdminPanelProps {
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  users: User[];
  onAddUser: (u: User) => void;
  onUpdateUser: (u: User) => void;
  onDeleteUser: (id: string) => void;
  onFullSyncToSheets?: () => Promise<boolean>;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ settings, onUpdateSettings, onFullSyncToSheets }) => {
  const [temp, setTemp] = useState<AppSettings>(settings);
  const [saved, setSaved] = useState(false);
  const [vpsStatus, setVpsStatus] = useState<{ testing: boolean; message: string; success: boolean | null }>({ testing: false, message: '', success: null });
  const [gasStatus, setGasStatus] = useState<{ testing: boolean; message: string; success: boolean | null }>({ testing: false, message: '', success: null });
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    setTemp(settings);
  }, [settings]);

  const handleSave = () => { 
    onUpdateSettings(temp); 
    setSaved(true); 
    setTimeout(() => setSaved(false), 2000); 
  };

  const testVps = async () => {
    setVpsStatus({ ...vpsStatus, testing: true, message: 'Testing connection...' });
    const r = await checkServerConnection(temp.vpsApiUrl);
    setVpsStatus({ testing: false, message: r.message, success: r.online });
  };

  const testGas = async () => {
    setGasStatus({ ...gasStatus, testing: true, message: 'Testing connection...' });
    const r = await checkServerConnection(temp.viteGasUrl);
    setGasStatus({ testing: false, message: r.message, success: r.online });
  };

  const handleManualSync = async () => {
    if (!onFullSyncToSheets) return;
    setIsSyncing(true);
    try {
      await onFullSyncToSheets();
    } finally {
      setIsSyncing(false);
    }
  };

  // Fixed children prop error by making it optional in the type definition
  const ConfigCard = ({ title, icon: Icon, children, footer }: { title: string, icon: any, children?: React.ReactNode, footer?: React.ReactNode }) => (
    <div className="luxury-card overflow-hidden">
      <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white rounded-lg luxury-shadow">
            <Icon className="w-5 h-5 text-slate-900" />
          </div>
          <h3 className="font-black text-slate-900 uppercase tracking-tight text-sm">{title}</h3>
        </div>
      </div>
      <div className="p-8 space-y-6">
        {children}
      </div>
      {footer && <div className="px-8 py-6 bg-slate-50/50 border-t border-slate-100">{footer}</div>}
    </div>
  );

  return (
    <div className="max-w-5xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* VPS CONFIGURATION */}
        <ConfigCard title="Database Server (VPS)" icon={Database}>
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Backend API Endpoint</label>
              <div className="flex gap-2">
                <input 
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-500 transition-all" 
                  value={temp.vpsApiUrl} 
                  onChange={e => setTemp({...temp, vpsApiUrl: e.target.value})} 
                  placeholder="http://your-vps-ip:3000"
                />
                <button 
                  onClick={testVps} 
                  disabled={vpsStatus.testing}
                  className="px-4 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50"
                >
                  {vpsStatus.testing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wifi className="w-4 h-4" />}
                  Test
                </button>
              </div>
            </div>
            {vpsStatus.message && (
              <div className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-tight p-3 rounded-lg border ${vpsStatus.success ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
                {vpsStatus.success ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                {vpsStatus.message}
              </div>
            )}
          </div>
        </ConfigCard>

        {/* GOOGLE SHEETS CONFIGURATION */}
        <ConfigCard title="Cloud Persistence (GAS)" icon={FileSpreadsheet}>
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Apps Script URL</label>
              <div className="flex gap-2">
                <input 
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono outline-none focus:ring-2 focus:ring-emerald-500 transition-all" 
                  value={temp.viteGasUrl} 
                  onChange={e => setTemp({...temp, viteGasUrl: e.target.value})} 
                  placeholder="https://script.google.com/..."
                />
                <button 
                  onClick={testGas} 
                  disabled={gasStatus.testing}
                  className="px-4 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50"
                >
                  {gasStatus.testing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wifi className="w-4 h-4" />}
                  Test
                </button>
              </div>
            </div>
            {gasStatus.message && (
              <div className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-tight p-3 rounded-lg border ${gasStatus.success ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
                {gasStatus.success ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                {gasStatus.message}
              </div>
            )}
          </div>
        </ConfigCard>
      </div>

      {/* SYNC ACTIONS */}
      <div className="luxury-card p-10 bg-indigo-900 text-white border-0 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px] transition-transform duration-1000 group-hover:scale-150"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/20 border border-indigo-400/30 rounded-full">
              <ShieldCheck className="w-4 h-4 text-indigo-300" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-200">Global Data Integrity</span>
            </div>
            <div>
              <h3 className="text-3xl font-black tracking-tight leading-none mb-2 uppercase">Google Sheets Synchronization</h3>
              <p className="text-indigo-200 text-sm font-medium opacity-80 max-w-md">Force an immediate full-state synchronization to your Google Spreadsheet backup repository. This will overwrite the target sheet with current local state.</p>
            </div>
            {settings.lastSheetSync && (
              <div className="flex items-center justify-center md:justify-start gap-2 text-indigo-300/60 text-[10px] font-black uppercase tracking-widest">
                <Clock className="w-3.5 h-3.5" />
                Last Verified Sync: {new Date(settings.lastSheetSync).toLocaleString()}
              </div>
            )}
          </div>
          <button 
            onClick={handleManualSync} 
            disabled={isSyncing || !temp.viteGasUrl.includes('script.google.com')}
            className="w-full md:w-auto bg-white text-indigo-900 px-12 py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-indigo-950/20 hover:bg-indigo-50 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSyncing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
            {isSyncing ? 'Syncing...' : 'Initialize Sync'}
          </button>
        </div>
      </div>

      {/* FOOTER ACTIONS */}
      <div className="flex items-center justify-between luxury-card p-6 bg-white">
        <div className="flex items-center gap-3 text-slate-400 text-xs font-bold uppercase tracking-widest">
          <AlertCircle className="w-4 h-4" />
          Settings are locally cached until persistence.
        </div>
        <div className="flex items-center gap-4">
          {saved && (
            <span className="text-emerald-600 text-[10px] font-black uppercase tracking-widest animate-pulse flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> System Updated
            </span>
          )}
          <button 
            onClick={handleSave} 
            className="bg-slate-900 text-white px-10 py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg hover:bg-slate-800 transition-all active:scale-95 flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> Commit Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
