import {nextStages,schemas} from './process-schema.js';
import {reservedSourceQuantity} from './process-fetch.js';
import {todayISO} from './erp-utils.js';

export const pendingTaskKey=task=>JSON.stringify([task.module,task.number]);
const statusOf=doc=>String(doc.status||'').trim().toUpperCase();
const terminal=new Set(['REJECTED','CANCELLED','CANCELED','CLOSED','COMPLETED','PAID','SETTLED','VOID']);
const processed=new Set(['APPROVED','RELEASED','PASSED','ACCEPTED','COMPLETED','DISPATCHED','DELIVERED','CLOSED','PAID','SETTLED']);
const validQty=n=>Number.isFinite(Number(n))&&Number(n)>0;
function fullyHandedOver(task,target){
 const completed=(task.children||[]).filter(child=>child.module===target&&processed.has(statusOf(child)));
 return Boolean(task.lines?.length)&&task.lines.every(line=>line.id&&validQty(line.quantity)&&
  completed.reduce((sum,child)=>sum+reservedSourceQuantity(child,line),0)+1e-6>=Number(line.quantity));
}
function settled(task){
 if(!['Sales Invoice','Purchase','Service Invoice'].includes(task.module)||!processed.has(statusOf(task))||!validQty(task.total))return false;
 const unique=new Map((task.payments||[]).filter(p=>p.id).map(p=>[p.id,p]));
 return [...unique.values()].reduce((sum,p)=>sum+Number(p.amount||0)+Number(p.tds||0)+Number(p.ld||0),0)+0.005>=Number(task.total);
}
/** Source assignment remains actionable through a draft/partial handoff. */
export function pendingAssignments(rows,overrides={},today=todayISO()){
 const seen=new Set(),result=[];
 for(const task of rows||[]){
  if(!schemas[task.module]||!task.number||!task.assignment?.user||terminal.has(statusOf(task)))continue;
  const key=pendingTaskKey(task);if(seen.has(key))continue;seen.add(key);
  const stages=nextStages({...task,workflowNext:overrides[task.module]?.target_page});
  // A real, saved branch copied the source assignment. Prefer that handoff
  // over a guessed SOP primary stage; never combine quantities across branches.
  const assignedBranches=stages.filter(stage=>(task.children||[]).some(c=>c.module===stage&&String(c.assignedToUser||'').trim().toLowerCase()===String(task.assignment.user).trim().toLowerCase()&&!['REJECTED','CANCELLED','CANCELED','VOID'].includes(statusOf(c))));
  const target=assignedBranches[0]||stages[0]||'';
  if((assignedBranches.length?assignedBranches.every(stage=>fullyHandedOver(task,stage)):fullyHandedOver(task,target))||settled(task))continue;
  const due=task.assignment.due||'',overdue=/^\d{4}-\d{2}-\d{2}$/.test(due)&&due<today;
  result.push({...task,target,overdue});
 }
 return result.sort((a,b)=>Number(b.overdue)-Number(a.overdue)||(a.assignment.due||'9999').localeCompare(b.assignment.due||'9999')||a.number.localeCompare(b.number));
}
export function newlyAssigned(previous,current){
 const existing=new Set(previous.map(pendingTaskKey));
 return current.filter(task=>!existing.has(pendingTaskKey(task)));
}
