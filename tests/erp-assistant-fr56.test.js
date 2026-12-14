import test from 'node:test';
import assert from 'node:assert/strict';
import {contextualNavigation,closeMenuInstruction,newEnquiryInstruction,guidedEntryPage,workflowGuidance,validGuidanceOffer,manualWorkflowTransition,guidanceReply,navigationClarification} from '../src/erp-assistant-navigation.js';
import {buildAssistantKnowledge,knowledgeReply} from '../src/erp-assistant-knowledge.js';
import {parseListCommand,splitScreenSteps} from '../src/erp-assistant-screen.js';
import {parseControl,validateControl} from '../src/erp-assistant-control.js';
import {schemas} from '../src/process-schema.js';
const pages=['Home','Products','Sales Enquiries','Sales Quotations','Sales Orders','Enquiry Mail'];
const knowledge=buildAssistantKnowledge({pages,schemas,menu:[{label:'Masters',children:[{label:'Products',children:[{label:'List',page:'Products'}]}]},{label:'Transactions',children:[{label:'Marketing',children:['Sales Enquiries','Sales Quotations','Sales Orders'].map(page=>({label:page,page}))}]},{label:'Features',children:[{label:'Enquiry Mail'}]},{label:'Admin',children:[{label:'Users'}]}]});
test('FR56 natural navigation uses accessible catalog and scoped menu hierarchy',()=>{
 for(const q of ['Go to home page','Take me back to the home screen','I want to go to Home','Could you please take me to Home','Go home'])assert.equal(contextualNavigation(q,knowledge,'',pages)?.page,'Home',q);
 assert.equal(contextualNavigation('Could you please open Masters',knowledge,'',pages).path,'Masters');
 assert.equal(contextualNavigation('Take me to Products',knowledge,'Masters',pages).path,'Masters/Products');
 assert.equal(contextualNavigation('Select List',knowledge,'Masters/Products',pages).page,'Products');
 assert.equal(closeMenuInstruction('Can you close Masters menu',knowledge,'Masters/Products').path,'Masters');
 assert.equal(contextualNavigation('Open Users',knowledge,'',pages),null);
 assert.equal(contextualNavigation('Open ABB link',knowledge,'',pages),null);
 assert.equal(navigationClarification('Go to homne oage',knowledge,pages),'Home');
});
test('FR56 list commands handle natural ordinals and live page questions',()=>{
 for(const q of ['Go to the second page in the list area','Take me to page two','2nd page','The second page'])assert.deepEqual(parseListCommand(q),{operation:'paginate',pageNumber:2},q);
 assert.deepEqual(parseListCommand('Next page'),{operation:'paginate',direction:'next'});
 assert.deepEqual(parseListCommand('5th page'),{operation:'paginate',pageNumber:5});
 assert.equal(knowledgeReply('Which page am I on?',knowledge,'Products',{pagination:{current:3,total:8}}),'You are on Products, table page 3 of 8.');
 assert.deepEqual(splitScreenSteps('Save then continue to Sales Quotations'),['Save','continue to Sales Quotations']);
});
test('FR56 enquiry statements open authorized blank forms, never invent data or intercept queries',()=>{
 for(const q of ['I got a new enquiry','We have just received a new enquiry today','I have a new RFQ','A new enquiry arrived','I want to register a new enquiry']){assert.equal(newEnquiryInstruction(q),true,q);assert.equal(guidedEntryPage(q,knowledge,pages),'Sales Enquiries');}
 assert.equal(guidedEntryPage('Create a new sales quotation',knowledge,pages),'Sales Quotations');
 assert.equal(guidedEntryPage('Create a new sales order',knowledge,pages),'Sales Orders');
 for(const q of ['Any new enquiry today?','Create sales order for ABB','I received enquiry 15'])assert.equal(guidedEntryPage(q,knowledge,pages),null,q);
 assert.equal(guidedEntryPage('I got a new enquiry',knowledge,['Home']),null);
});
test('FR56 next-step offers are scoped, grounded and do not imply an invalid transition',()=>{
 const blank={document:'',editing:true,sections:['Details','Items','Workflow'],fields:['Prospect','Date','Enquiry Reference No'],identity:'new',status:'DRAFT'};
 const guide=workflowGuidance({page:'Sales Enquiries',knowledge,workspace:blank});assert.match(guide.text,/Prospect, Date, Enquiry Reference No/);assert.equal(guide.offer.section,'Items');
 assert.equal(validGuidanceOffer(guide.offer,'Sales Enquiries',blank,pages),true);
 assert.equal(validGuidanceOffer(guide.offer,'Sales Orders',blank,pages),false);
 const doc={document:'ENQ/01',editing:false,status:'APPROVED',identity:'A',next:['Sales Quotations'],sections:['Workflow'],readyNext:()=>['Sales Quotations']};
 const ready=workflowGuidance({page:'Sales Enquiries',knowledge,workspace:doc});assert.equal(ready.offer.kind,'forward');assert.equal(ready.offer.destination,'Sales Quotations');
 assert.equal(validGuidanceOffer({...ready.offer,identity:'A'},'Sales Enquiries',doc,pages),true);
 assert.equal(validGuidanceOffer({...ready.offer,identity:'B'},'Sales Enquiries',doc,pages),false);
 assert.equal(validGuidanceOffer(ready.offer,'Sales Enquiries',{...doc,readyNext:()=>[]},pages),false);
 const blocked=workflowGuidance({page:'Sales Enquiries',knowledge,workspace:{...doc,status:'DRAFT',readyNext:()=>[]}});assert.equal(blocked.offer.kind,'section');assert.match(blocked.text,/requirements/);
 assert.equal(guidanceReply('Yes please'),'accept');assert.equal(guidanceReply('Not now'),'decline');
 assert.equal(manualWorkflowTransition({page:'Sales Enquiries',document:'',editing:true},{...doc,page:'Sales Enquiries'}),true);
 assert.equal(manualWorkflowTransition({page:'Sales Enquiries',document:'',editing:false},{...doc,page:'Sales Enquiries'}),false);
});
test('FR56 explicit linked workflow commands retain exact target and reject invalid payloads',()=>{
 assert.deepEqual(validateControl(parseControl('Continue to Sales Quotations')),{action:'control',operation:'forward',target:'Sales Quotations'});
 assert.equal(parseControl('Proceed to GRN').target,'GRN');
 assert.throws(()=>validateControl({operation:'forward',target:''}),/next workflow stage/);
 assert.equal(parseControl('Automatically approve everything'),null);
});
