import { createContext, useContext, useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import {
  BDT,
  dues as initialDues,
  initialAccessLogs,
  initialConnectionRequests,
  initialDocuments,
  initialInvestorMessages,
  initialInvoiceApps,
  initialMarketplaceSmes,
  initialPayables,
  initialProducts,
  initialShareLinks,
  initialTransactions,
  type ConnectionRequest,
  type CustomerDue,
  type InvestorMessage,
  type InvoiceFinancingApp,
  type MarketplaceSME,
  type PaymentMethod,
  type PortfolioAccessLog,
  type Product,
  type ShareLink,
  type SupplierPayable,
  type Transaction,
  type VaultDocument,
} from '../data/mockData';

export type UserProfile = {
  name: string;
  email: string;
  phone: string;
  location: string;
  businessName: string;
  businessType: string;
  avatar: string;
  signedIn: boolean;
};

export type RoleMode = 'sme' | 'partner';

export type AppNotification = {
  id: string;
  kind: 'document' | 'invoice' | 'investor' | 'portfolio' | 'financing';
  title: string;
  detail: string;
  time: string;
  read: boolean;
  to: string;
};

export type FundingApplicationRecord = {
  id: string;
  opportunityTitle: string;
  provider: string;
  amount: number;
  status: 'Preparing Docs' | 'Submitted' | 'Under Review' | 'Completed';
  updatedAt: string;
};

const defaultUser: UserProfile = {
  name: 'Maya Akter',
  email: 'maya@avenorboutique.bd',
  phone: '+880 1712-345678',
  location: 'New Market, Dhaka',
  businessName: 'Maya Boutique',
  businessType: 'Boutique & Apparel',
  avatar: '/assets/user-pfp.svg',
  signedIn: true,
};

const initialNotifications: AppNotification[] = [
  {
    id: 'notif-1',
    kind: 'document',
    title: 'Missing Tax / e-TIN Record',
    detail: 'Upload your e-TIN & Return Acknowledgement to reach 100% Bank SME Loan readiness.',
    time: '12m ago',
    read: false,
    to: '/documents',
  },
  {
    id: 'notif-2',
    kind: 'investor',
    title: 'Document Request from Padma SME Growth Fund',
    detail: 'Tanvir Rahman requested Owner NID & 6-month Bank Statement.',
    time: '1h ago',
    read: false,
    to: '/capital',
  },
  {
    id: 'notif-3',
    kind: 'portfolio',
    title: 'Portfolio Viewed',
    detail: 'Tanvir Rahman viewed Business Profile and Cash-Flow & P&L.',
    time: '2h ago',
    read: false,
    to: '/profile?tab=portfolio',
  },
  {
    id: 'notif-4',
    kind: 'invoice',
    title: 'Overdue Customer Invoice',
    detail: 'Karim Fashion House (৳11,800) is 21 days past due.',
    time: 'Yesterday',
    read: true,
    to: '/dues',
  },
];

const initialFundingApps: FundingApplicationRecord[] = [
  {
    id: 'fapp-1',
    opportunityTitle: 'Receivables & Invoice Liquidity',
    provider: 'Delta Factoring BD',
    amount: 12500,
    status: 'Under Review',
    updatedAt: 'Nov 29, 2026',
  },
  {
    id: 'fapp-2',
    opportunityTitle: 'SME Working Capital Term Loan',
    provider: 'Partner Commercial Banks',
    amount: 350000,
    status: 'Preparing Docs',
    updatedAt: 'Dec 01, 2026',
  },
];

function usePersistedState<T>(key: string, fallback: T): [T, Dispatch<SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as T;
      // Earlier demo builds appended a fresh e-TIN sample every time OCR was
      // inspected. Collapse those repeated demo rows when restoring the vault.
      if (key === 'avenor-documents' && Array.isArray(parsed)) {
        const seen = new Set<string>();
        return parsed.filter((document) => {
          const doc = document as VaultDocument;
          const isSampleEin = doc.fileName?.toLowerCase() === 'nbr-etin-certificate-2026.pdf';
          if (!isSampleEin) return true;
          if (seen.has(doc.fileName.toLowerCase())) return false;
          seen.add(doc.fileName.toLowerCase());
          if (doc.duplicateOf) {
            doc.duplicateOf = undefined;
            doc.validationStatus = 'Needs Review';
          }
          return true;
        }) as T;
      }
      return parsed;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* ignore storage errors */
    }
  }, [key, state]);
  return [state, setState];
}

