import test from 'node:test';
import assert from 'node:assert/strict';
import {searchFirstIntent,searchCatalog,searchAuthorizedRecords,searchDecision,searchChoiceNumber,searchChoiceText} from '../src/erp-assistant-search.js';
import {parseScreen,searchVisibleTarget} from '../src/erp-assistant-screen.js';

const pages=['Home','Customers','Vendors','Purchase Orders','Sales Orders','Products','Settings','User Roles'];
const knowledge={entries:[{page:'Purchase Orders',paths:['Transactions → Purchase → Purchase Orders']},{page:'Sales Orders',paths:['Transactions → Sales → Sales Orders']},{page:'Products',paths:['Masters → Products → List']},{page:'Customers',paths:['Masters → Accounts → Customers']},{page:'Vendors',paths:['Masters → Accounts → Vendors']},{page:'User Roles',paths:['Admin → User Roles']},{page:'Restricted',paths:['Secret → Restricted']}],groups:[{label:'Purchase',path:'Transactions/Purchase'},{label:'Products',path:'Masters/Products'},{label:'Accounts',path:'Masters/Accounts'},{label:'Secret',path:'Secret'}]};
const rows={'Customers':[{reference:'C001',party:'ABB India'},{reference:'C002',party:'ABBC'}],'Vendors':[{reference:'V001',party:'ABB India'}],'Purchase Orders':[{reference:'PO/26/01',party:'ABB India',searchText:'316 pipe'},{reference:'PO/26/02',party:'Thermx'}],'Sales Orders':[{reference:'SO/26/01',party:'ABB India'}],'Products':[{reference:'P001',party:'316 pipe'}],'User Roles':[{reference:'ABB',party:'Secret'}],'Settings':[{reference:'ABB',party:'Secret'}]};
const readRows=p=>rows[p]||[];
const opts={pages,readablePages:Object.keys(rows),readRows,canView:p=>p!=='Vendors',search:()=>[{page:'Purchase Orders',reference:'ARCHIVED',title:'ARCHIVED · ABB'},{page:'Restricted',reference:'HIDDEN',title:'ABB'},{page:'Vendors',reference:'HIDDEN-V',title:'ABB'}]};

