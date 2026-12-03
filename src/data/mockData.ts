export type PaymentMethod = 'Cash' | 'bKash' | 'Nagad' | 'Bank';
export type VerificationTier =
  | 'user-submitted'
  | 'document-supported'
  | 'externally-matched'
  | 'counterparty-confirmed';

export type AuditEntry = {
  at: string;
  action: string;
  note?: string;
};

export type Transaction = {
  id: string;
  title: string;
  person: string;
  date: string;
  dateKey: string;
  amount: number;
  type: 'sale' | 'expense' | 'purchase';
  paymentMethod: PaymentMethod;
  category?: string;
  invoiceNo?: string;
  linkedDocId?: string;
  verificationStatus?: VerificationTier;
  auditTrail?: AuditEntry[];
};

export type Product = {
  name: string;
  category: string;
  qty: number;
  costPrice: number;
  sellingPrice: number;
  velocity: 'fast' | 'slow';
};

export type CustomerDue = {
  name: string;
  area: string;
  since: string;
  amount: number;
  invoiceNo?: string;
};

export type SupplierPayable = {
  id: string;
  supplier: string;
  category: string;
  dueDate: string;
  amount: number;
  invoiceNo: string;
  status: 'Pending' | 'Partially Paid';
};

export type DocumentCategory =
  | 'Trade Licence & Registration'
  | 'Tax & Financial'
  | 'Bank / MFS Statement'
  | 'Invoice & Receipt'
  | 'Supplier & Customer';

export type VaultDocument = {
  id: string;
  title: string;
  fileName: string;
  fileType: 'PDF' | 'Image' | 'Scan';
  category: DocumentCategory;
  tags: string[];
  uploadedAt: string;
  languageDetected: 'English' | 'Bangla' | 'Bangla & English';
  ocrStatus: 'Pending' | 'Extracted' | 'Confirmed';
  ocrText: string;
  extractedFields: {
    docType: string;
    date?: string;
    amount?: number;
    invoiceNo?: string;
    counterparty?: string;
  };
  duplicateOf?: string;
  validationStatus: 'Valid' | 'Needs Review' | 'Duplicate Flag';
  sharedWithInvestors: boolean;
};

export type ShareLink = {
  id: string;
  recipientName: string;
  recipientOrg: string;
  token: string;
  expiresAt: string;
  expiryDays: number;
  sections: string[];
  allowedDocIds: string[];
  status: 'Active' | 'Revoked';
  createdAt: string;
};

export type PortfolioAccessLog = {
  id: string;
  viewer: string;
  org: string;
  accessedAt: string;
  sectionsViewed: string[];
  linkToken: string;
};

export type MarketplaceSME = {
  id: string;
  businessName: string;
  industry: string;
  location: string;
  seekingAmount: number;
  instrument: 'Working Capital' | 'Invoice Financing' | 'Revenue Share' | 'Growth Equity';
  readinessPct: number;
  monthlyRevenue: number;
  verifiedRecordsCount: number;
  summary: string;
  isCurrentUser?: boolean;
};

export type ConnectionRequest = {
  id: string;
  investorName: string;
  firm: string;
  type: 'Connection Request' | 'Document Request' | 'Investment Proposal';
  requestedDoc?: string;
  proposedAmount?: number;
  terms?: string;
  status: 'Pending' | 'Accepted' | 'Fulfilled' | 'Declined';
  createdAt: string;
};

export type InvestorMessage = {
  id: string;
  sender: string;
  role: 'Investor' | 'SME';
  body: string;
  timestamp: string;
};

export type InvoiceFinancingApp = {
  id: string;
  invoiceNo: string;
  buyerName: string;
  buyerContact?: string;
  amount: number;
  dueDate: string;
  submittedAt: string;
  status: 'Draft' | 'Under Review' | 'Offer Received' | 'Disbursed' | 'Settled' | 'Declined';
  buyerConfirmed: boolean;
  deliveryMatched: boolean;
  duplicateFlag: boolean;
  linkedDocId?: string;
  uploadedFileName?: string;
  offer?: {
    partnerName: string;
    advanceRatePct: number;
    advanceAmount: number;
    feePct: number;
    tenorDays: number;
    notes: string;
  };
  repaymentStatus: 'Not Started' | 'Scheduled' | 'Settled';
};

export type FundingOpportunity = {
  id: string;
  title: string;
  provider: string;
  type: 'Bank SME Loan' | 'Invoice Financing' | 'Angel / Equity' | 'MFI Working Capital';
  ticketRange: string;
  requiredDocCategories: DocumentCategory[];
  minReadinessPct: number;
  summary: string;
};

export const BDT = (amount: number) => `${amount < 0 ? '-' : ''}৳${Math.abs(amount).toLocaleString('en-BD')}`;

export const cashflow = [
  { day: 'Sat', sales: 15400, expenses: 6200 },
  { day: 'Sun', sales: 11200, expenses: 4800 },
  { day: 'Mon', sales: 19800, expenses: 8500 },
  { day: 'Tue', sales: 17600, expenses: 7100 },
  { day: 'Wed', sales: 22100, expenses: 9200 },
  { day: 'Thu', sales: 18400, expenses: 4650 },
  { day: 'Fri', sales: 24600, expenses: 10300 },
];

