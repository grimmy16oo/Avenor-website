import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, Bell, BriefcaseBusiness, Check, ChevronDown, Crown, LogIn, LogOut, Menu, SlidersHorizontal, User, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAvenor, type AppNotification, type UserProfile } from '../../context/AvenorStore';
import type { AccountType } from '../../data/mockData';

const smeLinks = [
  ['/app', 'HOME'],
  ['/ledger', 'LEDGER'],
  ['/inventory', 'INVENTORY'],
  ['/documents', 'DOCS'],
  ['/invoice-financing', 'INVOICES'],
  ['/microloans', 'MICROLOANS'],
  ['/credit', 'CREDIT'],
  ['/capital', 'CAPITAL'],
] as const;

const loanLinks = [
  ['/app', 'OVERVIEW'],
  ['/capital', 'DISCOVER SMEs'],
  ['/capital?tab=pipeline', 'PIPELINE'],
  ['/invoice-financing', 'INVOICES'],
  ['/microloans', 'MICROLOANS'],
  ['/subscription', 'PLANS'],
] as const;

const vcLinks = [
  ['/app', 'OVERVIEW'],
  ['/capital', 'DISCOVER STARTUPS'],
  ['/capital?tab=pipeline', 'DEAL PIPELINE'],
  ['/subscription', 'PLANS'],
] as const;
const bnLabels: Record<string, string> = {
  '/app': 'হোম',
  '/ledger': 'লেনদেন',
  '/inventory': 'ইনভেন্টরি',
  '/documents': 'ডকুমেন্ট',
  '/capital': 'মূলধন',
  '/invoice-financing': 'ইনভয়েস',
  '/microloans': 'মাইক্রোলোন',
  '/dues': 'বকেয়া ও দেনা',
  '/portfolio': 'এসএমই পোর্টফোলিও',
  '/voice': 'ভয়েস এন্ট্রি',
  '/credit': 'ক্রেডিট ও আস্থা',
};

type SiteNavProps = {
  workspace?: boolean;
  workspaceLayout?: boolean;
  language?: 'bn' | 'en';
  user?: UserProfile;
  onSignIn?: (details?: { name?: string; email?: string }) => void;
  onSignOut?: () => void;
  notifications?: AppNotification[];
  markAllNotificationsRead?: () => void;
  markNotificationRead?: (id: string) => void;
};

