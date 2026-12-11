import React,{useEffect,useMemo,useRef,useState} from 'react';
import {RefreshCw,X} from 'lucide-react';
import {rpc} from './backend/supabase-rest.js';
import {setResponsibleDirectory,requireVerifiedResponsibleDirectory} from './responsible-user-options.js';
import {pendingAssignments,pendingTaskKey} from './pending-task-model.js';
import './pending-task-inbox.css';
const REFRESH_MS=60000;
/** One lightweight, read-only inbox request at a time. No full-store polling. */
export function usePendingInbox(authenticated,access,overrides,onNotify){
 const owner=authenticated&&access?.enabled?String(access.user_id||''):'';
 const [snapshot,setSnapshot]=useState(null),[checking,setChecking]=useState(false),[problem,setProblem]=useState('');
 const refreshRef=useRef(()=>{}),notifyRef=useRef(onNotify),overdueRef=useRef([]),noticeSeen=useRef(null),markRef=useRef(async()=>{});
 notifyRef.current=onNotify;
 useEffect(()=>{
  setSnapshot(null);setProblem('');setChecking(false);noticeSeen.current=null;overdueRef.current=[];setResponsibleDirectory(null);requireVerifiedResponsibleDirectory(Boolean(owner));
  if(!owner)return;
  let disposed=false,running=false,timer,queued=false,directoryAt=0,missing=false,lastFinished=0,revision=null;
  const refresh=async(force=false)=>{
   if(disposed||(!force&&(document.visibilityState!=='visible'||missing)))return;
   if(running){if(force)queued=true;return;}
   if(!force&&Date.now()-lastFinished<3000)return;
   clearTimeout(timer);running=true;setChecking(true);
   try{
    const session=JSON.parse(localStorage.getItem('dfab-erp-supabase-session')||'{}');
    if(!session.access_token)throw new Error('Sign in again to check assigned tasks.');
    const data=await rpc('erp_pending_task_snapshot_fr28',{p_include_directory:!directoryAt||Date.now()-directoryAt>600000,p_revision:revision,p_overdue:overdueRef.current.slice(0,100)},{accessToken:session.access_token,timeoutMs:15000});
    if(disposed)return;
    if(String(data?.user_id||'')!==owner)throw Object.assign(new Error('Task inbox could not verify the current employee.'),{identityMismatch:true});
    if(typeof data.revision!=='string'||!Array.isArray(data.notifications)||!Number.isSafeInteger(data.unread_count)||data.unread_count<0||(!Array.isArray(data.tasks)&&!(data.unchanged&&revision===data.revision)))throw new Error('Invalid task inbox response.');
    if(Array.isArray(data.directory)){setResponsibleDirectory(data.directory);directoryAt=Date.now();}
    revision=data.revision;missing=false;
    setSnapshot(old=>({...((data.unchanged&&old?.owner===owner)?old:{owner,rows:data.tasks||[]}),at:Date.now(),notifications:data.notifications,unreadCount:data.unread_count}));setProblem('');
   }catch(error){
    if(disposed)return;
    missing=error.status===404&&error.code==='PGRST202';
    if(error.identityMismatch||error.status===401||error.status===403){setSnapshot(null);setResponsibleDirectory(null);revision=null;directoryAt=0;setProblem('Task inbox access could not be verified. Sign in again or contact your administrator.');return;}
    setProblem(missing?'Task inbox setup is required. Ask an administrator to install FR27 and FR28 SQL in order.':'Could not refresh tasks. Existing results are retained; retry when connected.');
   }finally{
    running=false;lastFinished=Date.now();if(!disposed){setChecking(false);if(queued){queued=false;void refresh(true);}else if(!missing)timer=setTimeout(()=>void refresh(),REFRESH_MS);}
   }
  };
  const wake=()=>{if(document.visibilityState==='visible')void refresh();};
  const saved=event=>{if(document.visibilityState==='visible'&&/dfab-process-|dfab-erp-archive-markers-v1/.test(String(event.detail?.key||'')))void refresh(true);};
  refreshRef.current=()=>{directoryAt=0;void refresh(true);};
  markRef.current=async ids=>{
   const selected=[...new Set(ids)].filter(id=>typeof id==='string'&&/^[0-9a-f-]{36}$/i.test(id)).slice(0,100);if(!selected.length||disposed)return;
   const session=JSON.parse(localStorage.getItem('dfab-erp-supabase-session')||'{}');if(!session.access_token)throw new Error('Sign in again to mark notifications read.');
   await rpc('erp_fr28_mark_notices_read',{p_ids:selected},{accessToken:session.access_token,timeoutMs:15000});
   if(disposed)return;
   // Do not change the task count. Confirm the notification mutation through the same scoped feed.
   await refresh(true);
  };
  window.addEventListener('focus',wake);document.addEventListener('visibilitychange',wake);window.addEventListener('erp-storage-saved',saved);
  void refresh();
  return()=>{disposed=true;clearTimeout(timer);refreshRef.current=()=>{};markRef.current=async()=>{};setResponsibleDirectory(null);requireVerifiedResponsibleDirectory(false);window.removeEventListener('focus',wake);document.removeEventListener('visibilitychange',wake);window.removeEventListener('erp-storage-saved',saved);};
 },[owner]);
 const current=snapshot?.owner===owner&&owner?snapshot:null;
 const tasks=useMemo(()=>current?pendingAssignments(current.rows,overrides):[],[current,overrides]);
 useEffect(()=>{
  if(!current||!owner)return;
  overdueRef.current=tasks.filter(task=>task.overdue).map(task=>({module:task.module,number:task.number,due:task.assignment.due}));
  const notices=current.notifications||[];
  const known=noticeSeen.current;const newlyUnread=notices.filter(n=>!n.read_at&&(!known||!known.has(n.id)));
  noticeSeen.current=new Set([...(known||[]),...notices.map(n=>n.id)].slice(-2000));
  if(newlyUnread.length)notifyRef.current?.(`${newlyUnread.length} new ERP notification${newlyUnread.length===1?'':'s'}.`);
 },[owner,current,tasks]);
 return {tasks,notifications:current?.notifications||[],unreadCount:current?.unreadCount||0,ready:Boolean(current),checking,problem,checkedAt:current?.at,refresh:()=>refreshRef.current(),markRead:ids=>markRef.current(ids)};
}
export function PendingTaskButton({inbox,open,onClick}){
 return <button type="button" className="fr27-pending-button" title="My pending tasks" aria-label={`My pending tasks (${inbox.ready?inbox.tasks.length:'not yet loaded'})`} aria-expanded={open} aria-controls="fr27-pending-drawer" onClick={onClick}><span className="fr27-pending-letter" aria-hidden="true">P</span><span className="fr27-pending-count" aria-hidden="true">{inbox.ready?(inbox.tasks.length>99?'99+':inbox.tasks.length):'…'}</span></button>;
}
export function PendingTaskDrawer({inbox,onClose,onOpen,opening,openError}){
 return <aside id="fr27-pending-drawer" className="notification-drawer fr27-pending-drawer" aria-label="My pending tasks"><div className="drawer-head"><div><span>MY WORKSPACE</span><h3>My Pending Tasks {inbox.ready?`(${inbox.tasks.length})`:''}</h3></div><button type="button" aria-label="Close pending tasks" onClick={onClose}><X size={18}/></button></div><div className="fr27-pending-toolbar"><small role="status">{inbox.checking?'Checking assigned tasks…':inbox.checkedAt?`Updated ${new Date(inbox.checkedAt).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}`:'Not yet checked'}</small><button type="button" onClick={inbox.refresh} disabled={inbox.checking} aria-label="Refresh pending tasks"><RefreshCw size={14}/> Refresh</button></div>{inbox.problem&&<p className="fr27-pending-warning" role="status">{inbox.problem}</p>}{openError&&<p className="fr27-pending-warning" role="alert">{openError}</p>}<div className="notify-list fr27-pending-list">{inbox.tasks.map(task=><button key={pendingTaskKey(task)} type="button" className="fr27-pending-item" disabled={Boolean(opening)} onClick={()=>onOpen(task)}><span className="fr27-pending-title"><strong>{task.module}</strong><span className={task.overdue?'fr27-overdue':'fr27-task-state'}>{task.overdue?'Overdue':task.status}</span></span><span className="fr27-task-ref">{task.number}</span>{task.party&&<span>{task.party}</span>}<span>Target: {task.assignment.due||'Not set'}{task.target?` · Next: ${task.target}`:''}</span>{task.assignment.instructions&&<span>{task.assignment.instructions}</span>}<span className="fr27-task-open">{opening===pendingTaskKey(task)?'Opening document…':'Open task →'}</span></button>)}{!inbox.tasks.length&&inbox.ready&&!inbox.problem&&<p className="empty-cell">No tasks assigned to you.</p>}{!inbox.ready&&!inbox.problem&&<p className="empty-cell">Loading assigned tasks…</p>}</div></aside>;
}