export const initialTransactions: Transaction[] = [
  {
    id: 'txn-1',
    title: 'Panjabi · 2 items',
    person: 'Rahim Store',
    date: 'Nov 30, 10:42 AM',
    dateKey: '2026-11-30',
    amount: 4200,
    type: 'sale',
    paymentMethod: 'Cash',
    category: 'Retail Sales',
    invoiceNo: 'INV-2026-104',
    linkedDocId: 'doc-4',
    verificationStatus: 'counterparty-confirmed',
    auditTrail: [
      { at: 'Nov 30, 10:42 AM', action: 'Created', note: 'Recorded via Ledger' },
      { at: 'Nov 30, 11:05 AM', action: 'Counterparty confirmed', note: 'Rahim Store confirmed delivery challan' },
    ],
  },
  {
    id: 'txn-2',
    title: 'Fabric supply',
    person: 'Islampur Textiles',
    date: 'Nov 30, 9:15 AM',
    dateKey: '2026-11-30',
    amount: 6800,
    type: 'purchase',
    paymentMethod: 'Bank',
    category: 'Inventory Purchase',
    invoiceNo: 'SUP-8841',
    linkedDocId: 'doc-3',
    verificationStatus: 'document-supported',
    auditTrail: [
      { at: 'Nov 30, 09:15 AM', action: 'Created', note: 'Recorded fabric purchase' },
      { at: 'Nov 30, 09:20 AM', action: 'Document linked', note: 'Attached Islampur Textiles invoice' },
    ],
  },
  {
    id: 'txn-3',
    title: 'Cotton saree',
    person: 'Nusrat Jahan',
    date: 'Nov 29, 4:20 PM',
    dateKey: '2026-11-29',
    amount: 5600,
    type: 'sale',
    paymentMethod: 'bKash',
    category: 'Retail Sales',
    invoiceNo: 'INV-2026-103',
    verificationStatus: 'externally-matched',
    auditTrail: [
      { at: 'Nov 29, 04:20 PM', action: 'Created', note: 'Recorded bKash merchant sale' },
      { at: 'Nov 29, 04:22 PM', action: 'Externally matched', note: 'Matched with bKash Merchant Ref #BK9921' },
    ],
  },
  {
    id: 'txn-4',
    title: 'Shop rent',
    person: 'Maya Boutique',
    date: 'Nov 29, 11:30 AM',
    dateKey: '2026-11-29',
    amount: 4000,
    type: 'expense',
    paymentMethod: 'Nagad',
    category: 'Rent & Utilities',
    verificationStatus: 'user-submitted',
    auditTrail: [{ at: 'Nov 29, 11:30 AM', action: 'Created', note: 'Manual entry' }],
  },
];

export const initialProducts: Product[] = [
  { name: 'Embroidered Panjabi', category: 'Menswear', qty: 28, costPrice: 1850, sellingPrice: 2450, velocity: 'fast' },
  { name: 'Cotton Saree', category: 'Sarees', qty: 18, costPrice: 2900, sellingPrice: 3800, velocity: 'fast' },
  { name: 'Silk Dupatta', category: 'Accessories', qty: 8, costPrice: 560, sellingPrice: 850, velocity: 'slow' },
  { name: 'Linen Kurta', category: 'Menswear', qty: 24, costPrice: 1250, sellingPrice: 1750, velocity: 'fast' },
  { name: 'Handmade Potli Bag', category: 'Accessories', qty: 50, costPrice: 780, sellingPrice: 1200, velocity: 'slow' },
];

export const dues: CustomerDue[] = [
  { name: 'Rahim Store', area: 'Mirpur 10, Dhaka', since: '12 days', amount: 12500, invoiceNo: 'INV-2026-098' },
  { name: 'Nusrat Jahan', area: 'Dhanmondi, Dhaka', since: '8 days', amount: 8400, invoiceNo: 'INV-2026-101' },
  { name: 'Karim Fashion House', area: 'New Market, Dhaka', since: '21 days', amount: 11800, invoiceNo: 'INV-2026-091' },
];

export const initialPayables: SupplierPayable[] = [
  {
    id: 'pay-1',
    supplier: 'Islampur Textiles',
    category: 'Raw Fabric',
    dueDate: '2026-12-10',
    amount: 14500,
    invoiceNo: 'SUP-8841',
    status: 'Pending',
  },
  {
    id: 'pay-2',
    supplier: 'Dhaka Packaging Co.',
    category: 'Packaging & Boxes',
    dueDate: '2026-12-15',
    amount: 3200,
    invoiceNo: 'PKG-410',
    status: 'Partially Paid',
  },
];

