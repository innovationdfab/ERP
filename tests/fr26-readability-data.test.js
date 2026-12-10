import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {restoredSeedData} from '../src/restored-seed-data.js';
import {purchaseOrderLineIssue,purchaseOrderVendorIssue} from '../src/procurement-readiness.js';
import {validateDocument} from '../src/process-rules.js';
import {freshDocument,snapshotForEdit} from '../src/process-store.js';
import {setCloudAccessToken,writeCloudValue} from '../src/backend/cloud-store.js';
const read=f=>readFileSync(new URL(`../${f}`,import.meta.url),'utf8');
const jsx=(type,props,...children)=>({type,props:props||{},children:children.flat(Infinity).filter(x=>x!==null&&x!==false&&x!==undefined)});
const walk=x=>x&&typeof x==='object'?[x,...(x.children||[]).flatMap(walk)]:[];
const text=x=>typeof x==='object'?x.children.map(text).join(''):String(x);
function compile(source,filename){const result=ts.transpileModule(source,{fileName:filename,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.React},reportDiagnostics:true});assert.deepEqual(result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error),[]);return result.outputText;}
const moduleFrom=source=>import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
test('legacy reference controls render explicit required stars on the five field variants, not unrelated fields',async()=>{
 const code=read('src/reference-form-controls.jsx');const start=code.indexOf('const suggestionLabel=');const end=code.indexOf('export function ReferenceAttachments');
 const source='const React=globalThis.__fr26React;const isoDate=v=>v;const ResponsibleUserSelect=()=>null;\n'+code.slice(start,end);
 globalThis.__fr26React={createElement:jsx};try{
  const {ReferenceField}=await moduleFrom(compile(source,'ReferenceField.jsx'));
  for(const [module,label,expected] of [['Sales Invoice','Due Date','Invoice Due Date'],['Delivery Challan','Invoice Due Date','Invoice Due Date'],['Sales Orders','C Number','C Number'],['Sales Orders','A Number','A Number'],['GRN','Work Order No','Work Order No'],['Purchase Orders','Target Date','Task target date']]){
   const tree=ReferenceField({field:{label,key:label,type:'text'},value:'',onChange(){},Suggest:'input',module});const star=walk(tree).find(n=>n.props.className==='erp-required-star');assert.ok(star,`${module}: ${label}`);assert.equal(text(star),' *');assert.match(text(tree),new RegExp(expected));assert.ok(walk(tree).some(n=>n.type==='input'&&n.props.required===true));
  }
  const optional=ReferenceField({field:{label:'Remarks',key:'Remarks',type:'text'},value:'',onChange(){},Suggest:'input',module:'GRN'});assert.ok(!walk(optional).some(n=>n.props.className==='erp-required-star'));
 }finally{delete globalThis.__fr26React;}
});
test('process header focus resolves display labels and the real invoice and GRN required labels',()=>{
 const ui=read('src/process-workspace.jsx');assert.match(ui,/className="erp-required-star"/);assert.match(ui,/label="Task target date" required/);assert.match(ui,/Invoice Due Date.*required type="date"/);assert.match(ui,/\['C Number','A Number'\].includes\(label\)/);assert.match(ui,/\['Supplier Invoice No.','Supplier Invoice Dt.','PO Ref. Dt.','Work Order No'\].includes\(label\)/);assert.match(read('src/process-fetch-ui.jsx'),/field.props.displayLabel,field.props.label/);
});
test('uncertain transaction feedback is distinct from a confirmed failure, and does not remove the write lock',()=>{
 const store=read('src/backend/cloud-store.js'),feedback=read('src/operation-feedback.jsx');assert.match(store,/writeErrors.push\(\{ key, error \}\)/);assert.match(store,/if\(error.confirmationPending\)emit\('erp-storage-pending',error.message\)/);assert.match(store,/else emit\('erp-storage-error'/);assert.match(feedback,/title:'Confirmation pending'/);assert.match(feedback,/notice.error\|\|notice.pending\?notice.message/);assert.match(feedback,/if\(!notice\|\|notice.pending\)return/);
});
test('readability overrides apply to screens only, retaining existing print and layout structure',()=>{const css=read('src/screen-readability.css');assert.match(css,/@media screen/);assert.match(css,/overflow-x: auto/);assert.match(css,/focus-visible/);assert.match(css,/max-width: 700px/);assert.doesNotMatch(css,/@media print|@page/);assert.match(read('src/main.jsx'),/import '\.\/screen-readability.css'/);});
test('offline two-line PO fixture uses an existing bundled master vendor, with explicitly synthetic test items, not live tax or manufacturing data',async()=>{
 const vendor=restoredSeedData['dfab-erp-vendors-v2'].find(r=>r[8]==='ACTIVE'&&r[1]);assert.ok(vendor);const doc={...freshDocument('Purchase Orders'),party:vendor[1],date:'2026-12-10',assignment:{user:'QA-FIXTURE',department:'Stores',due:'2026-12-11'},lines:[{id:'qa1',code:'QA-ITEM-1',description:'Synthetic test steel item A',uom:'NOS',quantity:'2',rate:'100',hsn:'73089090',discount:'0',cgst:'9',sgst:'9',igst:'0'},{id:'qa2',code:'QA-ITEM-2',description:'Synthetic test steel item B',uom:'NOS',quantity:'3',rate:'50',hsn:'73269099',discount:'0',cgst:'9',sgst:'9',igst:'0'}]};assert.equal(purchaseOrderVendorIssue(doc,[vendor[1]]),'');assert.equal(purchaseOrderLineIssue(doc),'');setCloudAccessToken('');setCloudAccessToken('fr26-offline-fixture');try{
  writeCloudValue('dfab-erp-vendors-v2',[vendor]);assert.equal(validateDocument(doc,{draft:true}),'');
  let commit;globalThis.__fr26PoCommit=async(changes,expected,module,prefix,year,action)=>{commit={changes,expected,module,prefix,year,action};return `${prefix}/${year}/00001`;};
  const backendUrl=new URL('../src/backend/cloud-store.js',import.meta.url).href;
  const source=read('src/process-store.js').replace("import {exportCloudSnapshot,commitProcessChanges,commitNumberedProcess,nextProcessNumber} from './backend/cloud-store.js';",`import {exportCloudSnapshot,commitProcessChanges,nextProcessNumber} from '${backendUrl}'; const commitNumberedProcess=(...args)=>globalThis.__fr26PoCommit(...args);`).replace(/from ['"](\.\/[^'"]+)['"]/g,(_,relative)=>`from '${new URL(`../src/${relative}`,import.meta.url).href}'`);
  const store=await moduleFrom(source);const saved=await store.saveProcessDocument({...doc,is_test:true},{'Purchase Orders':{columns:['PO No','Vendor','PO Date','Amount','Delivery Date','Status']}},snapshotForEdit());
  assert.equal(saved.number,'PO/26-27/00001');assert.equal(commit.module,'Purchase Orders');assert.equal(saved.party,vendor[1]);assert.equal(saved.lines.length,2);assert.equal(saved.is_test,true);assert.equal(commit.changes['dfab-process-Purchase Orders'].__ERP_PENDING_NUMBER__.lines.length,2);
 }finally{delete globalThis.__fr26PoCommit;setCloudAccessToken('');}assert.match(purchaseOrderLineIssue({...doc,lines:[doc.lines[0],{...doc.lines[1],hsn:''}]}),/Line 2: HSN/);
});
test('updated JSX and JavaScript transpile successfully',()=>{for(const file of ['src/main.jsx','src/process-workspace.jsx','src/process-fetch-ui.jsx','src/reference-form-controls.jsx','src/responsible-user-select.jsx','src/operation-feedback.jsx','src/backend/cloud-store.js'])compile(read(file),file);});
