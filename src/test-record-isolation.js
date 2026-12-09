/**
 * Non-destructive, Supabase-backed test-data classification.
 * The original record collections remain intact. Only read-only projections are
 * filtered; editing and saving always use the original unfiltered snapshots.
 */
import {readCloudValue,exportCloudSnapshot} from './backend/cloud-store.js';
import {rpc} from './backend/supabase-rest.js';
import {schemas} from './process-schema.js';

const MASTER_KEYS=new Set(['dfab-erp-customers-v2','dfab-erp-vendors-v2','dfab-erp-prospects-v2']);
const DOCUMENT_KEYS=new Set([...Object.keys(schemas).map(name=>`dfab-erp-${name}`),'dfab-erp-sales-invoices-v2']);
let adminCanInclude=false;
let includeTests=false;
let flags={};
const TEST_CREATION_SESSION_KEY='dfab-erp-test-creation-mode';
// Read query flag at page entry, before SPA navigation removes the URL query.
if(typeof window!=='undefined'){
 const value=new URLSearchParams(window.location.search).get('test');
 if(value==='1'||value==='0')window.sessionStorage.setItem(TEST_CREATION_SESSION_KEY,value);
}
export function testCreationMode(){return adminCanInclude&&typeof window!=='undefined'&&window.sessionStorage.getItem(TEST_CREATION_SESSION_KEY)==='1';}
export function setTestCreationMode(enabled){
 if(!adminCanInclude)throw new Error('Administrator access required to create QA records.');
 window.sessionStorage.setItem(TEST_CREATION_SESSION_KEY,enabled?'1':'0');
 if(typeof window!=='undefined')window.dispatchEvent(new Event('erp-test-visibility-change'));
}

