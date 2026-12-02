import { useMemo, useState, type FormEvent } from 'react';
import { Bell, CalendarDays, Check, CircleDollarSign, MessageCircle, X } from 'lucide-react';
import { BDT, type CustomerDue, type PaymentMethod } from '../data/mockData';
import { Heading, Metric } from '../components/ui/shared';

type Props = { dues:CustomerDue[]; notify:(message:string)=>void; recordPayment:(name:string,amount:number,method?:PaymentMethod)=>void };
type Filter = 'all'|'overdue';

export default function Dues({dues,notify,recordPayment}:Props) {
  const [filter,setFilter]=useState<Filter>('all');
  const [selected,setSelected]=useState<CustomerDue|null>(null);
  const [amount,setAmount]=useState('');
  const [method,setMethod]=useState<PaymentMethod>('Cash');
  const ordered=useMemo(()=>[...dues].sort((a,b)=>(Number.parseInt(b.since,10)||0)-(Number.parseInt(a.since,10)||0)),[dues]);
  const visible=ordered.filter(due=>filter==='all'||(Number.parseInt(due.since,10)||0)>=14);
  const total=dues.reduce((sum,due)=>sum+due.amount,0);
  const overdue=dues.filter(due=>(Number.parseInt(due.since,10)||0)>=14).reduce((sum,due)=>sum+due.amount,0);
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
    <Heading eyebrow="GET PAID ON TIME" title="Dues tracker" sub="Stay on top of customer balances and follow-ups." action={<button className="btn btn-quiet" onClick={async()=>{const text=ordered.map(reminder).join('\n\n');try{await navigator.clipboard.writeText(text);notify('Reminder messages copied. Send them to customers when ready.');}catch{notify('Use the WhatsApp buttons beside each customer to send a reminder.');}}}><Bell size={15}/> Copy reminders</button>}/>
    <div className="ledger-stats dues-kpis">
      <Metric title="Total outstanding" value={BDT(total)} change={`${dues.length} customers`} trend="neutral" icon={CircleDollarSign} hint="owe your business" image="/assets/dues-outstanding.jpg"/>
      <Metric title="Overdue" value={BDT(overdue)} change={`${dues.filter(due=>(Number.parseInt(due.since,10)||0)>=14).length} customers`} trend="down" icon={CalendarDays} hint="14 days or more" image="/assets/dues-overdue.jpg"/>
      <Metric title="Collected this month" value={BDT(24600)} change="18.4%" trend="up" icon={Check} hint="vs. last month" image="/assets/dues-collected.jpg"/>
    </div>
    <section className="panel ledger-panel dues-page-panel">
      <div className="list-toolbar"><div><h2>Customer balances</h2><p>{visible.length} of {dues.length} customers · Follow up on outstanding payments</p></div><div className="tabs" role="group" aria-label="Filter customer balances"><button className={filter==='all'?'active':''} aria-pressed={filter==='all'} onClick={()=>setFilter('all')}>All customers</button><button className={filter==='overdue'?'active':''} aria-pressed={filter==='overdue'} onClick={()=>setFilter('overdue')}>Overdue</button></div></div>
      <div className="dues-list">{visible.map((due,index)=>{const days=Number.parseInt(due.since,10)||0;return <article className="dues-list-row" key={due.name}><div className={`avatar avatar-${index}`}>{due.name[0]}</div><div className="due-person"><b>{due.name}</b><small>{due.area}</small></div><span className={`age-pill ${days>=14?'overdue':''}`}>{due.since} ago</span><strong className="due-amount">{BDT(due.amount)}</strong><div className="dues-row-actions"><a className="btn btn-quiet" href={reminderLink(due)} target="_blank" rel="noreferrer"><MessageCircle size={15}/> WhatsApp remind</a><button className="btn btn-primary" onClick={()=>openPayment(due)}><Check size={15}/> Record payment</button></div></article>;})}{visible.length===0&&<div className="ledger-empty-state">No customer balances match this filter.</div>}</div>
    </section>
    {selected&&<div className="modal-backdrop" onClick={()=>setSelected(null)}><form className="modal-card dues-payment-form" role="dialog" aria-modal="true" aria-labelledby="dues-payment-title" onClick={event=>event.stopPropagation()} onSubmit={submitPayment}><div className="modal-head"><div><span className="eyebrow">PAYMENT RECEIVED</span><h2 id="dues-payment-title">{selected.name}</h2><p>Outstanding balance: {BDT(selected.amount)}</p></div><button type="button" className="icon-btn" aria-label="Close payment form" onClick={()=>setSelected(null)}><X size={18}/></button></div><label>Amount received (BDT)<input autoFocus required type="number" min="1" max={selected.amount} step="1" value={amount} onChange={event=>setAmount(event.target.value)}/></label><label>Payment method<select value={method} onChange={event=>setMethod(event.target.value as PaymentMethod)}><option>Cash</option><option>bKash</option><option>Nagad</option><option>Bank</option></select></label><div className="transaction-dialog-buttons"><button type="button" className="btn btn-quiet" onClick={()=>setSelected(null)}>Cancel</button><button className="btn btn-primary"><Check size={15}/> Save payment</button></div></form></div>}
  </>;
}
