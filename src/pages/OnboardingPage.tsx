import { type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, Check, Landmark, TrendingUp } from 'lucide-react';
import { useAvenor } from '../context/AvenorStore';
import {
  BD_LOCATIONS,
  BUSINESS_SECTORS,
  DEBT_CATEGORIES,
  VC_EQUITY_STAGES,
  type AccountType,
} from '../data/mockData';
import { Heading } from '../components/ui/shared';

const toggleInList = (list: string[], value: string) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const {
    accountType,
    setAccountType,
    user,
    updateUser,
    smePrefs,
    setSmePrefs,
    loanPrefs,
    setLoanPrefs,
    vcPrefs,
    setVcPrefs,
    notify,
  } = useAvenor();

  const handleComplete = (e: FormEvent) => {
    e.preventDefault();
    notify(
      accountType === 'sme'
        ? 'SME onboarding & preferences saved.'
        : accountType === 'loan_investor'
          ? 'Loan Investor preferences saved.'
          : 'Venture Capitalist preferences saved.',
    );
    navigate('/app');
  };

  return (
    <div className="onboarding-page">
      <Heading
        eyebrow="ACCOUNT SETUP & PREFERENCES"
        title="Tailor your Avenor workspace"
        sub="Choose your account type and matching preferences."
      />

      <div className="account-type-cards" role="radiogroup" aria-label="Account type">
        {[
          {
            type: 'sme' as AccountType,
            title: 'Business / SME',
            desc: 'Organize operations, upload documents, build a digital portfolio, and connect with capital providers.',
            icon: BriefcaseBusiness,
          },
          {
            type: 'loan_investor' as AccountType,
            title: 'Loan Investor (Debt)',
            desc: 'Discover debt-ready SMEs and invoice financing opportunities matching your lending criteria.',
            icon: Landmark,
          },
          {
            type: 'vc' as AccountType,
            title: 'Venture Capitalist (Equity)',
            desc: 'Source equity startups across pre-seed to growth stages with transparent stage matching.',
            icon: TrendingUp,
          },
        ].map((card) => {
          const Icon = card.icon;
          const active = accountType === card.type;
          return (
            <button
              key={card.type}
              type="button"
              role="radio"
              aria-checked={active}
              className={`panel account-type-card ${active ? 'active' : ''}`}
              onClick={() => setAccountType(card.type)}
            >
              <div className="account-card-icon">
                <Icon size={19} />
              </div>
              <strong>{card.title}</strong>
              <p>{card.desc}</p>
              {active && <span className="pill-soft"><Check size={12} /> Active Role</span>}
            </button>
          );
        })}
      </div>

      <form className="panel onboarding-form-panel" onSubmit={handleComplete}>
        {accountType === 'sme' && (
          <>
            <div className="onb-section-head">
              <h3>Business / SME Profile & Financing Needs</h3>
              <p>Used to compile your Digital Business Portfolio and match with compatible providers.</p>
            </div>
            <div className="onb-grid-2">
              <label className="onb-field">
                <span>Business Name</span>
                <input
                  required
                  value={user.businessName}
                  onChange={(e) => updateUser({ businessName: e.target.value })}
                />
              </label>
              <label className="onb-field">
                <span>Location</span>
                <select
                  value={user.location}
                  onChange={(e) => updateUser({ location: e.target.value })}
                >
                  {BD_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                  {!BD_LOCATIONS.includes(user.location as typeof BD_LOCATIONS[number]) && (
                    <option value={user.location}>{user.location}</option>
                  )}
                </select>
              </label>
              <label className="onb-field">
                <span>Business Stage</span>
                <select
                  value={smePrefs.stage}
                  onChange={(e) =>
                    setSmePrefs((p) => ({ ...p, stage: e.target.value as typeof p.stage }))
                  }
                >
                  <option value="Early">Early</option>
                  <option value="Growing">Growing</option>
                  <option value="Established">Established</option>
                </select>
              </label>
              <label className="onb-field">
                <span>Business Size</span>
                <select
                  value={smePrefs.size}
                  onChange={(e) =>
                    setSmePrefs((p) => ({ ...p, size: e.target.value as typeof p.size }))
                  }
                >
                  <option value="Micro (1–9)">Micro (1–9)</option>
                  <option value="Small (10–49)">Small (10–49)</option>
                  <option value="Medium (50–199)">Medium (50–199)</option>
                </select>
              </label>
              <label className="onb-field">
                <span>Target Financing Amount (৳)</span>
                <input
                  type="number"
                  min="10000"
                  value={smePrefs.targetAmount}
                  onChange={(e) => setSmePrefs((p) => ({ ...p, targetAmount: Number(e.target.value) || 0 }))}
                />
              </label>
              <label className="onb-field">
                <span>Operating History (Years)</span>
                <input
                  type="number"
                  min="0"
                  value={smePrefs.operatingYears}
                  onChange={(e) => setSmePrefs((p) => ({ ...p, operatingYears: Number(e.target.value) || 0 }))}
                />
              </label>
            </div>

            <div className="onb-multi-block">
              <span className="onb-label">Business Sectors (Multi-select)</span>
              <div className="multi-chip-grid">
                {BUSINESS_SECTORS.map((sector) => {
                  const selected = smePrefs.sectors.includes(sector);
                  return (
                    <button
                      key={sector}
                      type="button"
                      className={`multi-chip ${selected ? 'active' : ''}`}
                      onClick={() =>
                        setSmePrefs((p) => ({ ...p, sectors: toggleInList(p.sectors, sector) }))
                      }
                    >
                      {selected && <Check size={12} />} {sector}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="onb-multi-block">
              <span className="onb-label">Financing Path Sought (Debt vs. Equity kept separate)</span>
              <div className="tabs" role="group">
                <button
                  type="button"
                  className={smePrefs.financingKind === 'debt' ? 'active' : ''}
                  onClick={() => setSmePrefs((p) => ({ ...p, financingKind: 'debt' }))}
                >
                  Debt Financing (Loans / Invoice)
                </button>
                <button
                  type="button"
                  className={smePrefs.financingKind === 'equity' ? 'active' : ''}
                  onClick={() => setSmePrefs((p) => ({ ...p, financingKind: 'equity' }))}
                >
                  Equity Capital (VC)
                </button>
              </div>
            </div>

            {smePrefs.financingKind === 'debt' ? (
              <div className="onb-multi-block">
                <span className="onb-label">Preferred Debt Categories (Multi-select)</span>
                <div className="multi-chip-grid">
                  {DEBT_CATEGORIES.map((cat) => {
                    const selected = smePrefs.debtCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        className={`multi-chip ${selected ? 'active' : ''}`}
                        onClick={() =>
                          setSmePrefs((p) => ({
                            ...p,
                            debtCategories: toggleInList(p.debtCategories, cat),
                          }))
                        }
                      >
                        {selected && <Check size={12} />} {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="onb-multi-block">
                <span className="onb-label">Equity Stage</span>
                <div className="multi-chip-grid">
                  {VC_EQUITY_STAGES.map((stage) => (
                    <button
                      key={stage}
                      type="button"
                      className={`multi-chip ${smePrefs.equityStage === stage ? 'active' : ''}`}
                      onClick={() => setSmePrefs((p) => ({ ...p, equityStage: stage }))}
                    >
                      {smePrefs.equityStage === stage && <Check size={12} />} {stage}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {accountType === 'loan_investor' && (
          <>
            <div className="onb-section-head">
              <h3>Loan Investor Criteria (Debt Only)</h3>
              <p>You will only be matched with debt-seeking SMEs and invoice financing opportunities.</p>
            </div>
            <div className="onb-grid-2">
              <label className="onb-field">
                <span>Institution / Investor Name</span>
                <input
                  value={loanPrefs.organization}
                  onChange={(e) => setLoanPrefs((p) => ({ ...p, organization: e.target.value }))}
                />
              </label>
              <label className="onb-field">
                <span>Preferred Financing Duration</span>
                <input
                  value={loanPrefs.durationMonths}
                  onChange={(e) => setLoanPrefs((p) => ({ ...p, durationMonths: e.target.value }))}
                />
              </label>
              <label className="onb-field">
                <span>Min Ticket (৳)</span>
                <input
                  type="number"
                  value={loanPrefs.minAmount}
                  onChange={(e) => setLoanPrefs((p) => ({ ...p, minAmount: Number(e.target.value) || 0 }))}
                />
              </label>
              <label className="onb-field">
                <span>Max Ticket (৳)</span>
                <input
                  type="number"
                  value={loanPrefs.maxAmount}
                  onChange={(e) => setLoanPrefs((p) => ({ ...p, maxAmount: Number(e.target.value) || 0 }))}
                />
              </label>
              <label className="onb-field">
                <span>Repayment Preference</span>
                <select
                  value={loanPrefs.repaymentPreference}
                  onChange={(e) =>
                    setLoanPrefs((p) => ({
                      ...p,
                      repaymentPreference: e.target.value as typeof p.repaymentPreference,
                    }))
                  }
                >
                  <option value="Monthly Installment">Monthly Installment</option>
                  <option value="Revenue-Linked">Revenue-Linked</option>
                  <option value="Invoice Settlement">Invoice Settlement</option>
                </select>
              </label>
              <label className="onb-field">
                <span>Acceptable Financing Terms</span>
                <input
                  value={loanPrefs.expectedReturnNote}
                  onChange={(e) => setLoanPrefs((p) => ({ ...p, expectedReturnNote: e.target.value }))}
                />
              </label>
            </div>

            <div className="onb-multi-block">
              <span className="onb-label">Preferred Loan Types (Multi-select)</span>
              <div className="multi-chip-grid">
                {DEBT_CATEGORIES.map((cat) => {
                  const selected = loanPrefs.loanTypes.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      className={`multi-chip ${selected ? 'active' : ''}`}
                      onClick={() =>
                        setLoanPrefs((p) => ({ ...p, loanTypes: toggleInList(p.loanTypes, cat) }))
                      }
                    >
                      {selected && <Check size={12} />} {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="onb-multi-block">
              <span className="onb-label">Preferred Business Sectors</span>
              <div className="multi-chip-grid">
                {BUSINESS_SECTORS.map((sec) => {
                  const selected = loanPrefs.sectors.includes(sec);
                  return (
                    <button
                      key={sec}
                      type="button"
                      className={`multi-chip ${selected ? 'active' : ''}`}
                      onClick={() =>
                        setLoanPrefs((p) => ({ ...p, sectors: toggleInList(p.sectors, sec) }))
                      }
                    >
                      {selected && <Check size={12} />} {sec}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="onb-multi-block">
              <span className="onb-label">Preferred Locations</span>
              <div className="multi-chip-grid">
                {BD_LOCATIONS.map((loc) => {
                  const selected = loanPrefs.locations.includes(loc);
                  return (
                    <button
                      key={loc}
                      type="button"
                      className={`multi-chip ${selected ? 'active' : ''}`}
                      onClick={() =>
                        setLoanPrefs((p) => ({ ...p, locations: toggleInList(p.locations, loc) }))
                      }
                    >
                      {selected && <Check size={12} />} {loc}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {accountType === 'vc' && (
          <>
            <div className="onb-section-head">
              <h3>Venture Capitalist Criteria (Equity Only)</h3>
              <p>You will only be presented with equity investment opportunities — never debt loans.</p>
            </div>
            <div className="onb-grid-2">
              <label className="onb-field">
                <span>Fund / VC Firm Name</span>
                <input
                  value={vcPrefs.firmName}
                  onChange={(e) => setVcPrefs((p) => ({ ...p, firmName: e.target.value }))}
                />
              </label>
              <label className="onb-field">
                <span>Strategic Focus</span>
                <input
                  value={vcPrefs.strategicFocus}
                  onChange={(e) => setVcPrefs((p) => ({ ...p, strategicFocus: e.target.value }))}
                />
              </label>
              <label className="onb-field">
                <span>Min Investment (৳)</span>
                <input
                  type="number"
                  value={vcPrefs.minAmount}
                  onChange={(e) => setVcPrefs((p) => ({ ...p, minAmount: Number(e.target.value) || 0 }))}
                />
              </label>
              <label className="onb-field">
                <span>Max Investment (৳)</span>
                <input
                  type="number"
                  value={vcPrefs.maxAmount}
                  onChange={(e) => setVcPrefs((p) => ({ ...p, maxAmount: Number(e.target.value) || 0 }))}
                />
              </label>
            </div>

            <div className="onb-multi-block">
              <span className="onb-label">Target Equity Stages (Multi-select)</span>
              <div className="multi-chip-grid">
                {VC_EQUITY_STAGES.map((stage) => {
                  const selected = vcPrefs.equityStages.includes(stage);
                  return (
                    <button
                      key={stage}
                      type="button"
                      className={`multi-chip ${selected ? 'active' : ''}`}
                      onClick={() =>
                        setVcPrefs((p) => ({ ...p, equityStages: toggleInList(p.equityStages, stage) }))
                      }
                    >
                      {selected && <Check size={12} />} {stage}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="onb-multi-block">
              <span className="onb-label">Preferred Industries</span>
              <div className="multi-chip-grid">
                {BUSINESS_SECTORS.map((sec) => {
                  const selected = vcPrefs.industries.includes(sec);
                  return (
                    <button
                      key={sec}
                      type="button"
                      className={`multi-chip ${selected ? 'active' : ''}`}
                      onClick={() =>
                        setVcPrefs((p) => ({ ...p, industries: toggleInList(p.industries, sec) }))
                      }
                    >
                      {selected && <Check size={12} />} {sec}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="onb-multi-block">
              <span className="onb-label">Preferred Locations</span>
              <div className="multi-chip-grid">
                {BD_LOCATIONS.map((loc) => {
                  const selected = vcPrefs.locations.includes(loc);
                  return (
                    <button
                      key={loc}
                      type="button"
                      className={`multi-chip ${selected ? 'active' : ''}`}
                      onClick={() =>
                        setVcPrefs((p) => ({ ...p, locations: toggleInList(p.locations, loc) }))
                      }
                    >
                      {selected && <Check size={12} />} {loc}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        <div className="onb-actions">
          <button type="submit" className="btn btn-primary">
            <Check size={15} /> Save preferences & open dashboard
          </button>
        </div>
      </form>
    </div>
  );
}
