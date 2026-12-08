import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=file=>readFileSync(new URL(`../${file}`,import.meta.url),'utf8');
test('Add Login sends exactly the confirmed personal password for each role',()=>{
 const form=read('src/admin-control.jsx'),fn=read('supabase/functions/erp-admin-invite/index.ts');
 assert.match(form,/const issue=passwordIssue\(employeePassword\)/);
 assert.match(form,/inviteUser\(\{email,role_ids:invitation\.role_ids,password:employeePassword\.password\}\)/);
 assert.match(fn,/typeof body\.password !== 'string' \|\| !validPersonalPassword\(body\.password\)/);
 assert.match(fn,/email, password: suppliedPassword, email_confirm: true/);
 assert.match(fn,/app_metadata: \{ \[initialFlag\]: false \}/);
});
test('all new accounts require an authenticated administrator, with CORS allowlist',()=>{
 const fn=read('supabase/functions/erp-admin-invite/index.ts');
 assert.match(fn,/allowedOrigins\.includes\(origin\)/);
 assert.match(fn,/caller\.rpc\('erp_admin_is_admin'\)/);
 assert.match(fn,/caller\.rpc\('erp_admin_provision_employee'/);
 assert.match(fn,/auth\.admin\.createUser/);
 assert.doesNotMatch(fn,/inviteUserByEmail/);
});
test('legacy invitation callback still verifies short-lived token before sign in',()=>{
 const main=read('src/main.jsx'),api=read('src/backend/supabase-rest.js');
 assert.match(main,/fragment\.get\('type'\)!=='invite'/);
 assert.match(main,/window\.history\.replaceState/);
 assert.match(main,/getAuthUser\(invitationToken\)/);
 assert.match(main,/passwordSetup\.invitation\)await setInvitedAuthPassword/);
 assert.match(api,/export async function setInvitedAuthPassword/);
 assert.match(main,/await signInWithPassword\(email,loginValues\.password\)/);
});
