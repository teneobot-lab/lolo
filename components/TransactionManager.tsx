
import React, { useState, useMemo } from 'react';
import { InventoryItem, Transaction, TransactionItemDetail, TransactionType, UserRole, TableColumn } from '../types';
import { generateId } from '../utils/storageUtils';
import { PlusCircle, MinusCircle, Trash2, Search, Package } from 'lucide-react';
import useDebounce from '../hooks/useDebounce';

interface TransactionManagerProps {
  inventory: InventoryItem[];
  transactions: Transaction[];
  onProcessTransaction: (transaction: Transaction) => void;
  onUpdateTransaction: (transaction: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  userRole: UserRole;
  columns: TableColumn[];
  onToggleColumn: (id: string) => void;
}

const TransactionManager: React.FC<TransactionManagerProps> = ({ inventory, transactions, onProcessTransaction, onDeleteTransaction, columns }) => {
  const [activeTab, setActiveTab] = useState<'new' | 'history'>('new');
  const [type, setType] = useState<TransactionType>('IN');
  const [cart, setCart] = useState<TransactionItemDetail[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [qty, setQty] = useState<number>(0);

  const filteredInventory = useMemo(() => {
    if (!debouncedSearch) return [];
    return inventory.filter(i => i.name.toLowerCase().includes(debouncedSearch.toLowerCase())).slice(0, 5);
  }, [inventory, debouncedSearch]);

  const addToCart = () => {
    if (!selectedItem || qty <= 0) return;
    setCart([...cart, { itemId: selectedItem.id, itemName: selectedItem.name, quantityInput: qty, selectedUnit: selectedItem.baseUnit, conversionRatio: 1, totalBaseQuantity: qty }]);
    setSelectedItem(null); setSearch(''); setQty(0);
  };

  const submitTx = () => {
    if (cart.length === 0) return;
    onProcessTransaction({ id: generateId(), date: new Date().toISOString().split('T')[0], type, items: cart, timestamp: new Date().toISOString() });
    setCart([]);
  };

  return (
    <div className="h-full flex flex-col gap-6">
      <div className="flex gap-4 border-b"><button onClick={() => setActiveTab('new')} className={`pb-2 px-4 font-bold ${activeTab === 'new' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500'}`}>New Transaction</button><button onClick={() => setActiveTab('history')} className={`pb-2 px-4 font-bold ${activeTab === 'history' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500'}`}>History</button></div>
      {activeTab === 'new' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 overflow-hidden">
          <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6 overflow-y-auto custom-scrollbar">
            <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
              <button onClick={() => setType('IN')} className={`flex-1 py-2 rounded-md font-bold transition-all ${type === 'IN' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400'}`}>INBOUND</button>
              <button onClick={() => setType('OUT')} className={`flex-1 py-2 rounded-md font-bold transition-all ${type === 'OUT' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-400'}`}>OUTBOUND</button>
            </div>
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="text" placeholder="Search item to add..." className="w-full border p-3 pl-10 rounded-xl outline-none" value={search} onChange={e => setSearch(e.target.value)} />
                {filteredInventory.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border rounded-xl shadow-xl z-10 overflow-hidden">
                    {filteredInventory.map(i => <button key={i.id} onClick={() => { setSelectedItem(i); setSearch(i.name); }} className="w-full text-left p-3 border-b hover:bg-slate-50">{i.name} (Stok: {i.quantity})</button>)}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <input type="number" placeholder="Qty" className="flex-1 border p-3 rounded-xl outline-none" value={qty || ''} onChange={e => setQty(Number(e.target.value))} />
                <button onClick={addToCart} className="bg-blue-600 text-white px-6 rounded-xl font-bold">ADD</button>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col min-h-0">
            <h3 className="font-bold mb-4 flex items-center gap-2"><Package className="text-blue-600" /> Transaction Summary</h3>
            <div className="flex-1 overflow-y-auto space-y-2 mb-4">
              {cart.map((it, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border">
                  <div><div className="font-bold text-xs uppercase">{it.itemName}</div><div className="text-xs text-slate-500">{it.quantityInput} {it.selectedUnit}</div></div>
                  <button onClick={() => setCart(cart.filter((_, idx) => idx !== i))} className="text-rose-500"><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
            <button onClick={submitTx} disabled={cart.length === 0} className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold disabled:opacity-50 shadow-lg">SUBMIT</button>
          </div>
        </div>
      ) : (
        <div className="bg-white border rounded-xl flex-1 overflow-auto custom-scrollbar shadow-sm">
          <table className="w-full text-left text-sm"><thead className="bg-slate-50 border-b"><tr><th className="px-6 py-4">Date</th><th className="px-6 py-4">Type</th><th className="px-6 py-4">Details</th><th className="px-6 py-4 text-right">Actions</th></tr></thead><tbody className="divide-y">{transactions.map(tx => (
            <tr key={tx.id} className="hover:bg-slate-50"><td className="px-6 py-4">{tx.date}</td><td className="px-6 py-4 font-bold">{tx.type}</td><td className="px-6 py-4">{tx.items.length} items</td><td className="px-6 py-4 text-right"><button onClick={() => onDeleteTransaction(tx.id)} className="text-rose-500 p-2"><Trash2 size={16} /></button></td></tr>
          ))}</tbody></table>
        </div>
      )}
    </div>
  );
};

export default TransactionManager;
