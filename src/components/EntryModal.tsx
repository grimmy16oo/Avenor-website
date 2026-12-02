import { useState } from 'react';
import { Check, Search, ShoppingBag, X } from 'lucide-react';
import { BDT, type PaymentMethod, type Product, type VaultDocument } from '../data/mockData';

const METHODS: PaymentMethod[] = ['Cash', 'bKash', 'Nagad', 'Bank'];

function EntryModal({
  kind,
  language = 'en',
  products = [],
  documents = [],
  close,
  save,
}: {
  kind: 'sale' | 'expense' | 'purchase';
  language?: 'bn' | 'en';
  products?: Product[];
  documents?: VaultDocument[];
  close: () => void;
  save: (
    title: string,
    amount: number,
    person: string,
    paymentMethod: PaymentMethod,
    extra?: {
      typeOverride?: 'sale' | 'expense' | 'purchase';
      category?: string;
      invoiceNo?: string;
      linkedDocId?: string;
      productName?: string;
      productQty?: number;
    },
  ) => void;
}) {
  const [entryType, setEntryType] = useState<'sale' | 'expense' | 'purchase'>(kind);
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [person, setPerson] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [category, setCategory] = useState(
    kind === 'sale' ? 'Retail Sales' : kind === 'purchase' ? 'Inventory Purchase' : 'Operating Expense',
  );
  const [invoiceNo, setInvoiceNo] = useState('');
  const [linkedDocId, setLinkedDocId] = useState('');
  const [productName, setProductName] = useState('');
  const [productQty, setProductQty] = useState('1');

  const bn = language === 'bn';
  const isSale = entryType === 'sale';
  const isPurchase = entryType === 'purchase';
  const numericAmount = Number(amount) || 0;
  const formattedTotal = BDT(numericAmount);
  const todayLabel = new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="modal-backdrop" onClick={close}>
      <form
        className={`modal-card checkbook-modal ${isSale ? 'is-sale' : 'is-expense'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="entry-modal-title"
        onClick={event => event.stopPropagation()}
        onSubmit={event => {
          event.preventDefault();
          save(desc.trim(), Number(amount), person.trim() || 'Maya Boutique', paymentMethod, {
            typeOverride: entryType,
            category,
            invoiceNo: invoiceNo.trim() || undefined,
            linkedDocId: linkedDocId || undefined,
            productName: productName || undefined,
            productQty: productName ? Math.max(1, Number(productQty) || 1) : undefined,
          });
        }}
      >
        <div className="checkbook-form-pane">
          <div className="modal-head">
            <div>
              <div className="eyebrow">{bn ? 'নতুন লেনদেন' : 'NEW TRANSACTION'}</div>
              <h2 id="entry-modal-title">
                {bn
                  ? isSale
                    ? 'বিক্রি লিখুন'
                    : isPurchase
                      ? 'ক্রয় রেকর্ড করুন'
                      : 'খরচ যোগ করুন'
                  : isSale
                    ? 'Record a sale'
                    : isPurchase
                      ? 'Record a purchase'
                      : 'Add an expense'}
              </h2>
              <p>{bn ? 'আপনার হিসাবের খাতা হালনাগাদ করতে তথ্য দিন।' : 'Enter the details to update your books.'}</p>
            </div>
            <button type="button" className="icon-btn checkbook-close" onClick={close} aria-label="Close">
              <X size={17} />
            </button>
          </div>

          <div className="checkbook-method-pills" role="group" aria-label="Transaction type">
            {(['sale', 'purchase', 'expense'] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={`checkbook-method-pill${entryType === t ? ' active' : ''}`}
                onClick={() => {
                  setEntryType(t);
                  setCategory(t === 'sale' ? 'Retail Sales' : t === 'purchase' ? 'Inventory Purchase' : 'Operating Expense');
                }}
              >
                {t === 'sale' ? (bn ? 'বিক্রি' : 'Sale') : t === 'purchase' ? (bn ? 'ক্রয়' : 'Purchase') : (bn ? 'খরচ' : 'Expense')}
              </button>
            ))}
          </div>

          <label className="checkbook-field">
            <span>{bn ? (isSale ? 'বিক্রির বিবরণ' : isPurchase ? 'ক্রয়ের বিবরণ' : 'খরচের বিবরণ') : (isSale ? 'Sale description' : isPurchase ? 'Purchase description' : 'Expense description')}</span>
            <div className="checkbook-input-wrap">
              <input
                required
                autoFocus
                value={desc}
                onChange={event => setDesc(event.target.value)}
                placeholder={isSale ? (bn ? 'যেমন: কটন শাড়ি' : 'e.g. Embroidered Panjabi') : (bn ? 'যেমন: কাপড় কেনা' : isPurchase ? 'e.g. Fabric supply' : 'e.g. Shop rent')}
              />
              <ShoppingBag size={15} className="checkbook-field-icon" aria-hidden="true" />
            </div>
          </label>

          <label className="checkbook-field">
            <span>{bn ? 'পরিমাণ (টাকা)' : 'Amount (BDT)'}</span>
            <div className="checkbook-amount-wrap">
              <span>৳</span>
              <input
                required
                type="number"
                min="1"
                step="any"
                value={amount}
                onChange={event => setAmount(event.target.value)}
                placeholder="0.00"
              />
            </div>
          </label>

          <label className="checkbook-field">
            <span>{bn ? 'ক্রেতা / প্রাপক' : 'Customer / payee'}</span>
            <div className="checkbook-input-wrap">
              <input
                value={person}
                onChange={event => setPerson(event.target.value)}
                placeholder={isSale ? (bn ? 'যেমন: রহিম স্টোর' : 'e.g. Rahim Store') : (bn ? 'যেমন: ইসলামপুর টেক্সটাইল' : 'e.g. Islampur Textiles')}
              />
              <Search size={15} className="checkbook-field-icon" aria-hidden="true" />
            </div>
          </label>

          <div className="checkbook-field">
            <span>{bn ? 'পেমেন্টের মাধ্যম' : 'Payment method'}</span>
            <div className="checkbook-method-pills" role="radiogroup" aria-label={bn ? 'পেমেন্টের মাধ্যম' : 'Payment method'}>
              {METHODS.map(method => {
                const active = paymentMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`checkbook-method-pill method-${method.toLowerCase()}${active ? ' active' : ''}`}
                    onClick={() => setPaymentMethod(method)}
                  >
                    {active && <Check size={12} />}
                    <span>{method}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="entry-extra-grid">
            <label className="checkbook-field">
              <span>{bn ? 'ক্যাটাগরি' : 'Category'}</span>
              <input value={category} onChange={e => setCategory(e.target.value)} />
            </label>
            <label className="checkbook-field">
              <span>{bn ? 'ইনভয়েস নং (ঐচ্ছিক)' : 'Invoice # (optional)'}</span>
              <input value={invoiceNo} onChange={e => setInvoiceNo(e.target.value)} placeholder="e.g. INV-2026-105" />
            </label>
          </div>

          {(products.length > 0 || documents.length > 0) && (
            <div className="entry-extra-grid">
              {products.length > 0 && (isSale || isPurchase) && (
                <label className="checkbook-field">
                  <span>{bn ? 'ইনভেন্টরি পণ্য যুক্ত করুন' : 'Link inventory item'}</span>
                  <div className="entry-inv-row">
                    <select value={productName} onChange={e => setProductName(e.target.value)}>
                      <option value="">{bn ? 'কোনো পণ্য নয়' : 'None'}</option>
                      {products.map(p => (
                        <option key={p.name} value={p.name}>
                          {p.name} ({p.qty})
                        </option>
                      ))}
                    </select>
                    {productName && (
                      <input
                        type="number"
                        min="1"
                        value={productQty}
                        onChange={e => setProductQty(e.target.value)}
                        aria-label="Quantity"
                        className="qty-mini-input"
                      />
                    )}
                  </div>
                </label>
              )}
              {documents.length > 0 && (
                <label className="checkbook-field">
                  <span>{bn ? 'নথি / রসিদ সংযুক্তি' : 'Attach Vault document'}</span>
                  <select value={linkedDocId} onChange={e => setLinkedDocId(e.target.value)}>
                    <option value="">{bn ? 'রসিদ নেই (User-submitted)' : 'None (User-submitted)'}</option>
                    {documents.map(doc => (
                      <option key={doc.id} value={doc.id}>
                        {doc.title}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          )}

          <div className="checkbook-actions">
            <button type="button" className="btn btn-quiet" onClick={close}>
              {bn ? 'বাতিল' : 'Cancel'}
            </button>
            <button type="submit" className="btn btn-primary checkbook-save-btn">
              <Check size={15} />
              {bn ? (isSale ? 'বিক্রি সংরক্ষণ করুন' : isPurchase ? 'ক্রয় সংরক্ষণ করুন' : 'খরচ সংরক্ষণ করুন') : (isSale ? 'Save sale' : isPurchase ? 'Save purchase' : 'Save expense')}
            </button>
          </div>
        </div>

        <aside className="checkbook-stub" aria-label={bn ? 'চেকবুক সারাংশ' : 'Checkbook ledger stub'}>
          <div className="checkbook-stub-head">
            <small>{bn ? (isSale ? 'সাময়িক রসিদ' : isPurchase ? 'সাময়িক ক্রয়' : 'সাময়িক ব্যয়') : (isSale ? 'TENTATIVE RECEIPT' : isPurchase ? 'TENTATIVE PURCHASE' : 'TENTATIVE EXPENSE')}</small>
            <strong>Avenor Ledger</strong>
          </div>

          <div className="checkbook-perforation" aria-hidden="true" />

          <div className="checkbook-stub-rows">
            <div>
              <span>{bn ? 'বিবরণ' : 'ITEM'}</span>
              <b>{desc.trim() || (isSale ? (bn ? 'নতুন বিক্রি' : 'New sale') : isPurchase ? (bn ? 'নতুন ক্রয়' : 'New purchase') : (bn ? 'নতুন খরচ' : 'New expense'))}</b>
            </div>
            <div>
              <span>{isSale ? (bn ? 'ক্রেতা' : 'CUSTOMER') : (bn ? 'প্রাপক' : 'PAYEE')}</span>
              <b>{person.trim() || 'Maya Boutique'}</b>
            </div>
            <div>
              <span>{bn ? 'পেমেন্ট' : 'PAYMENT'}</span>
              <b>{paymentMethod}</b>
            </div>
            <div>
              <span>{bn ? 'তারিখ' : 'DATE'}</span>
              <b>{todayLabel}</b>
            </div>
          </div>

          <div className="checkbook-stub-total">
            <small>{bn ? 'আনুমানিক মোট' : 'ESTIMATED TOTAL'}</small>
            <span>{isSale ? 'মোট টাকা' : isPurchase ? 'মোট ক্রয়' : 'মোট খরচ'}</span>
            <strong>{formattedTotal}</strong>
          </div>

          <div className="checkbook-stamp" aria-hidden="true">
            <svg viewBox="0 0 180 68" className="checkbook-stamp-svg" fill="none">
              <g transform="rotate(-7 90 34)">
                <text
                  x="90"
                  y="24"
                  textAnchor="middle"
                  fill="currentColor"
                  fontSize="16"
                  fontStyle="italic"
                  fontFamily="'Instrument Serif', serif"
                  letterSpacing="0.2"
                >
                  Check/Verified
                </text>
                {/* Handwritten flourish before Avenor */}
                <path
                  d="M46 46c-5-2-9 2-7 5 2 3 8 1 11-3 2-3 5-5 8-3 2 1 1 4-2 5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Handwritten Avenor signature */}
                <text
                  x="104"
                  y="52"
                  textAnchor="middle"
                  fill="currentColor"
                  fontSize="24"
                  fontStyle="italic"
                  fontFamily="'Instrument Serif', serif"
                  letterSpacing="0.3"
                >
                  Avenor
                </text>
              </g>
            </svg>
          </div>
        </aside>
      </form>
    </div>
  );
}

export default EntryModal;
