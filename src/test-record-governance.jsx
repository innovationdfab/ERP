import React,{useEffect,useMemo,useState} from 'react';
import {askTypedConfirmation} from './in-app-dialog.jsx';
import {includeTestRecords,setIncludeTestRecords,testRecordInventory,updateTestRecord,testCreationMode,setTestCreationMode,goLiveArchiveSelection} from './test-record-isolation.js';

/** Admin-only, reversible governance. No production record is deleted here. */
export default function TestRecordGovernance(){
  const [search,setSearch]=useState(''),[mode,setMode]=useState('all'),[tick,setTick]=useState(0),[busy,setBusy]=useState(''),[error,setError]=useState(''),[message,setMessage]=useState('');
  const [include,setInclude]=useState(includeTestRecords()),[createTests,setCreateTests]=useState(testCreationMode()),[selected,setSelected]=useState([]);
  useEffect(()=>{const refresh=()=>setTick(n=>n+1);window.addEventListener('erp-cloud-change',refresh);window.addEventListener('erp-test-visibility-change',refresh);return()=>{window.removeEventListener('erp-cloud-change',refresh);window.removeEventListener('erp-test-visibility-change',refresh);};},[]);
  const inventory=useMemo(()=>{void tick;return testRecordInventory();},[tick]);
  const filtered=inventory.filter(item=>(mode==='all'||mode==='test'&&item.is_test||mode==='archived'&&item.archived||mode==='unmarked'&&!item.is_test)&&`${item.label} ${item.storageKey}`.toLowerCase().includes(search.toLowerCase())).slice(0,200);
  const counts={test:inventory.filter(item=>item.is_test&&!item.archived).length,archived:inventory.filter(item=>item.archived).length};
  // Candidates only. The administrator must review and type the exact batch
  // confirmation before anything is classified or archived.
  const qaCandidates=inventory.filter(item=>!item.archived&&(
    /QA TEST CUSTOMER|QA TEST VENDOR/i.test(item.label)||
    /(?:SQ\/26-27\/00001|QT\/26\/0098|QT\/26\/0099|DC\/26\/0750)/i.test(item.label)
  ));
  const act=async(item,patch,verb)=>{
    const code=`${verb.toUpperCase()} ${item.label.split(' · ')[0]}`;
    const accepted=await askTypedConfirmation(`${verb} this record? ${verb==='Archive'?'It will disappear from registers, dashboards, reports and source pickers. The underlying record and audit history will be preserved.':'This change will affect its classification, not delete the original record.'}`,code);
    if(!accepted)return;
    setBusy(item.id);setError('');setMessage('');
    try{await updateTestRecord(item.id,patch,localStorage.getItem('dfab-erp-user-email')||'Administrator');setMessage(`${verb} confirmed for ${item.label}.`);setTick(n=>n+1);}catch(e){setError(e.message||'Could not update test-record flag.');}finally{setBusy('');}
  };
  const goLive=goLiveArchiveSelection(inventory);
  const archiveGoLive=async()=>{
    if(goLive.missing.length){setError(`Cannot archive the full list. Missing: ${goLive.missing.map(item=>item.number).join(', ')}. Refresh and verify the records first.`);return;}
    if(!goLive.pending.length){setMessage('All eight named test documents are already archived.');return;}
    const list=goLive.matches.map(item=>`${item.module}: ${item.number}`).join('\n');
    if(!await askTypedConfirmation(`Archive only these eight confirmed test documents?\n${list}\nBoth register and process copies will be flagged. Original records and audit history remain. Review any linked invoices, stock movements and reservations separately; archiving does not reverse postings.`,`ARCHIVE 8 TEST DOCUMENTS`))return;
    setBusy('go-live-archive');setError('');setMessage('');let done=0;
    try{for(const record of goLive.pending){await updateTestRecord(record.id,{is_test:true,archived:true});done++;}setMessage('All eight named test documents archived. No other document was changed.');setSelected([]);}
    catch(error){setError(`Archived ${done}/${goLive.pending.length} record copies; stopped: ${error.message}. Refresh, then retry the remaining copies.`);}
    finally{setBusy('');setTick(n=>n+1);}
  };
  const selectedUnmarked=inventory.filter(item=>selected.includes(item.id)&&!item.is_test&&!item.archived);
  const flagBatch=async()=>{
    if(!selectedUnmarked.length)return;
    const list=selectedUnmarked.map(item=>item.label).join('\n');
    if(!await askTypedConfirmation(`Mark these ${selectedUnmarked.length} records as QA/test? Review the list carefully; never classify real data as test.\n${list}`,`FLAG ${selectedUnmarked.length} TEST RECORDS`))return;
    setBusy('flagging');setError('');setMessage('');let done=0;
    try{for(const item of selectedUnmarked){await updateTestRecord(item.id,{is_test:true,archived:false});done++;}setSelected([]);setMessage(`${done} records flagged as test. They are now hidden from live ERP views.`);}
    catch(error){setError(`Flagged ${done}/${selectedUnmarked.length}; stopped: ${error.message}`);}
    finally{setBusy('');setTick(n=>n+1);}
  };
  const selectedTests=inventory.filter(item=>selected.includes(item.id)&&item.is_test&&!item.archived);
  const archiveBatch=async()=>{
    if(!selectedTests.length)return;
    const list=selectedTests.map(item=>item.label).join('\n');
    if(!await askTypedConfirmation(`Archive these ${selectedTests.length} explicitly flagged test records?\n${list}\nNo real records will be changed. The original documents remain recoverable.`,`ARCHIVE ${selectedTests.length} TEST RECORDS`))return;
    setBusy('batch');setError('');setMessage('');let done=0;
    try{
      for(const item of selectedTests){await updateTestRecord(item.id,{is_test:true,archived:true},localStorage.getItem('dfab-erp-user-email')||'Administrator');done++;}
      setSelected([]);setMessage(`${done} test record(s) archived. Original records and audit history preserved.`);
    }catch(error){setError(`Archived ${done}/${selectedTests.length} selected test records. Stopped on error: ${error.message}. Refresh and retry remaining records.`);}
    finally{setBusy('');setTick(n=>n+1);}
  };
  return <section className="admin-card" aria-label="Test record isolation">
    <header className="admin-card-heading"><div><h2>Test record isolation</h2><p>Classify QA records separately without modifying the original documents or master rows. No records are deleted automatically.</p></div></header>
    <div className="admin-tools" style={{display:'flex',gap:16,flexWrap:'wrap',alignItems:'center'}}>
      <label className="admin-check"><input type="checkbox" checked={createTests} onChange={e=>{setCreateTests(e.target.checked);setTestCreationMode(e.target.checked);}}/> New documents are QA/test (this browser session)</label>
      <label className="admin-check"><input type="checkbox" checked={include} onChange={e=>{setInclude(e.target.checked);setIncludeTestRecords(e.target.checked);}}/> Include test records in ERP views (admin only)</label>
      <label className="admin-search"><span className="sr-only">Filter test records</span><input aria-label="Search test record inventory" placeholder="Search record number or party" value={search} onChange={e=>setSearch(e.target.value)}/></label>
      <select aria-label="Classification filter" value={mode} onChange={e=>setMode(e.target.value)}><option value="all">All records</option><option value="test">Flagged test ({counts.test})</option><option value="archived">Archived ({counts.archived})</option><option value="unmarked">Not marked</option></select>
    </div>
    <div className="admin-tools" style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap'}}>
      <button type="button" className="action-pill red" disabled={Boolean(busy)||!goLive.pending.length||Boolean(goLive.missing.length)} onClick={archiveGoLive}>{busy==='go-live-archive'?'Archiving named test documents…':'Archive 8 go-live test documents'}</button>
      {goLive.missing.length>0&&<span role="status">Go-live list: {goLive.missing.length} named document(s) not found. Refresh and verify.</span>}
      <button type="button" className="action-pill gray" disabled={Boolean(busy)} onClick={()=>setSelected(filtered.filter(item=>!item.archived).map(item=>item.id))}>Select matching records</button>
      <button type="button" className="action-pill gray" disabled={Boolean(busy)||!qaCandidates.length} onClick={()=>{setSelected(qaCandidates.map(item=>item.id));setMessage(`${qaCandidates.length} known QA candidates selected. Review, mark as test, then archive with typed confirmation.`);}}>Select known QA candidates ({qaCandidates.length})</button>
      <button type="button" className="action-pill blue" disabled={Boolean(busy)||!selectedUnmarked.length} onClick={flagBatch}>Mark selected as QA/test ({selectedUnmarked.length})</button>
      <button type="button" className="action-pill gray" disabled={Boolean(busy)} onClick={()=>setSelected(inventory.filter(item=>item.is_test&&!item.archived).map(item=>item.id))}>Select all flagged test records</button>
      <button type="button" className="action-pill red" disabled={Boolean(busy)||!selectedTests.length} onClick={archiveBatch}>Archive selected QA records ({selectedTests.length})</button>
      {selectedTests.length>0&&<span>{selectedTests.length} explicitly flagged test record(s) selected. Exact record list is shown before confirmation.</span>}
    </div>
    <p className="admin-feedback" role="status">Showing {filtered.length} of {inventory.length} indexed records. Flags are stored in the separate administrator-controlled Supabase table; archived records remain recoverable.</p>
    {error&&<p className="admin-feedback error" role="alert">{error}</p>}{message&&<p className="admin-feedback success" role="status">{message}</p>}
    <div className="admin-table-wrap"><table><thead><tr><th>Select</th><th>Record</th><th>Section</th><th>Classification</th><th>Action</th></tr></thead><tbody>{filtered.map(item=><tr key={item.id}><td><input type="checkbox" aria-label={`Select test ${item.label}`} checked={selected.includes(item.id)} disabled={item.archived||Boolean(busy)} onChange={event=>setSelected(old=>event.target.checked?[...old,item.id]:old.filter(id=>id!==item.id))}/></td><td>{item.label}</td><td>{item.storageKey.replace(/^dfab-(process|erp)-/,'')}</td><td>{item.archived?'Archived test':item.is_test?'Test':'Live'}</td><td><div className="admin-inline-actions">{!item.is_test?<button type="button" disabled={Boolean(busy)} onClick={()=>act(item,{is_test:true},'Mark test')}>Mark as test</button>:<><button type="button" disabled={Boolean(busy)} onClick={()=>act(item,{is_test:false,archived:false},'Return live')}>Return live</button>{item.archived?<button type="button" disabled={Boolean(busy)} onClick={()=>act(item,{archived:false},'Restore')}>Restore</button>:<button type="button" disabled={Boolean(busy)} onClick={()=>act(item,{archived:true},'Archive')}>Archive</button>}</>}</div></td></tr>)}</tbody></table></div>
    {!filtered.length&&<p className="admin-empty">No records match your filters.</p>}
  </section>;
}
