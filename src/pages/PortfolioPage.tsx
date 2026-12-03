import { useEffect, useMemo, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Check,
  Copy,
  Crown,
  Download,
  Eye,
  FileCheck2,
  History,
  Link2,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type { UserProfile } from '../App';
import {
  BDT,
  type CustomerDue,
  type PortfolioAccessLog,
  type Product,
  type ShareLink,
  type SupplierPayable,
  type Transaction,
  type VaultDocument,
} from '../data/mockData';
import { Heading } from '../components/ui/shared';
import { useAvenor } from '../context/AvenorStore';

type Props = {
  language: 'bn' | 'en';
  user: UserProfile;
  transactions: Transaction[];
  items: Product[];
  dues: CustomerDue[];
  payables: SupplierPayable[];
  documents: VaultDocument[];
  shareLinks: ShareLink[];
  setShareLinks: Dispatch<SetStateAction<ShareLink[]>>;
  accessLogs: PortfolioAccessLog[];
  setAccessLogs: Dispatch<SetStateAction<PortfolioAccessLog[]>>;
  notify: (msg: string) => void;
  embedded?: boolean;
};

const ALL_SECTIONS = [
  'Business Profile',
  'Sales & Purchase History',
  'Cash-Flow & P&L',
  'Inventory Summary',
  'Receivables & Payables',
  'Verified Documents',
] as const;

export default function PortfolioPage({
  language,
  user,
  transactions,
  items,
  dues,
  payables,
  documents,
  shareLinks,
  setShareLinks,
  accessLogs,
  setAccessLogs,
  notify,
  embedded = false,
}: Props) {
  const bn = language === 'bn';
  const { plans } = useAvenor();
  const isPremium = plans.sme === 'premium';
  const [searchParams] = useSearchParams();
  const sharedToken = searchParams.get('share');
  const sharedLink = shareLinks.find((link) => link.token === sharedToken);
  const sharedLinkValid = Boolean(sharedLink && sharedLink.status === 'Active' && new Date(`${sharedLink.expiresAt}T23:59:59`) >= new Date());
  const [investorPreview, setInvestorPreview] = useState(Boolean(sharedToken));
  const [enabledSections, setEnabledSections] = useState<string[]>([...ALL_SECTIONS]);
  const [recipientName, setRecipientName] = useState('');
  const [recipientOrg, setRecipientOrg] = useState('');
  const [expiryDays, setExpiryDays] = useState(14);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>(() =>
    documents.filter((d) => d.sharedWithInvestors).map((d) => d.id),
  );

  useEffect(() => {
    if (!sharedToken) return;
    if (!sharedLinkValid || !sharedLink) {
      setInvestorPreview(true);
      setEnabledSections([]);
      setSelectedDocIds([]);
      return;
    }
    setInvestorPreview(true);
    setEnabledSections(sharedLink.sections);
    setSelectedDocIds(sharedLink.allowedDocIds);
    setAccessLogs((previous) => previous.some((log) => log.linkToken === sharedToken)
      ? previous
      : [{ id: `log-${Date.now().toString(36)}`, viewer: sharedLink.recipientName, org: sharedLink.recipientOrg, accessedAt: 'Just now', sectionsViewed: sharedLink.sections, linkToken: sharedToken }, ...previous]);
  }, [sharedToken, sharedLinkValid, sharedLink, setAccessLogs]);

  const summary = useMemo(() => {
    const salesTotal = transactions.filter((t) => t.type === 'sale').reduce((s, t) => s + t.amount, 0);
    const purchasesTotal = transactions.filter((t) => t.type === 'purchase').reduce((s, t) => s + t.amount, 0);
    const expensesTotal = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const inventoryVal = items.reduce((s, p) => s + p.qty * p.costPrice, 0);
    const receivablesTotal = dues.reduce((s, d) => s + d.amount, 0);
    const payablesTotal = payables.reduce((s, p) => s + p.amount, 0);
    const verifiedCount = transactions.filter(
      (t) => t.verificationStatus && t.verificationStatus !== 'user-submitted',
    ).length;
    return {
      salesTotal,
      purchasesTotal,
      expensesTotal,
      netFlow: salesTotal - purchasesTotal - expensesTotal,
      inventoryVal,
      receivablesTotal,
      payablesTotal,
      verifiedCount,
    };
  }, [transactions, items, dues, payables]);

  const toggleSection = (section: string) => {
    setEnabledSections((prev) =>
      prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section],
    );
  };

  const toggleDoc = (id: string) => {
    setSelectedDocIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const createShareLink = (e: FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim() || !recipientOrg.trim()) {
      notify(bn ? 'বিনিয়োগকারীর নাম ও প্রতিষ্ঠান লিখুন।' : 'Enter investor name and organization.');
      return;
    }
    const expires = new Date();
    expires.setDate(expires.getDate() + expiryDays);
    const token = `avn-${Math.random().toString(36).slice(2, 6)}-${Date.now().toString(36).slice(-4)}`;
    const link: ShareLink = {
      id: 'shr-' + Date.now().toString(36),
      recipientName: recipientName.trim(),
      recipientOrg: recipientOrg.trim(),
      token,
      expiresAt: expires.toISOString().slice(0, 10),
      expiryDays,
      sections: enabledSections,
      allowedDocIds: selectedDocIds,
      status: 'Active',
      createdAt: 'Just now',
    };
    setShareLinks((prev) => [link, ...prev]);
    setRecipientName('');
    setRecipientOrg('');
    notify(bn ? 'সময়সীমাবদ্ধ পোর্টফোলিও লিংক তৈরি হয়েছে।' : `Time-limited portfolio link created (${expiryDays} days).`);
  };

  const revokeLink = (id: string) => {
    setShareLinks((prev) => prev.map((l) => (l.id === id ? { ...l, status: 'Revoked' } : l)));
    notify(bn ? 'অ্যাক্সেস বাতিল করা হয়েছে।' : 'Portfolio access revoked immediately.');
  };

  const simulateInvestorView = (link: ShareLink) => {
    if (link.status !== 'Active' || new Date(`${link.expiresAt}T23:59:59`) < new Date()) {
      notify('This share link has expired or been revoked.');
      return;
    }
    setEnabledSections(link.sections);
    setSelectedDocIds(link.allowedDocIds);
    setAccessLogs((prev) => [
      {
        id: 'log-' + Date.now().toString(36),
        viewer: link.recipientName,
        org: link.recipientOrg,
        accessedAt: 'Just now',
        sectionsViewed: link.sections,
        linkToken: link.token,
      },
      ...prev,
    ]);
    setInvestorPreview(true);
    notify(`Simulated access logged for ${link.recipientName}.`);
  };

  const copyLink = async (token: string) => {
    const url = `${window.location.origin}/profile?tab=portfolio&share=${token}`;
    try {
      await navigator.clipboard.writeText(url);
      notify(bn ? 'পোর্টফোলিও লিংক কপি হয়েছে।' : 'Digital portfolio link copied.');
    } catch {
      notify(url);
    }
  };

  return (
    <div className="portfolio-page">
      {sharedToken && !sharedLinkValid && <div className="portfolio-link-notice" role="status">This portfolio link is unavailable. It may have expired or been revoked.</div>}
      {!embedded ? (
        <Heading
          eyebrow={bn ? 'স্বয়ংক্রিয় এসএমই পোর্টফোলিও' : 'AUTOMATED SME PORTFOLIO'}
          title={bn ? 'ডিজিটাল বিজনেস পোর্টফোলিও' : 'Digital SME Portfolio'}
          sub={
            bn
              ? 'আপনার লাইভ হিসাব ও নথি থেকে তৈরি পোর্টফোলিও — অনুমতির ভিত্তিতে বিনিয়োগকারীদের সাথে শেয়ার করুন।'
              : 'Automatically compiled from live business records with granular, time-limited sharing controls.'
          }
          action={
            <div className="portfolio-head-actions">
              <button
                type="button"
                className={`btn ${investorPreview ? 'btn-primary' : 'btn-quiet'}`}
                onClick={() => setInvestorPreview((v) => !v)}
              >
                <Eye size={15} /> {investorPreview ? 'Exit Investor Preview' : 'Investor-Facing View'}
              </button>
              <button
                type="button"
                className="btn btn-quiet"
                onClick={() => {
                  if (!isPremium) {
                    notify('Downloadable business reports are a Premium SME feature.');
                    return;
                  }
                  window.print();
                }}
              >
                {!isPremium && <Lock size={13} />}
                <Download size={15} /> {bn ? 'রিপোর্ট ডাউনলোড' : 'Download Report'}
              </button>
            </div>
          }
        />
      ) : (
        <div className="portfolio-embedded-bar">
          <div>
            <span className="eyebrow">{bn ? 'স্বয়ংক্রিয় এসএমই পোর্টফোলিও' : 'AUTOMATED SME PORTFOLIO'}</span>
            <p className="muted-sub">
              {bn
                ? 'আপনার লাইভ হিসাব ও নথি থেকে তৈরি পোর্টফোলিও — অনুমতির ভিত্তিতে শেয়ার করুন।'
                : 'Live-compiled from your ledger, inventory, and vault documents with permissioned sharing.'}
            </p>
          </div>
          <div className="portfolio-head-actions">
            <button
              type="button"
              className={`btn ${investorPreview ? 'btn-primary' : 'btn-quiet'}`}
              onClick={() => setInvestorPreview((v) => !v)}
            >
              <Eye size={15} /> {investorPreview ? 'Exit Investor Preview' : 'Investor-Facing View'}
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => {
                if (!isPremium) {
                  notify('Downloadable business reports are a Premium SME feature.');
                  return;
                }
                window.print();
              }}
            >
              {!isPremium && <Lock size={13} />}
              <Download size={15} /> {bn ? 'রিপোর্ট ডাউনলোড' : 'Download Report'}
            </button>
          </div>
        </div>
      )}

      <div className="portfolio-stat-cards">
        <article className="portfolio-stat-card">
          <h2>{bn ? 'সমন্বিত বিক্রয়' : 'Compiled Sales'}</h2>
          <strong className="portfolio-stat-value">{BDT(summary.salesTotal)}</strong>
          <p><span>↗</span> {transactions.filter((t) => t.type === 'sale').length} {bn ? 'টি বিক্রয় রেকর্ড খাতা থেকে যুক্ত' : 'records synced from ledger'}</p>
          <div className="portfolio-stat-art"><span className="portfolio-art-blob" /><FileCheck2 aria-hidden="true" /></div>
        </article>
        <article className="portfolio-stat-card">
          <h2>{bn ? 'যাচাইকৃত প্রমাণ' : 'Verified Evidence'}</h2>
          <strong className="portfolio-stat-value">{summary.verifiedCount}<small>/{transactions.length}</small></strong>
          <p><span>↗</span> {bn ? 'নথি / MFS / ক্রেতা নিশ্চিত · ব্যবহারকারী-দাখিলের বাইরে' : 'Doc / MFS / Buyer confirmed · beyond user-submitted'}</p>
          <div className="portfolio-stat-art"><span className="portfolio-art-blob" /><ShieldCheck aria-hidden="true" /></div>
        </article>
        <article className="portfolio-stat-card">
          <h2>{bn ? 'সক্রিয় শেয়ার লিংক' : 'Active Share Links'}</h2>
          <strong className="portfolio-stat-value">{shareLinks.filter((l) => l.status === 'Active').length}</strong>
          <p><span>↗</span> {accessLogs.length} {bn ? 'টি ভিউ নথিভুক্ত · SME-নিয়ন্ত্রিত প্রবেশাধিকার' : 'views logged · SME-controlled access'}</p>
          <div className="portfolio-stat-art"><span className="portfolio-art-blob" /><Lock aria-hidden="true" /></div>
        </article>
      </div>

      <div className="portfolio-grid">
        {/* Live Portfolio Canvas */}
        <section className="panel portfolio-canvas">
          <div className="portfolio-banner">
            <div>
              <span className="eyebrow">
                {investorPreview ? 'INVESTOR-FACING PORTFOLIO PREVIEW' : 'AUTO-COMPILED SME PORTFOLIO'}
              </span>
              <h2>{user.businessName}</h2>
              <p>
                {user.businessType} · {user.location} · Owner: {user.name}
              </p>
            </div>
            <span className="pill-soft">
              <UserCheck size={14} /> Live Synced
            </span>
          </div>

          {enabledSections.includes('Business Profile') && (
            <div className="portfolio-section-card">
              <h4>Business Profile & Operations</h4>
              <div className="portfolio-kv-grid">
                <div>
                  <small>Business Name</small>
                  <strong>{user.businessName}</strong>
                </div>
                <div>
                  <small>Sector</small>
                  <strong>{user.businessType}</strong>
                </div>
                <div>
                  <small>Location</small>
                  <strong>{user.location}</strong>
                </div>
                <div>
                  <small>Contact</small>
                  <strong>{user.phone}</strong>
                </div>
              </div>
            </div>
          )}

          {enabledSections.includes('Cash-Flow & P&L') && (
            <div className="portfolio-section-card">
              <h4>Cash-Flow & P&L Summary</h4>
              <div className="portfolio-kv-grid">
                <div>
                  <small>Total Sales</small>
                  <strong>{BDT(summary.salesTotal)}</strong>
                </div>
                <div>
                  <small>Purchases</small>
                  <strong>{BDT(summary.purchasesTotal)}</strong>
                </div>
                <div>
                  <small>Operating Expenses</small>
                  <strong>{BDT(summary.expensesTotal)}</strong>
                </div>
                <div>
                  <small>Net Operating Cash Flow</small>
                  <strong>{BDT(summary.netFlow)}</strong>
                </div>
              </div>
            </div>
          )}

          {enabledSections.includes('Inventory Summary') && (
            <div className="portfolio-section-card">
              <h4>Inventory Valuation</h4>
              <div className="portfolio-kv-grid">
                <div>
                  <small>Active SKUs</small>
                  <strong>{items.length} products</strong>
                </div>
                <div>
                  <small>Total Units</small>
                  <strong>{items.reduce((s, i) => s + i.qty, 0)} units</strong>
                </div>
                <div>
                  <small>Cost Valuation</small>
                  <strong>{BDT(summary.inventoryVal)}</strong>
                </div>
              </div>
            </div>
          )}

          {enabledSections.includes('Receivables & Payables') && (
            <div className="portfolio-section-card">
              <h4>Receivables & Payables</h4>
              <div className="portfolio-kv-grid">
                <div>
                  <small>Customer Receivables ({dues.length})</small>
                  <strong>{BDT(summary.receivablesTotal)}</strong>
                </div>
                <div>
                  <small>Supplier Payables ({payables.length})</small>
                  <strong>{BDT(summary.payablesTotal)}</strong>
                </div>
              </div>
            </div>
          )}

          {enabledSections.includes('Sales & Purchase History') && (
            <div className="portfolio-section-card">
              <h4>Recent Verified & Recorded Transactions</h4>
              <div className="portfolio-mini-table">
                {transactions.slice(0, 5).map((tx) => (
                  <div key={tx.id} className="portfolio-mini-row">
                    <div>
                      <strong>{tx.title}</strong>
                      <small>
                        {tx.person} · {tx.date}
                      </small>
                    </div>
                    <span className={`verif-badge ${tx.verificationStatus || 'user-submitted'}`}>
                      {tx.verificationStatus || 'user-submitted'}
                    </span>
                    <strong>{BDT(tx.amount)}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {enabledSections.includes('Verified Documents') && (
            <div className="portfolio-section-card">
              <h4>Shared Supporting Documents ({selectedDocIds.length})</h4>
              <div className="portfolio-doc-chips">
                {documents
                  .filter((d) => selectedDocIds.includes(d.id))
                  .map((doc) => (
                    <span key={doc.id} className="tag-chip">
                      <Check size={12} /> {doc.title}
                    </span>
                  ))}
                {selectedDocIds.length === 0 && <small>No documents selected for sharing.</small>}
              </div>
            </div>
          )}
        </section>

        {/* Privacy, Section Customizer & Sharing Controls */}
        {!investorPreview && (
          <aside className="portfolio-controls-col">
            <section className="panel portfolio-control-card">
              <div className="control-head">
                <SlidersHorizontal size={16} />
                <h3>Customize Portfolio Sections</h3>
              </div>
              <div className="section-toggle-list">
                {ALL_SECTIONS.map((sec) => (
                  <label key={sec} className="toggle-check-row">
                    <input
                      type="checkbox"
                      checked={enabledSections.includes(sec)}
                      onChange={() => toggleSection(sec)}
                    />
                    <span>{sec}</span>
                  </label>
                ))}
              </div>
              <h4 className="sub-label">Selective Document Sharing</h4>
              <div className="section-toggle-list">
                {documents.map((doc) => (
                  <label key={doc.id} className="toggle-check-row">
                    <input
                      type="checkbox"
                      checked={selectedDocIds.includes(doc.id)}
                      onChange={() => toggleDoc(doc.id)}
                    />
                    <span>{doc.title}</span>
                  </label>
                ))}
              </div>
            </section>

            <section className="panel portfolio-control-card">
              <div className="control-head">
                <Link2 size={16} />
                <h3>One-Click Portfolio Sharing</h3>
                {!isPremium && <span className="pill-soft"><Crown size={12} /> Premium</span>}
              </div>
              {!isPremium ? (
                <div className="premium-lock-box">
                  <p>
                    Creating & previewing your portfolio is <strong>free</strong>. Upgrade to SME Premium for
                    one-click permissioned sharing links and access revocation.
                  </p>
                  <Link to="/subscription" className="btn btn-primary btn-sm">
                    <Crown size={13} /> View SME Premium plans
                  </Link>
                </div>
              ) : (
                <>
                  <form className="share-link-form" onSubmit={createShareLink}>
                    <input
                      type="text"
                      placeholder="Investor / Partner name"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                    />
                    <input
                      type="text"
                      placeholder="Organization (e.g. BRAC Bank SME)"
                      value={recipientOrg}
                      onChange={(e) => setRecipientOrg(e.target.value)}
                    />
                    <select value={expiryDays} onChange={(e) => setExpiryDays(Number(e.target.value))}>
                      <option value={7}>Expires in 7 days</option>
                      <option value={14}>Expires in 14 days</option>
                      <option value={30}>Expires in 30 days</option>
                    </select>
                    <button type="submit" className="btn btn-primary">
                      <Lock size={14} /> Generate permissioned link
                    </button>
                  </form>

                  <div className="share-links-list">
                    {shareLinks.length === 0 && <div className="capital-empty-state"><strong>No share links yet</strong><span>Create a link after selecting the sections and documents an investor may view.</span></div>}
                    {shareLinks.map((link) => {
                      const expired = new Date(`${link.expiresAt}T23:59:59`) < new Date();
                      const active = link.status === 'Active' && !expired;
                      return <div key={link.id} className={`share-link-item ${active ? '' : 'revoked'}`}>
                        <div>
                          <strong>{link.recipientName}</strong>
                          <small>
                            {link.recipientOrg} · Expires {link.expiresAt} · {link.status}
                          </small>
                        </div>
                        <div className="share-link-btns">
                          {active && (
                            <>
                              <button type="button" className="btn btn-quiet btn-sm" onClick={() => copyLink(link.token)}>
                                <Copy size={13} /> Copy
                              </button>
                              <button type="button" className="btn btn-quiet btn-sm" onClick={() => simulateInvestorView(link)}>
                                <Eye size={13} /> Demo preview
                              </button>
                              <button type="button" className="btn btn-quiet btn-sm" onClick={() => revokeLink(link.id)}>
                                <XCircle size={13} /> Revoke
                              </button>
                            </>
                          )}
                        </div>
                      </div>;
                    })}
                  </div>
                </>
              )}
            </section>

            <section className="panel portfolio-control-card">
              <div className="control-head">
                <History size={16} />
                <h3>Investor Access History</h3>
                {!isPremium && <span className="pill-soft"><Lock size={11} /> Premium</span>}
              </div>
              {!isPremium ? (
                <p className="muted-sub">Upgrade to Premium to see detailed investor access timestamps and opened documents.</p>
              ) : (
                <div className="access-log-list">
                  {accessLogs.map((log) => (
                    <div key={log.id} className="access-log-row">
                      <strong>
                        {log.viewer} ({log.org})
                      </strong>
                      <small>{log.accessedAt}</small>
                      <small>Viewed: {log.sectionsViewed.join(', ')}</small>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </aside>
        )}
      </div>
    </div>
  );
}
