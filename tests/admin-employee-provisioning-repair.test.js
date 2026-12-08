import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL(`../${f}`,import.meta.url),'utf8');
const sql=read('supabase/ERP_ADMIN_EMPLOYEE_PROVISIONING_REPAIR.sql'), edge=read('supabase/functions/erp-admin-invite/index.ts'),ui=read('src/admin-control.jsx');
test('provisioning SQL remains additive, Auth-email-checked and admin-gated',()=>{
 for(const pattern of [/CREATE OR REPLACE FUNCTION public\.erp_admin_provision_employee/i,/NOT public\.erp_admin_is_admin\(\)/,/FROM auth\.users WHERE id=p_user_id/i,/v_auth_email<>lower\(trim\(p_email\)\)/,/ON CONFLICT\(user_id\) DO NOTHING/i,/PERFORM public\.erp_admin_save_user/i,/REVOKE ALL ON FUNCTION.*FROM PUBLIC,anon/i])assert.match(sql,pattern);
 assert.doesNotMatch(sql,/\bDROP (?:TABLE|SCHEMA)\b|\bTRUNCATE\b|\bDELETE FROM\b/i);
});
test('Add Login uses protected atomic provisioning with current email-role-password validation',()=>{
 assert.match(edge,/caller\.rpc\('erp_admin_provision_employee'/);
 assert.match(edge,/p_email: email, p_display_name: name/);
 assert.match(edge,/ERP profile or role assignment failed:/);
 assert.match(edge,/validPersonalPassword\(body\.password\)/);
 assert.match(ui,/Enter a valid email and choose one role/);
 assert.match(ui,/passwordIssue\(employeePassword\)/);
 assert.doesNotMatch(ui,/Complete all required fields: full name, valid work email, department and at least one role/);
});
