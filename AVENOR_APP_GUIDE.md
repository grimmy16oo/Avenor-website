# Avenor App Guide

**What the app currently does and how its main workflows work**  
Reviewed: 3 December 2026

## In short

Avenor is a browser-based SME bookkeeping and business-readiness prototype for Bangladesh. It brings transaction entry, inventory, customer dues and supplier bills, document organization, funding-readiness guidance, SME portfolio sharing, and investor or invoice-financing demo workflows into one interface.

The app runs on the frontend. Most working changes update a shared React store and persist in the current browser's `localStorage`. There is no connected backend service in the current implementation. Seeded records make the interface usable immediately, and several integrations are represented by simulated interactions. This is not a lending decision system: it does not calculate credit scores or approve credit.

## Pages and where to find them

| Page | Route | What it does |
|---|---|---|
| Landing page | `/` | Public introduction to Avenor and the entry point to the workspace. |
| Home | `/app` | Business snapshot, recorded-activity P&L, customer dues, quick actions, recent activity, and the Voice Ledger section. |
| Transactions | `/ledger` | Create, search, filter, review, edit, delete, export, and change the verification tier of ledger entries. Sales, purchases, and expenses are supported. |
| Inventory | `/inventory` | Manage products and stock, view cost and selling prices, adjust quantities, and review stock-movement history. |
| Receivables and payables | `/dues` | Review customer balances and supplier bills, prepare WhatsApp reminders, record customer payments, and settle supplier bills. |
| Documents | `/documents` | Store document records, inspect sample extracted fields, mark documents confirmed, link a document-supported transaction, and review funding-document completeness. |
| SME Profile | `/profile?tab=portfolio` | Compile a portfolio view from business records, choose visible sections and documents, create or revoke time-limited share links, and review access history. |
| Profile | `/profile` | View or edit account and business details, see a business snapshot, change language, and manage profile preferences. |
| Capital | `/capital` | Browse the seeded SME marketplace, switch between SME-owner and partner demo views, manage requests and messages, and stage invoice-financing workflows. |

The old `/credit` route redirects to Documents. `/portfolio` redirects to the SME Profile tab. `/invoice-financing` opens the Invoice Financing tab in Capital. `/voice` redirects to the Voice Ledger section on Home. The navigation bar links to Home, Transactions, Inventory, Document, and Capital; Dues is reachable from Home and its own route, while Profile and SME Profile are available from the profile menu.

## How information moves through the app

```text
Transaction entry ──> Shared transaction store ──> Home, Transactions, SME Profile
        │
        └── product and quantity selected ──> Inventory quantity and movement history

Document upload ──> Document Vault record ──> Human review/confirmation
                                              └── optional ledger entry

Business records + selected documents/sections ──> SME Profile preview and share-link workflow

Capital requests, messages, and invoice applications ──> Local workflow state
```

The shared state is provided by `AvenorStore`. Transactions, products, stock movements, receivables, payables, documents, share links, access logs, connection requests, messages, invoice applications, funding-application tracker entries, notifications, profile details, language, and the Capital demo role are persisted under separate `avenor-*` browser storage keys. Some temporary interface state, such as date-range selections, modal state, and the Profile notification preference toggle, is held only while the page is open.

The store begins with preloaded sample records such as Maya Boutique, Rahim Store, and Islampur Textiles. These records are part of the current prototype experience; they are not fetched from a live business account.

## Main workflows

### Record business activity

From Home or Transactions, open the sale, purchase, or expense form. Enter a description, BDT amount, customer/payee, and payment method. The saved transaction appears in the shared ledger and can be viewed, edited, deleted, or exported. Editing adds an entry to its local audit trail.

If a catalog product and quantity are selected in the entry form, the app updates that product's stock and records a stock movement. A transaction can also reference a document already in the vault; that entry is marked Document-Supported. Otherwise, a manual transaction starts as User-Submitted.

The Ledger detail view provides demo controls to mark a transaction as Externally-Matched or Counterparty-Confirmed. These update the local status and audit trail; they do not contact a bank, MFS provider, buyer, or supplier.

### Track money owed

Receivables shows customer balances. Recording a payment adds a sale-type payment record and reduces or removes the related customer balance. Payables shows supplier bills; settling one adds a purchase record and removes the bill from the active list. WhatsApp reminders open a prefilled message link; Avenor does not send the message itself.

### Organize documents and prepare a funding file

