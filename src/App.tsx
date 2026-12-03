import { lazy, Suspense, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';
import SiteNav from './components/layout/SiteNav';
const EntryModal = lazy(() => import('./components/EntryModal'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const LedgerPage = lazy(() => import('./pages/LedgerPage'));
const InventoryPage = lazy(() => import('./pages/InventoryPage'));
const DuesPage = lazy(() => import('./pages/DuesPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
const CapitalPage = lazy(() => import('./pages/CapitalPage'));
const DocumentsPage = lazy(() => import('./pages/DocumentsPage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const SubscriptionPage = lazy(() => import('./pages/SubscriptionPage'));
const InvoiceFinancingPage = lazy(() => import('./pages/InvoiceFinancingPage'));
const MicroloansPage = lazy(() => import('./pages/MicroloansPage'));
const CreditPage = lazy(() => import('./pages/CreditPage'));
import { useMotionEffects } from './hooks/useMotionEffects';
import { AvenorProvider, useAvenor, type UserProfile } from './context/AvenorStore';

export type { UserProfile };

function AppShell() {
  useMotionEffects();
  const {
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
    payables,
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
    toast,
    notify,
    recordDuePayment,
    recordPayablePayment,
  } = useAvenor();

  const [modal, setModal] = useState<'sale' | 'expense' | 'purchase' | ''>('');
  const location = useLocation();

  if (location.pathname === '/') {
    return (
      <div className="public-shell">
        <div className="page-scroll-progress" aria-hidden="true" />
        <div className="route-transition" key={location.pathname}>
          <Suspense fallback={<div className="grid min-h-[50vh] place-items-center text-sm text-[#738178]">Loading…</div>}>
            <LandingPage language={language} />
          </Suspense>
        </div>
        {toast && <div className="toast"><Check size={16} />{toast}</div>}
      </div>
    );
  }

  return (
    <div className="app-shell" lang={language}>
      <div className="page-scroll-progress" aria-hidden="true" />
      <main className="main-area">
        <SiteNav
          workspace
          language={language}
          user={user}
          onSignIn={signIn}
          onSignOut={signOut}
          notifications={notifications}
          markAllNotificationsRead={markAllNotificationsRead}
          markNotificationRead={markNotificationRead}
        />
        <div className="page-wrap">
          <div className="route-transition" key={location.pathname}>
            <Suspense fallback={<div className="grid min-h-[40vh] place-items-center text-sm text-[#738178]">Loading…</div>}>
              <Routes location={location}>
                <Route
                  path="/app"
                  element={
                    <DashboardPage
                      language={language}
                      setLanguage={setLanguage}
                      setModal={setModal}
                      notify={notify}
                      range={range}
                      setRange={setRange}
                      sales={sales}
                      dues={dues}
                      payables={payables}
                      recordDuePayment={recordDuePayment}
                    />
                  }
                />
                <Route
                  path="/ledger"
                  element={
                    <LedgerPage
                      language={language}
                      setModal={setModal}
                      sales={sales}
                      setSales={setSales}
                      range={range}
                      setRange={setRange}
                    />
                  }
                />
                <Route path="/expenses" element={<Navigate to="/ledger?tab=expenses" replace />} />
                <Route
                  path="/inventory"
                  element={
                    <InventoryPage
                      language={language}
                      items={items}
                      add={(item) => {
                        setItems((current) => [item, ...current]);
                        notify(language === 'bn' ? 'পণ্য ইনভেন্টরিতে যোগ করা হয়েছে।' : 'Product added to inventory.');
                      }}
                      update={(product, previousName) => {
                        setItems((current) =>
                          current.map((item) => (item.name === (previousName || product.name) ? product : item)),
                        );
                        notify(language === 'bn' ? 'পণ্যের তথ্য হালনাগাদ হয়েছে।' : 'Product details updated.');
                      }}
                      adjust={(name, quantity, action, note) => {
                        setItems((current) =>
                          current.map((item) =>
                            item.name === name
                              ? { ...item, qty: Math.max(0, item.qty + (action === 'Stock in' ? quantity : -quantity)) }
                              : item,
                          ),
                        );
                        setStockMovements((current) => ({
                          ...current,
                          [name]: [
                            {
                              action,
                              qty: quantity,
                              date: new Intl.DateTimeFormat(language === 'bn' ? 'bn-BD' : 'en-BD', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              }).format(new Date()),
                              note,
                            },
                            ...(current[name] || []),
                          ],
                        }));
                        notify(
                          language === 'bn'
                            ? action === 'Stock in'
                              ? 'মজুত যোগ করা হয়েছে।'
                              : 'মজুত কমানো হয়েছে।'
                            : `${action} recorded for ${name}.`,
                        );
                      }}
                      movements={stockMovements}
                    />
                  }
                />
                <Route path="/credit" element={<CreditPage />} />
                <Route path="/microloans" element={<MicroloansPage />} />
                <Route
                  path="/dues"
                  element={
                    <DuesPage
                      dues={dues}
                      payables={payables}
                      notify={notify}
                      recordPayment={recordDuePayment}
                      recordPayablePayment={recordPayablePayment}
                    />
                  }
                />
                <Route path="/documents" element={<DocumentsPage language={language} documents={documents} setDocuments={setDocuments} onCreateTransactionFromDoc={(tx) => setSales((current) => [tx, ...current])} notify={notify} fundingApps={fundingApps} setFundingApps={setFundingApps} />} />
                <Route path="/portfolio" element={<Navigate to="/profile?tab=portfolio" replace />} />
                <Route path="/invoice-financing" element={<InvoiceFinancingPage />} />
                <Route
                  path="/capital"
                  element={
                    <CapitalPage
                      language={language}
                      roleMode={roleMode}
                      setRoleMode={setRoleMode}
                      smes={marketplaceSmes}
                      requests={connectionRequests}
                      setRequests={setConnectionRequests}
                      messages={investorMessages}
                      setMessages={setInvestorMessages}
                      invoiceApps={invoiceApps}
                      setInvoiceApps={setInvoiceApps}
                      dues={dues}
                      documents={documents}
                      notify={notify}
                    />
                  }
                />
                <Route path="/onboarding" element={<OnboardingPage />} />
                <Route path="/subscription" element={<SubscriptionPage />} />
                <Route path="/voice" element={<Navigate to="/app#voice-ledger" replace />} />
                <Route
                  path="/profile"
                  element={
                    <ProfilePage
                      notify={notify}
                      language={language}
                      setLanguage={setLanguage}
                      user={user}
                      updateUser={updateUser}
                      onSignIn={signIn}
                      onSignOut={signOut}
                      transactions={sales}
                      items={items}
                      dues={dues}
                      payables={payables}
                      documents={documents}
                      shareLinks={shareLinks}
                      setShareLinks={setShareLinks}
                      accessLogs={accessLogs}
                      setAccessLogs={setAccessLogs}
                    />
                  }
                />
                <Route path="*" element={<Navigate to="/app" replace />} />
              </Routes>
            </Suspense>
          </div>
        </div>
      </main>
      {modal && (
        <Suspense fallback={null}>
          <EntryModal
            kind={modal}
            language={language}
            products={items}
            documents={documents}
            close={() => setModal('')}
            save={(title, amount, person, paymentMethod, extra) => {
              const createdAt = new Date();
              const dateKey = [
                createdAt.getFullYear(),
                String(createdAt.getMonth() + 1).padStart(2, '0'),
                String(createdAt.getDate()).padStart(2, '0'),
              ].join('-');
              const date = new Intl.DateTimeFormat('en-BD', { dateStyle: 'medium', timeStyle: 'short' }).format(createdAt);
              const txType = extra?.typeOverride || modal;
              if (extra?.productName && extra.productQty) {
                const delta = txType === 'sale' ? -extra.productQty : extra.productQty;
                setItems((current) =>
                  current.map((item) =>
                    item.name === extra.productName ? { ...item, qty: Math.max(0, item.qty + delta) } : item,
                  ),
                );
                setStockMovements((current) => ({
                  ...current,
                  [extra.productName!]: [
                    {
                      action: txType === 'sale' ? 'Stock out' : 'Stock in',
                      qty: extra.productQty!,
                      date,
                      note: `Linked to ${txType}: ${title}`,
                    },
                    ...(current[extra.productName!] || []),
                  ],
                }));
              }
              setSales((current) => [
                {
                  id: 'txn-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
                  title,
                  person,
                  date,
                  dateKey,
                  amount,
                  type: txType,
                  paymentMethod,
                  category: extra?.category,
                  invoiceNo: extra?.invoiceNo,
                  linkedDocId: extra?.linkedDocId,
                  verificationStatus: extra?.linkedDocId ? 'document-supported' : 'user-submitted',
                  auditTrail: [{ at: date, action: 'Created', note: extra?.linkedDocId ? 'Attached Vault document' : 'Manual entry' }],
                },
                ...current,
              ]);
              setModal('');
              notify(`${txType === 'sale' ? 'Sale' : txType === 'purchase' ? 'Purchase' : 'Expense'} saved successfully.`);
            }}
          />
        </Suspense>
      )}
      {toast && <div className="toast"><Check size={16} />{toast}</div>}
    </div>
  );
}

export default function App() {
  return (
    <AvenorProvider>
      <AppShell />
    </AvenorProvider>
  );
}
