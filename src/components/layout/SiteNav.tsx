import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, ChevronDown, LogIn, LogOut, Menu, User, X } from 'lucide-react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import type { UserProfile } from '../../App';

const links = [
  ['/app', 'HOME'],
  ['/ledger', 'TRANSACTIONS'],
  ['/voice', 'VOICE LEDGER'],
  ['/inventory', 'INVENTORY'],
  ['/credit', 'CREDIT'],
] as const;

const bnLabels: Record<string, string> = {
  '/app': 'হোম',
  '/ledger': 'লেনদেন',
  '/voice': 'ভয়েস লেজার',
  '/inventory': 'ইনভেন্টরি',
  '/credit': 'ক্রেডিট',
};

type SiteNavProps = {
  workspace?: boolean;
  language?: 'bn' | 'en';
  user?: UserProfile;
  onSignIn?: (details?: { name?: string; email?: string }) => void;
  onSignOut?: () => void;
};

export default function SiteNav({ workspace = false, language = 'en', user, onSignIn, onSignOut }: SiteNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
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
    <header className="landing-nav-wrap">
      <div className="landing-nav">
        <Link to="/" className="landing-brand" aria-label="Avenor home">
          <span className="landing-brand-mark"><img src="/assets/avenor-logo.jpeg" alt="" /></span>
          <span className="brand-wordmark">venor</span>
        </Link>

        <nav className={menuOpen ? 'landing-links open' : 'landing-links'} aria-label="Main navigation">
          {links.map(([to, label]) => {
            const active = location.pathname === to;
            return <NavLink key={to} to={to} aria-current={active ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{bn ? bnLabels[to] : label}</NavLink>;
          })}
        </nav>

        <div className="nav-corner-actions">
          {!workspace && <Link to="/app" className="landing-enter">{bn ? 'অ্যাপে প্রবেশ করুন' : 'ENTER APP'} <ArrowUpRight size={15} /></Link>}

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
                      <span>{bn ? 'প্রোফাইল দেখুন ও সম্পাদনা' : 'Profile & edit details'}</span>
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