export const initialDocuments: VaultDocument[] = [
  {
    id: 'doc-1',
    title: 'DNCC e-Trade Licence (2026–27)',
    fileName: 'dncc-trade-licence-2026.pdf',
    fileType: 'PDF',
    category: 'Trade Licence & Registration',
    tags: ['Trade Licence', 'DNCC', 'KYC'],
    uploadedAt: 'Nov 24, 2026',
    languageDetected: 'Bangla & English',
    ocrStatus: 'Confirmed',
    ocrText:
      'ঢাকা উত্তর সিটি কর্পোরেশন · ই-ট্রেড লাইসেন্স নং: TRAD/DNCC/048291/2026 · প্রতিষ্ঠান: Maya Boutique · ঠিকানা: New Market, Dhaka.',
    extractedFields: {
      docType: 'Trade Licence',
      date: '2026-07-01',
      invoiceNo: 'TRAD/DNCC/048291/2026',
      counterparty: 'Dhaka North City Corporation',
    },
    validationStatus: 'Valid',
    sharedWithInvestors: true,
  },
  {
    id: 'doc-2',
    title: 'bKash Merchant Statement (Nov 2026)',
    fileName: 'bkash-merchant-nov2026.pdf',
    fileType: 'PDF',
    category: 'Bank / MFS Statement',
    tags: ['bKash', 'Statement', 'Cash Flow'],
    uploadedAt: 'Nov 30, 2026',
    languageDetected: 'English',
    ocrStatus: 'Confirmed',
    ocrText:
      'bKash Merchant Account Statement · Wallet: 01712-345678 · Period: Nov 01–Nov 30, 2026 · Total Inflow: BDT 148,500.',
    extractedFields: {
      docType: 'MFS Statement',
      date: '2026-11-30',
      amount: 148500,
      counterparty: 'bKash Limited',
    },
    validationStatus: 'Valid',
    sharedWithInvestors: true,
  },
  {
    id: 'doc-3',
    title: 'Islampur Textiles Purchase Invoice',
    fileName: 'islampur-inv-8841.jpg',
    fileType: 'Image',
    category: 'Invoice & Receipt',
    tags: ['Purchase', 'Fabric', 'Supplier'],
    uploadedAt: 'Nov 30, 2026',
    languageDetected: 'Bangla & English',
    ocrStatus: 'Extracted',
    ocrText:
      'ইসলামপুর টেক্সটাইলস · চালান নং: SUP-8841 · তারিখ: ৩০/১১/২০২৬ · ক্রেতা: Maya Boutique · মোট মূল্য: ৳6,800.',
    extractedFields: {
      docType: 'Supplier Invoice',
      date: '2026-11-30',
      amount: 6800,
      invoiceNo: 'SUP-8841',
      counterparty: 'Islampur Textiles',
    },
    validationStatus: 'Valid',
    sharedWithInvestors: false,
  },
  {
    id: 'doc-4',
    title: 'Rahim Store Delivery Challan & Invoice',
    fileName: 'rahim-store-inv-098.jpg',
    fileType: 'Scan',
    category: 'Supplier & Customer',
    tags: ['Receivable', 'Challan', 'Buyer Confirmed'],
    uploadedAt: 'Nov 28, 2026',
    languageDetected: 'English',
    ocrStatus: 'Confirmed',
    ocrText:
      'Maya Boutique · Invoice #INV-2026-098 · Buyer: Rahim Store, Mirpur 10 · Amount Due: BDT 12,500 · Delivery Signed.',
    extractedFields: {
      docType: 'Sales Invoice & Challan',
      date: '2026-11-18',
      amount: 12500,
      invoiceNo: 'INV-2026-098',
      counterparty: 'Rahim Store',
    },
    validationStatus: 'Valid',
    sharedWithInvestors: true,
  },
];

export const initialShareLinks: ShareLink[] = [
  {
    id: 'shr-1',
    recipientName: 'Tanvir Rahman',
    recipientOrg: 'Padma SME Growth Fund',
    token: 'avn-padma-7d9k',
    expiresAt: '2026-12-16',
    expiryDays: 14,
    sections: ['Business Profile', 'Sales & Purchase History', 'Cash-Flow & P&L', 'Verified Documents'],
    allowedDocIds: ['doc-1', 'doc-2', 'doc-4'],
    status: 'Active',
    createdAt: 'Dec 02, 2026',
  },
];

export const initialAccessLogs: PortfolioAccessLog[] = [
  {
    id: 'log-1',
    viewer: 'Tanvir Rahman',
    org: 'Padma SME Growth Fund',
    accessedAt: 'Dec 02, 2026 · 04:15 PM',
    sectionsViewed: ['Business Profile', 'Cash-Flow & P&L', 'bKash Merchant Statement'],
    linkToken: 'avn-padma-7d9k',
  },
  {
    id: 'log-2',
    viewer: 'Sadia Chowdhury',
    org: 'BRAC Bank SME Desk',
    accessedAt: 'Nov 29, 2026 · 11:40 AM',
    sectionsViewed: ['Business Profile', 'Trade Licence'],
    linkToken: 'avn-brac-3m2x',
  },
];

