import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=file=>readFileSync(new URL(`../${file}`,import.meta.url),'utf8');
test('Add Login requires email, exactly one role, password confirmation and no name/department',()=>{
 const s=read('src/admin-control.jsx');
 assert.match(s,/const blankInvitation=\{email:'',role_ids:\[\]\}/);
 assert.match(s,/if\(!\/\^\\S\+@/);
 assert.match(s,/selectInviteRole=id=>/);
 assert.match(s,/const issue=passwordIssue\(employeePassword\)/);
 assert.match(s,/inviteUser\(\{email,role_ids:invitation\.role_ids,password:employeePassword\.password\}\)/);
 assert.doesNotMatch(s,/Name \(optional\)|department_id:invitation\.department_id/);
});
test('Edge Function infers name internally, validates role and leaves department unset',()=>{
 const s=read('supabase/functions/erp-admin-invite/index.ts');
 assert.match(s,/const suppliedName = typeof body\.name === 'string'/);
 assert.match(s,/const inferredName =/);
 assert.match(s,/const departmentId = null/);
 assert.match(s,/roleIds\.length !== 1/);
 assert.match(s,/Enter a valid email address and select exactly one role/);
 assert.doesNotMatch(s,/Valid employee email, name, department and role are required/);
});
test('Frontend identifies outdated deployed functions with a redeploy instruction',()=>{
 const s=read('src/admin-api.js');
 assert.match(s,/Supabase is running an outdated erp-admin-invite Edge Function/);
 assert.match(s,/Redeploy supabase\/functions\/erp-admin-invite\/index.ts/);
});
