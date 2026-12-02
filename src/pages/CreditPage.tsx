import { Check, ChevronRight, FileText, ShieldCheck, Sparkles } from 'lucide-react';
import { Heading, ArrowRightIcon } from '../components/ui/shared';
import { BDT, type Product, type CustomerDue, type Transaction } from '../data/mockData';

type Props={language:'bn'|'en';transactions:Transaction[];items:Product[];dues:CustomerDue[]};

export default function Credit({language,transactions,items,dues}:Props) {
  const bn=language==='bn';
  const copy=bn?{
    eyebrow:'ব্যবসায়িক আস্থা',title:'ক্রেডিট ও আস্থা',sub:'আপনার ব্যবসার একটি স্পষ্ট আর্থিক প্রোফাইল তৈরি করুন।',
    scoreLabel:'অ্যাভেনর ব্যবসায়িক আস্থা স্কোর',story:'আপনার ব্যবসার গল্প,',story2:'হিসাবের খাতায় প্রমাণিত।',
    storySub:'নিয়মিত হিসাব অংশীদারদের আপনার ব্যবসার অবস্থা বুঝতে সাহায্য করে। প্রোফাইল শক্ত করতে লেজার হালনাগাদ রাখুন।',checklist:'আস্থার তালিকা দেখুন',dial:'আস্থা স্কোর',building:'তৈরি হচ্ছে',
    factors:'আস্থার উপাদান',factorsSub:'ব্যবসার অগ্রগতি বোঝার কিছু সংকেত',demo:'নমুনা তথ্য',sales:'বিক্রির ধারাবাহিকতা',cash:'নগদ প্রবাহের অবস্থা',inventory:'মজুতের হিসাব',history:'লেনদেনের ইতিহাস',
    next:'পরবর্তী করণীয়',nextSub:'ছোট অভ্যাসে বড় পরিবর্তন আসে',record:'প্রতিদিনের বিক্রি লিখুন',recordSub:'নিয়মিত বিক্রির ইতিহাস ব্যবসার অগ্রগতি তুলে ধরে।',
    update:'মজুত হালনাগাদ রাখুন',updateSub:'সঠিক মজুতের হিসাব নগদ প্রবাহ বুঝতে সাহায্য করে।',follow:'ক্রেতার বকেয়ায় খোঁজ নিন',followSub:'পরিশোধের ধারা সময়মতো নথিভুক্ত করুন।',
    verify:'ব্যবসা যাচাই',verifySub:'ব্যবসার প্রোফাইল সম্পূর্ণ করতে প্রয়োজনীয় তথ্য যোগ করুন।',complete:'৪টির মধ্যে ২টি সম্পন্ন',profile:'ব্যবসার প্রোফাইল',profileSub:'আপনার ব্যবসার তথ্য যোগ করা হয়েছে।',transactions:'লেনদেনের ইতিহাস',transactionsSub:'আপনার ২৪টি লেনদেন নথিভুক্ত আছে।',documents:'ব্যবসায়িক নথি',documentsSub:'ট্রেড লাইসেন্স বা ব্যবসার পরিচয়পত্র যোগ করুন।',payments:'পেমেন্ট সংযোগ',paymentsSub:'সুবিধা চালু হলে ডিজিটাল পেমেন্ট সংযোগ করুন।',done:'সম্পন্ন',todo:'বাকি',disclaimer:'এই স্কোরটি কেবল উদাহরণ, অর্থায়ন বা অনুমোদনের নিশ্চয়তা দেয় না। ঋণ দেওয়ার সিদ্ধান্ত সম্পূর্ণভাবে আর্থিক প্রতিষ্ঠানের।'
  }:{
    eyebrow:'BUSINESS TRUST',title:'Credit & Trust',sub:'Build a clear financial profile for your business.',
    scoreLabel:'AVENOR BUSINESS TRUST SCORE',story:'Your business story,',story2:'backed by your books.',
    storySub:'Consistent records help partners understand how your business is doing. Keep your ledger up to date to strengthen your profile.',checklist:'View trust checklist',dial:'TRUST SCORE',building:'Building',
    factors:'Trust factors',factorsSub:'Signals that help tell your business story',demo:'DEMO DATA',sales:'Sales consistency',cash:'Cash flow health',inventory:'Inventory records',history:'Transaction history',
    next:'Next best steps',nextSub:'Small habits that make a difference',record:'Record sales daily',recordSub:'A consistent sales history helps show business momentum.',
    update:'Keep inventory current',updateSub:'Accurate stock records add context to your cash flow.',follow:'Follow up on customer dues',followSub:'Track repayment patterns as they happen.',
    verify:'Business verification',verifySub:'Connect the details that complete your business profile.',complete:'2 of 4 complete',profile:'Business profile',profileSub:'Your business details are added.',transactions:'Transaction history',transactionsSub:'You have 24 recorded transactions.',documents:'Business documents',documentsSub:'Add a trade license or business ID.',payments:'Payment connections',paymentsSub:'Connect digital payments when available.',done:'Complete',todo:'To do',disclaimer:'This score is illustrative and does not guarantee financing or approval. Financial institutions retain all lending authority.'
  };
  const sales=transactions.filter(transaction=>transaction.type==='sale');
  const income=sales.reduce((total,transaction)=>total+transaction.amount,0);
  const expenses=transactions.filter(transaction=>transaction.type==='expense').reduce((total,transaction)=>total+transaction.amount,0);
  const factors=[
    {name:bn?'বিক্রির রেকর্ড':'Sales recorded',value:bn?`${sales.length}টি`:`${sales.length}`},
    {name:bn?'নিট নগদ প্রবাহ':'Net cash flow',value:BDT(income-expenses)},
    {name:bn?'ইনভেন্টরির পণ্য':'Products in inventory',value:bn?`${items.length}টি`:`${items.length}`},
    {name:bn?'মোট লেনদেন':'Total transactions',value:bn?`${transactions.length}টি`:`${transactions.length}`}
  ];
  const steps=[[copy.record,copy.recordSub],[copy.update,copy.updateSub],[copy.follow,copy.followSub]];
  const verification=[[bn?'লেনদেন':'Transactions',bn?`${transactions.length}টি এন্ট্রি`:`${transactions.length} entries`,transactions.length>0],[bn?'পণ্য':'Products',bn?`${items.length}টি পণ্য`:`${items.length} products`,items.length>0],[bn?'ক্রেতার বকেয়া':'Customer dues',bn?`${dues.length}টি অ্যাকাউন্ট`:`${dues.length} accounts`,dues.length>0],[bn?'বিক্রির মোট':'Total sales',BDT(income),income>0]] as const;
  const availableRecords=[transactions.length>0,items.length>0,dues.length>0,income>0].filter(Boolean).length;

  return <>
    <Heading eyebrow={copy.eyebrow} title={copy.title} sub={copy.sub}/>
    <section className="credit-hero panel">
      <div className="credit-copy"><span className="credit-label"><ShieldCheck size={15}/> {bn?'আপনার বর্তমান ব্যবসায়িক তথ্য':'YOUR CURRENT BUSINESS DATA'}</span><h2>{copy.story}<br/>{copy.story2}</h2><p>{copy.storySub}</p><button className="btn btn-primary" onClick={()=>document.getElementById('credit-checklist')?.scrollIntoView({behavior:'smooth'})}>{copy.checklist}<ArrowRightIcon/></button></div>
      <div className="score-dial"><div className="score-inner"><small>{bn?'লেনদেন':'TRANSACTIONS'}</small><strong>{transactions.length}</strong><span>{bn?'আপনার লেজার থেকে':'From your ledger'}</span></div></div><div className="hero-decoration"/>
    </section>
    <div className="content-grid credit-grid">
      <section className="panel"><div className="section-head"><div><h2>{copy.factors}</h2><p>{copy.factorsSub}</p></div><span className="sample-tag">{bn?'লাইভ তথ্য':'LIVE DATA'}</span></div>
        {factors.map((factor,index)=><div className="factor" key={factor.name}><div className="factor-line"><span><i className={`factor-icon factor-${index}`}><Check size={13}/></i>{factor.name}</span><b>{factor.value}</b></div></div>)}
      </section>
      <section className="panel"><div className="section-head"><div><h2>{copy.next}</h2><p>{copy.nextSub}</p></div><Sparkles size={18} className="muted-icon"/></div>
        {steps.map(([title,description],index)=><div className="step-row" key={title}><span className="step-num">0{index+1}</span><div><b>{title}</b><small>{description}</small></div><ChevronRight size={16}/></div>)}
      </section>
    </div>
    <section className="panel readiness" id="credit-checklist"><div className="section-head"><div><h2>{bn?'আপনার ব্যবসার রেকর্ড':'Your business records'}</h2><p>{bn?'এই সারাংশ আপনার সংরক্ষিত তথ্য থেকে তৈরি।':'This summary is built from your saved information.'}</p></div><span className="status-pill">{bn?`${availableRecords}/4 বিভাগ`:`${availableRecords}/4 sections`}</span></div>
      <div className="verify-grid">{verification.map(([title,description,complete])=><div className="verify-item" key={title}><span className={complete?'verified':'unverified'}>{complete?<Check size={15}/>:<FileText size={15}/>}</span><div><b>{title}</b><small>{description}</small></div><span className={`mini-status ${complete?'done':''}`}>{complete?copy.done:copy.todo}</span></div>)}</div>
      <p className="disclaimer">{bn?'এই সারাংশ আপনার সংরক্ষিত ব্যবসায়িক তথ্য দেখায়; এটি ঋণ বা অর্থায়নের নিশ্চয়তা নয়।':'This summary reflects your saved business information; it does not guarantee credit or financing.'}</p>
    </section>
  </>;
}