export const initialMarketplaceSmes: MarketplaceSME[] = [
  {
    id: 'sme-maya',
    businessName: 'Maya Boutique',
    industry: 'Boutique & Apparel',
    location: 'New Market, Dhaka',
    seekingAmount: 350000,
    instrument: 'Working Capital',
    readinessPct: 78,
    monthlyRevenue: 148500,
    verifiedRecordsCount: 3,
    summary: 'Women & menswear boutique with verified bKash merchant inflows and recurring wholesale buyers.',
    isCurrentUser: true,
  },
  {
    id: 'sme-2',
    businessName: 'Bogra Agro Foods',
    industry: 'Agro-processing',
    location: 'Bogura',
    seekingAmount: 850000,
    instrument: 'Invoice Financing',
    readinessPct: 88,
    monthlyRevenue: 420000,
    verifiedRecordsCount: 18,
    summary: 'Packaged spices and mustard oil supplier with confirmed super-shop purchase orders.',
  },
  {
    id: 'sme-3',
    businessName: 'Bhairab Craft Footwear',
    industry: 'Leather & Footwear',
    location: 'Bhairab, Kishoreganj',
    seekingAmount: 600000,
    instrument: 'Revenue Share',
    readinessPct: 81,
    monthlyRevenue: 310000,
    verifiedRecordsCount: 12,
    summary: 'Handcrafted leather sandals supplying 14 retail outlets across Dhaka and Chattogram.',
  },
];

export const initialConnectionRequests: ConnectionRequest[] = [
  {
    id: 'req-1',
    investorName: 'Tanvir Rahman',
    firm: 'Padma SME Growth Fund',
    type: 'Document Request',
    requestedDoc: 'Owner NID & 6-month Bank Statement',
    status: 'Pending',
    createdAt: 'Dec 01, 2026',
  },
  {
    id: 'req-2',
    investorName: 'Farhana Karim',
    firm: 'Dhaka Angel Syndicate',
    type: 'Investment Proposal',
    proposedAmount: 350000,
    terms: 'Working capital facility · 12 months · Monthly revenue-linked repayment',
    status: 'Pending',
    createdAt: 'Nov 30, 2026',
  },
];

export const initialInvestorMessages: InvestorMessage[] = [
  {
    id: 'msg-1',
    sender: 'Tanvir Rahman (Padma SME Growth Fund)',
    role: 'Investor',
    body: 'Reviewed your Nov bKash merchant inflow. Could you share your Owner NID to complete our diligence checklist?',
    timestamp: 'Dec 01, 2:10 PM',
  },
  {
    id: 'msg-2',
    sender: 'Maya Akter (Maya Boutique)',
    role: 'SME',
    body: 'Thank you for reviewing! Uploading the verified NID to our Document Vault today and enabling portfolio access.',
    timestamp: 'Dec 01, 3:05 PM',
  },
];

export const initialInvoiceApps: InvoiceFinancingApp[] = [
  {
    id: 'invf-1',
    invoiceNo: 'INV-2026-098',
    buyerName: 'Rahim Store',
    amount: 12500,
    dueDate: '2026-12-18',
    submittedAt: 'Nov 29, 2026',
    status: 'Offer Received',
    buyerConfirmed: true,
    deliveryMatched: true,
    duplicateFlag: false,
    linkedDocId: 'doc-4',
    offer: {
      partnerName: 'Delta Factoring BD',
      advanceRatePct: 85,
      advanceAmount: 10625,
      feePct: 2.2,
      tenorDays: 30,
      notes: 'Buyer confirmation and signed delivery challan verified.',
    },
    repaymentStatus: 'Scheduled',
  },
  {
    id: 'invf-2',
    invoiceNo: 'INV-2026-091',
    buyerName: 'Karim Fashion House',
    amount: 11800,
    dueDate: '2026-12-12',
    submittedAt: 'Dec 01, 2026',
    status: 'Under Review',
    buyerConfirmed: false,
    deliveryMatched: true,
    duplicateFlag: false,
    repaymentStatus: 'Not Started',
  },
];

export const fundingOpportunities: FundingOpportunity[] = [
  {
    id: 'opp-1',
    title: 'SME Working Capital Term Loan',
    provider: 'Partner Commercial Banks',
    type: 'Bank SME Loan',
    ticketRange: '৳2,00,000 – ৳25,00,000',
    requiredDocCategories: ['Trade Licence & Registration', 'Tax & Financial', 'Bank / MFS Statement'],
    minReadinessPct: 75,
    summary: 'Structured working capital backed by verified sales history, trade licence, and tax records.',
  },
  {
    id: 'opp-2',
    title: 'Receivables & Invoice Liquidity',
    provider: 'NBFI & Factoring Partners',
    type: 'Invoice Financing',
    ticketRange: '৳10,000 – ৳10,00,000',
    requiredDocCategories: ['Trade Licence & Registration', 'Invoice & Receipt', 'Supplier & Customer'],
    minReadinessPct: 60,
    summary: 'Unlock up to 85% of confirmed B2B invoice value ahead of buyer payment due dates.',
  },
  {
    id: 'opp-3',
    title: 'Growth Equity & Revenue-Share Pool',
    provider: 'Angel & Impact Investors',
    type: 'Angel / Equity',
    ticketRange: '৳3,00,000 – ৳50,00,000',
    requiredDocCategories: ['Trade Licence & Registration', 'Bank / MFS Statement', 'Tax & Financial'],
    minReadinessPct: 70,
    summary: 'Connect with verified SME investors via permissioned digital portfolios.',
  },
];

/* ==========================================================================
   Three Account Types, Multi-Select Interests, Matching & Subscriptions
   ========================================================================== */
export type AccountType = 'sme' | 'loan_investor' | 'vc';
export type SubscriptionTier = 'free' | 'premium';
export type FinancingKind = 'debt' | 'equity';

