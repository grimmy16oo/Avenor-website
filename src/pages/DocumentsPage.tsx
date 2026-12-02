import { useMemo, useRef, useState, type ChangeEvent, type Dispatch, type SetStateAction } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronRight,
  Eye,
  FileCheck2,
  FileSearch,
  FileText,
  HelpCircle,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import {
  BDT,
  fundingOpportunities,
  type DocumentCategory,
  type Transaction,
  type VaultDocument,
} from '../data/mockData';
import { Heading } from '../components/ui/shared';
import type { FundingApplicationRecord } from '../context/AvenorStore';

type Props = {
  language: 'bn' | 'en';
  documents: VaultDocument[];
  setDocuments: Dispatch<SetStateAction<VaultDocument[]>>;
  onCreateTransactionFromDoc: (tx: Transaction) => void;
  notify: (msg: string) => void;
  fundingApps: FundingApplicationRecord[];
  setFundingApps: Dispatch<SetStateAction<FundingApplicationRecord[]>>;
  embedded?: boolean;
};

const categories: ('All' | DocumentCategory)[] = [
  'All',
  'Trade Licence & Registration',
  'Tax & Financial',
  'Bank / MFS Statement',
  'Invoice & Receipt',
  'Supplier & Customer',
];

const acquisitionGuides: Record<
  DocumentCategory,
  { why: string; how: string; bnWhy: string; bnHow: string }
> = {
  'Trade Licence & Registration': {
    why: 'Confirms legal business existence, ownership, and municipal operating authorization.',
    how: 'Apply or renew online via your City Corporation (DNCC/DSCC) e-Trade Licence portal or local Pourashava office with NID and shop lease.',
    bnWhy: 'ব্যবসার বৈধ নিবন্ধন এবং পরিচালনার অনুমতি নিশ্চিত করে।',
    bnHow: 'সিটি কর্পোরেশনের ই-ট্রেড লাইসেন্স পোর্টাল বা পৌরসভা অফিস থেকে এনআইডি ও ভাড়ার চুক্তিপত্রসহ আবেদন করুন।',
  },
  'Tax & Financial': {
    why: 'Demonstrates tax compliance (e-TIN / PSR) required by Bangladeshi banks and institutional investors.',
    how: 'Download your e-TIN certificate free from the NBR portal (incometax.gov.bd) and upload your latest Return Acknowledgement.',
    bnWhy: 'ব্যাংক ও প্রাতিষ্ঠানিক বিনিয়োগকারীদের জন্য কর পরিপালন প্রমাণ করে।',
    bnHow: 'এনবিআর পোর্টাল (incometax.gov.bd) থেকে বিনামূল্যে ই-টিআইএন ও রিটার্ন রসিদ ডাউনলোড করুন।',
  },
  'Bank / MFS Statement': {
    why: 'Provides third-party verification of monthly cash inflows, merchant settlements, and liquidity.',
    how: 'Export the last 6 months PDF statement from your bank app or bKash/Nagad Merchant Portal.',
    bnWhy: 'মাসিক নগদ প্রবাহ ও লেনদেনের তৃতীয় পক্ষের প্রমাণ দেয়।',
    bnHow: 'ব্যাংক অ্যাপ বা বিকাশ/নগদ মার্চেন্ট পোর্টাল থেকে ৬ মাসের PDF স্টেটমেন্ট ডাউনলোড করুন।',
  },
  'Invoice & Receipt': {
    why: 'Links ledger entries to physical/digital purchase and sales evidence, raising record verification tier.',
    how: 'Upload supplier bills, sales memos, or POS receipts; Avenor OCR extracts invoice numbers and amounts automatically.',
    bnWhy: 'খাতার লেনদেনকে প্রমাণিত বিল ও রসিদের সাথে যুক্ত করে।',
    bnHow: 'সরবরাহকারীর বিল বা বিক্রির মেমো আপলোড করুন; ওসিআর স্বয়ংক্রিয়ভাবে তথ্য সংগ্রহ করবে।',
  },
  'Supplier & Customer': {
    why: 'Validates B2B receivables and delivery fulfillment for invoice financing.',
    how: 'Upload signed delivery challans or buyer purchase orders.',
    bnWhy: 'ইনভয়েস ফাইন্যান্সিংয়ের জন্য ক্রেতার ডেলিভারি নিশ্চিত করে।',
    bnHow: 'স্বাক্ষরিত ডেলিভারি চালান বা ক্রয় আদেশ আপলোড করুন।',
  },
};

