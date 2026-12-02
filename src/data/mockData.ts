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
  amount: number;
  dueDate: string;
  submittedAt: string;
  status: 'Draft' | 'Under Review' | 'Offer Received' | 'Disbursed' | 'Settled';
  buyerConfirmed: boolean;
  deliveryMatched: boolean;
  duplicateFlag: boolean;
  linkedDocId?: string;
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
