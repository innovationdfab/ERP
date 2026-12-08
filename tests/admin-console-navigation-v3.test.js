import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(`../${p}`,import.meta.url),'utf8');
const admin=read('src/admin-control.jsx'), css=read('src/admin-control.css'), api=read('src/admin-api.js');
test('Admin workspace retains nested navigation, expansion and two-column design',()=>{
 assert.match(admin,/className="admin-console-sidebar"/);
 assert.match(admin,/className="admin-console-navigation"/);
 assert.match(admin,/ADMIN_DASHBOARD=\['overview','Dashboard',LayoutDashboard\]/);
 for(const label of ['Team & Access','Document Connections','Oversight'])assert.ok(admin.includes(label));
 for(const id of ['users','departments','roles','workflows','lineage','audit','storage'])assert.ok(admin.includes(`['${id}',`));
 assert.match(admin,/aria-expanded=\{Boolean\(expandedGroups\[group\.id\]\)\}/);
 assert.match(admin,/onClick=\{\(\)=>navigateTab\(id\)\}/);
 assert.match(css,/grid-template-columns:236px minmax\(0,1fr\)/);
});
test('saved logins come from Supabase and Add/Edit call their distinct protected handlers',()=>{
 assert.match(admin,/loadAdminDashboard\(\)/);
 assert.match(admin,/data\.users\.filter\(p=>/);
 assert.match(admin,/beginEmployeeInvite/);
 assert.match(admin,/selectUser\(p\)/);
 assert.match(admin,/onClick=\{inviting\?sendInvitation:saveUserForm\}/);
 assert.match(admin,/run\(\(\)=>inviteUser\(\{email,role_ids:invitation\.role_ids,password:employeePassword\.password\}\)/);
 assert.match(admin,/await saveUser\(user\)/);
 assert.match(api,/export const inviteUser=async/);
 assert.match(api,/export const saveUser=/);
 assert.match(admin,/Enable ERP access/);
});
test('all new logins use a confirmed individual password and exactly one role',()=>{
 assert.match(admin,/const blankInvitation=\{email:'',role_ids:\[\]\}/);
 assert.match(admin,/const issue=passwordIssue\(employeePassword\)/);
 assert.match(admin,/role_ids:id\?\[id\]:\[\]/);
 assert.match(admin,/Set password/);
 assert.doesNotMatch(admin,/Name \(optional\)|Mark as Administrator \(optional\)/);
 assert.match(admin,/resetEmployeeLogin/);
});
test('Admin retains in-app confirmations, notices and reduced-motion styling',()=>{
 assert.match(admin,/askConfirmation\(/);
 assert.match(admin,/admin-console-toast/);
 assert.match(admin,/role=\{adminNotice\.kind==='error'\?'alert':'status'\}/);
 assert.match(css,/@keyframes admin-console-toast-in/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.doesNotMatch(admin,/(?<![A-Za-z.])window\.(alert|confirm|prompt)\s*\(/);
});
