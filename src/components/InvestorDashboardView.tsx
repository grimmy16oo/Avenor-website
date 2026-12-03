import { Link } from 'react-router-dom';
import { Bookmark, BriefcaseBusiness, CheckCircle2, FileCheck2, Kanban, Landmark, MapPin, SlidersHorizontal, TrendingUp } from 'lucide-react';
import { useAvenor } from '../context/AvenorStore';
import { BDT, computeCompatibilityMatch } from '../data/mockData';
import { Heading } from './ui/shared';

export default function InvestorDashboardView() {
  const {
    accountType,
    loanPrefs,
    vcPrefs,
    demoListings,
    shortlistedIds,
    toggleShortlist,
    pipelineDeals,
    invoiceApps,
  } = useAvenor();

  const isLoan = accountType === 'loan_investor';
  const targetKind = isLoan ? 'debt' : 'equity';

  const matchedListings = demoListings
    .filter((item) => item.financingKind === targetKind)
    .map((item) => {
      const match = isLoan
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

  const roleDeals = pipelineDeals.filter((d) => d.financingKind === targetKind);
  const pipelineValue = roleDeals.reduce((s, d) => s + d.amount, 0);

  return (
    <div className="capital-page investor-dashboard-view">
      <Heading
        eyebrow={isLoan ? 'LOAN INVESTOR WORKSPACE · DEBT ONLY' : 'VENTURE CAPITALIST WORKSPACE · EQUITY ONLY'}
        title={isLoan ? loanPrefs.organization : vcPrefs.firmName}
        sub={
          isLoan
            ? 'Debt SMEs, shared portfolios, and invoice financing.'
            : 'Equity startups, shared portfolios, and deal flow.'
        }
        action={
          <div className="capital-controls-bar">
            <Link to="/onboarding" className="btn btn-quiet">
              <SlidersHorizontal size={15} /> Edit Criteria
            </Link>
            <Link to="/capital" className="btn btn-primary">
              {isLoan ? 'Discover Debt SMEs' : 'Discover Equity Startups'}
            </Link>
          </div>
        }
      />

      <div className="portfolio-stat-cards">
        <article className="portfolio-stat-card">
          <h2>{isLoan ? 'Compatible Debt SMEs' : 'Compatible Startups'}</h2>
          <strong className="portfolio-stat-value">{matchedListings.length}</strong>
          <p>
            <span>↗</span> {isLoan ? 'Debt opportunities only · Demo data' : 'Equity opportunities only · Demo data'}
          </p>
          <div className="portfolio-stat-art">
            <span className="portfolio-art-blob" />
            <BriefcaseBusiness aria-hidden="true" />
          </div>
        </article>
        <article className="portfolio-stat-card">
          <h2>{isLoan ? 'Active Debt Pipeline' : 'Active Deal Pipeline'}</h2>
          <strong className="portfolio-stat-value">{BDT(pipelineValue)}</strong>
          <p>
            <span>↗</span> {roleDeals.length} active deals · {shortlistedIds.length} shortlisted
          </p>
          <div className="portfolio-stat-art">
            <span className="portfolio-art-blob" />
            {isLoan ? <Landmark aria-hidden="true" /> : <TrendingUp aria-hidden="true" />}
          </div>
        </article>
        <article className="portfolio-stat-card">
          <h2>{isLoan ? 'Invoice Financing Pool' : 'Target Equity Stages'}</h2>
          <strong className="portfolio-stat-value">
            {isLoan ? BDT(invoiceApps.reduce((s, a) => s + a.amount, 0)) : vcPrefs.equityStages.length}
          </strong>
          <p>
            <span>↗</span>{' '}
            {isLoan
              ? `${invoiceApps.length} invoices · separate from term loans`
              : vcPrefs.equityStages.join(', ')}
          </p>
          <div className="portfolio-stat-art">
            <span className="portfolio-art-blob" />
            {isLoan ? <FileCheck2 aria-hidden="true" /> : <Kanban aria-hidden="true" />}
          </div>
        </article>
      </div>

      <div className="capital-grid">
        <section className="panel capital-main-panel">
          <div className="panel-head-inline">
            <div>
              <h3>{isLoan ? 'Top Compatible Debt SMEs' : 'Top Compatible Equity Startups'}</h3>
              <p>Ranked transparently by financing type, sector, ticket size, and location compatibility.</p>
            </div>
          </div>

          <div className="sme-discovery-list">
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
                      <strong>{item.portfolioShared ? 'Shared' : 'Request Needed'}</strong>
                    </div>
                    <div>
                      <small>Type</small>
                      <strong>{isLoan ? 'Debt' : 'Equity'}</strong>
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
                    <Link to="/capital" className="btn btn-quiet btn-sm">
                      Open in Discovery
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <aside className="capital-side-col">
          <section className="panel capital-side-card">
            <h3>{isLoan ? 'Active Lending Pipeline' : 'Active Deal Pipeline'}</h3>
            <div className="requests-list">
              {roleDeals.map((deal) => (
                <div key={deal.id} className="request-item">
                  <div className="request-top">
                    <strong>{deal.businessName}</strong>
                    <span className="pill-soft">{deal.stage}</span>
                  </div>
                  <small>
                    {deal.sector} · {deal.category} · {BDT(deal.amount)}
                  </small>
                </div>
              ))}
              {roleDeals.length === 0 && (
                <div className="capital-empty-state">
                  <strong>No active deals yet</strong>
                  <span>Shortlist a compatible business to start your pipeline.</span>
                </div>
              )}
            </div>
            <Link to="/capital?tab=pipeline" className="btn btn-quiet btn-sm">
              Manage full pipeline
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
