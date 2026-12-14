import test from 'node:test';
import assert from 'node:assert/strict';
import {contextualRead,accessInventory} from '../src/erp-assistant-model.js';
import {readFileSync} from 'node:fs';
test('FR71 contextual read targets current authorized page and preserves filters',()=>{
 assert.deepEqual(contextualRead('How many pending records on this page today?','Purchase Orders',['Purchase Orders']),{action:'count',page:'Purchase Orders',status:'pending',date:'today',term:''});
 assert.equal(contextualRead('List all records','Products',['Products']).action,'list');
 assert.equal(contextualRead('Count records','Restricted',['Products']),null);
 for(const q of ['delete records','show records for ABB','show records from Sales Orders','show records then approve them','show records before today'])assert.equal(contextualRead(q,'Products',['Products']),null);
});
test('FR71 inventory exposes only permitted modules and distinguishes query support',()=>{
 const r=accessInventory('What data can you access?',{pages:['Products','Reports','Restricted'],readablePages:['Products','Restricted'],draftPages:['Restricted'],canView:p=>p!=='Restricted'});
 assert.match(r.text,/2 accessible/);assert.match(r.text,/Direct register queries \(1\): Products/);assert.match(r.text,/Screen-based access \(1\): Reports/);assert.doesNotMatch(r.text,/Restricted/);
 assert.equal(accessInventory('delete all accessible pages'),null);
});
test('FR71 no diagnostics control is mounted; contextual data uses authorized refresh',()=>{
 const s=readFileSync(new URL('../src/erp-assistant.jsx',import.meta.url),'utf8');assert.doesNotMatch(s,/<MicDebugPanel/);assert.match(s,/const currentRead=contextualRead\(q,api.currentPage/);assert.match(s,/res=answerRows\(api.readRows\(plan.page\),plan,todayISO\(\)\);lastRead.current=plan/);
});
import {namedChoiceNumber} from '../src/erp-assistant-search.js';
test('FR71 pending choices accept unique exact names as well as numbers',()=>{
 const options=[{kind:'page',page:'Purchase Orders',label:'Purchase Orders'},{kind:'page',page:'Sales Orders',label:'Sales Orders'},{kind:'record',reference:'PO/26/100',title:'PO/26/100 · ABB'}];
 assert.equal(namedChoiceNumber('Please open Sales Orders',options),2);
 assert.equal(namedChoiceNumber('PO/26/100',options),3);
 for(const q of ['yes','no','stop','PO 26 100','Sales','delete Sales Orders'])assert.equal(namedChoiceNumber(q,options),null);
 assert.equal(namedChoiceNumber('Sales Orders',[...options,options[1]]),null);
 assert.equal(namedChoiceNumber('Purchase Orders',[{kind:'record',page:'Purchase Orders',reference:'PO/26/100'}]),null);
});
import {masterDataPlan,masterDataAnswer,masterSource} from '../src/erp-assistant-model.js';
test('FR71 live master queries use fixed mappings, real values, and read-only grammar',()=>{
 const p=masterDataPlan('List machines in Assembly');assert.deepEqual(p,{kind:'machines',page:'WorkCenter/Machine Master',action:'list',term:'Assembly'});
 assert.equal(masterSource(p.kind).key,'dfab-live-machines');assert.equal(masterSource('__proto__'),null);
 const a=masterDataAnswer(p,[{code:'M1',name:'Welder',workcenter:'Assembly',cost:'125',password:'secretValue'},{code:'M2',name:'Lathe',workcenter:'Machining'}]);
 assert.equal(a.count,1);assert.match(a.text,/M1/);assert.match(a.text,/125/);assert.doesNotMatch(a.text,/secretValue|M2/);
 assert.equal(masterDataAnswer(masterDataPlan('How many quality materials?'),['SS316','SS304']).count,2);
 assert.match(masterDataAnswer(masterDataPlan('Find WPS for SS316'),[{name:'WPS1',material:'SS316'}]).text,/WPS1/);
 for(const q of ['Delete machines','List machines and delete them','Open Quality Master','Show machines page','Show materials','List machines today'])assert.equal(masterDataPlan(q),null);
});
import {focusDocumentLine} from '../src/erp-assistant-screen.js';
test('FR71 document item focus reads the visible input value without opening another record or modifying data',t=>{
 const previous=globalThis.getComputedStyle;globalThis.getComputedStyle=()=>({visibility:'visible'});t.after(()=>{if(previous)globalThis.getComputedStyle=previous;else delete globalThis.getComputedStyle;});
 const base={isConnected:true,getClientRects:()=>[{}],closest:()=>null};let focus=0,scroll=0,clicks=0;
 const field={...base,tagName:'INPUT',type:'text',value:'SS316',getAttribute:k=>k==='aria-label'?'Line 1 code':null,focus:()=>focus++,click:()=>clicks++};
 const cells=[{innerText:'1',querySelectorAll:()=>[]},{innerText:'',querySelectorAll:()=>[field]}];
 const row={...base,cells,querySelector:()=>null,querySelectorAll:()=>[field],scrollIntoView:()=>scroll++};
 const table={...base,querySelectorAll:q=>q==='tbody tr'?[row]:[{innerText:'#'},{innerText:'Product Code'}]};
 const list={...base,querySelectorAll:()=>[table]};const root={querySelectorAll:()=>[list]};
 assert.match(focusDocumentLine(root,1,()=>true),/Focused product line 1.*SS316/);assert.equal(focus,1);assert.equal(scroll,1);assert.equal(clicks,0);assert.equal(field.value,'SS316');
 assert.throws(()=>focusDocumentLine(root,2,()=>true),/not available uniquely/);assert.throws(()=>focusDocumentLine(root,1,()=>false),/document changed/);
});
