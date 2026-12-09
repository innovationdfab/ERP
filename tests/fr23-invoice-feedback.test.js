import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';

// Execute the actual JSX component and its click handlers in an isolated hook
// fixture. No browser, network, or production invoice is involved.
const source=readFileSync(new URL('../src/invoice-mail-ui.jsx',import.meta.url),'utf8')
 .replace("import React,{useEffect,useState,useRef} from 'react';",'const {React,useEffect,useState,useRef}=globalThis.__fr23MailFixture;')
 .replace("import {invokeFunction,renewCurrentSession} from './backend/supabase-rest.js';",'const {invokeFunction,renewCurrentSession}=globalThis.__fr23MailFixture;')
 .replace("import {canAccess} from './admin-permissions.js';",'const canAccess=()=>true;');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.React},reportDiagnostics:true});
assert.deepEqual(compiled.diagnostics,[]);
let serial=0;
async function fixture(){
 const states=[],refs=[],effects=[],calls=[];let stateIndex=0,refIndex=0,effectIndex=0,behavior='network',mounted=false;
 const React={createElement:(type,props,...children)=>({type,props:props||{},children:children.flat(Infinity).filter(c=>c!==false&&c!=null)})};
 globalThis.__fr23MailFixture={React,useState(initial){const i=stateIndex++;if(!mounted)states[i]=typeof initial==='function'?initial():initial;return [states[i],value=>{states[i]=typeof value==='function'?value(states[i]):value;}];},useRef(initial){const i=refIndex++;if(!mounted)refs[i]={current:initial};return refs[i];},useEffect(fn){if(!mounted)effects[effectIndex++]=fn;},renewCurrentSession:async()=>{calls.push('session');return 'fixture';},invokeFunction:async(name,payload)=>{calls.push(payload.action);assert.equal(name,'erp-invoice-email');if(behavior==='network')throw Object.assign(new Error('Cannot reach Supabase (Failed to fetch)'),{uncertainWrite:true});if(behavior==='missing')throw Object.assign(new Error('Not found'),{status:404});return payload.action==='status'?{configured:true}:{status:'sent'};}};
 const {InvoiceMail}=await import('data:text/javascript;base64,'+Buffer.from(compiled.outputText+'\n// '+serial++).toString('base64'));
 const render=()=>{stateIndex=refIndex=effectIndex=0;const tree=InvoiceMail({doc:{number:'SI/26-27/00005',status:'RELEASED'},access:{}});if(!mounted){mounted=true;for(const fn of effects)fn();}return tree;};
 const walk=(node)=>typeof node==='object'&&node!==null?[node,...node.children.flatMap(walk)]:[];
 const text=node=>typeof node==='object'&&node!==null?node.children.map(text).join(' '):String(node);
 const find=(tree,type,label)=>walk(tree).find(n=>n.type===type&&(!label||text(n)===label));
 return {render,walk,text,find,calls,setBehavior:value=>{behavior=value;}};
}
test('opening a released invoice does not call the optional email service or show a save error',async()=>{
 const f=await fixture();const tree=f.render();assert.deepEqual(f.calls,[]);assert.match(f.text(tree),/Optional: click Check email setup/);assert.equal(f.walk(tree).filter(n=>n.props.role==='alert').length,0);assert.equal(f.find(tree,'button','Email invoice').props.disabled,true);
});
test('manual email check failure is contextual, non-fatal, and recoverable without changing invoice status',async()=>{
 const f=await fixture();let tree=f.render();await f.find(tree,'button','Check email setup').props.onClick();tree=f.render();assert.deepEqual(f.calls,['session','status']);assert.match(f.text(tree),/This does not change the saved invoice/);assert.doesNotMatch(f.text(tree),/Cannot reach Supabase|Failed to fetch/);assert.equal(f.walk(tree).filter(n=>n.props.role==='alert').length,0);assert.equal(f.find(tree,'button','Email invoice').props.disabled,true);
 f.setBehavior('missing');await f.find(tree,'button','Check email setup').props.onClick();tree=f.render();assert.match(f.text(tree),/not deployed/);
 f.setBehavior('ok');await f.find(tree,'button','Check email setup').props.onClick();tree=f.render();assert.equal(f.find(tree,'button','Email invoice').props.disabled,false);assert.doesNotMatch(f.text(tree),/temporarily unavailable|not deployed/);
 f.find(tree,'input').props.onChange({target:{value:'customer@example.test'}});tree=f.render();await f.find(tree,'button','Email invoice').props.onClick();assert.match(f.text(f.render()),/Invoice accepted by Zoho/);
});
