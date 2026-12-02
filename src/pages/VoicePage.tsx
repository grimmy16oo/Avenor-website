import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronDown, ChevronRight, Mic2, ShieldCheck } from 'lucide-react';
import { BDT, type Transaction } from '../data/mockData';
import { Heading } from '../components/ui/shared';

type Props = { notify:(message:string)=>void; language:'bn'|'en'; transactions:Transaction[]; embedded?:boolean };

export default function Voice({notify,language,transactions,embedded=false}:Props) {
  const [recording,setRecording]=useState(false);
  const [recognitionLanguage,setRecognitionLanguage]=useState<'bn'|'en'>(language);
  const navigate=useNavigate();
  const bn=language==='bn';
  const copy=bn?{
    eyebrow:'হ্যান্ডস-ফ্রি হিসাব',title:'ভয়েস লেজার',sub:'স্বাভাবিকভাবে বলুন। সংরক্ষণের আগে এন্ট্রি দেখে নিন।',
    listening:'শুনছি…',ready:'আপনার কথা শুনতে প্রস্তুত',say:'বাংলা বা ইংরেজিতে বিক্রি বা খরচের তথ্য বলুন।',tap:'মাইক্রোফোনে চাপ দিয়ে কী হয়েছে বলুন।',
    stop:'রেকর্ডিং বন্ধ করুন',start:'রেকর্ড শুরু করুন',language:'ভয়েস শনাক্তকরণের ভাষা',privacy:'আপনার কণ্ঠ শুধু খসড়া এন্ট্রি তৈরিতে ব্যবহার হবে।',
    example:'সাম্প্রতিক লেনদেন',exampleSub:'আপনার খাতায় থাকা সর্বশেষ এন্ট্রি',sample:'লাইভ তথ্য',said:'বিবরণ',
    details:'লেনদেনের তথ্য',customer:'ক্রেতা / প্রাপক',items:'ধরন',total:'মোট টাকা',paid:'পেমেন্ট পদ্ধতি',due:'তারিখ',review:'লেনদেন দেখুন',
    captured:'ভয়েস নোট নেওয়া হয়েছে। খসড়া এন্ট্রি দেখে নিন。'
  }:{
    eyebrow:'HANDS-FREE BOOKKEEPING',title:'Voice ledger',sub:'Say it naturally. Review your entry before it’ saved.',
    listening:'Listening…',ready:'Ready when you are',say:'Say the sale or expense details in Bangla or English.',tap:'Tap the microphone and tell Avenor what happened.',
    stop:'Stop recording',start:'Start recording',language:'RECOGNITION LANGUAGE',privacy:'Your voice is only used to create a draft entry.',
    example:'Recent transaction',exampleSub:'The latest entry saved in your ledger',sample:'LIVE DATA',said:'DESCRIPTION',
    details:'Transaction details',customer:'Customer / payee',items:'Type',total:'Amount',paid:'Payment method',due:'Date',review:'View transactions',
    captured:'Voice note captured. Review the draft entry.'
  };
  const latest=transactions[0];
  const details=latest?[[copy.customer,latest.person],[copy.items,bn?(latest.type==='sale'?'আয়':'ব্যয়'):(latest.type==='sale'?'Income':'Expense')],[copy.total,BDT(latest.amount)],[copy.paid,latest.paymentMethod],[copy.due,latest.date]]:[];

  return <>
    {!embedded&&<Heading eyebrow={copy.eyebrow} title={copy.title} sub={copy.sub}/>}
    <section id={embedded?undefined:'voice-ledger'} className={`voice-layout${embedded?' embedded-voice-layout':''}`}>
      <div className="panel voice-card">
        <div className="voice-orb"><span><Mic2 size={30}/></span></div>
        <h2>{recording?copy.listening:copy.ready}</h2>
        <p>{recording?copy.say:copy.tap}</p>
        <button className={`record-button ${recording?'recording':''}`} onClick={()=>{setRecording(!recording);if(recording)notify(copy.captured)}}>
          {recording?<span className="record-stop"/>:<Mic2 size={19}/>} {recording?copy.stop:copy.start}
        </button>
        <div className="language-select" role="group" aria-label={copy.language}>
          <span>{copy.language}</span>
          <button type="button" className={recognitionLanguage==='bn'?'selected-lang':''} aria-pressed={recognitionLanguage==='bn'} onClick={()=>setRecognitionLanguage('bn')}>বাংলা {recognitionLanguage==='bn'&&<Check size={14}/>}</button>
          <button type="button" className={recognitionLanguage==='en'?'selected-lang':''} aria-pressed={recognitionLanguage==='en'} onClick={()=>setRecognitionLanguage('en')}>English {recognitionLanguage==='en'&&<Check size={14}/>}</button>
        </div>
        <div className="privacy-note"><ShieldCheck size={16}/> {copy.privacy}</div>
      </div>
      <div className="panel voice-example">
        <div className="section-head"><div><h2>{copy.example}</h2><p>{copy.exampleSub}</p></div><span className="sample-tag">{copy.sample}</span></div>
        {latest?<><div className="transcript"><small>{copy.said}</small><p>{latest.title}</p></div><div className="parsed-title"><Check size={15}/> {copy.details}</div>{details.map(([label,value])=><div className="parsed-row" key={label}><span>{label}</span><b>{value}</b></div>)}</>:<div className="transcript"><small>{copy.said}</small><p>{bn?'এখনও কোনো লেনদেন নথিভুক্ত হয়নি।':'No transactions have been recorded yet.'}</p></div>}
        <button className="btn btn-quiet full-btn" onClick={()=>navigate('/ledger')}>{copy.review} <ChevronRight size={15}/></button>
      </div>
    </section>
  </>;
}
