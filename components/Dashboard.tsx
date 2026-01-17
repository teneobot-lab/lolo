
import React, { useMemo } from 'react';
import { InventoryItem, Transaction } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { DollarSign, Package, AlertTriangle, TrendingUp, ChevronRight } from 'lucide-react';

interface DashboardProps {
  items: InventoryItem[];
  transactions: Transaction[];
}

const COLORS = ['#0F172A', '#334155', '#4F46E5', '#6366F1', '#94A3B8', '#CBD5E1'];

const Dashboard: React.FC<DashboardProps> = ({ items, transactions }) => {
  const stats = useMemo(() => {
    const lowStockCount = items.filter(i => i.minLevel > 0 && i.quantity <= i.minLevel).length;
    const totalValue = items.reduce((acc, curr) => acc + (curr.quantity * curr.unitPrice), 0);
    const totalStockCount = items.reduce((acc, curr) => acc + curr.quantity, 0);
    return { totalItems: items.length, lowStockCount, totalValue, totalStockCount };
  }, [items]);

  const categoryData = useMemo(() => {
    const counts: {[key: string]: number} = {};
    items.forEach(item => { counts[item.category] = (counts[item.category] || 0) + item.quantity; });
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [items]);

  const topItemsData = useMemo(() => {
    const counts: Record<string, number> = {};
    transactions.filter(t => t.type === 'OUT').forEach(t => {
      t.items.forEach(item => { counts[item.itemName] = (counts[item.itemName] || 0) + item.quantityInput; });
    });
    return Object.entries(counts)
      .map(([name, qty]) => ({ name: name.length > 12 ? name.substring(0, 12) + '...' : name, quantity: qty }))
      .sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  }, [transactions]);

  const MetricCard = ({ title, value, icon: Icon, colorClass, unit = '' }: { title: string, value: string, icon: any, colorClass: string, unit?: string }) => (
    <div className="luxury-card p-6 flex items-start justify-between">
      <div className="space-y-1">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</p>
        <div className="flex items-baseline gap-1">
          <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{value}</h3>
          {unit && <span className="text-xs font-medium text-slate-400">{unit}</span>}
        </div>
      </div>
      <div className={`p-2.5 rounded-xl ${colorClass}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );

  return (
    <div className="h-full overflow-y-auto space-y-8 pb-10 custom-scrollbar">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Inventory Valuation" value={`Rp ${stats.totalValue.toLocaleString()}`} icon={DollarSign} colorClass="bg-emerald-50 text-emerald-600" />
        <MetricCard title="Active Units" value={stats.totalStockCount.toString()} icon={Package} colorClass="bg-blue-50 text-blue-600" />
        <MetricCard title="Critical Alerts" value={stats.lowStockCount.toString()} icon={AlertTriangle} colorClass="bg-rose-50 text-rose-600" />
        <MetricCard title="Total SKUs" value={stats.totalItems.toString()} icon={TrendingUp} colorClass="bg-indigo-50 text-indigo-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="luxury-card p-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="font-bold text-slate-900">Velocity Tracking</h3>
              <p className="text-xs text-slate-400 uppercase tracking-wider font-bold mt-1">Top Outbound Items</p>
            </div>
            <button className="text-indigo-600 text-xs font-bold hover:underline">View All</button>
          </div>
          <div className="h-[320px]">
            <ResponsiveContainer>
              <BarChart data={topItemsData} layout="vertical" margin={{ left: -20 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#64748b'}} />
                <Tooltip cursor={{fill: '#F1F5F9'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                <Bar dataKey="quantity" fill="#0F172A" radius={[0, 6, 6, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="luxury-card p-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="font-bold text-slate-900">Category Distribution</h3>
              <p className="text-xs text-slate-400 uppercase tracking-wider font-bold mt-1">Asset Allocation</p>
            </div>
            <Package className="w-5 h-5 text-slate-300" />
          </div>
          <div className="h-[320px]">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={5} dataKey="value">
                  {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="luxury-card p-8">
         <h3 className="font-bold text-slate-900 mb-6">Recent Inventory Movements</h3>
         <div className="space-y-4">
            {items.slice(0, 3).map(i => (
              <div key={i.id} className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0 group cursor-pointer hover:bg-slate-50 px-4 -mx-4 rounded-xl transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600 font-bold group-hover:bg-white group-hover:luxury-shadow transition-all">
                    {i.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{i.name}</p>
                    <p className="text-[10px] text-slate-400 uppercase font-black">{i.sku} • {i.category}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-slate-900">{i.quantity} {i.baseUnit}</p>
                  <p className={`text-[10px] font-bold uppercase ${i.quantity <= i.minLevel ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {i.quantity <= i.minLevel ? 'Low Stock' : 'Stable'}
                  </p>
                </div>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
};

export default Dashboard;