const normalize=value=>String(value??'').trim();
// These exact QA identities were explicitly identified for isolation. A saved
// administrator override (including false) always takes precedence.
const confirmedQaReferences=new Set(['SQ/26-27/00001','QT/26/0098','QT/26/0099','DC/26/0750','WK/26-27/00001']);
export function isConfirmedQaRecord(storageKey,record){
 const row=record?.legacyRow||record;
 const ref=record?.number??(Array.isArray(row)?row[storageKey==='dfab-erp-sales-invoices-v2'?1:0]:row?.code);
 if(confirmedQaReferences.has(normalize(ref).toUpperCase()))return true;
 const qa=value=>['QA TEST CUSTOMER - DO NOT PROCESS','QA TEST VENDOR - DO NOT ORDER'].includes(normalize(value).toUpperCase());
 if(Array.isArray(row)&&(MASTER_KEYS.has(storageKey)||DOCUMENT_KEYS.has(storageKey)))return row.some(qa)||qa(row.at(-1)?.header?.Customer)||qa(row.at(-1)?.header?.Vendor);
 if(qa(record?.party)||['Customer','Vendor','Supplier','Prospect'].some(field=>qa(record?.header?.[field])))return true;
 return false;
}
const metadata=()=>flags;
const rowMetadataTest=record=>Array.isArray(record)&&Boolean(record.at(-1)?.is_test);
export function testRecordId(storageKey,record){
  const row=record?.legacyRow||record;
  const number=record?.number??(Array.isArray(row)?row[storageKey==='dfab-erp-sales-invoices-v2'?1:0]:row?.id??row?.code);
  return `${storageKey}::${normalize(number)}`;
}
export function testRecordStatus(storageKey,record){
  const key=testRecordId(storageKey,record);
  const otherKey=storageKey==='dfab-process-Sales Invoice'?'dfab-erp-sales-invoices-v2':storageKey==='dfab-erp-sales-invoices-v2'?'dfab-process-Sales Invoice':storageKey.startsWith('dfab-process-')?`dfab-erp-${storageKey.slice('dfab-process-'.length)}`:storageKey.startsWith('dfab-erp-')?`dfab-process-${storageKey.slice('dfab-erp-'.length)}`:'';
  const alias=otherKey?metadata()[testRecordId(otherKey,record)]||{}:{};
  const stored=metadata()[key]||{};
  const reference=key.slice(key.indexOf('::')+2);
  const sidecar=otherKey.startsWith('dfab-process-')?readCloudValue(otherKey,{})?.[reference]:null;
  return {id:key,is_test:Boolean(stored.is_test??alias.is_test??(record?.is_test||sidecar?.is_test||rowMetadataTest(record)||isConfirmedQaRecord(storageKey,record)||isConfirmedQaRecord(otherKey,sidecar))),archived:Boolean(stored.archived??alias.archived??record?.archived??sidecar?.archived)};
}
export function includeTestRecords(){return adminCanInclude&&includeTests;}
export async function loadTestRecordFlags(accessToken){
  const rows=await rpc('erp_list_test_record_flags',{}, {accessToken});
  const next={};for(const row of rows||[])next[`${row.storage_key}::${row.record_ref}`]={is_test:Boolean(row.is_test),archived:Boolean(row.archived)};
  flags=next;
  if(typeof window!=='undefined')window.dispatchEvent(new Event('erp-cloud-change'));
  return rows?.length||0;
}
export function configureTestVisibility(isAdmin){
  adminCanInclude=Boolean(isAdmin);
  if(!adminCanInclude){includeTests=false;if(typeof window!=='undefined')window.sessionStorage.removeItem(TEST_CREATION_SESSION_KEY);}
}
export function setIncludeTestRecords(visible){
  if(visible&&!adminCanInclude)throw new Error('Administrator access required.');
  includeTests=Boolean(visible);
  if(typeof window!=='undefined'){window.dispatchEvent(new Event('erp-test-visibility-change'));window.dispatchEvent(new Event('erp-cloud-change'));}
}
export function isVisibleRecord(storageKey,record){
  const {is_test,archived}=testRecordStatus(storageKey,record);
  if(archived||is_test&&!includeTestRecords())return false;
  if(!MASTER_KEYS.has(storageKey)){
    const values=Array.isArray(record)?record.filter(v=>typeof v==='string'):[record?.party,...['Customer','Vendor','Supplier','Prospect'].map(k=>record?.header?.[k])];
    if(values.some(isTestParty))return false;
  }
  return true;
}
export function visibleRows(storageKey,rows){
  if(!Array.isArray(rows))return rows;
  return rows.filter(row=>isVisibleRecord(storageKey,row));
}
export function visibleDocuments(module,docs){return visibleRows(`dfab-process-${module}`,docs);}
export function visiblePartyOptions(storageKey,rows){return visibleRows(storageKey,rows);}
let partyCache=null;
function hiddenPartyValues(){
 const lists=[...MASTER_KEYS].map(key=>readCloudValue(key,[]));
 const include=includeTestRecords();
 if(partyCache&&partyCache.flags===flags&&partyCache.include===include&&lists.every((list,i)=>list===partyCache.lists[i]))return partyCache.values;
 const values=new Set();
 if(!include){values.add('qa test customer - do not process');values.add('qa test vendor - do not order');}
 [...MASTER_KEYS].forEach((key,i)=>{for(const row of lists[i]||[]){if(!Array.isArray(row))continue;const flag=testRecordStatus(key,row);if(flag.archived||flag.is_test&&!include){for(const v of [row[0],row[1]])if(v)values.add(normalize(v).toLowerCase());}}});
 partyCache={flags,include,lists,values};return values;
}
export function isTestParty(name){
 const needle=normalize(name).toLowerCase();
 return Boolean(needle&&hiddenPartyValues().has(needle));
}
/** No automatic classification by name: a human must confirm every test flag. */
export function testRecordInventory(snapshot=exportCloudSnapshot()){
  const records=[],seen=new Set();
  for(const [key,value]of Object.entries(snapshot)){
    if(!MASTER_KEYS.has(key)&&!DOCUMENT_KEYS.has(key)&&!key.startsWith('dfab-process-'))continue;
    const items=Array.isArray(value)?value:key.startsWith('dfab-process-')&&value&&typeof value==='object'?Object.values(value):[];
    for(const record of items){
      const id=testRecordId(key,record);
      if(id.endsWith('::')||seen.has(id))continue;
      seen.add(id);
      const status=testRecordStatus(key,record);
      const label=Array.isArray(record)?[record[key==='dfab-erp-sales-invoices-v2'?1:0],record[1],record[2]].filter(Boolean).join(' · '):[record?.number,record?.party||record?.header?.Customer].filter(Boolean).join(' · ');
      records.push({id,storageKey:key,label:label||id,...status});
    }
  }
  return records;
}
/** Atomic compare-and-swap; never rewrites or deletes real customer/document rows. */
// Exact, user-identified go-live cleanup list. This never matches a prefix or a party name.
export const GO_LIVE_TEST_RECORDS=Object.freeze([
 ...['00003','00004','00005','00006'].map(n=>({module:'Delivery Challan',number:`DC/26-27/${n}`})),
 {module:'Route Cards',number:'RC/26-27/00004'},
 ...['00004','00005','00006'].map(n=>({module:'Sales Orders',number:`SO/26-27/${n}`}))
]);
export function goLiveArchiveSelection(inventory){
 const matches=GO_LIVE_TEST_RECORDS.map(target=>({ ...target,records:inventory.filter(item=>['dfab-process-','dfab-erp-'].some(prefix=>item.id===`${prefix}${target.module}::${target.number}`))}));
 return {matches,missing:matches.filter(item=>!item.records.length),pending:matches.flatMap(item=>item.records.filter(record=>!record.archived))};
}
export async function updateTestRecord(id,patch,actor='Admin'){
  if(!adminCanInclude)throw new Error('Administrator access required.');
  if(!id||!patch||!Object.keys(patch).every(key=>['is_test','archived'].includes(key)))throw new Error('Invalid test-record change.');
  const original=testRecordInventory().find(item=>item.id===id);
  const old={is_test:Boolean(original?.is_test),archived:Boolean(original?.archived),...(metadata()[id]||{})};
  if(patch.archived===true&&!Boolean(patch.is_test??old.is_test))throw new Error('Only flagged test records can be archived.');
  const updated={...old,...patch,at:new Date().toISOString(),actor};
  const split=id.indexOf('::');if(split<1)throw new Error('Invalid record identity.');
  const storageKey=id.slice(0,split),reference=id.slice(split+2);
  const token=JSON.parse(localStorage.getItem('dfab-erp-supabase-session')||'{}').access_token;
  if(!token)throw new Error('Sign in again to update test records.');
  await rpc('erp_admin_set_test_record_flag',{
    p_storage_key:storageKey,p_record_ref:reference,p_is_test:Boolean(updated.is_test),p_archived:Boolean(updated.archived)
  },{accessToken:token});
  flags={...flags,[id]:updated};
  if(typeof window!=='undefined')window.dispatchEvent(new Event('erp-cloud-change'));
  return updated;
}

