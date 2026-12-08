import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8');

test('dashboard approvals tile references HomePage-scoped dashboard data',()=>{
  const home=source.slice(source.indexOf('function HomePage('),source.indexOf('function HomePage(')+11000);
  assert.match(home,/const dashboardData=enterpriseDashboardData\(access\)/);
  assert.match(home,/\['Approvals','Pending Approvals',ShieldCheck,'approval',dashboardData\.pendingApprovals\]/);
  assert.doesNotMatch(home,/\['Approvals','Pending Approvals',ShieldCheck,'approval',d\.pendingApprovals\]/);
});
