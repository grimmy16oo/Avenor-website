import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

type TopbarProps = { title: string; language:'bn'|'en'; setLanguage:(language:'bn'|'en')=>void };
const workspacePages = [['/app', 'Home'], ['/ledger', 'Transactions'], ['/inventory', 'Inventory'], ['/credit', 'Credit'], ['/dues', 'Dues tracker'], ['/profile', 'Profile']];
const labels: Record<string,string> = {'/app':'হোম','/ledger':'লেনদেন','/inventory':'ইনভেন্টরি','/credit':'ক্রেডিট','/dues':'বকেয়া ট্র্যাকার','/profile':'প্রোফাইল'};
export default function Topbar({title,language,setLanguage}:TopbarProps) {
  const location=useLocation(); const [menuOpen,setMenuOpen]=useState(false);
  return <header className="topbar" aria-label={`${title} page navigation`}><div className="topbar-main">
    <NavLink to="/app" className="workspace-brand"><span><img src="/assets/avenor-logo.jpeg" alt="" /></span>avenor<span className="workspace-brand-dot">.</span></NavLink>
    <button className="workspace-menu-toggle" type="button" aria-label={menuOpen?'Close workspace menu':'Open workspace menu'} aria-expanded={menuOpen} aria-controls="workspace-navigation" onClick={()=>setMenuOpen(open=>!open)}>{menuOpen?<X size={19}/>:<Menu size={19}/>}</button>
    <nav className={`workspace-top-nav${menuOpen?' open':''}`} id="workspace-navigation" aria-label="Workspace pages">
      {workspacePages.map(([to,label])=><NavLink key={to} to={to} className={()=>{const isLedger=location.pathname==='/ledger';const isActive=to==='/ledger'?isLedger&&new URLSearchParams(location.search).get('tab')!=='expenses':location.pathname===to;return `workspace-nav-link ${isActive?'active':''}`;}} onClick={()=>setMenuOpen(false)}>{language==='bn'?labels[to]:label}</NavLink>)}
    </nav>
    <div className="language-toggle topbar-language" role="group" aria-label="Choose language"><button type="button" className={language==='bn'?'selected':''} aria-pressed={language==='bn'} onClick={()=>setLanguage('bn')}>বাংলা</button><button type="button" className={language==='en'?'selected':''} aria-pressed={language==='en'} onClick={()=>setLanguage('en')}>EN</button></div>
  </div></header>;
}