/** Server search results are filtered locally until the indexed RPC implements the metadata join. */
export function isVisibleSearchHit(hit){
  const reference=normalize(hit?.reference),page=normalize(hit?.page),type=normalize(hit?.type).toLowerCase();
  if(!reference)return false;
  const keys=type==='parties'?[`dfab-erp-${page.toLowerCase()}-v2`]:type==='products'?['dfab-erp-products-v3']:[`dfab-process-${page}`,`dfab-erp-${page}`,page==='Sales Invoice'?'dfab-erp-sales-invoices-v2':''];
  return keys.every(key=>{if(!key)return true;const data=readCloudValue(key,null);const record=Array.isArray(data)?data.find(row=>String(row?.[key==='dfab-erp-sales-invoices-v2'?1:0]||'')===reference):data?.[reference];return isVisibleRecord(key,record||{number:reference});});
}
/** For persisted report projections that contain record numbers/party names. */
export function visibleReportRows(rows){
  const hidden=new Set();
  if(!includeTestRecords()){
    const types={'SQ':'Sales Quotations','QT':'Sales Quotations','DC':'Delivery Challan','WK':'Work Order'};
    for(const ref of confirmedQaReferences){
      const module=types[ref.split('/')[0]];
      if(module&&!isVisibleRecord(`dfab-process-${module}`,{number:ref}))hidden.add(ref.toLowerCase());
    }
    hidden.add('qa test customer - do not process');
    hidden.add('qa test vendor - do not order');
  }
  for(const [key,entry]of Object.entries(metadata())){
    if(!entry.archived&&(!entry.is_test||includeTestRecords()))continue;
    const ref=key.split('::').slice(1).join('::');if(ref)hidden.add(ref.toLowerCase());
    if(/^(dfab-erp-(customers|vendors|prospects)-v2)::/.test(key)){
      for(const row of readCloudValue(key.split('::')[0],[]))if(Array.isArray(row)&&String(row[0])===ref){
        if(row[1])hidden.add(String(row[1]).toLowerCase());
      }
    }
  }
  for(const value of hiddenPartyValues())hidden.add(value);
  for(const [key,collection] of Object.entries(exportCloudSnapshot())){
    if(!DOCUMENT_KEYS.has(key)&&!key.startsWith('dfab-process-'))continue;
    if(!collection||key.startsWith('dfab-process-payments'))continue;
    const items=Array.isArray(collection)?collection:Object.values(collection);
    for(const item of items)if(!isVisibleRecord(key,item)){const ref=testRecordId(key,item).split('::').slice(1).join('::');if(ref)hidden.add(ref.toLowerCase());}
  }
  return Array.isArray(rows)?rows.filter(row=>!Array.isArray(row)||!row.some(value=>hidden.has(normalize(value).toLowerCase()))):[];
}

/** Pure predicate for regression tests and safe, deterministic read projections. */
export function recordVisibleUnderFlags(storageKey,record,recordFlags,include=false){
 const id=testRecordId(storageKey,record);
 const flag=recordFlags?.[id]||{};
 return !flag.archived&&(!flag.is_test||include);
}
