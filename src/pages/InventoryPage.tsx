import { useMemo, useState, type FormEvent } from 'react';
import { ArrowDownLeft, ArrowUpRight, Boxes, Check, ChevronDown, Package, Plus, Search, SlidersHorizontal, Wallet, X } from 'lucide-react';
import { BDT, type Product } from '../data/mockData';
import { Heading, Metric } from '../components/ui/shared';

type Filter = 'All'|'Low stock'|'Fast-moving'|'Slow-moving';
type Movement = { action:'Stock in'|'Stock out'; qty:number; date:string; note:string };
type Props = { items:Product[]; add:(product:Product)=>void; update:(product:Product,previousName?:string)=>void; adjust:(name:string,qty:number,action:'Stock in'|'Stock out',note:string)=>void; movements:Record<string,Movement[]>; language:'bn'|'en' };
type Draft = { name:string; category:string; qty:string; costPrice:string; sellingPrice:string; velocity:'fast'|'slow' };
const emptyDraft:Draft = {name:'',category:'Menswear',qty:'',costPrice:'',sellingPrice:'',velocity:'fast'};
const categories = ['Menswear','Sarees','Accessories','Other'];

export default function Inventory({items,add,update,adjust,movements,language}:Props) {
  const isBn=language==='bn';
  const categoryTranslations:Record<string,string>={Menswear:'পুরুষদের পোশাক',Sarees:'শাড়ি',Accessories:'অনুষঙ্গ',Other:'অন্যান্য'};
  const categoryLabel=(value:string)=>isBn?(categoryTranslations[value]||value):value;
  const [open,setOpen] = useState(false);
  const [query,setQuery] = useState('');
  const [filter,setFilter] = useState<Filter>('All');
  const [category,setCategory] = useState('All categories');
  const [filterOpen,setFilterOpen] = useState(false);
  const [draft,setDraft] = useState<Draft>(emptyDraft);
  const [selected,setSelected] = useState<Product|null>(()=>items[0]??null);
  const [edit,setEdit] = useState(false);
  const [stockQty,setStockQty] = useState<Record<string,string>>({});
  const [stockNote,setStockNote] = useState<Record<string,string>>({});
  const [adjustProduct,setAdjustProduct] = useState('');
  const [adjustKind,setAdjustKind] = useState<'Stock in'|'Stock out'>('Stock in');
  const [adjustQty,setAdjustQty] = useState('1');
  const [adjustNote,setAdjustNote] = useState('');

  const distinctCategories = new Set(items.map(item=>item.category)).size;
  const lowCount = items.filter(item=>item.qty<=10).length;
  const stockValue = items.reduce((sum,item)=>sum+item.qty*item.costPrice,0);
  const filtered = useMemo(() => items.filter(item => {
    const matchesQuery = `${item.name} ${item.category}`.toLowerCase().includes(query.trim().toLowerCase());
    const matchesCategory = category==='All categories' || item.category===category;
    const matchesFilter = filter==='All' || (filter==='Low stock' ? item.qty<=10 : filter==='Fast-moving' ? item.velocity==='fast' : item.velocity==='slow');
    return matchesQuery&&matchesCategory&&matchesFilter;
  }),[items,query,category,filter]);
  const activeProduct=filtered.find(item=>item.name===selected?.name)??filtered[0]??null;
  const maxStock=Math.max(1,...items.map(item=>item.qty));

  const saveProduct = (event:FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const product:Product = {name:draft.name.trim(),category:draft.category,qty:Number(draft.qty),costPrice:Number(draft.costPrice),sellingPrice:Number(draft.sellingPrice),velocity:draft.velocity};
    if(edit) update(product,selected?.name); else add(product);
    setSelected(product); setOpen(false); setEdit(false); setDraft(emptyDraft);
  };
  const beginEdit = (product:Product) => { setSelected(product); setDraft({name:product.name,category:product.category,qty:String(product.qty),costPrice:String(product.costPrice),sellingPrice:String(product.sellingPrice),velocity:product.velocity}); setEdit(true); setOpen(true); };
  const openDetails = (product:Product) => { setSelected(product); setEdit(false); };
  const quickAdjust = (product:Product, action:'Stock in'|'Stock out') => {
    const quantity = action==='Stock out' ? Math.min(product.qty,Math.max(1,Number(stockQty[product.name]||1))) : Math.max(1,Number(stockQty[product.name]||1));
    if(quantity===0) return;
    adjust(product.name,quantity,action,stockNote[product.name]||'Quick stock adjustment');
    setStockQty(current=>({...current,[product.name]:''}));
  };
  const submitHeaderAdjust = (event:FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if(!adjustProduct) return;
    const available=items.find(item=>item.name===adjustProduct)?.qty||0;
    const quantity=adjustKind==='Stock out'?Math.min(available,Math.max(1,Number(adjustQty)||1)):Math.max(1,Number(adjustQty)||1);
    if(quantity===0) return;
    adjust(adjustProduct,quantity,adjustKind,adjustNote||'Manual stock adjustment');
    setAdjustProduct(''); setAdjustQty('1'); setAdjustNote('');
  };
  return <>
    <Heading eyebrow={isBn?'পণ্য ও মজুত':'PRODUCTS & STOCK'} title={isBn?'ইনভেন্টরি':'Inventory'} sub={isBn?'পণ্য গুছিয়ে রাখুন এবং মজুতের অবস্থা জানুন।':'Keep your products organized and know what’s in stock.'} action={<div className="button-row inventory-header-actions"><button className="btn inventory-adjust-header" onClick={()=>setFilterOpen(true)}><Plus size={17}/>{isBn?'মজুত সমন্বয়':'Adjust stock'}</button><button className="btn btn-primary inventory-add-cta" onClick={()=>{setEdit(false);setDraft(emptyDraft);setOpen(true)}}><Plus size={17}/> {isBn?'পণ্য যোগ করুন':'Add product'}</button></div>}/>
    <div className="ledger-stats inventory-kpis">
      <Metric title={isBn?'মোট পণ্য':'Total products'} value={String(items.length).padStart(2,'0')} change={isBn?'সক্রিয়':'Active'} trend="neutral" icon={Boxes} hint={isBn?'আপনার পণ্যের তালিকায়':'in your catalog'} image="/assets/inventory-products.jpg"/>
      <Metric title={isBn?'মজুতের ইউনিট':'Units in stock'} value={String(items.reduce((sum,item)=>sum+item.qty,0))} change={isBn?`${distinctCategories}টি বিভাগ`:`${distinctCategories} ${distinctCategories===1?'category':'categories'}`} trend="neutral" icon={Package} hint={isBn?'সব পণ্য মিলিয়ে':'across all products'} image="/assets/inventory-units.jpg"/>
      <Metric title={isBn?'মজুতের মূল্য':'Stock value'} value={BDT(stockValue)} change={isBn?'ক্রয়মূল্যে':'At cost price'} trend="neutral" icon={Wallet} hint={isBn?'আনুমানিক মূল্য':'estimated value'} image="/assets/inventory-value.jpg"/>
    </div>
    <section className="panel ledger-panel inventory-panel">
      <div className="list-toolbar inventory-toolbar"><div><h2>{isBn?'পণ্যের তালিকা':'Product catalog'}</h2><p>{isBn?`${items.length}টির মধ্যে ${filtered.length}টি পণ্য · ${lowCount}টি কম মজুত · ${distinctCategories}টি বিভাগ · ক্রয়মূল্যে ${BDT(stockValue)}`:`${filtered.length} of ${items.length} products · ${lowCount} low stock · ${distinctCategories} categories · ${BDT(stockValue)} at cost`}</p></div>
        <div className="toolbar-actions inventory-tools"><div className="searchbox table-search inventory-search"><Search size={15}/><input aria-label={isBn?'পণ্য খুঁজুন':'Find a product'} placeholder={isBn?'পণ্য খুঁজুন...':'Find a product...'} value={query} onChange={event=>setQuery(event.target.value)}/></div>
          <div className="inventory-filter-pills" role="group" aria-label={isBn?'মজুতের ফিল্টার':'Stock filters'}>{(['All','Low stock','Fast-moving','Slow-moving'] as Filter[]).map(value=><button key={value} className={filter===value?'active':''} onClick={()=>setFilter(value)}>{isBn?({All:'সব', 'Low stock':'কম মজুত','Fast-moving':'দ্রুত বিক্রি','Slow-moving':'ধীর বিক্রি'}[value]):value}</button>)}</div>
          <div className="inventory-category-filter"><label htmlFor="inventory-category"><SlidersHorizontal size={15}/><span className="sr-only">{isBn?'বিভাগ বাছুন':'Category filter'}</span></label><select id="inventory-category" value={category} onChange={event=>setCategory(event.target.value)}><option value="All categories">{isBn?'সব বিভাগ':'All categories'}</option>{[...new Set(items.map(item=>item.category))].map(value=><option key={value} value={value}>{categoryLabel(value)}</option>)}</select><ChevronDown size={13}/></div>
        </div>
      </div>
      <div className="inventory-catalog-layout">
        <div className="inventory-card-grid" aria-label="Product catalog">
          {filtered.map((item,index)=>{
            const margin=Math.round((item.sellingPrice-item.costPrice)/Math.max(1,item.sellingPrice)*100);
            return <button type="button" key={item.name} className={`inventory-product-card swatch-${index%4}${activeProduct?.name===item.name?' selected':''}`} onClick={()=>openDetails(item)} aria-pressed={activeProduct?.name===item.name}>
              <span className="inventory-card-art"><Package size={23}/><span>{categoryLabel(item.category)}</span></span>
              <span className="inventory-card-main">
                <span className="inventory-card-title">{item.name}</span>
                <span className="inventory-card-category">{isBn?(item.velocity==='fast'?'দ্রুত বিক্রি':'ধীর বিক্রি'):(item.velocity==='fast'?'Fast-moving':'Slow-moving')}</span>
              </span>
              <span className="inventory-card-price"><b>{BDT(item.sellingPrice)}</b><small>{margin}% margin</small></span>
              <span className="inventory-stock-progress" aria-hidden="true"><i style={{width:`${Math.min(100,item.qty/maxStock*100)}%`}}/></span>
              <span className="inventory-card-stock"><span>{isBn?`${item.qty}টি ইউনিট মজুত`:`${item.qty} units in stock`}</span>{item.qty<=10&&<span className="inventory-card-low">{isBn?'কম মজুত':'Low stock'}</span>}</span>
            </button>;
          })}
          {filtered.length===0&&<div className="inventory-empty-state"><Search size={22}/><b>{isBn?'এই ফিল্টারে কোনো পণ্য নেই।':'No products match these filters.'}</b><span>{isBn?'অন্য শব্দ বা মজুতের ফিল্টার দিয়ে চেষ্টা করুন।':'Try a different search or stock filter.'}</span></div>}
        </div>
        <aside className="inventory-selected-panel" aria-label="Selected product details">
          {activeProduct?(()=>{
            const margin=Math.round((activeProduct.sellingPrice-activeProduct.costPrice)/Math.max(1,activeProduct.sellingPrice)*100);
            const recentMovements=(movements[activeProduct.name]||[]).slice(0,3);
            return <>
              <span className="inventory-selected-kicker">{isBn?'নির্বাচিত পণ্য':'SELECTED ITEM'}</span>
              <h3>{activeProduct.name}</h3>
              <p className="inventory-selected-meta">{categoryLabel(activeProduct.category)} <span>·</span> {isBn?(activeProduct.velocity==='fast'?'দ্রুত বিক্রি':'ধীর বিক্রি'):(activeProduct.velocity==='fast'?'Fast-moving':'Slow-moving')}</p>
              <div className="inventory-selected-prices">
                <div><small>{isBn?'বিক্রয়মূল্য':'SELLING'}</small><b>{BDT(activeProduct.sellingPrice)}</b></div>
                <div><small>{isBn?'ক্রয়মূল্য':'COST'}</small><b>{BDT(activeProduct.costPrice)}</b></div>
                <div><small>{isBn?'লাভ':'MARGIN'}</small><b>{margin}%</b></div>
              </div>
              <div className="inventory-stock-summary"><b>{isBn?`${activeProduct.qty}টি ইউনিট মজুত`:`${activeProduct.qty} units in stock`}</b><span>{isBn?'মজুতের মূল্য:':'Stock value:'} <strong>{BDT(activeProduct.qty*activeProduct.costPrice)}</strong></span></div>
              <div className="inventory-detail-adjust">
                <label htmlFor="selected-stock-quantity">{isBn?'দ্রুত সমন্বয়':'Quick adjust'}</label>
                <div><button type="button" aria-label="Decrease adjustment quantity" onClick={()=>setStockQty(current=>({...current,[activeProduct.name]:String(Math.max(1,Number(current[activeProduct.name]||1)-1))}))}>−</button><input id="selected-stock-quantity" type="number" min="1" value={stockQty[activeProduct.name]??'1'} onChange={event=>setStockQty(current=>({...current,[activeProduct.name]:event.target.value}))}/><button type="button" aria-label="Increase adjustment quantity" onClick={()=>setStockQty(current=>({...current,[activeProduct.name]:String(Math.max(1,Number(current[activeProduct.name]||1)+1))}))}>+</button></div>
              </div>
              <div className="inventory-detail-actions"><button type="button" className="stock-out-button" onClick={()=>quickAdjust(activeProduct,'Stock out')}><ArrowDownLeft size={16}/> {isBn?'মজুত কমান':'Deduct stock'}</button><button type="button" className="stock-in-button" onClick={()=>quickAdjust(activeProduct,'Stock in')}><ArrowUpRight size={16}/> {isBn?'মজুত যোগ করুন':'Restock'}</button></div>
              <div className="inventory-recent-movements"><div><b>{isBn?'সাম্প্রতিক পরিবর্তন':'Recent movement'}</b><span>{isBn?`${recentMovements.length}টি এন্ট্রি`:`${recentMovements.length} entries`}</span></div>{recentMovements.length?recentMovements.map((movement,index)=><p key={index}>{movement.date} <span>·</span> {movement.action==='Stock in'?'+':'−'}{movement.qty} {isBn?'ইউনিট':'units'} <span>·</span> {isBn?movement.action==='Stock in'?'মজুত যোগ':'মজুত কমানো':movement.note}</p>):<p>{isBn?'এখনও কোনো মজুত পরিবর্তন নেই।':'No stock movements recorded yet.'}</p>}</div>
              <button type="button" className="btn btn-quiet inventory-edit-selected" onClick={()=>beginEdit(activeProduct)}>{isBn?'পণ্যের তথ্য সম্পাদনা':'Edit product details'} <ArrowUpRight size={15}/></button>
            </>;
          })():<div className="inventory-empty-state"><Package size={22}/><b>{isBn?'একটি পণ্য বাছুন':'Select a product'}</b><span>{isBn?'পণ্যের তথ্য ও মজুতের কাজ এখানে দেখা যাবে।':'Product details and stock actions will appear here.'}</span></div>}
        </aside>
      </div>
    </section>

    {open && (() => {
      const qtyNum = Math.max(0, Number(draft.qty) || 0);
      const costNum = Math.max(0, Number(draft.costPrice) || 0);
      const sellNum = Math.max(0, Number(draft.sellingPrice) || 0);
      const marginPct = sellNum > 0 ? Math.round(((sellNum - costNum) / sellNum) * 100) : 0;
      const stockVal = qtyNum * costNum;
      return (
        <div className="modal-backdrop" onClick={() => { setOpen(false); setEdit(false); }}>
          <form
            className="modal-card checkbook-modal is-sale"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            onClick={event => event.stopPropagation()}
            onSubmit={saveProduct}
          >
            <div className="checkbook-form-pane">
              <div className="modal-head">
                <div>
                  <div className="eyebrow">{isBn ? 'ক্যাটালগ পণ্য' : 'CATALOG ITEM'}</div>
                  <h2 id="product-modal-title">{edit ? (isBn ? 'পণ্য সম্পাদনা' : 'Edit product') : (isBn ? 'পণ্য যোগ করুন' : 'Add a product')}</h2>
                  <p>{edit ? (isBn ? 'দাম, মজুত ও বিক্রির গতি হালনাগাদ করুন।' : 'Update pricing, stock and velocity details.') : (isBn ? 'আপনার তালিকায় নতুন পণ্য যোগ করুন।' : 'Add a new item to your catalog.')}</p>
                </div>
                <button type="button" className="icon-btn checkbook-close" aria-label={isBn ? 'বন্ধ করুন' : 'Close'} onClick={() => { setOpen(false); setEdit(false); }}>
                  <X size={17} />
                </button>
              </div>

              <label className="checkbook-field">
                <span>{isBn ? 'পণ্যের নাম' : 'Product name'}</span>
                <div className="checkbook-input-wrap">
                  <input
                    required
                    autoFocus
                    value={draft.name}
                    onChange={event => setDraft({ ...draft, name: event.target.value })}
                    placeholder={isBn ? 'যেমন: সুতি কুর্তা' : 'e.g. Cotton kurta'}
                  />
                  <Package size={15} className="checkbook-field-icon" aria-hidden="true" />
                </div>
              </label>

              <div className="form-grid">
                <label className="checkbook-field">
                  <span>{isBn ? 'বিভাগ' : 'Category'}</span>
                  <div className="checkbook-input-wrap">
                    <select value={draft.category} onChange={event => setDraft({ ...draft, category: event.target.value })}>
                      {categories.map(value => <option key={value} value={value}>{categoryLabel(value)}</option>)}
                    </select>
                  </div>
                </label>

                <label className="checkbook-field">
                  <span>{isBn ? 'মজুতের ইউনিট' : 'Units in stock'}</span>
                  <div className="checkbook-amount-wrap">
                    <span>#</span>
                    <input
                      required
                      type="number"
                      min="0"
                      value={draft.qty}
                      onChange={event => setDraft({ ...draft, qty: event.target.value })}
                      placeholder="0"
                    />
                  </div>
                </label>
              </div>

              <div className="checkbook-field">
                <span>{isBn ? 'বিক্রির গতি' : 'Velocity'}</span>
                <div className="checkbook-method-pills" role="radiogroup" aria-label={isBn ? 'বিক্রির গতি' : 'Velocity'}>
                  {(['fast', 'slow'] as const).map(vel => {
                    const active = draft.velocity === vel;
                    return (
                      <button
                        key={vel}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`checkbook-method-pill ${vel === 'fast' ? 'method-cash' : 'method-nagad'}${active ? ' active' : ''}`}
                        onClick={() => setDraft({ ...draft, velocity: vel })}
                      >
                        {active && <Check size={12} />}
                        <span>{vel === 'fast' ? (isBn ? 'দ্রুত বিক্রি' : 'Fast-moving') : (isBn ? 'ধীর বিক্রি' : 'Slow-moving')}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="form-grid">
                <label className="checkbook-field">
                  <span>{isBn ? 'ক্রয়মূল্য (BDT)' : 'Cost price (BDT)'}</span>
                  <div className="checkbook-amount-wrap">
                    <span>৳</span>
                    <input
                      required
                      type="number"
                      min="0"
                      value={draft.costPrice}
                      onChange={event => setDraft({ ...draft, costPrice: event.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                </label>

                <label className="checkbook-field">
                  <span>{isBn ? 'বিক্রয়মূল্য (BDT)' : 'Selling price (BDT)'}</span>
                  <div className="checkbook-amount-wrap">
                    <span>৳</span>
                    <input
                      required
                      type="number"
                      min="0"
                      value={draft.sellingPrice}
                      onChange={event => setDraft({ ...draft, sellingPrice: event.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                </label>
              </div>

              <div className="checkbook-actions">
                <button type="button" className="btn btn-quiet" onClick={() => { setOpen(false); setEdit(false); }}>
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
                <button type="submit" className="btn btn-primary checkbook-save-btn">
                  <CheckIcon /> {edit ? (isBn ? 'পরিবর্তন সংরক্ষণ' : 'Save changes') : (isBn ? 'পণ্য সংরক্ষণ' : 'Save product')}
                </button>
              </div>
            </div>

            <aside className="checkbook-stub" aria-label={isBn ? 'পণ্যের সারাংশ' : 'Product catalog stub'}>
              <div className="checkbook-stub-head">
                <small>{edit ? (isBn ? 'পণ্য হালনাগাদ' : 'UPDATED CATALOG ITEM') : (isBn ? 'নতুন পণ্য' : 'NEW CATALOG ITEM')}</small>
                <strong>Avenor Ledger</strong>
              </div>

              <div className="checkbook-perforation" aria-hidden="true" />

              <div className="checkbook-stub-rows">
                <div>
                  <span>{isBn ? 'পণ্য' : 'PRODUCT'}</span>
                  <b>{draft.name.trim() || (isBn ? 'নতুন পণ্য' : 'New product')}</b>
                </div>
                <div>
                  <span>{isBn ? 'বিভাগ' : 'CATEGORY'}</span>
                  <b>{categoryLabel(draft.category)}</b>
                </div>
                <div>
                  <span>{isBn ? 'মজুত' : 'STOCK'}</span>
                  <b>{qtyNum} {isBn ? 'ইউনিট' : 'units'}</b>
                </div>
                <div>
                  <span>{isBn ? 'লাভ' : 'MARGIN'}</span>
                  <b>{marginPct}%</b>
                </div>
              </div>

              <div className="checkbook-stub-total">
                <small>{isBn ? 'মজুতের মূল্য' : 'STOCK VALUE'}</small>
                <span>{isBn ? 'মোট ক্রয়মূল্য' : 'মোট মূল্য'}</span>
                <strong>{BDT(stockVal)}</strong>
              </div>

              <div className="checkbook-stamp" aria-hidden="true">
                <svg viewBox="0 0 180 68" className="checkbook-stamp-svg" fill="none">
                  <g transform="rotate(-7 90 34)">
                    <text x="90" y="24" textAnchor="middle" fill="currentColor" fontSize="16" letterSpacing="0.2">
                      Check/Verified
                    </text>
                    <path d="M46 46c-5-2-9 2-7 5 2 3 8 1 11-3 2-3 5-5 8-3 2 1 1 4-2 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    <text x="104" y="52" textAnchor="middle" fill="currentColor" fontSize="24" letterSpacing="0.3">
                      Avenor
                    </text>
                  </g>
                </svg>
              </div>
            </aside>
          </form>
        </div>
      );
    })()}

    {filterOpen && (() => {
      const selectedItem = items.find(item => item.name === adjustProduct);
      const currentQty = selectedItem?.qty ?? 0;
      const deltaQty = Math.max(1, Number(adjustQty) || 1);
      const isStockIn = adjustKind === 'Stock in';
      const nextQty = selectedItem
        ? (isStockIn ? currentQty + deltaQty : Math.max(0, currentQty - deltaQty))
        : 0;
      return (
        <div className="modal-backdrop" onClick={() => setFilterOpen(false)}>
          <form
            className={`modal-card checkbook-modal ${isStockIn ? 'is-sale' : 'is-expense'}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="stock-adjust-title"
            onClick={event => event.stopPropagation()}
            onSubmit={event => {
              submitHeaderAdjust(event);
              setFilterOpen(false);
            }}
          >
            <div className="checkbook-form-pane">
              <div className="modal-head">
                <div>
                  <div className="eyebrow">{isBn ? 'মজুত হালনাগাদ' : 'INVENTORY UPDATE'}</div>
                  <h2 id="stock-adjust-title">{isBn ? 'মজুত সমন্বয়' : 'Adjust stock'}</h2>
                  <p>{isBn ? 'পণ্যের মজুতের পরিমাণ হালনাগাদ করুন।' : 'Update stock quantities for a catalog item.'}</p>
                </div>
                <button type="button" className="icon-btn checkbook-close" aria-label={isBn ? 'বন্ধ করুন' : 'Close'} onClick={() => setFilterOpen(false)}>
                  <X size={17} />
                </button>
              </div>

              <label className="checkbook-field">
                <span>{isBn ? 'পণ্য' : 'Product'}</span>
                <div className="checkbook-input-wrap">
                  <select required value={adjustProduct} onChange={event => setAdjustProduct(event.target.value)}>
                    <option value="">{isBn ? 'পণ্য বাছুন' : 'Choose a product'}</option>
                    {items.map(item => <option key={item.name} value={item.name}>{item.name}</option>)}
                  </select>
                </div>
              </label>

              <div className="checkbook-field">
                <span>{isBn ? 'কাজ' : 'Action'}</span>
                <div className="checkbook-method-pills" role="radiogroup" aria-label={isBn ? 'কাজ' : 'Action'}>
                  {(['Stock in', 'Stock out'] as const).map(kind => {
                    const active = adjustKind === kind;
                    return (
                      <button
                        key={kind}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`checkbook-method-pill ${kind === 'Stock in' ? 'method-cash' : 'method-nagad'}${active ? ' active' : ''}`}
                        onClick={() => setAdjustKind(kind)}
                      >
                        {active && <Check size={12} />}
                        <span>{kind === 'Stock in' ? (isBn ? 'মজুত যোগ' : 'Stock in') : (isBn ? 'মজুত কমান' : 'Stock out')}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="checkbook-field">
                <span>{isBn ? 'ইউনিট' : 'Units'}</span>
                <div className="checkbook-amount-wrap">
                  <span>#</span>
                  <input
                    required
                    type="number"
                    min="1"
                    value={adjustQty}
                    onChange={event => setAdjustQty(event.target.value)}
                    placeholder="1"
                  />
                </div>
              </label>

              <label className="checkbook-field">
                <span>{isBn ? 'নোট' : 'Note'}</span>
                <div className="checkbook-input-wrap">
                  <input
                    value={adjustNote}
                    onChange={event => setAdjustNote(event.target.value)}
                    placeholder={isBn ? 'মজুত, ক্ষতিগ্রস্ত পণ্য...' : 'e.g. Restock, damaged items...'}
                  />
                  <Package size={15} className="checkbook-field-icon" aria-hidden="true" />
                </div>
              </label>

              <div className="checkbook-actions">
                <button type="button" className="btn btn-quiet" onClick={() => setFilterOpen(false)}>
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
                <button type="submit" className="btn btn-primary checkbook-save-btn">
                  <Check size={15} />
                  {isBn ? 'সমন্বয় সংরক্ষণ' : 'Save adjustment'}
                </button>
              </div>
            </div>

            <aside className="checkbook-stub" aria-label={isBn ? 'মজুত সারাংশ' : 'Stock adjustment stub'}>
              <div className="checkbook-stub-head">
                <small>{isStockIn ? (isBn ? 'মজুত যোগ' : 'TENTATIVE RESTOCK') : (isBn ? 'মজুত কমানো' : 'TENTATIVE DEDUCTION')}</small>
                <strong>Avenor Ledger</strong>
              </div>

              <div className="checkbook-perforation" aria-hidden="true" />

              <div className="checkbook-stub-rows">
                <div>
                  <span>{isBn ? 'পণ্য' : 'PRODUCT'}</span>
                  <b>{adjustProduct || (isBn ? 'বাছাই করা হয়নি' : 'Select product')}</b>
                </div>
                <div>
                  <span>{isBn ? 'বর্তমান' : 'CURRENT'}</span>
                  <b>{selectedItem ? `${currentQty} ${isBn ? 'ইউনিট' : 'units'}` : '—'}</b>
                </div>
                <div>
                  <span>{isBn ? 'পরিবর্তন' : 'CHANGE'}</span>
                  <b>{isStockIn ? `+${deltaQty}` : `−${deltaQty}`} {isBn ? 'ইউনিট' : 'units'}</b>
                </div>
                <div>
                  <span>{isBn ? 'নোট' : 'NOTE'}</span>
                  <b>{adjustNote.trim() || (isBn ? 'ম্যানুয়াল সমন্বয়' : 'Manual adjustment')}</b>
                </div>
              </div>

              <div className="checkbook-stub-total">
                <small>{isBn ? 'সমন্বয়ের পর' : 'NEW STOCK'}</small>
                <span>{isBn ? 'মোট ইউনিট' : 'মোট মজুত'}</span>
                <strong>{selectedItem ? `${nextQty} ${isBn ? 'টি' : 'units'}` : '—'}</strong>
              </div>

              <div className="checkbook-stamp" aria-hidden="true">
                <svg viewBox="0 0 180 68" className="checkbook-stamp-svg" fill="none">
                  <g transform="rotate(-7 90 34)">
                    <text x="90" y="24" textAnchor="middle" fill="currentColor" fontSize="16" letterSpacing="0.2">
                      Check/Verified
                    </text>
                    <path d="M46 46c-5-2-9 2-7 5 2 3 8 1 11-3 2-3 5-5 8-3 2 1 1 4-2 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    <text x="104" y="52" textAnchor="middle" fill="currentColor" fontSize="24" letterSpacing="0.3">
                      Avenor
                    </text>
                  </g>
                </svg>
              </div>
            </aside>
          </form>
        </div>
      );
    })()}
  </>;
}
function CheckIcon(){return <Check size={16}/>}
