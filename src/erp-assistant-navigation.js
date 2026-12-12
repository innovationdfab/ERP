// Resolve only navigation vocabulary, never alter business data or free text.
import {enquiryReceivedDate} from './enquiry-mail-model.js';
import {dateBounds} from './erp-assistant-model.js';
const norm=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const aliases={'master':'masters','master section':'masters','master sections':'masters','production master':'production masters','other master':'other masters','transaction':'transactions','feature':'features','report':'reports','inquiry mail':'enquiry mail','enquiry email':'enquiry mail','inquiry email':'enquiry mail','enquiry':'enquiry mail','inquiry':'enquiry mail','query':'enquiry mail','product list':'list','purchase order':'purchase orders','sales enquiry':'sales enquiries','sales inquiry':'sales enquiries'};
const canon=s=>aliases[norm(s)]||norm(s);
export function menuInstruction(text,knowledge,context='',{}={}){
 const command=String(text).trim().replace(/[.!?]+$/,'').replace(/^(features?|masters?) (?:main )?section (?:select|open|navigate to) /i,'open $1 ');
 const m=command.match(/^(?:please\s+)?(?:(?:can|could|would) you\s+)?(open|expand|show|select|navigate(?: to)?|go to|click|move to)\s+(?:the\s+)?(.+)$/i);
 const raw=norm(m?m[2]:command);if(!raw||/\b(row|record|button|today|yesterday|then|and|field|dropdown|item|filter|print|save|approve|delete|edit|create|type|enter|search|fill|change)\b/.test(raw))return null;
 const explicitPage=/\bpage$/.test(raw),explicitTab=/\btab$/.test(raw);
 if(explicitTab)return null; // The existing active-screen controller owns tabs.
 const stripped=raw.replace(/\s+(?:main section|sub section|section|menu|module|page)$/,'');
 const target=canon(stripped);const entries=knowledge?.entries||[],groups=knowledge?.groups||[];
 const groupMatches=groups.filter(g=>canon(g.path.replaceAll('/',' '))===target||canon(g.label)===target);
 if(!explicitPage&&groupMatches.length===1)return {kind:'group',...groupMatches[0]};
 if(!explicitPage&&groupMatches.length>1){const inContext=groupMatches.filter(g=>context&&g.path.startsWith(context+'/'));return inContext.length===1?{kind:'group',...inContext[0]}:{kind:'ambiguous'};}
 // Bare names may expand an actual group, but never select a data page.
 if(!m)return null;
 if(/^show$/i.test(m[1])&&!explicitPage&&!/\b(?:section|menu|module)$/.test(raw))return null;
 const candidates=entries.flatMap(e=>(e.paths||[]).map(p=>({page:e.page,path:p.split(' → ').join('/'),label:p.split(' → ').at(-1)})));
 const scoped=context?candidates.filter(e=>e.path.startsWith(context+'/')):[];
 const scopedTarget=target==='enquiry mail'&&!/mail|email/.test(stripped)&&context!=='Features'?stripped:target;
 const fullTarget=raw.replace(/\b(?:main section|sub section|section|menu|module|page|select|open)\b/g,' ').replace(/\s+/g,' ').trim();
 const explicit=candidates.filter(e=>norm(e.path.replaceAll('/',' '))===fullTarget||norm(e.path.replaceAll('/',' '))===raw||norm(e.path.replaceAll('/',' '))===target||/^(?:features?|feature) (?:enquiry|inquiry|query|enquiry mail|inquiry mail)$/.test(fullTarget)&&e.page==='Enquiry Mail');
 if(explicit.length===1)return {kind:'page',...explicit[0]};
 // Select/Click on a non-navigation screen belongs to the existing screen controller.
 if(/^(?:select|click|show)$/i.test(m[1])&&!context&&!/\b(?:page|section|menu|module)$/.test(raw))return null;
 for(const pool of [scoped,candidates]){
  const lookup=pool===scoped?target:scopedTarget;
  const exact=pool.filter(e=>norm(e.label)===stripped||norm(e.label)===lookup||norm(e.page)===stripped||norm(e.page)===lookup);
  const pages=[...new Set(exact.map(e=>e.page))];if(pages.length===1)return {kind:'page',...exact[0]};if(pages.length>1)return {kind:'ambiguous'};
 }
 return null;
}
// Preserve the spoken transcript exactly; no alternative substitution.
export function correctedNavigationSpeech(text){return String(text);}
export function mailboxInstruction(text,currentPage,context=''){
 const q=norm(text);const explicit=/\b(?:enquiry|inquiry|query|rfq) (?:mail|email|inbox|emails|mails)\b|\bfeatures?\b/.test(q);
 if(!explicit&&currentPage!=='Enquiry Mail'&&context!=='Features')return null;
 if(/\bsales (?:enquiry|enquiries|inquiry|inquiries)\b/.test(q)&&!/\b(?:mail|email|inbox)\b/.test(q))return null;
 if(!/\b(?:check|find|any|new|how many|count|received|receive|list)\b/.test(q)||!/\b(?:enquir(?:y|ies)|inquir(?:y|ies)|quer(?:y|ies)|rfqs?|mails?|emails?)\b/.test(q))return null;
 if(/\b(?:for|from|between|before|after|last week|this week|unread|not imported|unimported)\b/.test(q))return null;
 return {date:/\byesterday\b/.test(q)?'yesterday':/\bthis month\b/.test(q)?'month':/\blast month\b/.test(q)?'last_month':'today',existence:/\b(?:any|is there|are there)\b/.test(q)&&!/\b(?:how many|count|list)\b/.test(q)};
}
export async function countEnquiryMail(read,{date='today',today,isCurrent=()=>true,maxPages=10,existence=false}={}){
 const {from,to}=dateBounds(date,today);const scope=date==='month'?'this month':date==='last_month'?'last month':date;const seen=new Set();let count=0,unknown=0,complete=false;
 for(let page=1;page<=maxPages;page++){
  if(!isCurrent())throw Error('Request cancelled.');const data=await read(page);if(!isCurrent())throw Error('Request cancelled.');
  if(!Array.isArray(data?.messages)||typeof data.hasMore!=='boolean')throw Error('Could not verify the enquiry mailbox response.');
  for(const mail of data.messages){if(!mail?.key||seen.has(mail.key))continue;seen.add(mail.key);const d=enquiryReceivedDate(mail.received);if(!d){unknown++;continue;}if(d>=from&&d<=to)count++;}
  if(existence&&count>0)return {count,text:`Yes, at least ${count} enquiry email${count===1?'':'s'} received ${scope}.`};
  if(!data.hasMore){complete=true;break;}
 }
 if(existence&&!count&&!complete)return {count,text:`No enquiry emails found ${scope} in the first ${maxPages} mailbox pages. More pages remain.`};
 return {count,text:`${complete?'':'At least '}${count} enquiry email${count===1?'':'s'} received ${scope}.${complete?'':' Checked the first '+maxPages+' mailbox pages.'}${unknown?' '+unknown+' undated email(s) excluded.':''}`};
}
