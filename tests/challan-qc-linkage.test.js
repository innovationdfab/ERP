import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
import {freshDocument,snapshotForEdit,linkedChallanInvoices,forwardProcessDocument,takePendingOpen,currentChallanDocument} from '../src/process-store.js';
import {newLine} from '../src/process-schema.js';
import {applyFetch,fetchSourceTypes,fetchSourceIssue,fetchAvailability,challanSalesOrder,withChallanCustomer,validateFetchedDocument,prepareChallanQcLink} from '../src/process-fetch.js';
import {validateReleaseChain,validateDocument,canForward} from '../src/process-rules.js';
import {setCloudAccessToken,writeCloudValue} from '../src/backend/cloud-store.js';
const read=path=>readFileSync(new URL(`../${path}`,import.meta.url),'utf8');
const line={...newLine(),id:'so-line',code:'PRD-TEST',description:'Test item',quantity:'2',uom:'Nos',rate:'100',hsn:'73089090'};
const assignment={user:'U-TEST',department:'Accounts',due:'2026-12-20'};
const make=(module,number,party,status,other={})=>({...freshDocument(module),number,party,status,date:'2026-12-09',assignment,lines:[line],...other});
const sourceRef=doc=>({module:doc.module,number:doc.number});
function fixture(){
 const so=make('Sales Orders','SO/TEST','ALPHA TRADING CO','APPROVED');
 const wo=make('Work Order','WK/TEST','ALPHA TRADING CO','RELEASED',{source:sourceRef(so),lines:[{...line,id:'wo-line',sourceLineId:line.id,rootLineId:line.id}]});
 const op=make('Production Output','OP/TEST','ALPHA TRADING CO','ACCEPTED',{source:sourceRef(wo),lines:[{...wo.lines[0],id:'op-line',sourceLineId:wo.lines[0].id}]});
 const qc=make('Outward QC','OQ/TEST','Sri Vivekananda Research Laboratories','PASSED',{source:sourceRef(op),lines:[{...op.lines[0],id:'qc-line',sourceLineId:op.lines[0].id}],inspection:{result:'Passed',accepted:'2',rejected:'0',inspector:'U-TEST'}});
 const dc=make('Delivery Challan','DC/TEST',qc.party,'DRAFT',{source:sourceRef(so),references:{'Sales Orders':so.number},header:{'Due Date':'2027-01-07',Remarks:'Keep manual details'},lines:[{...line,id:'dc-old-line',sourceLineId:line.id,rootLineId:line.id}],fetch:{version:2,partyValue:qc.party}});
 return {so,wo,op,qc,dc,documents:[so,wo,op,qc,dc]};
}
test('dispatch fetch defaults to Outward QC, rejects non-passed QC and preserves published flow gates',()=>{
 const {qc}=fixture();assert.equal(fetchSourceTypes('Delivery Challan')[0],'Outward QC');assert.equal(fetchSourceIssue(qc,'Delivery Challan'),'');
 for(const source of [{...qc,status:'APPROVED'},{...qc,inspection:{result:'Rejected'}}])assert.match(fetchSourceIssue(source,'Delivery Challan'),/pass/i);
 assert.match(fetchSourceIssue({...qc,workflowNext:'Work Order'},'Delivery Challan'),/next-stage/);
 assert.match(fetchSourceIssue({...qc,workflowNext:'Delivery Challan',workflowGates:['COMPLETED']},'Delivery Challan'),/gate/);
});
test('existing wrong-vendor Challan can fetch QC through complete saved job lineage and preserve due date/assignment',()=>{
 const {qc,dc,so,documents}=fixture();assert.equal(challanSalesOrder(qc,documents)?.number,so.number);
 const result=applyFetch(dc,qc,{'qc-line':2},documents);
 assert.equal(result.number,dc.number);assert.equal(result.party,so.party);assert.equal(result.header.Customer,so.party);assert.equal(result.header['Due Date'],'2027-01-07');assert.equal(result.header.Remarks,'Keep manual details');assert.deepEqual(result.assignment,assignment);
 assert.deepEqual(result.source,sourceRef(qc));assert.equal(result.references['Outward QC'],qc.number);assert.equal(result.references['Sales Orders'],so.number);assert.equal(result.lines[0].sourceLineId,'qc-line');assert.equal(result.lines[0].rootLineId,'so-line');assert.equal(result.lines[0].quantity,'2');
 assert.equal(validateFetchedDocument(result,documents),'');assert.equal(validateReleaseChain({...result,status:'APPROVED'},documents),'');assert.equal(validateDocument({...result,status:'APPROVED'}),'');assert.equal(dc.party,qc.party);
});
test('dispatch re-fetch cannot silently move an existing Challan to a different Sales Order or invent a customer',()=>{
 const {qc,dc,so,documents}=fixture();const other={...so,number:'SO/OTHER',party:'Other Customer'};
 const otherQc={...qc,source:sourceRef(other)};assert.throws(()=>applyFetch(dc,otherQc,{'qc-line':1},[...documents,other]),/different Sales Order/);
 const noOrder={...qc,source:undefined,references:{}};assert.equal(applyFetch(freshDocument('Delivery Challan'),noOrder,{'qc-line':1},[noOrder]).party,'');
 const cyclic={...qc,source:sourceRef(qc)};assert.equal(challanSalesOrder(cyclic,[cyclic]),null);
});
test('legacy QC references resolve only a unique saved order; own existing reservation remains fetchable',()=>{
 const {dc,qc,so,wo,documents}=fixture();const olderQc={...qc,source:undefined,references:{'Work Order':wo.number}};
 assert.equal(challanSalesOrder(olderQc,documents)?.number,so.number);
 const conflicting={...olderQc,references:{...olderQc.references,'Sales Orders':'SO/OTHER'}};assert.equal(challanSalesOrder(conflicting,documents),null);
 const linked=applyFetch(dc,qc,{'qc-line':2},documents);
 assert.equal(fetchAvailability(qc,'Delivery Challan',[linked],linked.number)[0].pending,2);
 assert.equal(fetchAvailability(qc,'Delivery Challan',[linked])[0].pending,0);
});
test('save normalizer restores the database QC reference only from an actual source and leaves unrelated documents untouched',()=>{
 const {dc,qc,so,documents}=fixture();const legacy={...dc,source:sourceRef(qc),references:{}};
 const corrected=withChallanCustomer(legacy,documents);assert.equal(corrected.party,so.party);assert.equal(corrected.references['Outward QC'],qc.number);assert.equal(corrected.references['Sales Orders'],so.number);assert.equal(corrected.header['Due Date'],dc.header['Due Date']);assert.equal(legacy.party,qc.party);
 const noQC=withChallanCustomer(dc,documents);assert.equal(noQC.references['Outward QC'],undefined);assert.match(validateReleaseChain({...noQC,status:'APPROVED'},documents),/outward QC/i);
 assert.equal(withChallanCustomer(qc,documents),qc);
});
test('released Challan keeps the customer and due date when fetching the Sales Invoice',()=>{
 const {dc,qc,so,documents}=fixture();const released={...applyFetch(dc,qc,{'qc-line':2},documents),status:'APPROVED'};
 const invoice=applyFetch({...freshDocument('Sales Invoice'),date:'2026-12-09'},released,{[released.lines[0].id]:2},[...documents.filter(d=>d!==dc),released]);
 assert.equal(invoice.party,so.party);assert.equal(invoice.header['Due Date'],'2027-01-07');assert.equal(invoice.references['Outward QC'],qc.number);assert.equal(invoice.references['Delivery Challan'],dc.number);assert.equal(invoice.lines[0].hsn,'73089090');
 assert.equal(validateReleaseChain({...invoice,status:'RELEASED'},[released]),'');
});
// Exercise the real dialog event handlers without a browser or Supabase connection.
test('Fetch dialog opens on Outward QC, exposes the sales customer and calls onFetch with saved lineage',()=>{
 const {dc,qc,so,documents}=fixture();const source=read('src/process-fetch-ui.jsx');
 const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React,esModuleInterop:true,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(compiled.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
 let cursor=0,tree,result;const slots=[];
 const state=initial=>{const i=cursor++;if(!Object.hasOwn(slots,i))slots[i]=typeof initial==='function'?initial():initial;return [slots[i],value=>{slots[i]=typeof value==='function'?value(slots[i]):value;}];};
 const react={createElement:(type,props,...children)=>({type,props:{...props,children}}),useState:state,useRef:initial=>state({current:initial})[0],useEffect:()=>{}};
 const require=id=>id==='react'?{__esModule:true,default:react,...react}:id==='react-dom'?{createPortal:node=>node}:id==='./process-fetch.js'?{fetchSourceTypes,fetchSourceIssue,fetchAvailability,applyFetch,challanSalesOrder}:id==='./filter-rules.js'?{matchesSearch:()=>true,withinDateRange:()=>true}:id==='./date-input.jsx'?{DateInput:()=>null}:null;
 const exports={};runInNewContext(compiled.outputText,{require,exports,document:{body:{}},console});
 const render=()=>{cursor=0;tree=exports.FetchDialog({doc:dc,documents,reservationDocuments:documents,onClose:()=>{},onFetch:value=>{result=value;}});};
 const children=node=>Array.isArray(node)?node.flatMap(children):node&&typeof node==='object'?[node,...children(node.props?.children)]:[];
 const text=node=>Array.isArray(node)?node.map(text).join(''):node&&typeof node==='object'?text(node.props?.children):typeof node==='string'||typeof node==='number'?String(node):'';
 const find=(label)=>children(tree).find(n=>n.props?.['aria-label']===label);
 render();assert.equal(find('Fetch source type').props.value,'Outward QC');assert.match(text(find('Fetch source document')),/ALPHA TRADING CO/);assert.doesNotMatch(text(find('Fetch source document')),/Sri Vivekananda/);
 find('Fetch source document').props.onChange({target:{value:qc.number}});render();find('Replace current lines').props.onChange({target:{checked:true}});render();
 const button=children(tree).find(n=>n.type==='button'&&text(n).startsWith('Fetch selected items'));assert.equal(Boolean(button.props.disabled),false);button.props.onClick();assert.equal(result?.party,so.party);assert.equal(result?.references['Outward QC'],qc.number);
});
test('actual saveProcessDocument includes the corrected customer and both QC/order references in its atomic commit',async()=>{
 const {dc,qc,so,wo,op}=fixture();const old={...dc,source:sourceRef(qc),references:{},fetch:undefined,lines:[{...qc.lines[0],id:'dc-line',sourceLineId:'qc-line'}]};
 setCloudAccessToken('fixture-dispatch');try{
  writeCloudValue('dfab-erp-customers-v2',[['C-TEST',so.party]]);writeCloudValue('dfab-erp-vendors-v2',[['V-TEST',qc.party]]);
  for(const d of [so,wo,op,qc,old])writeCloudValue(`dfab-process-${d.module}`,{[d.number]:d});
  let committed;globalThis.__erpChallanTestCommit=async(changes,expected,action)=>{committed={changes,expected,action};};
  const backendUrl=new URL('../src/backend/cloud-store.js',import.meta.url).href;
  const source=read('src/process-store.js').replace("import {exportCloudSnapshot,commitProcessChanges,commitNumberedProcess,nextProcessNumber} from './backend/cloud-store.js';",`import {exportCloudSnapshot,commitNumberedProcess,nextProcessNumber} from '${backendUrl}'; const commitProcessChanges=(...args)=>globalThis.__erpChallanTestCommit(...args);`).replace(/from ['"](\.\/[^'"]+)['"]/g,(_,relative)=>`from '${new URL(`../src/${relative}`,import.meta.url).href}'`);
  const store=await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
  const saved=await store.saveProcessDocument({...old,status:'APPROVED'}, {'Delivery Challan':{columns:['DC No','Customer','SO No','Product','Qty','Vehicle','Status']}},snapshotForEdit(),'approve');
  assert.equal(saved.party,so.party);assert.equal(committed.action,'approve');const payload=committed.changes['dfab-process-Delivery Challan'][old.number];assert.equal(payload.references['Outward QC'],qc.number);assert.equal(payload.references['Sales Orders'],so.number);assert.equal(payload.header.Customer,so.party);assert.equal(committed.changes['dfab-erp-Delivery Challan'][0][1],so.party);assert.equal(payload.status,'APPROVED');
 }finally{delete globalThis.__erpChallanTestCommit;setCloudAccessToken('');}
});
test('route-card instructions and required date are visible without changing existing route guards',()=>{
 const workspace=read('src/process-workspace.jsx');assert.match(workspace,/Choose an active Master Route Card No from the dropdown/);assert.match(workspace,/This master has no saved operations/);assert.match(workspace,/Task target date \* is required before release/);assert.match(workspace,/aria-describedby="route-master-guide"/);
});

test('existing Challan with only the saved SO header resolves the customer; conflicting QC cannot relink it',()=>{
 const {dc,so,qc,documents}=fixture();
 const old={...dc,source:undefined,root:undefined,references:{},header:{...dc.header,'SO No':so.number,Vendor:qc.party}};
 const corrected=withChallanCustomer(old,documents);assert.equal(corrected.party,so.party);assert.equal(corrected.header.Customer,so.party);assert.equal(Object.hasOwn(corrected.header,'Vendor'),false);
 assert.throws(()=>applyFetch(old,{...qc,source:undefined,root:undefined,references:{}},{'qc-line':2},documents),/no verified Sales Order/);
});
test('direct QC link preserves existing quantity, commercial values, line identity, dates and assignment',()=>{
 const {dc,qc,documents}=fixture();const original={...dc,lines:[{...dc.lines[0],rate:'275',discount:'5',hsn:'73089090'}],charges:[{description:'Packing',amount:'35',cgst:'0',sgst:'0',igst:'0'}],adjustment:'1'};
 const fetched=applyFetch(original,qc,{'qc-line':2},documents);
 const linked=prepareChallanQcLink(original,fetched,documents);
 assert.equal(linked.lines[0].id,original.lines[0].id);assert.equal(linked.lines[0].rate,'275');assert.equal(linked.lines[0].discount,'5');assert.equal(linked.lines[0].sourceLineId,'qc-line');assert.equal(linked.lines[0].quantity,'2');assert.deepEqual(linked.charges,original.charges);assert.equal(linked.adjustment,'1');assert.equal(linked.header['Due Date'],original.header['Due Date']);assert.deepEqual(linked.assignment,original.assignment);
 assert.throws(()=>prepareChallanQcLink(original,applyFetch(original,qc,{'qc-line':1},documents),documents),/quantities or item identity differ/);
});
test('approved Challan can continue under the ordinary invoice gate without bypassing a deliberately stricter gate',()=>{
 const {dc}=fixture();const approved={...dc,status:'APPROVED',workflowNext:'Sales Invoice',workflowGates:['Approved','Dispatched','Delivered']};
 assert.equal(canForward(approved,'Sales Invoice'),'');assert.equal(canForward({...approved,status:'Approved'},'Sales Invoice'),'');assert.match(canForward({...approved,workflowGates:['Dispatched']},'Sales Invoice'),/published workflow/);assert.match(canForward({...approved,status:'DRAFT'},'Sales Invoice'),/gate/);
});
test('existing linked invoice reopens without another numbered write',async()=>{
 const {dc}=fixture();const approved={...dc,status:'APPROVED'},invoice={...freshDocument('Sales Invoice'),number:'SI/TEST-REOPEN',status:'RELEASED',source:sourceRef(approved),party:dc.party};
 setCloudAccessToken('fixture-invoice-reopen');try{writeCloudValue('dfab-process-Sales Invoice',{[invoice.number]:invoice});assert.equal(linkedChallanInvoices(approved,{}).length,1);const result=await forwardProcessDocument(approved,'Sales Invoice',{});assert.equal(result.number,invoice.number);assert.deepEqual(takePendingOpen('Sales Invoice'),{module:'Sales Invoice',number:invoice.number});}finally{setCloudAccessToken('');}
});
test('direct Fetch save handler awaits persistence and retains selection after a rejected save',async()=>{
 const {dc,qc,documents}=fixture();const compiled=ts.transpileModule(read('src/process-fetch-ui.jsx'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React,esModuleInterop:true,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(compiled.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
 let cursor=0,tree,calls=0,saved;const slots=[];
 const state=initial=>{const i=cursor++;if(!Object.hasOwn(slots,i))slots[i]=typeof initial==='function'?initial():initial;return [slots[i],value=>{slots[i]=typeof value==='function'?value(slots[i]):value;}];};
 const react={createElement:(type,props,...children)=>({type,props:{...props,children}}),useState:state,useRef:initial=>state({current:initial})[0],useEffect:()=>{}};
 const require=id=>id==='react'?{__esModule:true,default:react,...react}:id==='react-dom'?{createPortal:node=>node}:id==='./process-fetch.js'?{fetchSourceTypes,fetchSourceIssue,fetchAvailability,applyFetch,challanSalesOrder}:id==='./filter-rules.js'?{matchesSearch:()=>true,withinDateRange:()=>true}:id==='./date-input.jsx'?{DateInput:()=>null}:null;
 const exports={};runInNewContext(compiled.outputText,{require,exports,document:{body:{}},console});
 const onSave=async value=>{calls++;if(calls===1)throw Error('Save rejected in fixture');saved=value;};
 const render=()=>{cursor=0;tree=exports.FetchDialog({doc:dc,documents,reservationDocuments:documents,onClose:()=>{},onFetch:()=>{throw Error('Must not stage a direct save');},onSave});};
 const children=node=>Array.isArray(node)?node.flatMap(children):node&&typeof node==='object'?[node,...children(node.props?.children)]:[];
 const text=node=>Array.isArray(node)?node.map(text).join(''):node&&typeof node==='object'?text(node.props?.children):typeof node==='string'||typeof node==='number'?String(node):'';
 const find=label=>children(tree).find(n=>n.props?.['aria-label']===label),button=()=>children(tree).find(n=>n.type==='button'&&text(n)==='Save QC link');
 render();find('Fetch source document').props.onChange({target:{value:qc.number}});render();assert.ok(button().props.disabled);assert.equal(children(tree).some(n=>n.type==='button'&&text(n).startsWith('Fetch selected items')),false);assert.match(text(tree),/Confirm replacing the source link below/);find('Replace current lines').props.onChange({target:{checked:true}});render();assert.equal(Boolean(button().props.disabled),false);await button().props.onClick();render();assert.match(text(tree),/Save rejected in fixture/);assert.equal(find('Fetch source document').props.value,qc.number);await button().props.onClick();assert.equal(saved.references['Outward QC'],qc.number);assert.equal(saved.party,'ALPHA TRADING CO');assert.equal(calls,2);
});

test('existing SO-based Challan is saved in place with the QC source and replaces its old link atomically',async()=>{
 const {dc,qc,so,wo,op,documents}=fixture();const configs={'Delivery Challan':{columns:['DC No','Customer','SO No','Product','Qty','Vehicle','Status']}};
 setCloudAccessToken('fixture-existing-challan-relink');try{
  writeCloudValue('dfab-erp-customers-v2',[['C-TEST',so.party]]);
  for(const d of [so,wo,op,qc,dc])writeCloudValue(`dfab-process-${d.module}`,{[d.number]:d});
  const prior=[{from:'Sales Orders',reference:so.number,to:dc.module,created:dc.number,at:'old'}];writeCloudValue('dfab-workflow-links-v1',prior);
  let committed;globalThis.__erpChallanTestCommit=async(changes,expected,action)=>{committed={changes,expected,action};};
  const backendUrl=new URL('../src/backend/cloud-store.js',import.meta.url).href;
  const source=read('src/process-store.js').replace("import {exportCloudSnapshot,commitProcessChanges,commitNumberedProcess,nextProcessNumber} from './backend/cloud-store.js';",`import {exportCloudSnapshot,commitNumberedProcess,nextProcessNumber} from '${backendUrl}'; const commitProcessChanges=(...args)=>globalThis.__erpChallanTestCommit(...args);`).replace(/from ['"](\.\/[^'"]+)['"]/g,(_,relative)=>`from '${new URL(`../src/${relative}`,import.meta.url).href}'`);
  const store=await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
  const linked=prepareChallanQcLink(dc,applyFetch(dc,qc,{'qc-line':2},documents),documents);
  const saved=await store.saveProcessDocument(linked,configs,snapshotForEdit(),'save');
  assert.equal(saved.number,dc.number);assert.equal(committed.action,'save');assert.equal(Object.keys(committed.changes['dfab-process-Delivery Challan']).length,1);assert.equal(committed.changes['dfab-process-Delivery Challan'][dc.number].party,so.party);assert.equal(committed.changes['dfab-erp-Delivery Challan'][0][1],so.party);assert.deepEqual(committed.expected['dfab-workflow-links-v1'],prior);assert.equal(committed.changes['dfab-workflow-links-v1'].length,1);assert.equal(committed.changes['dfab-workflow-links-v1'][0].reference,qc.number);assert.equal(committed.changes['dfab-workflow-links-v1'][0].created,dc.number);
 }finally{delete globalThis.__erpChallanTestCommit;setCloudAccessToken('');}
});
test('approved QC-linked Challan creates an invoice handoff through the actual numbered-save path',async()=>{
 const {dc,qc,so,wo,op,documents}=fixture();const approved={...prepareChallanQcLink(dc,applyFetch(dc,qc,{'qc-line':2},documents),documents),status:'APPROVED',workflowNext:'Sales Invoice',workflowGates:['Approved','Dispatched','Delivered']};
 setCloudAccessToken('fixture-new-invoice-handoff');try{
  writeCloudValue('dfab-erp-customers-v2',[['C-TEST',so.party]]);for(const d of [so,wo,op,qc,approved])writeCloudValue(`dfab-process-${d.module}`,{[d.number]:d});
  let committed;globalThis.__erpChallanNumberedCommit=async(changes,expected,module,prefix,year,action)=>{committed={changes,expected,module,prefix,year,action};return `SI/${year}/00001`;};
  const backendUrl=new URL('../src/backend/cloud-store.js',import.meta.url).href;
  const source=read('src/process-store.js').replace("import {exportCloudSnapshot,commitProcessChanges,commitNumberedProcess,nextProcessNumber} from './backend/cloud-store.js';",`import {exportCloudSnapshot,commitProcessChanges,nextProcessNumber} from '${backendUrl}'; const commitNumberedProcess=(...args)=>globalThis.__erpChallanNumberedCommit(...args);`).replace(/from ['"](\.\/[^'"]+)['"]/g,(_,relative)=>`from '${new URL(`../src/${relative}`,import.meta.url).href}'`);
  const store=await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);const saved=await store.forwardProcessDocument(approved,'Sales Invoice',{});
  assert.equal(committed.module,'Sales Invoice');assert.equal(committed.action,'handoff');assert.equal(saved.party,so.party);assert.equal(saved.header['Due Date'],'2027-01-07');assert.equal(saved.references['Delivery Challan'],approved.number);assert.equal(saved.references['Outward QC'],qc.number);assert.equal(saved.lines[0].hsn,'73089090');assert.equal(store.takePendingOpen('Sales Invoice').number,saved.number);
 }finally{delete globalThis.__erpChallanNumberedCommit;setCloudAccessToken('');}
});

test('open Challan reads committed APPROVED status and current workflow without a page reload',()=>{
 const {dc,qc,so,wo,op,documents}=fixture();const linked=prepareChallanQcLink(dc,applyFetch(dc,qc,{'qc-line':2},documents),documents);const approved={...linked,status:'APPROVED'};
 setCloudAccessToken('fixture-live-view');try{
  for(const d of [so,wo,op,qc,linked])writeCloudValue(`dfab-process-${d.module}`,{[d.number]:d});
  const configs={'Delivery Challan':{workflowOverride:{target_page:'Sales Invoice',gate_statuses:[' Approved '],field_map:{}}}};
  assert.match(canForward(currentChallanDocument(dc,configs),'Sales Invoice'),/gate/);
  writeCloudValue('dfab-process-Delivery Challan',{[dc.number]:approved});
  const current=currentChallanDocument(dc,configs);assert.equal(current.status,'APPROVED');assert.equal(current.party,so.party);assert.equal(current.references['Outward QC'],qc.number);assert.equal(canForward(current,'Sales Invoice'),'');assert.equal(dc.status,'DRAFT');
  configs['Delivery Challan'].workflowOverride.gate_statuses=['Dispatched'];assert.match(canForward(currentChallanDocument(dc,configs),'Sales Invoice'),/gate/);
 }finally{setCloudAccessToken('');}
});
test('legacy SO Number punctuation still resolves the customer, not vendor',()=>{
 const {dc,qc,so,documents}=fixture();const old={...dc,source:undefined,references:{},root:undefined,header:{'Sales Order No.':so.number,Vendor:qc.party}};
 assert.equal(withChallanCustomer(old,documents).party,so.party);assert.equal(withChallanCustomer(old,documents).header.Vendor,undefined);
});

test('FR22 matching QC repairs only the exact Sales Order line and keeps the original Challan commercial values',async()=>{
 const {matchingChallanQcLink}=await import('../src/process-fetch.js');
 const {dc,qc,so,documents}=fixture();
 const result=matchingChallanQcLink(dc,documents);
 assert.ok(result.document,result.issue);assert.equal(result.document.number,dc.number);assert.equal(result.document.party,so.party);assert.equal(result.document.source.number,qc.number);assert.equal(result.document.lines[0].id,dc.lines[0].id);assert.equal(result.document.lines[0].rate,dc.lines[0].rate);assert.equal(result.document.header['Due Date'],dc.header['Due Date']);
 assert.equal(validateFetchedDocument(result.document,documents),'');
 const ambiguous={...qc,number:'OQ/OTHER'};assert.match(matchingChallanQcLink(dc,[...documents,ambiguous]).issue,/Multiple/);
 const wrongLine={...qc,lines:[{...qc.lines[0],sourceLineId:'nonexistent'}]};assert.match(matchingChallanQcLink(dc,[...documents.filter(d=>d!==qc),wrongLine]).issue,/No single/);
 assert.match(matchingChallanQcLink(dc,documents,[]).issue,/No single/);
 const unrelated={...qc,number:'OQ/UNRELATED',references:{'Sales Orders':'SO/OTHER'}};assert.equal(matchingChallanQcLink(dc,[...documents,unrelated]).document.source.number,qc.number);
});
test('FR22 unverified old vendor/customer values cannot survive the Challan normalization',()=>{
 const {dc}=fixture();const bad={...dc,source:undefined,references:{},header:{Vendor:dc.party,Customer:'Manual customer','Due Date':'2027-01-07'}};
 const normalized=withChallanCustomer(bad,[]);assert.equal(normalized.party,'');assert.equal(normalized.header.Customer,'');assert.equal(normalized.header.Vendor,undefined);assert.equal(normalized.header['Due Date'],'2027-01-07');
});