export const DEBT_CATEGORIES = [
  'Microloan',
  'Invoice Financing',
  'Working Capital',
  'Short-term Loan',
  'Equipment Financing',
  'Agricultural Loan',
  'Trade Financing',
  'Business Expansion Loan',
] as const;

export const VC_EQUITY_STAGES = [
  'Pre-seed',
  'Seed',
  'Series A',
  'Series B',
  'Growth Capital',
  'Strategic Equity',
] as const;

export const BUSINESS_SECTORS = [
  'Agriculture',
  'Garments and Textiles',
  'Manufacturing',
  'Retail and Wholesale',
  'Food Processing',
  'Technology',
  'Healthcare',
  'Logistics',
  'Construction',
  'Professional Services',
  'Education',
  'Other',
] as const;

export const BD_LOCATIONS = ['Dhaka', 'Chattogram', 'Bogura', 'Narayanganj', 'Sylhet', 'Khulna', 'Rajshahi'] as const;

export type SMEPreferences = {
  stage: 'Early' | 'Growing' | 'Established';
  size: 'Micro (1–9)' | 'Small (10–49)' | 'Medium (50–199)';
  sectors: string[];
  financingKind: FinancingKind;
  debtCategories: string[];
  equityStage: string;
  targetAmount: number;
  operatingYears: number;
  description: string;
};

export type LoanInvestorPreferences = {
  organization: string;
  loanTypes: string[];
  sectors: string[];
  minAmount: number;
  maxAmount: number;
  locations: string[];
  stages: string[];
  durationMonths: string;
  repaymentPreference: 'Monthly Installment' | 'Revenue-Linked' | 'Invoice Settlement';
  expectedReturnNote: string;
};

export type VCPreferences = {
  firmName: string;
  industries: string[];
  equityStages: string[];
  minAmount: number;
  maxAmount: number;
  locations: string[];
  strategicFocus: string;
};

export type DemoOpportunityListing = {
  id: string;
  businessName: string;
  sector: string;
  location: string;
  stage: string;
  financingKind: FinancingKind;
  financingCategory: string;
  equityStage?: string;
  requiredAmount: number;
  monthlyRevenue: number;
  portfolioShared: boolean;
  overview: string;
  isDemoData: true;
};

export type DemoCapitalProvider = {
  id: string;
  name: string;
  organization: string;
  providerType: 'loan_investor' | 'vc';
  categories: string[];
  sectors: string[];
  locations: string[];
  ticketRange: string;
  minAmount: number;
  maxAmount: number;
  isDemoData: true;
};

export type InvestorActivityEvent = {
  id: string;
  eventType:
    | 'Profile View'
    | 'Portfolio View'
    | 'Shortlist'
    | 'Information Request'
    | 'Expression of Interest'
    | 'Actual Financing Offer';
  investorName: string;
  organization: string;
  providerType: 'loan_investor' | 'vc';
  timestamp: string;
  sectionsOpened?: string[];
  documentsOpened?: string[];
  note: string;
};

export type PipelineDeal = {
  id: string;
  smeId: string;
  businessName: string;
  sector: string;
  financingKind: FinancingKind;
  category: string;
  amount: number;
  stage: 'Shortlisted' | 'Inquiry Sent' | 'Portfolio Reviewed' | 'Due Diligence' | 'Offer / Term Sheet';
  updatedAt: string;
};

