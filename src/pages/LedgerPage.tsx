import { useEffect, useMemo, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Activity, AlertTriangle, CalendarDays, Check, ChevronDown, Download, FileText, MoreHorizontal, Plus, Search, ShieldCheck, TrendingDown, TrendingUp, X } from 'lucide-react';
import { BDT, type PaymentMethod, type Transaction, type VerificationTier } from '../data/mockData';
import { Heading, Metric } from '../components/ui/shared';

type TypeFilter = 'all'|'income'|'expense';
type LedgerProps = {
  language:'bn'|'en';
  setModal:(kind:'sale'|'expense'|'purchase')=>void;
  sales:Transaction[];
  setSales:Dispatch<SetStateAction<Transaction[]>>;
  range:string;
  setRange:(range:string)=>void;
};
const rangeDays:Record<string,number> = {'7D':7,'30D':30,'3M':90,'1Y':365};
const paymentMethods:PaymentMethod[] = ['Cash','bKash','Nagad','Bank'];
const dateForInput = (dateKey:string) => dateKey || new Date().toISOString().slice(0,10);
const dayStart = (date:Date) => new Date(date.getFullYear(),date.getMonth(),date.getDate());

export default function Ledger({language,setModal,sales,setSales,range,setRange}:LedgerProps) {
  const [searchParams,setSearchParams] = useSearchParams();
  const paramTab = searchParams.get('tab');
  const [typeFilter,setTypeFilter] = useState<TypeFilter>(paramTab === 'expenses' || paramTab === 'expense' ? 'expense' : paramTab === 'income' ? 'income' : 'all');
  const [methodFilter,setMethodFilter] = useState<'All'|PaymentMethod>('All');
  const [query,setQuery] = useState('');
  const [menuId,setMenuId] = useState<string|null>(null);
  const [selected,setSelected] = useState<Transaction|null>(null);
  const [dialogMode,setDialogMode] = useState<'view'|'edit'|'delete'|null>(null);
  const [draft,setDraft] = useState<Transaction|null>(null);
  const isBn = language === 'bn';

  useEffect(() => {
    if (paramTab === 'expenses' || paramTab === 'expense') setTypeFilter('expense');
    else if (paramTab === 'income') setTypeFilter('income');
    else if (paramTab !== 'all') setTypeFilter('all');
  },[paramTab]);

  const cutoff = useMemo(() => {
    const today = dayStart(new Date());
    today.setDate(today.getDate() - ((rangeDays[range] || 7) - 1));
    return today;
  },[range]);
  const withinRange = (transaction:Transaction) => {
    const date = new Date(dateForInput(transaction.dateKey) + 'T00:00:00');
    return !Number.isNaN(date.getTime()) && date >= cutoff && date <= dayStart(new Date());
  };
  const rangeRows = sales.filter(withinRange);
  const queryText = query.trim().toLowerCase();
  const rows = useMemo(() => sales
    .filter(withinRange)
    .filter(transaction => typeFilter === 'all' || (typeFilter === 'income' ? transaction.type === 'sale' : transaction.type !== 'sale'))
    .filter(transaction => methodFilter === 'All' || transaction.paymentMethod === methodFilter)
    .filter(transaction => !queryText || (transaction.title + ' ' + transaction.person).toLowerCase().includes(queryText))
    .sort((a,b) => b.dateKey.localeCompare(a.dateKey)),[sales,typeFilter,methodFilter,queryText,cutoff]);

  const incomeTotal = rangeRows.filter(row => row.type === 'sale').reduce((sum,row) => sum + row.amount,0);
  const expenseTotal = rangeRows.filter(row => row.type !== 'sale').reduce((sum,row) => sum + row.amount,0);
  const filteredIncome = rows.filter(row => row.type === 'sale').reduce((sum,row) => sum + row.amount,0);
  const filteredExpense = rows.filter(row => row.type !== 'sale').reduce((sum,row) => sum + row.amount,0);
  const filteredNet = filteredIncome - filteredExpense;
  const allLaneRows=[
    {key:'income' as const,title:isBn?'আয়':'Incoming',type:'sale' as const,entries:rows.filter(row=>row.type==='sale'),total:filteredIncome,icon:<TrendingUp size={17}/>},
    {key:'expense' as const,title:isBn?'ব্যয়':'Purchases & expenses',type:'expense' as const,entries:rows.filter(row=>row.type!=='sale'),total:filteredExpense,icon:<TrendingDown size={17}/>}
  ];
  const laneRows=typeFilter==='income'?allLaneRows.slice(0,1):typeFilter==='expense'?allLaneRows.slice(1):allLaneRows;
  const duplicateKeys = useMemo(() => {
    const seen = new Set<string>();
    const dups = new Set<string>();
    sales.forEach((tx) => {
      const sig = `${tx.person.toLowerCase()}|${tx.amount}|${tx.dateKey}`;
      if (seen.has(sig)) dups.add(tx.id);
      seen.add(sig);
    });
    return dups;
  }, [sales]);

  const setVerification = (id: string, tier: VerificationTier, note: string) => {
    const nowLabel = new Intl.DateTimeFormat('en-BD', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date());
    setSales((current) =>
      current.map((tx) =>
        tx.id === id
          ? {
              ...tx,
              verificationStatus: tier,
              auditTrail: [...(tx.auditTrail || []), { at: nowLabel, action: tier, note }],
            }
          : tx,
      ),
    );
    setSelected((current) =>
      current && current.id === id
        ? {
            ...current,
            verificationStatus: tier,
            auditTrail: [...(current.auditTrail || []), { at: nowLabel, action: tier, note }],
          }
        : current,
    );
  };
  const copy = isBn ? {
    title:'লেনদেন',sub:'আপনার ব্যবসার সব আয় ও খরচ এক জায়গায়।',sale:'বিক্রি লিখুন',expense:'খরচ যোগ করুন',income:'মোট আয়',expenses:'মোট খরচ',net:'নিট নগদ প্রবাহ',
    selectedPeriod:'নির্বাচিত সময়',all:'সব',incomeTab:'আয়',expenseTab:'খরচ',search:'বিবরণ বা ক্রেতা খুঁজুন',dateRange:'সময়সীমা',payment:'পেমেন্ট মাধ্যম',
    allMethods:'সব মাধ্যম',export:'এক্সপোর্ট',csv:'CSV ডাউনলোড',pdf:'PDF / প্রিন্ট',showing:'দেখানো হচ্ছে',entries:'টি এন্ট্রি',filteredTotals:'ফিল্টার করা মোট',
    description:'বিবরণ',customer:'ক্রেতা / প্রাপক',date:'তারিখ',type:'ধরন',method:'পেমেন্ট মাধ্যম',amount:'পরিমাণ',rowActions:'লেনদেনের অপশন',
    noRows:'এই ফিল্টারে কোনো লেনদেন পাওয়া যায়নি।',view:'বিস্তারিত দেখুন',edit:'সম্পাদনা',delete:'মুছুন',close:'বন্ধ করুন',save:'সংরক্ষণ',cancel:'বাতিল',
    saleKind:'আয়',expenseKind:'খরচ',transactionDetails:'লেনদেনের বিবরণ',deleteQuestion:'এই লেনদেনটি মুছে ফেলবেন?',deleteHelp:'এটি শুধু এই ডেমো ওয়ার্কস্পেস থেকে সরানো হবে।',
    periodHint:'এই সময়ের লেনদেন',methodHint:'নগদ, MFS এবং ব্যাংক মিলিয়ে দেখুন'
  } : {
    title:'Transactions',sub:'A complete, chronological record of money in and out.',sale:'Record a sale',expense:'Add expense',income:'Total income',expenses:'Total expenses',net:'Net cash flow',
    selectedPeriod:'Selected period',all:'All',incomeTab:'Income',expenseTab:'Expense',search:'Search description or customer/payee',dateRange:'Date range',payment:'Payment method',
    allMethods:'All methods',export:'Export',csv:'Download CSV',pdf:'PDF / Print',showing:'Showing',entries:'entries',filteredTotals:'Filtered totals',
    description:'DESCRIPTION',customer:'CUSTOMER / PAYEE',date:'DATE',type:'TYPE',method:'PAYMENT METHOD',amount:'AMOUNT',rowActions:'Transaction actions',
    noRows:'No transactions match these filters.',view:'View details',edit:'Edit entry',delete:'Delete entry',close:'Close',save:'Save changes',cancel:'Cancel',
    saleKind:'Income',expenseKind:'Expense',transactionDetails:'Transaction details',deleteQuestion:'Delete this transaction?',deleteHelp:'This removes it from your workspace ledger.',
    periodHint:'Transactions in this period',methodHint:'Reconcile cash, MFS, and bank payments'
  };

  const chooseFilter = (next:TypeFilter) => {
    setTypeFilter(next);
    setSearchParams(next === 'all' ? {} : {tab:next === 'expense' ? 'expenses' : 'income'},{replace:true});
  };
  const startView = (transaction:Transaction) => { setSelected(transaction); setDialogMode('view'); setDraft(transaction); setMenuId(null); };
  const startEdit = (transaction:Transaction) => { setSelected(transaction); setDraft({...transaction}); setDialogMode('edit'); setMenuId(null); };
  const startDelete = (transaction:Transaction) => { setSelected(transaction); setDialogMode('delete'); setMenuId(null); };
  const closeDialog = () => { setDialogMode(null); setSelected(null); setDraft(null); };
  const updateDraft = <K extends keyof Transaction>(key:K,value:Transaction[K]) => setDraft(current => current ? {...current,[key]:value} : current);
  const rangeLabel = range === '7D' ? 'Last 7 days' : range === '30D' ? 'Last 30 days' : range === '3M' ? 'Last 3 months' : 'Last year';
  const saveEdit = (event:FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft) return;
    const nowLabel = new Intl.DateTimeFormat('en-BD', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date());
    const updated: Transaction = {
      ...draft,
      auditTrail: [...(draft.auditTrail || []), { at: nowLabel, action: 'Edited', note: 'Updated via Ledger editor' }],
    };
    setSales(current => current.map(transaction => transaction.id === updated.id ? updated : transaction));
    setSelected(updated);
    setDialogMode('view');
  };
  const removeTransaction = () => {
    if (!selected) return;
    setSales(current => current.filter(transaction => transaction.id !== selected.id));
    closeDialog();
  };
  const exportCsv = () => {
    const data = [[copy.description,copy.customer,copy.date,copy.type,copy.method,copy.amount],...rows.map(row => [
      row.title,row.person,row.date,row.type === 'sale' ? copy.incomeTab : copy.expenseKind,row.paymentMethod,(row.type === 'sale' ? '+' : '-') + BDT(row.amount)
    ])];
    const csv = '\uFEFF' + data.map(line => line.map(value => '"' + String(value).replace(/"/g,'""') + '"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'avenor-transactions-' + range.toLowerCase() + '.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const printLedger = () => window.print();

  return <div className="ledger-page">
    <Heading eyebrow="YOUR BOOKS" title={typeFilter==='expense'?(isBn?copy.expenseTab:'Purchases & expenses'):copy.title} sub={typeFilter==='expense'&&!isBn?'A chronological record of business purchases and expenses.':copy.sub} action={<div className="button-row ledger-header-actions"><button onClick={() => setModal('sale')} className="btn btn-primary transaction-sale-cta"><Plus size={17}/>{copy.sale}</button><button onClick={() => setModal('purchase')} className="btn btn-quiet"><Plus size={17}/>Purchase</button><button onClick={() => setModal('expense')} className="btn transaction-expense-cta"><Plus size={17}/>{copy.expense}</button></div>}/>

    <div className="ledger-stats transaction-kpis">
      <Metric title={copy.income + ' · ' + range} value={BDT(incomeTotal)} change={copy.selectedPeriod} trend="up" icon={TrendingUp} hint={copy.periodHint} image="/assets/transaction-income.jpg"/>
      <Metric title={copy.expenses + ' · ' + range} value={BDT(expenseTotal)} change={copy.selectedPeriod} trend="down" icon={TrendingDown} hint={copy.periodHint} image="/assets/transaction-expenses.jpg"/>
      <Metric title={copy.net} value={BDT(incomeTotal-expenseTotal)} change={range} trend="neutral" icon={Activity} hint={copy.periodHint} image="/assets/transaction-net.jpg"/>
    </div>

    <section className="panel ledger-panel unified-ledger" aria-label={copy.title}>
      <div className="ledger-filterbar">
        <div className="ledger-filter-top">
          <div className="transaction-tabs" role="tablist" aria-label={copy.type}>
            {(['all','income','expense'] as TypeFilter[]).map(tab => <button key={tab} role="tab" aria-selected={typeFilter===tab} className={typeFilter===tab?'active':''} onClick={() => chooseFilter(tab)}>{tab==='all'?copy.all:tab==='income'?copy.incomeTab:copy.expenseTab}</button>)}
          </div>
          <div className="ledger-export-menu">
            <button className="btn btn-quiet export-trigger" type="button" onClick={() => setMenuId(menuId === 'export' ? null : 'export')} aria-expanded={menuId === 'export'}><Download size={15}/>{copy.export}<ChevronDown size={13}/></button>
            {menuId==='export'&&<div className="ledger-export-options"><button onClick={() => {exportCsv();setMenuId(null)}}><Download size={14}/>{copy.csv}</button><button onClick={() => {printLedger();setMenuId(null)}}><FileText size={14}/>{copy.pdf}</button></div>}
          </div>
        </div>
        <div className="ledger-filter-controls">
          <label className="ledger-search"><Search size={16}/><span className="sr-only">{copy.search}</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder={copy.search}/><kbd>⌕</kbd></label>
          <label className="ledger-select-filter"><CalendarDays size={15}/><span className="sr-only">{copy.dateRange}</span><select value={range} onChange={event => setRange(event.target.value)}><option value="7D">7D · Nov 25 – Dec 1</option><option value="30D">30D · Last 30 days</option><option value="3M">3M · Last 3 months</option><option value="1Y">1Y · Last year</option></select></label>
          <label className="ledger-select-filter"><span className="sr-only">{copy.payment}</span><select value={methodFilter} onChange={event => setMethodFilter(event.target.value as 'All'|PaymentMethod)}><option value="All">{copy.allMethods}</option>{paymentMethods.map(method => <option key={method} value={method}>{method}</option>)}</select></label>
        </div>
      </div>

      <div className="ledger-result-summary"><div><b>{copy.showing} {rows.length}</b> {copy.entries}<span>·</span>{rangeLabel}</div><div className="ledger-filtered-totals"><span>{copy.filteredTotals}</span><b className="positive-amount">+{BDT(filteredIncome)}</b><b className="negative-amount">−{BDT(filteredExpense)}</b><b>{BDT(filteredNet)}</b></div></div>

      {duplicateKeys.size > 0 && (
        <div className="integrity-alert" style={{ margin: '0 0 14px' }}>
          <AlertTriangle size={15} />
          <span>Data integrity notice: {duplicateKeys.size} potential duplicate transaction(s) detected (matching counterparty, amount & date).</span>
        </div>
      )}

      <div className={`ledger-lanes${laneRows.length===1?' single-lane':''}`}>
        {laneRows.map(lane=><section className={`ledger-lane ${lane.key}`} key={lane.key} aria-label={lane.title}>
          <header className="ledger-lane-head"><span className="ledger-lane-icon">{lane.icon}</span><div><h3>{lane.title}</h3><p>{lane.entries.length} {copy.entries}</p></div><b>{BDT(lane.total)}</b></header>
          <div className="ledger-lane-cards">
            {lane.entries.length?lane.entries.map(transaction=><article className="ledger-entry-card" key={transaction.id}>
              <div className="ledger-entry-main">
                <button type="button" className="ledger-entry-open" onClick={()=>startView(transaction)}><span className={'table-icon ' + transaction.type}><span className="transaction-type-symbol">{transaction.type==='sale'?'+':'-'}</span></span><span className="ledger-entry-copy"><b>{transaction.title}</b><small>{transaction.person} - {transaction.date}</small></span></button>
                <div className="ledger-entry-menu"><button type="button" className="icon-btn transaction-more" aria-label={copy.rowActions} aria-expanded={menuId===transaction.id} onClick={()=>setMenuId(menuId===transaction.id?null:transaction.id)}><MoreHorizontal size={17}/></button>
                  {menuId===transaction.id&&<div className="transaction-row-menu"><button onClick={()=>startView(transaction)}>{copy.view}</button><button onClick={()=>startEdit(transaction)}>{copy.edit}</button><button className="delete-action" onClick={()=>startDelete(transaction)}>{copy.delete}</button></div>}
                </div>
              </div>
              <div className="ledger-entry-foot">
                <span className={'type-pill ' + transaction.type}>
                  {transaction.type === 'sale' ? copy.incomeTab : transaction.type === 'purchase' ? 'Purchase' : copy.expenseKind}
                </span>
                <span className={'payment-method-pill method-' + transaction.paymentMethod.toLowerCase()}>{transaction.paymentMethod}</span>
                <span className={`verif-badge ${transaction.verificationStatus || 'user-submitted'}`}>
                  {transaction.verificationStatus || 'user-submitted'}
                </span>
                {duplicateKeys.has(transaction.id) && (
                  <span className="verif-badge warn">Duplicate?</span>
                )}
                <b className={'ledger-entry-amount amount ' + (transaction.type==='sale'?'sale':'expense')}>{transaction.type==='sale'?'+':'-'}{BDT(transaction.amount)}</b>
              </div>
            </article>):<div className="ledger-lane-empty"><Search size={19}/><b>{copy.noRows}</b></div>}
          </div>
        </section>)}
      </div>
    </section>

    {selected&&dialogMode&&<div className="transaction-dialog-backdrop" onClick={closeDialog}>
      <section className="transaction-dialog" role="dialog" aria-modal="true" aria-labelledby="transaction-dialog-title" onClick={event => event.stopPropagation()}>
        <header className="transaction-dialog-head"><div><span className="eyebrow">{selected.type==='sale'?copy.incomeTab:copy.expenseKind}</span><h2 id="transaction-dialog-title">{dialogMode==='delete'?copy.deleteQuestion:dialogMode==='edit'?copy.edit:copy.transactionDetails}</h2></div><button className="icon-btn" onClick={closeDialog} aria-label={copy.close}><X size={17}/></button></header>
        {dialogMode==='view'&&<div className="transaction-detail-grid">
          <span>{copy.description}</span><b>{selected.title}</b>
          <span>{copy.customer}</span><b>{selected.person}</b>
          <span>{copy.date}</span><b>{selected.date}</b>
          <span>{copy.method}</span><b>{selected.paymentMethod}</b>
          <span>{copy.amount}</span><b>{(selected.type==='sale'?'+':'−')+BDT(selected.amount)}</b>
          <span>Verification</span><b className={`verif-badge ${selected.verificationStatus || 'user-submitted'}`}>{selected.verificationStatus || 'user-submitted'}</b>
          {selected.invoiceNo && <><span>Invoice #</span><b>{selected.invoiceNo}</b></>}
          <div className="verif-actions-row">
            <button type="button" className="btn btn-quiet btn-sm" onClick={() => setVerification(selected.id, 'externally-matched', 'Matched with MFS / Bank statement')}>
              <ShieldCheck size={13} /> Demo: match MFS/Bank
            </button>
            <button type="button" className="btn btn-quiet btn-sm" onClick={() => setVerification(selected.id, 'counterparty-confirmed', 'Confirmed by buyer/supplier')}>
              <Check size={13} /> Demo: confirm counterparty
            </button>
          </div>
          {selected.auditTrail && selected.auditTrail.length > 0 && (
            <div className="audit-trail-box">
              <small>Modification & Verification Audit Trail</small>
              <ul>
                {selected.auditTrail.map((entry, idx) => (
                  <li key={idx}><b>{entry.action}</b> · {entry.at}{entry.note ? ` — ${entry.note}` : ''}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="transaction-dialog-buttons"><button className="btn btn-quiet" onClick={() => startEdit(selected)}>{copy.edit}</button><button className="btn transaction-delete-button" onClick={() => setDialogMode('delete')}>{copy.delete}</button></div>
        </div>}
        {dialogMode==='edit'&&draft&&<form className="transaction-edit-form" onSubmit={saveEdit}>
          <label>{copy.description}<input required value={draft.title} onChange={event => updateDraft('title',event.target.value)}/></label>
          <label>{copy.customer}<input required value={draft.person} onChange={event => updateDraft('person',event.target.value)}/></label>
          <div className="transaction-edit-grid"><label>{copy.amount}<input required type="number" min="1" value={draft.amount} onChange={event => updateDraft('amount',Number(event.target.value))}/></label><label>{copy.type}<select value={draft.type} onChange={event => updateDraft('type',event.target.value as Transaction['type'])}><option value="sale">{copy.incomeTab}</option><option value="expense">{copy.expenseKind}</option></select></label></div>
          <div className="transaction-edit-grid"><label>{copy.date}<input type="date" value={dateForInput(draft.dateKey)} onChange={event => {const value=event.target.value;setDraft(current => current?{...current,dateKey:value,date:new Intl.DateTimeFormat('en',{dateStyle:'medium'}).format(new Date(value+'T12:00:00'))}:current)}}/></label><label>{copy.method}<select value={draft.paymentMethod} onChange={event => updateDraft('paymentMethod',event.target.value as PaymentMethod)}>{paymentMethods.map(method => <option key={method}>{method}</option>)}</select></label></div>
          <div className="transaction-dialog-buttons"><button type="button" className="btn btn-quiet" onClick={() => setDialogMode('view')}>{copy.cancel}</button><button className="btn btn-primary"><Check size={15}/>{copy.save}</button></div>
        </form>}
        {dialogMode==='delete'&&<div className="transaction-delete-confirm"><p>{copy.deleteHelp}</p><div className="transaction-dialog-buttons"><button className="btn btn-quiet" onClick={() => setDialogMode('view')}>{copy.cancel}</button><button className="btn transaction-delete-button" onClick={removeTransaction}>{copy.delete}</button></div></div>}
      </section>
    </div>}
  </div>;
}
