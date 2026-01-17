
import React, { useState } from 'react';
import { RejectItem, RejectLog, UserRole, TableColumn } from '../types';
import { History, ClipboardCheck, AlertTriangle } from 'lucide-react';

interface RejectManagerProps {
  rejectMasterData: RejectItem[];
  rejectLogs: RejectLog[];
  onProcessReject: (log: RejectLog) => void;
  onUpdateRejectLog: (log: RejectLog) => void;
  onDeleteRejectLog: (id: string) => void;
  onUpdateRejectMaster: (newList: RejectItem[]) => void;
  userRole: UserRole;
  columns: TableColumn[];
  onToggleColumn: (id: string) => void;
}

const RejectManager: React.FC<RejectManagerProps> = ({ rejectLogs }) => {
  const [active, setActive] = useState<'new' | 'history'>('history');

  return (
    <div className="space-y-6 flex flex-col h-full overflow-hidden">
      <div className="flex gap-4 border-b">
        <button onClick={() => setActive('history')} className={`pb-2 px-4 font-bold ${active === 'history' ? 'border-b-2 border-rose-600 text-rose-600' : 'text-slate-500'}`}><History size={16} className="inline mr-2" /> Reject History</button>
      </div>
      <div className="bg-white border rounded-xl flex-1 overflow-auto shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b">
            <tr><th className="px-6 py-4">Date</th><th className="px-6 py-4">Items</th><th className="px-6 py-4">Notes</th></tr>
          </thead>
          <tbody className="divide-y">
            {rejectLogs.length > 0 ? rejectLogs.map(log => (
              <tr key={log.id} className="hover:bg-slate-50">
                <td className="px-6 py-4">{log.date}</td>
                <td className="px-6 py-4">{log.items.length} records</td>
                <td className="px-6 py-4 text-slate-500">{log.notes || '-'}</td>
              </tr>
            )) : (
              <tr><td colSpan={3} className="px-6 py-12 text-center text-slate-300 italic">No reject logs found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RejectManager;
