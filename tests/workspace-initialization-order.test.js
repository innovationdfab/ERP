import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8');

test('workspace cloud revision is initialized before the global search effect reads it',()=>{
  const declaration=source.indexOf('const [cloudRevision,setCloudRevision]=useState(0)');
  const effect=source.indexOf('[commandOpen,commandQuery,cloudRevision]');
  assert.ok(declaration!==-1,'cloudRevision state declaration should exist');
  assert.ok(effect!==-1,'global-search dependency should exist');
  assert.ok(declaration<effect,'state must be initialized before the dependency array is evaluated');
});