export const demoOpportunities: DemoOpportunityListing[] = [
  {
    id: 'opp-maya',
    businessName: 'Maya Boutique',
    sector: 'Retail and Wholesale',
    location: 'Dhaka',
    stage: 'Growing',
    financingKind: 'debt',
    financingCategory: 'Working Capital',
    requiredAmount: 350000,
    monthlyRevenue: 148500,
    portfolioShared: true,
    overview: 'Apparel & boutique retail with verified bKash merchant inflows and wholesale buyer orders.',
    isDemoData: true,
  },
  {
    id: 'opp-bogra-agro',
    businessName: 'Bogra Agro Foods',
    sector: 'Food Processing',
    location: 'Bogura',
    stage: 'Established',
    financingKind: 'debt',
    financingCategory: 'Invoice Financing',
    requiredAmount: 850000,
    monthlyRevenue: 420000,
    portfolioShared: true,
    overview: 'Packaged spices & mustard oil producer with confirmed super-shop purchase orders.',
    isDemoData: true,
  },
  {
    id: 'opp-narayanganj-knit',
    businessName: 'Shitalakshya Knitwear',
    sector: 'Garments and Textiles',
    location: 'Narayanganj',
    stage: 'Established',
    financingKind: 'debt',
    financingCategory: 'Equipment Financing',
    requiredAmount: 1400000,
    monthlyRevenue: 780000,
    portfolioShared: false,
    overview: 'Sub-contracting knitwear unit expanding automated cutting & finishing capacity.',
    isDemoData: true,
  },
  {
    id: 'opp-agrani-farm',
    businessName: 'Padma Fresh Dairy & Agro',
    sector: 'Agriculture',
    location: 'Rajshahi',
    stage: 'Growing',
    financingKind: 'debt',
    financingCategory: 'Agricultural Loan',
    requiredAmount: 500000,
    monthlyRevenue: 265000,
    portfolioShared: true,
    overview: 'Chilling hub and dairy collection network serving 60+ smallholder farms.',
    isDemoData: true,
  },
  {
    id: 'opp-eq-logistics',
    businessName: 'Karnaphuli Cold Chain',
    sector: 'Logistics',
    location: 'Chattogram',
    stage: 'Seed',
    financingKind: 'equity',
    financingCategory: 'Seed',
    equityStage: 'Seed',
    requiredAmount: 4500000,
    monthlyRevenue: 520000,
    portfolioShared: true,
    overview: 'Tech-enabled refrigerated last-mile fleet connecting Chattogram ports to Dhaka distributors.',
    isDemoData: true,
  },
  {
    id: 'opp-eq-health',
    businessName: 'Sebaghor Diagnostics Tech',
    sector: 'Healthcare',
    location: 'Dhaka',
    stage: 'Pre-seed',
    financingKind: 'equity',
    financingCategory: 'Pre-seed',
    equityStage: 'Pre-seed',
    requiredAmount: 2500000,
    monthlyRevenue: 190000,
    portfolioShared: true,
    overview: 'Clinic-to-lab sample logistics and digital pathology reporting platform.',
    isDemoData: true,
  },
  {
    id: 'opp-eq-saas',
    businessName: 'DokanFlow Commerce',
    sector: 'Technology',
    location: 'Dhaka',
    stage: 'Series A',
    financingKind: 'equity',
    financingCategory: 'Series A',
    equityStage: 'Series A',
    requiredAmount: 12000000,
    monthlyRevenue: 1450000,
    portfolioShared: false,
    overview: 'B2B wholesale ordering & supplier settlement platform for 3,200+ retail stores.',
    isDemoData: true,
  },
];

export const demoCapitalProviders: DemoCapitalProvider[] = [
  {
    id: 'prov-padma',
    name: 'Tanvir Rahman',
    organization: 'Padma SME Growth Fund',
    providerType: 'loan_investor',
    categories: ['Working Capital', 'Invoice Financing', 'Trade Financing'],
    sectors: ['Retail and Wholesale', 'Garments and Textiles', 'Food Processing'],
    locations: ['Dhaka', 'Bogura', 'Narayanganj'],
    ticketRange: '৳2,00,000 – ৳20,00,000',
    minAmount: 200000,
    maxAmount: 2000000,
    isDemoData: true,
  },
  {
    id: 'prov-delta',
    name: 'Nadia Islam',
    organization: 'Delta Factoring & Agro Credit',
    providerType: 'loan_investor',
    categories: ['Invoice Financing', 'Agricultural Loan', 'Equipment Financing'],
    sectors: ['Agriculture', 'Food Processing', 'Manufacturing'],
    locations: ['Dhaka', 'Bogura', 'Rajshahi', 'Chattogram'],
    ticketRange: '৳1,00,000 – ৳15,00,000',
    minAmount: 100000,
    maxAmount: 1500000,
    isDemoData: true,
  },
  {
    id: 'prov-dhaka-vc',
    name: 'Farhana Karim',
    organization: 'Dhaka Frontier Ventures',
    providerType: 'vc',
    categories: ['Pre-seed', 'Seed', 'Series A'],
    sectors: ['Technology', 'Logistics', 'Healthcare', 'Retail and Wholesale'],
    locations: ['Dhaka', 'Chattogram'],
    ticketRange: '৳15,00,000 – ৳1,50,00,000',
    minAmount: 1500000,
    maxAmount: 15000000,
    isDemoData: true,
  },
  {
    id: 'prov-bengal-eq',
    name: 'Arifuzzaman Chowdhury',
    organization: 'Bengal Growth Partners',
    providerType: 'vc',
    categories: ['Seed', 'Series A', 'Growth Capital'],
    sectors: ['Manufacturing', 'Food Processing', 'Logistics', 'Education'],
    locations: ['Dhaka', 'Chattogram', 'Narayanganj'],
    ticketRange: '৳25,00,000 – ৳2,50,00,000',
    minAmount: 2500000,
    maxAmount: 25000000,
    isDemoData: true,
  },
];

export const initialActivityEvents: InvestorActivityEvent[] = [
  {
    id: 'act-1',
    eventType: 'Portfolio View',
    investorName: 'Tanvir Rahman',
    organization: 'Padma SME Growth Fund',
    providerType: 'loan_investor',
    timestamp: 'Dec 02, 2026 · 4:15 PM',
    sectionsOpened: ['Business Overview', 'Cash-Flow & P&L', 'Financial Documents'],
    documentsOpened: ['bKash Merchant Statement (Nov 2026)'],
    note: 'Reviewed 30-day revenue inflow and trade licence.',
  },
  {
    id: 'act-2',
    eventType: 'Shortlist',
    investorName: 'Tanvir Rahman',
    organization: 'Padma SME Growth Fund',
    providerType: 'loan_investor',
    timestamp: 'Dec 02, 2026 · 4:22 PM',
    note: 'Added Maya Boutique to Working Capital shortlist.',
  },
  {
    id: 'act-3',
    eventType: 'Information Request',
    investorName: 'Tanvir Rahman',
    organization: 'Padma SME Growth Fund',
    providerType: 'loan_investor',
    timestamp: 'Dec 01, 2026 · 2:10 PM',
    note: 'Requested Owner NID & 6-month Bank Statement.',
  },
  {
    id: 'act-4',
    eventType: 'Profile View',
    investorName: 'Farhana Karim',
    organization: 'Dhaka Frontier Ventures',
    providerType: 'vc',
    timestamp: 'Nov 30, 2026 · 11:05 AM',
    note: 'Viewed public business summary.',
  },
  {
    id: 'act-5',
    eventType: 'Actual Financing Offer',
    investorName: 'Nadia Islam',
    organization: 'Delta Factoring BD',
    providerType: 'loan_investor',
    timestamp: 'Nov 29, 2026 · 5:30 PM',
    note: 'Submitted 85% advance offer on Invoice #INV-2026-098 (৳12,500).',
  },
];

