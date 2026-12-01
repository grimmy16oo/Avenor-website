import { useState } from 'react';
import { Check, X } from 'lucide-react';
import type { PaymentMethod } from '../data/mockData';

function EntryModal({kind,close,save}:{kind:'sale'|'expense';close:()=>void;save:(title:string,amount:number,person:string,paymentMethod:PaymentMethod)=>void}) {
  const [desc,setDesc] = useState(''); const [amount,setAmount] = useState(''); const [person,setPerson] = useState(''); const [paymentMethod,setPaymentMethod] = useState<PaymentMethod>('Cash');
  return <div className="modal-backdrop" onClick={close}><form className="modal-card" onClick={event=>event.stopPropagation()} onSubmit={event=>{event.preventDefault();save(desc,Number(amount),person||'Maya Boutique',paymentMethod);}}>
    <div className="modal-head"><div><div className="eyebrow">NEW TRANSACTION</div><h2>{kind==='sale'?'Record a sale':'Add an expense'}</h2><p>Enter the details to update your books.</p></div><button type="button" className="icon-btn" onClick={close} aria-label="Close"><X size={18}/></button></div>
    <label>{kind==='sale'?'Sale description':'Expense description'}<input required autoFocus value={desc} onChange={event=>setDesc(event.target.value)} placeholder={kind==='sale'?'e.g. Cotton saree':'e.g. Stock purchase'}/></label>
    <label>Amount (BDT)<div className="money-input"><span>৳</span><input required type="number" min="1" value={amount} onChange={event=>setAmount(event.target.value)} placeholder="0.00"/></div></label>
    <label>Customer / payee<input value={person} onChange={event=>setPerson(event.target.value)} placeholder="e.g. Rahim Store"/></label>
    <label>Payment method<select value={paymentMethod} onChange={event=>setPaymentMethod(event.target.value as PaymentMethod)}><option>Cash</option><option>bKash</option><option>Nagad</option><option>Bank</option></select></label>
    <div className="modal-buttons"><button type="button" className="btn btn-quiet" onClick={close}>Cancel</button><button className="btn btn-primary"><Check size={16}/> Save {kind==='sale'?'sale':'expense'}</button></div>
  </form></div>;
}
export default EntryModal;
