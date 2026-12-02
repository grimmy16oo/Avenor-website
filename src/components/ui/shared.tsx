import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import { ArrowDownLeft, ArrowUpRight, ShoppingBag } from 'lucide-react';
import { BDT } from '../../data/mockData';

export function AnimatedValue({ value }: { value: string }) {
  const [display, setDisplay] = useState(value);
  const elRef = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = elRef.current;
    const match = value.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/);
    if (!el || !match || hasAnimated.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }
    const [, prefix, numRaw, suffix] = match;
    const target = Number(numRaw.replace(/,/g, ''));
    if (!Number.isFinite(target) || target <= 0) {
      setDisplay(value);
      return;
    }

    const hasCommas = numRaw.includes(',');
    const padLen = !hasCommas && numRaw.startsWith('0') ? numRaw.length : 0;
    const duration = 850;
    let frame = 0;

    const startCount = () => {
      if (hasAnimated.current) return;
      hasAnimated.current = true;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = Math.round(target * eased);
        const formatted = hasCommas
          ? current.toLocaleString('en-BD')
          : padLen
            ? String(current).padStart(padLen, '0')
            : String(current);
        setDisplay(`${prefix}${formatted}${suffix}`);
        if (t < 1) frame = window.requestAnimationFrame(tick);
        else setDisplay(value);
      };
      frame = window.requestAnimationFrame(tick);
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer.disconnect();
          window.setTimeout(startCount, 120);
        }
      }, { threshold: 0.1 });
      observer.observe(el);
      return () => {
        observer.disconnect();
        if (frame) window.cancelAnimationFrame(frame);
      };
    }

    startCount();
    return () => { if (frame) window.cancelAnimationFrame(frame); };
  }, [value]);

  return <span ref={elRef} className="tabular-nums">{display}</span>;
}

export function Heading({eyebrow,title,sub,action}:{eyebrow?:string,title:string,sub:string,action?:React.ReactNode}){
  const words=title.split(' ');
  return <div className="page-heading"><div>{eyebrow&&<div className="eyebrow">{eyebrow}</div>}<h1 aria-label={title}>{words.map((word,index)=><span className="title-word-mask" key={`${word}-${index}`}><span className="title-word" style={{'--word-index':index} as React.CSSProperties}>{word}</span>{index<words.length-1?'\u00A0':''}</span>)}</h1><p>{sub}</p></div>{action}</div>;
}

export function Metric({title,value,change,trend,icon:Icon,hint,detail,image}:{title:string,value:string,change:string,trend:string,icon:any,hint:string,detail?:string,image?:string}){
  return <section className="panel metric-card">{image?<div className="metric-illustration" aria-hidden="true"><img src={image} alt="" className="metric-hero-img" /></div>:<div className="metric-illustration metric-illustration-icon" aria-hidden="true"><Icon className="metric-hero-icon" /></div>}<div className="metric-info"><div className="metric-top"><span>{title}</span></div><div className="metric-value"><AnimatedValue value={value}/></div><div className="metric-bottom"><span className={`change ${trend}`}>{trend==='up'?<ArrowUpRight size={13}/>:trend==='down'?<ArrowDownLeft size={13}/>:null}{change}</span><span>{hint}</span></div>{detail&&<div className="metric-detail">{detail}</div>}</div></section>;
}

export function TransactionTable({rows,language='en',className=''}:{rows:any[],language?:'bn'|'en',className?:string}){
  const labels=language==='bn'?['বিবরণ','ক্রেতা / প্রাপক','তারিখ','ধরন','পরিমাণ']:['DESCRIPTION','CUSTOMER / PAYEE','DATE','TYPE','AMOUNT'];
  return <div className={`table-wrap transaction-table-wrap ${className}`}><table className="data-table"><thead><tr>{labels.map((label,index)=><th key={label} className={index===4?'align-right':''}>{label}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={`${r.title}-${i}`}><td><span className={`table-icon ${r.type}`}><ShoppingBag size={16}/></span><b>{r.title}</b></td><td>{r.person}</td><td>{r.date}</td><td><span className={`type-pill ${r.type}`}>{language==='bn'?(r.type==='sale'?'আয়':'ব্যয়'):(r.type==='sale'?'Income':'Expense')}</span></td><td className={`align-right amount ${r.type}`}>{r.type==='sale'?'+':'−'}{BDT(r.amount)}</td></tr>)}</tbody></table></div>;
}

export function ArrowRightIcon(){return <ArrowUpRight size={16}/>}
export function Info({label,value}:{label:string,value:string}){return <div className="info-row"><span>{label}</span><b>{value}</b></div>}
