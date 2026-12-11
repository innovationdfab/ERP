import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeHsnDirectory, searchHsnDirectory} from '../src/hsn-directory.js';
test('merge keeps old records and leading zeros, skips chapters and duplicate codes',()=>{
 const old=[['7308','Steel','9','9','18','2026-01-01']];
 const source=[{code:'7308',desc:'Different',type:'goods'},{code:'0101',desc:'Horses',type:'goods'},{code:'0101',desc:'Duplicate',type:'goods'},{code:'01',desc:'Chapter',type:'goods'}];
 const result=mergeHsnDirectory(old,source);assert.deepEqual(result,[...old,['0101','Horses','','','','']]);assert.deepEqual(mergeHsnDirectory(result,source),result);
 assert.deepEqual(searchHsnDirectory(result,'horses'),[result[1]]);
});
