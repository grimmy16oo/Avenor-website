import { useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight, BriefcaseBusiness, Check, ChevronRight, CircleDollarSign, FileCheck2, LogIn, LogOut, Mail, Settings, ShieldCheck, ShoppingCart, UserCheck, Wallet, X } from 'lucide-react';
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
import { Heading, Info } from '../components/ui/shared';
import type { UserProfile } from '../App';
import PortfolioPage from './PortfolioPage';

type Props = {
  notify: (message: string) => void;
  language: 'bn' | 'en';
  setLanguage: (value: 'bn' | 'en') => void;
  user: UserProfile;
  updateUser: (patch: Partial<UserProfile>) => void;
  onSignIn: (details?: { name?: string; email?: string }) => void;
  onSignOut: () => void;
  transactions: Transaction[];
  items: Product[];
  dues: CustomerDue[];
  payables: SupplierPayable[];
  documents: VaultDocument[];
  shareLinks: ShareLink[];
  setShareLinks: Dispatch<SetStateAction<ShareLink[]>>;
  accessLogs: PortfolioAccessLog[];
  setAccessLogs: Dispatch<SetStateAction<PortfolioAccessLog[]>>;
};

export default function Profile({
  notify,
  language,
  setLanguage,
  user,
  updateUser,
  onSignIn,
  onSignOut,
  transactions,
  items,
  dues,
  payables,
  documents,
  shareLinks,
  setShareLinks,
  accessLogs,
  setAccessLogs,
}: Props) {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab = tabParam === 'portfolio' ? tabParam : 'profile';
  const [draft, setDraft] = useState<UserProfile>(user);
  const [editing, setEditing] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [signInName, setSignInName] = useState(user.name || 'Maya Akter');
  const [signInEmail, setSignInEmail] = useState(user.email || 'maya@avenorboutique.bd');

  const bn = language === 'bn';
  const startEdit = () => {
    setDraft(user);
    setEditing(true);
  };
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateUser(draft);
    setEditing(false);
  };
  const handleSignIn = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSignIn({ name: signInName, email: signInEmail });
  };

  const field = (key: keyof Omit<UserProfile, 'signedIn' | 'avatar'>, label: string, type = 'text') => (
    <label key={key}>
      {label}
      <input
        type={type}
        required
        value={draft[key]}
        onChange={event => setDraft(current => ({ ...current, [key]: event.target.value }))}
      />
    </label>
  );

  if (!user.signedIn) {
    return <>
      <Heading
        eyebrow={bn ? 'অ্যাকাউন্ট' : 'YOUR ACCOUNT'}
        title={bn ? 'ব্যবহারকারীর প্রোফাইল' : 'User profile'}
        sub={bn ? 'আপনার প্রোফাইল ও ব্যবসার তথ্য দেখতে সাইন ইন করুন।' : 'Sign in to view and edit your profile and workspace preferences.'}
      />
      <section className="panel profile-signedout-card">
        <div className="profile-signedout-copy">
          <span className="eyebrow">{bn ? 'সাইন আউট করা হয়েছে' : 'SIGNED OUT'}</span>
          <h2>{bn ? 'আবার স্বাগতম' : 'Welcome back to Avenor'}</h2>
          <p>{bn ? 'আপনার অ্যাকাউন্টের তথ্য, ব্যবসার হিসাব ও সেটিংস ফিরে পেতে নিচে সাইন ইন করুন।' : 'Sign in with your name and email to manage your profile, preferences, and business details.'}</p>
        </div>
        <form className="profile-signin-form" onSubmit={handleSignIn}>
          <label>
            {bn ? 'পুরো নাম' : 'Full name'}
            <input required value={signInName} onChange={event => setSignInName(event.target.value)} placeholder="Maya Akter" />
          </label>
          <label>
            {bn ? 'ইমেইল' : 'Email address'}
            <input type="email" required value={signInEmail} onChange={event => setSignInEmail(event.target.value)} placeholder="maya@avenorboutique.bd" />
          </label>
          <button type="submit" className="btn btn-primary full-btn">
            <LogIn size={15} /> {bn ? 'সাইন ইন করুন' : 'Sign in to profile'}
          </button>
        </form>
      </section>
    </>;
  }

  const avatarSrc = user.avatar || '/assets/user-pfp.svg';

  return <>
    <Heading
      eyebrow={bn ? 'আপনার অ্যাকাউন্ট' : 'YOUR PROFILE'}
      title={activeTab === 'portfolio' ? 'SME Profile' : 'User & business profile'}
      sub={bn ? 'আপনার ব্যক্তিগত তথ্য, ব্যবসা, পোর্টফোলিও ও পছন্দসমূহ পরিচালনা করুন।' : 'Manage your account, business details, and shareable SME portfolio.'}
      action={<div className="button-row">
        <div className="tabs profile-section-tabs" role="tablist" aria-label="Profile sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'profile'}
            className={activeTab === 'profile' ? 'active' : ''}
            onClick={() => setSearchParams({}, { replace: true })}
          >
            <UserCheck size={14} /> {bn ? 'প্রোফাইল' : 'Profile'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'portfolio'}
            className={activeTab === 'portfolio' ? 'active' : ''}
            onClick={() => setSearchParams({ tab: 'portfolio' }, { replace: true })}
          >
            <BriefcaseBusiness size={14} /> {bn ? 'পোর্টফোলিও' : 'SME Profile'}
          </button>
        </div>
        {activeTab === 'profile' && <button className="btn btn-quiet" onClick={startEdit}><Settings size={16} /> {bn ? 'প্রোফাইল সম্পাদনা' : 'Edit profile'}</button>}
        <button className="btn btn-quiet profile-signout-btn" onClick={onSignOut}><LogOut size={16} /> {bn ? 'সাইন আউট' : 'Sign out'}</button>
      </div>}
    />

    {activeTab === 'portfolio' ? (
      <PortfolioPage
        embedded
        language={language}
        user={user}
        transactions={transactions}
        items={items}
        dues={dues}
        payables={payables}
        documents={documents}
        shareLinks={shareLinks}
        setShareLinks={setShareLinks}
        accessLogs={accessLogs}
        setAccessLogs={setAccessLogs}
        notify={notify}
      />
    ) : (
      <>

    <section className="panel profile-hero">
      <div className="business-avatar"><img src={avatarSrc} alt={user.name} /></div>
      <div className="business-title">
        <h2>{user.name}</h2>
        <span><BriefcaseBusiness size={13} /> {user.businessName} · {user.businessType}</span>
        <p><span className="online-dot" /> {bn ? 'সাইন ইন করা আছে' : 'Signed in'} <span className="profile-sep">·</span> <Mail size={11} style={{ display: 'inline', verticalAlign: '-1px' }} /> {user.email} <span className="profile-sep">·</span> {user.location}</p>
      </div>
      <span className="verified-pill"><UserCheck size={14} /> {bn ? 'সক্রিয় অ্যাকাউন্ট' : 'Signed in'}</span>
    </section>

    <div className="content-grid profile-grid">
      <section className="panel">
        <div className="section-head">
          <div>
            <h2>{bn ? 'ব্যক্তিগত ও ব্যবসার তথ্য' : 'Personal & business details'}</h2>
            <p>{bn ? 'আপনার অ্যাকাউন্টের সারসংক্ষেপ' : 'Your account at a glance'}</p>
          </div>
          <button className="text-link" onClick={startEdit}>{bn ? 'সম্পাদনা' : 'Edit'} <ArrowUpRight size={14} /></button>
        </div>
        <Info label={bn ? 'পুরো নাম' : 'Full name'} value={user.name} />
        <Info label={bn ? 'ইমেইল' : 'Email'} value={user.email} />
        <Info label={bn ? 'ফোন নম্বর' : 'Phone number'} value={user.phone} />
        <Info label={bn ? 'অবস্থান' : 'Location'} value={user.location} />
        <Info label={bn ? 'ব্যবসার নাম' : 'Business name'} value={user.businessName} />
        <Info label={bn ? 'ব্যবসার ধরন' : 'Business type'} value={user.businessType} />
      </section>

      <section className="panel">
        <div className="section-head">
          <div>
            <h2>{bn ? 'ব্যবসার সারসংক্ষেপ' : 'Business snapshot'}</h2>
            <p>{bn ? 'আজকের আর্থিক চিত্র' : 'Today’ financial overview'}</p>
          </div>
          <span className="sample-tag">{bn ? 'আজ' : 'TODAY'}</span>
        </div>
        <div className="snapshot-metric"><span className="snapshot-icon"><Wallet size={16} /></span><span>{bn ? 'নগদ ব্যালেন্স' : 'Cash balance'}</span><b>{BDT(128450)}</b></div>
        <div className="snapshot-metric"><span className="snapshot-icon"><CircleDollarSign size={16} /></span><span>{bn ? 'ক্রেতার বকেয়া' : 'Customer dues'}</span><b>{BDT(32700)}</b></div>
        <div className="snapshot-metric"><span className="snapshot-icon"><ShoppingCart size={16} /></span><span>{bn ? 'আজকের বিক্রি' : 'Sales today'}</span><b>{BDT(18400)}</b></div>
      </section>
    </div>

    <section className="panel preferences">
      <div className="section-head">
        <div>
          <h2>{bn ? 'পছন্দসমূহ ও অ্যাকাউন্ট' : 'Preferences & account'}</h2>
          <p>{bn ? 'অ্যাভেনর আপনার মতো করে সাজান' : 'Make Avenor work the way you do'}</p>
        </div>
      </div>
      <div className="preference-row">
        <div>
          <b>{bn ? 'নোটিফিকেশন' : 'Notifications'}</b>
          <small>{bn ? 'ব্যবসার কার্যক্রমের আপডেট পান।' : 'Get updates about your business activity.'}</small>
        </div>
        <input aria-label="Business notifications" type="checkbox" className="toggle toggle-primary" checked={notifications} onChange={event => setNotifications(event.target.checked)} />
      </div>
      <div className="preference-row">
        <div>
          <b>{bn ? 'ভাষা' : 'Language'}</b>
          <small>{bn ? 'পছন্দের ভাষা নির্বাচন করুন।' : 'Choose your preferred language.'}</small>
        </div>
        <button className="btn btn-quiet" aria-label="Toggle language" onClick={() => {
          const next = language === 'en' ? 'bn' : 'en';
          setLanguage(next);
          notify(next === 'bn' ? 'ভাষা বাংলায় পরিবর্তন করা হয়েছে।' : 'Language changed to English.');
        }}>{language === 'en' ? 'English' : 'বাংলা'} <ChevronRight size={14} /></button>
      </div>
      <div className="preference-row">
        <div>
          <b>{bn ? 'গোপনীয়তা ও নিরাপত্তা' : 'Privacy & security'}</b>
          <small>{bn ? 'আপনার তথ্য কীভাবে সংরক্ষিত হয় তা দেখুন।' : 'Review how this workspace stores your profile.'}</small>
        </div>
        <button className="btn btn-quiet" onClick={() => setPrivacyOpen(true)}>{bn ? 'দেখুন' : 'Review'} <ChevronRight size={14} /></button>
      </div>
      <div className="preference-row">
        <div>
          <b>{bn ? 'সেশন' : 'Session'}</b>
          <small>{bn ? `${user.email} হিসেবে সাইন ইন করা আছে` : `Signed in as ${user.email}`}</small>
        </div>
        <button className="btn btn-quiet profile-signout-btn" onClick={onSignOut}><LogOut size={14} /> {bn ? 'সাইন আউট' : 'Sign out'}</button>
      </div>
    </section>

    {editing && (
      <div className="modal-backdrop" onClick={() => setEditing(false)}>
        <form className="modal-card profile-edit-form" role="dialog" aria-modal="true" aria-labelledby="profile-edit-title" onClick={event => event.stopPropagation()} onSubmit={save}>
          <div className="modal-head">
            <div>
              <span className="eyebrow">{bn ? 'ব্যক্তিগত ও ব্যবসার তথ্য' : 'ACCOUNT DETAILS'}</span>
              <h2 id="profile-edit-title">{bn ? 'প্রোফাইল সম্পাদনা করুন' : 'Edit your profile'}</h2>
              <p>{bn ? 'পরিবর্তনগুলো আপনার ব্রাউজারে সংরক্ষিত থাকবে।' : 'Changes are saved locally for your workspace.'}</p>
            </div>
            <button type="button" className="icon-btn" aria-label="Close profile editor" onClick={() => setEditing(false)}><X size={18} /></button>
          </div>
          <label>
            {bn ? 'প্রোফাইল ছবি' : 'Profile photo'}
            <input
              type="file"
              accept="image/*"
              onChange={event => {
                const file = event.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result === 'string') {
                    setDraft(current => ({ ...current, avatar: reader.result as string }));
                  }
                };
                reader.readAsDataURL(file);
              }}
            />
          </label>
          {field('name', bn ? 'পুরো নাম' : 'Full name')}
          {field('email', bn ? 'ইমেইল' : 'Email address', 'email')}
          {field('phone', bn ? 'ফোন নম্বর' : 'Phone number')}
          {field('location', bn ? 'অবস্থান' : 'Location')}
          {field('businessName', bn ? 'ব্যবসার নাম' : 'Business name')}
          {field('businessType', bn ? 'ব্যবসার ধরন' : 'Business type')}
          <div className="transaction-dialog-buttons">
            <button type="button" className="btn btn-quiet" onClick={() => setEditing(false)}>{bn ? 'বাতিল' : 'Cancel'}</button>
            <button className="btn btn-primary"><Check size={15} /> {bn ? 'সংরক্ষণ করুন' : 'Save changes'}</button>
          </div>
        </form>
      </div>
    )}

    {privacyOpen && (
      <div className="modal-backdrop" onClick={() => setPrivacyOpen(false)}>
        <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="privacy-title" onClick={event => event.stopPropagation()}>
          <div className="modal-head">
            <div>
              <span className="eyebrow"><ShieldCheck size={13} style={{ display: 'inline', verticalAlign: '-2px' }} /> {bn ? 'গোপনীয়তা ও নিরাপত্তা' : 'PRIVACY & SECURITY'}</span>
              <h2 id="privacy-title">{bn ? 'আপনার ওয়ার্কস্পেস তথ্য' : 'Your workspace data'}</h2>
            </div>
            <button className="icon-btn" aria-label="Close privacy details" onClick={() => setPrivacyOpen(false)}><X size={18} /></button>
          </div>
          <p>{bn ? 'আপনার প্রোফাইল ও সাইন-ইন অবস্থা আপনার ব্রাউজারের লোকাল স্টোরেজে সংরক্ষিত থাকে এবং কোনো বাহ্যিক সার্ভারে পাঠানো হয় না।' : 'Your profile edits and sign-in state are saved in your browser local storage and never sent to an external server.'}</p>
          <button className="btn btn-primary" onClick={() => setPrivacyOpen(false)}>{bn ? 'বুঝেছি' : 'Got it'}</button>
        </section>
      </div>
    )}
      </>
    )}
  </>;
}
