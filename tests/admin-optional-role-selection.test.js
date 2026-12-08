import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL(`../${f}`,import.meta.url),'utf8');
const src=read('src/admin-control.jsx'),edge=read('supabase/functions/erp-admin-invite/index.ts');
test('Admin and employee accounts use the same single-role selector without the retired checkbox',()=>{
 assert.match(src,/selectInviteRole=id=>/);
 assert.match(src,/role_ids:id\?\[id\]:\[\]/);
 assert.match(src,/data\.roles\.filter\(r=>r\.active/);
 assert.match(src,/<option value="">Select role<\/option>/);
 assert.doesNotMatch(src,/Mark as Administrator \(optional\)/);
});
test('both administrator and employee roles use one authenticated provisioning flow',()=>{
 assert.match(src,/inviteUser\(\{email,role_ids:invitation\.role_ids,password:employeePassword\.password\}\)/);
 assert.match(edge,/caller\.rpc\('erp_admin_is_admin'\)/);
 assert.match(edge,/erp_admin_provision_employee/);
 assert.match(edge,/elevated\.auth\.admin\.createUser/);
 assert.match(edge,/roleIds\.length !== 1/);
});
