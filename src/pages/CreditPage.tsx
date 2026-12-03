import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Download, FileCheck2, FileText, ShieldCheck, Sparkles, Upload } from 'lucide-react';
import { useAvenor } from '../context/AvenorStore';
import { BDT } from '../data/mockData';
import { AnimatedValue, ArrowRightIcon, Heading } from '../components/ui/shared';

type RecordFilter = 'all' | 'done' | 'todo';

export default function CreditPage() {
  const {
    language,
    sales: transactions,
    items,
    dues,
    documents,
    microloans,
    invoiceApps,
  } = useAvenor();

  const bn = language === 'bn';
  const navigate = useNavigate();
  const [recordFilter, setRecordFilter] = useState<RecordFilter>('all');
  const [simSales, setSimSales] = useState(false);
  const [simDues, setSimDues] = useState(false);
  const [simDocs, setSimDocs] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const prevRects = useRef<Map<string, DOMRect>>(new Map());

  const salesRows = transactions.filter((t) => t.type === 'sale');
  const income = salesRows.reduce((total, t) => total + t.amount, 0);
  const expenses = transactions
    .filter((t) => t.type === 'expense' || t.type === 'purchase')
    .reduce((total, t) => total + t.amount, 0);
  const netFlow = income - expenses;
  const totalDues = dues.reduce((sum, d) => sum + d.amount, 0);
  const stockValue = items.reduce((sum, item) => sum + item.qty * item.costPrice, 0);
  const confirmedDocs = documents.filter((d) => d.ocrStatus === 'Confirmed').length;
  const installmentsPaid = microloans.reduce((s, m) => s + m.installmentsPaid, 0);

  const hasTradeLicence = documents.some((d) => d.category === 'Trade Licence & Registration');
  const hasBankOrMfs = documents.some((d) => d.category === 'Bank / MFS Statement');
  const hasTaxDoc = documents.some((d) => d.category === 'Tax & Financial');

  const { scorePct, tierLabel, indicativeBand } = useMemo(() => {
    const effectiveTx = transactions.length + (simSales ? 10 : 0);
    const effectiveDues = Math.max(0, totalDues - (simDues ? 15000 : 0));
    const effectiveDocs = confirmedDocs + (simDocs ? 2 : 0);

    const txScore = Math.min(25, effectiveTx * 3);
    const cashScore = netFlow > 0 ? Math.min(22, 12 + Math.round(netFlow / 2500)) : 8;
    const invScore = Math.min(15, items.length * 3);
    const duesScore = effectiveDues <= 10000 ? 15 : effectiveDues <= 25000 ? 11 : 6;
    const docScore = Math.min(15, effectiveDocs * 4);
    const repayScore = Math.min(8, installmentsPaid * 3 + invoiceApps.filter((a) => a.buyerConfirmed).length * 2);

    const total = Math.min(100, Math.max(15, txScore + cashScore + invScore + duesScore + docScore + repayScore));
    const tier =
      total >= 80
        ? bn
          ? 'শক্তিশালী'
          : 'Strong'
        : total >= 55
          ? bn
            ? 'বর্ধনশীল'
            : 'Growing'
          : bn
            ? 'শুরু'
            : 'Building';
    const band = total >= 80 ? '৳1,50,000 – ৳5,00,000' : total >= 55 ? '৳50,000 – ৳1,50,000' : '৳15,000 – ৳50,000';
    return { scorePct: total, tierLabel: tier, indicativeBand: band };
  }, [transactions.length, netFlow, items.length, totalDues, confirmedDocs, installmentsPaid, invoiceApps, simSales, simDues, simDocs, bn]);

  const circumference = 527.79;
  const targetOffset = Number((circumference * (1 - scorePct / 100)).toFixed(2));

  const factors = [
    {
      name: bn ? 'বিক্রির রেকর্ড' : 'Sales recorded',
      value: `${salesRows.length + (simSales ? 10 : 0)}`,
    },
    { name: bn ? 'নিট নগদ প্রবাহ' : 'Net cash flow', value: BDT(netFlow) },
    { name: bn ? 'ইনভেন্টরি মূল্য' : 'Inventory value', value: BDT(stockValue) },
    {
      name: bn ? 'মোট বকেয়া' : 'Outstanding dues',
      value: BDT(Math.max(0, totalDues - (simDues ? 15000 : 0))),
    },
    {
      name: bn ? 'যাচাইকৃত নথি' : 'Confirmed vault docs',
      value: `${confirmedDocs + (simDocs ? 2 : 0)} / ${documents.length}`,
    },
    {
      name: bn ? 'কিস্তি ও ইনভয়েস রেকর্ড' : 'Repayment track record',
      value: `${installmentsPaid} paid`,
    },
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
    {
      key: 'tx',
      title: bn ? 'লেনদেন' : 'Transactions',
      desc: `${transactions.length} recorded entries`,
      complete: transactions.length > 0,
      to: '/ledger',
    },
    {
      key: 'prod',
      title: bn ? 'পণ্য' : 'Inventory catalog',
      desc: `${items.length} products tracked`,
      complete: items.length > 0,
      to: '/inventory',
    },
    {
      key: 'dues',
      title: bn ? 'ক্রেতার বকেয়া' : 'Customer receivables',
      desc: `${dues.length} active accounts`,
      complete: dues.length > 0,
      to: '/dues',
    },
    {
      key: 'tradeLicence',
      title: bn ? 'ট্রেড লাইসেন্স' : 'Trade licence',
      desc: hasTradeLicence ? 'Confirmed in Document Vault' : 'Upload in Document Vault',
      complete: hasTradeLicence,
      to: '/documents',
    },
    {
      key: 'mfs',
      title: bn ? 'bKash / ব্যাংক স্টেটমেন্ট' : 'Bank / MFS statement',
      desc: hasBankOrMfs ? 'Confirmed in Document Vault' : 'Upload 6-month statement',
      complete: hasBankOrMfs,
      to: '/documents',
    },
    {
      key: 'tax',
      title: bn ? 'কর / e-TIN নথি' : 'Tax / e-TIN document',
      desc: hasTaxDoc || simDocs ? 'Verified in Document Vault' : 'Missing — add e-TIN',
      complete: hasTaxDoc || simDocs,
      to: '/documents',
    },
    {
      key: 'repay',
      title: bn ? 'মাইক্রোলোন কিস্তি' : 'Microloan repayments',
      desc: `${installmentsPaid} installment(s) recorded`,
      complete: installmentsPaid > 0,
      to: '/microloans',
    },
  ];

  const availableRecords = verification.filter((item) => item.complete).length;
  const filteredVerification = verification.filter((item) => {
    if (recordFilter === 'done') return item.complete;
    if (recordFilter === 'todo') return !item.complete;
    return true;
  });

  const applyFilter = (next: RecordFilter) => {
    if (next === recordFilter) return;
    const grid = gridRef.current;
    if (grid) {
      const snapshot = new Map<string, DOMRect>();
      grid.querySelectorAll<HTMLElement>('[data-flip-key]').forEach((el) => {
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
            { duration: 340, easing: ease },
          );
        }
      } else {
        el.animate(
          [
            { opacity: 0, transform: 'translate3d(0, 12px, 0) scale(0.98)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
          ],
          { duration: 320, delay: idx * 35, easing: ease, fill: 'both' },
        );
      }
    });
    prevRects.current.clear();
  }, [recordFilter]);

  const steps = [
    {
      title: 'Apply for Microloans',
      desc: `Indicative micro-working-capital band: ${indicativeBand}`,
      to: '/microloans',
    },
    {
      title: 'Unlock Invoice Liquidity',
      desc: 'Finance confirmed customer invoices independently of loans.',
      to: '/invoice-financing',
    },
    {
      title: 'Close Document Gaps',
      desc: 'Upload missing Tax/TIN or Bank records in Document Vault.',
      to: '/documents',
    },
  ];

  return (
    <div className="credit-page">
      <Heading
        eyebrow={bn ? 'ক্রেডিট ও আস্থা সিস্টেম' : 'CREDIT & TRUST SYSTEM'}
        title={bn ? 'ক্রেডিট ও প্রস্তুতি প্রোফাইল' : 'Credit & Readiness Profile'}
        sub="Transparent credit-readiness signals built from your verified books, documents, and repayments."
        action={
          <button type="button" className="btn btn-primary credit-export-btn" onClick={() => window.print()}>
            <Download size={15} /> {bn ? 'সারাংশ প্রিন্ট' : 'Export Summary'}
          </button>
        }
      />

      <section className="credit-hero panel">
        <div className="credit-copy">
          <span className="credit-label">
            <ShieldCheck size={15} /> TIER: {tierLabel.toUpperCase()} · INDICATIVE BAND {indicativeBand}
          </span>
          <h2>
            Your business story,
            <br />
            backed by verified books.
          </h2>
          <p>
            Rule-based readiness calculated from ledger consistency, verified vault documents, and microloan repayment
            history.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => document.getElementById('credit-checklist')?.scrollIntoView({ behavior: 'smooth' })}
          >
            View credit checklist <ArrowRightIcon />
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
            <small>READINESS SCORE</small>
            <strong className="tabular-nums">
              <AnimatedValue value={`${scorePct}%`} />
            </strong>
            <span>{tierLabel}</span>
          </div>
        </div>
        <div className="hero-decoration" />
      </section>

      <div className="content-grid credit-grid">
        <section className="panel">
          <div className="section-head">
            <div>
              <h2>Credit & Trust Factors</h2>
              <p>Live signals supporting Microloans & Invoice Financing</p>
            </div>
            <span className="sample-tag">LIVE DATA</span>
          </div>
          {factors.map((factor, index) => (
            <div className="factor" key={factor.name}>
              <div className="factor-line">
                <span>
                  <i className={`factor-icon factor-${index % 4}`}>
                    <Check size={13} />
                  </i>
                  {factor.name}
                </span>
                <b className="tabular-nums">{factor.value}</b>
              </div>
            </div>
          ))}

          <div className="credit-streak">
            <span>7-DAY CONSISTENCY</span>
            <div className="credit-streak-dots" aria-label="7-day bookkeeping consistency">
              {streakDays.map((day, i) => (
                <span key={i} className={day.active ? 'active' : ''}>
                  {day.label}
                </span>
              ))}
            </div>
          </div>

          <div className="credit-simulator">
            <small>WHAT-IF READINESS SIMULATOR</small>
            <div className="credit-sim-pills">
              <button
                type="button"
                className={simSales ? 'active' : ''}
                aria-pressed={simSales}
                onClick={() => setSimSales((s) => !s)}
              >
                +10 sales
              </button>
              <button
                type="button"
                className={simDues ? 'active' : ''}
                aria-pressed={simDues}
                onClick={() => setSimDues((d) => !d)}
              >
                Collect ৳15k dues
              </button>
              <button
                type="button"
                className={simDocs ? 'active' : ''}
                aria-pressed={simDocs}
                onClick={() => setSimDocs((v) => !v)}
              >
                +2 verified docs
              </button>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="section-head">
            <div>
              <h2>Next Best Steps</h2>
              <p>Actions that strengthen your credit & funding eligibility</p>
            </div>
            <Sparkles size={18} />
          </div>
          {steps.map((step, index) => (
            <button
              type="button"
              className="step-row step-row-btn"
              key={step.title}
              onClick={() => navigate(step.to)}
            >
              <span className="step-num">0{index + 1}</span>
              <div>
                <b>{step.title}</b>
                <p>{step.desc}</p>
              </div>
              <ChevronRight size={16} />
            </button>
          ))}
        </section>
      </div>

      <section className="panel readiness" id="credit-checklist">
        <div className="section-head">
          <div>
            <h2>Credit Verification & Documents</h2>
            <p>Built from your live ledger, vault documents, and microloan repayments.</p>
          </div>
          <div className="credit-checklist-head">
            <div className="tabs" role="group" aria-label="Filter checklist">
              <button type="button" className={recordFilter === 'all' ? 'active' : ''} onClick={() => applyFilter('all')}>
                All
              </button>
              <button type="button" className={recordFilter === 'done' ? 'active' : ''} onClick={() => applyFilter('done')}>
                Complete
              </button>
              <button type="button" className={recordFilter === 'todo' ? 'active' : ''} onClick={() => applyFilter('todo')}>
                To do
              </button>
            </div>
            <span className="pill">
              {availableRecords} / {verification.length} ready
            </span>
          </div>
        </div>

        <div className="verify-grid" ref={gridRef}>
          {filteredVerification.map((item) => (
            <div key={item.key} className="verify-item" data-flip-key={item.key}>
              <div className={`verify-icon ${item.complete ? 'done' : ''}`}>
                {item.complete ? <FileCheck2 size={16} /> : <FileText size={16} />}
              </div>
              <div>
                <b>{item.title}</b>
                <small>{item.desc}</small>
              </div>
              {item.complete ? (
                <span className="verify-status-ok">Ready</span>
              ) : (
                <button type="button" className="btn btn-quiet btn-sm" onClick={() => navigate(item.to)}>
                  <Upload size={13} /> Complete
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
