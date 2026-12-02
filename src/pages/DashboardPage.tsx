import { NavLink } from "react-router-dom";
import { useMemo, useRef } from "react";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Landmark,
  MessageCircle,
  Mic2,
  Package,
  Plus,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { BDT, cashflow, type CustomerDue, type PaymentMethod, type Transaction } from "../data/mockData";
import { Heading, Metric, TransactionTable } from "../components/ui/shared";
import CashFlowChart from "../components/CashFlowChart";

type DashboardProps = {
  language: "bn" | "en";
  setLanguage: (language:"bn"|"en")=>void;
  setModal: (s: "sale" | "expense") => void;
  notify: (s: string) => void;
  range: string;
  setRange: (s: string) => void;
  sales: Transaction[];
  dues: CustomerDue[];
  recordDuePayment: (name:string,amount:number,method?:PaymentMethod)=>void;
};
const overdueDays = (value: string) => Number.parseInt(value, 10) || 0;

export default function Dashboard({
  language,
  setLanguage,
  setModal,
  notify,
  range,
  setRange,
  sales,
  dues,
  recordDuePayment,
}: DashboardProps) {
  const metricsRef = useRef<HTMLDivElement>(null);
  const duesStripRef = useRef<HTMLDivElement>(null);
  const isBangla = language === "bn";
  const dueTotal = dues.reduce((sum, due) => sum + due.amount, 0);
  const sortedDues = useMemo(
    () =>
      [...dues].sort(
        (a, b) => overdueDays(b.since) - overdueDays(a.since),
      ),
    [dues],
  );
  const rangeMultiplier =
    range === "30D" ? 30 / 7 : range === "3M" ? 13 : range === "1Y" ? 52 : 1;
  const netCashFlow = Math.round(
    cashflow.reduce((sum, day) => sum + day.sales - day.expenses, 0) *
      rangeMultiplier,
  );
  const rangeName =
    range === "7D"
      ? isBangla
        ? "৭ দিন"
        : "Nov 21 – Nov 27"
      : range === "30D"
        ? isBangla
          ? "৩০ দিন"
          : "Last 30 days"
        : range === "3M"
          ? isBangla
            ? "৩ মাস"
            : "Last 3 months"
          : isBangla
            ? "১ বছর"
            : "Last year";
  const copy = isBangla
    ? {
        greeting: "শুভ সকাল, মায়া",
        subtitle: "আজ আপনার ব্যবসায় কী ঘটছে",
        recordSale: "বিক্রি লিখুন",
        addExpense: "খরচ যোগ করুন",
        voiceEntry: "ভয়েস এন্ট্রি",
        balance: "উপলব্ধ ব্যালেন্স",
        sales: "আজকের বিক্রি",
        expenses: "আজকের খরচ",
        customerDues: "ক্রেতার বকেয়া",
        supplierPayables: "সরবরাহকারীর দেনা",
        month: "গত মাসের তুলনায়",
        yesterday: "গতকালের তুলনায়",
        outstanding: "বাকি আছে",
        payable: "পরিশোধ করতে হবে",
        rails: "ক্যাশ · bKash · Nagad · ব্যাংক",
        attention: "যেসব বিষয়ে নজর দিন",
        lowStock: "স্টক কম",
        overdue: "মেয়াদ পেরিয়েছে",
        days: "দিন",
        cashFlow: "নগদ প্রবাহ",
        cashFlowSub: "সময়ের সঙ্গে আয় ও খরচ দেখুন",
        netCash: "নিট নগদ প্রবাহ",
        previous: "আগের সময়ের তুলনায়",
        viewReport: "রিপোর্ট দেখুন",
        quickActions: "দ্রুত কাজ",
        booksUp: "হিসাব হালনাগাদ রাখুন",
        sale: "বিক্রি লিখুন",
        saleSub: "খাতায় আয় যোগ করুন",
        expense: "খরচ যোগ করুন",
        expenseSub: "ব্যবসার খরচ লিখুন",
        outstandingDues: "আদায়যোগ্য বকেয়া",
        customersOwe: "যেসব ক্রেতার টাকা বাকি",
        seeAll: "সব দেখুন",
        remind: "WhatsApp রিমাইন্ডার",
        markPaid: "পরিশোধ হয়েছে",
        readiness: "প্রোফাইল প্রস্তুতি",
        readinessSub: "ক্রেডিট ও ট্রাস্ট প্রোফাইল সম্পূর্ণ করুন",
        recent: "সাম্প্রতিক লেনদেন",
        latest: "আপনার সাম্প্রতিক ব্যবসার হিসাব",
        viewTransactions: "সব লেনদেন দেখুন",
        businessFinance: "ব্যবসার হিসাব, আরও সহজে।",
        cashFlowReport: "নগদ প্রবাহের রিপোর্ট প্রস্তুত।",
        paid: " পেমেন্ট পরিশোধ হিসেবে চিহ্নিত হয়েছে।",
        reminderReady: " WhatsApp রিমাইন্ডার প্রস্তুত।",
      }
    : {
        greeting: "Good morning, Maya",
        subtitle: "Here’s what’s happening with your business today.",
        recordSale: "Record sale",
        addExpense: "Add expense",
        voiceEntry: "Voice entry",
        balance: "Available balance",
        sales: "Sales today",
        expenses: "Expenses today",
        customerDues: "Customer dues",
        supplierPayables: "Supplier payables",
        month: "vs. last month",
        yesterday: "vs. yesterday",
        outstanding: "outstanding",
        payable: "to pay",
        rails: "Cash · bKash · Nagad · Bank",
        attention: "Needs attention",
        lowStock: "Low stock",
        overdue: "Overdue",
        days: "days",
        cashFlow: "Cash flow",
        cashFlowSub: "Track your income and expenses over time",
        netCash: "NET CASH FLOW",
        previous: "vs. previous period",
        viewReport: "View report",
        quickActions: "Quick actions",
        booksUp: "Keep your books up to date",
        sale: "Record a sale",
        saleSub: "Add income to your ledger",
        expense: "Add an expense",
        expenseSub: "Track business spending",
        outstandingDues: "Outstanding dues",
        customersOwe: "Customers who owe your business",
        seeAll: "See all",
        remind: "WhatsApp remind",
        markPaid: "Mark paid",
        readiness: "Profile readiness",
        readinessSub: "Continue your Credit & Trust profile",
        recent: "Recent transactions",
        latest: "Your latest business activity",
        viewTransactions: "View all transactions",
        businessFinance: "Business finances, made clearer.",
        cashFlowReport: "Your cash flow report is ready.",
        paid: " marked paid.",
        reminderReady: " WhatsApp reminder prepared.",
      };

  const markPaid = (name: string) => {
    const due=dues.find((item)=>item.name===name);
    if(due) recordDuePayment(name,due.amount,'Cash');
  };
  const scrollDues = (direction:number) => {
    const strip=duesStripRef.current;
    strip?.scrollBy({left:direction*(strip.clientWidth*.64),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  };
  const reminderText = (name: string, amount: number) =>
    isBangla
      ? "আসসালামু আলাইকুম " +
        name +
        ", আপনার " +
        BDT(amount) +
        " টাকা বকেয়া আছে। সুবিধামতো পরিশোধ করবেন।"
      : "Hello " +
        name +
        ", a friendly reminder about your outstanding balance of " +
        BDT(amount) +
        ".";
  return (
    <div className="dashboard-page" lang={language}>
      <div className="welcome-line dashboard-welcome">
        <div className="welcome-copy">
          <div className="eyebrow">THURSDAY, 27 NOVEMBER 2026</div>
          <h1 className="stagger-heading" aria-label={copy.greeting}>
            {copy.greeting} <span className="wave">✦</span>
          </h1>
          <p>{copy.subtitle}</p>
        </div>
        <div className="dashboard-header-actions">
          <div className="language-toggle dashboard-language-toggle" role="group" aria-label="Choose language">
            <button type="button" className={language==="bn"?"selected":""} aria-pressed={language==="bn"} onClick={()=>setLanguage("bn")}>বাংলা</button>
            <button type="button" className={language==="en"?"selected":""} aria-pressed={language==="en"} onClick={()=>setLanguage("en")}>EN</button>
          </div>
        </div>
      </div>

      <div className="dashboard-metrics-wrap">
        <div className="metric-grid dashboard-metrics" ref={metricsRef}>
          <Metric
            title={copy.balance}
            value={BDT(128450)}
            change="12.8%"
            trend="up"
            icon={Wallet}
            hint={copy.month}
            detail={copy.rails}
            image="/assets/card-balance.jpg"
          />
          <Metric
            title={copy.sales}
            value={BDT(18400)}
            change="8.2%"
            trend="up"
            icon={TrendingUp}
            hint={copy.yesterday}
            image="/assets/card-sales.jpg"
          />
          <Metric
            title={copy.expenses}
            value={BDT(4650)}
            change="3.1%"
            trend="down"
            icon={TrendingDown}
            hint={copy.yesterday}
            image="/assets/card-expenses.jpg"
          />
          <Metric
            title={copy.customerDues}
            value={BDT(dueTotal)}
            change={dues.length + (isBangla ? " জন" : " customers")}
            trend="neutral"
            icon={CircleDollarSign}
            hint={copy.outstanding}
            image="/assets/card-dues.jpg"
          />
          <Metric
            title={copy.supplierPayables}
            value={BDT(18600)}
            change={isBangla ? "৪ সরবরাহকারী" : "4 suppliers"}
            trend="neutral"
            icon={Landmark}
            hint={copy.payable}
            image="/assets/card-payables.jpg"
          />
        </div>
        <button
          type="button"
          className="dashboard-metrics-next"
          aria-label="Show next summary card"
          onClick={() =>
            metricsRef.current?.scrollBy({
              left: metricsRef.current.clientWidth * 0.72,
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                .matches
                ? "instant"
                : "smooth",
            })
          }
        >
          <ChevronRight size={22} />
        </button>
      </div>

      <section className="needs-attention" aria-labelledby="attention-title">
        <div className="attention-heading">
          <span className="attention-icon">
            <AlertTriangle size={17} />
          </span>
          <div>
            <h2 id="attention-title">{copy.attention}</h2>
            <p>
              {isBangla
                ? "দুটি বিষয় আপনার নজর চাইছে"
                : "A couple of things need a look"}
            </p>
          </div>
        </div>
        <div className="attention-items">
          <NavLink to="/inventory" className="attention-item low">
            <Package size={16} />
            <span>
              <b>{copy.lowStock}</b>
              <small>Silk Dupatta · 8 {isBangla ? "টি" : "units"}</small>
            </span>
            <ChevronRight size={15} />
          </NavLink>
          <NavLink to="/dues" className="attention-item overdue">
            <CalendarDays size={16} />
            <span>
              <b>{copy.overdue}</b>
              <small>Karim Fashion House · 21 {copy.days}</small>
            </span>
            <ChevronRight size={15} />
          </NavLink>
        </div>
      </section>

      <section className="panel chart-panel">
        <div className="section-head">
          <div>
            <h2>{copy.cashFlow}</h2>
            <p>
              {copy.cashFlowSub}{" "}
              <span className="chart-range-caption">· {rangeName}</span>
            </p>
          </div>
          <div className="chart-head-right">
            <div className="legend">
              <span>
                <i className="legend-sales" />
                Sales
              </span>
              <span>
                <i className="legend-expenses" />
                Expenses
              </span>
            </div>
            <div className="range-toggle" aria-label="Cash flow date range">
              {["7D", "30D", "3M", "1Y"].map((r) => (
                <button
                  aria-pressed={range === r}
                  className={range === r ? "selected" : ""}
                  onClick={() => setRange(r)}
                  key={r}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="chart"><CashFlowChart key={range} /></div>
        <div className="chart-footer">
          <span className="net-flow">
            <small>{copy.netCash}</small>
            <b>{BDT(netCashFlow)}</b>
          </span>
          <span className="positive-note">
            <ArrowUpRight size={15} /> 14.6% <small>{copy.previous}</small>
          </span>
          <button
            className="text-link"
            onClick={() => notify(copy.cashFlowReport)}
          >
            {copy.viewReport} <ArrowUpRight size={14} />
          </button>
        </div>
      </section>


      <section
        className="quick-showcase"
        aria-labelledby="quick-showcase-title"
      >
        <div className="quick-showcase-heading">
          <div>
            <span className="eyebrow">
              {isBangla ? "দ্রুত কাজ" : "QUICK ACTIONS"}
            </span>
            <h2 id="quick-showcase-title">{copy.quickActions}</h2>
            <p>{copy.booksUp}</p>
          </div>
          <div className="quick-showcase-scroll-hint">
            <span>01</span>
            <i />
            <span>04</span>
          </div>
        </div>
        <div className="quick-showcase-track">
          <button
            className="quick-showcase-card sale-card"
            onClick={() => setModal("sale")}
          >
            <span className="quick-card-top">
              01 <span>INCOME</span>
            </span>
            <span className="quick-card-art" aria-hidden="true">
              <TrendingUp />
            </span>
            <span className="quick-card-copy">
              <small>
                {isBangla ? "আজকের বিক্রি" : "RECORD · QUICK ACTION"}
              </small>
              <b>{copy.sale}</b>
              <em>{copy.saleSub}</em>
            </span>
            <span className="quick-card-plus">
              <Plus size={19} />
            </span>
          </button>
          <button
            className="quick-showcase-card expense-card"
            onClick={() => setModal("expense")}
          >
            <span className="quick-card-top">
              02 <span>OUTGOING</span>
            </span>
            <span className="quick-card-art" aria-hidden="true">
              <ArrowDownLeft />
            </span>
            <span className="quick-card-copy">
              <small>{isBangla ? "ব্যবসার খরচ" : "TRACK · QUICK ACTION"}</small>
              <b>{copy.expense}</b>
              <em>{copy.expenseSub}</em>
            </span>
            <span className="quick-card-plus">
              <Plus size={19} />
            </span>
          </button>
          <NavLink className="quick-showcase-card voice-card-link" to="/voice">
            <span className="quick-card-top">
              03 <span>VOICE LEDGER</span>
            </span>
            <span className="quick-card-art" aria-hidden="true">
              <Mic2 />
            </span>
            <span className="quick-card-copy">
              <small>
                {isBangla ? "বলুন, হিসাব লিখুন" : "SPEAK · REVIEW · SAVE"}
              </small>
              <b>{copy.voiceEntry}</b>
              <em>
                {isBangla
                  ? "কথা বলেই লেনদেন লিখুন"
                  : "Record a transaction by voice"}
              </em>
            </span>
            <span className="quick-card-plus">
              <ArrowUpRight size={18} />
            </span>
          </NavLink>
          <NavLink
            className="quick-showcase-card inventory-card-link"
            to="/inventory"
          >
            <span className="quick-card-top">
              04 <span>PRODUCTS</span>
            </span>
            <span className="quick-card-art" aria-hidden="true">
              <Package />
            </span>
            <span className="quick-card-copy">
              <small>{isBangla ? "স্টক দেখুন" : "CATALOG · STOCK"}</small>
              <b>{isBangla ? "ইনভেন্টরি" : "Inventory"}</b>
              <em>
                {isBangla
                  ? "স্টক ও পণ্যের হিসাব রাখুন"
                  : "Keep products and stock in view"}
              </em>
            </span>
            <span className="quick-card-plus">
              <ArrowUpRight size={18} />
            </span>
          </NavLink>
        </div>
      </section>

      <div className="content-grid dashboard-support-grid">
        <section className="panel dues-panel">
          <div className="section-head">
            <div>
              <h2>{copy.outstandingDues}</h2>
              <p>{copy.customersOwe}</p>
            </div>
            <div className="dues-panel-controls">
              <button type="button" aria-label="Previous customer dues" onClick={()=>scrollDues(-1)} disabled={dues.length<2}><ChevronLeft size={20}/></button>
              <button type="button" aria-label="Next customer dues" onClick={()=>scrollDues(1)} disabled={dues.length<2}><ChevronRight size={20}/></button>
              <NavLink className="text-link" to="/dues">{copy.seeAll} <ArrowUpRight size={14} /></NavLink>
            </div>
          </div>
          <div className="dues-total">
            <div>
              <small>{isBangla ? "মোট আদায়যোগ্য" : "TOTAL RECEIVABLE"}</small>
              <b>{BDT(dueTotal)}</b>
            </div>
            <span className="due-count">
              {dues.length} {isBangla ? "জন ক্রেতা" : "customers"}
            </span>
          </div>
          <div className="dashboard-dues-list" ref={duesStripRef} role="region" aria-roledescription="carousel" aria-label="Outstanding customer balances">
            {sortedDues.map((customer, index) => (
              <article className={`dashboard-due-row${overdueDays(customer.since)>=14?' overdue':''}`} key={customer.name} role="group" aria-roledescription="slide" aria-label={`${index+1} of ${sortedDues.length}: ${customer.name}`}>
                <div className={"avatar avatar-" + index}>
                  {customer.name[0]}
                </div>
                <div className="due-person">
                  <b>{customer.name}</b>
                  <small>
                    {customer.area} · {customer.since}{" "}
                    {isBangla ? "আগে" : "ago"}
                  </small>
                </div>
                <strong className="due-amount">{BDT(customer.amount)}</strong>
                <div className="due-actions">
                  <a
                    className="due-whatsapp"
                    href={
                      "https://wa.me/?text=" +
                      encodeURIComponent(
                        reminderText(customer.name, customer.amount),
                      )
                    }
                    target="_blank"
                    rel="noreferrer"
                    aria-label={copy.remind}
                  >
                    <MessageCircle size={14} />
                    <span>{copy.remind}</span>
                  </a>
                  <button
                    className="due-mark-paid"
                    onClick={() => markPaid(customer.name)}
                  >
                    <Check size={14} />
                    <span>{copy.markPaid}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <NavLink to="/credit" className="profile-readiness">
        <span className="readiness-mark">
          <Building2 size={17} />
        </span>
        <span className="readiness-copy">
          <b>{copy.readiness}</b>
          <small>{copy.readinessSub}</small>
        </span>
        <span className="readiness-progress">
          <i />
          <b>2 / 4</b>
        </span>
        <ArrowUpRight size={17} />
      </NavLink>

      <section className="panel transactions-panel">
        <div className="section-head">
          <div>
            <h2>{copy.recent}</h2>
            <p>{copy.latest}</p>
          </div>
          <NavLink className="text-link" to="/ledger">
            {copy.viewTransactions} <ArrowUpRight size={14} />
          </NavLink>
        </div>
        <TransactionTable
          rows={sales.slice(0, 4)}
          language={language}
          className="dashboard-transaction-table"
        />
      </section>
      <div className="footer-note">
        Avenor <span>·</span> {copy.businessFinance}
      </div>
    </div>
  );
}
