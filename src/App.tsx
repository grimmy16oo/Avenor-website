import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';
import SiteNav from './components/layout/SiteNav';
const EntryModal = lazy(() => import('./components/EntryModal'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const LedgerPage = lazy(() => import('./pages/LedgerPage'));
const InventoryPage = lazy(() => import('./pages/InventoryPage'));
const CreditPage = lazy(() => import('./pages/CreditPage'));
const DuesPage = lazy(() => import('./pages/DuesPage'));
const VoicePage = lazy(() => import('./pages/VoicePage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
import { BDT, dues as initialDues, initialProducts, initialTransactions, type CustomerDue, type PaymentMethod, type Product, type Transaction } from './data/mockData';
import { useMotionEffects } from './hooks/useMotionEffects';

export default function App() {
  useMotionEffects();
  const [language,setLanguage] = useState<'bn'|'en'>(() => {
    try { return window.localStorage.getItem('avenor-language') === 'bn' ? 'bn' : 'en'; }
    catch { return 'en'; }
  });
  useEffect(() => { try { window.localStorage.setItem('avenor-language',language); } catch { /* Storage can be disabled by browser privacy settings. */ } },[language]);
  const [modal, setModal] = useState<'sale' | 'expense' | ''>('');
  const [toast, setToast] = useState('');
  const toastTimer = useRef<number | null>(null);
  const [range, setRange] = useState('7D');
  const [items, setItems] = useState<Product[]>(initialProducts);
  const [dues, setDues] = useState<CustomerDue[]>(initialDues);
  const [stockMovements, setStockMovements] = useState<Record<string,{action:'Stock in'|'Stock out';qty:number;date:string;note:string}[]>>({});
  const [sales, setSales] = useState<Transaction[]>(initialTransactions);
  const location = useLocation();

  const notify = (message: string) => {
    setToast(message);
    if(toastTimer.current!==null) window.clearTimeout(toastTimer.current);
    toastTimer.current=window.setTimeout(() => { setToast(''); toastTimer.current=null; },2600);
  };
  useEffect(()=>()=>{if(toastTimer.current!==null)window.clearTimeout(toastTimer.current);},[]);
  const recordDuePayment = (customerName:string,amount:number,paymentMethod:PaymentMethod='Cash') => {
    const customer=dues.find(due=>due.name===customerName);
    if(!customer||amount<=0||amount>customer.amount) return;
    const createdAt=new Date();
    const dateKey=[createdAt.getFullYear(),String(createdAt.getMonth()+1).padStart(2,'0'),String(createdAt.getDate()).padStart(2,'0')].join('-');
    const date=new Intl.DateTimeFormat('en-BD',{dateStyle:'medium',timeStyle:'short'}).format(createdAt);
    setSales(current=>[{id:'txn-'+Date.now().toString(36),title:'Customer payment',person:customerName,date,dateKey,amount,type:'sale',paymentMethod},...current]);
    setDues(current=>current.flatMap(due=>due.name!==customerName? [due] : amount>=due.amount? [] : [{...due,amount:due.amount-amount}]));
    notify(`${BDT(amount)} payment recorded from ${customerName}.`);
  };

  if (location.pathname === '/') {
    return <div className="public-shell"><div className="page-scroll-progress" aria-hidden="true"/><div className="route-transition" key={location.pathname}><Suspense fallback={<div className="grid min-h-[50vh] place-items-center text-sm text-[#738178]">Loading…</div>}><LandingPage /></Suspense></div></div>;
  }

  return <div className="app-shell" lang={language}>
    <div className="page-scroll-progress" aria-hidden="true"/>
    <main className="main-area">
      <SiteNav workspace language={language} />
      <div className="page-wrap">
        <div className="route-transition" key={location.pathname}>
        <Suspense fallback={<div className="grid min-h-[40vh] place-items-center text-sm text-[#738178]">Loading…</div>}><Routes location={location}>
          <Route path="/app" element={<DashboardPage language={language} setLanguage={setLanguage} setModal={setModal} notify={notify} range={range} setRange={setRange} sales={sales} dues={dues} recordDuePayment={recordDuePayment} />} />
          <Route path="/ledger" element={<LedgerPage language={language} setModal={setModal} sales={sales} setSales={setSales} range={range} setRange={setRange} />} />
          <Route path="/expenses" element={<Navigate to="/ledger?tab=expenses" replace />} />
          <Route path="/inventory" element={<InventoryPage language={language} items={items} add={item => { setItems(current => [item, ...current]); notify(language==='bn'?'পণ্য ইনভেন্টরিতে যোগ করা হয়েছে।':'Product added to inventory.'); }} update={(product,previousName) => { setItems(current => current.map(item => item.name === (previousName||product.name) ? product : item)); notify(language==='bn'?'পণ্যের তথ্য হালনাগাদ হয়েছে।':'Product details updated.'); }} adjust={(name,quantity,action,note) => { setItems(current => current.map(item => item.name === name ? {...item,qty:Math.max(0,item.qty+(action === 'Stock in' ? quantity : -quantity))} : item)); setStockMovements(current => ({...current,[name]:[{action,qty:quantity,date:new Intl.DateTimeFormat(language==='bn'?'bn-BD':'en-BD',{dateStyle:'medium',timeStyle:'short'}).format(new Date()),note},...(current[name]||[])]})); notify(language==='bn'?(action==='Stock in'?'মজুত যোগ করা হয়েছে।':'মজুত কমানো হয়েছে।'):`${action} recorded for ${name}.`); }} movements={stockMovements} />} />
          <Route path="/credit" element={<CreditPage language={language} transactions={sales} items={items} dues={dues} />} />
          <Route path="/dues" element={<DuesPage dues={dues} notify={notify} recordPayment={recordDuePayment} />} />
          <Route path="/voice" element={<VoicePage language={language} transactions={sales} notify={notify} />} />
          <Route path="/profile" element={<ProfilePage notify={notify} language={language} setLanguage={setLanguage} />} />
          <Route path="*" element={<Navigate to="/app" replace />} />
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
