import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowDownRight, ArrowUpRight, BarChart3, Check, ChevronDown, Package, ShieldCheck, Wallet } from 'lucide-react';
import SiteNav from '../components/layout/SiteNav';
import type { UserProfile } from '../App';

const contours = Array.from({ length: 31 }, (_, index) => {
  const y = index * 30 - 15;
  const center = 430 + (y - 430) * 0.07;
  return `M -120 ${y} C 155 ${y - 28}, 230 ${center + (y - center) * 0.52}, 545 ${center} C 675 ${center + (y - center) * 0.12}, 765 ${center + (y - center) * 0.12}, 895 ${center} C 1210 ${center + (y - center) * 0.52}, 1285 ${y - 28}, 1560 ${y}`;
});

const storySteps = [
  { eyebrow: '01 / RECORD', title: 'Every sale, accounted for.', text: 'Keep a reliable record of the small transactions that make up your business day.', label: 'SALES THIS WEEK', value: '৳137,500', icon: BarChart3, className: 'story-card-sales' },
  { eyebrow: '02 / UNDERSTAND', title: 'See where money moves.', text: 'Follow income, expenses, and customer balances without losing the bigger picture.', label: 'NET CASH FLOW', value: '৳198,150', icon: Wallet, className: 'story-card-cash' },
  { eyebrow: '03 / GROW', title: 'Keep your stock in view.', text: 'Bring products, quantities, and estimated stock value into the same clear workspace.', label: 'PRODUCTS TRACKED', value: '05 items', icon: Package, className: 'story-card-stock' },
];