export default function DocumentsPage({
  language,
  documents,
  setDocuments,
  onCreateTransactionFromDoc,
  notify,
  fundingApps,
  setFundingApps,
  embedded = false,
}: Props) {
  const bn = language === 'bn';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [categoryFilter, setCategoryFilter] = useState<'All' | DocumentCategory>('All');
  const [query, setQuery] = useState('');
  const [selectedOppId, setSelectedOppId] = useState(fundingOpportunities[0].id);
  const [activeDoc, setActiveDoc] = useState<VaultDocument | null>(null);
  const [uploadCategory, setUploadCategory] = useState<DocumentCategory>('Invoice & Receipt');

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((doc) => {
      if (categoryFilter !== 'All' && doc.category !== categoryFilter) return false;
      if (!q) return true;
      return [
        doc.title,
        doc.fileName,
        doc.category,
        doc.ocrText,
        doc.tags.join(' '),
        doc.extractedFields.counterparty || '',
        doc.extractedFields.invoiceNo || '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [documents, categoryFilter, query]);

  const confirmedCount = documents.filter((d) => d.ocrStatus === 'Confirmed').length;
  const duplicateCount = documents.filter((d) => d.validationStatus === 'Duplicate Flag').length;
  const selectedOpp = fundingOpportunities.find((o) => o.id === selectedOppId) || fundingOpportunities[0];
  const presentCategories = new Set(documents.map((d) => d.category));
  const missingCategories = selectedOpp.requiredDocCategories.filter((c) => !presentCategories.has(c));
  const readinessForOpp = Math.round(
    ((selectedOpp.requiredDocCategories.length - missingCategories.length) /
      selectedOpp.requiredDocCategories.length) *
      100,
  );

  const simulateOcrUpload = (fileName: string, fileType: VaultDocument['fileType'], category: DocumentCategory) => {
    const lower = fileName.toLowerCase();
    const existingDocument = documents.find(
      (d) =>
        d.fileName.toLowerCase() === lower ||
        (lower.includes('8841') && d.extractedFields.invoiceNo === 'SUP-8841'),
    );
    if (existingDocument) {
      setActiveDoc(existingDocument);
      notify(bn ? 'à¦à¦‡ à¦¨à¦¥à¦¿à¦Ÿà¦¿ à¦†à¦—à§‡à¦‡ à¦­à¦¾à¦²à§à¦Ÿà§‡ à¦†à¦›à§‡à¥¤' : 'This document is already in the vault. Opened the existing record.');
      return;
    }
    const sampleAmount = category === 'Invoice & Receipt' ? 9400 : category === 'Bank / MFS Statement' ? 86000 : undefined;
    const invoiceNo =
      category === 'Invoice & Receipt'
        ? lower.includes('8841')
          ? 'SUP-8841'
          : `INV-${Math.floor(1000 + Math.random() * 9000)}`
        : undefined;

    const newDoc: VaultDocument = {
      id: 'doc-' + Date.now().toString(36),
      title: fileName.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
      fileName,
      fileType,
      category,
      tags: [category.split(' ')[0], 'OCR Processed'],
      uploadedAt: 'Just now',
      languageDetected: 'Bangla & English',
      ocrStatus: 'Extracted',
      ocrText: `Document recognized (${fileName}) · Type: ${category}${invoiceNo ? ` · Reference: ${invoiceNo}` : ''}${sampleAmount ? ` · Amount: ${BDT(sampleAmount)}` : ''}`,
      extractedFields: {
        docType: category,
        date: new Date().toISOString().slice(0, 10),
        amount: sampleAmount,
        invoiceNo,
        counterparty: category === 'Tax & Financial' ? 'National Board of Revenue (NBR)' : 'Verified Counterparty',
      },
      duplicateOf: undefined,
      validationStatus: 'Needs Review',
      sharedWithInvestors: false,
    };

    setDocuments((prev) => [newDoc, ...prev]);
    setActiveDoc(newDoc);
    notify('Document saved. A sample Bangla/English extraction is ready for review.');
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    const fileType: VaultDocument['fileType'] = ext === 'pdf' ? 'PDF' : 'Image';
    simulateOcrUpload(file.name, fileType, uploadCategory);
    e.target.value = '';
  };

  const confirmOcrDoc = (doc: VaultDocument, alsoCreateLedger: boolean) => {
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === doc.id
          ? {
              ...d,
              ocrStatus: 'Confirmed',
              validationStatus: d.duplicateOf ? 'Duplicate Flag' : 'Valid',
            }
          : d,
      ),
    );
    if (alsoCreateLedger && doc.extractedFields.amount) {
      const now = new Date();
      onCreateTransactionFromDoc({
        id: 'txn-' + Date.now().toString(36),
        title: doc.title,
        person: doc.extractedFields.counterparty || 'Counterparty',
        date: new Intl.DateTimeFormat('en-BD', { dateStyle: 'medium', timeStyle: 'short' }).format(now),
        dateKey: doc.extractedFields.date || now.toISOString().slice(0, 10),
        amount: doc.extractedFields.amount,
        type: doc.category === 'Invoice & Receipt' ? 'purchase' : 'sale',
        paymentMethod: 'Bank',
        category: doc.category,
        invoiceNo: doc.extractedFields.invoiceNo,
        linkedDocId: doc.id,
        verificationStatus: 'document-supported',
        auditTrail: [
          { at: 'Just now', action: 'Created from OCR', note: `Confirmed from ${doc.fileName}` },
        ],
      });
    }
    setActiveDoc((prev) =>
      prev && prev.id === doc.id ? { ...prev, ocrStatus: 'Confirmed', validationStatus: 'Valid' } : prev,
    );
    notify(
      alsoCreateLedger
        ? bn
          ? 'OCR নিশ্চিত হয়েছে এবং লেনদেন খাতায় যোগ হয়েছে।'
          : 'OCR confirmed & linked transaction added to Ledger.'
        : bn
          ? 'নথির তথ্য নিশ্চিত করা হয়েছে।'
          : 'Document fields confirmed.',
    );
  };

  const toggleShare = (docId: string) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, sharedWithInvestors: !d.sharedWithInvestors } : d)),
    );
  };

  return (
    <div className={`vault-page${embedded ? ' embedded-readiness' : ''}`}>
      <Heading
        eyebrow={bn ? 'স্মার্ট ডকুমেন্ট ভল্ট' : 'SMART DOCUMENT MANAGEMENT'}
        title={bn ? 'ডকুমেন্টস' : 'Documents'}
        sub={
          bn
            ? 'ব্যবসায়িক কাগজপত্র সংরক্ষণ করুন, বাংলা/ইংরেজি তথ্য উদ্ধার করুন এবং তহবিলের প্রস্তুতি জানুন।'
            : 'Build a verified SME record, review Bangla & English document extractions, and close funding document gaps.'
        }
        action={
          <div className="vault-upload-controls">
            <select
              aria-label="Document category for upload"
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value as DocumentCategory)}
              className="vault-cat-select"
            >
              {categories
                .filter((c): c is DocumentCategory => c !== 'All')
                .map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
            </select>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,image/*"
              hidden
              onChange={handleFileChange}
            />
            <button type="button" className="btn btn-primary" onClick={() => fileInputRef.current?.click()}>
              <Upload size={15} /> {bn ? 'নথি আপলোড' : 'Upload document'}
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => simulateOcrUpload('nbr-etin-certificate-2026.pdf', 'PDF', 'Tax & Financial')}
            >
              <Sparkles size={15} /> {bn ? 'ডেমো e-TIN যোগ' : 'Sample e-TIN OCR'}
            </button>
          </div>
        }
      />

      <div className="vault-summary-cards">
        <article className="vault-summary-card vault-summary-sand">
          <span className="vault-summary-index">01</span>
          <h2>{bn ? 'সংরক্ষিত নথি' : 'Stored documents'}</h2>
          <strong className="vault-summary-value">{documents.length}</strong>
          <p className="vault-summary-note">{documents.filter((d) => d.sharedWithInvestors).length} {bn ? 'টি নিরাপদ ভল্টে শেয়ার করা' : 'shared in encrypted vault'}</p>
          <div className="vault-summary-art"><FileText aria-hidden="true" /><span className="folder-back" /><span className="folder-front" /><span className="folder-seal"><ShieldCheck /></span></div>
        </article>
        <article className="vault-summary-card vault-summary-sage">
          <span className="vault-summary-index">02</span>
          <h2>{bn ? 'নিশ্চিত OCR' : 'OCR confirmed'}</h2>
          <strong className="vault-summary-value">{confirmedCount}<small>/{documents.length}</small></strong>
          <p className="vault-summary-note">↗ {bn ? 'বাংলা ও ইংরেজি · ব্যবহারকারী-নিশ্চিত তথ্য' : 'Bangla & EN · human-confirmed fields'}</p>
          <div className="vault-summary-art"><FileCheck2 aria-hidden="true" /><span className="extract-arrow">→</span><span className="extract-grid"><i /><i /><i /><i /><i /><i /></span></div>
        </article>
        <article className="vault-summary-card vault-summary-blue">
          <span className="vault-summary-index">03</span>
          <h2>{bn ? 'যাচাইয়ের সতর্কতা' : 'Validation flags'}</h2>
          <strong className="vault-summary-value">{duplicateCount}</strong>
          <p className="vault-summary-note">↗ {duplicateCount > 0 ? (bn ? 'ডুপ্লিকেট ও অসঙ্গতি পর্যালোচনা করুন' : 'Review duplicates & inconsistencies') : (bn ? 'সব ঠিক আছে · ডুপ্লিকেট ও তথ্য যাচাই সম্পন্ন' : 'All clean · duplicate & schema checks')}</p>
          <div className="vault-summary-art"><span className="shield-outline"><ShieldCheck aria-hidden="true" /></span></div>
        </article>
      </div>
      {/* 5-Stage OCR Processing Pipeline Strip */}
      <section className="panel pipeline-panel">
        <div className="pipeline-head">
          <div>
            <span className="eyebrow">{bn ? 'এআই প্রক্রিয়াকরণ' : 'SMART PROCESSING PIPELINE'}</span>
            <h3>{bn ? 'অসংগঠিত নথি থেকে কাঠামোবদ্ধ ব্যবসায়িক তথ্য' : 'From raw upload to verified structured records'}</h3>
          </div>
          <span className="pill-soft">Demo extraction · Bangla/EN review · Human confirmation</span>
        </div>
        <div className="pipeline-steps">
          {[
            ['1. Upload', 'PDF, image or scan'],
            ['2. OCR Engine', 'Bangla & English text'],
            ['3. AI Extraction', 'Dates, amounts, invoice #'],
            ['4. Validation', 'Schema & duplicate check'],
            ['5. Vault & Ledger', 'Structured SME database'],
          ].map(([step, desc]) => (
            <div key={step} className="pipeline-step">
              <strong>{step}</strong>
              <small>{desc}</small>
            </div>
          ))}
        </div>
      </section>

      <div className="vault-main-grid">
        {/* Document Repository */}
        <section className="panel vault-repo-panel">
          <div className="vault-toolbar">
            <div className="vault-search">
              <Search size={15} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={bn ? 'নথি, ইনভয়েস নং বা ট্যাগ খুঁজুন...' : 'Search documents, invoice #, counterparty, or OCR text...'}
              />
            </div>
            <div className="vault-pills">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={categoryFilter === cat ? 'active' : ''}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="vault-list">
            {filteredDocs.map((doc) => (
              <article key={doc.id} className="vault-doc-card">
                <div className="vault-doc-top">
                  <div className="vault-doc-icon">
                    <FileSearch size={18} />
                  </div>
                  <div className="vault-doc-meta">
                    <div className="vault-doc-title-row">
                      <strong>{doc.title}</strong>
                      <span className={`doc-status-pill ${doc.validationStatus === 'Duplicate Flag' ? 'warn' : doc.ocrStatus === 'Confirmed' ? 'ok' : 'pending'}`}>
                        {doc.validationStatus === 'Duplicate Flag'
                          ? 'Duplicate Flag'
                          : doc.ocrStatus === 'Confirmed'
                            ? 'OCR Confirmed'
                            : 'Needs Confirmation'}
                      </span>
                    </div>
                    <small>
                      {doc.fileName} · {doc.fileType} · {doc.category} · {doc.languageDetected}
                    </small>
                  </div>
                </div>

                <details className="vault-ocr-disclosure">
                  <summary>View extracted text</summary>
                  <p className="vault-ocr-snippet">{doc.ocrText}</p>
                </details>

                <div className="vault-doc-footer">
                  <div className="vault-tags">
                    {doc.extractedFields.invoiceNo && <span className="tag-chip">#{doc.extractedFields.invoiceNo}</span>}
                    {doc.extractedFields.amount && <span className="tag-chip">{BDT(doc.extractedFields.amount)}</span>}
                    {doc.tags.map((t) => (
                      <span key={t} className="tag-chip muted">{t}</span>
                    ))}
                  </div>
                  <div className="vault-doc-actions">
                    <button
                      type="button"
                      className="btn btn-quiet btn-sm"
                      onClick={() => toggleShare(doc.id)}
                      title="Toggle investor portfolio visibility"
                    >
                      {doc.sharedWithInvestors ? <Unlock size={14} /> : <Lock size={14} />}
                      {doc.sharedWithInvestors ? (bn ? 'শেয়ারকৃত' : 'Shared') : (bn ? 'ব্যক্তিগত' : 'Private')}
                    </button>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setActiveDoc(doc)}>
                      <Eye size={14} /> {bn ? 'OCR দেখুন' : 'Inspect OCR'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
            {filteredDocs.length === 0 && (
              <div className="ledger-empty-state">
                {bn ? 'এই অনুসন্ধানে কোনো নথি পাওয়া যায়নি।' : 'No documents match your search or category filter.'}
              </div>
            )}
          </div>
        </section>

        {/* Funding-Readiness Assistant */}
        <aside className="panel readiness-assistant-panel">
          <div className="assistant-head">
            <span className="eyebrow">{bn ? 'তহবিল প্রস্তুতি সহায়ক' : 'FUNDING-READINESS ASSISTANT'}</span>
            <h3>{bn ? 'কী বাকি আছে ও কীভাবে পাবেন' : 'What is missing, why it matters & how to get it'}</h3>
            <label className="assistant-select-label">
              <span>{bn ? 'তহবিলের ধরন নির্বাচন করুন' : 'Target funding option'}</span>
              <select value={selectedOppId} onChange={(e) => setSelectedOppId(e.target.value)}>
                {fundingOpportunities.map((opp) => (
                  <option key={opp.id} value={opp.id}>
                    {opp.title} ({opp.type})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="readiness-bar-box">
            <div className="readiness-bar-labels">
              <span>{bn ? 'নথির পূর্ণতা' : 'Document completion'}</span>
              <strong>{readinessForOpp}%</strong>
            </div>
            <div className="readiness-track">
              <div className="readiness-fill" style={{ width: `${readinessForOpp}%` }} />
            </div>
          </div>

          <div className="assistant-checklist">
            {selectedOpp.requiredDocCategories.map((cat) => {
              const hasDoc = presentCategories.has(cat);
              const guide = acquisitionGuides[cat];
              return (
                <details key={cat} className={`assistant-item ${hasDoc ? 'done' : 'missing'}`}>
                  <summary className="assistant-item-head">
                    {hasDoc ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                    <strong>{cat}</strong>
                    <span>{hasDoc ? (bn ? 'আছে' : 'Ready') : (bn ? 'বাকি' : 'Missing')}</span>
                    <ChevronRight size={15} className="assistant-chevron" />
                  </summary>
                  <p>
                    <b>{bn ? 'কেন প্রয়োজন:' : 'Why funders need it:'}</b> {bn ? guide.bnWhy : guide.why}
                  </p>
                  {!hasDoc && (
                    <div className="assistant-howto">
                      <p>
                        <HelpCircle size={13} /> <b>{bn ? 'কীভাবে পাবেন:' : 'How to obtain:'}</b>{' '}
                        {bn ? guide.bnHow : guide.how}
                      </p>
                      <button
                        type="button"
                        className="btn btn-quiet btn-sm"
                        onClick={() => {
                          setUploadCategory(cat);
                          fileInputRef.current?.click();
                        }}
                      >
                        <Plus size={13} /> {bn ? 'এখনই আপলোড করুন' : `Upload ${cat}`}
                      </button>
                    </div>
                  )}
                </details>
              );
            })}
          </div>
          <div className="funding-tracker">
            <div className="funding-tracker-head"><h3>Application tracker</h3><button type="button" className="btn btn-quiet btn-sm" onClick={() => {
              if (fundingApps.some((app) => app.opportunityTitle === selectedOpp.title)) {
                notify('This opportunity is already in your tracker.');
                return;
              }
              setFundingApps((current) => [{
                id: 'fapp-' + Date.now().toString(36),
                opportunityTitle: selectedOpp.title,
                provider: selectedOpp.provider,
                amount: 0,
                status: 'Preparing Docs',
                updatedAt: new Intl.DateTimeFormat('en-BD', { dateStyle: 'medium' }).format(new Date()),
              }, ...current]);
              notify('Funding opportunity added to your application tracker.');
            }}>Track this option</button></div>
            <div className="share-links-list">{fundingApps.map((app) => <div className="share-link-item" key={app.id}>
              <strong>{app.opportunityTitle}</strong><small>{app.provider} · {app.status} · Updated {app.updatedAt}</small>
            </div>)}</div>
          </div>
        </aside>
      </div>

      {/* OCR Inspection & Human Confirmation Modal */}
      {activeDoc && createPortal((
        <div className="modal-backdrop" onClick={() => setActiveDoc(null)}>
          <div className="modal-card ocr-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <span className="eyebrow">OCR & AI EXTRACTION REVIEW</span>
                <h2>{activeDoc.title}</h2>
                <p>
                  {activeDoc.fileName} · {activeDoc.languageDetected}
                </p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setActiveDoc(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            {activeDoc.duplicateOf && (
              <div className="integrity-alert">
                <AlertTriangle size={16} />
                <span>Duplicate Warning: {activeDoc.duplicateOf}</span>
              </div>
            )}

            <div className="ocr-box">
              <span className="eyebrow">EXTRACTED TEXT</span>
              <p>{activeDoc.ocrText}</p>
            </div>

            <div className="ocr-fields-grid">
              <div>
                <small>Document Type</small>
                <strong>{activeDoc.extractedFields.docType}</strong>
              </div>
              <div>
                <small>Counterparty</small>
                <strong>{activeDoc.extractedFields.counterparty || '—'}</strong>
              </div>
              <div>
                <small>Invoice / Ref #</small>
                <strong>{activeDoc.extractedFields.invoiceNo || '—'}</strong>
              </div>
              <div>
                <small>Detected Amount</small>
                <strong>{activeDoc.extractedFields.amount ? BDT(activeDoc.extractedFields.amount) : '—'}</strong>
              </div>
            </div>

            <div className="transaction-dialog-buttons">
              <button type="button" className="btn btn-quiet" onClick={() => setActiveDoc(null)}>
                Close
              </button>
              <button type="button" className="btn btn-quiet" onClick={() => confirmOcrDoc(activeDoc, false)}>
                <Check size={15} /> Confirm fields only
              </button>
              {activeDoc.extractedFields.amount && (
                <button type="button" className="btn btn-primary" onClick={() => confirmOcrDoc(activeDoc, true)}>
                  <FileCheck2 size={15} /> Confirm & add to Ledger
                </button>
              )}
            </div>
          </div>
        </div>
      ), document.body)}
    </div>
  );
}
