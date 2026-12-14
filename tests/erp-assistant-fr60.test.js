import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRowReference,parseControl,validateControl,visibleRow} from '../src/erp-assistant-control.js';
import {parseScreen,validateScreenPlan,locateRow} from '../src/erp-assistant-screen.js';
import {searchChoiceNumber} from '../src/erp-assistant-search.js';

test('FR60 ordinary row language and repeated ordinal are parsed without rewriting identifiers',()=>{
 for(const text of ['Click third row','Click third row, third one','Click on the third row','Third one','Open the 3rd record','Could you select the third row please','Take me to the third item'])assert.deepEqual(parseControl(text),{action:'control',operation:'row_open',row:3,position:true},text);
 for(const text of ['Click row 3','Open row number three','Select row 3','Click 3 row'])assert.deepEqual(parseControl(text),{action:'control',operation:'row_open',row:3},text);
 for(const text of ['Click third row fourth one','Go to third page','Open ABB-003','Set quantity to three','Approve third row','Open item ABC-003'])assert.equal(parseRowReference(text),null,text);
 assert.deepEqual(validateControl(parseControl('Click the third row')),{action:'control',operation:'row_open',row:3,position:true});
 assert.deepEqual(validateScreenPlan(parseScreen('Read the third row')),{action:'screen',operation:'read_row',row:3,position:true});
});
test('FR60 third visible row and absolute serial remain distinct on paginated registers',()=>{
 assert.equal(visibleRow(['PO26','PO27','PO28'],26,3,true),'PO28');assert.equal(visibleRow(['PO26','PO27','PO28'],26,28),'PO28');assert.throws(()=>visibleRow(['PO26','PO27','PO28'],26,3));assert.throws(()=>visibleRow(['PO26'],26,3,true));
 const mk=(n)=>({isConnected:true,getClientRects:()=>[{}],closest:()=>null,cells:[{innerText:String(n)},{innerText:'PO'+n}],querySelector:()=>null});
 const rows=[mk(26),mk(27),mk(28)];const table={...mk(0),querySelectorAll:s=>s==='tbody tr'?rows:[{innerText:'#'},{innerText:'Document No.'}]};const root={querySelectorAll:()=>[table]};const old=globalThis.getComputedStyle;globalThis.getComputedStyle=()=>({visibility:'visible'});
 try{assert.equal(locateRow(root,3,true).row,rows[2]);assert.equal(locateRow(root,28).row,rows[2]);assert.throws(()=>locateRow(root,3));}finally{if(old)globalThis.getComputedStyle=old;else delete globalThis.getComputedStyle;}
});
test('FR60 deictic numbered choices require active result memory and never steal explicit row/page commands',()=>{
 for(const q of ['Third one','Open the third one','Choose 3','Click the third item'])assert.equal(searchChoiceNumber(q,true),3,q);
 for(const q of ['Third one','Open the third one','Click the third item'])assert.equal(searchChoiceNumber(q),null,q);
 for(const q of ['Click third row','Go to third page','Edit third one','Open PO/26/03'])assert.equal(searchChoiceNumber(q,true),null,q);
});