export const initialPipelineDeals: PipelineDeal[] = [
  {
    id: 'pipe-1',
    smeId: 'opp-maya',
    businessName: 'Maya Boutique',
    sector: 'Retail and Wholesale',
    financingKind: 'debt',
    category: 'Working Capital',
    amount: 350000,
    stage: 'Portfolio Reviewed',
    updatedAt: 'Dec 02, 2026',
  },
  {
    id: 'pipe-2',
    smeId: 'opp-bogra-agro',
    businessName: 'Bogra Agro Foods',
    sector: 'Food Processing',
    financingKind: 'debt',
    category: 'Invoice Financing',
    amount: 850000,
    stage: 'Due Diligence',
    updatedAt: 'Dec 01, 2026',
  },
  {
    id: 'pipe-3',
    smeId: 'opp-eq-logistics',
    businessName: 'Karnaphuli Cold Chain',
    sector: 'Logistics',
    financingKind: 'equity',
    category: 'Seed',
    amount: 4500000,
    stage: 'Inquiry Sent',
    updatedAt: 'Dec 01, 2026',
  },
];

export type SubscriptionFeatureRow = {
  label: string;
  free: boolean;
  premium: boolean;
};

export type AccountSubscriptionConfig = {
  accountType: AccountType;
  title: string;
  subtitle: string;
  freePricePlaceholder: string;
  premiumPricePlaceholder: string;
  features: SubscriptionFeatureRow[];
};

export const SUBSCRIPTION_CONFIGS: Record<AccountType, AccountSubscriptionConfig> = {
  sme: {
    accountType: 'sme',
    title: 'SME Business Plans',
    subtitle: 'Organize records & build your portfolio free; upgrade for one-click sharing and investor intelligence.',
    freePricePlaceholder: '৳0 / month',
    premiumPricePlaceholder: 'Pricing TBD (Editable Config)',
    features: [
      { label: 'Business profile, transactions, income/expense & inventory', free: true, premium: true },
      { label: 'Document uploads & Free Document Guidance System', free: true, premium: true },
      { label: 'Missing-document indicators & status tracking', free: true, premium: true },
      { label: 'Digital portfolio creation & live preview', free: true, premium: true },
      { label: 'Basic financial summaries & opportunity discovery', free: true, premium: true },
      { label: 'Basic investor-view notifications & all investor inquiries', free: true, premium: true },
      { label: 'One-click portfolio sharing with investors', free: false, premium: true },
      { label: 'Algorithmic recommendations to relevant investor niches', free: false, premium: true },
      { label: 'Featured listings & priority placement', free: false, premium: true },
      { label: 'Detailed investor intelligence (identity, sections & docs opened)', free: false, premium: true },
      { label: 'Advanced funding-readiness & personalized prep reports', free: false, premium: true },
      { label: 'Downloadable business reports & full sharing access history', free: false, premium: true },
    ],
  },
  loan_investor: {
    accountType: 'loan_investor',
    title: 'Loan Investor Plans',
    subtitle: 'Discover debt-ready SMEs free; unlock multi-SME comparison, advanced filters, and research reports.',
    freePricePlaceholder: '৳0 / month',
    premiumPricePlaceholder: 'Pricing TBD (Editable Config)',
    features: [
      { label: 'Investor profile & debt preference configuration', free: true, premium: true },
      { label: 'Browse loan opportunities & shared SME portfolios', free: true, premium: true },
      { label: 'Basic preference-based matching', free: true, premium: true },
      { label: 'Shortlist businesses, send inquiries & basic pipeline', free: true, premium: true },
      { label: 'Basic notifications', free: true, premium: true },
      { label: 'Advanced SME discovery filters & broader recommendations', free: false, premium: true },
      { label: 'Detailed business & portfolio analytics', free: false, premium: true },
      { label: 'Side-by-side comparison of multiple SMEs', free: false, premium: true },
      { label: 'Saved searches, automated alerts & advanced pipeline', free: false, premium: true },
      { label: 'Downloadable investment research reports', free: false, premium: true },
    ],
  },
  vc: {
    accountType: 'vc',
    title: 'Venture Capitalist (VC) Plans',
    subtitle: 'Source equity startups free; upgrade for cross-stage comparisons, saved searches, and deal analytics.',
    freePricePlaceholder: '৳0 / month',
    premiumPricePlaceholder: 'Pricing TBD (Editable Config)',
    features: [
      { label: 'VC profile & equity stage preferences', free: true, premium: true },
      { label: 'Browse equity opportunities & shared portfolios', free: true, premium: true },
      { label: 'Basic preference-based matching', free: true, premium: true },
      { label: 'Shortlist startups, send inquiries & basic deal pipeline', free: true, premium: true },
      { label: 'Basic notifications', free: true, premium: true },
      { label: 'Advanced startup discovery filters & broader deal flow', free: false, premium: true },
      { label: 'Detailed startup analytics & cross-stage comparison', free: false, premium: true },
      { label: 'Advanced deal tracking, saved searches & alerts', free: false, premium: true },
      { label: 'Downloadable investment research reports', free: false, premium: true },
    ],
  },
};

