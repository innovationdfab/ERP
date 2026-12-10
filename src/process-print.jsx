import {sourceLineHsn} from './process-fetch.js';
import React,{useEffect,useMemo,useRef} from 'react';
import {processDocuments} from './process-store.js';
import {lineAmounts,documentAmounts} from './process-rules.js';
import './process-print.css';

const allowed=new Set(['Sales Quotations','Sales Orders','Work Order','Purchase Orders','GRN','Delivery Challan','Sales Invoice','Production Output']);
const number=value=>Number(value||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});

const smallWords=['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
const tensWords=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
function wordsBelowThousand(n){if(n<20)return smallWords[n];if(n<100)return `${tensWords[Math.floor(n/10)]}${n%10?' '+smallWords[n%10]:''}`;return `${smallWords[Math.floor(n/100)]} Hundred${n%100?' '+wordsBelowThousand(n%100):''}`;}
export function amountInWords(value){
 const amount=Math.round(Number(value)*100);if(!Number.isSafeInteger(amount)||amount<0)return 'Amount unavailable';
 let rupees=Math.floor(amount/100),paise=amount%100;
 const parts=[];
 for(const [unit,label] of [[10000000,'Crore'],[100000,'Lakh'],[1000,'Thousand']]){
  const count=Math.floor(rupees/unit);if(count){parts.push(`${count<1000?wordsBelowThousand(count):amountInWords(count).replace(/ Rupees Only$/, '')} ${label}`);rupees%=unit;}
 }
 if(rupees)parts.push(wordsBelowThousand(rupees));
 return `${parts.join(' ')||'Zero'} Rupees${paise?' and '+wordsBelowThousand(paise)+' Paise':''} Only`;
}

export function processPrintPath(module,reference){
 if(!allowed.has(module)||!reference)throw new Error('No printable document selected.');
 return `/print/${encodeURIComponent(module)}/${encodeURIComponent(reference)}`;
}
export function ProcessPrintPage({configs,canView}){
 const segments=window.location.pathname.split('/').slice(2);
 let module='',reference='';
 try{module=decodeURIComponent(segments[0]||'');reference=decodeURIComponent(segments.slice(1).join('/')||'');}catch{return <main role="alert">Invalid print URL.</main>}
 const permitted=allowed.has(module)&&canView(module);
 const doc=useMemo(()=>permitted?processDocuments(module,configs).find(item=>item.number===reference):null,[module,reference,configs,permitted]);
 const printedReference=useRef('');
 useEffect(()=>{if(!doc)return;const key=`${module}/${reference}`;if(printedReference.current===key)return;
  const timer=window.setTimeout(()=>{printedReference.current=key;window.print();},350);
  return()=>window.clearTimeout(timer);
 },[doc,module,reference]);
 if(!permitted)return <main className="erp-print-error" role="alert">You do not have permission to print this document.</main>;
 if(!doc)return <main className="erp-print-error" role="alert">Document not found in the authenticated ERP records. Return to its register and try again.</main>;
 const calculated=documentAmounts(doc),total=doc.legacy?Number(doc.total||0):calculated.gross;
 const partyLabel=['Purchase Orders','GRN'].includes(module)?'Vendor':'Customer';
 const partyAddress=doc.header?.['Customer Address']||doc.header?.['Vendor Address']||doc.header?.['Billing Address']||doc.header?.['Party Address']||doc.header?.Address||'';
 const partyGstin=doc.header?.['Customer GSTIN']||doc.header?.['Vendor GSTIN']||doc.header?.['Party GSTIN']||doc.header?.GSTIN||'';
 return <main className="erp-print-sheet">
   <div className="erp-print-controls"><button onClick={()=>window.print()}>Print / Save as PDF</button><button onClick={()=>window.close()}>Close</button></div>
   <header><div><strong>DFAB STAINLESS SYSTEMS PVT LTD</strong><p>Manufacturing and fabrication · Official ERP document</p></div><div><h1>{module.replace(/s$/,'')}</h1><b>{doc.number}</b></div></header>
   <section className="erp-print-meta"><div><span>{partyLabel}</span><strong>{doc.party||'—'}</strong>{partyAddress&&<span className="erp-print-party-detail">{partyAddress}</span>}{partyGstin&&<span className="erp-print-party-detail">GSTIN: {partyGstin}</span>}</div><div><span>Date</span><strong>{doc.date}</strong></div><div><span>Status</span><strong>{doc.status}</strong></div><div><span>Reference</span><strong>{doc.source?.number||doc.references?.['Sales Orders']||'—'}</strong></div></section>
   <table><thead><tr><th>#</th><th>Code</th><th>Description</th><th>HSN</th><th>Qty</th><th>UOM</th><th>Rate</th><th>Taxable</th><th>CGST</th><th>SGST</th><th>IGST</th><th>Amount</th></tr></thead><tbody>{(doc.lines||[]).map((line,i)=>{const a=lineAmounts(line);return <tr key={line.id||i}><td>{i+1}</td><td>{line.code}</td><td>{line.description}</td><td>{sourceLineHsn(line)||'—'}</td><td>{line.quantity}</td><td>{line.uom}</td><td>{number(line.rate)}</td><td>{number(a.taxable)}</td><td>{number(a.cgst)}</td><td>{number(a.sgst)}</td><td>{number(a.igst)}</td><td>{number(a.gross)}</td></tr>})}</tbody></table>
   <section className="erp-print-summary"><div><p><b>Amount in words:</b> {amountInWords(total)}</p>{['Terms of payment','Payment Terms','Scope Of Work','Remarks'].filter(k=>doc.header?.[k]).map(k=><p key={k}><b>{k}:</b> {doc.header[k]}</p>)}</div><div><p>Taxable <b>{number(calculated.taxable)}</b></p><p>CGST <b>{number(calculated.cgst)}</b></p><p>SGST <b>{number(calculated.sgst)}</b></p><p>IGST <b>{number(calculated.igst)}</b></p><p>Adjustment <b>{number(doc.adjustment)}</b></p><p className="erp-print-grand">Grand total <b>{number(total)}</b></p></div></section>
   <footer><div>Prepared by</div><div>Checked by</div><div>Authorized signature</div></footer>
   <p className="erp-print-note">Generated from the saved ERP document. Internal production cost sheets are excluded from customer copies.</p>
 </main>;
}