function ScrollStory() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const cards = [...section.querySelectorAll<HTMLElement>('.story-card')];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      section.dataset.storyStep = '0';
      section.style.setProperty('--story-progress', '0');
      cards.forEach(card => { card.dataset.cardVisible = 'true'; });
      return;
    }

    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const isCompact = window.matchMedia('(max-width: 900px)').matches;
        const bounds = section.getBoundingClientRect();

        if (isCompact) {
          const totalTravel = Math.max(1, section.offsetHeight - window.innerHeight * 0.5);
          const progress = Math.max(0, Math.min(1, (window.innerHeight * 0.6 - bounds.top) / totalTravel));
          const viewportCenter = window.innerHeight * 0.52;
          const range = Math.max(1, window.innerHeight * 0.65);

          let activeStep = 0;
          let bestDistance = Infinity;

          cards.forEach((card, index) => {
            const cardBounds = card.getBoundingClientRect();
            const cardCenter = cardBounds.top + cardBounds.height * 0.5;
            const rawDist = (cardCenter - viewportCenter) / range;
            const distance = Math.max(-1, Math.min(1, rawDist));
            const depth = Math.max(0, 1 - Math.abs(distance));

            if (Math.abs(cardCenter - viewportCenter) < bestDistance) {
              bestDistance = Math.abs(cardCenter - viewportCenter);
              activeStep = index;
            }

            if (cardBounds.top < window.innerHeight * 0.88) {
              card.dataset.cardVisible = 'true';
            }

            card.style.setProperty('--story-card-scale', String(0.955 + depth * 0.045));
            card.style.setProperty('--story-card-rotate', `${distance * 0.85}deg`);
            card.style.setProperty('--story-card-y', `${distance * 12}px`);
            card.style.setProperty('--story-card-depth', String(depth));

            const enterProgress = Math.max(0, Math.min(1, (window.innerHeight * 0.92 - cardBounds.top) / (window.innerHeight * 0.55)));
            if (index === 0) {
              section.style.setProperty('--story-dash-offset', `${540 * (1 - enterProgress)}`);
            }
            if (index === 1) {
              section.style.setProperty('--story-bar-opacity', String(0.45 + enterProgress * 0.55));
              section.style.setProperty('--story-bar-scale', String(0.55 + enterProgress * 0.45));
            }
          });

          section.style.setProperty('--story-progress', String(progress));
          section.style.setProperty('--story-width', `${progress * 100}%`);
          section.dataset.storyStep = String(activeStep);
          return;
        }

        const travel = Math.max(1, section.offsetHeight - window.innerHeight);
        const progress = Math.max(0, Math.min(1, -bounds.top / travel));
        const step = Math.min(storySteps.length - 1, Math.round(progress * (storySteps.length - 1)));
        section.style.setProperty('--story-progress', String(progress));
        section.style.setProperty('--story-x', `${progress * -66.6667}%`);
        section.style.setProperty('--story-width', `${progress * 100}%`);
        section.style.setProperty('--story-dash-offset', `${540 * (1 - progress)}`);
        section.style.setProperty('--story-bar-opacity', String(.55 + progress * .35));
        section.style.setProperty('--story-bar-scale', String(.78 + progress * .22));
        section.style.setProperty('--story-orbit-y', `${(.5 - progress) * 34}px`);
        cards.forEach((card, index) => {
          const distance = index - progress * (storySteps.length - 1);
          const depth = Math.max(0, 1 - Math.abs(distance));
          card.style.setProperty('--story-card-scale', String(1 - Math.min(.075, Math.abs(distance) * .038)));
          card.style.setProperty('--story-card-rotate', `${Math.max(-1.5, Math.min(1.5, distance * 1.15))}deg`);
          card.style.setProperty('--story-card-y', `${Math.min(11, Math.abs(distance) * 6)}px`);
          card.style.setProperty('--story-card-depth', String(depth));
          card.style.zIndex = String(Math.round(depth * 10));
        });
        section.dataset.storyStep = String(step);
      });
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      if (frame) window.cancelAnimationFrame(frame);
      cards.forEach(card => { card.style.removeProperty('z-index'); ['--story-card-scale','--story-card-rotate','--story-card-y','--story-card-depth'].forEach(property => card.style.removeProperty(property)); });
    };
  }, []);

  const jumpToStep = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(max-width: 900px)').matches) {
      section.querySelectorAll<HTMLElement>('.story-card')[index]?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      section.dataset.storyStep = String(index);
      return;
    }
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    const travel = Math.max(0, section.offsetHeight - window.innerHeight);
    window.scrollTo({ top: sectionTop + travel * (index / (storySteps.length - 1)), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return <section ref={sectionRef} className="landing-story" id="product" aria-label="How Avenor brings your business into focus">
    <div className="story-stage">
      <div className="landing-section-inner story-layout">
        <div className="landing-story-copy">
          <div className="landing-kicker"><span/> YOUR BUSINESS, IN FOCUS</div>
          <h2>One business.<br/><em>A clearer picture.</em></h2>
          <p>From the first sale to the stock on your shelves, keep the details connected in one thoughtful workspace.</p>
          <div className="story-step-list" role="group" aria-label="Avenor overview">
            {storySteps.map((step, index) => <button type="button" key={step.eyebrow} className="story-step" onClick={() => jumpToStep(index)}><span>{step.eyebrow}</span><b>{step.title}</b><i/></button>)}
          </div>
          <div className="story-progress"><span/></div>
        </div>
        <div className="story-window" role="group" aria-label="Avenor business features, revealed as you scroll">
          <div className="story-track">
            {storySteps.map((step, index) => <article className={`story-card ${step.className}`} key={step.eyebrow}>
              <div className="story-card-top"><span>{step.eyebrow}</span><step.icon size={21}/></div>
              <h3>{step.title}</h3><p>{step.text}</p>
              <div className="story-visual" aria-hidden="true">
                {index === 0 ? <svg viewBox="0 0 420 130" preserveAspectRatio="none"><path d="M0 108 C50 101 60 70 110 82 S170 94 205 57 S270 74 303 42 S365 54 420 10"/><path className="story-area" d="M0 108 C50 101 60 70 110 82 S170 94 205 57 S270 74 303 42 S365 54 420 10 V130 H0Z"/></svg> : index === 1 ? <div className="story-bars">{[42,66,54,82,61,95,72,100,80].map((height, bar) => <i key={bar} style={{ height: `${height}%`, '--bar-index': bar } as React.CSSProperties}/>)}</div> : <div className="story-stock"><span/><span/><span/><span/><span/><span/><span/><span/><span/></div>}
              </div>
              <div className="story-card-bottom"><span>{step.label}</span><b>{step.value}</b></div>
            </article>)}
          </div>
          <div className="story-card-index"><span className="story-active-index"/><span> / 03</span></div>
          <div className="story-orbit" aria-hidden="true"><i/><i/><i/></div>
        </div>
      </div>
    </div>
  </section>;
}

export default function LandingPage({ user, onSignIn, onSignOut, language = 'en' }: { user?: UserProfile; onSignIn?: (details?: { name?: string; email?: string }) => void; onSignOut?: () => void; language?: 'bn' | 'en' }) {
  return <main className="landing-page">
    <SiteNav user={user} onSignIn={onSignIn} onSignOut={onSignOut} language={language} />

    <section className="landing-hero" aria-labelledby="landing-title">
      <svg className="contour-art" viewBox="0 0 1440 860" preserveAspectRatio="none" aria-hidden="true">
        <g>{contours.map((path, index) => <path key={index} d={path} />)}</g>
      </svg>
      <div className="hero-grain" aria-hidden="true" />
      <div className="landing-hero-inner">
        <div className="landing-hero-card">
          <div className="landing-card-head"><span className="mini-mark"><Activity size={18} /></span><div><b>Maya Boutique</b><small>Business overview</small></div><span className="live-indicator"><i /> LIVE BOOKS</span></div>
          <div className="landing-card-body">
            <div className="landing-balance"><small>AVAILABLE BALANCE</small><strong>৳128,450</strong><span><ArrowUpRight size={14} /> 12.8% <em>this month</em></span></div>
            <div className="landing-card-chart" aria-label="A rising weekly sales chart"><svg viewBox="0 0 280 94" preserveAspectRatio="none"><defs><linearGradient id="landingArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#54b99b" stopOpacity=".25"/><stop offset="1" stopColor="#54b99b" stopOpacity="0"/></linearGradient></defs><path className="chart-fill" d="M0 78 C24 74 31 56 56 62 S92 71 114 48 S152 57 171 36 S210 49 228 28 S258 37 280 10 V94 H0Z"/><path className="chart-line" d="M0 78 C24 74 31 56 56 62 S92 71 114 48 S152 57 171 36 S210 49 228 28 S258 37 280 10"/></svg><div><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div></div>
          </div>
          <div className="landing-card-foot"><span><i className="dot-sales"/> SALES <b>৳18,400</b></span><span><i className="dot-dues"/> CUSTOMER DUES <b>৳32,700</b></span><span className="card-score"><ShieldCheck size={14}/> TRUST SCORE <b>684</b></span></div>
        </div>
        <div className="landing-chip-row"><span>DAILY SALES</span><span>BUSINESS CASH FLOW</span><span>INVENTORY RECORDS</span></div>
        <div className="landing-hero-title"><div className="landing-kicker"><span/> CLARITY FOR EVERYDAY BUSINESS</div><h1 id="landing-title">Make every taka<br/><em>tell your story.</em></h1><p>One calm place to track sales, understand cash flow, and build a clearer picture of your business.</p><a href="#product" className="hero-scroll">DISCOVER AVENOR <ChevronDown size={14}/></a></div>
      </div>
      <div className="hero-side-note">BUILT FOR THE WAY BUSINESS MOVES <span>—</span> DHAKA, BANGLADESH</div>
    </section>

    <ScrollStory />

    <section className="landing-features" id="features"><div className="landing-section-inner"><div className="landing-section-heading feature-heading"><div><div className="landing-kicker"><span/> MADE FOR YOUR DAILY RHYTHM</div><h2>Small details.<br/><em>A clearer whole.</em></h2></div><p>Avenor keeps the everyday work of running your business connected and easy to read.</p></div><div className="feature-grid feature-stack">{[{icon:Wallet,eyebrow:'01 — FINANCIAL OVERVIEW',title:'Know where you stand.',text:'See today’s balance, sales, expenses, and cash flow at a glance.',label:'THIS WEEK',value:'৳137,500'},{icon:Package,eyebrow:'02 — INVENTORY',title:'Keep stock in view.',text:'Track products, quantities, and estimated stock value in one place.',label:'PRODUCTS IN CATALOG',value:'05'},{icon:ShieldCheck,eyebrow:'03 — BUSINESS TRUST',title:'Let your records speak.',text:'Build a more complete business profile with consistent bookkeeping.',label:'TRUST PROFILE',value:'IN PROGRESS'}].map((item,index)=><article className="landing-feature-card" key={item.eyebrow} style={{'--stack-index':index} as React.CSSProperties}><span className="feature-icon"><item.icon size={19}/></span><small>{item.eyebrow}</small><h3>{item.title}</h3><p>{item.text}</p><div className="feature-detail"><span>{item.label}</span><b>{item.value} <ArrowUpRight size={14}/></b></div></article>)}</div></div></section>

    <section className="landing-partners" id="partners"><div className="partner-contours" aria-hidden="true"/><div className="landing-section-inner partner-inner"><div className="landing-kicker"><span/> A STRONGER BUSINESS STORY</div><h2>Clear records open<br/>the door to <em>what’s next.</em></h2><p>Avenor helps you keep the details of your business together, so you can share a more complete picture when opportunities come along.</p><div className="partner-pills"><span><Check size={13}/> Organized transactions</span><span><Check size={13}/> Up-to-date inventory</span><span><Check size={13}/> Business trust profile</span></div><Link to="/app" className="landing-enter partner-cta">EXPLORE YOUR WORKSPACE <ArrowUpRight size={15}/></Link><div className="partner-orb" aria-hidden="true"><span/><span/><span/><i><ArrowDownRight size={23}/></i></div></div></section>

    <footer className="landing-footer"><Link to="/" className="landing-brand" aria-label="Avenor home"><span className="landing-brand-mark"><img src="/assets/avenor-logo.jpeg" alt="" /></span><span className="brand-wordmark">venor</span></Link><span>BUSINESS FINANCES, MADE CLEARER.</span><Link to="/app">ENTER YOUR WORKSPACE <ArrowUpRight size={14}/></Link><small>© 2026 AVENOR</small></footer>
  </main>;
}
