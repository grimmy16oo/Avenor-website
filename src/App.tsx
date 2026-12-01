import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';
import Topbar from './components/layout/Topbar';
const EntryModal = lazy(() => import('./components/EntryModal'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const LedgerPage = lazy(() => import('./pages/LedgerPage'));
const InventoryPage = lazy(() => import('./pages/InventoryPage'));
const CreditPage = lazy(() => import('./pages/CreditPage'));
const DuesPage = lazy(() => import('./pages/DuesPage'));
const VoicePage = lazy(() => import('./pages/VoicePage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
import { initialProducts, initialTransactions, type Product, type Transaction } from './data/mockData';
import { useMotionEffects } from './hooks/useMotionEffects';

export default function App() {
  useMotionEffects();
  const [language,setLanguage] = useState<'bn'|'en'>(() => {
    const saved = window.localStorage.getItem('avenor-language');
    return saved === 'bn' ? 'bn' : 'en';
  });
  useEffect(() => { window.localStorage.setItem('avenor-language',language); },[language]);
  const [modal, setModal] = useState<'sale' | 'expense' | ''>('');
  const [toast, setToast] = useState('');
  const [range, setRange] = useState('7D');
  const [items, setItems] = useState<Product[]>(initialProducts);
  const [stockMovements, setStockMovements] = useState<Record<string,{action:'Stock in'|'Stock out';qty:number;date:string;note:string}[]>>({});
  const [sales, setSales] = useState<Transaction[]>(initialTransactions);
  const location = useLocation();
  const title = ({ '/app': 'Home', '/ledger': 'Transactions', '/expenses': 'Transactions', '/inventory': 'Inventory', '/credit': 'Credit & Trust', '/dues': 'Dues tracker', '/voice': 'Voice ledger', '/profile': 'Business profile' } as Record<string, string>)[location.pathname] || 'Home';

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  };

  if (location.pathname === '/') {
    return <div className="public-shell"><div className="page-scroll-progress" aria-hidden="true"/><div className="route-transition" key={location.pathname}><Suspense fallback={<div className="grid min-h-[50vh] place-items-center text-sm text-[#738178]">Loading…</div>}><LandingPage /></Suspense></div></div>;
  }

  return <div className="app-shell" lang={language}>
    <div className="page-scroll-progress" aria-hidden="true"/>
    <main className="main-area">
      <Topbar title={title} language={language} setLanguage={setLanguage} />
      <div className="page-wrap">
        <div className="route-transition" key={location.pathname}>
        <Suspense fallback={<div className="grid min-h-[40vh] place-items-center text-sm text-[#738178]">Loading…</div>}><Routes location={location}>
          <Route path="/app" element={<DashboardPage language={language} setModal={setModal} notify={notify} range={range} setRange={setRange} sales={sales} />} />
          <Route path="/ledger" element={<LedgerPage language={language} setModal={setModal} sales={sales} setSales={setSales} range={range} setRange={setRange} />} />
          <Route path="/expenses" element={<Navigate to="/ledger?tab=expenses" replace />} />
          <Route path="/inventory" element={<InventoryPage items={items} add={item => { setItems(current => [item, ...current]); notify('Product added to inventory.'); }} update={(product,previousName) => { setItems(current => current.map(item => item.name === (previousName||product.name) ? product : item)); notify('Product details updated.'); }} adjust={(name,quantity,action,note) => { setItems(current => current.map(item => item.name === name ? {...item,qty:Math.max(0,item.qty+(action === 'Stock in' ? quantity : -quantity))} : item)); setStockMovements(current => ({...current,[name]:[{action,qty:quantity,date:new Intl.DateTimeFormat('en-BD',{dateStyle:'medium',timeStyle:'short'}).format(new Date()),note},...(current[name]||[])]})); notify(`${action} recorded for ${name}.`); }} movements={stockMovements} />} />
          <Route path="/credit" element={<CreditPage />} />
          <Route path="/dues" element={<DuesPage notify={notify} />} />
          <Route path="/voice" element={<VoicePage notify={notify} />} />
          <Route path="/profile" element={<ProfilePage notify={notify} />} />
        </Routes></Suspense>
        </div>
      </div>
    </main>
    {modal && <Suspense fallback={null}><EntryModal kind={modal} close={() => setModal('')} save={(title, amount, person, paymentMethod) => {
      const createdAt = new Date();
      const dateKey = [createdAt.getFullYear(),String(createdAt.getMonth()+1).padStart(2,'0'),String(createdAt.getDate()).padStart(2,'0')].join('-');
      const date = new Intl.DateTimeFormat('en-BD',{dateStyle:'medium',timeStyle:'short'}).format(createdAt);
      setSales(current => [{ id:'txn-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,7), title, person, date, dateKey, amount, type:modal, paymentMethod }, ...current]);
      setModal('');
      notify(`${modal === 'sale' ? 'Sale' : 'Expense'} saved successfully.`);
    }} /></Suspense>}
    {toast && <div className="toast"><Check size={16} />{toast}</div>}
  </div>;
}
