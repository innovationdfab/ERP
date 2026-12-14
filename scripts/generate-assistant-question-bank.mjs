// Offline documentation generator. Reads only static source/configuration.
// Runtime examples are generated separately from each employee's authorized catalog.
import {readFileSync,writeFileSync} from 'node:fs';
import ts from 'typescript';
import {schemas,SOP_FLOWS,FLOW_LABELS,QUALITY_MODULES,nextStages} from '../src/process-schema.js';
import {imantraReportDefinitions} from '../src/imantra-integration.js';
import {extensionPages} from '../src/erp-extensions.js';
import {fetchSourceTypes} from '../src/process-fetch.js';
import {canonicalErpPage} from '../src/report-catalog.js';
import {buildAssistantKnowledge} from '../src/erp-assistant-knowledge.js';
import {questionLibrary} from '../src/erp-assistant-examples.js';
const root=new URL('../',import.meta.url),source=ts.createSourceFile('main.jsx',readFileSync(new URL('src/main.jsx',root),'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.JSX);
const declarations=new Map(),extraCommands=[];
function visit(n){
 if(ts.isVariableDeclaration(n)&&ts.isIdentifier(n.name)&&n.initializer)declarations.set(n.name.text,n.initializer);
 if(ts.isCallExpression(n)&&n.expression.getText(source)==='commands.push')for(const a of n.arguments)if(ts.isArrayLiteralExpression(a)&&ts.isStringLiteral(a.elements[0]))extraCommands.push(a.elements.slice(0,2).map(x=>ts.isStringLiteral(x)?x.text:''));
 ts.forEachChild(n,visit);
}visit(source);
const prop=(n,name)=>n?.properties?.find(p=>p.name?.text===name)?.initializer;
const keyNames=n=>n?.properties?.map(p=>p.name?.text).filter(Boolean)||[];
const literal=n=>ts.isStringLiteral(n)?n.text:'';
function menuFrom(n){
 if(ts.isArrayLiteralExpression(n))return n.elements.map(e=>{
  if(ts.isArrayLiteralExpression(e))return {label:literal(e.elements[0])};
  if(ts.isObjectLiteralExpression(e)){const label=literal(prop(e,'label')),page=prop(e,'page'),children=prop(e,'children');return {label,...(page?{page:literal(page)}:{}),...(children?{children:menuFrom(children)}:{})};}
  throw Error('Unrecognized menu element: '+e.getText(source));
 });
 const dynamic=n.getText(source).match(/^Object\.keys\((imantraReportDefinitions|extensionPages)\)\.map\(/);
 if(dynamic)return Object.keys(dynamic[1]==='extensionPages'?extensionPages:imantraReportDefinitions).map(label=>({label}));
 throw Error('Unrecognized dynamic menu: '+n.getText(source));
}
const menu=menuFrom(declarations.get('menuTree'));
const resolvePage=name=>canonicalErpPage(name==='List'?'Products':name);
const menuCommands=(nodes,parent='')=>nodes.flatMap(n=>n.children?menuCommands(n.children,n.label):[[resolvePage(n.page||n.label),parent]]);
const initial=declarations.get('commands').elements.map(n=>n.elements.slice(0,2).map(literal));
const commands=[...initial,...menuCommands(menu),...extraCommands],pages=[...new Set(commands.map(c=>c[0]))];
const reports={...imantraReportDefinitions};for(const p of declarations.get('liveReportConfigs').properties){const cols=prop(p.initializer,'columns');if(cols&&ts.isArrayLiteralExpression(cols))reports[p.name.text]={columns:cols.elements.map(literal)};}
const readablePages=[...new Set([...keyNames(declarations.get('assistantArrayMasters')),...keyNames(declarations.get('assistantObjectMasters')),'Department Master','Pending Approvals',...Object.keys(schemas)])].filter(p=>pages.includes(p));
const draftPages=Object.keys(schemas).filter(p=>pages.includes(p));
const knowledge=buildAssistantKnowledge({pages,menu,resolvePage,commands,schemas,reports,fetchSources:fetchSourceTypes,flows:SOP_FLOWS,flowLabels:FLOW_LABELS,nextStages,qualityModules:QUALITY_MODULES});
const bank=questionLibrary(knowledge,readablePages,draftPages);
const esc=s=>String(s).replaceAll('|','\\|').replace(/\r?\n/g,' ');
const lines=['# DFAB OneERP FR63 — Assistant question bank','',`Generated from the actual ERP menu and command definitions: **${pages.length} configured destinations, ${knowledge.groups.length} menu groups, ${bank.length} question examples.**`,'','These are reference examples, not hard-coded answers or independent permission grants. The runtime regenerates examples from the signed-in user’s permitted pages, current readable sources and allowed draft forms. The offline bank includes all configured destinations and is for developer review. Some pages require the existing report UI, and conditional record sources are available only when their live adapters and permissions permit. Example names, values and grades are illustrative. Never fabricate real ERP values.','',`Direct source examples cover ${readablePages.length} statically registered readable pages; draft examples cover ${draftPages.length} configured transaction forms.`, '', '| # | Example question | Expected intent / verification |','|---:|---|---|',...bank.map((e,i)=>`| ${i+1} | ${esc(e.question)} | ${esc(e.expected)} |`)];
writeFileSync(new URL('FR63-QUESTION-BANK.md',root),lines.join('\n')+'\n');
console.log(JSON.stringify({pages:pages.length,groups:knowledge.groups.length,readable:readablePages.length,drafts:draftPages.length,examples:bank.length}));
