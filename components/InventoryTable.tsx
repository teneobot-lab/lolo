
import React, { useState, useMemo } from 'react';
import { InventoryItem, UserRole, TableColumn } from '../types';
import { generateId } from '../utils/storageUtils';
import { Search, Plus, Edit2, Trash2, X, AlertTriangle, Filter, ChevronDown, MoreHorizontal, Box } from 'lucide-react';
import useDebounce from '../hooks/useDebounce';

interface InventoryTableProps {
  items: InventoryItem[];
  onAddItem: (item: InventoryItem) => void;
  onUpdateItem: (item: InventoryItem) => void;
  onDeleteItem: (id: string) => void;
  userRole: UserRole;
  columns: TableColumn[];
  onToggleColumn: (id: string) => void;
  onBatchAdd?: (items: InventoryItem[]) => void;
}

const InventoryTable: React.FC<InventoryTableProps> = ({ items, onAddItem, onUpdateItem, onDeleteItem, userRole, columns }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [formData, setFormData] = useState<Partial<InventoryItem>>({});

  const isVisible = (id: string) => columns.find(c => c.id === id)?.visible;

  const filteredItems = useMemo(() => {
    return items.filter(i => i.name.toLowerCase().includes(debouncedSearch.toLowerCase()) || i.sku.toLowerCase().includes(debouncedSearch.toLowerCase()));
  }, [items, debouncedSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const item: InventoryItem = {
      id: editingItem ? editingItem.id : generateId(),
      name: formData.name || '',
      sku: formData.sku || '',
      category: formData.category || 'General',
      quantity: Number(formData.quantity) || 0,
      baseUnit: formData.baseUnit || 'Pcs',
      minLevel: Number(formData.minLevel) || 0,
      unitPrice: Number(formData.unitPrice) || 0,
      location: formData.location || '',
      lastUpdated: new Date().toISOString(),
      status: 'active'
    };
    if (editingItem) onUpdateItem(item); else onAddItem(item);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 flex flex-col h-full overflow-hidden">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 flex-shrink-0">
        <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-xl border border-slate-200 w-full sm:w-96 luxury-shadow">
          <Search className="w-5 h-5 text-slate-400" />
          <input type="text" placeholder="Search Inventory..." className="bg-transparent outline-none text-sm w-full font-medium" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all">
            <Filter className="w-4 h-4" /> Filter
          </button>
          <button onClick={() => { setEditingItem(null); setFormData({}); setIsModalOpen(true); }} className="flex-1 sm:flex-none bg-slate-900 text-white px-6 py-2.5 rounded-xl flex items-center justify-center gap-2 font-black text-xs uppercase tracking-widest luxury-shadow hover:bg-slate-800 transition-all">
            <Plus className="w-4 h-4" /> New Entry
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 luxury-shadow flex-1 overflow-hidden flex flex-col">
        <div className="overflow-auto flex-1 custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead className="sticky top-0 bg-slate-50/80 backdrop-blur-md z-10">
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-200">
                {isVisible('name') && <th className="px-8 py-5">Product Details</th>}
                {isVisible('category') && <th className="px-8 py-5">Classification</th>}
                {isVisible('quantity') && <th className="px-8 py-5 text-center">Available Stock</th>}
                {isVisible('price') && <th className="px-8 py-5 text-right">Unit Value</th>}
                <th className="px-8 py-5 text-right">Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map(item => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                  {isVisible('name') && (
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500 font-bold group-hover:bg-white group-hover:luxury-shadow transition-all">
                          {item.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{item.name}</p>
                          <p className="text-[10px] font-mono text-slate-400 uppercase">SKU: {item.sku}</p>
                        </div>
                        {item.quantity <= item.minLevel && <AlertTriangle className="w-4 h-4 text-amber-500" />}
                      </div>
                    </td>
                  )}
                  {isVisible('category') && (
                    <td className="px-8 py-5">
                      <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase tracking-tighter">
                        {item.category}
                      </span>
                    </td>
                  )}
                  {isVisible('quantity') && (
                    <td className="px-8 py-5 text-center">
                      <div className="inline-flex items-center gap-2">
                        <span className={`text-sm font-black ${item.quantity <= item.minLevel ? 'text-rose-600' : 'text-slate-900'}`}>
                          {item.quantity}
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase">{item.baseUnit}</span>
                      </div>
                    </td>
                  )}
                  {isVisible('price') && (
                    <td className="px-8 py-5 text-right font-bold text-sm text-slate-600">
                      Rp {item.unitPrice.toLocaleString()}
                    </td>
                  )}
                  <td className="px-8 py-5 text-right">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => { setEditingItem(item); setFormData(item); setIsModalOpen(true); }} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => onDeleteItem(item.id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"><Trash2 className="w-4 h-4" /></button>
                    </div>
                    <button className="p-2 text-slate-300 group-hover:hidden transition-all"><MoreHorizontal className="w-5 h-5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="px-10 py-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">{editingItem ? 'Refine Product' : 'Initialize Asset'}</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global Master Data Entry</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white rounded-full transition-all"><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="p-10 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Product Designation</label>
                  <input required placeholder="E.g. NVIDIA GeForce RTX 4090" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">SKU Identifier</label>
                  <input required placeholder="STK-001" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value={formData.sku || ''} onChange={e => setSearchTerm(e.target.value)} />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Classification</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value={formData.category || ''} onChange={e => setFormData({...formData, category: e.target.value})}>
                     <option value="General">General</option>
                     <option value="Hardware">Hardware</option>
                     <option value="Peripherals">Peripherals</option>
                  </select>
                </div>
              </div>
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Box className="w-4 h-4 text-indigo-600" />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Stock Parameters</span>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Quantity</label>
                    <input type="number" className="w-full border-b border-slate-300 bg-transparent py-2 text-sm font-black outline-none focus:border-indigo-600 transition-all" value={formData.quantity || ''} onChange={e => setFormData({...formData, quantity: Number(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Base Unit</label>
                    <input className="w-full border-b border-slate-300 bg-transparent py-2 text-sm font-black outline-none focus:border-indigo-600 transition-all" value={formData.baseUnit || ''} onChange={e => setFormData({...formData, baseUnit: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Alert Level</label>
                    <input type="number" className="w-full border-b border-slate-300 bg-transparent py-2 text-sm font-black outline-none focus:border-indigo-600 transition-all" value={formData.minLevel || ''} onChange={e => setFormData({...formData, minLevel: Number(e.target.value)})} />
                  </div>
                </div>
              </div>
            </div>
            <div className="px-10 py-8 bg-slate-50/50 border-t border-slate-100 flex justify-end gap-3">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 text-xs font-bold text-slate-400 hover:text-slate-900 transition-all uppercase tracking-widest">Discard</button>
              <button className="bg-slate-900 text-white px-10 py-3 rounded-xl font-black text-xs uppercase tracking-widest luxury-shadow active:scale-95 transition-all">Persist Changes</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default InventoryTable;
