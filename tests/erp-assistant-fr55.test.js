import test from 'node:test';
import assert from 'node:assert/strict';
import {parseListCommand,validateScreenPlan,splitScreenSteps} from '../src/erp-assistant-screen.js';
import {isStopInstruction} from '../src/erp-assistant-interaction.js';
import {parseControl} from '../src/erp-assistant-control.js';

test('FR55 pagination recognizes direct number, spoken number and direction without interpreting ERP record IDs',()=>{
 for(const q of ['Next page','Move to next page','Move next page','Click next page','next'])assert.deepEqual(parseListCommand(q),{operation:'paginate',direction:'next'});
 for(const q of ['Previous page','Move to previous page','Go to previous page'])assert.deepEqual(parseListCommand(q),{operation:'paginate',direction:'previous'});
 for(const q of ['Page 3','Go to page three','Move to the third page','Select page number 3','Click page 3','Go to the 3rd page'])assert.deepEqual(parseListCommand(q),{operation:'paginate',pageNumber:3});
 assert.equal(parseListCommand('Open row 3'),null);
 assert.throws(()=>validateScreenPlan(parseListCommand('Page 0')),/valid page/);
 assert.throws(()=>validateScreenPlan({operation:'paginate',pageNumber:10001}),/valid page/);
});
test('FR55 search preserves exact business values, clears filters, and does not intercept public search or enquiry queries',()=>{
 for(const q of ['Search ABB India','Search for ABB India','Search this page for ABB India','Type ABB India in search box'])assert.deepEqual(parseListCommand(q),{operation:'search_screen',value:'ABB India'});
 assert.equal(parseListCommand('Search A.B-01.').value,'A.B-01.');
 assert.equal(parseListCommand('Search "ABB and Co."').value,'ABB and Co.');
 for(const q of ['Clear search','Reset search box','Close search'])assert.deepEqual(validateScreenPlan(parseListCommand(q)),{action:'screen',operation:'search_screen',value:''});
 assert.deepEqual(parseListCommand('Open search box'),{operation:'search_screen',focus:true});
 for(const q of ['Search Google for weather','Search everywhere for ABB','Search the web for news','Find any new query'])assert.equal(parseListCommand(q),null);
 assert.throws(()=>validateScreenPlan({operation:'search_screen',value:'x'.repeat(1001)}),/search value/);
});
test('FR55 close vocabulary is narrow and voice shutdown does not match unrelated records or messages',()=>{
 for(const q of ['Close','Click close button','Close it','Close this page','Close Fetch','Back to register','Back to inbox','Close document'])assert.equal(parseListCommand(q).operation,'close_screen');
 assert.equal(parseListCommand('Close all records'),null);
 assert.equal(parseListCommand('Close chat'),null);
 assert.equal(parseControl('Close this chat').operation,'chat_close');
 for(const q of ['OK bye','Okay, bye.','Bye boss','Okay bye boss','Stop listening','Close assistant'])assert.equal(isStopInstruction(q),true);
 for(const q of ['Search OK bye','Open Bye Industries','Do not stop listening','Hey DFAB'])assert.equal(isStopInstruction(q),false);
});
test('FR55 sequential list commands split while quoted business values remain intact',()=>{
 assert.deepEqual(splitScreenSteps('Search "ABB and Co" then go to page 2 then close'),['Search "ABB and Co"','go to page 2','close']);
 assert.deepEqual(splitScreenSteps('Search ABB then next page'),['Search ABB','next page']);
});
