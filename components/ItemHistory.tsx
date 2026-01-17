
import React, { useMemo } from 'react';
import { Transaction, TableColumn } from '../types';
import { ArrowDownLeft, ArrowUpRight, History } from 'lucide-react';

interface ItemHistoryProps {
  transactions: Transaction[];
  columns: TableColumn[];
  onToggleColumn: (id: string) => void;
  items: any[];
}

const ItemHistory: React.FC<ItemHistoryProps> = ({ transactions }) => {
  const history = useMemo(() => {
    return transactions.flatMap(tx => tx.items.map(it => ({ ...it, type: tx.type, date: tx.date, txId: tx.id })))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions]);

  return (
    <div className="h-full flex flex-col gap-4">
      <div className="bg-white border rounded-xl flex-1 overflow-auto shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b">
            <tr><th className="px-6 py-4">Date</th><th className="px-6 py-4">Item</th><th className="px-6 py-4">Type</th><th className="px-6 py-4">Qty</th></tr>
          </thead>
          <tbody className="divide-y">
            {history.map((row, i) => (
              <tr key={i} className="hover:bg-slate-50">
                <td className="px-6 py-4 whitespace-nowrap">{row.date}</td>
                <td className="px-6 py-4 font-medium">{row.itemName}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${row.type === 'IN' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                    {row.type === 'IN' ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />} {row.type}
                  </span>
                </td>
                <td className="px-6 py-4 font-mono">{row.quantityInput} {row.selectedUnit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ItemHistory;
