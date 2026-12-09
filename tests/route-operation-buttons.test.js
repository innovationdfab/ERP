import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
import * as schema from '../src/process-schema.js';
import * as rules from '../src/process-rules.js';
import * as store from '../src/process-store.js';
import * as routeEditor from '../src/route-operation-editor.js';
import {applyFetch} from '../src/process-fetch.js';
import {setCloudAccessToken,writeCloudValue} from '../src/backend/cloud-store.js';

const read=name=>readFileSync(new URL(`../${name}`,import.meta.url),'utf8');
const emptyMaster=['RC/26/0413','Turbine Casing','2026-09-17','R03','DWG-081','ACTIVE'];
// These are deliberately isolated test-fixture operations, not production master data.
const fixtureMaster=['TEST-MASTER','Test product','2026-09-17','R02','TEST','ACTIVE'];
const fixtureLines=[{process:'Fixture op 1',type:'In-house',workCenter:'WC1',machine:'M1',setup:'5',cycle:'2',qc:'Yes',remarks:'First'}, {process:'Fixture op 2',type:'Outsource',workCenter:'WC2',vendor:'V1',setup:'3',cycle:'4',qc:'No'}];
const document=()=>({...store.freshDocument('Route Cards'),number:'RC/26-27/00005',date:'2026-12-09',party:'Customer A',header:{'Master Route Card No':emptyMaster[0],Revision:'R03'},lines:[{...schema.newLine(),code:'P1',description:'Fixture product',quantity:'2',uom:'Nos'}],assignment:{user:'U1',department:'Production / NPD',due:'2026-12-10'}});
const fixtureDetails={'TEST-MASTER':{lines:fixtureLines}};
const fixtureMasters=[emptyMaster,fixtureMaster];

