import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {pendingAssignments,newlyAssigned,pendingTaskKey} from '../src/pending-task-model.js';
import {activeResponsibleUsers,assignmentResponsibleUsers,setResponsibleDirectory,isResponsibleUser} from '../src/responsible-user-options.js';
import {setCloudAccessToken,writeCloudValue} from '../src/backend/cloud-store.js';
const read=f=>readFileSync(new URL(`../${f}`,import.meta.url),'utf8');
const task=(overrides={})=>({module:'Delivery Challan',number:'DC/TEST/1',flow:'manufacturing',status:'APPROVED',assignment:{user:'employee@example.test',due:'2026-12-10'},lines:[{id:'a',quantity:'2'},{id:'b',quantity:'1'}],children:[],...overrides});
const child=(status,lines,overrides={})=>({module:'Sales Invoice',number:'SI/TEST/1',status,lines,...overrides});
const allocated=(a,b)=>[{sourceLineId:'a',quantity:String(a)},{sourceLineId:'b',quantity:String(b)}];
const compute=rows=>pendingAssignments(rows,{},'2026-12-11');
test('saved assigned documents appear once; overdue and future tasks sort without including completed, rejected or unassigned records',()=>{
 const a=task(),b=task({number:'DC/TEST/2',assignment:{user:'employee@example.test',due:'2026-12-15'}});
 const rows=compute([b,a,a,task({number:'3',status:'COMPLETED'}),task({number:'4',status:'REJECTED'}),task({number:'5',assignment:{user:''}})]);
 assert.deepEqual(rows.map(x=>x.number),[a.number,b.number]);assert.equal(rows[0].overdue,true);assert.equal(rows[1].overdue,false);assert.equal(rows[0].target,'Sales Invoice');
});
test('an approved source remains pending until all lines have a released downstream allocation; drafts and partial or rejected handoffs never hide it',()=>{
 assert.equal(compute([task({children:[child('DRAFT',allocated(2,1))]})]).length,1);
 assert.equal(compute([task({children:[child('REJECTED',allocated(2,1))]})]).length,1);
 assert.equal(compute([task({children:[child('RELEASED',allocated(1,1))]})]).length,1);
 assert.equal(compute([task({children:[child('RELEASED',allocated(1,1)),child('APPROVED',allocated(1,0),{number:'SI/TEST/2'})]})]).length,0);
 assert.equal(compute([task({children:[child('RELEASED',allocated(2,0)),child('APPROVED',allocated(0,1),{number:'SI/TEST/2'})]})]).length,0);
});
test('an actual assigned branch and published next-stage override are respected without combining unrelated child quantities',()=>{
 const so=task({module:'Sales Orders',number:'SO/TEST/1',children:[child('RELEASED',allocated(2,1),{module:'Purchase Indents',assignedToUser:'employee@example.test'})]});
 assert.equal(compute([so]).length,0);
 assert.equal(compute([{...so,children:[{...so.children[0],status:'DRAFT'}]}])[0].target,'Purchase Indents');
 assert.equal(pendingAssignments([task()],{'Delivery Challan':{target_page:'Sales Return'}},'2026-12-11')[0].target,'Sales Return');
});
test('invoice payments retire only fully settled released tasks and duplicate payment projections are not counted twice',()=>{
 const invoice=task({module:'Sales Invoice',total:100,status:'RELEASED',payments:[{id:'p1',amount:'40',tds:'10'}]});
 assert.equal(compute([invoice]).length,1);assert.equal(compute([{...invoice,payments:[...invoice.payments,...invoice.payments]}]).length,1);
 assert.equal(compute([{...invoice,payments:[...invoice.payments,{id:'p2',amount:'50'}]}]).length,0);
});
test('new notifications are deduplicated across polling, and a removed then newly assigned task can notify again',()=>{
 const a=task(),b=task({number:'DC/TEST/2'});assert.deepEqual(newlyAssigned([],compute([a])).map(pendingTaskKey),[pendingTaskKey(a)]);assert.equal(newlyAssigned(compute([a]),compute([a])).length,0);assert.deepEqual(newlyAssigned(compute([a]),compute([a,b])).map(x=>x.number),[b.number]);assert.equal(newlyAssigned([],compute([a])).length,1);
});
test('verified login choices exclude unlinked legacy names for new assignments while preserving existing inspector master choices and matched historical aliases',()=>{
 setCloudAccessToken('');setCloudAccessToken('fr27-offline');
 try{writeCloudValue('dfab-erp-Users',[['legacy','Legacy','Role','Dept','Active'],['kabilg','Kabil','Role','Dept','Active']]);
  assert.equal(assignmentResponsibleUsers().length,2);
  setResponsibleDirectory([{id:'uid-a',email:'kabilg@example.test',label:'Kabil',aliases:['uid-a','kabilg@example.test','kabilg']},{id:'uid-b',email:'staff@example.test',label:'Staff',aliases:['uid-b','staff@example.test','staff']}]);
  assert.deepEqual(assignmentResponsibleUsers().map(u=>u.id),['kabilg@example.test','staff@example.test']);
  assert.ok(assignmentResponsibleUsers('kabilg').some(u=>u.id==='kabilg'));assert.ok(!assignmentResponsibleUsers('legacy').some(u=>u.id==='legacy'));
  assert.ok(isResponsibleUser('staff@example.test',activeResponsibleUsers()));assert.deepEqual(activeResponsibleUsers().map(u=>u.id),['kabilg','legacy']);
 }finally{setResponsibleDirectory(null);setCloudAccessToken('');}
});
test('pending RPC obtains identity exclusively from auth, scopes organization and permitted modules, excludes archived/test docs, and skips JSON expansion on unchanged version',()=>{
 const sql=read('supabase/migrations/20261211_fr27_employee_pending_tasks.sql');
 assert.match(sql,/auth\.uid\(\) AS uid/);assert.match(sql,/public\.erp_current_org_id\(\)/);assert.match(sql,/public\.erp_has_permission\('ERP\.VIEW'\)/);assert.match(sql,/count\(DISTINCT a\.user_id\)=1/);assert.match(sql,/IN \(SELECT identifier FROM mine\)/);assert.match(sql,/public\.erp_admin_can_key\(s\.storage_key,'view'\)/);assert.match(sql,/public\.erp_admin_can_page\(m\.page,'view'\)/);assert.match(sql,/f\.is_test OR f\.archived/);assert.match(sql,/dfab-erp-archive-markers-v1/);assert.match(sql,/p_revision IS DISTINCT FROM revision/);assert.match(sql,/FROM changed CROSS JOIN session_scope/);assert.match(sql,/REVOKE ALL ON FUNCTION public\.erp_pending_task_snapshot_fr27\(boolean,text\) FROM PUBLIC,anon,authenticated/);assert.match(sql,/GRANT EXECUTE ON FUNCTION public\.erp_pending_task_snapshot_fr27\(boolean,text\) TO authenticated/);assert.doesNotMatch(sql,/ALTER ROLE|DROP TABLE|UPDATE public\.|DELETE FROM|INSERT INTO public\./i);
});
const jsx=(type,props,...children)=>({type,props:props||{},children:children.flat(Infinity).filter(x=>x!==null&&x!==false&&x!==undefined)});
const walk=x=>x&&typeof x==='object'?[x,...(x.children||[]).flatMap(walk)]:[];
const text=x=>typeof x==='object'?x.children.map(text).join(''):String(x);
const compile=(source,filename)=>{const result=ts.transpileModule(source,{fileName:filename,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.React},reportDiagnostics:true});assert.deepEqual(result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error),[]);return result.outputText;};
const moduleFrom=source=>import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
test('actual P button displays red-count class and accessible label; drawer opens the exact selected transaction and distinguishes loading, empty and errors',async()=>{
 const source=read('src/pending-task-inbox.jsx').slice(read('src/pending-task-inbox.jsx').indexOf('export function PendingTaskButton'));
 globalThis.__fr27React={createElement:jsx};globalThis.__fr27Key=pendingTaskKey;
 try{const {PendingTaskButton,PendingTaskDrawer}=await moduleFrom(compile('const React=globalThis.__fr27React;const pendingTaskKey=globalThis.__fr27Key;const RefreshCw=()=>null;const X=()=>null;\n'+source,'pending-task-inbox.jsx'));
  const row=compute([task()])[0],inbox={ready:true,tasks:[row],refresh(){},checkedAt:1};let opened=false,selected=null;
  const button=PendingTaskButton({inbox,open:false,onClick:()=>opened=true});assert.equal(button.props['aria-label'],'My pending tasks (1)');assert.equal(text(button),'P1');button.props.onClick();assert.equal(opened,true);
  const drawer=PendingTaskDrawer({inbox,onClose(){},onOpen:t=>selected=t});const entry=walk(drawer).find(x=>x.props.className==='fr27-pending-item');assert.match(text(entry),/Overdue/);entry.props.onClick();assert.equal(selected.number,row.number);
  assert.match(text(PendingTaskDrawer({inbox:{ready:true,tasks:[]},onClose(){},onOpen(){}})),/No tasks assigned/);assert.match(text(PendingTaskDrawer({inbox:{ready:false,tasks:[],problem:'Setup required'},onClose(){},onOpen(){}})),/Setup required/);
 }finally{delete globalThis.__fr27React;delete globalThis.__fr27Key;}
});
test('personal inbox refreshes authenticated server snapshots, coalesces requests, checks identity, and opens a fresh document even in the same module',()=>{
 const hook=read('src/pending-task-inbox.jsx'),main=read('src/main.jsx'),store=read('src/backend/cloud-store.js');
 assert.match(hook,/const REFRESH_MS=60000/);assert.match(hook,/if\(running\)/);assert.match(hook,/p_revision:revision/);assert.match(hook,/data\?\.user_id/);assert.match(hook,/disposed=true;clearTimeout/);assert.match(hook,/document.visibilityState/);assert.match(hook,/erp-storage-saved/);assert.doesNotMatch(hook,/erp_get_ui_state/);
 assert.match(main,/<PendingTaskButton[\s\S]*?<Bell size=\{19\}/);assert.match(main,/await refreshCloudStoreForTask\(\)/);assert.match(main,/requestProcessOpen\(task.module,task.number\)/);assert.match(main,/key=\{`\$\{activePage\}:\$\{taskNavigationKey\}`\}/);assert.match(store,/return initializeCloudStore\(accessToken\)/);
 for(const name of ['src/pending-task-inbox.jsx','src/pending-task-model.js','src/responsible-user-options.js','src/responsible-user-select.jsx','src/main.jsx','src/backend/cloud-store.js'])compile(read(name),name);
});
