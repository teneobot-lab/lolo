
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { InventoryItem, AppView, Transaction, Supplier, User, AppSettings, ToastMessage, ToastType, TablePreferences, RejectLog, RejectItem } from './types';
import { INITIAL_INVENTORY, INITIAL_SUPPLIERS, INITIAL_USERS, DEFAULT_SETTINGS, DEFAULT_TABLE_PREFS } from './constants';
import { loadFromStorage, saveToStorage } from './utils/storageUtils';
import { fetchBackendData, syncBackendData, checkServerConnection } from './services/api';
import useDebounce from './hooks/useDebounce';
import Dashboard from './components/Dashboard';
import InventoryTable from './components/InventoryTable';
import AIAssistant from './components/AIAssistant';
import TransactionManager from './components/TransactionManager';
import RejectManager from './components/RejectManager';
import ItemHistory from './components/ItemHistory';
import SupplierManager from './components/SupplierManager';
import AdminPanel from './components/AdminPanel';
import LoginPage from './components/LoginPage';
import ToastContainer from './components/Toast';
import { LayoutDashboard, Package, Bot, Eye, EyeOff, ArrowRightLeft, History, RefreshCw, Save as SaveIcon, Cloud, CloudOff, Users, ShieldCheck, AlertCircle, Menu, X, PanelLeftClose, PanelLeftOpen, LogOut, Loader2, Sparkles, Box } from 'lucide-react';