// Exercise the actual ProcessWorkspace JSX event handlers and state updates.
// This is a synchronous React hook/element harness, not a browser or live DB test.
const modules={};
const source=read('src/process-workspace.jsx');
for(const match of source.matchAll(/from ['"](\.\/[^'"]+\.js)['"]/g))modules[match[1]]=await import(new URL(`../src/${match[1]}`,import.meta.url));
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.React,esModuleInterop:true,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
assert.equal(compiled.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
const children=node=>Array.isArray(node)?node.flatMap(children):node&&typeof node==='object'?[node,...children(node.props?.children)]:[];
const content=node=>Array.isArray(node)?node.map(content).join(''):node&&typeof node==='object'?content(node.props?.children):typeof node==='string'||typeof node==='number'?String(node):'';
function workspaceHarness({record=document(),access={is_admin:true},links=[],confirm=true}={}){
 let cursor=0,tree,saved,confirmations=0;const slots=[];
 const state=initial=>{const i=cursor++;if(!Object.hasOwn(slots,i))slots[i]=typeof initial==='function'?initial():initial;return [slots[i],value=>{slots[i]=typeof value==='function'?value(slots[i]):value;}];};
 const react={createElement:(type,props,...children)=>({type,props:{...props,children}}),Fragment:Symbol('fragment'),useState:state,useRef:initial=>state({current:initial})[0],useEffect:()=>{},useContext:()=>true,createContext:()=>({Provider:'provider'})};
 const Component=()=>null;
 const values={'dfab-erp-route-card-v2':fixtureMasters,'dfab-erp-route-details-v1':fixtureDetails,'dfab-workflow-links-v1':links};
 const require=id=>{
  if(id==='react')return {__esModule:true,default:react,...react};
  if(id==='lucide-react')return new Proxy({},{get:()=>Component});
  if(id==='./process-store.js')return {...store,takePendingOpen:()=>({number:record.number}),processDocuments:()=>[record],allProcessDocuments:()=>[record],allTransactionDocuments:()=>[record],snapshotForEdit:()=>({}),orphanedSourceLinks:()=>[],rawDownstreamDrafts:()=>[],paymentsFor:()=>[],saveProcessDocument:async input=>{saved=structuredClone(input);return saved;}};
  if(id==='./erp-utils.js')return {...modules[id],readStored:(key,fallback)=>values[key]??fallback};
  if(id==='./responsible-user-options.js')return {activeResponsibleUsers:()=>[{id:'U1',label:'Employee 1'}],isResponsibleUser:()=>true};
  if(id==='./in-app-dialog.jsx')return {askConfirmation:async()=>{confirmations++;return confirm;},askTypedConfirmation:async()=>true};
  if(id.endsWith('.jsx'))return new Proxy({},{get:()=>Component});
  if(!modules[id])throw new Error(`Unexpected import ${id}`);
  return modules[id];
 };
 const exports={};runInNewContext(compiled.outputText,{require,exports,structuredClone,crypto,console});
 const render=()=>{cursor=0;tree=exports.ProcessWorkspace({title:'Route Cards',configs:{},access,goToPage:()=>{},Suggest:Component});return tree;};
 const button=name=>{const found=children(tree).find(n=>n.type==='button'&&content(n).trim()===name);assert.ok(found,`Button ${name} not rendered`);return found;};
 const click=async name=>{const b=button(name);assert.equal(Boolean(b.props.disabled),false,`${name} disabled`);await b.props.onClick();render();};
 const field=name=>{const found=children(tree).find(n=>n.props?.label===name);assert.ok(found,`Field ${name} not rendered`);return found;};
 const edit=(name,value)=>{field(name).props.onChange(value);render();};
 const selectMaster=number=>{const selector=children(tree).find(n=>n.props?.['aria-label']==='Operations master route card');assert.ok(selector);selector.props.onChange({target:{value:number}});render();};
 render();
 return {click,button,field,edit,selectMaster,render,tree:()=>tree,text:()=>content(tree),saved:()=>saved,confirmations:()=>confirmations};
}

test('saved route card: Add Process enters edit mode, adds multiple rows, persists actual fields and retains original number',async()=>{
 const h=workspaceHarness();await h.click('Items');await h.click('Operations');await h.click('Add Process');
 assert.match(h.tree().props.className,/process-editing/);assert.match(h.text(),/Operation added/);
 h.edit('Operation 1 process','Verified manual step');h.edit('Operation 1 machine','M-1');h.edit('Operation 1 workcenter','WC-1');h.edit('Operation 1 setupTime','10');h.edit('Operation 1 cycleTime','3');
 await h.click('Add Process');assert.equal(h.field('Operation 1 process').props.value,'Verified manual step');h.edit('Operation 2 process','Second manual step');
 await h.click('Save as Draft');assert.equal(h.saved()?.number,'RC/26-27/00005');assert.equal(h.saved()?.operations.length,2);assert.notEqual(h.saved().operations[0].id,h.saved().operations[1].id);assert.equal(h.saved().operations[0].setupTime,'10');assert.equal(h.saved().operations[1].process,'Second manual step');
});
test('load empty master reports its number and leaves Add Process available; populated master loads real ordered rows',async()=>{
 const h=workspaceHarness();await h.click('Items');await h.click('Operations');await h.click('Load master operations');assert.match(h.text(),/RC\/26\/0413 \(R03\) has no saved operations/);assert.equal(Boolean(h.button('Add Process').props.disabled),false);
 h.selectMaster('TEST-MASTER');await h.click('Load master operations');assert.match(h.text(),/Loaded 2 operation\(s\)/);assert.equal(h.field('Operation 1 process').props.value,fixtureLines[0].process);assert.equal(h.field('Operation 2 process').props.value,fixtureLines[1].process);assert.equal(h.field('Operation 1 setupTime').props.value,'5');assert.equal(h.field('Operation 1 quantity').props.value,'0');assert.equal(h.field('Operation 1 qcStatus').props.value,'Pending');
 await h.click('Save as Draft');assert.equal(h.saved()?.header.Revision,'R02');assert.equal(h.saved()?.operations[1].qcRequired,false);
});
test('master reload does not overwrite manually edited operations when confirmation is cancelled',async()=>{
 const h=workspaceHarness({confirm:false});await h.click('Items');await h.click('Operations');await h.click('Add Process');h.edit('Operation 1 process','Keep my work');h.selectMaster('TEST-MASTER');await h.click('Load master operations');assert.equal(h.confirmations(),1);assert.equal(h.field('Operation 1 process').props.value,'Keep my work');
});
test('read-only roles and downstream-linked cards show an explicit reason instead of bypassing existing permission/lineage guards',async()=>{
 for(const [options,reason] of [[{access:{rights:{'Route Cards':{view:true}}}},/role cannot edit/],[{links:[{from:'Route Cards',reference:'RC/26-27/00005',to:'Production Output',created:'OP/TEST'}]},/already has downstream records/]]){
  const h=workspaceHarness(options);await h.click('Items');await h.click('Operations');assert.equal(h.button('Add Process').props.disabled,true);assert.equal(h.button('Load master operations').props.disabled,true);assert.match(h.text(),reason);
 }
});
test('master resolution checks active status, actual revision, missing records and invalid operations without inventing data',()=>{
 const d=document();assert.throws(()=>routeEditor.loadRouteMasterOperations(d,fixtureMasters,fixtureDetails),/has no saved operations/);
 const target={...d,header:{'Master Route Card No':' test-master ',Revision:'R02'}};
 assert.throws(()=>routeEditor.loadRouteMasterOperations({...target,header:{...target.header,Revision:'R03'}},fixtureMasters,fixtureDetails),/revision R02, not R03/);
 assert.throws(()=>routeEditor.loadRouteMasterOperations(target,[fixtureMaster.map((v,i)=>i===5?'INACTIVE':v)],fixtureDetails),/not ACTIVE/);
 assert.throws(()=>routeEditor.loadRouteMasterOperations(target,[],fixtureDetails),/not found/);
 assert.throws(()=>routeEditor.loadRouteMasterOperations(target,fixtureMasters,{'TEST-MASTER':{lines:[{process:''}]}}),/process/);
 const loaded=routeEditor.loadRouteMasterOperations(target,fixtureMasters,fixtureDetails);assert.deepEqual(loaded.operations.map(o=>o.process),fixtureLines.map(o=>o.process));assert.equal(d.operations.length,0);assert.equal(loaded.header['Master Route Card No'],'TEST-MASTER');
});
test('empty route cannot proceed to output; valid completed operations with passed QC preserve forward gate',()=>{
 const d={...document(),status:'RELEASED'};assert.match(rules.canForward(d,'Production Output'),/Add at least one route operation/);
 const loaded=routeEditor.loadRouteMasterOperations({...d,header:{'Master Route Card No':'TEST-MASTER',Revision:'R02'}},fixtureMasters,fixtureDetails);assert.match(rules.canForward(loaded,'Production Output'),/Complete all operations/);
 const completed={...loaded,operations:loaded.operations.map(o=>({...o,status:'Completed',quantity:'2',qcStatus:'Passed'}))};assert.equal(rules.canForward(completed,'Production Output'),'');
});
test('outward QC to Delivery Challan uses the linked sales customer, not a supplier; unknown customer leaves a manual selection',()=>{
 setCloudAccessToken('test-route-challan');try{
  writeCloudValue('dfab-erp-customers-v2',[['C1','Customer A']]);writeCloudValue('dfab-erp-vendors-v2',[['V1','Supplier X']]);
  const so={...store.freshDocument('Sales Orders'),number:'SO/TEST',party:'Customer A',status:'APPROVED',lines:document().lines};
  const qc={...store.freshDocument('Outward QC'),number:'OQ/TEST',party:'Supplier X',status:'PASSED',inspection:{result:'Passed'},references:{'Sales Orders':so.number},lines:so.lines};
  const selection={[qc.lines[0].id]:'2'};const dc=applyFetch(store.freshDocument('Delivery Challan'),qc,selection,[so,qc]);assert.equal(dc.party,'Customer A');assert.equal(dc.lines[0].quantity,'2');
  const noOrder={...qc,references:{}};assert.equal(applyFetch(store.freshDocument('Delivery Challan'),noOrder,selection,[noOrder]).party,'');
  const chosen={...store.freshDocument('Delivery Challan'),party:'Customer A'};assert.equal(applyFetch(chosen,noOrder,selection,[noOrder]).party,'Customer A');assert.equal(schema.schemas['Purchase Orders'].party,'Vendor');
 }finally{setCloudAccessToken('');}
});

test('a route card without a master shows explicit selection guidance and still supports manual operation entry',async()=>{
 const h=workspaceHarness({record:{...document(),header:{}}});await h.click('Items');await h.click('Operations');
 assert.match(h.text(),/Choose an active Master Route Card No from the dropdown/);
 await h.click('Load master operations');assert.match(h.text(),/Select a Master Route Card No/);
 await h.click('Add Process');assert.equal(h.field('Operation 1 process').props.value,'');
 h.selectMaster('TEST-MASTER');assert.match(h.text(),/Selected master TEST-MASTER/);await h.click('Load master operations');assert.equal(h.field('Operation 2 process').props.value,fixtureLines[1].process);
});
