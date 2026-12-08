/** Party identities are resolved solely from the confirmed ERP master lists. */
import {visiblePartyOptions} from './test-record-isolation.js';
import {readStored} from './erp-utils.js';
const source={Customer:'dfab-erp-customers-v2',Prospect:'dfab-erp-prospects-v2',Vendor:'dfab-erp-vendors-v2',Supplier:'dfab-erp-vendors-v2'};
export function partyMasterOptions(label){
 const key=source[label];if(!key)return [];
 const primary=readStored(key,[]);const fallback=label==='Prospect'&&(!Array.isArray(primary)||primary.length===0);const rows=fallback?readStored('dfab-erp-customers-v2',[]):primary;
 return [...new Set(visiblePartyOptions(fallback?'dfab-erp-customers-v2':key,Array.isArray(rows)?rows:[]).filter(row=>Array.isArray(row)&&row.length).flatMap(row=>[row[1]||row[0]]).map(v=>String(v||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
}
export function partyMasterIssue(doc){
 const type=({ 'Sales Enquiries':'Prospect','Sales Quotations':'Prospect' })[doc.module]||null;
 const label=type||doc.partyType;
 const master=label||({Customer:'Customer',Prospect:'Prospect',Vendor:'Vendor',Supplier:'Supplier'})[doc.expectedParty];
 if(!master)return '';
 const options=partyMasterOptions(master);
 return options.includes(String(doc.party||'').trim())?'':`Select an existing ${master.toLowerCase()} from Masters before saving. Free-text parties are not accepted.`;
}
