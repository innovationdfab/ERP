import test from 'node:test';
import assert from 'node:assert/strict';
import {groupVendors,activeOrder,canFollowup,scheduleISO,callCounts,templates,greeting,withTestVendor} from '../src/vendor-followup-model.js';
const masters=[['V1','Steel Co','','','','sales@example.com','9876543210','','Active']];
const order=(number,status='SENT',party='Steel Co')=>({number,status,party});
test('only active POs grouped by verified vendor code',()=>{const rows=groupVendors([order('PO1'),order('PO2','PARTIALLY RECEIVED'),order('PO3','RECEIVED'),order('PO4','DRAFT'),{...order('PO5'),is_test:true}],masters);assert.equal(rows.length,1);assert.equal(rows[0].key,'V1');assert.equal(rows[0].orders.length,2);assert.equal(rows[0].phone,'9876543210');});
test('ambiguous vendors cannot be contacted',()=>{assert.equal(groupVendors([order('PO1')],[...masters,['V2','Steel Co']])[0].verified,false);});
test('closed and draft orders are excluded',()=>{for(const status of ['CLOSED','DRAFT','APPROVAL PENDING','REJECTED','RECEIVED'])assert.equal(activeOrder(order('PO1',status)),false);});
test('permissions require enabled purchaser or admin',()=>{assert.equal(canFollowup({is_admin:true}),false);assert.equal(canFollowup({enabled:true,is_admin:true}),true);assert.equal(canFollowup({enabled:true,rights:{'Purchase Orders':{view:true,edit:true},Vendors:{view:true},GRN:{view:true}}}),true);});
test('IST scheduling converts to UTC and rejects expired or invalid dates',()=>{assert.equal(scheduleISO('2027-01-01','16:30',0),'2027-01-01T11:00:00.000Z');assert.throws(()=>scheduleISO('2027-02-30','16:30',0));assert.throws(()=>scheduleISO('2020-01-01','16:30',Date.now()));});
test('queued actions never count as real calls or sent communications',()=>{assert.deepEqual(callCounts([{channel:'call',status:'awaiting_configuration'},{channel:'call',status:'answered',attempted_at:'2026-12-11'},{channel:'call',status:'no_answer',attempted_at:'2026-12-11'},{channel:'email',status:'sent'}]),{attempts:2,answered:1,missed:1,messages:0,emails:1});});
test('editable default questions and transparent greeting',()=>{assert.equal(templates.length,6);assert.match(greeting,/automated assistant.*DFAB Stainless Systems/);});

test('test fixture is isolated and does not mutate real vendor list',()=>{const real=groupVendors([order('PO1')],masters);const fixture={key:'__followup_test_kabil__',name:'Test contact',phone:'0000000000',email:'test@example.invalid',is_test:true};const all=withTestVendor(real,fixture);assert.equal(all.length,2);assert.equal(all[0].isTest,true);assert.equal(all[0].orders[0].number,'TEST-FOLLOWUP-001');assert.equal(real.length,1);assert.equal(withTestVendor(real,{...fixture,is_test:false}),real);assert.equal(withTestVendor(real,null),real);});

import {visibleJobs,canDeleteJob} from '../src/vendor-followup-model.js';
test('deleted history is hidden without altering lifetime call counts',()=>{const jobs=[{id:'a',channel:'call',status:'answered',attempted_at:'2026-12-11',deleted_at:'2026-12-12'},{id:'b',status:'queued'},{id:'c',status:'processing'}];assert.deepEqual(visibleJobs(jobs).map(j=>j.id),['b','c']);assert.equal(callCounts(jobs).attempts,1);assert.equal(canDeleteJob(jobs[0]),false);assert.equal(canDeleteJob(jobs[1]),true);assert.equal(canDeleteJob(jobs[2]),false);});
