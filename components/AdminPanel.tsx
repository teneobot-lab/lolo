
import React, { useState } from 'react';
import { User, AppSettings } from '../types';
import { Database, FileSpreadsheet, Save, Wifi, CheckCircle2 } from 'lucide-react';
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
  const [temp, setTemp] = useState(settings);
  const [saved, setSaved] = useState(false);
  const [testMsg, setTestMsg] = useState('');

  const handleSave = () => { onUpdateSettings(temp); setSaved(true); setTimeout(() => setSaved(false), 2000); };
  const handleTest = async () => { setTestMsg('Testing...'); const r = await checkServerConnection(temp.vpsApiUrl); setTestMsg(r.message); };

  return (
    <div className="max-w-4xl space-y-8 animate-in fade-in duration-300">
      <div className="bg-white p-8 rounded-2xl border shadow-sm space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2"><Database className="text-blue-500" /> VPS Backend Config</h2>
        <div className="space-y-4">
          <div><label className="text-xs font-bold text-slate-400 uppercase block mb-2">Backend API URL</label><div className="flex gap-2"><input className="flex-1 bg-slate-50 border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500" value={temp.vpsApiUrl} onChange={e => setTemp({...temp, vpsApiUrl: e.target.value})} /><button onClick={handleTest} className="px-6 bg-slate-800 text-white rounded-xl text-sm font-bold flex items-center gap-2"><Wifi size={16} /> Test</button></div></div>
          {testMsg && <p className="text-xs font-bold text-slate-500 italic">{testMsg}</p>}
        </div>
        <div className="pt-6 border-t flex items-center gap-4"><button onClick={handleSave} className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2"><Save size={18} /> Save Settings</button>{saved && <span className="text-emerald-600 text-sm font-bold animate-pulse"><CheckCircle2 className="inline mr-1" /> Settings Saved</span>}</div>
      </div>
      <div className="bg-emerald-50 p-8 rounded-2xl border border-emerald-100 flex items-center justify-between">
        <div><h3 className="text-lg font-bold text-emerald-800">Google Sheets Integration</h3><p className="text-sm text-emerald-600 mt-1">Force full synchronization to Google Sheets backup.</p></div>
        <button onClick={onFullSyncToSheets} className="bg-emerald-600 text-white px-8 py-4 rounded-xl font-bold shadow-lg flex items-center gap-2 hover:bg-emerald-700 transition-all"><FileSpreadsheet /> SYNC NOW</button>
      </div>
    </div>
  );
};

export default AdminPanel;