test('FR58 preserves exact spoken identifiers and uses scope only from permitted page names',()=>{
 assert.deepEqual(searchFirstIntent('Could you open PO/26/01 in Purchase Orders?',{pages}),{term:'PO/26/01',scope:'Purchase Orders',mode:'open',recordOnly:false,pageOnly:false});
 assert.deepEqual(searchFirstIntent('Open ABB India company row',{pages,screenPlan:parseScreen('Open ABB India company row')}),{term:'ABB India',scope:'',mode:'open',recordOnly:true,pageOnly:false});
 assert.equal(searchFirstIntent('I need to find ABB India',{pages}).mode,'find');
 assert.equal(searchFirstIntent('Open ABB India',{pages}).term,'ABB India');
 assert.equal(searchFirstIntent('Find Thermx in Purchase Orders',{pages}).scope,'Purchase Orders');
 assert.equal(searchFirstIntent('Find ABB in Restricted',{pages}).scope,'');
 assert.deepEqual(searchFirstIntent('Open purchase order PO/26/01',{pages}),{term:'PO/26/01',scope:'Purchase Orders',mode:'open',recordOnly:true,pageOnly:false});
 assert.deepEqual(searchFirstIntent('Open customer ABB India',{pages}),{term:'ABB India',scope:'Customers',mode:'open',recordOnly:true,pageOnly:false});
 assert.equal(searchFirstIntent('Open customer master',{pages}).scope,'');
 assert.equal(searchFirstIntent('Open company named ABB',{pages}).term,'ABB');
});
test('FR58 search-first fallback never reinterprets explicit mutations, field selection or page-number controls',()=>{
 for(const command of ['Click Save','Edit ABB record','Open Delete button','Open Password','Select Type as Fabricated','Open the next page','Open fifth page','Open it','Open bank account','Open Print button','Open Fetch','Open result 1 button'])assert.equal(searchFirstIntent(command,{pages,screenPlan:parseScreen(command)}),null,command);
 assert.equal(searchFirstIntent('Open ABB',{pages,controlPlan:{operation:'approve'}}),null);
 assert.deepEqual(parseScreen('Click the pencil icon'),{operation:'edit'});
});
test('FR58 catalog searches all authorized paths and returns partial suggestions rather than a guessed page',()=>{
 const catalog=searchCatalog(searchFirstIntent('Open purchase',{pages}),knowledge,pages);
 assert.ok(catalog.some(x=>x.kind==='group'&&x.path==='Transactions/Purchase'&&x.score===3));
 assert.ok(catalog.some(x=>x.page==='Purchase Orders'&&x.score<3));
 const partial=searchCatalog(searchFirstIntent('Open Orders',{pages}),knowledge,pages);
 assert.equal(searchDecision(partial,[]).kind,'choices');
 assert.deepEqual(searchCatalog({term:'Restricted'},knowledge,pages),[]);
 assert.deepEqual(searchCatalog({term:'User Roles'},knowledge,pages),[]);
 assert.deepEqual(searchCatalog({term:'Secret'},knowledge,pages),[]);
});
test('FR58 searches canonical authorized registers, excludes restricted and archived index rows, and deduplicates references',()=>{
 const result=searchAuthorizedRecords({term:'ABB India',mode:'open'},opts);
 assert.deepEqual(result.matches.map(x=>x.reference),['C001','PO/26/01','SO/26/01']);
 assert.ok(result.matches.every(x=>x.score===3));
 assert.equal(searchDecision([],result.matches).kind,'choices');
 assert.equal(searchChoiceText(searchDecision([],result.matches),'ABB India').includes('Restricted'),false);
 const scoped=searchAuthorizedRecords({term:'ABB',scope:'Purchase Orders'},opts);assert.deepEqual(scoped.matches.map(x=>x.reference),['PO/26/01']);
 assert.ok(scoped.matches[0].score<3);
 const exact=searchAuthorizedRecords({term:'PO/26/01'},opts);assert.equal(searchDecision([],exact.matches).candidate.reference,'PO/26/01');
 const product=searchAuthorizedRecords({term:'316 pipe'},opts);assert.equal(product.matches.find(r=>r.page==='Purchase Orders').score,1);
 assert.ok(!result.matches.some(x=>x.reference==='ARCHIVED'||x.reference==='HIDDEN'||x.reference==='HIDDEN-V'));
});
test('FR58 partial, multiple, incomplete and truncated results require a choice',()=>{
 const record={kind:'record',page:'Customers',reference:'C1',score:3};
 assert.equal(searchDecision([], [record]).kind,'match');
 assert.equal(searchDecision([], [record],{mode:'find'}).kind,'choices');
 assert.equal(searchDecision([], [record],{unavailable:['Vendors']}).kind,'choices');
 assert.equal(searchDecision([], [record],{truncated:true}).kind,'choices');
 assert.equal(searchDecision([], [{...record,score:2}]).kind,'choices');
 const r=searchAuthorizedRecords({term:'ABB India'},{...opts,readRows:p=>{if(p==='Sales Orders')throw Error('offline');return readRows(p);}});
 assert.deepEqual(r.unavailable,['Sales Orders']);
 assert.equal(searchDecision([],r.matches,r).kind,'choices');
 const capped=searchAuthorizedRecords({term:'ABB'},{...opts,maxResults:1});assert.equal(capped.truncated,true);assert.equal(capped.matches.length,1);
});
test('FR58 numbered search results are separate from table pagination and support natural ordinal phrases',()=>{
 assert.equal(searchChoiceNumber('Open result 2'),2);assert.equal(searchChoiceNumber('Read the third result'),3);assert.equal(searchChoiceNumber('Select result zero'),null);assert.equal(searchChoiceNumber('Open result 0'),0);assert.equal(searchChoiceNumber('Go to page 3'),null);assert.equal(searchChoiceNumber('Select row 3'),null);
});
test('FR58 visible target probe uses existing link and table matchers without clicking',()=>{
 const oldDoc=globalThis.document,oldStyle=globalThis.getComputedStyle;
 let clicks=0;const item={tagName:'BUTTON',type:'button',isConnected:true,innerText:'ABB India',getAttribute:()=>null,closest:()=>({}),getClientRects:()=>[{}],querySelector:()=>null,click(){clicks++;}};
 // Use an actual enabled link fixture; the label function checks its accessible name.
 item.closest=s=>s==='tbody'?{}:null;item.classList={contains:c=>c==='link-button'};
 const root={querySelectorAll:s=>s==='button.link-button,a[href]'?[item]:[]};globalThis.document={};globalThis.getComputedStyle=()=>({visibility:'visible'});
 try{assert.deepEqual(searchVisibleTarget(root,'Customers',{term:'ABB India',mode:'open'},()=>true),{operation:'open_link',label:'ABB India'});assert.equal(clicks,0);assert.equal(searchVisibleTarget(root,'Customers',{term:'ABB India',mode:'find'},()=>true),null);assert.equal(searchVisibleTarget(root,'Customers',{term:'ABB India',scope:'Vendors',mode:'open'},()=>true),null);assert.equal(searchVisibleTarget(root,'Customers',{term:'ABB India',mode:'open'},()=>false),null);assert.equal(searchVisibleTarget(root,'Settings',{term:'ABB India',mode:'open'},()=>true),null);}
 finally{if(oldDoc===undefined)delete globalThis.document;else globalThis.document=oldDoc;if(oldStyle===undefined)delete globalThis.getComputedStyle;else globalThis.getComputedStyle=oldStyle;}
});
