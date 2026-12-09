import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';

const source=readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8');
const page=source.slice(source.indexOf('function ProductListPage(){'),source.indexOf('\nfunction ProductionBomPage(){'));
const groupExpression=page.match(/const groupOptions=(.*?);/)[1];
const uniqueTextExpression=source.match(/const uniqueText = (.*?);/)[1];
const groupsFor=(groups,rows)=>runInNewContext(groupExpression,{arrayRows:key=>{assert.equal(key,'dfab-erp-product-groups-v2');return groups;},rows,uniqueText:runInNewContext(uniqueTextExpression)});

test('Products opens on the existing All Products sheet without requiring a status-card click',()=>{
 assert.match(page,/\[statusFilter,setStatusFilter\]=useState\('ALL'\)/);
 assert.match(page,/statusKey=statusFilter==='ALL'\?'':statusFilter/);
 assert.match(page,/statusFilter&&<section className="card product-data-card"/);
 assert.match(page,/pageRows\.map\(r=><tr key=\{r\[0\]\}/);
 assert.match(page,/onClick=\{\(\)=>openProfile\(r\)\}/);
 assert.match(page,/title="Edit Product" onClick=\{\(\)=>openForm\(profileRow\)\}/);
 assert.match(page,/'Taxation details':\[\['HSN Code','hsn'\]/);
});

test('Product Group options use only group masters and the saved group column',()=>{
 const rows=[['PRD-00081','Turbine Casing','FINISHED GOOD','Fabrication','Nos','R01','ACTIVE'],['PRD-00082','Steel Plate','RAW MATERIAL',' Raw materials ','Kg','R01','ACTIVE'],['PRD-00083','Blank group','RAW MATERIAL','-','Kg','R01','DRAFT']];
 const groups=[{name:'Fabrication',description:'Not a group name',parent:''},'Machining',{name:'Raw materials'},{name:''}];
 assert.deepEqual(Array.from(groupsFor(groups,rows)),['Fabrication','Machining','Raw materials']);
 assert.deepEqual(Array.from(groupsFor([],rows)),['Fabrication','Raw materials']);
 assert.deepEqual(Array.from(groupsFor([],[])),[]);
 assert.match(page,/String\(r\[3\]\?\?''\)\.trim\(\)===applied\.group/);
 assert.doesNotMatch(page,/databaseSuggestions\('Product Group'\)/);
});

test('Product list keeps search accessible after a zero-match filter and parses as valid JSX',()=>{
 assert.ok(page.indexOf('className="product-table-controls"')<page.indexOf('{filtered.length>0&&<>'));
 assert.match(page,/No products match the current filters/);
 const file=ts.createSourceFile('main.jsx',source,ts.ScriptTarget.ES2022,true,ts.ScriptKind.JSX);
 assert.equal(file.parseDiagnostics.length,0,file.parseDiagnostics.map(x=>ts.flattenDiagnosticMessageText(x.messageText,' ')).join('; '));
});
