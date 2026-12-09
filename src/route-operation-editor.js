import {newOperation} from './process-schema.js';
import {routeOperationsIssue} from './engineering-master-readiness.js';

const text=value=>typeof value==='string'?value.trim():typeof value==='number'?String(value):'';
const same=(a,b)=>text(a).toUpperCase()===text(b).toUpperCase();
export const routeOperations=doc=>Array.isArray(doc?.operations)?doc.operations:[];
export function routeOperationEditIssue(doc,canWrite,links=[]){
 if(!canWrite)return 'Your role cannot edit this route card.';
 if(doc?.number&&links.some(link=>link.from===doc.module&&link.reference===doc.number))return 'This route card already has downstream records. Open the linked records; changing the source would break traceability.';
 return '';
}
export function appendRouteOperation(doc){
 return {...doc,operations:[...routeOperations(doc),{...newOperation(),setupTime:'',cycleTime:''}]};
}
export function changeRouteOperation(doc,id,key,value){
 return {...doc,operations:routeOperations(doc).map(op=>op.id===id?{...op,[key]:value}:op)};
}
export function loadRouteMasterOperations(doc,rows,details){
 const requested=text(doc.header?.['Master Route Card No']);
 if(!requested)throw new Error('Select a Master Route Card No in Details or Operations first.');
 const matches=(Array.isArray(rows)?rows:[]).filter(row=>Array.isArray(row)&&same(row[0],requested));
 if(matches.length!==1)throw new Error(`Master route card ${requested} ${matches.length?'is ambiguous':'was not found'}. Select the saved master.`);
 const row=matches[0],number=text(row[0]),revision=text(row[3]);
 if(text(row[5]).toUpperCase()!=='ACTIVE')throw new Error(`Master route card ${number} is not ACTIVE. Approve and activate it in Masters → Route Card before loading.`);
 const requestedRevision=text(doc.header?.Revision);
 if(requestedRevision&&!same(requestedRevision,revision))throw new Error(`Master route card ${number} has revision ${revision||'(blank)'}, not ${requestedRevision}. Select the correct revision.`);
 const lines=details?.[number]?.lines;
 if(!Array.isArray(lines)||!lines.length)throw new Error(`Master route card ${number} (${revision||'no revision'}) has no saved operations. Add and approve its actual processes in Masters → Route Card, or use Add Process here.`);
 // Keep the compatibility of historical saved masters (optional times), but
 // never invent a process, completion, machine, or QC result.
 const issue=routeOperationsIssue(lines.map(line=>({...line,setup:line?.setup||'0',cycle:line?.cycle||'0'})));
 if(issue)throw new Error(`Master route card ${number}: ${issue} Correct the master or add verified operations manually.`);
 const operations=lines.map(line=>({...newOperation(),process:text(line.process),type:text(line.type)||'In-house',workcenter:text(line.workCenter),machine:text(line.machine),vendor:text(line.vendor),qcRequired:!same(line.qc,'No'),setupTime:text(line.setup),cycleTime:text(line.cycle),remarks:text(line.remarks)}));
 return {...doc,header:{...doc.header,'Master Route Card No':number,Revision:revision},operations};
}
