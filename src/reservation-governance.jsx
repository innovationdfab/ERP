import React,{useState} from 'react';
import {exportCloudSnapshot} from './backend/cloud-store.js';
import {saveProcessDocument,snapshotForEdit} from './process-store.js';
import {askTypedConfirmation} from './in-app-dialog.jsx';
import {orphanedDrafts} from './reservation-cleanup.js';

/** An orphan is a saved downstream draft whose referenced source no longer exists.
 * Rejection retains the document/audit trail and releases its source-line reservation.
 */
export default function ReservationGovernance({configs}){
 const [revision,setRevision]=useState(0),[busy,setBusy]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState('');
 void revision;
 const orphaned=orphanedDrafts(exportCloudSnapshot());
 const release=async doc=>{
  if(!await askTypedConfirmation(`Reject orphaned ${doc.module} ${doc.number}? Its original document and audit trail remain. This releases reserved quantities; it does not change a real source.`,`REJECT ${doc.number}`))return;
  setBusy(doc.number);setError('');setNotice('');
  try{await saveProcessDocument({...doc,status:'REJECTED'},configs,snapshotForEdit(),'reject');setNotice(`${doc.number} rejected; its reservation no longer counts.`);setRevision(n=>n+1);}
  catch(error){setError(`Could not release ${doc.number}: ${error.message}`);}
  finally{setBusy('');}
 };
 return <section className="admin-card" aria-label="Orphaned reservations">
  <header className="admin-card-heading"><div><h2>Orphaned reservation cleanup</h2><p>Only saved drafts with missing source documents appear here. Review each draft and explicitly reject it to release its reservation. Original documents are preserved.</p></div></header>
  <button type="button" className="admin-button secondary" onClick={()=>setRevision(n=>n+1)} disabled={Boolean(busy)}>Refresh check</button>
  {error&&<p role="alert" className="admin-feedback error">{error}</p>}{notice&&<p role="status" className="admin-feedback success">{notice}</p>}
  {!orphaned.length?<p>No orphaned saved drafts were found in the currently loaded ERP collections.</p>:<div className="admin-table-wrap"><table><thead><tr><th>Draft</th><th>Missing source</th><th>Status</th><th>Action</th></tr></thead><tbody>{orphaned.map(doc=><tr key={`${doc.module}:${doc.number}`}><td>{doc.module} · {doc.number}</td><td>{doc.source.module} · {doc.source.number}</td><td>{doc.status}</td><td><button type="button" className="admin-button" disabled={Boolean(busy)} onClick={()=>release(doc)}>Reject draft and release</button></td></tr>)}</tbody></table></div>}
 </section>;
}
