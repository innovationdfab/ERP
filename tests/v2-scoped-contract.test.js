import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL(`../${path}`,import.meta.url),'utf8');
test('SPA rewrite handles refresh without catching the API namespace',()=>{
 const rule=JSON.parse(read('vercel.json')).rewrites[0];
 const matcher=new RegExp(`^${rule.source}$`);
 assert.equal(rule.destination,'/index.html');
 for(const path of ['/module/Sales%20Orders','/admin/logins','/admin/oversight','/print/Sales%20Quotations/SQ%2F26-27%2F00002'])assert.ok(matcher.test(path),path);
 assert.equal(matcher.test('/api/some-endpoint'),false);
});
test('dashboard approvals card shares the inbox count',()=>{
 const source=read('src/main.jsx');
 assert.match(source,/\['Approvals','Pending Approvals',ShieldCheck,'approval',dashboardData\.pendingApprovals\]/);
 assert.match(source,/pendingApprovals:pendingDocuments\(access\)\.filter\(row=>!row\.unresolved\)\.length/);
});
test('login text follows the welding unlock state and restores have a deadline',()=>{
 const source=read('src/main.jsx');
 assert.match(source,/lampOn\?'Welding active · sign in to continue'/);
 assert.match(source,/setLoginError\('Session could not be restored/);
 assert.match(source,/},8000\)/);
});
test('admin navigation tracks history and uses dedicated routes',()=>{
 const source=read('src/admin-control.jsx');
 for(const route of ['/admin/logins','/admin/departments','/admin/roles','/admin/document-flows','/admin/oversight'])assert.ok(source.includes(route));
 assert.match(source,/window\.history\.pushState\(\{adminTab:next\}/);
 assert.match(source,/window\.addEventListener\('popstate',onPop\)/);
});
test('document register has a series filter while numbering stays server side',()=>{
 const source=read('src/process-workspace.jsx');
 assert.match(source,/seriesFilter/);
 assert.match(source,/Document number series/);
 assert.match(read('src/process-store.js'),/commitNumberedProcess\(/);
});
