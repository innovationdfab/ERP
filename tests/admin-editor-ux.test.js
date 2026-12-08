import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL(`../${f}`,import.meta.url),'utf8');
const src=read('src/admin-control.jsx'),css=read('src/admin-control.css'),api=read('src/admin-api.js');
test('Login editor keeps focused full-width panel with email, role and separate password controls',()=>{
 for(const value of ['admin-employee-workspace','admin-workspace-editing','admin-login-simple-form','admin-editor-actions'])assert.ok(src.includes(value));
 for(const label of ['Email','Role','Set password','Confirm password'])assert.ok(src.includes(label));
 assert.match(src,/admin-password-validator/);
 assert.match(css,/\.admin-simple \.admin-workspace-editing>\.admin-card:not\(\.admin-edit-card\)\{display:none\}/);
 assert.doesNotMatch(src,/admin-employee-details-heading|Name \(optional\)/);
});
test('create, edit, cancel and password reset call protected Supabase actions',()=>{
 for(const fn of ['beginEmployeeInvite','selectUser','closeEmployeeEditor','sendInvitation','saveUserForm','resetCustomPassword','resetEmployeeLogin'])assert.ok(src.includes(fn));
 assert.match(src,/onClick=\{inviting\?sendInvitation:saveUserForm\}/);
 assert.match(src,/onClick=\{resetCustomPassword\}/);
 assert.match(src,/onClose=\{closeEmployeeEditor\}/);
 assert.match(api,/export const inviteUser=async.*invokeFunction/s);
 assert.match(api,/export const resetEmployeeLogin=.*invokeFunction/);
 assert.match(api,/export const saveUser=.*erp_admin_save_user/);
});
test('other Admin editors retain their focused layout and close handlers',()=>{
 assert.match(src,/department\?'admin-workspace-editing'/);
 assert.match(src,/role\?'admin-workspace-editing'/);
 assert.match(src,/template\?'admin-workflow-editing'/);
 assert.match(src,/onClose=\{\(\)=>setDepartment\(null\)\}/);
 assert.match(src,/onClose=\{\(\)=>setRole\(null\)\}/);
 assert.match(css,/\.admin-simple \.admin-workflow-editing>\.admin-card:first-child\{display:none\}/);
});
test('passwords remain in Auth; role edits stay on the existing ERP write path',()=>{
 assert.match(src,/temporaryPasswordIssue/);
 assert.match(src,/askConfirmation/);
 assert.match(src,/publishTemplate/);
 assert.match(src,/deleteRole/);
 assert.match(src,/await saveUser\(user\)/);
 assert.doesNotMatch(api,/p_password|password.*erp_admin_save_user/);
});
