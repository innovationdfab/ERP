import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const source=filename=>readFileSync(new URL(`../src/${filename}`, import.meta.url),'utf8');

test('responsible-user selector and edited forms parse as valid JSX',()=>{
 for(const name of ['responsible-user-select.jsx','process-workspace.jsx','reference-form-controls.jsx']){
  const file=ts.createSourceFile(name,source(name),ts.ScriptTarget.ES2022,true,ts.ScriptKind.JSX);
  assert.equal(file.parseDiagnostics.length,0,`${name}: ${file.parseDiagnostics.map(x=>ts.flattenDiagnosticMessageText(x.messageText,' ')).join('; ')}`);
 }
});
test('both process assignment controls use the same controlled employee selector',()=>{
 const code=source('process-workspace.jsx');
 assert.match(code,/label==='Next Task Assigned to'\?<ResponsibleUserSelect/);
 assert.match(code,/<ResponsibleUserSelect value=\{doc\.assignment\.user\}/);
 assert.match(code,/patchHeader\('Next Task Assigned to',v\)/);
 assert.match(code,/isResponsibleUser\(doc\.assignment\?\.user,activeResponsibleUsers\(\)\)/);
});
test('legacy record forms use same selector and cannot silently accept text',()=>{
 const code=source('reference-form-controls.jsx');
 assert.match(code,/label==='Next Task Assigned to'/);
 assert.match(code,/<ResponsibleUserSelect/);
 const selector=source('responsible-user-select.jsx');
 assert.match(selector,/<select/);
 assert.match(selector,/Select responsible user/);
 assert.match(selector,/No active employees available/);
 assert.doesNotMatch(selector,/<input/);
});
test('employee identifiers and inactive exclusion come from the existing ERP data keys',()=>{
 const code=source('responsible-user-options.js');
 assert.match(code,/dfab-erp-Users/);
 assert.match(code,/dfab-live-department-users/);
 assert.match(code,/row\[4\]/);
 assert.match(code,/unique\.set\(identifier, \{id: identifier, label\}\)/);
});
