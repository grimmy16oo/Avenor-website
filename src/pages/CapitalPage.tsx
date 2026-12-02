import { useMemo, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  FileCheck2,
  Handshake,
  Landmark,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  Send,
  ShieldCheck,
} from 'lucide-react';
import {
  BDT,
  type ConnectionRequest,
  type CustomerDue,
  type InvestorMessage,
  type InvoiceFinancingApp,
  type MarketplaceSME,
  type VaultDocument,
} from '../data/mockData';
import { Heading } from '../components/ui/shared';

type Props = {
  language: 'bn' | 'en';
  roleMode: 'sme' | 'partner';
  setRoleMode: Dispatch<SetStateAction<'sme' | 'partner'>>;
  smes: MarketplaceSME[];
  requests: ConnectionRequest[];
  setRequests: Dispatch<SetStateAction<ConnectionRequest[]>>;
  messages: InvestorMessage[];
  setMessages: Dispatch<SetStateAction<InvestorMessage[]>>;
  invoiceApps: InvoiceFinancingApp[];
  setInvoiceApps: Dispatch<SetStateAction<InvoiceFinancingApp[]>>;
  dues: CustomerDue[];
  documents: VaultDocument[];
  notify: (msg: string) => void;
};

export default function CapitalPage({
  language,
  roleMode,
  setRoleMode,
  smes,
  requests,
  setRequests,
  messages,
  setMessages,
  invoiceApps,
  setInvoiceApps,
  dues,
  documents,
  notify,
}: Props) {
  const bn = language === 'bn';
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') === 'invoice' ? 'invoice' : 'marketplace';
  const roleView = roleMode;

  // Marketplace filters & messaging
  const [smeQuery, setSmeQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [msgText, setMsgText] = useState('');
  const [prefSector, setPrefSector] = useState('Boutique & Apparel');
  const [prefTicket, setPrefTicket] = useState('৳3L – ৳10L');

  // Invoice financing form
  const [invNo, setInvNo] = useState('');
  const [buyerName, setBuyerName] = useState('');
  const [invAmount, setInvAmount] = useState('');
  const [invDueDate, setInvDueDate] = useState('2026-12-28');
  const [invDocId, setInvDocId] = useState(documents[3]?.id || '');

  const industries = useMemo(() => ['All', ...Array.from(new Set(smes.map((s) => s.industry)))], [smes]);
  const filteredSmes = useMemo(() => {
    const q = smeQuery.trim().toLowerCase();
    return smes.filter((s) => {
      if (industryFilter !== 'All' && s.industry !== industryFilter) return false;
      if (!q) return true;
      return `${s.businessName} ${s.industry} ${s.location} ${s.instrument}`.toLowerCase().includes(q);
    });
  }, [smes, smeQuery, industryFilter]);

  const sendMessage = (e: FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: 'msg-' + Date.now().toString(36),
        sender: roleView === 'sme' ? 'Maya Akter (Maya Boutique)' : 'Tanvir Rahman (Padma SME Growth Fund)',
        role: roleView === 'sme' ? 'SME' : 'Investor',
        body: msgText.trim(),
        timestamp: 'Just now',
      },
    ]);
    setMsgText('');
  };

  const handleRequestAction = (id: string, status: ConnectionRequest['status']) => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    notify(`Request marked as ${status}.`);
  };

  const sendInvestorInterest = (sme: MarketplaceSME, kind: ConnectionRequest['type']) => {
    setRequests((prev) => [
      {
        id: 'req-' + Date.now().toString(36),
        investorName: 'Tanvir Rahman',
        firm: 'Padma SME Growth Fund',
        type: kind,
        requestedDoc: kind === 'Document Request' ? 'Latest Trade Licence & Bank Statement' : undefined,
        proposedAmount: kind === 'Investment Proposal' ? sme.seekingAmount : undefined,
        terms: kind === 'Investment Proposal' ? `${sme.instrument} · 12 months` : undefined,
        status: 'Pending',
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    notify(`${kind} sent to ${sme.businessName}.`);
  };

  const submitInvoiceApp = (e: FormEvent) => {
    e.preventDefault();
    const amount = Number(invAmount);
    if (!invNo.trim() || !buyerName.trim() || !Number.isFinite(amount) || amount <= 0) {
      notify('Enter valid invoice number, buyer name, and amount.');
      return;
    }
    const isDup = invoiceApps.some((a) => a.invoiceNo.toLowerCase() === invNo.trim().toLowerCase());
    const app: InvoiceFinancingApp = {
      id: 'invf-' + Date.now().toString(36),
      invoiceNo: invNo.trim(),
      buyerName: buyerName.trim(),
      amount,
      dueDate: invDueDate,
      submittedAt: 'Just now',
      status: 'Under Review',
      buyerConfirmed: false,
      deliveryMatched: Boolean(invDocId),
      duplicateFlag: isDup,
      linkedDocId: invDocId || undefined,
      repaymentStatus: 'Not Started',
    };
    setInvoiceApps((prev) => [app, ...prev]);
    setInvNo('');
    setBuyerName('');
    setInvAmount('');
    notify(isDup ? 'Invoice submitted with duplicate warning flag.' : 'Invoice submitted for financing review.');
  };

  const toggleBuyerConfirm = (id: string) => {
    setInvoiceApps((prev) =>
      prev.map((a) => (a.id === id ? { ...a, buyerConfirmed: !a.buyerConfirmed } : a)),
    );
    notify('Buyer confirmation status updated.');
  };

  const submitPartnerOffer = (app: InvoiceFinancingApp) => {
    const advanceRatePct = 85;
    setInvoiceApps((prev) =>
      prev.map((a) =>
        a.id === app.id
          ? {
              ...a,
              status: 'Offer Received',
              offer: {
                partnerName: 'Delta Factoring BD',
                advanceRatePct,
                advanceAmount: Math.round((a.amount * advanceRatePct) / 100),
                feePct: 2.2,
                tenorDays: 30,
                notes: 'Verified invoice & delivery match.',
              },
            }
          : a,
      ),
    );
    notify(`Financing offer submitted for ${app.invoiceNo}.`);
  };

  const advanceLifecycle = (id: string, nextStatus: InvoiceFinancingApp['status']) => {
    setInvoiceApps((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              status: nextStatus,
              repaymentStatus: nextStatus === 'Settled' ? 'Settled' : nextStatus === 'Disbursed' ? 'Scheduled' : a.repaymentStatus,
            }
          : a,
      ),
    );
    notify(`Application updated to ${nextStatus}.`);
  };

  return (
    <div className="capital-page">
      <Heading
        eyebrow={bn ? 'মূলধন ও ইনভয়েস ফাইন্যান্সিং' : 'CAPITAL CONNECTIVITY & INVOICE FINANCING'}
        title={bn ? 'ইনভেস্টর মার্কেটপ্লেস ও ফাইন্যান্সিং' : 'Investor Marketplace & Invoice Financing'}
        sub={
          bn
            ? 'বিনিয়োগকারীদের সাথে সংযুক্ত হোন এবং বকেয়া ইনভয়েসের বিপরীতে তারল্য পান।'
            : 'Connect permissioned SME portfolios with investors and unlock working capital against verified invoices.'
        }
        action={
          <div className="capital-controls-bar">
            <div className="capital-role-switch" role="group" aria-label="Demo role">
              <span>Demo view</span>
              <button type="button" aria-pressed={roleMode === 'sme'} className={roleMode === 'sme' ? 'active' : ''} onClick={() => setRoleMode('sme')}>SME owner</button>
              <button type="button" aria-pressed={roleMode === 'partner'} className={roleMode === 'partner' ? 'active' : ''} onClick={() => setRoleMode('partner')}>Partner</button>
            </div>
            <div className="tabs" role="group" aria-label="Module switch">
              <button
                type="button"
                className={activeTab === 'marketplace' ? 'active' : ''}
                onClick={() => setSearchParams({})}
              >
                <Handshake size={14} /> Investor Marketplace
              </button>
              <button
                type="button"
                className={activeTab === 'invoice' ? 'active' : ''}
                onClick={() => setSearchParams({ tab: 'invoice' })}
              >
                <Landmark size={14} /> Invoice Financing
              </button>
            </div>
          </div>
        }
      />

      <div className="capital-summary-cards">
        <article className="capital-summary-card capital-summary-sand">
          <span className="capital-summary-index">01</span>
          <h2>{bn ? 'তালিকাভুক্ত SME' : 'Listed SMEs'}</h2>
          <strong className="capital-summary-value">{smes.length}</strong>
          <p className="capital-summary-note">{smes.length} {bn ? 'অনুমতিভিত্তিক · বাংলাদেশে মূলধন খুঁজছে' : 'permission-based · seeking capital in BD'}</p>
          <div className="capital-summary-art"><Building2 aria-hidden="true" /><span className="capital-art-seal"><ShieldCheck /></span></div>
        </article>
        <article className="capital-summary-card capital-summary-sage">
          <span className="capital-summary-index">02</span>
          <h2>{bn ? 'সক্রিয় অনুরোধ ও প্রস্তাব' : 'Active Requests & Offers'}</h2>
          <strong className="capital-summary-value">{requests.filter((r) => r.status === 'Pending').length}</strong>
          <p className="capital-summary-note">{requests.length} {bn ? 'টি বিনিয়োগকারী–SME কার্যক্রম' : 'total investor-SME workflows'}</p>
          <div className="capital-summary-art"><MessageSquare aria-hidden="true" /><span className="capital-art-link">↗</span></div>
        </article>
        <article className="capital-summary-card capital-summary-blue">
          <span className="capital-summary-index">03</span>
          <h2>{bn ? 'ইনভয়েস ফাইন্যান্সিং তহবিল' : 'Invoice Financing Pool'}</h2>
          <strong className="capital-summary-value capital-summary-currency">{BDT(invoiceApps.reduce((s, a) => s + a.amount, 0))}</strong>
          <p className="capital-summary-note">{invoiceApps.length} {bn ? 'টি ইনভয়েস · শুরু থেকে নিষ্পত্তি পর্যন্ত ট্র্যাক করা' : 'invoices · tracked end-to-end'}</p>
          <div className="capital-summary-art"><FileCheck2 aria-hidden="true" /><span className="capital-art-seal"><ShieldCheck /></span></div>
        </article>
      </div>

      {activeTab === 'marketplace' ? (
        <div className="capital-grid">
          {/* Left: SME Discovery & Listings */}
          <section className="panel capital-main-panel">
            <div className="vault-toolbar">
              <div className="vault-search">
                <Search size={15} />
                <input
                  type="search"
                  value={smeQuery}
                  onChange={(e) => setSmeQuery(e.target.value)}
                  placeholder="Search SMEs by name, industry, location, or instrument..."
                />
              </div>
              <div className="vault-pills">
                {industries.map((ind) => (
                  <button
                    key={ind}
                    type="button"
                    className={industryFilter === ind ? 'active' : ''}
                    onClick={() => setIndustryFilter(ind)}
                  >
                    {ind}
                  </button>
                ))}
              </div>
            </div>

            {roleView === 'partner' && (
              <div className="investor-prefs-bar">
                <span>
                  <ShieldCheck size={14} /> Verified Investor Profile: <b>Padma SME Growth Fund</b>
                </span>
                <div className="pref-selects">
                  <select value={prefSector} onChange={(e) => setPrefSector(e.target.value)} aria-label="Preferred sector">
                    <option>Boutique & Apparel</option>
                    <option>Agro-processing</option>
                    <option>Leather & Footwear</option>
                  </select>
                  <select value={prefTicket} onChange={(e) => setPrefTicket(e.target.value)} aria-label="Preferred ticket">
                    <option>৳3L – ৳10L</option>
                    <option>৳10L – ৳50L</option>
                  </select>
                </div>
              </div>
            )}

            <div className="sme-discovery-list">
              {filteredSmes.length === 0 && <div className="capital-empty-state"><strong>No SMEs match these filters</strong><span>Try another search term or industry.</span></div>}
              {filteredSmes.map((sme) => (
                <article key={sme.id} className="sme-market-card">
                  <div className="sme-card-head">
                    <div>
                      <div className="sme-title-row">
                        <h3>{sme.businessName}</h3>
                        {sme.isCurrentUser && <span className="pill-soft">Your Business</span>}
                      </div>
                      <small>
                        <MapPin size={12} /> {sme.location} · {sme.industry}
                      </small>
                    </div>
                    <div className="sme-readiness-chip">
                      <strong>{sme.readinessPct}%</strong>
                      <small>Readiness</small>
                    </div>
                  </div>
                  <p>{sme.summary}</p>
                  <div className="sme-metrics-strip">
                    <div>
                      <small>Seeking</small>
                      <strong>{BDT(sme.seekingAmount)}</strong>
                    </div>
                    <div>
                      <small>Instrument</small>
                      <strong>{sme.instrument}</strong>
                    </div>
                    <div>
                      <small>Monthly Revenue</small>
                      <strong>{BDT(sme.monthlyRevenue)}</strong>
                    </div>
                    <div>
                      <small>Verified Records</small>
                      <strong>{sme.verifiedRecordsCount}</strong>
                    </div>
                  </div>
                  {roleView === 'partner' && (
                    <div className="sme-card-actions">
                      <button
                        type="button"
                        className="btn btn-quiet btn-sm"
                        onClick={() => sendInvestorInterest(sme, 'Connection Request')}
                      >
                        Connect
                      </button>
                      <button
                        type="button"
                        className="btn btn-quiet btn-sm"
                        onClick={() => sendInvestorInterest(sme, 'Document Request')}
                      >
                        Request Docs
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => sendInvestorInterest(sme, 'Investment Proposal')}
                      >
                        Submit Interest
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>

          </section>

          {/* Right: Requests & In-Platform Messaging */}
          <aside className="capital-side-col">
            <section className="panel capital-side-card">
              <h3>Requests & Proposals</h3>
              <div className="requests-list">
                {requests.length === 0 && <div className="capital-empty-state"><strong>No requests yet</strong><span>Connection and document requests will appear here.</span></div>}
                {requests.map((req) => (
                  <div key={req.id} className="request-item">
                    <div className="request-top">
                      <strong>{req.investorName}</strong>
                      <span className={`doc-status-pill ${req.status === 'Pending' ? 'pending' : 'ok'}`}>
                        {req.status}
                      </span>
                    </div>
                    <small>
                      {req.firm} · {req.type} · {req.createdAt}
                    </small>
                    {req.requestedDoc && <p>Requested: {req.requestedDoc}</p>}
                    {req.proposedAmount && (
                      <p>
                        Proposal: {BDT(req.proposedAmount)} ({req.terms})
                      </p>
                    )}
                    {req.status === 'Pending' && roleView === 'sme' && (
                      <div className="request-btns">
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            handleRequestAction(req.id, req.type === 'Document Request' ? 'Fulfilled' : 'Accepted')
                          }
                        >
                          <Check size={13} /> {req.type === 'Document Request' ? 'Share from Vault' : 'Accept'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-quiet btn-sm"
                          onClick={() => handleRequestAction(req.id, 'Declined')}
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="panel capital-side-card">
              <h3>In-Platform Messaging</h3>
              <div className="chat-thread">
                {messages.length === 0 && <div className="capital-empty-state"><strong>No messages yet</strong><span>Start a conversation when you connect with an SME or partner.</span></div>}
                {messages.map((m) => (
                  <div key={m.id} className={`chat-bubble ${m.role === 'SME' ? 'sme' : 'investor'}`}>
                    <small>
                      {m.sender} · {m.timestamp}
                    </small>
                    <p>{m.body}</p>
                  </div>
                ))}
              </div>
              <form className="chat-input-row" onSubmit={sendMessage}>
                <input
                  type="text"
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder={`Message as ${roleView === 'sme' ? 'SME' : 'Investor'}...`}
                />
                <button type="submit" className="btn btn-primary btn-sm" aria-label="Send message">
                  <Send size={14} />
                </button>
              </form>
            </section>
          </aside>
        </div>
      ) : (
        /* Invoice Financing Tab */
        <div className="capital-grid">
          <section className="panel capital-main-panel">
            <div className="panel-head-inline">
              <div>
                <h3>Invoice Financing Applications</h3>
                <p>Upload invoices, verify buyer & delivery evidence, compare partner offers, and track settlement.</p>
              </div>
            </div>

            <div className="invoice-app-list">
              {invoiceApps.length === 0 && <div className="capital-empty-state"><strong>No invoice applications yet</strong><span>Submitted invoices and their status will appear here.</span></div>}
              {invoiceApps.map((app) => (
                <article key={app.id} className="invoice-app-card">
                  <div className="invoice-app-top">
                    <div>
                      <strong>
                        {app.invoiceNo} · {app.buyerName}
                      </strong>
                      <small>
                        Due: {app.dueDate} · Submitted: {app.submittedAt}
                      </small>
                    </div>
                    <div className="invoice-amount-col">
                      <strong>{BDT(app.amount)}</strong>
                      <span className="pill-soft">{app.status}</span>
                    </div>
                  </div>

                  <div className="invoice-checks-row">
                    <span className={`check-pill ${app.buyerConfirmed ? 'ok' : 'warn'}`}>
                      {app.buyerConfirmed ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />} Buyer Confirmed
                    </span>
                    <span className={`check-pill ${app.deliveryMatched ? 'ok' : 'warn'}`}>
                      {app.deliveryMatched ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />} Delivery Doc Matched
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
                      {roleView === 'sme' && app.status === 'Offer Received' && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => advanceLifecycle(app.id, 'Disbursed')}
                        >
                          Accept Offer
                        </button>
                      )}
                    </div>
                  )}

                  <div className="invoice-app-actions">
                    <button type="button" className="btn btn-quiet btn-sm" onClick={() => toggleBuyerConfirm(app.id)}>
                      {app.buyerConfirmed ? 'Buyer Confirmed · Demo' : 'Demo: simulate buyer confirmation'}
                    </button>
                    {roleView === 'partner' && app.status === 'Under Review' && (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => submitPartnerOffer(app)}>
                        Demo: submit 85% financing offer
                      </button>
                    )}
                    {roleView === 'partner' && app.status === 'Disbursed' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => advanceLifecycle(app.id, 'Settled')}
                      >
                        Mark Settled
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <aside className="capital-side-col">
            <section className="panel capital-side-card">
              <h3>Submit Invoice for Financing</h3>
              <p className="muted-sub">Pick an outstanding customer invoice or enter new invoice details.</p>

              <div className="quick-due-picks">
                {dues.map((d) => (
                  <button
                    key={d.name}
                    type="button"
                    className="btn btn-quiet btn-sm"
                    onClick={() => {
                      setBuyerName(d.name);
                      setInvNo(d.invoiceNo || 'INV-2026-NEW');
                      setInvAmount(String(d.amount));
                    }}
                  >
                    <Plus size={12} /> {d.name} ({BDT(d.amount)})
                  </button>
                ))}
              </div>

              <form className="share-link-form" onSubmit={submitInvoiceApp}>
                <input
                  type="text"
                  placeholder="Invoice # (e.g. INV-2026-104)"
                  value={invNo}
                  onChange={(e) => setInvNo(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Buyer business name"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                />
                <input
                  type="number"
                  min="1"
                  placeholder="Invoice amount (BDT)"
                  value={invAmount}
                  onChange={(e) => setInvAmount(e.target.value)}
                />
                <input type="date" value={invDueDate} onChange={(e) => setInvDueDate(e.target.value)} />
                <select value={invDocId} onChange={(e) => setInvDocId(e.target.value)} aria-label="Supporting document">
                  <option value="">No delivery doc attached</option>
                  {documents.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      Link: {doc.title}
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn btn-primary">
                  Submit for financing
                </button>
              </form>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