type AvenorContextValue = {
  language: 'bn' | 'en';
  setLanguage: Dispatch<SetStateAction<'bn' | 'en'>>;
  roleMode: RoleMode;
  setRoleMode: Dispatch<SetStateAction<RoleMode>>;
  user: UserProfile;
  updateUser: (patch: Partial<UserProfile>) => void;
  signIn: (details?: { name?: string; email?: string }) => void;
  signOut: () => void;
  range: string;
  setRange: Dispatch<SetStateAction<string>>;
  items: Product[];
  setItems: Dispatch<SetStateAction<Product[]>>;
  stockMovements: Record<string, { action: 'Stock in' | 'Stock out'; qty: number; date: string; note: string }[]>;
  setStockMovements: Dispatch<
    SetStateAction<Record<string, { action: 'Stock in' | 'Stock out'; qty: number; date: string; note: string }[]>>
  >;
  dues: CustomerDue[];
  setDues: Dispatch<SetStateAction<CustomerDue[]>>;
  payables: SupplierPayable[];
  setPayables: Dispatch<SetStateAction<SupplierPayable[]>>;
  sales: Transaction[];
  setSales: Dispatch<SetStateAction<Transaction[]>>;
  documents: VaultDocument[];
  setDocuments: Dispatch<SetStateAction<VaultDocument[]>>;
  shareLinks: ShareLink[];
  setShareLinks: Dispatch<SetStateAction<ShareLink[]>>;
  accessLogs: PortfolioAccessLog[];
  setAccessLogs: Dispatch<SetStateAction<PortfolioAccessLog[]>>;
  marketplaceSmes: MarketplaceSME[];
  connectionRequests: ConnectionRequest[];
  setConnectionRequests: Dispatch<SetStateAction<ConnectionRequest[]>>;
  investorMessages: InvestorMessage[];
  setInvestorMessages: Dispatch<SetStateAction<InvestorMessage[]>>;
  invoiceApps: InvoiceFinancingApp[];
  setInvoiceApps: Dispatch<SetStateAction<InvoiceFinancingApp[]>>;
  fundingApps: FundingApplicationRecord[];
  setFundingApps: Dispatch<SetStateAction<FundingApplicationRecord[]>>;
  notifications: AppNotification[];
  markAllNotificationsRead: () => void;
  addNotification: (n: Omit<AppNotification, 'id' | 'time' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  toast: string;
  notify: (message: string) => void;
  recordDuePayment: (customerName: string, amount: number, paymentMethod?: PaymentMethod) => void;
  recordPayablePayment: (id: string, amount: number, paymentMethod?: PaymentMethod) => void;
};

const AvenorContext = createContext<AvenorContextValue | null>(null);

export function AvenorProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = usePersistedState<'bn' | 'en'>('avenor-language', 'en');
  const [roleMode, setRoleMode] = usePersistedState<RoleMode>('avenor-role-mode', 'sme');
  const [user, setUser] = usePersistedState<UserProfile>('avenor-user-profile', defaultUser);
  const [range, setRange] = useState('7D');
  const [items, setItems] = usePersistedState<Product[]>('avenor-products', initialProducts);
  const [stockMovements, setStockMovements] = usePersistedState<
    Record<string, { action: 'Stock in' | 'Stock out'; qty: number; date: string; note: string }[]>
  >('avenor-stock-movements', {});
  const [dues, setDues] = usePersistedState<CustomerDue[]>('avenor-dues', initialDues);
  const [payables, setPayables] = usePersistedState<SupplierPayable[]>('avenor-payables', initialPayables);
  const [sales, setSales] = usePersistedState<Transaction[]>('avenor-transactions', initialTransactions);
  const [documents, setDocuments] = usePersistedState<VaultDocument[]>('avenor-documents', initialDocuments);
  const [shareLinks, setShareLinks] = usePersistedState<ShareLink[]>('avenor-share-links', initialShareLinks);
  const [accessLogs, setAccessLogs] = usePersistedState<PortfolioAccessLog[]>('avenor-access-logs', initialAccessLogs);
  const [marketplaceSmes] = useState<MarketplaceSME[]>(initialMarketplaceSmes);
  const [connectionRequests, setConnectionRequests] = usePersistedState<ConnectionRequest[]>(
    'avenor-connection-requests',
    initialConnectionRequests,
  );
  const [investorMessages, setInvestorMessages] = usePersistedState<InvestorMessage[]>(
    'avenor-investor-messages',
    initialInvestorMessages,
  );
  const [invoiceApps, setInvoiceApps] = usePersistedState<InvoiceFinancingApp[]>(
    'avenor-invoice-apps',
    initialInvoiceApps,
  );
  const [fundingApps, setFundingApps] = usePersistedState<FundingApplicationRecord[]>(
    'avenor-funding-apps',
    initialFundingApps,
  );
  const [notifications, setNotifications] = usePersistedState<AppNotification[]>(
    'avenor-notifications',
    initialNotifications,
  );

  const [toast, setToast] = useState('');
  const toastTimer = useRef<number | null>(null);

  const notify = (message: string) => {
    setToast(message);
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      setToast('');
      toastTimer.current = null;
    }, 2600);
  };
  useEffect(() => () => { if (toastTimer.current !== null) window.clearTimeout(toastTimer.current); }, []);

  const addNotification = (n: Omit<AppNotification, 'id' | 'time' | 'read'>) => {
    setNotifications((prev) => [
      { ...n, id: 'notif-' + Date.now().toString(36), time: 'Just now', read: false },
      ...prev,
    ]);
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };
  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
  };

  const updateUser = (patch: Partial<UserProfile>) => {
    setUser((current) => ({ ...current, ...patch }));
    notify(language === 'bn' ? 'প্রোফাইল হালনাগাদ হয়েছে।' : 'Profile updated.');
  };
  const signOut = () => {
    setUser((current) => ({ ...current, signedIn: false }));
    notify(language === 'bn' ? 'সাইন আউট সম্পন্ন হয়েছে।' : 'Signed out.');
  };
  const signIn = (details?: { name?: string; email?: string }) => {
    setUser((current) => ({
      ...current,
      name: details?.name?.trim() || current.name || defaultUser.name,
      email: details?.email?.trim() || current.email || defaultUser.email,
      signedIn: true,
    }));
    notify(language === 'bn' ? 'স্বাগতম! সাইন ইন সম্পন্ন হয়েছে।' : 'Signed in successfully.');
  };

  const recordDuePayment = (customerName: string, amount: number, paymentMethod: PaymentMethod = 'Cash') => {
    const customer = dues.find((due) => due.name === customerName);
    if (!customer || amount <= 0 || amount > customer.amount) return;
    const createdAt = new Date();
    const dateKey = [
      createdAt.getFullYear(),
      String(createdAt.getMonth() + 1).padStart(2, '0'),
      String(createdAt.getDate()).padStart(2, '0'),
    ].join('-');
    const date = new Intl.DateTimeFormat('en-BD', { dateStyle: 'medium', timeStyle: 'short' }).format(createdAt);
    setSales((current) => [
      {
        id: 'txn-' + Date.now().toString(36),
        title: 'Customer payment',
        person: customerName,
        date,
        dateKey,
        amount,
        type: 'sale',
        paymentMethod,
        category: 'Receivable Collection',
        verificationStatus: paymentMethod === 'Cash' ? 'user-submitted' : 'externally-matched',
        auditTrail: [{ at: date, action: 'Payment recorded', note: `Collected via ${paymentMethod}` }],
      },
      ...current,
    ]);
    setDues((current) =>
      current.flatMap((due) =>
        due.name !== customerName ? [due] : amount >= due.amount ? [] : [{ ...due, amount: due.amount - amount }],
      ),
    );
    notify(`${BDT(amount)} payment recorded from ${customerName}.`);
  };

  const recordPayablePayment = (id: string, amount: number, paymentMethod: PaymentMethod = 'Bank') => {
    const bill = payables.find((p) => p.id === id);
    if (!bill || amount <= 0) return;
    const createdAt = new Date();
    const dateKey = [
      createdAt.getFullYear(),
      String(createdAt.getMonth() + 1).padStart(2, '0'),
      String(createdAt.getDate()).padStart(2, '0'),
    ].join('-');
    const date = new Intl.DateTimeFormat('en-BD', { dateStyle: 'medium', timeStyle: 'short' }).format(createdAt);
    setSales((current) => [
      {
        id: 'txn-' + Date.now().toString(36),
        title: `Supplier payment · ${bill.invoiceNo}`,
        person: bill.supplier,
        date,
        dateKey,
        amount,
        type: 'purchase',
        paymentMethod,
        category: bill.category,
        invoiceNo: bill.invoiceNo,
        verificationStatus: 'document-supported',
        auditTrail: [{ at: date, action: 'Settled', note: `Settled payable #${bill.invoiceNo}` }],
      },
      ...current,
    ]);
    setPayables((current) => current.filter((p) => p.id !== id));
    notify(`${BDT(amount)} paid to ${bill.supplier}.`);
  };

  return (
    <AvenorContext.Provider
      value={{
        language,
        setLanguage,
        roleMode,
        setRoleMode,
        user,
        updateUser,
        signIn,
        signOut,
        range,
        setRange,
        items,
        setItems,
        stockMovements,
        setStockMovements,
        dues,
        setDues,
        payables,
        setPayables,
        sales,
        setSales,
        documents,
        setDocuments,
        shareLinks,
        setShareLinks,
        accessLogs,
        setAccessLogs,
        marketplaceSmes,
        connectionRequests,
        setConnectionRequests,
        investorMessages,
        setInvestorMessages,
        invoiceApps,
        setInvoiceApps,
        fundingApps,
        setFundingApps,
        notifications,
        markAllNotificationsRead,
        markNotificationRead,
        addNotification,
        toast,
        notify,
        recordDuePayment,
        recordPayablePayment,
      }}
    >
      {children}
    </AvenorContext.Provider>
  );
}

export function useAvenor() {
  const ctx = useContext(AvenorContext);
  if (!ctx) throw new Error('useAvenor must be used inside AvenorProvider');
  return ctx;
}
