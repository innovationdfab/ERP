import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canonicalInvoiceTerms} from '../src/invoice-due-date.js';

const invoice={module:'Sales Invoice',header:{'Due Date':'2027-01-07','Invoice Due Date':'2027-01-01',Other:'preserve'}};
test('both invoice date keys follow the current form value, including a changed date',()=>{
 const saved=canonicalInvoiceTerms(invoice);
 assert.deepEqual(saved.header,{'Due Date':'2027-01-07','Invoice Due Date':'2027-01-07',Other:'preserve'});
 assert.equal(invoice.header['Invoice Due Date'],'2027-01-01');
});
test('clearing the date clears both keys, and a legacy alias-only invoice can be read',()=>{
 assert.deepEqual(canonicalInvoiceTerms({...invoice,header:{'Due Date':'','Invoice Due Date':'2027-01-01'}}).header,{'Due Date':'','Invoice Due Date':''});
 assert.deepEqual(canonicalInvoiceTerms({...invoice,header:{'Invoice Due Date':'2027-01-07'}}).header,{'Due Date':'2027-01-07','Invoice Due Date':'2027-01-07'});
 assert.deepEqual(canonicalInvoiceTerms({...invoice,header:{'Due Date':'2027-02-31'}}).header,{'Due Date':'','Invoice Due Date':''});
});
test('the shared persistence boundary mirrors the final inherited invoice date for both commit paths',()=>{
 const source=readFileSync(new URL('../src/process-store.js',import.meta.url),'utf8');
 const start=source.indexOf('function addDocument('), end=source.indexOf('export async function saveProcessDocument',start);
 const boundary=source.slice(start,end);
 assert.match(boundary,/if\(doc\.module==='Sales Invoice'\)doc=canonicalInvoiceTerms\(doc\);[\s\S]*\[doc\.number\]:doc/);
 assert.match(source.slice(end),/addDocument\(changes,expected,snapshot,doc,configs\)/);
 const handoff=source.slice(source.indexOf('export async function forwardProcessDocument'));
 assert.match(handoff,/targetDoc\.header=\{\.\.\.targetDoc\.header,'Due Date':[\s\S]*addDocument\(changes,expected,snapshot,targetDoc,configs\)/);
});
test('non-invoice modules retain their prior date semantics',()=>{
 const other={module:'Work Order',header:{'Due Date':'2027-01-07'}};
 assert.equal(canonicalInvoiceTerms(other),other);
 assert.deepEqual(canonicalInvoiceTerms({module:'Delivery Challan',header:{'Invoice Due Date':'2027-01-07'}}).header,{'Due Date':'2027-01-07'});
});
