import { useState } from 'react';
import { Check, Crown, Lock, X } from 'lucide-react';
import { useAvenor } from '../context/AvenorStore';
import { SUBSCRIPTION_CONFIGS, type AccountType } from '../data/mockData';
import { Heading } from '../components/ui/shared';

export default function SubscriptionPage() {
  const { accountType, plans, setPlanForAccount, notify } = useAvenor();
  const [viewingType, setViewingType] = useState<AccountType>(accountType);
  const config = SUBSCRIPTION_CONFIGS[viewingType];
  const currentTier = plans[viewingType];

  const handleSelectPlan = (tier: 'free' | 'premium') => {
    setPlanForAccount(viewingType, tier);
    notify(
      tier === 'premium'
        ? `Upgraded ${config.title} to Premium (frontend demo state).`
        : `Switched ${config.title} to Free plan.`,
    );
  };

  return (
    <div className="subscription-page">
      <Heading
        eyebrow="PLANS & PERMISSIONS"
        title={config.title}
        sub={
          viewingType === 'sme'
            ? 'Manage records free; upgrade for sharing & investor insights.'
            : viewingType === 'loan_investor'
              ? 'Browse debt SMEs free; unlock comparisons & research reports.'
              : 'Source equity startups free; unlock deal analytics & reports.'
        }
        action={
          <div className="tabs" role="tablist" aria-label="Account type plans">
            <button
              type="button"
              role="tab"
              aria-selected={viewingType === 'sme'}
              className={viewingType === 'sme' ? 'active' : ''}
              onClick={() => setViewingType('sme')}
            >
              Business / SME
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewingType === 'loan_investor'}
              className={viewingType === 'loan_investor' ? 'active' : ''}
              onClick={() => setViewingType('loan_investor')}
            >
              Loan Investor
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewingType === 'vc'}
              className={viewingType === 'vc' ? 'active' : ''}
              onClick={() => setViewingType('vc')}
            >
              Venture Capitalist
            </button>
          </div>
        }
      />

      <div className="sub-compare-grid">
        {/* Free Plan Card */}
        <section className={`panel sub-plan-card ${currentTier === 'free' ? 'is-current' : ''}`}>
          <div className="sub-plan-head">
            <div>
              <span className="eyebrow">ESSENTIAL ACCESS</span>
              <h2>Free</h2>
              <p className="sub-price-tag">{config.freePricePlaceholder}</p>
            </div>
            {currentTier === 'free' && <span className="pill-soft">Current Plan</span>}
          </div>
          <ul className="sub-feature-list">
            {config.features.map((f) => (
              <li key={f.label} className={f.free ? 'included' : 'excluded'}>
                <span className="sub-icon">{f.free ? <Check size={14} /> : <X size={14} />}</span>
                <span>{f.label}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="btn btn-quiet"
            disabled={currentTier === 'free'}
            onClick={() => handleSelectPlan('free')}
          >
            {currentTier === 'free' ? 'Active on Free' : 'Switch to Free'}
          </button>
        </section>

        {/* Premium Plan Card */}
        <section className={`panel sub-plan-card premium ${currentTier === 'premium' ? 'is-current' : ''}`}>
          <div className="sub-plan-head">
            <div>
              <span className="eyebrow">ADVANCED INTELLIGENCE & SHARING</span>
              <h2>
                <Crown size={18} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
                Premium
              </h2>
              <p className="sub-price-tag">{config.premiumPricePlaceholder}</p>
            </div>
            {currentTier === 'premium' && <span className="pill-soft">Current Plan</span>}
          </div>
          <ul className="sub-feature-list">
            {config.features.map((f) => (
              <li key={f.label} className={f.premium ? 'included' : 'excluded'}>
                <span className="sub-icon">
                  {f.premium ? <Check size={14} /> : <Lock size={14} />}
                </span>
                <span>{f.label}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="btn btn-primary"
            disabled={currentTier === 'premium'}
            onClick={() => handleSelectPlan('premium')}
          >
            {currentTier === 'premium' ? 'Active on Premium' : 'Upgrade to Premium'}
          </button>
        </section>
      </div>
    </div>
  );
}
