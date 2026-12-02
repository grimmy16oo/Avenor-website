import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { NavLink, Link, useLocation } from 'react-router-dom';

const links = [
  ['/app', 'HOME'],
  ['/ledger', 'TRANSACTIONS'],
  ['/voice', 'VOICE LEDGER'],
  ['/inventory', 'INVENTORY'],
  ['/credit', 'CREDIT'],
] as const;

const bnLabels:Record<string,string>={'/app':'হোম','/ledger':'লেনদেন','/voice':'ভয়েস লেজার','/inventory':'ইনভেন্টরি','/credit':'ক্রেডিট'};
export default function SiteNav({ workspace = false, language = 'en' }: { workspace?: boolean; language?:'bn'|'en' }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  return <header className="landing-nav-wrap">
    <div className="landing-nav">
      <Link to="/" className="landing-brand" aria-label="Avenor home">
        <span className="landing-brand-mark"><img src="/assets/avenor-logo.jpeg" alt="" /></span>
        <span className="brand-wordmark">venor</span>
      </Link>
      <button className="landing-menu-toggle" type="button" onClick={() => setMenuOpen(open => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <nav className={menuOpen ? 'landing-links open' : 'landing-links'} aria-label="Main navigation">
        {links.map(([to, label]) => {
          const active = location.pathname === to;
          return <NavLink key={to} to={to} aria-current={active ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{language==='bn'?bnLabels[to]:label}</NavLink>;
        })}
      </nav>
      {!workspace && <Link to="/app" className="landing-enter">ENTER APP <ArrowUpRight size={15} /></Link>}
    </div>
  </header>;
}
