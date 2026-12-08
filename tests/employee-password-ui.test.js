import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {temporaryPasswordIssue} from '../src/employee-password-policy.js';
const get=p=>readFileSync(new URL(`../${p}`,import.meta.url),'utf8');
test('password validator rejects short, missing-number and nonmatching passwords',()=>{
 assert.equal(temporaryPasswordIssue('','',{allowEmpty:true}),'');
 assert.match(temporaryPasswordIssue('','mismatch',{allowEmpty:true}),/12/);
 assert.match(temporaryPasswordIssue('short','short'),/12/);
 assert.match(temporaryPasswordIssue('twelvecharslong','twelvecharslong'),/letter and a number/);
 assert.match(temporaryPasswordIssue('AnIndividualPassword2026','IncorrectPassword2026'),/match/);
 assert.equal(temporaryPasswordIssue('AnIndividualPassword2026','AnIndividualPassword2026'),'');
});
test('simple Add/Edit Login uses confirmed password controls solely through protected Auth API',()=>{
 const ui=get('src/admin-control.jsx'),api=get('src/admin-api.js');
 assert.match(ui,/Set password/);
 assert.match(ui,/New password \(optional\)/);
 assert.match(ui,/Confirm password/);
 assert.match(ui,/temporaryPasswordIssue/);
 assert.match(ui,/setEmployeePassword\(\{\.\.\.blankPasswordFields\}\)/);
 assert.match(api,/export const resetEmployeeLogin=\(user_id,password=''/);
 assert.match(api,/\.\.\.\(password\?\{password\}:\{\}\)/);
 assert.doesNotMatch(api,/p_password|password.*erp_admin_save_user/);
});
test('Edge Function validates personal passwords, checks admin and rolls back failed provisioning',()=>{
 const fn=get('supabase/functions/erp-admin-invite/index.ts');
 for(const pattern of [/validPersonalPassword\(body\.password\)/,/caller\.rpc\('erp_admin_is_admin'\)/,/auth\.admin\.createUser/,/auth\.admin\.updateUserById/,/auth\.admin\.deleteUser\(created\.user\.id\)/,/app_metadata: \{ \[initialFlag\]: false \}/])assert.match(fn,pattern);
 assert.doesNotMatch(fn,/return respond\(200, .*password:\s*suppliedPassword/);
});
test('signed-out login is not an Admin preview; authenticated header keeps Admin',()=>{
 const main=get('src/main.jsx');
 assert.doesNotMatch(main,/Admin Control Center · view without login|className="dfab-admin-preview-button"/);
 assert.match(main,/className=\{`erp-top-admin-btn/);
 assert.match(main,/goToPage\('Admin Control'\)/);
});
test('Supabase credential and Edge Function errors are surfaced',()=>{
 const helper=get('src/backend/supabase-rest.js');
 assert.match(helper,/Incorrect email or password/);
 assert.match(helper,/edgeFunction \? detail/);
 assert.match(helper,/if \(!accessToken\) throw new Error\('Sign in before inviting a user/);
});