Choose a category and upload a PDF or image, or use the sample e-TIN action. The app creates a vault record with a filename, category, tags, and example OCR fields. The OCR review lets the user confirm the fields; where an extracted amount exists, the user can also create a ledger entry linked to that document.

The Funding-Readiness Assistant compares the selected funding option's required document categories with the categories present in the vault. It explains why missing categories matter and how to obtain the documents. Its percentage is a document-category completeness measure; it is not a credit score, eligibility result, or approval.

### Share the SME Profile

The SME Profile assembles profile details, transaction summaries, inventory, receivables/payables, and selected vault documents from shared app state. The owner can choose portfolio sections and documents, generate a link with an expiry period, preview the allowed content, and revoke the link. Link access is logged in browser storage.

### Explore Capital workflows

Capital has two module tabs: Investor Marketplace and Invoice Financing. Its **Demo view** switch changes the interface between SME owner and financing partner. Requests, messages, buyer-confirmation toggles, partner offers, and invoice lifecycle updates are written to local state so both sides can be demonstrated.

The interface supports discovery and workflow demonstrations. It does not issue securities, transmit a real financing application, obtain buyer confirmation, disburse funds, or settle financing with a partner.

## What is connected and what is simulated

| Area | Current behavior |
|---|---|
| Shared business state | React Context connects many pages and saves most business records in the browser's `localStorage`. |
| Transactions and inventory | Entries and explicit stock adjustments update local records. Product stock changes from transaction entry only when a product and quantity are supplied. |
| Verification | Status changes and audit entries are local user-triggered demo actions. No external reconciliation is connected. |
| Document upload | The file's name and type are recorded; the file contents are not uploaded to a server or stored as a retrievable document. |
| OCR and extraction | Current extraction values and text are generated as sample data in the frontend. There is no live OCR or AI service. |
| Funding readiness | Checklist completion is based on document categories present in the vault. It does not evaluate creditworthiness. |
| Portfolio sharing | Permissions, tokens, expiry checks, preview, revocation, and access logs work against the current browser's stored state. They are not server-enforced access controls; a link will not provide shared data on a different browser or device. |
| Capital marketplace | Marketplace businesses and counterparties are seeded in the app. Requests, messages, offers, and lifecycle changes are local demonstrations, not connected partner communications. |
| Sign-in and profile | The sign-in form updates local profile state using a name and email. It is not authenticated identity or account security. |
| Notifications | The header panel displays seeded notifications and supports marking them read. App events are not yet consistently generating notifications automatically. |
| Voice Ledger | The current microphone control changes its visual recording state and shows a draft-style view. It does not transcribe speech or save a transaction from audio. |
| Dashboard figures | P&L totals use ledger transactions and selected period. The cash-flow chart and its net-flow figure use a separate static sample series. Some headline balance/sales/expense figures are also fixed sample values. |

## Credit and funding readiness

There is no active standalone Credit page. `/credit` now redirects to Documents, where the funding-document checklist lives. Customer credit in the sense of unpaid customer balances remains available under Receivables in Dues. Supplier balances remain under Payables.

The current product positioning is funding readiness through organized documents and recorded business activity. Automated credit assessment, credit scoring, and credit approval are not part of the active app.

## Technology and code map

- **Application shell and routes:** `src/App.tsx`
- **Shared client-side state and persistence:** `src/context/AvenorStore.tsx`
- **Seed records and business data types:** `src/data/mockData.ts`
- **Home dashboard and embedded Voice Ledger:** `src/pages/DashboardPage.tsx`, `src/pages/VoicePage.tsx`
- **Transaction entry form:** `src/components/EntryModal.tsx`
- **Transactions:** `src/pages/LedgerPage.tsx`
- **Inventory:** `src/pages/InventoryPage.tsx`
- **Receivables and payables:** `src/pages/DuesPage.tsx`
- **Documents and funding checklist:** `src/pages/DocumentsPage.tsx`
- **Profile and SME Portfolio:** `src/pages/ProfilePage.tsx`, `src/pages/PortfolioPage.tsx`
- **Investor and invoice-financing workflows:** `src/pages/CapitalPage.tsx`
- **Navigation and notification panel:** `src/components/layout/SiteNav.tsx`

The frontend uses React, TypeScript, Vite, React Router, and the existing Avenor CSS/Tailwind styling. The production build is generated by `npm run build`.
