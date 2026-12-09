import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {schemas} from '../src/process-schema.js';
import {referenceForms} from '../src/reference-forms.js';
const read=name=>readFileSync(new URL(`../${name}`,import.meta.url),'utf8');
test('Outward QC uses the customer master in both form schemas; inward QC stays unchanged',()=>{
 assert.equal(schemas['Outward QC'].party,'Customer');assert.equal(referenceForms['Outward QC'].party,'Customer');assert.equal(schemas['Inward QC'].party,'Supplier');
});
test('invoice continuation announces its pending handoff and exposes a busy label before navigation',()=>{
 const source=read('src/process-workspace.jsx');assert.match(source,/setNotice\('Opening Sales Invoice…/);assert.match(source,/Opening invoice…/);assert.match(source,/await forwardProcessDocument\(current,target,configs\);goToPage\(target\)/);
});