const App: React.FC = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [rejectItems, setRejectItems] = useState<RejectItem[]>([]);
  const [rejectLogs, setRejectLogs] = useState<RejectLog[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [tablePrefs, setTablePrefs] = useState<TablePreferences>(DEFAULT_TABLE_PREFS);
  
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCloudConnected, setIsCloudConnected] = useState(false);
  const [dbStatus, setDbStatus] = useState<'CONNECTED' | 'DISCONNECTED' | 'UNKNOWN'>('UNKNOWN');
  const [isSaving, setIsSaving] = useState(false);
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    const triggerBlink = () => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 150);
      const nextBlink = Math.random() * 4000 + 2000;
      setTimeout(triggerBlink, nextBlink);
    };
    const initialTimer = setTimeout(triggerBlink, 3000);
    return () => clearTimeout(initialTimer);
  }, []);

  const debouncedItems = useDebounce(items, 1500);
  const debouncedTransactions = useDebounce(transactions, 1500);
  const debouncedRejectItems = useDebounce(rejectItems, 1500);
  const debouncedRejectLogs = useDebounce(rejectLogs, 1500);
  const debouncedSuppliers = useDebounce(suppliers, 1500);
  const debouncedUsers = useDebounce(users, 1500);
  const debouncedSettings = useDebounce(settings, 1500);
  const debouncedTablePrefs = useDebounce(tablePrefs, 1500);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const loadData = useCallback(async (customSettings?: AppSettings) => {
    setIsLoading(true);
    const start = Date.now();
    
    const activeSettings = customSettings || loadFromStorage('smartstock_settings', DEFAULT_SETTINGS);
    const vpsUrl = activeSettings.vpsApiUrl;
    
    if (!customSettings) {
        setItems(loadFromStorage('smartstock_inventory', INITIAL_INVENTORY));
        setTransactions(loadFromStorage('smartstock_transactions', []));
        setRejectItems(loadFromStorage('smartstock_reject_inventory', []));
        setRejectLogs(loadFromStorage('smartstock_rejects', []));
        setSuppliers(loadFromStorage('smartstock_suppliers', INITIAL_SUPPLIERS));
        setUsers(loadFromStorage('smartstock_users', INITIAL_USERS));
        setSettings(activeSettings);
    }

    if (vpsUrl && vpsUrl !== '') {
      try {
        const conn = await checkServerConnection(vpsUrl);
        setDbStatus(conn.dbStatus || 'UNKNOWN');
        setIsCloudConnected(conn.online);

        if (conn.online && conn.dbStatus === 'CONNECTED') {
          const cloudData = await fetchBackendData(vpsUrl);
          if (cloudData) {
            if (cloudData.inventory) setItems(cloudData.inventory);
            if (cloudData.transactions) setTransactions(cloudData.transactions);
            if (cloudData.users && cloudData.users.length > 0) setUsers(cloudData.users);
            if (cloudData.reject_inventory) setRejectItems(cloudData.reject_inventory);
            if (cloudData.rejects) setRejectLogs(cloudData.rejects);
            if (cloudData.suppliers) setSuppliers(cloudData.suppliers);
          }
        }
      } catch (error) {
        setIsCloudConnected(false);
      }
    } else {
      setIsCloudConnected(false);
    }

    const elapsed = Date.now() - start;
    if (elapsed < 1200) await new Promise(r => setTimeout(r, 1200 - elapsed));
    setIsLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    const savedSession = sessionStorage.getItem('smartstock_session_user');
    if (savedSession) {
        try { setCurrentUser(JSON.parse(savedSession)); } catch (e) {}
    }
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    sessionStorage.setItem('smartstock_session_user', JSON.stringify(user));
    showToast(`Welcome back, ${user.name}`, 'success');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('smartstock_session_user');
    showToast('Logged out successfully', 'info');
  };

  const handleUpdateSettings = (newSettings: AppSettings) => {
      setSettings(newSettings);
      loadData(newSettings);
  };

  const isMounted = useRef(false);
  useEffect(() => { if (!isLoading) isMounted.current = true; }, [isLoading]);

  const syncToCloud = async (type: string, data: any) => {
    if (isMounted.current && isCloudConnected && settings.vpsApiUrl && dbStatus === 'CONNECTED') {
      setIsSaving(true);
      await syncBackendData(settings.vpsApiUrl, type as any, data);
      setIsSaving(false);
    }
  };

  const handleFullSync = async () => {
    if (!settings.viteGasUrl || !settings.viteGasUrl.includes('script.google.com')) {
        showToast('Google Apps Script URL is not configured!', 'warning');
        return false;
    }
    
    setIsSaving(true);
    try {
        const fullData = {
            inventory: items,
            transactions,
            rejectItems,
            rejectLogs,
            suppliers,
            users,
            settings
        };
        
        showToast('Initializing Cloud Synchronization...', 'info');
        const result = await syncBackendData(settings.viteGasUrl, 'full_sync' as any, fullData);
        
        if (result.success) {
            showToast('Cloud Database Synchronized Successfully!', 'success');
            const now = new Date().toISOString();
            const updatedSettings = { ...settings, lastSheetSync: now };
            setSettings(updatedSettings);
            saveToStorage('smartstock_settings', updatedSettings);
            return true;
        } else {
            showToast(`Synchronization Failed: ${result.message || 'Unknown Error'}`, 'error');
            return false;
        }
    } catch (e: any) {
        showToast(`Network Error: ${e.message}`, 'error');
        return false;
    } finally {
        setIsSaving(false);
    }
  };

  useEffect(() => { if (isMounted.current) { saveToStorage('smartstock_inventory', debouncedItems); syncToCloud('inventory', debouncedItems); } }, [debouncedItems]);
  useEffect(() => { if (isMounted.current) { saveToStorage('smartstock_transactions', debouncedTransactions); syncToCloud('transactions', debouncedTransactions); } }, [debouncedTransactions]);
  useEffect(() => { if (isMounted.current) { saveToStorage('smartstock_reject_inventory', debouncedRejectItems); syncToCloud('reject_inventory', debouncedRejectItems); } }, [debouncedRejectItems]);
  useEffect(() => { if (isMounted.current) { saveToStorage('smartstock_rejects', debouncedRejectLogs); syncToCloud('rejects', debouncedRejectLogs); } }, [debouncedRejectLogs]);
  useEffect(() => { if (isMounted.current) { saveToStorage('smartstock_suppliers', debouncedSuppliers); syncToCloud('suppliers', debouncedSuppliers); } }, [debouncedSuppliers]);
  useEffect(() => { if (isMounted.current) { saveToStorage('smartstock_users', debouncedUsers); syncToCloud('users', debouncedUsers); } }, [debouncedUsers]);
  useEffect(() => { if (isMounted.current) { saveToStorage('smartstock_settings', debouncedSettings); if (isCloudConnected) syncToCloud('settings', debouncedSettings); } }, [debouncedSettings]);
  useEffect(() => { if (isMounted.current) { saveToStorage('smartstock_table_prefs', debouncedTablePrefs); } }, [debouncedTablePrefs]);

  const toggleColumn = (module: keyof TablePreferences, columnId: string) => {
    setTablePrefs(prev => ({
      ...prev,
      [module]: prev[module].map(col => col.id === columnId ? { ...col, visible: !col.visible } : col)
    }));
  };

  const addItem = (item: InventoryItem) => { setItems(prev => [...prev, item]); showToast(`${item.name} added to inventory`, 'success'); };
  const addBatchItems = (newItems: InventoryItem[]) => { setItems(prev => [...prev, ...newItems]); showToast(`Successfully imported ${newItems.length} items`, 'success'); };
  const updateItem = (updatedItem: InventoryItem) => { setItems(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item)); showToast(`${updatedItem.name} record updated`, 'success'); };
  const deleteItem = (id: string) => { setItems(prev => prev.filter(item => item.id !== id)); showToast('Item purged from records', 'warning'); };

  const processTransaction = (transaction: Transaction) => {
    const updatedInventory = calculateStockChange(items, transaction);
    setTransactions(prev => [transaction, ...prev]);
    setItems(updatedInventory);
    showToast(`Transaction ${transaction.type} finalized`, 'success');
  };

  const updateTransaction = (updatedTx: Transaction) => {
    setTransactions(prev => prev.map(tx => tx.id === updatedTx.id ? updatedTx : tx));
    showToast('Transaction log modified', 'success');
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(tx => tx.id !== id));
    showToast('Transaction voided', 'warning');
  };

  const calculateStockChange = (currentItems: InventoryItem[], tx: Transaction): InventoryItem[] => {
    const newItems = [...currentItems];
    tx.items.forEach(txItem => {
      const index = newItems.findIndex(i => i.id === txItem.itemId);
      if (index !== -1) {
        const currentQty = newItems[index].quantity;
        const change = txItem.totalBaseQuantity;
        const finalChange = tx.type === 'IN' ? change : -change; 
        newItems[index] = { ...newItems[index], quantity: Math.max(0, currentQty + finalChange), lastUpdated: new Date().toISOString() };
      }
    });
    return newItems;
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-[#F8FAFC] flex flex-col items-center justify-center z-[9999]">
        <div className="relative flex flex-col items-center animate-in fade-in zoom-in duration-700">
           <div className="relative mb-8">
              <div className="absolute inset-0 rounded-full bg-indigo-500/10 blur-xl animate-pulse scale-150"></div>
              <div className="w-20 h-20 rounded-2xl bg-white border border-slate-200 flex items-center justify-center relative z-10 luxury-shadow">
                  <ShieldCheck className="w-10 h-10 text-slate-900" />
              </div>
              <Sparkles className="absolute -top-3 -right-3 w-6 h-6 text-amber-400 animate-bounce" />
           </div>
           <div className="text-center space-y-2">
              <h2 className="text-lg font-bold text-slate-900 tracking-[0.2em] uppercase">POWER INVENTORY</h2>
              <div className="flex items-center justify-center gap-2 text-slate-400 font-medium text-[10px] uppercase tracking-widest">
                  <Loader2 className="w-3 h-3 animate-spin" /> Initializing Neural Systems...
              </div>
           </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
      return (
          <>
            <ToastContainer toasts={toasts} onRemove={removeToast} />
            <LoginPage users={users} onLogin={handleLogin} isLoadingData={isLoading} settings={settings} onUpdateSettings={handleUpdateSettings} />
          </>
      );
  }

  const NavButton = ({ view, icon: Icon, label, color = 'blue' }: { view: AppView, icon: any, label: string, color?: string }) => (
    <button 
      onClick={() => { setCurrentView(view); setIsMobileMenuOpen(false); }} 
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${currentView === view ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
    >
      <Icon className={`w-5 h-5 shrink-0 ${currentView === view ? 'text-white' : 'text-slate-400 group-hover:text-slate-900'}`} />
      <span className="font-semibold text-sm">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-[#F8FAFC] text-slate-900 overflow-hidden font-sans">
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      
      <aside className={`fixed inset-y-0 left-0 z-50 bg-white border-r border-slate-200 flex flex-col transition-all duration-300 ease-in-out md:relative md:translate-x-0 
        ${isMobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'} 
        ${isSidebarCollapsed ? 'md:w-0 md:opacity-0 md:overflow-hidden' : 'md:w-72 md:opacity-100'}
        w-72`}
      >
        <div className="h-24 flex items-center px-8 border-b border-slate-100 flex-shrink-0">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white">
               {isBlinking ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
             </div>
             <div>
               <h2 className="text-sm font-black tracking-widest uppercase">Power Stock</h2>
               <p className="text-[10px] text-slate-400 font-bold uppercase">Enterprise v3.0</p>
             </div>
          </div>
          <button className="md:hidden ml-auto p-2 text-slate-400" onClick={() => setIsMobileMenuOpen(false)}><X className="w-5 h-5" /></button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto custom-scrollbar">
          <NavButton view={AppView.DASHBOARD} icon={LayoutDashboard} label="Overview" />
          <NavButton view={AppView.INVENTORY} icon={Package} label="Inventory" />
          <NavButton view={AppView.TRANSACTIONS} icon={ArrowRightLeft} label="Transactions" />
          <NavButton view={AppView.REJECT} icon={AlertCircle} label="Reject Module" />
          <NavButton view={AppView.HISTORY} icon={History} label="Audit Trail" />
          <NavButton view={AppView.SUPPLIERS} icon={Users} label="Partners" />
          <NavButton view={AppView.AI_ASSISTANT} icon={Bot} label="AI Command" />
          
          <div className="pt-6 mt-6 border-t border-slate-100">
            {currentUser.role === 'admin' && (
                <button onClick={() => { setCurrentView(AppView.ADMIN); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${currentView === AppView.ADMIN ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>
                  <ShieldCheck className="w-5 h-5 shrink-0" />
                  <span className="font-semibold text-sm">Administration</span>
                </button>
            )}
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all mt-2 group">
              <LogOut className="w-5 h-5 shrink-0 group-hover:rotate-180 transition-transform duration-300" />
              <span className="font-semibold text-sm">Sign Out</span>
            </button>
          </div>
        </nav>
        
        <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center font-bold text-slate-600 text-sm">
                {currentUser.name.charAt(0)}
            </div>
            <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{currentUser.name}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{currentUser.role}</p>
            </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="flex justify-between items-center px-8 py-6 shrink-0 bg-white border-b border-slate-100 z-20">
            <div className="flex items-center gap-4">
                <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden p-2 text-slate-400 hover:bg-slate-100 rounded-lg"><Menu className="w-6 h-6" /></button>
                <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="hidden md:flex p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-all">{isSidebarCollapsed ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}</button>
                <div>
                  <h1 className="text-lg font-black text-slate-900 uppercase tracking-tight">{currentView.replace('_', ' ')}</h1>
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Enterprise Command Center</p>
                </div>
            </div>
            <div className="flex items-center gap-4">
                <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase border transition-all ${isCloudConnected ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                    {isCloudConnected ? <Cloud className="w-3 h-3" /> : <CloudOff className="w-3 h-3" />}
                    {isCloudConnected ? 'Sync Active' : 'Offline Mode'}
                </div>
                {isSaving && <div className="text-[10px] text-slate-400 animate-pulse font-bold flex items-center gap-1.5"><SaveIcon className="w-3 h-3" /> PERSISTING...</div>}
                <button onClick={() => loadData()} className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"><RefreshCw className="w-5 h-5" /></button>
            </div>
        </header>
        <main className="flex-1 overflow-hidden p-8 overflow-y-auto custom-scrollbar">
            {currentView === AppView.DASHBOARD && <Dashboard items={items} transactions={transactions} />}
            {currentView === AppView.INVENTORY && <InventoryTable items={items} onAddItem={addItem} onBatchAdd={addBatchItems} onUpdateItem={updateItem} onDeleteItem={deleteItem} userRole={currentUser.role} columns={tablePrefs.inventory} onToggleColumn={(id) => toggleColumn('inventory', id)} />}
            {currentView === AppView.TRANSACTIONS && <TransactionManager inventory={items} transactions={transactions} onProcessTransaction={processTransaction} onUpdateTransaction={updateTransaction} onDeleteTransaction={deleteTransaction} userRole={currentUser.role} columns={tablePrefs.transactions} onToggleColumn={(id) => toggleColumn('transactions', id)} />}
            {currentView === AppView.REJECT && <RejectManager rejectMasterData={rejectItems} rejectLogs={rejectLogs} onProcessReject={(log) => { setRejectLogs(prev => [log, ...prev]); }} onUpdateRejectLog={(log) => { setRejectLogs(prev => prev.map(l => l.id === log.id ? log : l)); }} onDeleteRejectLog={(id) => { setRejectLogs(prev => prev.filter(l => l.id !== id)); }} onUpdateRejectMaster={setRejectItems} userRole={currentUser.role} columns={tablePrefs.rejects} onToggleColumn={(id) => toggleColumn('rejects', id)} />}
            {currentView === AppView.HISTORY && <ItemHistory transactions={transactions} items={items} columns={tablePrefs.history} onToggleColumn={(id) => toggleColumn('history', id)} />}
            {currentView === AppView.SUPPLIERS && <SupplierManager suppliers={suppliers} onAddSupplier={(s) => setSuppliers([...suppliers, s])} onUpdateSupplier={() => {}} onDeleteSupplier={() => {}} userRole={currentUser.role} columns={tablePrefs.suppliers} onToggleColumn={(id) => toggleColumn('suppliers', id)} />}
            {currentView === AppView.AI_ASSISTANT && <AIAssistant items={items} />}
            {currentView === AppView.ADMIN && currentUser.role === 'admin' && (
                <AdminPanel 
                    settings={settings} onUpdateSettings={handleUpdateSettings} 
                    users={users} onAddUser={(u) => setUsers(prev => [...prev, u])} 
                    onUpdateUser={(u) => setUsers(prev => prev.map(usr => usr.id === u.id ? u : usr))} 
                    onDeleteUser={(id) => setUsers(prev => prev.filter(u => u.id !== id))} 
                    onFullSyncToSheets={handleFullSync}
                />
            )}
        </main>
      </div>
    </div>
  );
};

export default App;
