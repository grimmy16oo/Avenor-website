import { useMemo, useState, type FormEvent } from 'react';
import { ArrowDownLeft, ArrowUpRight, Boxes, Check, ChevronDown, Clock3, Package, Plus, Search, SlidersHorizontal, Wallet, X } from 'lucide-react';
import { BDT, type Product } from '../data/mockData';
import { Heading, Metric } from '../components/ui/shared';

type Filter = 'All'|'Low stock'|'Fast-moving'|'Slow-moving';
type Movement = { action:'Stock in'|'Stock out'; qty:number; date:string; note:string };
type Props = { items:Product[]; add:(product:Product)=>void; update:(product:Product,previousName?:string)=>void; adjust:(name:string,qty:number,action:'Stock in'|'Stock out',note:string)=>void; movements:Record<string,Movement[]> };
type Draft = { name:string; category:string; qty:string; costPrice:string; sellingPrice:string; velocity:'fast'|'slow' };
const emptyDraft:Draft = {name:'',category:'Menswear',qty:'',costPrice:'',sellingPrice:'',velocity:'fast'};
const categories = ['Menswear','Sarees','Accessories','Other'];

export default function Inventory({items,add,update,adjust,movements}:Props) {
  const [open,setOpen] = useState(false);
  const [query,setQuery] = useState('');
  const [filter,setFilter] = useState<Filter>('All');
  const [category,setCategory] = useState('All categories');
  const [filterOpen,setFilterOpen] = useState(false);
  const [draft,setDraft] = useState<Draft>(emptyDraft);
  const [selected,setSelected] = useState<Product|null>(null);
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
  const money = (amount:number) => <span className="inventory-number">{BDT(amount)}</span>;

  return <>
    <Heading eyebrow="PRODUCTS & STOCK" title="Inventory" sub="Keep your products organized and know what’s in stock." action={<div className="button-row inventory-header-actions"><button className="btn inventory-adjust-header" onClick={()=>setFilterOpen(true)}><SlidersHorizontal size={16}/>Adjust stock</button><button className="btn btn-primary inventory-add-cta" onClick={()=>{setEdit(false);setDraft(emptyDraft);setOpen(true)}}><Plus size={17}/> Add product</button></div>}/>
    <div className="ledger-stats inventory-kpis">
      <Metric title="Total products" value={String(items.length).padStart(2,'0')} change="Active" trend="neutral" icon={Boxes} hint="in your catalog" image="/assets/inventory-products.jpg"/>
      <Metric title="Units in stock" value={String(items.reduce((sum,item)=>sum+item.qty,0))} change={`${distinctCategories} ${distinctCategories===1?'category':'categories'}`} trend="neutral" icon={Package} hint="across all products" image="/assets/inventory-units.jpg"/>
      <Metric title="Stock value" value={BDT(stockValue)} change="At cost price" trend="neutral" icon={Wallet} hint="estimated value" image="/assets/inventory-value.jpg"/>
    </div>

    <section className="panel ledger-panel inventory-panel">
      <div className="list-toolbar inventory-toolbar"><div><h2>Product catalog</h2><p>{filtered.length} of {items.length} products · {lowCount} low stock</p></div>
        <div className="toolbar-actions inventory-tools"><div className="searchbox table-search inventory-search"><Search size={15}/><input aria-label="Find a product" placeholder="Find a product..." value={query} onChange={event=>setQuery(event.target.value)}/></div>
          <div className="inventory-filter-pills" role="group" aria-label="Stock filters">{(['All','Low stock','Fast-moving','Slow-moving'] as Filter[]).map(value=><button key={value} className={filter===value?'active':''} onClick={()=>setFilter(value)}>{value}</button>)}</div>
          <div className="inventory-category-filter"><label htmlFor="inventory-category"><SlidersHorizontal size={15}/><span className="sr-only">Category filter</span></label><select id="inventory-category" value={category} onChange={event=>setCategory(event.target.value)}><option>All categories</option>{[...new Set(items.map(item=>item.category))].map(value=><option key={value}>{value}</option>)}</select><ChevronDown size={13}/></div>
        </div>
      </div>
      <div className="table-wrap inventory-table-wrap"><table className="data-table inventory-table"><thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>STOCK LEVEL</th><th>SELLING / MARGIN</th><th className="align-right">STOCK VALUE</th><th className="inventory-stock-header">QUICK ADJUST</th></tr></thead><tbody>
        {filtered.map((item,index)=><tr key={item.name} className="inventory-row" onClick={()=>openDetails(item)} onKeyDown={event=>{if(event.key==='Enter')openDetails(item)}} tabIndex={0}>
          <td><span className={`product-swatch swatch-${index%4}`}><Package size={16}/></span><span className="inventory-product-copy"><b>{item.name}</b><span className="inventory-product-tags"><small className={`inventory-velocity ${item.velocity}`}>{item.velocity==='fast'?'Fast-moving':'Slow-moving'}</small>{item.qty<=10&&<small className="inventory-low-tag">Low stock</small>}</span></span></td>
          <td>{item.category}</td>
          <td><span className={`stock-pill ${item.qty<=10?'low':''}`}><i/>{item.qty} units {item.qty<=10?'· Low stock':''}</span></td>
          <td><span className="inventory-number">{BDT(item.sellingPrice)}</span><small className="inventory-margin">{Math.round((item.sellingPrice-item.costPrice)/Math.max(1,item.sellingPrice)*100)}% margin</small></td>
          <td className="align-right inventory-stock-value">{money(item.qty*item.costPrice)}</td>
          <td className="inventory-quick-adjust" onClick={event=>event.stopPropagation()}><div className="inventory-quick-controls"><input aria-label={`Adjustment quantity for ${item.name}`} type="number" min="1" value={stockQty[item.name]??''} placeholder="1" onChange={event=>setStockQty(current=>({...current,[item.name]:event.target.value}))}/><button aria-label={`Stock out ${item.name}`} className="stock-out-button" onClick={()=>quickAdjust(item,'Stock out')}><ArrowDownLeft size={14}/></button><button aria-label={`Stock in ${item.name}`} className="stock-in-button" onClick={()=>quickAdjust(item,'Stock in')}><ArrowUpRight size={14}/></button></div></td>
        </tr>)}
      </tbody></table>{filtered.length===0&&<div className="ledger-empty-state"><Search size={22}/><b>No products match these filters.</b></div>}</div>
      <div className="inventory-mobile-hint"><Clock3 size={13}/> Select a product to edit details and view stock history.</div>
    </section>

    {open&&<div className="modal-backdrop" onClick={()=>{setOpen(false);setEdit(false)}}><form className="modal-card inventory-product-form" onClick={event=>event.stopPropagation()} onSubmit={saveProduct}><div className="modal-head"><div><h2>{edit?'Edit product':'Add a product'}</h2><p>{edit?'Update pricing, stock and velocity details.':'Add a new item to your catalog.'}</p></div><button type="button" className="icon-btn" aria-label="Close" onClick={()=>{setOpen(false);setEdit(false)}}><X size={18}/></button></div>
      <label>Product name<input required value={draft.name} onChange={event=>setDraft({...draft,name:event.target.value})} placeholder="e.g. Cotton kurta"/></label><label>Category<select value={draft.category} onChange={event=>setDraft({...draft,category:event.target.value})}>{categories.map(value=><option key={value}>{value}</option>)}</select></label>
      <div className="form-grid"><label>Units in stock<input required type="number" min="0" value={draft.qty} onChange={event=>setDraft({...draft,qty:event.target.value})}/></label><label>Velocity<select value={draft.velocity} onChange={event=>setDraft({...draft,velocity:event.target.value as Product['velocity']})}><option value="fast">Fast-moving</option><option value="slow">Slow-moving</option></select></label></div>
      <div className="form-grid"><label>Cost price (BDT)<input required type="number" min="0" value={draft.costPrice} onChange={event=>setDraft({...draft,costPrice:event.target.value})}/></label><label>Selling price (BDT)<input required type="number" min="0" value={draft.sellingPrice} onChange={event=>setDraft({...draft,sellingPrice:event.target.value})}/></label></div>
      <button className="btn btn-primary inventory-add-cta full-btn"><CheckIcon/> {edit?'Save changes':'Save product'}</button></form></div>}

    {selected&&!open&&<div className="transaction-dialog-backdrop" onClick={()=>setSelected(null)}><section className="transaction-dialog inventory-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="inventory-detail-title" onClick={event=>event.stopPropagation()}><header className="transaction-dialog-head"><div><span className="eyebrow">{selected.category} · {selected.qty} units</span><h2 id="inventory-detail-title">{selected.name}</h2></div><button className="icon-btn" aria-label="Close" onClick={()=>setSelected(null)}><X size={17}/></button></header><div className="inventory-detail-prices"><div><span>Cost price</span><b>{BDT(selected.costPrice)}</b></div><div><span>Selling price</span><b>{BDT(selected.sellingPrice)}</b></div><div><span>Margin</span><b>{Math.round((selected.sellingPrice-selected.costPrice)/Math.max(1,selected.sellingPrice)*100)}%</b></div></div><div className="inventory-history-head"><h3>Recent stock movements</h3><span>{movements[selected.name]?.length||0} entries</span></div><div className="inventory-history">{movements[selected.name]?.length?movements[selected.name].map((movement,index)=><div className="inventory-history-row" key={index}><span className={`inventory-history-icon ${movement.action==='Stock in'?'in':'out'}`}>{movement.action==='Stock in'?<ArrowUpRight size={15}/>:<ArrowDownLeft size={15}/>}</span><div><b>{movement.action} · {movement.qty} units</b><small>{movement.note}</small></div><time>{movement.date}</time></div>):<p>No stock movements have been recorded for this product yet.</p>}</div><div className="transaction-dialog-buttons"><button className="btn btn-quiet" onClick={()=>beginEdit(selected)}>Edit product</button><button className="btn btn-primary inventory-add-cta" onClick={()=>setSelected(null)}>Done</button></div></section></div>}

    {filterOpen&&<div className="transaction-dialog-backdrop" onClick={()=>setFilterOpen(false)}><section className="transaction-dialog inventory-adjust-dialog" role="dialog" aria-modal="true" aria-labelledby="stock-adjust-title" onClick={event=>event.stopPropagation()}><header className="transaction-dialog-head"><div><span className="eyebrow">INVENTORY UPDATE</span><h2 id="stock-adjust-title">Adjust stock</h2></div><button className="icon-btn" aria-label="Close" onClick={()=>setFilterOpen(false)}><X size={17}/></button></header><form onSubmit={event=>{submitHeaderAdjust(event);setFilterOpen(false)}} className="transaction-edit-form"><label>Product<select required value={adjustProduct} onChange={event=>setAdjustProduct(event.target.value)}><option value="">Choose a product</option>{items.map(item=><option key={item.name}>{item.name}</option>)}</select></label><div className="transaction-edit-grid"><label>Action<select value={adjustKind} onChange={event=>setAdjustKind(event.target.value as typeof adjustKind)}><option>Stock in</option><option>Stock out</option></select></label><label>Units<input required type="number" min="1" value={adjustQty} onChange={event=>setAdjustQty(event.target.value)}/></label></div><label>Note<input value={adjustNote} onChange={event=>setAdjustNote(event.target.value)} placeholder="Restock, damaged items..."/></label><div className="transaction-dialog-buttons"><button type="button" className="btn btn-quiet" onClick={()=>setFilterOpen(false)}>Cancel</button><button className="btn btn-primary inventory-add-cta"><ArrowUpRight size={15}/> Save adjustment</button></div></form></section></div>}
  </>;
}
function CheckIcon(){return <Check size={16}/>}
