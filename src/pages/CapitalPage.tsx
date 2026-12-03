import { useEffect, useMemo, useRef, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Bookmark,
  Check,
  CheckCircle2,
  Crown,
  Handshake,
  Kanban,
  Landmark,
  Lock,
  MapPin,
  Plus,
  Search,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useAvenor } from '../context/AvenorStore';
import {
  BD_LOCATIONS,
  BDT,
  BUSINESS_SECTORS,
  computeCompatibilityMatch,
  type ConnectionRequest,
  type CustomerDue,
  type InvestorMessage,
  type InvoiceFinancingApp,
  type MarketplaceSME,
  type PipelineDeal,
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

const PIPELINE_STAGES: PipelineDeal['stage'][] = [
  'Shortlisted',
  'Inquiry Sent',
  'Portfolio Reviewed',
  'Due Diligence',
  'Offer / Term Sheet',
];

export default function CapitalPage({
  language,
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
  const {
    accountType,
    activePlan,
    smePrefs,
    loanPrefs,
    vcPrefs,
    demoListings,
    demoProviders,
    shortlistedIds,
    toggleShortlist,
    pipelineDeals,
    setPipelineDeals,
    activityEvents,
  } = useAvenor();

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get('tab');
  const activeTab: 'marketplace' | 'pipeline' | 'activity' | 'invoice' =
    paramTab === 'invoice' && accountType !== 'vc'
      ? 'invoice'
      : paramTab === 'pipeline' && accountType !== 'sme'
        ? 'pipeline'
        : paramTab === 'activity' && accountType === 'sme'
          ? 'activity'
          : 'marketplace';

  const contentRef = useRef<HTMLDivElement>(null);
  const prevTabRef = useRef(activeTab);

  useEffect(() => {
    const tabChanged = prevTabRef.current !== activeTab;
    prevTabRef.current = activeTab;
    if (tabChanged) {
      window.requestAnimationFrame(() => {
        contentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [activeTab]);

  const roleView = accountType === 'sme' ? 'sme' : 'partner';
  const isPremium = activePlan === 'premium';

  // Discovery filters
  const [smeQuery, setSmeQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [msgText, setMsgText] = useState('');

  // Invoice financing form
  const [invNo, setInvNo] = useState('');
  const [buyerName, setBuyerName] = useState('');
  const [invAmount, setInvAmount] = useState('');
  const [invDueDate, setInvDueDate] = useState('2026-12-28');
  const [invDocId, setInvDocId] = useState(documents[3]?.id || '');

  // Strict Debt vs Equity separation for Investors & VCs
  const matchedListings = useMemo(() => {
    const targetKind = accountType === 'loan_investor' ? 'debt' : 'equity';
    const q = smeQuery.trim().toLowerCase();
    return demoListings
      .filter((item) => item.financingKind === targetKind)
      .filter((item) => sectorFilter === 'All' || item.sector === sectorFilter)
      .filter((item) => locationFilter === 'All' || item.location === locationFilter)
      .filter(
        (item) =>
          !q ||
          `${item.businessName} ${item.sector} ${item.location} ${item.financingCategory}`.toLowerCase().includes(q),
      )
      .map((item) => {
        const match =
          accountType === 'loan_investor'
            ? computeCompatibilityMatch({
                targetFinancingKind: item.financingKind,
                targetCategoryOrStage: item.financingCategory,
                targetSector: item.sector,
                targetAmount: item.requiredAmount,
                targetLocation: item.location,
                targetStage: item.stage,
                providerKind: 'debt',
                providerCategories: loanPrefs.loanTypes,
                providerSectors: loanPrefs.sectors,
                providerMin: loanPrefs.minAmount,
                providerMax: loanPrefs.maxAmount,
                providerLocations: loanPrefs.locations,
                providerStages: loanPrefs.stages,
              })
            : computeCompatibilityMatch({
                targetFinancingKind: item.financingKind,
                targetCategoryOrStage: item.equityStage || item.financingCategory,
                targetSector: item.sector,
                targetAmount: item.requiredAmount,
                targetLocation: item.location,
                targetStage: item.stage,
                providerKind: 'equity',
                providerCategories: vcPrefs.equityStages,
                providerSectors: vcPrefs.industries,
                providerMin: vcPrefs.minAmount,
                providerMax: vcPrefs.maxAmount,
                providerLocations: vcPrefs.locations,
              });
        return { item, match };
      })
      .sort((a, b) => b.match.scorePct - a.match.scorePct);
  }, [accountType, demoListings, sectorFilter, locationFilter, smeQuery, loanPrefs, vcPrefs]);

  // Separate Debt vs Equity capital providers for SME view
  const separateProviders = useMemo(() => {
    const primarySector = smePrefs.sectors[0] || 'Retail and Wholesale';
    const primaryCategory =
      smePrefs.financingKind === 'debt'
        ? smePrefs.debtCategories[0] || 'Working Capital'
        : smePrefs.equityStage || 'Seed';

    const scoreProvider = (p: typeof demoProviders[number]) =>
      computeCompatibilityMatch({
        targetFinancingKind: smePrefs.financingKind,
        targetCategoryOrStage: primaryCategory,
        targetSector: primarySector,
        targetAmount: smePrefs.targetAmount,
        targetLocation: 'Dhaka',
        targetStage: smePrefs.stage,
        providerKind: p.providerType === 'loan_investor' ? 'debt' : 'equity',
        providerCategories: p.categories,
        providerSectors: p.sectors,
        providerMin: p.minAmount,
        providerMax: p.maxAmount,
        providerLocations: p.locations,
      });

    return {
      loanInvestors: demoProviders
        .filter((p) => p.providerType === 'loan_investor')
        .map((p) => ({ provider: p, match: scoreProvider(p) })),
      vcs: demoProviders
        .filter((p) => p.providerType === 'vc')
        .map((p) => ({ provider: p, match: scoreProvider(p) })),
    };
  }, [demoProviders, smePrefs]);

  const rolePipelineDeals = useMemo(() => {
    if (accountType === 'sme') return pipelineDeals;
    const kind = accountType === 'loan_investor' ? 'debt' : 'equity';
    return pipelineDeals.filter((d) => d.financingKind === kind);
  }, [pipelineDeals, accountType]);

  const sendMessage = (e: FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: 'msg-' + Date.now().toString(36),
        sender:
          accountType === 'sme'
            ? 'Maya Akter (Maya Boutique)'
            : accountType === 'loan_investor'
              ? `${loanPrefs.organization}`
              : `${vcPrefs.firmName}`,
        role: accountType === 'sme' ? 'SME' : 'Investor',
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

  const sendInvestorInterest = (businessName: string, amount: number, kind: ConnectionRequest['type']) => {
    setRequests((prev) => [
      {
        id: 'req-' + Date.now().toString(36),
        investorName: accountType === 'loan_investor' ? loanPrefs.organization : vcPrefs.firmName,
        firm: accountType === 'loan_investor' ? 'Loan Investor' : 'Venture Capitalist',
        type: kind,
        requestedDoc: kind === 'Document Request' ? 'Trade Licence & Bank Statement' : undefined,
        proposedAmount: kind === 'Investment Proposal' ? amount : undefined,
        terms: kind === 'Investment Proposal' ? 'Subject to portfolio review' : undefined,
        status: 'Pending',
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    notify(`${kind} sent to ${businessName}.`);
  };

  const addToPipeline = (item: typeof demoListings[number]) => {
    if (pipelineDeals.some((d) => d.smeId === item.id)) {
      notify(`${item.businessName} is already in your pipeline.`);
      return;
    }
    setPipelineDeals((prev) => [
      {
        id: 'pipe-' + Date.now().toString(36),
        smeId: item.id,
        businessName: item.businessName,
        sector: item.sector,
        financingKind: item.financingKind,
        category: item.financingCategory,
        amount: item.requiredAmount,
        stage: 'Shortlisted',
        updatedAt: 'Just now',
      },
      ...prev,
    ]);
    notify(`Added ${item.businessName} to pipeline.`);
  };

  const updateDealStage = (dealId: string, stage: PipelineDeal['stage']) => {
    setPipelineDeals((prev) => prev.map((d) => (d.id === dealId ? { ...d, stage, updatedAt: 'Just now' } : d)));
    notify(`Pipeline stage updated to ${stage}.`);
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
    setInvoiceApps((prev) => prev.map((a) => (a.id === id ? { ...a, buyerConfirmed: !a.buyerConfirmed } : a)));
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
                partnerName: loanPrefs.organization,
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
              repaymentStatus:
                nextStatus === 'Settled' ? 'Settled' : nextStatus === 'Disbursed' ? 'Scheduled' : a.repaymentStatus,
            }
          : a,
      ),
    );
    notify(`Application updated to ${nextStatus}.`);
  };

  return (
    <div className="capital-page">
      <Heading
        eyebrow={
          accountType === 'sme'
            ? bn
              ? 'মূলধন ও ইনভয়েস ফাইন্যান্সিং'
              : 'SME CAPITAL & INVOICE FINANCING'
            : accountType === 'loan_investor'
              ? 'LOAN INVESTOR MARKETPLACE · DEBT ONLY'
              : 'VENTURE CAPITALIST MARKETPLACE · EQUITY ONLY'
        }
        title={
          accountType === 'sme'
            ? bn
              ? 'মূলধন, বিনিয়োগকারী ও ইনভয়েস'
              : 'Capital Providers & Invoice Financing'
            : accountType === 'loan_investor'
              ? 'Debt SMEs & Invoice Financing'
              : 'Equity Startups & Deal Flow'
        }
        sub={
          accountType === 'sme'
            ? 'Connect with loan or equity providers, or finance invoices.'
            : accountType === 'loan_investor'
              ? 'Discover debt-seeking SMEs and invoice financing.'
              : 'Discover equity startups by stage and sector.'
        }
        action={
          <div className="capital-controls-bar">
            <div className="tabs" role="group" aria-label="Module switch">
              <button
                type="button"
                className={activeTab === 'marketplace' ? 'active' : ''}
                onClick={() => setSearchParams({}, { replace: true })}
              >
                <Handshake size={14} /> {accountType === 'sme' ? 'Capital Providers' : 'Discovery'}
              </button>
              {accountType !== 'sme' && (
                <button
                  type="button"
                  className={activeTab === 'pipeline' ? 'active' : ''}
                  onClick={() => setSearchParams({ tab: 'pipeline' }, { replace: true })}
                >
                  <Kanban size={14} /> Pipeline ({rolePipelineDeals.length})
                </button>
              )}
              {accountType === 'sme' && (
                <button
                  type="button"
                  className={activeTab === 'activity' ? 'active' : ''}
                  onClick={() => setSearchParams({ tab: 'activity' }, { replace: true })}
                >
                  <Activity size={14} /> Investor Activity
                </button>
              )}
              {accountType !== 'vc' && (
                <button
                  type="button"
                  className={activeTab === 'invoice' ? 'active' : ''}
                  onClick={() => navigate('/invoice-financing')}
                >
                  <Landmark size={14} /> Invoice Financing
                </button>
              )}
            </div>
          </div>
        }
      />

      <div className="portfolio-stat-cards invoice-stat-cards">
        <article className="portfolio-stat-card invoice-stat-card invoice-stat-card--listings">
          <h2>{accountType === 'sme' ? 'Compatible Providers' : 'Compatible Listings'}</h2>
          <strong className="portfolio-stat-value">
            {accountType === 'sme'
              ? separateProviders.loanInvestors.length + separateProviders.vcs.length
              : matchedListings.length}
          </strong>
          <p>
            <span>↗</span> {accountType === 'vc' ? 'Equity opportunities only' : accountType === 'loan_investor' ? 'Debt opportunities only' : 'Loan Investors & VCs separated'}
          </p>
          <div className="portfolio-stat-art">
            <img className="portfolio-stat-mascot" src="/assets/capital-listings.jpg" alt="" loading="lazy" />
          </div>
        </article>
        <article className="portfolio-stat-card invoice-stat-card invoice-stat-card--inquiries">
          <h2>Active Inquiries & Requests</h2>
          <strong className="portfolio-stat-value">{requests.filter((r) => r.status === 'Pending').length}</strong>
          <p>
            <span>↗</span> {requests.length} total · free communication guaranteed
          </p>
          <div className="portfolio-stat-art">
            <img className="portfolio-stat-mascot" src="/assets/capital-inquiries.jpg" alt="" loading="lazy" />
          </div>
        </article>
        {accountType !== 'vc' ? (
          <article className="portfolio-stat-card invoice-stat-card invoice-stat-card--pool">
            <h2>Invoice Financing Pool</h2>
            <strong className="portfolio-stat-value">{BDT(invoiceApps.reduce((s, a) => s + a.amount, 0))}</strong>
            <p>
              <span>↗</span> {invoiceApps.length} invoices · separate from term loans
            </p>
            <div className="portfolio-stat-art">
              <img className="portfolio-stat-mascot" src="/assets/invoice-pool.jpg" alt="" loading="lazy" />
            </div>
          </article>
        ) : (
          <article className="portfolio-stat-card invoice-stat-card invoice-stat-card--offers">
            <h2>Active Deal Pipeline</h2>
            <strong className="portfolio-stat-value">{rolePipelineDeals.length}</strong>
            <p>
              <span>↗</span> {shortlistedIds.length} shortlisted startups
            </p>
            <div className="portfolio-stat-art">
              <img className="portfolio-stat-mascot" src="/assets/invoice-offers.jpg" alt="" loading="lazy" />
            </div>
          </article>
        )}
      </div>

      <div id="capital-tab-content" ref={contentRef} className="capital-tab-content" key={activeTab}>
      {/* TAB 1: MARKETPLACE / DISCOVERY */}
      {activeTab === 'marketplace' && (
        <div className="capital-grid">
          <section className="panel capital-main-panel">
            {accountType === 'sme' ? (
              <>
                <div className="panel-head-inline">
                  <div>
                    <h3>1. Loan Investors (Debt Financing)</h3>
                    <p>Providers offering Working Capital, Invoice Financing, and Term Loans. (Demonstration data)</p>
                  </div>
                  <Link to="/onboarding" className="btn btn-quiet btn-sm">
                    Edit SME Preferences
                  </Link>
                </div>
                <div className="sme-discovery-list">
                  {separateProviders.loanInvestors.map(({ provider, match }) => (
                    <article key={provider.id} className="sme-market-card">
                      <div className="sme-card-head">
                        <div>
                          <div className="sme-title-row">
                            <h3>{provider.organization}</h3>
                            <span className="pill-soft">Debt Provider</span>
                            <span className="tag-chip muted">Demo Data</span>
                          </div>
                          <small>
                            Lead: {provider.name} · Locations: {provider.locations.join(', ')}
                          </small>
                        </div>
                        <div className="sme-readiness-chip">
                          <strong>{match.compatible ? `${match.scorePct}%` : '—'}</strong>
                          <small>{match.compatible ? 'Match' : 'Equity Mode'}</small>
                        </div>
                      </div>
                      <div className="sme-metrics-strip">
                        <div>
                          <small>Loan Types</small>
                          <strong>{provider.categories.join(', ')}</strong>
                        </div>
                        <div>
                          <small>Ticket Range</small>
                          <strong>{provider.ticketRange}</strong>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="panel-head-inline" style={{ marginTop: 12 }}>
                  <div>
                    <h3>2. Venture Capitalists (Equity Capital)</h3>
                    <p>Investors providing equity capital in exchange for ownership — kept strictly separate from debt. (Demonstration data)</p>
                  </div>
                </div>
                <div className="sme-discovery-list">
                  {separateProviders.vcs.map(({ provider, match }) => (
                    <article key={provider.id} className="sme-market-card">
                      <div className="sme-card-head">
                        <div>
                          <div className="sme-title-row">
                            <h3>{provider.organization}</h3>
                            <span className="pill-soft">Equity VC</span>
                            <span className="tag-chip muted">Demo Data</span>
                          </div>
                          <small>
                            Partner: {provider.name} · Locations: {provider.locations.join(', ')}
                          </small>
                        </div>
                        <div className="sme-readiness-chip">
                          <strong>{match.compatible ? `${match.scorePct}%` : '—'}</strong>
                          <small>{match.compatible ? 'Match' : 'Debt Mode'}</small>
                        </div>
                      </div>
                      <div className="sme-metrics-strip">
                        <div>
                          <small>Equity Stages</small>
                          <strong>{provider.categories.join(', ')}</strong>
                        </div>
                        <div>
                          <small>Ticket Range</small>
                          <strong>{provider.ticketRange}</strong>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            ) : (
              /* Investor / VC Discovery View */
              <>
                <div className="vault-toolbar">
                  <div className="vault-search">
                    <Search size={15} />
                    <input
                      type="search"
                      value={smeQuery}
                      onChange={(e) => setSmeQuery(e.target.value)}
                      placeholder={
                        accountType === 'loan_investor'
                          ? 'Search debt-seeking SMEs by name, sector, or loan type...'
                          : 'Search equity startups by name, industry, or stage...'
                      }
                    />
                  </div>
                  <div className="pref-selects">
                    <select value={sectorFilter} onChange={(e) => setSectorFilter(e.target.value)} aria-label="Filter sector">
                      <option value="All">All Sectors</option>
                      {BUSINESS_SECTORS.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec}
                        </option>
                      ))}
                    </select>
                    <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} aria-label="Filter location">
                      <option value="All">All Locations</option>
                      {BD_LOCATIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                    {!isPremium && (
                      <Link to="/subscription" className="pill-soft" title="Upgrade for advanced saved filters">
                        <Crown size={12} /> Free Filters
                      </Link>
                    )}
                  </div>
                </div>

                <div className="sme-discovery-list">
                  {matchedListings.length === 0 && (
                    <div className="capital-empty-state">
                      <strong>No compatible {accountType === 'loan_investor' ? 'debt' : 'equity'} listings match</strong>
                      <span>Adjust sector or location filters above.</span>
                    </div>
                  )}
                  {matchedListings.map(({ item, match }) => {
                    const saved = shortlistedIds.includes(item.id);
                    return (
                      <article key={item.id} className="sme-market-card">
                        <div className="sme-card-head">
                          <div>
                            <div className="sme-title-row">
                              <h3>{item.businessName}</h3>
                              <span className="pill-soft">{item.financingCategory}</span>
                              <span className="tag-chip muted">Demo Data</span>
                            </div>
                            <small>
                              <MapPin size={12} /> {item.location} · {item.sector} · Stage: {item.stage}
                            </small>
                          </div>
                          <div className="sme-readiness-chip">
                            <strong>{match.scorePct}%</strong>
                            <small>Match</small>
                          </div>
                        </div>
                        <p>{item.overview}</p>
                        <div className="match-reasons-row">
                          {match.reasons.map((r) => (
                            <span key={r} className="check-pill ok">
                              <CheckCircle2 size={12} /> {r}
                            </span>
                          ))}
                        </div>
                        <div className="sme-metrics-strip">
                          <div>
                            <small>Seeking</small>
                            <strong>{BDT(item.requiredAmount)}</strong>
                          </div>
                          <div>
                            <small>Monthly Revenue</small>
                            <strong>{BDT(item.monthlyRevenue)}</strong>
                          </div>
                          <div>
                            <small>Portfolio Access</small>
                            <strong>{item.portfolioShared ? 'Shared' : 'Permission Needed'}</strong>
                          </div>
                          <div>
                            <small>Type</small>
                            <strong>{item.financingKind === 'debt' ? 'Debt' : 'Equity'}</strong>
                          </div>
                        </div>
                        <div className="sme-card-actions">
                          <button
                            type="button"
                            className={`btn btn-sm ${saved ? 'btn-primary' : 'btn-quiet'}`}
                            onClick={() => toggleShortlist(item.id, item.businessName)}
                          >
                            <Bookmark size={13} /> {saved ? 'Shortlisted' : 'Shortlist'}
                          </button>
                          <button type="button" className="btn btn-quiet btn-sm" onClick={() => addToPipeline(item)}>
                            <Kanban size={13} /> Add to Pipeline
                          </button>
                          <button
                            type="button"
                            className="btn btn-quiet btn-sm"
                            onClick={() => sendInvestorInterest(item.businessName, item.requiredAmount, 'Document Request')}
                          >
                            Request Portfolio
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => sendInvestorInterest(item.businessName, item.requiredAmount, 'Investment Proposal')}
                          >
                            Send Inquiry
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </section>

          <aside className="capital-side-col">
            <section className="panel capital-side-card">
              <h3>Inquiries & Requests</h3>
              <div className="requests-list">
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
                          <Check size={13} /> {req.type === 'Document Request' ? 'Grant Access' : 'Accept'}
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
                  placeholder={`Message as ${accountType === 'sme' ? 'SME' : accountType === 'loan_investor' ? 'Loan Investor' : 'VC'}...`}
                />
                <button type="submit" className="btn btn-primary btn-sm" aria-label="Send message">
                  <Send size={14} />
                </button>
              </form>
            </section>
          </aside>
        </div>
      )}

      {/* TAB 2: INVESTMENT / DEAL PIPELINE (LOAN INVESTOR & VC) */}
      {activeTab === 'pipeline' && accountType !== 'sme' && (
        <section className="panel capital-main-panel">
          <div className="panel-head-inline">
            <div>
              <h3>{accountType === 'loan_investor' ? 'Lending Pipeline' : 'VC Deal Pipeline'}</h3>
              <p>Track shortlisted businesses through inquiry, portfolio review, and offer stages.</p>
            </div>
          </div>
          <div className="invoice-app-list">
            {rolePipelineDeals.length === 0 && (
              <div className="capital-empty-state">
                <strong>No deals in pipeline</strong>
                <span>Use Discovery to shortlist and add compatible businesses.</span>
              </div>
            )}
            {rolePipelineDeals.map((deal) => (
              <article key={deal.id} className="invoice-app-card">
                <div className="invoice-app-top">
                  <div>
                    <strong>{deal.businessName}</strong>
                    <small>
                      {deal.sector} · {deal.category} · Updated {deal.updatedAt}
                    </small>
                  </div>
                  <div className="invoice-amount-col">
                    <strong>{BDT(deal.amount)}</strong>
                    <span className="pill-soft">{deal.stage}</span>
                  </div>
                </div>
                <div className="invoice-app-actions">
                  {PIPELINE_STAGES.map((stage) => (
                    <button
                      key={stage}
                      type="button"
                      className={`btn btn-sm ${deal.stage === stage ? 'btn-primary' : 'btn-quiet'}`}
                      onClick={() => updateDealStage(deal.id, stage)}
                    >
                      {stage}
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: INVESTOR ACTIVITY INTELLIGENCE (SME ONLY) */}
      {activeTab === 'activity' && accountType === 'sme' && (
        <section className="panel capital-main-panel">
          <div className="panel-head-inline">
            <div>
              <h3>Investor Activity & Engagement</h3>
              <p>
                Distinguishes Profile Views, Portfolio Views, Shortlists, Information Requests, Expressions of Interest,
                and Financing Offers.
              </p>
            </div>
            {!isPremium && (
              <Link to="/subscription" className="btn btn-primary btn-sm">
                <Crown size={13} /> Unlock Full Investor Intelligence
              </Link>
            )}
          </div>

          <div className="invoice-app-list">
            {activityEvents.map((ev) => {
              const isInquiryOrOffer =
                ev.eventType === 'Information Request' || ev.eventType === 'Actual Financing Offer';
              const showDetails = isPremium || isInquiryOrOffer;
              return (
                <article key={ev.id} className="invoice-app-card">
                  <div className="invoice-app-top">
                    <div>
                      <div className="sme-title-row">
                        <strong>{ev.eventType}</strong>
                        <span className="pill-soft">
                          {ev.providerType === 'loan_investor' ? 'Loan Investor' : 'Venture Capitalist'}
                        </span>
                      </div>
                      <small>{ev.timestamp}</small>
                    </div>
                    {!showDetails && (
                      <span className="tag-chip muted">
                        <Lock size={11} /> Identity Premium
                      </span>
                    )}
                  </div>
                  {showDetails ? (
                    <>
                      <p style={{ margin: 0, fontSize: 13 }}>
                        <strong>
                          {ev.investorName} · {ev.organization}
                        </strong>{' '}
                        — {ev.note}
                      </p>
                      {(ev.sectionsOpened || ev.documentsOpened) && (
                        <div className="invoice-checks-row">
                          {ev.sectionsOpened?.map((s) => (
                            <span key={s} className="check-pill ok">
                              Section: {s}
                            </span>
                          ))}
                          {ev.documentsOpened?.map((d) => (
                            <span key={d} className="check-pill">
                              Doc: {d}
                            </span>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="muted-sub">
                      An investor engaged with your listing. Upgrade to SME Premium to view investor identity and which
                      portfolio sections were opened.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 4: INVOICE FINANCING (SME & LOAN INVESTOR ONLY) */}
      {activeTab === 'invoice' && accountType !== 'vc' && (
        <div className="capital-grid">
          <section className="panel capital-main-panel">
            <div className="panel-head-inline">
              <div>
                <h3>Invoice Financing Applications</h3>
                <p>Distinct from general business loans. Submit unpaid invoices, verify buyer & delivery evidence, and track offers.</p>
              </div>
            </div>

            <div className="invoice-app-list">
              {invoiceApps.length === 0 && (
                <div className="capital-empty-state">
                  <strong>No invoice applications yet</strong>
                  <span>Submitted invoices and their status will appear here.</span>
                </div>
              )}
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
                        Submit 85% Financing Offer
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
    </div>
  );
}
