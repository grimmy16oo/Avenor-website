import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  FilePlus2,
  Landmark,
  Plus,
  Search,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { useAvenor } from '../context/AvenorStore';
import { BDT, type InvoiceFinancingApp, type VaultDocument } from '../data/mockData';
import { Heading } from '../components/ui/shared';

export default function InvoiceFinancingPage() {
  const {
    language,
    accountType,
    loanPrefs,
    dues,
    documents,
    setDocuments,
    invoiceApps,
    setInvoiceApps,
    setConnectionRequests,
    addNotification,
    notify,
  } = useAvenor();

  const bn = language === 'bn';
  const isLoanInvestor = accountType === 'loan_investor';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | InvoiceFinancingApp['status']>('All');

  // Split-pane Invoice Submission modal state
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [invNo, setInvNo] = useState('');
  const [buyerName, setBuyerName] = useState('');
  const [buyerContact, setBuyerContact] = useState('');
  const [invAmount, setInvAmount] = useState('');
  const [invDueDate, setInvDueDate] = useState('2026-12-28');
  const [invDocId, setInvDocId] = useState(documents[3]?.id || '');
  const [uploadedFileName, setUploadedFileName] = useState('');

  // Split-pane Partner Offer modal state
  const [offerTarget, setOfferTarget] = useState<InvoiceFinancingApp | null>(null);
  const [advanceRatePct, setAdvanceRatePct] = useState('85');
  const [feePct, setFeePct] = useState('2.2');
  const [tenorDays, setTenorDays] = useState('30');
  const [offerNotes, setOfferNotes] = useState('Subject to confirmed buyer invoice & delivery challan.');

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoiceApps
      .filter((app) => statusFilter === 'All' || app.status === statusFilter)
      .filter(
        (app) =>
          !q ||
          `${app.invoiceNo} ${app.buyerName} ${app.status}`.toLowerCase().includes(q),
      );
  }, [invoiceApps, statusFilter, query]);

  const totals = useMemo(() => {
    const totalPool = invoiceApps.reduce((s, a) => s + a.amount, 0);
    const verifiedCount = invoiceApps.filter((a) => a.buyerConfirmed && a.deliveryMatched && !a.duplicateFlag).length;
    const fundedTotal = invoiceApps
      .filter((a) => a.status === 'Disbursed' || a.status === 'Settled')
      .reduce((s, a) => s + (a.offer?.advanceAmount || 0), 0);
    const offersCount = invoiceApps.filter((a) => a.status === 'Offer Received').length;
    return { totalPool, verifiedCount, fundedTotal, offersCount };
  }, [invoiceApps]);

  if (accountType === 'vc') {
    return (
      <div className="capital-page">
        <Heading
          eyebrow="DEBT VS EQUITY SEPARATION"
          title="Invoice Financing is for Debt Accounts"
          sub="Venture Capitalist accounts stay focused strictly on equity startups."
          action={
            <Link to="/capital" className="btn btn-primary">
              Back to Equity Discovery
            </Link>
          }
        />
        <section className="panel capital-main-panel">
          <div className="capital-empty-state">
            <strong>Separate Financing Workflows</strong>
            <span>
              Per Avenor guidelines, debt financing (including invoice financing) is strictly separated from equity deal
              flow. Switch to Business / SME or Loan Investor in the top bar to use Invoice Financing.
            </span>
          </div>
        </section>
      </div>
    );
  }

  const parsedAmount = Number(invAmount) || 0;
  const isDuplicateDraft =
    Boolean(invNo.trim()) &&
    invoiceApps.some((a) => a.invoiceNo.toLowerCase() === invNo.trim().toLowerCase());
  const isDateValid = Boolean(invDueDate);
  const hasEvidence = Boolean(invDocId || uploadedFileName);

  const handleUploadSupportingFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const newDoc: VaultDocument = {
      id: 'doc-' + Date.now().toString(36),
      title: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
      fileName: file.name,
      fileType: file.name.toLowerCase().endsWith('.pdf') ? 'PDF' : 'Image',
      category: 'Invoice & Receipt',
      tags: ['Invoice Financing', 'Supporting Doc'],
      uploadedAt: 'Just now',
      languageDetected: 'Bangla & English',
      ocrStatus: 'Extracted',
      ocrText: `Supporting invoice document (${file.name}) attached to Invoice Financing submission.`,
      extractedFields: {
        docType: 'Invoice / Delivery Challan',
        date: invDueDate,
        amount: parsedAmount || undefined,
        invoiceNo: invNo.trim() || undefined,
        counterparty: buyerName.trim() || undefined,
      },
      validationStatus: 'Needs Review',
      sharedWithInvestors: true,
    };
    setDocuments((prev) => [newDoc, ...prev]);
    setInvDocId(newDoc.id);
    notify(`Attached ${file.name} and saved to Document Vault.`);
    e.target.value = '';
  };

  const handleSubmitInvoice = (e: FormEvent) => {
    e.preventDefault();
    if (!invNo.trim() || !buyerName.trim() || parsedAmount <= 0 || !isDateValid) {
      notify('Enter invoice number, buyer name, valid due date, and amount.');
      return;
    }
    const newApp: InvoiceFinancingApp = {
      id: 'invf-' + Date.now().toString(36),
      invoiceNo: invNo.trim(),
      buyerName: buyerName.trim(),
      buyerContact: buyerContact.trim() || undefined,
      amount: parsedAmount,
      dueDate: invDueDate,
      submittedAt: 'Just now',
      status: 'Under Review',
      buyerConfirmed: false,
      deliveryMatched: hasEvidence,
      duplicateFlag: isDuplicateDraft,
      linkedDocId: invDocId || undefined,
      uploadedFileName: uploadedFileName || undefined,
      repaymentStatus: 'Not Started',
    };
    setInvoiceApps((prev) => [newApp, ...prev]);
    addNotification({
      kind: 'invoice',
      title: `Invoice ${newApp.invoiceNo} Submitted`,
      detail: `${BDT(newApp.amount)} from ${newApp.buyerName} entered financing review.`,
      to: '/invoice-financing',
    });
    setInvNo('');
    setBuyerName('');
    setBuyerContact('');
    setInvAmount('');
    setUploadedFileName('');
    setSubmitModalOpen(false);
    notify(
      isDuplicateDraft
        ? 'Submitted with duplicate invoice warning — please verify.'
        : 'Invoice submitted for financing review.',
    );
  };

  const toggleBuyerConfirm = (id: string) => {
    setInvoiceApps((prev) =>
      prev.map((a) => (a.id === id ? { ...a, buyerConfirmed: !a.buyerConfirmed } : a)),
    );
    notify('Buyer confirmation status updated.');
  };

  const handleSubmitOffer = (e: FormEvent) => {
    e.preventDefault();
    if (!offerTarget) return;
    const rate = Math.min(95, Math.max(10, Number(advanceRatePct) || 85));
    const fee = Math.max(0.1, Number(feePct) || 2.2);
    const tenor = Math.max(7, Number(tenorDays) || 30);
    const advanceAmount = Math.round((offerTarget.amount * rate) / 100);

    setInvoiceApps((prev) =>
      prev.map((a) =>
        a.id === offerTarget.id
          ? {
              ...a,
              status: 'Offer Received',
              offer: {
                partnerName: loanPrefs.organization,
                advanceRatePct: rate,
                advanceAmount,
                feePct: fee,
                tenorDays: tenor,
                notes: offerNotes.trim() || 'Invoice terms verified.',
              },
            }
          : a,
      ),
    );
    addNotification({
      kind: 'financing',
      title: `Financing Offer on ${offerTarget.invoiceNo}`,
      detail: `${loanPrefs.organization} offered ${rate}% (${BDT(advanceAmount)}) for ${tenor} days.`,
      to: '/invoice-financing',
    });
    notify(`Financing offer sent for ${offerTarget.invoiceNo}.`);
    setOfferTarget(null);
  };

  const requestAdditionalDocs = (app: InvoiceFinancingApp) => {
    setConnectionRequests((prev) => [
      {
        id: 'req-' + Date.now().toString(36),
        investorName: loanPrefs.organization,
        firm: 'Invoice Financing Partner',
        type: 'Document Request',
        requestedDoc: `Signed Delivery Challan & PO for ${app.invoiceNo} (${app.buyerName})`,
        status: 'Pending',
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    addNotification({
      kind: 'document',
      title: `Additional Docs Requested (${app.invoiceNo})`,
      detail: `${loanPrefs.organization} requested delivery proof for ${app.buyerName}.`,
      to: '/invoice-financing',
    });
    notify(`Requested additional documentation for ${app.invoiceNo}.`);
  };

  const updateStatus = (id: string, status: InvoiceFinancingApp['status']) => {
    setInvoiceApps((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              status,
              repaymentStatus:
                status === 'Settled' ? 'Settled' : status === 'Disbursed' ? 'Scheduled' : a.repaymentStatus,
            }
          : a,
      ),
    );
    notify(`Invoice application updated to ${status}.`);
  };

  return (
    <div className="capital-page invoice-financing-page">
      <Heading
        eyebrow={
          isLoanInvestor
            ? 'LOAN INVESTOR · INVOICE FINANCING OPPORTUNITIES'
            : bn
              ? 'ইনভয়েস ফাইন্যান্সিং মডিউল'
              : 'SEPARATE FINANCING FEATURE · INVOICES'
        }
        title={bn ? 'ইনভয়েস ফাইন্যান্সিং' : 'Invoice Financing'}
        sub={
          isLoanInvestor
            ? 'Review eligible SME invoices, verify buyer/delivery docs, and submit offers.'
            : 'Submit unpaid invoices, track verification, and compare financing offers.'
        }
        action={
          !isLoanInvestor ? (
            <button type="button" className="btn btn-primary" onClick={() => setSubmitModalOpen(true)}>
              <Plus size={15} /> Submit Invoice
            </button>
          ) : (
            <Link to="/capital" className="btn btn-quiet">
              Discover Debt SMEs
            </Link>
          )
        }
      />

      <div className="portfolio-stat-cards invoice-stat-cards">
        <article className="portfolio-stat-card invoice-stat-card invoice-stat-card--pool">
          <h2>Invoice Pool</h2>
          <strong className="portfolio-stat-value">{BDT(totals.totalPool)}</strong>
          <p>
            <span>↗</span> {invoiceApps.length} submitted invoices · separate from term loans
          </p>
          <div className="portfolio-stat-art">
            <img className="portfolio-stat-mascot" src="/assets/invoice-pool.jpg" alt="" loading="lazy" />
          </div>
        </article>
        <article className="portfolio-stat-card invoice-stat-card invoice-stat-card--verified">
          <h2>Verified Evidence</h2>
          <strong className="portfolio-stat-value">
            {totals.verifiedCount}
            <small>/{invoiceApps.length}</small>
          </strong>
          <p>
            <span>↗</span> Buyer confirmed & delivery document matched
          </p>
          <div className="portfolio-stat-art">
            <img className="portfolio-stat-mascot" src="/assets/invoice-verified.jpg" alt="" loading="lazy" />
          </div>
        </article>
        <article className="portfolio-stat-card invoice-stat-card invoice-stat-card--offers">
          <h2>{totals.fundedTotal > 0 ? 'Funded Liquidity' : 'Active Offers'}</h2>
          <strong className="portfolio-stat-value">
            {totals.fundedTotal > 0 ? BDT(totals.fundedTotal) : String(totals.offersCount)}
          </strong>
          <p>
            <span>↗</span> {totals.offersCount} offer(s) ready for SME decision
          </p>
          <div className="portfolio-stat-art">
            <img className="portfolio-stat-mascot" src="/assets/invoice-offers.jpg" alt="" loading="lazy" />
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
                placeholder="Search by invoice #, buyer name, or status..."
              />
            </div>
            <div className="vault-pills">
              {(['All', 'Under Review', 'Offer Received', 'Disbursed', 'Settled', 'Declined'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={statusFilter === st ? 'active' : ''}
                  onClick={() => setStatusFilter(st)}
                >
                  {st === 'Disbursed' ? 'Funded' : st}
                </button>
              ))}
            </div>
          </div>

          <div className="invoice-app-list">
            {filteredApps.length === 0 && (
              <div className="capital-empty-state">
                <strong>No invoice applications match</strong>
                <span>Submit an unpaid invoice or clear your status filter.</span>
              </div>
            )}
            {filteredApps.map((app) => {
              const linkedDoc = documents.find((d) => d.id === app.linkedDocId);

              return (
                <article key={app.id} className="invoice-app-card">
                  <div className="invoice-app-top">
                    <div className="invoice-app-identity">
                      <div>
                        <strong>
                          {app.invoiceNo} · {app.buyerName}
                        </strong>
                        <small>Due {app.dueDate}</small>
                      </div>
                    </div>
                    <div className="invoice-amount-col">
                      <strong>{BDT(app.amount)}</strong>
                      <span className="pill-soft">
                        {app.status === 'Disbursed' ? 'Funded' : app.status}
                      </span>
                    </div>
                  </div>

                  <details className="invoice-app-details">
                    <summary>Verification &amp; actions</summary>
                    <div className="invoice-checks-row">
                      <span className={`check-pill ${app.buyerConfirmed ? 'ok' : 'warn'}`}>
                        {app.buyerConfirmed ? <CheckCircle2 size={13} /> : <Clock size={13} />}{' '}
                        {app.buyerConfirmed ? 'Buyer Confirmed' : 'Awaiting Buyer Confirmation'}
                      </span>
                      <span className={`check-pill ${app.deliveryMatched ? 'ok' : 'warn'}`}>
                        {app.deliveryMatched ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}{' '}
                        {linkedDoc
                          ? `Doc: ${linkedDoc.title}`
                          : app.uploadedFileName
                            ? `File: ${app.uploadedFileName}`
                            : 'No Delivery Doc'}
                      </span>
                      {app.duplicateFlag && (
                        <span className="check-pill warn">
                          <AlertTriangle size={13} /> Duplicate Invoice Flag
                        </span>
                      )}
                      <span className="check-pill">Repayment: {app.repaymentStatus}</span>
                    </div>

                    {app.offer && (
                      <div className="offer-box">
                        <div>
                          <small>Offer from {app.offer.partnerName}</small>
                          <strong>
                            Advance {app.offer.advanceRatePct}% ({BDT(app.offer.advanceAmount)}) · Fee {app.offer.feePct}% ·{' '}
                            {app.offer.tenorDays} days
                          </strong>
                          <p>{app.offer.notes}</p>
                        </div>
                        {!isLoanInvestor && app.status === 'Offer Received' && (
                          <div className="sme-card-actions">
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => updateStatus(app.id, 'Disbursed')}
                            >
                              <Check size={13} /> Accept Offer
                            </button>
                            <button
                              type="button"
                              className="btn btn-quiet btn-sm"
                              onClick={() => updateStatus(app.id, 'Declined')}
                            >
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="invoice-app-actions">
                      <button type="button" className="btn btn-quiet btn-sm" onClick={() => toggleBuyerConfirm(app.id)}>
                        {app.buyerConfirmed ? 'Buyer Confirmed (Demo)' : 'Demo: simulate buyer confirmation'}
                      </button>

                      {!isLoanInvestor && app.status === 'Disbursed' && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => updateStatus(app.id, 'Settled')}
                        >
                          <Check size={13} /> Record Repayment / Mark Settled
                        </button>
                      )}

                      {isLoanInvestor && app.status === 'Under Review' && (
                        <>
                          <button
                            type="button"
                            className="btn btn-quiet btn-sm"
                            onClick={() => requestAdditionalDocs(app)}
                          >
                            Request Additional Docs
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              setOfferTarget(app);
                              setAdvanceRatePct('85');
                              setFeePct('2.2');
                              setTenorDays('30');
                            }}
                          >
                            Submit Financing Offer
                          </button>
                        </>
                      )}

                      {isLoanInvestor && app.status === 'Disbursed' && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => updateStatus(app.id, 'Settled')}
                        >
                          Mark Settled
                        </button>
                      )}
                    </div>
                  </details>
                </article>
              );
            })}
          </div>
        </section>

        <aside className="capital-side-col">
          <section className="panel capital-side-card">
            <h3>{isLoanInvestor ? 'Partner Checklist' : 'Quick Invoice Submission'}</h3>
            <p className="muted-sub">
              {isLoanInvestor
                ? 'Verify invoice number, due date, buyer confirmation, and delivery proof before submitting terms.'
                : 'Select an outstanding customer invoice to prefill or upload a new invoice.'}
            </p>

            {!isLoanInvestor && (
              <>
                <div className="quick-due-picks">
                  {dues.map((d) => (
                    <button
                      key={d.name}
                      type="button"
                      className="btn btn-quiet btn-sm"
                      onClick={() => {
                        setBuyerName(d.name);
                        setInvNo(d.invoiceNo || `INV-2026-${Math.floor(100 + Math.random() * 899)}`);
                        setInvAmount(String(d.amount));
                        setSubmitModalOpen(true);
                      }}
                    >
                      <Plus size={12} /> {d.name} ({BDT(d.amount)})
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setSubmitModalOpen(true)}
                >
                  <FilePlus2 size={15} /> Open Split-Pane Invoice Form
                </button>
              </>
            )}

            <div className="inv-info-notes">
              <div>
                <strong>No Automatic Claims</strong>
                <small>
                  Submitted invoices show as unverified until buyer confirmation and delivery-document checks pass.
                </small>
              </div>
              <div>
                <strong>Separate from Term Loans</strong>
                <small>
                  Invoice financing tracks single receivables against buyer settlement dates rather than multi-year debt.
                </small>
              </div>
            </div>
          </section>
        </aside>
      </div>

      {/* Split-Pane Invoice Submission Modal (Form Left, Live Verification Preview Right) */}
      {submitModalOpen && (
        <div className="modal-backdrop" onClick={() => setSubmitModalOpen(false)}>
          <form
            className="modal-card checkbook-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="inv-submit-title"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmitInvoice}
          >
            <div className="checkbook-form-pane">
              <div className="modal-head">
                <div>
                  <span className="eyebrow">INVOICE FINANCING</span>
                  <h2 id="inv-submit-title">Submit Unpaid Invoice</h2>
                  <p>Upload invoice & delivery evidence for financing partner review.</p>
                </div>
                <button
                  type="button"
                  className="icon-btn checkbook-close"
                  onClick={() => setSubmitModalOpen(false)}
                  aria-label="Close"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="entry-extra-grid">
                <label className="checkbook-field">
                  <span>Invoice #</span>
                  <input
                    required
                    value={invNo}
                    onChange={(e) => setInvNo(e.target.value)}
                    placeholder="e.g. INV-2026-109"
                  />
                </label>
                <label className="checkbook-field">
                  <span>Due date</span>
                  <input
                    required
                    type="date"
                    value={invDueDate}
                    onChange={(e) => setInvDueDate(e.target.value)}
                  />
                </label>
              </div>

              <div className="entry-extra-grid">
                <label className="checkbook-field">
                  <span>Buyer business name</span>
                  <input
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="e.g. Rahim Store"
                  />
                </label>
                <label className="checkbook-field">
                  <span>Buyer contact / phone</span>
                  <input
                    value={buyerContact}
                    onChange={(e) => setBuyerContact(e.target.value)}
                    placeholder="+880 17..."
                  />
                </label>
              </div>

              <label className="checkbook-field">
                <span>Invoice amount (BDT)</span>
                <div className="checkbook-amount-wrap">
                  <span>৳</span>
                  <input
                    required
                    type="number"
                    min="1"
                    value={invAmount}
                    onChange={(e) => setInvAmount(e.target.value)}
                    placeholder="0"
                  />
                </div>
              </label>

              <label className="checkbook-field">
                <span>Supporting delivery / invoice document</span>
                <div className="entry-inv-row">
                  <select
                    value={invDocId}
                    onChange={(e) => setInvDocId(e.target.value)}
                    style={{ flex: 1 }}
                  >
                    <option value="">None selected</option>
                    {documents.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.title}
                      </option>
                    ))}
                  </select>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,image/*"
                    hidden
                    onChange={handleUploadSupportingFile}
                  />
                  <button
                    type="button"
                    className="btn btn-quiet btn-sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={14} /> Upload
                  </button>
                </div>
              </label>

              <div className="checkbook-actions">
                <button type="button" className="btn btn-quiet" onClick={() => setSubmitModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary checkbook-save-btn">
                  <Check size={15} /> Submit Invoice
                </button>
              </div>
            </div>

            <aside className="checkbook-stub">
              <div className="checkbook-stub-head">
                <small>PRE-SUBMISSION CHECKS</small>
                <strong>Verification Summary</strong>
              </div>
              <div className="checkbook-perforation" aria-hidden="true" />
              <div className="checkbook-stub-rows">
                <div>
                  <span>INVOICE #</span>
                  <b>{invNo.trim() || 'Pending'}</b>
                </div>
                <div>
                  <span>BUYER</span>
                  <b>{buyerName.trim() || '—'}</b>
                </div>
                <div>
                  <span>DUE DATE</span>
                  <b>{invDueDate || '—'}</b>
                </div>
                <div>
                  <span>DUPLICATE CHECK</span>
                  <b>{isDuplicateDraft ? 'Flagged (Matches existing)' : 'No duplicate'}</b>
                </div>
                <div>
                  <span>SUPPORTING DOC</span>
                  <b>{hasEvidence ? 'Attached' : 'Optional / Recommended'}</b>
                </div>
              </div>
              <div className="checkbook-stub-total">
                <small>INVOICE VALUE</small>
                <span>Indicative 85% ceiling: {BDT(Math.round(parsedAmount * 0.85))}</span>
                <strong>{BDT(parsedAmount)}</strong>
              </div>
            </aside>
          </form>
        </div>
      )}

      {/* Split-Pane Partner Offer Modal */}
      {offerTarget && (
        <div className="modal-backdrop" onClick={() => setOfferTarget(null)}>
          <form
            className="modal-card checkbook-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="offer-modal-title"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmitOffer}
          >
            <div className="checkbook-form-pane">
              <div className="modal-head">
                <div>
                  <span className="eyebrow">FINANCING PARTNER OFFER</span>
                  <h2 id="offer-modal-title">{offerTarget.invoiceNo}</h2>
                  <p>
                    Buyer: {offerTarget.buyerName} · {BDT(offerTarget.amount)}
                  </p>
                </div>
                <button
                  type="button"
                  className="icon-btn checkbook-close"
                  onClick={() => setOfferTarget(null)}
                  aria-label="Close"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="entry-extra-grid">
                <label className="checkbook-field">
                  <span>Advance Rate (%)</span>
                  <input
                    required
                    type="number"
                    min="10"
                    max="95"
                    step="1"
                    value={advanceRatePct}
                    onChange={(e) => setAdvanceRatePct(e.target.value)}
                  />
                </label>
                <label className="checkbook-field">
                  <span>Financing Fee (%)</span>
                  <input
                    required
                    type="number"
                    min="0.1"
                    max="20"
                    step="0.1"
                    value={feePct}
                    onChange={(e) => setFeePct(e.target.value)}
                  />
                </label>
              </div>

              <label className="checkbook-field">
                <span>Tenor (Days)</span>
                <input
                  required
                  type="number"
                  min="7"
                  max="180"
                  value={tenorDays}
                  onChange={(e) => setTenorDays(e.target.value)}
                />
              </label>

              <label className="checkbook-field">
                <span>Terms & Notes</span>
                <input
                  value={offerNotes}
                  onChange={(e) => setOfferNotes(e.target.value)}
                />
              </label>

              <div className="checkbook-actions">
                <button type="button" className="btn btn-quiet" onClick={() => setOfferTarget(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <Check size={15} /> Send Financing Offer
                </button>
              </div>
            </div>

            <aside className="checkbook-stub">
              <div className="checkbook-stub-head">
                <small>OFFER CALCULATION</small>
                <strong>{loanPrefs.organization}</strong>
              </div>
              <div className="checkbook-perforation" aria-hidden="true" />
              <div className="checkbook-stub-rows">
                <div>
                  <span>INVOICE FACE VALUE</span>
                  <b>{BDT(offerTarget.amount)}</b>
                </div>
                <div>
                  <span>ADVANCE RATE</span>
                  <b>{Number(advanceRatePct) || 0}%</b>
                </div>
                <div>
                  <span>FEE ({Number(feePct) || 0}%)</span>
                  <b>{BDT(Math.round((offerTarget.amount * (Number(feePct) || 0)) / 100))}</b>
                </div>
                <div>
                  <span>TENOR</span>
                  <b>{Number(tenorDays) || 30} days</b>
                </div>
              </div>
              <div className="checkbook-stub-total">
                <small>ADVANCE PAYOUT</small>
                <span>Upon SME acceptance</span>
                <strong>{BDT(Math.round((offerTarget.amount * (Number(advanceRatePct) || 0)) / 100))}</strong>
              </div>
            </aside>
          </form>
        </div>
      )}
    </div>
  );
}
