import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {entryAdvicePage,conversationalOffer,guidanceReply,validGuidanceOffer} from '../src/erp-assistant-navigation.js';
import {openEnglishRecognition} from '../src/erp-assistant-english.js';
const pages=['Home','Sales Enquiries','Purchase Orders'];
const knowledge={entries:[{page:'Sales Enquiries',fields:['Date'],paths:['Transactions → Sales Enquiries']},{page:'Purchase Orders',fields:['Date'],paths:['Transactions → Purchase Orders']}]};
test('FR59 entry guidance recognizes natural where-to-enter questions but never invents business data',()=>{
 for(const q of ['I got new enquiry where to add it','I received a new enquiry, where do I add it?','Where do I add a new enquiry?','Where to add a sales enquiry','We got a new RFQ and where should I enter it'])assert.equal(entryAdvicePage(q,knowledge,pages),'Sales Enquiries',q);
 assert.equal(entryAdvicePage('Where do I create a new purchase order?',knowledge,pages),'Purchase Orders');assert.equal(entryAdvicePage('How many enquiries today?',knowledge,pages),null);assert.equal(entryAdvicePage('Where do I add a new enquiry?',knowledge,['Home']),null);
});
test('FR59 conversational offers resolve exact authorized destinations and never accept mutating model proposals',()=>{
 assert.deepEqual(conversationalOffer({action:'chat',text:'Did you mean Sales Enquiry? Shall I open it?'},pages),{kind:'navigate',destination:'Sales Enquiries'});
 assert.deepEqual(conversationalOffer({action:'chat',offer:{kind:'entry',destination:'Sales Enquiries'}},pages),{kind:'entry',destination:'Sales Enquiries'});
 for(const offer of [{kind:'approve',destination:'Sales Enquiries'},{kind:'navigate',destination:'Admin Control'},{kind:'entry',destination:'Other'}])assert.equal(conversationalOffer({action:'chat',offer},pages),null);
 for(const q of ['Yes','Yeah','Yes please open it','Okay boss','Go ahead','Confirm'])assert.equal(guidanceReply(q),'accept',q);
 for(const q of ['No thanks','No boss','Not now','Cancel'])assert.equal(guidanceReply(q),'decline',q);
});
test('FR59 safe navigation offers survive register refresh but not a changed page, document or edit state',()=>{
 const offer={kind:'entry',page:'Home',destination:'Sales Enquiries',document:'',identity:'a',editing:false};
 assert.equal(validGuidanceOffer(offer,'Home',{document:'',identity:'b',editing:false},pages),true);
 assert.equal(validGuidanceOffer(offer,'Purchase Orders',{document:'',editing:false},pages),false);
 assert.equal(validGuidanceOffer(offer,'Home',{document:'X',editing:false},pages),false);
 assert.equal(validGuidanceOffer(offer,'Home',{document:'',identity:'b',editing:true},pages),false);
});
test('FR59 final recognition is delivered immediately even when another interim phrase is present',()=>{
 let r;class Recognition{constructor(){r=this;}start(){this.onstart?.();}abort(){this.aborted=true;}}
 const heard=[],commands=[];const c=openEnglishRecognition({Recognition,keepListening:true,allowBargeIn:true,onText:t=>commands.push(t),onInterim:t=>heard.push(t)});const result=(text,isFinal)=>Object.assign([{transcript:text}],{isFinal});
 try{const first=result('Open Masters',true);r.onresult({results:[first,result('Next',false)]});assert.deepEqual(commands,['Open Masters']);assert.equal(heard.at(-1),'Next');r.onresult({results:[first,result('Next page',true)]});assert.deepEqual(commands,['Open Masters','Next page']);r.onresult({results:[first,result('Next page',true)]});assert.equal(commands.length,2);}finally{c.stop();}
});
test('FR59 owned confirmation queue refuses manual, typed, wrong owner and stale confirmations',async()=>{
 const code=ts.transpileModule(readFileSync(new URL('../src/in-app-dialog.jsx',import.meta.url),'utf8'),{compilerOptions:{jsx:ts.JsxEmit.React,module:ts.ModuleKind.CommonJS}}).outputText;
 const sandbox={exports:{},require:()=>({}),Set,Promise};vm.runInNewContext(code,sandbox);const d=sandbox.exports,owner={},other={};
 const manual=d.askConfirmation('Manual confirmation');const owned=d.askConfirmation('Assistant confirmation',{assistantOwner:owner});assert.equal(d.assistantConfirmation(owner),null);assert.equal(d.answerAssistantConfirmation(owner,1,true),false);d.cancelAssistantConfirmations(owner);assert.equal(await owned,false);assert.equal(d.assistantConfirmation(owner),null);void manual;
 const s={exports:{},require:()=>({}),Set,Promise};vm.runInNewContext(code,s);const e=s.exports;const pending=e.askConfirmation('Open form?',{assistantOwner:owner}),info=e.assistantConfirmation(owner);assert.ok(info);assert.equal(e.answerAssistantConfirmation(other,info.id,true),false);assert.equal(e.answerAssistantConfirmation(owner,info.id+1,true),false);assert.equal(e.answerAssistantConfirmation(owner,info.id,true),true);assert.equal(await pending,true);assert.equal(e.answerAssistantConfirmation(owner,info.id,true),false);const typed=e.askTypedConfirmation('Delete all','DELETE');assert.equal(e.assistantConfirmation(owner),null);assert.equal(e.answerAssistantConfirmation(owner,info.id+1,true),false);void typed;
});
test('FR59 removes history UI, runtime writes and route; migration only revokes legacy RPCs and updates reference knowledge',()=>{
 const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');const ui=read('src/erp-assistant.jsx'),main=read('src/main.jsx'),sql=read('ERP_AI_ASSISTANT_FR59.sql');assert.doesNotMatch(ui,/erp_assistant_save|erp_assistant_history|AssistantHistory|packHistory/);assert.doesNotMatch(main,/HISTORY_PAGE|AssistantHistory|AI Assistant History/);assert.match(ui,/setTurns\(\[\]\)/);assert.match(sql,/REVOKE ALL ON FUNCTION/);assert.doesNotMatch(sql,/\b(?:DROP|TRUNCATE|DELETE FROM)\b/i);assert.doesNotMatch(sql,/erp_assistant_rate_limit\(/);
});
