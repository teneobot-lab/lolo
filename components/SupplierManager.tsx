
import React, { useState } from 'react';
import { Supplier, UserRole, TableColumn } from '../types';
import { Building, Phone, Mail, MapPin } from 'lucide-react';

interface SupplierManagerProps {
  suppliers: Supplier[];
  onAddSupplier: (s: Supplier) => void;
  onUpdateSupplier: (s: Supplier) => void;
  onDeleteSupplier: (id: string) => void;
  userRole: UserRole;
  columns: TableColumn[];
  onToggleColumn: (id: string) => void;
}

const SupplierManager: React.FC<SupplierManagerProps> = ({ suppliers }) => {
  return (
    <div className="h-full overflow-auto custom-scrollbar">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {suppliers.map(s => (
          <div key={s.id} className="bg-white p-6 rounded-2xl border shadow-sm space-y-4">
            <div className="flex items-center gap-3"><div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center"><Building /></div><h3 className="font-bold text-slate-800">{s.name}</h3></div>
            <div className="space-y-2 text-sm text-slate-600">
              <div className="flex items-center gap-2"><Phone size={14} /> {s.phone}</div>
              <div className="flex items-center gap-2"><Mail size={14} /> {s.email}</div>
              <div className="flex items-center gap-2"><MapPin size={14} /> {s.address}</div>
            </div>
          </div>
        ))}
        {suppliers.length === 0 && <div className="col-span-full py-20 text-center text-slate-400 font-bold uppercase tracking-widest opacity-20">No suppliers in database</div>}
      </div>
    </div>
  );
};

export default SupplierManager;
