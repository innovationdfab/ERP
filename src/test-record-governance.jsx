import React,{useEffect,useMemo,useState} from 'react';
import {askTypedConfirmation} from './in-app-dialog.jsx';
import {includeTestRecords,setIncludeTestRecords,testRecordInventory,updateTestRecord} from './test-record-isolation.js';

/** Admin-only, reversible governance. No production record is deleted here. */
export default function TestRecordGovernance(){
  const [search,setSearch]=useState(''),[mode,setMode]=useState('all'),[tick,setTick]=useState(0),[busy,setBusy]=useState(''),[error,setError]=useState(''),[message,setMessage]=useState('');
  const [include,setInclude]=useState(includeTestRecords());
  useEffect(()=>{const refresh=()=>setTick(n=>n+1);window.addEventListener('erp-cloud-change',refresh);window.addEventListener('erp-test-visibility-change',refresh);return()=>{window.removeEventListener('erp-cloud-change',refresh);window.removeEventListener('erp-test-visibility-change',refresh);};},[]);
  const inventory=useMemo(()=>{void tick;return testRecordInventory();},[tick]);
  const filtered=inventory.filter(item=>(mode==='all'||mode==='test'&&item.is_test||mode==='archived'&&item.archived||mode==='unmarked'&&!item.is_test)&&`${item.label} ${item.storageKey}`.toLowerCase().includes(search.toLowerCase())).slice(0,200);
  const counts={test:inventory.filter(item=>item.is_test&&!item.archived).length,archived:inventory.filter(item=>item.archived).length};
  const act=async(item,patch,verb)=>{
    const code=`${verb.toUpperCase()} ${item.label.split(' · ')[0]}`;
    const accepted=await askTypedConfirmation(`${verb} this record? ${verb==='Archive'?'It will disappear from registers, dashboards, reports and source pickers. The underlying record and audit history will be preserved.':'This change will affect its classification, not delete the original record.'}`,code);
    if(!accepted)return;
    setBusy(item.id);setError('');setMessage('');
    try{await updateTestRecord(item.id,patch,localStorage.getItem('dfab-erp-user-email')||'Administrator');setMessage(`${verb} confirmed for ${item.label}.`);setTick(n=>n+1);}catch(e){setError(e.message||'Could not update test-record flag.');}finally{setBusy('');}
  };
  return <section className="admin-card" aria-label="Test record isolation">
    <header className="admin-card-heading"><div><h2>Test record isolation</h2><p>Classify QA records separately without modifying the original documents or master rows. No records are deleted automatically.</p></div></header>
    <div className="admin-tools" style={{display:'flex',gap:16,flexWrap:'wrap',alignItems:'center'}}>
      <label className="admin-check"><input type="checkbox" checked={include} onChange={e=>{setInclude(e.target.checked);setIncludeTestRecords(e.target.checked);}}/> Include test records in ERP views (admin only)</label>
      <label className="admin-search"><span className="sr-only">Filter test records</span><input aria-label="Search test record inventory" placeholder="Search record number or party" value={search} onChange={e=>setSearch(e.target.value)}/></label>
      <select aria-label="Classification filter" value={mode} onChange={e=>setMode(e.target.value)}><option value="all">All records</option><option value="test">Flagged test ({counts.test})</option><option value="archived">Archived ({counts.archived})</option><option value="unmarked">Not marked</option></select>
    </div>
    <p className="admin-feedback" role="status">Showing {filtered.length} of {inventory.length} indexed records. Flags are stored in the separate administrator-controlled Supabase table; archived records remain recoverable.</p>
    {error&&<p className="admin-feedback error" role="alert">{error}</p>}{message&&<p className="admin-feedback success" role="status">{message}</p>}
    <div className="admin-table-wrap"><table><thead><tr><th>Record</th><th>Section</th><th>Classification</th><th>Action</th></tr></thead><tbody>{filtered.map(item=><tr key={item.id}><td>{item.label}</td><td>{item.storageKey.replace(/^dfab-(process|erp)-/,'')}</td><td>{item.archived?'Archived test':item.is_test?'Test':'Live'}</td><td><div className="admin-inline-actions">{!item.is_test?<button type="button" disabled={Boolean(busy)} onClick={()=>act(item,{is_test:true},'Mark test')}>Mark as test</button>:<><button type="button" disabled={Boolean(busy)} onClick={()=>act(item,{is_test:false,archived:false},'Return live')}>Return live</button>{item.archived?<button type="button" disabled={Boolean(busy)} onClick={()=>act(item,{archived:false},'Restore')}>Restore</button>:<button type="button" disabled={Boolean(busy)} onClick={()=>act(item,{archived:true},'Archive')}>Archive</button>}</>}</div></td></tr>)}</tbody></table></div>
    {!filtered.length&&<p className="admin-empty">No records match your filters.</p>}
  </section>;
}