export function computeCompatibilityMatch(params: {
  targetFinancingKind: FinancingKind;
  targetCategoryOrStage: string;
  targetSector: string;
  targetAmount: number;
  targetLocation: string;
  targetStage: string;
  providerKind: FinancingKind;
  providerCategories: string[];
  providerSectors: string[];
  providerMin: number;
  providerMax: number;
  providerLocations: string[];
  providerStages?: string[];
}): { compatible: boolean; scorePct: number; reasons: string[] } {
  // 1. Strict Debt vs Equity separation — never mix incompatible financing types
  if (params.targetFinancingKind !== params.providerKind) {
    return { compatible: false, scorePct: 0, reasons: ['Incompatible financing type (Debt vs Equity)'] };
  }

  let score = 30;
  const reasons: string[] = [
    params.providerKind === 'debt' ? 'Debt financing match' : 'Equity investment match',
  ];

  if (params.providerCategories.includes(params.targetCategoryOrStage)) {
    score += 25;
    reasons.push(`Matches ${params.targetCategoryOrStage}`);
  }
  if (params.providerSectors.includes(params.targetSector)) {
    score += 20;
    reasons.push(`Sector: ${params.targetSector}`);
  }
  if (params.targetAmount >= params.providerMin && params.targetAmount <= params.providerMax) {
    score += 15;
    reasons.push('Amount within range');
  }
  if (params.providerLocations.includes(params.targetLocation)) {
    score += 10;
    reasons.push(`Location: ${params.targetLocation}`);
  }
  if (params.providerStages && params.providerStages.includes(params.targetStage)) {
    score = Math.min(100, score + 5);
  }

  return { compatible: true, scorePct: Math.min(100, score), reasons };
}

/* ==========================================================================
   Dedicated Microloans Module Data & Types
   ========================================================================== */
export type MicroloanApp = {
  id: string;
  loanRef: string;
  businessName: string;
  purpose: 'Inventory Restock' | 'Seasonal Peak' | 'Working Capital' | 'Equipment Purchase';
  amount: number;
  tenureMonths: number;
  frequency: 'Weekly' | 'Monthly';
  submittedAt: string;
  status: 'Under Review' | 'Offer Received' | 'Active' | 'Completed' | 'Declined';
  notes: string;
  linkedDocId?: string;
  offer?: {
    lenderName: string;
    ratePct: number;
    tenureMonths: number;
    frequency: 'Weekly' | 'Monthly';
    installmentAmount: number;
    totalPayable: number;
    termsNote: string;
  };
  installmentsPaid: number;
  totalInstallments: number;
};

export const initialMicroloans: MicroloanApp[] = [
  {
    id: 'ml-1',
    loanRef: 'ML-2026-041',
    businessName: 'Maya Boutique',
    purpose: 'Seasonal Peak',
    amount: 75000,
    tenureMonths: 6,
    frequency: 'Monthly',
    submittedAt: 'Nov 25, 2026',
    status: 'Active',
    notes: 'Winter Panjabi & Cotton Saree restock ahead of December retail demand.',
    linkedDocId: 'doc-1',
    offer: {
      lenderName: 'Grameen SME Micro-Credit Desk',
      ratePct: 8.5,
      tenureMonths: 6,
      frequency: 'Monthly',
      installmentAmount: 13563,
      totalPayable: 81375,
      termsNote: 'Zero collateral micro-working-capital facility with flexible digital repayment.',
    },
    installmentsPaid: 2,
    totalInstallments: 6,
  },
  {
    id: 'ml-2',
    loanRef: 'ML-2026-049',
    businessName: 'Maya Boutique',
    purpose: 'Inventory Restock',
    amount: 45000,
    tenureMonths: 3,
    frequency: 'Weekly',
    submittedAt: 'Dec 01, 2026',
    status: 'Offer Received',
    notes: 'Short-cycle silk dupatta and accessory batch replenishment.',
    linkedDocId: 'doc-2',
    offer: {
      lenderName: 'Padma SME Growth Fund',
      ratePct: 7.0,
      tenureMonths: 3,
      frequency: 'Weekly',
      installmentAmount: 4013,
      totalPayable: 48150,
      termsNote: '12 weekly installments backed by verified bKash merchant inflows.',
    },
    installmentsPaid: 0,
    totalInstallments: 12,
  },
];
