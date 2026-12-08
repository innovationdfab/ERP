import test from 'node:test';
import assert from 'node:assert/strict';
import {recordVisibleUnderFlags,testRecordId} from '../src/test-record-isolation.js';

test('test flags hide QA records without removing the raw collection',()=>{
 const records=[['CUS-1','Customer'],['QA-1','QA TEST CUSTOMER']];
 const flags={'dfab-erp-customers-v2::QA-1':{is_test:true,archived:false}};
 assert.deepEqual(records.filter(row=>recordVisibleUnderFlags('dfab-erp-customers-v2',row,flags)),[records[0]]);
 assert.equal(records.length,2);
});

test('admin include toggle reveals test rows, but archived rows stay hidden',()=>{
 const record=['QA-1','QA TEST CUSTOMER'];const id='dfab-erp-customers-v2::QA-1';
 assert.equal(recordVisibleUnderFlags('dfab-erp-customers-v2',record,{[id]:{is_test:true}},false),false);
 assert.equal(recordVisibleUnderFlags('dfab-erp-customers-v2',record,{[id]:{is_test:true}},true),true);
 assert.equal(recordVisibleUnderFlags('dfab-erp-customers-v2',record,{[id]:{is_test:true,archived:true}},true),false);
});

test('document and legacy row references use stable IDs without mutating documents',()=>{
 const doc={number:'SO/26-27/0002',party:'QA TEST CUSTOMER'};
 assert.equal(testRecordId('dfab-process-Sales Orders',doc),'dfab-process-Sales Orders::SO/26-27/0002');
 assert.equal(testRecordId('dfab-erp-Sales Orders',['SO/26-27/0002','QA TEST CUSTOMER']),'dfab-erp-Sales Orders::SO/26-27/0002');
 assert.equal(doc.is_test,undefined);
});

test('originally unflagged ERP documents remain visible',()=>{
 assert.equal(recordVisibleUnderFlags('dfab-process-Work Order',{number:'WO/1'},{}),true);
});
