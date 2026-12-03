import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Coins,
  FileCheck2,
  Plus,
  Search,
  Wallet,
  X,
} from 'lucide-react';
import { useAvenor } from '../context/AvenorStore';
import { BDT, type MicroloanApp } from '../data/mockData';
import { Heading } from '../components/ui/shared';

export default function MicroloansPage() {
  const {
    language,
    accountType,
    user,
    loanPrefs,
    documents,
    microloans,
    setMicroloans,
    setSales,
    addNotification,
    notify,
  } = useAvenor();

  const bn = language === 'bn';
  const isLoanInvestor = accountType === 'loan_investor';

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | MicroloanApp['status']>('All');

  // Split-pane Apply modal state
  const [applyOpen, setApplyOpen] = useState(false);
  const [purpose, setPurpose] = useState<MicroloanApp['purpose']>('Working Capital');
  const [amount, setAmount] = useState('50000');
  const [tenureMonths, setTenureMonths] = useState('6');
  const [frequency, setFrequency] = useState<'Weekly' | 'Monthly'>('Monthly');
  const [notes, setNotes] = useState('');
  const [linkedDocId, setLinkedDocId] = useState(documents[0]?.id || '');

  // Split-pane Lender Offer modal state
  const [offerTarget, setOfferTarget] = useState<MicroloanApp | null>(null);
  const [offerRate, setOfferRate] = useState('8.0');
  const [offerTenure, setOfferTenure] = useState('6');
  const [offerFreq, setOfferFreq] = useState<'Weekly' | 'Monthly'>('Monthly');
  const [offerNote, setOfferNote] = useState('Zero collateral SME microloan based on verified cash-flow records.');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return microloans
      .filter((m) => statusFilter === 'All' || m.status === statusFilter)
      .filter((m) => !q || `${m.loanRef} ${m.businessName} ${m.purpose} ${m.notes}`.toLowerCase().includes(q));
  }, [microloans, statusFilter, query]);

  const stats = useMemo(() => {
    const totalRequested = microloans.reduce((s, m) => s + m.amount, 0);
    const activeCount = microloans.filter((m) => m.status === 'Active').length;
    const totalPaid = microloans.reduce(
      (s, m) => s + m.installmentsPaid * (m.offer?.installmentAmount || 0),
      0,
    );
    return { totalRequested, activeCount, totalPaid };
  }, [microloans]);

  if (accountType === 'vc') {
    return (
      <div className="capital-page">
        <Heading
          eyebrow="DEBT VS EQUITY SEPARATION"
          title="Microloans are for Debt Accounts"
          sub="VC accounts remain strictly separated on equity deal flow."
          action={
            <Link to="/capital" className="btn btn-primary">
              Back to Equity Discovery
            </Link>
          }
        />
        <section className="panel capital-main-panel">
          <div className="capital-empty-state">
            <strong>Debt & Equity Separated</strong>
            <span>Switch to Business / SME or Loan Investor in the top bar to manage microloans.</span>
          </div>
        </section>
      </div>
    );
  }

  const parsedAmount = Math.max(0, Number(amount) || 0);
  const parsedMonths = Math.max(1, Number(tenureMonths) || 6);
  const draftInstallmentCount = frequency === 'Weekly' ? parsedMonths * 4 : parsedMonths;
  const indicativeInstallment = Math.round((parsedAmount * 1.08) / draftInstallmentCount);

  const handleApply = (e: FormEvent) => {
    e.preventDefault();
    if (parsedAmount < 5000 || parsedAmount > 500000) {
      notify('Enter a microloan amount between ৳5,000 and ৳5,00,000.');
      return;
    }
    const ref = `ML-2026-${Math.floor(100 + Math.random() * 899)}`;
    const app: MicroloanApp = {
      id: 'ml-' + Date.now().toString(36),
      loanRef: ref,
      businessName: user.businessName,
      purpose,
      amount: parsedAmount,
      tenureMonths: parsedMonths,
      frequency,
      submittedAt: 'Just now',
      status: 'Under Review',
      notes: notes.trim() || `${purpose} micro-working-capital request.`,
      linkedDocId: linkedDocId || undefined,
      installmentsPaid: 0,
      totalInstallments: draftInstallmentCount,
    };
    setMicroloans((prev) => [app, ...prev]);
    addNotification({
      kind: 'financing',
      title: `Microloan ${ref} Submitted`,
      detail: `${BDT(parsedAmount)} for ${purpose} (${parsedMonths} months, ${frequency}).`,
      to: '/microloans',
    });
    setApplyOpen(false);
    setNotes('');
    notify(`Microloan application ${ref} submitted.`);
  };

  const handleSendOffer = (e: FormEvent) => {
    e.preventDefault();
    if (!offerTarget) return;
    const rate = Math.max(1, Number(offerRate) || 8);
    const months = Math.max(1, Number(offerTenure) || offerTarget.tenureMonths);
    const totalInstallments = offerFreq === 'Weekly' ? months * 4 : months;
    const totalPayable = Math.round(offerTarget.amount * (1 + rate / 100));
    const installmentAmount = Math.round(totalPayable / totalInstallments);

    setMicroloans((prev) =>
      prev.map((m) =>
        m.id === offerTarget.id
          ? {
              ...m,
              status: 'Offer Received',
              totalInstallments,
              offer: {
                lenderName: loanPrefs.organization,
                ratePct: rate,
                tenureMonths: months,
                frequency: offerFreq,
                installmentAmount,
                totalPayable,
                termsNote: offerNote.trim() || 'Standard microloan repayment schedule.',
              },
            }
          : m,
      ),
    );
    addNotification({
      kind: 'financing',
      title: `Microloan Offer on ${offerTarget.loanRef}`,
      detail: `${loanPrefs.organization} offered ${BDT(installmentAmount)} / ${offerFreq.toLowerCase()} installment.`,
      to: '/microloans',
    });
    notify(`Microloan offer sent for ${offerTarget.loanRef}.`);
    setOfferTarget(null);
  };

  const acceptOffer = (loan: MicroloanApp) => {
    setMicroloans((prev) => prev.map((m) => (m.id === loan.id ? { ...m, status: 'Active' } : m)));
    notify(`Microloan ${loan.loanRef} is now Active.`);
  };

  const declineOffer = (loan: MicroloanApp) => {
    setMicroloans((prev) => prev.map((m) => (m.id === loan.id ? { ...m, status: 'Declined' } : m)));
    notify(`Declined offer on ${loan.loanRef}.`);
  };

  const recordInstallment = (loan: MicroloanApp) => {
    if (!loan.offer || loan.installmentsPaid >= loan.totalInstallments) return;
    const nextPaid = loan.installmentsPaid + 1;
    const completed = nextPaid >= loan.totalInstallments;
    const now = new Date();
    const dateKey = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('-');
    const date = new Intl.DateTimeFormat('en-BD', { dateStyle: 'medium', timeStyle: 'short' }).format(now);

    setMicroloans((prev) =>
      prev.map((m) =>
        m.id === loan.id
          ? { ...m, installmentsPaid: nextPaid, status: completed ? 'Completed' : 'Active' }
          : m,
      ),
    );
    setSales((prev) => [
      {
        id: 'txn-' + Date.now().toString(36),
        title: `Microloan installment ${nextPaid}/${loan.totalInstallments} · ${loan.loanRef}`,
        person: loan.offer!.lenderName,
        date,
        dateKey,
        amount: loan.offer!.installmentAmount,
        type: 'expense',
        paymentMethod: 'bKash',
        category: 'Microloan Repayment',
        verificationStatus: 'externally-matched',
        auditTrail: [{ at: date, action: 'Installment Paid', note: `Recorded via Microloans (${loan.loanRef})` }],
      },
      ...prev,
    ]);
    notify(
      completed
        ? `Final installment paid — ${loan.loanRef} completed!`
        : `Installment ${nextPaid}/${loan.totalInstallments} recorded (${BDT(loan.offer.installmentAmount)}).`,
    );
  };

  return (
    <div className="capital-page microloans-page">
      <Heading
        eyebrow={isLoanInvestor ? 'LOAN INVESTOR · MICROLOANS' : 'SEPARATE DEBT FACILITY · MICROLOANS'}
        title={bn ? 'মাইক্রোলোন' : 'Microloans'}
        sub={
          isLoanInvestor
            ? 'Review small-ticket SME microloan requests and repayment schedules.'
            : 'Short-tenure small business loans separate from invoice financing.'
        }
        action={
          !isLoanInvestor ? (
            <button type="button" className="btn btn-primary" onClick={() => setApplyOpen(true)}>
              <Plus size={15} /> Apply for Microloan
            </button>
          ) : (
            <Link to="/credit" className="btn btn-quiet">
              View Credit System
            </Link>
          )
        }
      />

      <div className="portfolio-stat-cards">
        <article className="portfolio-stat-card">
          <h2>Microloan Pool</h2>
          <strong className="portfolio-stat-value">{BDT(stats.totalRequested)}</strong>
          <p>
            <span>↗</span> {microloans.length} applications · ৳5k–৳5L small-ticket range
          </p>
          <div className="portfolio-stat-art">
            <span className="portfolio-art-blob" />
            <Coins aria-hidden="true" />
          </div>
        </article>
        <article className="portfolio-stat-card">
          <h2>Active Facilities</h2>
          <strong className="portfolio-stat-value">{stats.activeCount}</strong>
          <p>
            <span>↗</span> Tracked weekly & monthly installment schedules
          </p>
          <div className="portfolio-stat-art">
            <span className="portfolio-art-blob" />
            <CalendarDays aria-hidden="true" />
          </div>
        </article>
        <article className="portfolio-stat-card">
          <h2>Installments Repaid</h2>
          <strong className="portfolio-stat-value">{BDT(stats.totalPaid)}</strong>
          <p>
            <span>↗</span> Synced directly with your business ledger
          </p>
          <div className="portfolio-stat-art">
            <span className="portfolio-art-blob" />
            <Wallet aria-hidden="true" />
          </div>
        </article>
      </div>

      <div className="capital-grid">
        <section className="panel capital-main-panel">
          <div className="vault-toolbar">
            <div className="vault-search">
              <Search size={15} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search microloans by ref #, business, or purpose..."
              />
            </div>
            <div className="vault-pills">
              {(['All', 'Under Review', 'Offer Received', 'Active', 'Completed', 'Declined'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={statusFilter === st ? 'active' : ''}
                  onClick={() => setStatusFilter(st)}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="invoice-app-list">
            {filtered.length === 0 && (
              <div className="capital-empty-state">
                <strong>No microloan records match</strong>
                <span>Apply for a microloan or clear the status filter.</span>
              </div>
            )}
            {filtered.map((loan) => {
              const linkedDoc = documents.find((d) => d.id === loan.linkedDocId);
              const pct = loan.totalInstallments > 0 ? Math.round((loan.installmentsPaid / loan.totalInstallments) * 100) : 0;

              return (
                <article key={loan.id} className="invoice-app-card">
                  <div className="invoice-app-top">
                    <div>
                      <strong>
                        {loan.loanRef} · {loan.purpose}
                      </strong>
                      <small>
                        {loan.businessName} · {loan.tenureMonths} months ({loan.frequency}) · {loan.submittedAt}
                      </small>
                    </div>
                    <div className="invoice-amount-col">
                      <strong>{BDT(loan.amount)}</strong>
                      <span className="pill-soft">{loan.status}</span>
                    </div>
                  </div>

                  <p style={{ margin: 0, fontSize: 12.5 }}>{loan.notes}</p>

                  <div className="invoice-checks-row">
                    <span className={`check-pill ${linkedDoc ? 'ok' : ''}`}>
                      <FileCheck2 size={13} /> {linkedDoc ? `Doc: ${linkedDoc.title}` : 'No Doc Linked'}
                    </span>
                    <span className="check-pill">
                      Installments: {loan.installmentsPaid}/{loan.totalInstallments}
                    </span>
                  </div>

                  {(loan.status === 'Active' || loan.status === 'Completed') && (
                    <div className="readiness-bar-box" style={{ margin: '4px 0' }}>
                      <div className="readiness-bar-labels">
                        <span>Repayment Progress</span>
                        <strong>{pct}%</strong>
                      </div>
                      <div className="readiness-track">
                        <div className="readiness-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )}

                  {loan.offer && (
                    <div className="offer-box">
                      <div>
                        <small>Terms from {loan.offer.lenderName}</small>
                        <strong>
                          {BDT(loan.offer.installmentAmount)} / {loan.offer.frequency.toLowerCase()} · {loan.offer.ratePct}% flat · Total{' '}
                          {BDT(loan.offer.totalPayable)}
                        </strong>
                        <p>{loan.offer.termsNote}</p>
                      </div>
                      {!isLoanInvestor && loan.status === 'Offer Received' && (
                        <div className="sme-card-actions">
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => acceptOffer(loan)}>
                            <Check size={13} /> Accept Terms
                          </button>
                          <button type="button" className="btn btn-quiet btn-sm" onClick={() => declineOffer(loan)}>
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="invoice-app-actions">
                    {!isLoanInvestor && loan.status === 'Active' && loan.offer && (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => recordInstallment(loan)}>
                        <CheckCircle2 size={13} /> Pay Installment ({BDT(loan.offer.installmentAmount)})
                      </button>
                    )}
                    {isLoanInvestor && loan.status === 'Under Review' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setOfferTarget(loan);
                          setOfferTenure(String(loan.tenureMonths));
                          setOfferFreq(loan.frequency);
                        }}
                      >
                        Submit Microloan Offer
                      </button>
                    )}
                    {isLoanInvestor && loan.status === 'Active' && loan.offer && (
                      <button type="button" className="btn btn-quiet btn-sm" onClick={() => recordInstallment(loan)}>
                        Log Received Installment
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <aside className="capital-side-col">
          <section className="panel capital-side-card microloan-difference-card">
            <div className="microloan-difference-head">
              <span className="microloan-difference-icon"><Coins size={19} /></span>
              <div>
                <small>SMALL BUSINESS FINANCE</small>
                <h3>How Microloans Differ</h3>
              </div>
            </div>
            <div className="microloan-difference-notes">
              <article className="microloan-difference-note">
                <span>01 / FLEXIBLE USE</span>
                <strong>Fixed Small-Ticket Capital</strong>
                <small>For inventory restocks and seasonal working capital, separate from individual invoices.</small>
              </article>
              <article className="microloan-difference-note">
                <span>02 / BUILDS HISTORY</span>
                <strong>Ledger-Linked Repayments</strong>
                <small>Each installment is recorded in Transactions and adds to your Credit &amp; Trust history.</small>
              </article>
            </div>
            <Link to="/credit" className="btn btn-quiet btn-sm">
              Check Credit & Readiness Profile
            </Link>
          </section>
        </aside>
      </div>

      {/* Split-Pane Apply for Microloan Modal */}
      {applyOpen && (
        <div className="modal-backdrop" onClick={() => setApplyOpen(false)}>
          <form
            className="modal-card checkbook-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleApply}
          >
            <div className="checkbook-form-pane">
              <div className="modal-head">
                <div>
                  <span className="eyebrow">MICROLOAN APPLICATION</span>
                  <h2>Request Small Business Microloan</h2>
                  <p>Separate short-tenure working capital for stock or equipment.</p>
                </div>
                <button type="button" className="icon-btn checkbook-close" onClick={() => setApplyOpen(false)} aria-label="Close">
                  <X size={17} />
                </button>
              </div>

              <label className="checkbook-field">
                <span>Loan Purpose</span>
                <select value={purpose} onChange={(e) => setPurpose(e.target.value as MicroloanApp['purpose'])}>
                  <option value="Working Capital">Working Capital</option>
                  <option value="Inventory Restock">Inventory Restock</option>
                  <option value="Seasonal Peak">Seasonal Peak</option>
                  <option value="Equipment Purchase">Equipment Purchase</option>
                </select>
              </label>

              <label className="checkbook-field">
                <span>Requested Amount (BDT)</span>
                <div className="checkbook-amount-wrap">
                  <span>৳</span>
                  <input
                    required
                    type="number"
                    min="5000"
                    max="500000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
              </label>

              <div className="entry-extra-grid">
                <label className="checkbook-field">
                  <span>Tenure (Months)</span>
                  <select value={tenureMonths} onChange={(e) => setTenureMonths(e.target.value)}>
                    <option value="3">3 months</option>
                    <option value="6">6 months</option>
                    <option value="9">9 months</option>
                    <option value="12">12 months</option>
                  </select>
                </label>
                <label className="checkbook-field">
                  <span>Installment Frequency</span>
                  <select value={frequency} onChange={(e) => setFrequency(e.target.value as 'Weekly' | 'Monthly')}>
                    <option value="Monthly">Monthly</option>
                    <option value="Weekly">Weekly</option>
                  </select>
                </label>
              </div>

              <label className="checkbook-field">
                <span>Supporting Vault Document</span>
                <select value={linkedDocId} onChange={(e) => setLinkedDocId(e.target.value)}>
                  <option value="">None</option>
                  {documents.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.title}
                    </option>
                  ))}
                </select>
              </label>

              <label className="checkbook-field">
                <span>Purpose Notes</span>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="How will this microloan be used?"
                />
              </label>

              <div className="checkbook-actions">
                <button type="button" className="btn btn-quiet" onClick={() => setApplyOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <Check size={15} /> Submit Microloan Request
                </button>
              </div>
            </div>

            <aside className="checkbook-stub">
              <div className="checkbook-stub-head">
                <small>REPAYMENT ESTIMATOR</small>
                <strong>{user.businessName}</strong>
              </div>
              <div className="checkbook-perforation" aria-hidden="true" />
              <div className="checkbook-stub-rows">
                <div>
                  <span>PURPOSE</span>
                  <b>{purpose}</b>
                </div>
                <div>
                  <span>TENURE</span>
                  <b>{parsedMonths} months</b>
                </div>
                <div>
                  <span>SCHEDULE</span>
                  <b>{draftInstallmentCount} {frequency.toLowerCase()} installments</b>
                </div>
                <div>
                  <span>EST. INSTALLMENT (8% REF)</span>
                  <b>{BDT(indicativeInstallment)}</b>
                </div>
              </div>
              <div className="checkbook-stub-total">
                <small>REQUESTED PRINCIPAL</small>
                <span>Short-tenure microloan</span>
                <strong>{BDT(parsedAmount)}</strong>
              </div>
            </aside>
          </form>
        </div>
      )}

      {/* Split-Pane Lender Microloan Offer Modal */}
      {offerTarget && (
        <div className="modal-backdrop" onClick={() => setOfferTarget(null)}>
          <form
            className="modal-card checkbook-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSendOffer}
          >
            <div className="checkbook-form-pane">
              <div className="modal-head">
                <div>
                  <span className="eyebrow">MICROLOAN OFFER</span>
                  <h2>{offerTarget.loanRef}</h2>
                  <p>
                    {offerTarget.businessName} · {BDT(offerTarget.amount)}
                  </p>
                </div>
                <button type="button" className="icon-btn checkbook-close" onClick={() => setOfferTarget(null)} aria-label="Close">
                  <X size={17} />
                </button>
              </div>

              <div className="entry-extra-grid">
                <label className="checkbook-field">
                  <span>Flat Profit / Service Rate (%)</span>
                  <input required type="number" step="0.5" min="1" max="30" value={offerRate} onChange={(e) => setOfferRate(e.target.value)} />
                </label>
                <label className="checkbook-field">
                  <span>Tenure (Months)</span>
                  <input required type="number" min="1" max="24" value={offerTenure} onChange={(e) => setOfferTenure(e.target.value)} />
                </label>
              </div>

              <label className="checkbook-field">
                <span>Repayment Frequency</span>
                <select value={offerFreq} onChange={(e) => setOfferFreq(e.target.value as 'Weekly' | 'Monthly')}>
                  <option value="Monthly">Monthly</option>
                  <option value="Weekly">Weekly</option>
                </select>
              </label>

              <label className="checkbook-field">
                <span>Terms Note</span>
                <input value={offerNote} onChange={(e) => setOfferNote(e.target.value)} />
              </label>

              <div className="checkbook-actions">
                <button type="button" className="btn btn-quiet" onClick={() => setOfferTarget(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <Check size={15} /> Send Microloan Offer
                </button>
              </div>
            </div>

            <aside className="checkbook-stub">
              <div className="checkbook-stub-head">
                <small>OFFER PREVIEW</small>
                <strong>{loanPrefs.organization}</strong>
              </div>
              <div className="checkbook-perforation" aria-hidden="true" />
              <div className="checkbook-stub-rows">
                <div>
                  <span>PRINCIPAL</span>
                  <b>{BDT(offerTarget.amount)}</b>
                </div>
                <div>
                  <span>RATE</span>
                  <b>{Number(offerRate) || 0}% flat</b>
                </div>
                <div>
                  <span>INSTALLMENTS</span>
                  <b>{(offerFreq === 'Weekly' ? (Number(offerTenure) || 6) * 4 : Number(offerTenure) || 6)} × {offerFreq}</b>
                </div>
              </div>
              <div className="checkbook-stub-total">
                <small>TOTAL PAYABLE</small>
                <span>
                  Per installment:{' '}
                  {BDT(
                    Math.round(
                      (offerTarget.amount * (1 + (Number(offerRate) || 0) / 100)) /
                        (offerFreq === 'Weekly' ? (Number(offerTenure) || 6) * 4 : Number(offerTenure) || 6),
                    ),
                  )}
                </span>
                <strong>{BDT(Math.round(offerTarget.amount * (1 + (Number(offerRate) || 0) / 100)))}</strong>
              </div>
            </aside>
          </form>
        </div>
      )}
    </div>
  );
}