export default function SiteNav({
  workspace = false,
  workspaceLayout = false,
  language = 'en',
  user,
  onSignIn,
  onSignOut,
  notifications = [],
  markAllNotificationsRead,
  markNotificationRead,
}: SiteNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const { accountType, setAccountType, activePlan, notify } = useAvenor();
  const activeLinks = accountType === 'sme' ? smeLinks : accountType === 'loan_investor' ? loanLinks : vcLinks;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const switchAccountRole = (nextType: AccountType) => {
    setAccountType(nextType);
    const label =
      nextType === 'sme' ? 'Business / SME' : nextType === 'loan_investor' ? 'Loan Investor' : 'Venture Capitalist';
    notify(`Switched to ${label} view.`);
    const path = location.pathname;
    const search = location.search;
    if (nextType !== 'sme' && ['/ledger', '/inventory', '/documents', '/dues', '/profile', '/credit'].includes(path)) {
      navigate('/app');
    } else if (nextType === 'vc' && (path === '/invoice-financing' || path === '/microloans' || (path === '/capital' && search.includes('invoice')))) {
      navigate('/capital');
    } else if (nextType === 'sme' && path === '/capital' && search.includes('pipeline')) {
      navigate('/capital');
    }
  };
  const [nameInput, setNameInput] = useState(user?.name || 'Maya Akter');
  const [emailInput, setEmailInput] = useState(user?.email || 'maya@avenorboutique.bd');
  const profileRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const bn = language === 'bn';

  useEffect(() => {
    setProfileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProfileOpen(false);
        setSignInOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleSignInSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSignIn?.({ name: nameInput, email: emailInput });
    setSignInOpen(false);
  };

  const avatarSrc = user?.avatar || '/assets/user-pfp.svg';
  const firstName = (user?.name || 'Maya').trim().split(' ')[0];

  return <>
    <header className={`landing-nav-wrap${workspaceLayout ? ' workspace-nav' : ''}`}>
      <div className="landing-nav">
        <Link to="/" className="landing-brand" aria-label="Avenor home">
          <span className="landing-brand-mark"><img src="/assets/avenor-logo.jpeg" alt="" /></span>
          <span className="brand-wordmark">venor</span>
        </Link>

        <nav className={menuOpen ? 'landing-links open' : 'landing-links'} aria-label="Main navigation">
          {activeLinks.map(([to, label]) => {
            const current = location.pathname + (location.search || '');
            const active =
              current === to ||
              (to === '/app' && workspace && location.pathname === '/');
            return (
              <Link
                key={to}
                to={to}
                className={active ? 'active' : undefined}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  setMenuOpen(false);
                  if (to.startsWith('/capital')) {
                    window.setTimeout(() => {
                      const target = document.getElementById('capital-tab-content');
                      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 90);
                  } else {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
              >
                {bn && bnLabels[to] ? bnLabels[to] : label}
              </Link>
            );
          })}
        </nav>

        <div className="nav-corner-actions">
          {!workspace && <Link to="/app" className="landing-enter">{bn ? 'অ্যাপে প্রবেশ করুন' : 'ENTER APP'} <ArrowUpRight size={15} /></Link>}

          {workspace && (
            <div className="nav-role-pill" role="group" aria-label="Account type">
              {([
                ['sme', 'SME'],
                ['loan_investor', 'Loan'],
                ['vc', 'VC'],
              ] as [AccountType, string][]).map(([type, label]) => (
                <button
                  key={type}
                  type="button"
                  className={accountType === type ? 'active' : ''}
                  aria-pressed={accountType === type}
                  onClick={() => switchAccountRole(type)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {workspace && (
            <Link to="/subscription" className="nav-plan-pill" title="View Free vs Premium plans">
              <Crown size={12} /> {activePlan === 'premium' ? 'Premium' : 'Free'}
            </Link>
          )}

          {workspace && (
            <button
              type="button"
              className="nav-notif-btn"
              aria-label="Notifications"
              onClick={() => setNotifOpen(true)}
            >
              <Bell size={16} />
              {unreadCount > 0 && <span className="nav-notif-dot">{unreadCount}</span>}
            </button>
          )}

          {user && (
            user.signedIn ? (
              <div className="nav-profile" ref={profileRef}>
                <button
                  type="button"
                  className="nav-profile-trigger"
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  aria-label={bn ? 'ব্যবহারকারীর প্রোফাইল মেনু' : 'User profile menu'}
                  onClick={() => setProfileOpen(open => !open)}
                >
                  <span className="nav-profile-avatar" aria-hidden="true"><img src={avatarSrc} alt="" /></span>
                  <span className="nav-profile-name">{firstName}</span>
                  <ChevronDown size={14} className={profileOpen ? 'rotated' : ''} />
                </button>

                {profileOpen && (
                  <div className="nav-profile-menu" role="menu">
                    <div className="nav-profile-header">
                      <span className="nav-profile-avatar large" aria-hidden="true"><img src={avatarSrc} alt="" /></span>
                      <div>
                        <b>{user.name}</b>
                        <small>{user.email}</small>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      className="nav-profile-item"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/profile');
                      }}
                    >
                      <User size={14} />
                      <span>{bn ? 'প্রোফাইল দেখুন ও সম্পাদনা' : 'Profile'}</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="nav-profile-item"
                      aria-current={location.pathname === '/profile' && location.search.includes('tab=portfolio') ? 'page' : undefined}
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/profile?tab=portfolio');
                      }}
                    >
                      <BriefcaseBusiness size={14} />
                      <span>SME Profile</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="nav-profile-item"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/onboarding');
                      }}
                    >
                      <SlidersHorizontal size={14} />
                      <span>Account & Preferences</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="nav-profile-item"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/subscription');
                      }}
                    >
                      <Crown size={14} />
                      <span>Subscription & Plans</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="nav-profile-item danger"
                      onClick={() => {
                        setProfileOpen(false);
                        onSignOut?.();
                      }}
                    >
                      <LogOut size={14} />
                      <span>{bn ? 'সাইন আউট' : 'Sign out'}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                className="nav-signin-btn"
                onClick={() => {
                  setNameInput(user.name || 'Maya Akter');
                  setEmailInput(user.email || 'maya@avenorboutique.bd');
                  setSignInOpen(true);
                }}
              >
                <LogIn size={14} />
                <span>{bn ? 'সাইন ইন' : 'Sign in'}</span>
              </button>
            )
          )}

          <button className="landing-menu-toggle" type="button" onClick={() => setMenuOpen(open => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>

    {notifOpen && (
      <div className="notif-drawer-backdrop" onClick={() => setNotifOpen(false)}>
        <aside className="notif-drawer" role="dialog" aria-modal="true" aria-label="Notifications" onClick={(e) => e.stopPropagation()}>
          <div className="notif-drawer-head">
            <div>
              <span className="eyebrow">NOTIFICATIONS</span>
              <h3>Activity & Reminders</h3>
            </div>
            <div className="notif-head-actions">
              {unreadCount > 0 && markAllNotificationsRead && (
                <button type="button" className="btn btn-quiet btn-sm" onClick={markAllNotificationsRead}>
                  <Check size={13} /> Mark read
                </button>
              )}
              <button type="button" className="icon-btn" onClick={() => setNotifOpen(false)} aria-label="Close notifications">
                <X size={17} />
              </button>
            </div>
          </div>
          <div className="notif-list">
            {notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                className={`notif-item ${n.read ? 'read' : 'unread'}`}
                onClick={() => {
                  setNotifOpen(false);
                  markNotificationRead?.(n.id);
                  navigate(typeof n.to === 'string' && n.to.startsWith('/') ? n.to : '/app');
                }}
              >
                <div className="notif-item-top">
                  <strong>{n.title}</strong>
                  <small>{n.time}</small>
                </div>
                <p>{n.detail}</p>
              </button>
            ))}
          </div>
        </aside>
      </div>
    )}

    {signInOpen && (
      <div className="modal-backdrop" onClick={() => setSignInOpen(false)}>
        <form className="modal-card profile-signin-modal" role="dialog" aria-modal="true" aria-labelledby="nav-signin-title" onClick={event => event.stopPropagation()} onSubmit={handleSignInSubmit}>
          <div className="modal-head">
            <div>
              <span className="eyebrow">{bn ? 'অ্যাভেনর অ্যাকাউন্ট' : 'AVENOR ACCOUNT'}</span>
              <h2 id="nav-signin-title">{bn ? 'আপনার অ্যাকাউন্টে সাইন ইন করুন' : 'Sign in to your account'}</h2>
              <p>{bn ? 'আপনার ব্যবসা ও প্রোফাইল পরিচালনা করতে সাইন ইন করুন।' : 'Access your profile, preferences, and business workspace.'}</p>
            </div>
            <button type="button" className="icon-btn" aria-label="Close sign in" onClick={() => setSignInOpen(false)}><X size={18} /></button>
          </div>
          <label>
            {bn ? 'আপনার নাম' : 'Full name'}
            <input required value={nameInput} onChange={event => setNameInput(event.target.value)} placeholder="Maya Akter" />
          </label>
          <label>
            {bn ? 'ইমেইল' : 'Email address'}
            <input type="email" required value={emailInput} onChange={event => setEmailInput(event.target.value)} placeholder="maya@avenorboutique.bd" />
          </label>
          <div className="transaction-dialog-buttons">
            <button type="button" className="btn btn-quiet" onClick={() => setSignInOpen(false)}>{bn ? 'বাতিল' : 'Cancel'}</button>
            <button type="submit" className="btn btn-primary"><LogIn size={15} /> {bn ? 'সাইন ইন' : 'Sign in'}</button>
          </div>
        </form>
      </div>
    )}
  </>;
}
