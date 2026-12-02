import { useMemo, useState, type FormEvent } from 'react';
import { Bell, CalendarDays, Check, CircleDollarSign, MessageCircle, X } from 'lucide-react';
import { BDT, type CustomerDue, type PaymentMethod, type SupplierPayable } from '../data/mockData';
import { Heading, Metric } from '../components/ui/shared';

type Props = {
  dues: CustomerDue[];
  payables?: SupplierPayable[];
  notify: (message: string) => void;
  recordPayment: (name: string, amount: number, method?: PaymentMethod) => void;
  recordPayablePayment?: (id: string, amount: number, method?: PaymentMethod) => void;
};
type Filter = 'all' | 'overdue';

export default function Dues({ dues, payables = [], notify, recordPayment, recordPayablePayment }: Props) {
  const [ledgerMode, setLedgerMode] = useState<'receivables' | 'payables'>('receivables');
  const [filter, setFilter] = useState<Filter>('all');
  const [selected,setSelected]=useState<CustomerDue|null>(null);
  const [amount,setAmount]=useState('');
  const [method,setMethod]=useState<PaymentMethod>('Cash');
  const ordered=useMemo(()=>[...dues].sort((a,b)=>(Number.parseInt(b.since,10)||0)-(Number.parseInt(a.since,10)||0)),[dues]);
  const visible=ordered.filter(due=>filter==='all'||(Number.parseInt(due.since,10)||0)>=14);
  const total=dues.reduce((sum,due)=>sum+due.amount,0);
  const overdue=dues.filter(due=>(Number.parseInt(due.since,10)||0)>=14).reduce((sum,due)=>sum+due.amount,0);
  const payablesTotal = payables.reduce((sum, p) => sum + p.amount, 0);
  const openPayment=(due:CustomerDue)=>{setSelected(due);setAmount(String(due.amount));setMethod('Cash');};
  const submitPayment=(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    const value=Number(amount);
    if(!selected||!Number.isFinite(value)||value<=0||value>selected.amount){notify('Enter a payment amount up to the outstanding balance.');return;}
    recordPayment(selected.name,value,method);setSelected(null);
  };
  const reminder=(due:CustomerDue)=>`Hello ${due.name}, a friendly reminder about your outstanding balance of ${BDT(due.amount)}.`;
  const reminderLink=(due:CustomerDue)=>`https://wa.me/?text=${encodeURIComponent(reminder(due))}`;

  return <>
    <Heading
      eyebrow="RECEIVABLES & PAYABLES"
      title={ledgerMode === 'receivables' ? 'Receivables (Customer dues)' : 'Payables (Supplier bills)'}
      sub="Track money customers owe you and upcoming supplier payments in one place."
      action={
        <div className="tabs" role="group" aria-label="Switch receivables or payables">
          <button type="button" className={ledgerMode === 'receivables' ? 'active' : ''} onClick={() => setLedgerMode('receivables')}>
            Receivables ({dues.length})
          </button>
          <button type="button" className={ledgerMode === 'payables' ? 'active' : ''} onClick={() => setLedgerMode('payables')}>
            Payables ({payables.length})
          </button>
        </div>
      }
    />
    <div className="ledger-stats dues-kpis">
      <Metric title="Customer receivables" value={BDT(total)} change={`${dues.length} customers`} trend="neutral" icon={CircleDollarSign} hint="owe your business" image="/assets/dues-outstanding.jpg"/>
      <Metric title="Overdue receivables" value={BDT(overdue)} change={`${dues.filter(due=>(Number.parseInt(due.since,10)||0)>=14).length} customers`} trend="down" icon={CalendarDays} hint="14 days or more" image="/assets/dues-overdue.jpg"/>
      <Metric title="Supplier payables" value={BDT(payablesTotal)} change={`${payables.length} suppliers`} trend="neutral" icon={Check} hint="you owe suppliers" image="/assets/dues-collected.jpg"/>
    </div>
    {ledgerMode === 'receivables' ? (
      <section className="panel ledger-panel dues-page-panel">
        <div className="list-toolbar"><div><h2>Customer balances</h2><p>{visible.length} of {dues.length} customers · Follow up on outstanding payments</p></div><div className="tabs" role="group" aria-label="Filter customer balances"><button className={filter==='all'?'active':''} aria-pressed={filter==='all'} onClick={()=>setFilter('all')}>All customers</button><button className={filter==='overdue'?'active':''} aria-pressed={filter==='overdue'} onClick={()=>setFilter('overdue')}>Overdue</button></div></div>
        <div className="dues-list">{visible.map((due,index)=>{const days=Number.parseInt(due.since,10)||0;return <article className="dues-list-row" key={due.name}><div className={`avatar avatar-${index}`}>{due.name[0]}</div><div className="due-person"><b>{due.name}</b><small>{due.area}{due.invoiceNo ? ` · #${due.invoiceNo}` : ''}</small></div><span className={`age-pill ${days>=14?'overdue':''}`}>{due.since} ago</span><strong className="due-amount">{BDT(due.amount)}</strong><div className="dues-row-actions"><a className="btn btn-quiet" href={reminderLink(due)} target="_blank" rel="noreferrer"><MessageCircle size={15}/> WhatsApp remind</a><button className="btn btn-primary" onClick={()=>openPayment(due)}><Check size={15}/> Record payment</button></div></article>;})}{visible.length===0&&<div className="ledger-empty-state">No customer balances match this filter.</div>}</div>
      </section>
    ) : (
      <section className="panel ledger-panel dues-page-panel">
        <div className="list-toolbar">
          <div><h2>Supplier payables</h2><p>{payables.length} active supplier bills</p></div>
          <button className="btn btn-quiet" onClick={async()=>{const text=ordered.map(reminder).join('\n\n');try{await navigator.clipboard.writeText(text);notify('Reminder messages copied.');}catch{notify('Copy unavailable.');}}}><Bell size={15}/> Copy customer reminders</button>
        </div>
        <div className="dues-list">
          {payables.map((pay, index) => (
            <article className="dues-list-row" key={pay.id}>
              <div className={`avatar avatar-${index % 3}`}>{pay.supplier[0]}</div>
              <div className="due-person">
                <b>{pay.supplier}</b>
                <small>{pay.category} · #{pay.invoiceNo}</small>
              </div>
              <span className="age-pill">Due {pay.dueDate}</span>
              <strong className="due-amount">{BDT(pay.amount)}</strong>
              <div className="dues-row-actions">
                <span className="pill-soft">{pay.status}</span>
                {recordPayablePayment && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => recordPayablePayment(pay.id, pay.amount, 'Bank')}
                  >
                    <Check size={15} /> Settle bill
                  </button>
                )}
              </div>
            </article>
          ))}
          {payables.length === 0 && <div className="ledger-empty-state">All supplier bills are settled.</div>}
        </div>
      </section>
    )}
    {selected&&<div className="modal-backdrop" onClick={()=>setSelected(null)}><form className="modal-card dues-payment-form" role="dialog" aria-modal="true" aria-labelledby="dues-payment-title" onClick={event=>event.stopPropagation()} onSubmit={submitPayment}><div className="modal-head"><div><span className="eyebrow">PAYMENT RECEIVED</span><h2 id="dues-payment-title">{selected.name}</h2><p>Outstanding balance: {BDT(selected.amount)}</p></div><button type="button" className="icon-btn" aria-label="Close payment form" onClick={()=>setSelected(null)}><X size={18}/></button></div><label>Amount received (BDT)<input autoFocus required type="number" min="1" max={selected.amount} step="1" value={amount} onChange={event=>setAmount(event.target.value)}/></label><label>Payment method<select value={method} onChange={event=>setMethod(event.target.value as PaymentMethod)}><option>Cash</option><option>bKash</option><option>Nagad</option><option>Bank</option></select></label><div className="transaction-dialog-buttons"><button type="button" className="btn btn-quiet" onClick={()=>setSelected(null)}>Cancel</button><button className="btn btn-primary"><Check size={15}/> Save payment</button></div></form></div>}
  </>;
}
