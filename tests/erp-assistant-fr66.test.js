import test from 'node:test';
import assert from 'node:assert/strict';
import {menuInstruction,contextualNavigation,closeMenuInstruction,conversationalChoices} from '../src/erp-assistant-navigation.js';
import {searchChoiceNumber} from '../src/erp-assistant-search.js';
import {buildAssistantKnowledge} from '../src/erp-assistant-knowledge.js';
const pages=['Vendor Master List','Customer Master List','Purchase Orders','Sales Orders'];
const knowledge=buildAssistantKnowledge({pages,menu:[{label:'Reports',children:[{label:'Master Reports',children:[['Vendor Master List'],['Customer Master List']]}]},{label:'Transactions',children:[{label:'Purchase',children:[['Purchase Orders']]},{label:'Sales',children:[['Sales Orders']]}]}]});
test('FR66 real Master Reports is a menu, not a Vendor Master List page',()=>{
 for(const phrase of ['I asking you Masters report open that one','I am asking you to open Master Reports','Open Masters report','Master report open it','Open Reports Master Reports','Masters report, open that one','Master Reports section','Open Master Reports page','Open Master Reports, open that one']){
  const match=menuInstruction(phrase,knowledge)||contextualNavigation(phrase,knowledge,'',pages);
  assert.equal(match?.kind,'group',phrase);assert.equal(match?.path,'Reports/Master Reports',phrase);
 }
 assert.equal(menuInstruction('Open Vendor Master List',knowledge).page,'Vendor Master List');
 assert.equal(closeMenuInstruction('Close Masters report',knowledge).path,'Reports/Master Reports');
 for(const phrase of ['Do not open Master Reports','Open Vendor record','Master Reports except Vendor Master List open that one','Open master report and approve'])assert.equal(menuInstruction(phrase,knowledge),null,phrase);
 assert.equal(menuInstruction('Open Master Reports',{entries:[],groups:[]}),null);
});
test('FR66 selection grammar accepts natural number references only with an active list',()=>{
 for(const phrase of ['No 2','No. 2','No, 2','Number two','Open number 2','Option 2','2','two','Go with number two','I want number two','Open the second one','Choose option no. 2','Number 2 please']){
  assert.equal(searchChoiceNumber(phrase,true),2,phrase);assert.equal(searchChoiceNumber(phrase,false),null,phrase);
 }
 for(const phrase of ['No','No thanks','No 2 not 3','Go to page 2','Click second row','Set quantity to 2','Approve 2','Edit second one'])assert.equal(searchChoiceNumber(phrase,true),null,phrase);
 assert.equal(searchChoiceNumber('Open result 2'),2);
});
test('FR66 only ordered, exact, authorized conversational navigation choices become actions',()=>{
 const offer=text=>conversationalChoices({action:'chat',text},knowledge,pages);
 const list=offer('Which page should I open?\n1. Master Reports\n2. Purchase Orders\n3. Sales Orders');
 assert.equal(list.length,3);assert.equal(list[0].path,'Reports/Master Reports');assert.equal(list[1].page,'Purchase Orders');
 for(const text of ['Workflow:\n1. Purchase Orders\n2. Sales Orders','Which page should I open?\n1. Purchase Orders\n2. Hidden Admin','Which page should I open?\n1. Purchase Orders\n3. Sales Orders','Which page should I open?\n1. Purchase Orders\n2. Purchase Orders','Which page should I open?\n1. Approve Purchase Orders\n2. Sales Orders'])assert.equal(offer(text),null,text);
});
