import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Download, FileCheck2, FileText, ShieldCheck, Sparkles, Upload } from 'lucide-react';
import { Heading, ArrowRightIcon, AnimatedValue } from '../components/ui/shared';
import { BDT, type Product, type CustomerDue, type Transaction } from '../data/mockData';

type Props = { language: 'bn' | 'en'; transactions: Transaction[]; items: Product[]; dues: CustomerDue[] };
type RecordFilter = 'all' | 'done' | 'todo';
type DocKey = 'tradeLicense' | 'ownerNid' | 'merchantStatement';

export default function Credit({ language, transactions, items, dues }: Props) {
  const bn = language === 'bn';
  const navigate = useNavigate();
  const [recordFilter, setRecordFilter] = useState<RecordFilter>('all');
  const [simSales, setSimSales] = useState(false);
  const [simDues, setSimDues] = useState(false);
  const [docs, setDocs] = useState<Record<DocKey, string>>(() => {
    try {
      const saved = window.localStorage.getItem('avenor-credit-docs');
      return saved ? JSON.parse(saved) : { tradeLicense: '', ownerNid: '', merchantStatement: '' };
    } catch {
      return { tradeLicense: '', ownerNid: '', merchantStatement: '' };
    }
  });
  const gridRef = useRef<HTMLDivElement>(null);
  const prevRects = useRef<Map<string, DOMRect>>(new Map());

  useEffect(() => {
    try { window.localStorage.setItem('avenor-credit-docs', JSON.stringify(docs)); } catch { /* ignore */ }
  }, [docs]);

  const copy = bn ? {
    eyebrow: 'ব্যবসায়িক আস্থা', title: 'ক্রেডিট ও আস্থা', sub: 'আপনার ব্যবসার একটি স্পষ্ট আর্থিক প্রোফাইল তৈরি করুন।',
    story: 'আপনার ব্যবসার গল্প,', story2: 'হিসাবের খাতায় প্রমাণিত।',
    storySub: 'নিয়মিত হিসাব অংশীদারদের আপনার ব্যবসার অবস্থা বুঝতে সাহায্য করে। প্রোফাইল শক্ত করতে লেজার হালনাগাদ রাখুন।',
    checklist: 'আস্থার তালিকা দেখুন', exportBtn: 'সারাংশ প্রিন্ট / PDF',
    factors: 'আস্থার উপাদান', factorsSub: 'ব্যবসার অগ্রগতি বোঝার কিছু সংকেত',
    next: 'পরবর্তী করণীয়', nextSub: 'ছোট অভ্যাসে বড় পরিবর্তন আসে',
    record: 'প্রতিদিনের বিক্রি লিখুন', recordSub: 'নিয়মিত বিক্রির ইতিহাস ব্যবসার অগ্রগতি তুলে ধরে।',
    update: 'মজুত হালনাগাদ রাখুন', updateSub: 'সঠিক মজুতের হিসাব নগদ প্রবাহ বুঝতে সাহায্য করে।',
    follow: 'ক্রেতার বকেয়ায় খোঁজ নিন', followSub: 'পরিশোধের ধারা সময়মতো নথিভুক্ত করুন।',
    done: 'সম্পন্ন', todo: 'বাকি',
    filterAll: 'সব', filterDone: 'সম্পন্ন', filterTodo: 'বাকি',
  } : {
    eyebrow: 'BUSINESS TRUST', title: 'Credit & Trust', sub: 'Build a clear financial profile for your business.',
    story: 'Your business story,', story2: 'backed by your books.',
    storySub: 'Consistent records help partners understand how your business is doing. Keep your ledger up to date to strengthen your profile.',
    checklist: 'View trust checklist', exportBtn: 'Export summary',
    factors: 'Trust factors', factorsSub: 'Signals that help tell your business story',
    next: 'Next best steps', nextSub: 'Small habits that make a difference',
    record: 'Record sales daily', recordSub: 'A consistent sales history helps show business momentum.',
    update: 'Keep inventory current', updateSub: 'Accurate stock records add context to your cash flow.',
    follow: 'Follow up on customer dues', followSub: 'Track repayment patterns as they happen.',
    done: 'Complete', todo: 'To do',
    filterAll: 'All', filterDone: 'Complete', filterTodo: 'To do',
  };

  const sales = transactions.filter(transaction => transaction.type === 'sale');
  const income = sales.reduce((total, transaction) => total + transaction.amount, 0);
  const expenses = transactions.filter(transaction => transaction.type === 'expense').reduce((total, transaction) => total + transaction.amount, 0);
  const netFlow = income - expenses;
  const totalDues = dues.reduce((sum, due) => sum + due.amount, 0);
  const stockValue = items.reduce((sum, item) => sum + item.qty * item.costPrice, 0);
  const docCount = Object.values(docs).filter(Boolean).length;

  const { scorePct, tierLabel } = useMemo(() => {
    const effectiveTx = transactions.length + (simSales ? 10 : 0);
    const effectiveDues = Math.max(0, totalDues - (simDues ? 15000 : 0));
    const txScore = Math.min(25, effectiveTx * 3);
    const cashScore = netFlow > 0 ? Math.min(25, 14 + Math.round(netFlow / 2000)) : 8;
    const invScore = Math.min(20, items.length * 4);
    const duesScore = effectiveDues <= 10000 ? 15 : effectiveDues <= 25000 ? 11 : 6;
    const docScore = docCount * 5;
    const total = Math.min(100, Math.max(12, txScore + cashScore + invScore + duesScore + docScore));
    const tier = total >= 80 ? (bn ? 'শক্তিশালী' : 'Strong') : total >= 55 ? (bn ? 'বর্ধনশীল' : 'Growing') : (bn ? 'শুরু' : 'Building');
    return { scorePct: total, tierLabel: tier };
  }, [transactions.length, netFlow, items.length, totalDues, docCount, simSales, simDues, bn]);

  const circumference = 527.79;
  const targetOffset = Number((circumference * (1 - scorePct / 100)).toFixed(2));

  const factors = [
    { name: bn ? 'বিক্রির রেকর্ড' : 'Sales recorded', value: bn ? `${sales.length + (simSales ? 10 : 0)}টি` : `${sales.length + (simSales ? 10 : 0)}` },
    { name: bn ? 'নিট নগদ প্রবাহ' : 'Net cash flow', value: BDT(netFlow) },
    { name: bn ? 'ইনভেন্টরি মূল্য' : 'Inventory value', value: BDT(stockValue) },
    { name: bn ? 'মোট বকেয়া' : 'Outstanding dues', value: BDT(Math.max(0, totalDues - (simDues ? 15000 : 0))) },
  ];

  const steps = [
    { title: copy.record, desc: copy.recordSub, to: '/ledger' },
    { title: copy.update, desc: copy.updateSub, to: '/inventory' },
    { title: copy.follow, desc: copy.followSub, to: '/dues' },
  ];

  const streakDays = [
    { label: 'M', active: true },
    { label: 'T', active: true },
    { label: 'W', active: transactions.length >= 2 },
    { label: 'T', active: true },
    { label: 'F', active: transactions.length >= 4 },
    { label: 'S', active: simSales || transactions.length >= 5 },
    { label: 'S', active: simSales },
  ];

  const verification = [
    { key: 'tx', title: bn ? 'লেনদেন' : 'Transactions', desc: bn ? `${transactions.length}টি এন্ট্রি` : `${transactions.length} entries`, complete: transactions.length > 0, docKey: null as DocKey | null },
    { key: 'prod', title: bn ? 'পণ্য' : 'Products', desc: bn ? `${items.length}টি পণ্য` : `${items.length} products`, complete: items.length > 0, docKey: null as DocKey | null },
    { key: 'dues', title: bn ? 'ক্রেতার বকেয়া' : 'Customer dues', desc: bn ? `${dues.length}টি অ্যাকাউন্ট` : `${dues.length} accounts`, complete: dues.length > 0, docKey: null as DocKey | null },
    { key: 'sales', title: bn ? 'বিক্রির মোট' : 'Total sales', desc: BDT(income), complete: income > 0, docKey: null as DocKey | null },
    { key: 'tradeLicense', title: bn ? 'ট্রেড লাইসেন্স' : 'Trade license', desc: docs.tradeLicense || (bn ? 'নথি সংযুক্ত করুন' : 'Attach document'), complete: Boolean(docs.tradeLicense), docKey: 'tradeLicense' as DocKey },
    { key: 'ownerNid', title: bn ? 'মালিকের এনআইডি' : 'Owner NID', desc: docs.ownerNid || (bn ? 'পরিচয়পত্র যোগ করুন' : 'Verify owner ID'), complete: Boolean(docs.ownerNid), docKey: 'ownerNid' as DocKey },
    { key: 'merchantStatement', title: bn ? 'bKash / Nagad স্টেটমেন্ট' : 'bKash / Nagad statement', desc: docs.merchantStatement || (bn ? 'মার্চেন্ট স্টেটমেন্ট' : 'Attach statement'), complete: Boolean(docs.merchantStatement), docKey: 'merchantStatement' as DocKey },
  ];

  const availableRecords = verification.filter(item => item.complete).length;

  const filteredVerification = verification.filter(item => {
    if (recordFilter === 'done') return item.complete;
    if (recordFilter === 'todo') return !item.complete;
    return true;
  });

  const applyFilter = (next: RecordFilter) => {
    if (next === recordFilter) return;
    const grid = gridRef.current;
    if (grid) {
      const snapshot = new Map<string, DOMRect>();
      grid.querySelectorAll<HTMLElement>('[data-flip-key]').forEach(el => {
        snapshot.set(el.dataset.flipKey!, el.getBoundingClientRect());
      });
      prevRects.current = snapshot;
    }
    setRecordFilter(next);
  };

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid || prevRects.current.size === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      prevRects.current.clear();
      return;
    }

    const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
    grid.querySelectorAll<HTMLElement>('[data-flip-key]').forEach((el, idx) => {
      const key = el.dataset.flipKey!;
      const oldRect = prevRects.current.get(key);
      const newRect = el.getBoundingClientRect();

      if (oldRect) {
        const dx = oldRect.left - newRect.left;
        const dy = oldRect.top - newRect.top;
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          el.animate(
            [{ transform: `translate3d(${dx}px, ${dy}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
            { duration: 340, easing: ease }
          );
        }
      } else {
        el.animate(
          [{ opacity: 0, transform: 'translate3d(0, 12px, 0) scale(0.98)' }, { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }],
          { duration: 320, delay: idx * 35, easing: ease, fill: 'both' }
        );
      }
    });
    prevRects.current.clear();
  }, [recordFilter]);

  const handleDocUpload = (docKey: DocKey, fileName?: string) => {
    setDocs(current => ({
      ...current,
      [docKey]: fileName || (current[docKey] ? '' : 'Verified locally'),
    }));
  };

  return <>
    <Heading
      eyebrow={copy.eyebrow}
      title={copy.title}
      sub={copy.sub}
      action={
        <button type="button" className="btn btn-primary credit-export-btn" onClick={() => window.print()}>
          <Download size={15} /> {copy.exportBtn}
        </button>
      }
    />

    <section className="credit-hero panel">
      <div className="credit-copy">
        <span className="credit-label"><ShieldCheck size={15} /> {bn ? 'আপনার বর্তমান ব্যবসায়িক তথ্য' : 'YOUR CURRENT BUSINESS DATA'}</span>
        <h2>{copy.story}<br />{copy.story2}</h2>
        <p>{copy.storySub}</p>
        <button className="btn btn-primary" onClick={() => document.getElementById('credit-checklist')?.scrollIntoView({ behavior: 'smooth' })}>
          {copy.checklist}<ArrowRightIcon />
        </button>
      </div>
      <div className="score-dial">
        <svg className="score-dial-ring" viewBox="0 0 180 180" aria-hidden="true">
          <circle className="score-dial-track" cx="90" cy="90" r="84" fill="none" stroke="#d5decf" strokeWidth="10" />
          <circle
            className="score-dial-progress"
            cx="90"
            cy="90"
            r="84"
            fill="none"
            stroke="#6f917c"
            strokeWidth="10"
            strokeLinecap="round"
            style={{ strokeDashoffset: targetOffset }}
          />
        </svg>
        <div className="score-inner">
          <strong className="tabular-nums"><AnimatedValue value={`${scorePct}%`} /></strong>
        </div>
      </div>
      <div className="hero-decoration" />
    </section>

    <div className="content-grid credit-grid">
      <section className="panel">
        <div className="section-head">
          <div><h2>{copy.factors}</h2><p>{copy.factorsSub}</p></div>
          <span className="sample-tag">{bn ? 'লাইভ তথ্য' : 'LIVE DATA'}</span>
        </div>
        {factors.map((factor, index) => (
          <div className="factor" key={factor.name}>
            <div className="factor-line">
              <span><i className={`factor-icon factor-${index}`}><Check size={13} /></i>{factor.name}</span>
              <b className="tabular-nums">{factor.value}</b>
            </div>
          </div>
        ))}

        <div className="credit-streak">
          <span>{bn ? 'সাপ্তাহিক ধারাবাহিকতা' : '7-DAY CONSISTENCY'}</span>
          <div className="credit-streak-dots" aria-label={bn ? 'সাপ্তাহিক হিসাবের ধারাবাহিকতা' : '7-day bookkeeping consistency'}>
            {streakDays.map((day, i) => (
              <span key={i} className={day.active ? 'active' : ''}>{day.label}</span>
            ))}
          </div>
        </div>

        <div className="credit-simulator">
          <small>{bn ? 'প্রস্তুতি সিমুলেটর' : 'WHAT-IF SIMULATOR'}</small>
          <div className="credit-sim-pills">
            <button
              type="button"
              className={simSales ? 'active' : ''}
              aria-pressed={simSales}
              onClick={() => setSimSales(s => !s)}
            >
              {bn ? '+১০টি বিক্রি যোগ করলে' : '+10 sales recorded'}
            </button>
            <button
              type="button"
              className={simDues ? 'active' : ''}
              aria-pressed={simDues}
              onClick={() => setSimDues(s => !s)}
            >
              {bn ? '৳১৫,০০০ বকেয়া আদায়' : 'Collect ৳15k dues'}
            </button>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-head">
          <div><h2>{copy.next}</h2><p>{copy.nextSub}</p></div>
          <Sparkles size={18} className="muted-icon" />
        </div>
        {steps.map((step, index) => (
          <button
            type="button"
            className="step-row step-row-btn"
            key={step.title}
            onClick={() => navigate(step.to)}
          >
            <span className="step-num">0{index + 1}</span>
            <div><b>{step.title}</b><small>{step.desc}</small></div>
            <ChevronRight size={16} />
          </button>
        ))}
      </section>
    </div>

    <section className="panel readiness" id="credit-checklist">
      <div className="section-head credit-checklist-head">
        <div>
          <h2>{bn ? 'আপনার ব্যবসার রেকর্ড ও নথি' : 'Your business records & documents'}</h2>
          <p>{bn ? 'এই সারাংশ আপনার সংরক্ষিত তথ্য ও নথি থেকে তৈরি।' : 'This summary is built from your saved records and uploaded verification.'}</p>
        </div>
        <div className="credit-checklist-controls">
          <div className="credit-filter-pills" role="group" aria-label={bn ? 'রেকর্ড ফিল্টার' : 'Filter records'}>
            {([['all', copy.filterAll], ['done', copy.filterDone], ['todo', copy.filterTodo]] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={recordFilter === key ? 'active' : ''}
                aria-pressed={recordFilter === key}
                onClick={() => applyFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="status-pill tabular-nums">{bn ? `${availableRecords}/${verification.length} বিভাগ` : `${availableRecords}/${verification.length} complete`}</span>
        </div>
      </div>

      <div className="verify-grid" ref={gridRef}>
        {filteredVerification.length > 0 ? filteredVerification.map(item => (
          <div className="verify-item" key={item.key} data-flip-key={item.key}>
            <span className={item.complete ? 'verified' : 'unverified'}>
              {item.complete ? <Check size={15} /> : item.docKey ? <FileCheck2 size={15} /> : <FileText size={15} />}
            </span>
            <div>
              <b>{item.title}</b>
              <small>{item.desc}</small>
            </div>
            {item.docKey ? (
              <label className={`mini-doc-btn${item.complete ? ' done' : ''}`}>
                <Upload size={12} />
                <span>{item.complete ? copy.done : (bn ? 'যোগ করুন' : 'Attach')}</span>
                <input
                  type="file"
                  className="sr-only"
                  onChange={event => {
                    const file = event.target.files?.[0];
                    if (file) handleDocUpload(item.docKey!, file.name);
                  }}
                />
              </label>
            ) : (
              <span className={`mini-status ${item.complete ? 'done' : ''}`}>{item.complete ? copy.done : copy.todo}</span>
            )}
          </div>
        )) : (
          <p className="credit-empty-filter">{bn ? 'এই ফিল্টারে কোনো আইটেম নেই।' : 'No items match this filter.'}</p>
        )}
      </div>
      <p className="disclaimer">{bn ? 'এই সারাংশ আপনার সংরক্ষিত ব্যবসায়িক তথ্য দেখায়; এটি ঋণ বা অর্থায়নের নিশ্চয়তা নয়।' : 'This summary reflects your saved business information; it does not guarantee credit or financing.'}</p>
    </section>
  </>;
}
