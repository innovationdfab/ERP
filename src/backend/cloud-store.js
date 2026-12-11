import {confirmedOperation} from '../operation-feedback.js';
import { backendConfigured, rpc } from './supabase-rest.js';

const cache = new Map();
// Last confirmed database payloads. Optimistic UI changes are never used as
// compare-and-swap expectations for a later write.
const committed = new Map();
let accessToken = '';
let sessionRevision = 0;
let initialized = false;
let pendingHydration = null;
/** @type {Promise<unknown>} Queue preserves each operation result and rejection. */
let writeQueue = Promise.resolve();
let writeErrors = [];

function emit(name, detail) {
  if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') return;
  const EventCtor = typeof CustomEvent === 'function' ? CustomEvent : window.CustomEvent;
  if (!EventCtor) return;
  window.dispatchEvent(new EventCtor(name, detail === undefined ? undefined : { detail }));
}

export function setCloudAccessToken(token = '') {
  if (accessToken === token) return;
  accessToken = token;
  sessionRevision++;
  initialized = false;
  pendingHydration = null;
  cache.clear();
  committed.clear();
  writeQueue = Promise.resolve();
  writeErrors = [];
  emit('erp-cloud-change', { type: token ? 'session' : 'logout' });
}

function assertSession(revision) {
  if (sessionRevision !== revision) throw new Error('ERP session changed before the operation completed.');
}

class QueuedChangeConflict extends Error {}
const samePayload=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// jsonb may reorder object keys on read-back. Array ordering remains significant.
const canonicalJson=value=>JSON.stringify(value,(_key,item)=>item&&typeof item==='object'&&!Array.isArray(item)?Object.fromEntries(Object.keys(item).sort().map(key=>[key,item[key]])):item);
const sameConfirmedPayload=(a,b)=>canonicalJson(a)===canonicalJson(b);
const cachedPayload=key=>cache.has(key)?cache.get(key):null;
const committedPayload=key=>committed.has(key)?committed.get(key):null;
function checkQueuedSnapshot(key,expected) {
  if(!samePayload(expected,committedPayload(key))) {
    throw new QueuedChangeConflict(`The ${key} records changed while this save was waiting. Reopen the page and retry.`);
  }
}

export function isCloudStoreReady() {
  return initialized;
}

export async function initializeCloudStore(token) {
  if (!backendConfigured) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.');
  }
  setCloudAccessToken(token || '');
  const revision=sessionRevision;
  if(pendingHydration?.revision===revision)return pendingHydration.promise;
  const hydrate=async()=>{
    // Do not replace an optimistic or newly committed snapshot with a read
    // that started before a local write. Re-read once after that write settles.
    for(let attempt=0;attempt<2;attempt++){
      const queueAtStart=writeQueue;
      if(initialized)await flushCloudWrites();
      assertSession(revision);
      if(queueAtStart!==writeQueue)continue;
      const rows=await rpc('erp_get_ui_state', {}, { accessToken });
      assertSession(revision);
      if(queueAtStart!==writeQueue)continue;
      if(!Array.isArray(rows))throw new Error('Invalid ERP data response. Existing records were retained.');
      const next=new Map(rows.map(row=>[row.storage_key,row.payload]));
      cache.clear();
      committed.clear();
      for(const [key,value] of next){cache.set(key,value);committed.set(key,value);}
      writeErrors=[];
      initialized=true;
      emit('erp-cloud-ready');
      emit('erp-cloud-change',{type:'hydrate'});
      return cache.size;
    }
    throw new Error('ERP data changed during refresh. Existing records were retained; retry after saving completes.');
  };
  const promise=hydrate();
  const entry={revision,promise};
  pendingHydration=entry;
  try{return await promise;}finally{if(pendingHydration===entry)pendingHydration=null;}
}

/** User-requested task navigation only: refresh the authoritative snapshot
 * before opening a record created by another employee. Never poll full state. */
export async function refreshCloudStoreForTask(){
 if(!initialized||!accessToken)throw new Error('ERP session is not ready. Sign in again.');
 return initializeCloudStore(accessToken);
}

export function readCloudValue(key, fallback) {
  return cache.has(key) ? cache.get(key) : fallback;
}

function assertCloudKey(key) {
  if (typeof key !== 'string' || !key.trim() || (initialized && !/^dfab-[a-zA-Z0-9 /_.-]+$/.test(key))) {
    throw new Error('Unsupported ERP storage section.');
  }
}

function assertWriteAllowed() {
  if (writeErrors.length) throw new Error('ERP database has unsaved changes. Reload after resolving the save error; no more writes will be queued.');
}

function reportWriteFailure(key, error, confirmed=false) {
  if(confirmed&&Number.isInteger(error.status)&&error.status>=400&&error.status<500&&error.status!==408){emit('erp-storage-error',`Database rejected the action: ${error.message}`);return;}
  writeErrors.push({ key, error });
  // Do not continue displaying optimistic collection data as if it was saved.
  // The last confirmed snapshot remains authoritative until reconciliation.
  cache.clear();
  for (const [savedKey, value] of committed.entries()) cache.set(savedKey, value);
  emit('erp-cloud-change', { type: 'rollback-unconfirmed' });
  // An uncertain commit is not a confirmed failure. Keep the existing write lock
  // and ask for reconciliation, without issuing a false failure toast.
  if(error.confirmationPending)emit('erp-storage-pending',error.message);
  else emit('erp-storage-error',`Database save failed for ${key}: ${error.message}`);
}

function scheduleWrite(key, action) {
  const token = accessToken, revision = sessionRevision;
  writeQueue = writeQueue.catch(() => undefined).then(async () => {
    assertWriteAllowed();
    if (!initialized || accessToken !== token) throw new Error('ERP session changed before the pending save was completed.');
    assertSession(revision);
    await action(token,revision);
  }).catch(error => {
    // Preserve the first failure for flushCloudWrites and block subsequent writes.
    if (revision===sessionRevision&&!writeErrors.length) reportWriteFailure(key, error);
    throw error;
  });
  void writeQueue.catch(()=>{});
}

// Existing synchronous caller contract is preserved for forms that use optimistic
// state. Only confirmed writes update `committed`; a failure blocks further saves.
export function writeCloudValue(key, value) {
  assertCloudKey(key);
  assertWriteAllowed();
  const base=cachedPayload(key);
  cache.set(key, value);
  emit('erp-cloud-change', { type: 'write', key });
  if (!initialized || !accessToken) return true;
  scheduleWrite(key, async (token,revision) => {
    checkQueuedSnapshot(key,base);
    try {
      await rpc('erp_put_ui_state_if_unchanged', { p_storage_key: key, p_expected: base, p_payload: value }, { accessToken: token });
    } catch (error) {
      if (!isMissingIntegrityRpc(error, 'erp_put_ui_state_if_unchanged')) throw error;
      throw new Error('Secure Supabase saving is not installed. Apply ERP_FLOW_INTEGRITY_UPGRADE.sql in staging first; no overwrite was attempted.');
    }
    assertSession(revision);
    committed.set(key, value);
    emit('erp-storage-saved', { key });
    emit('erp-operation-feedback',{title:confirmedOperation('save',base,value)});
  });
  return true;
}

export function removeCloudValue(key) {
  assertCloudKey(key);
  assertWriteAllowed();
  cache.delete(key);
  emit('erp-cloud-change', { type: 'delete', key });
  if (!initialized || !accessToken) return false;
  scheduleWrite(key, async (token,revision) => {
    const expected = committed.has(key) ? committed.get(key) : null;
    try {
      await rpc('erp_delete_ui_state_if_unchanged', { p_storage_key: key, p_expected: expected }, { accessToken: token });
    } catch (error) {
      if (!isMissingIntegrityRpc(error, 'erp_delete_ui_state_if_unchanged')) throw error;
      throw new Error('Secure Supabase deletion is not installed. Apply ERP_PRODUCTION_GUARDRAILS.sql in staging first.');
    }
    assertSession(revision);
    committed.delete(key);
    emit('erp-operation-feedback',{title:'Deleted'});
    emit('erp-storage-saved', { key });
  });
  return true;
}

export function resetCloudWriteErrors() {
  if (initialized && writeErrors.length) throw new Error('A previous ERP save failed. Reload and reconcile the database before continuing.');
  writeErrors = [];
}

export async function flushCloudWrites() {
  try { await writeQueue; } catch {}
  if (writeErrors.length) {
    const first = writeErrors[0];
    const error = Object.assign(
      new Error(`${writeErrors.length} database write(s) failed. First failure: ${first.key} — ${first.error?.message || first.error}`),
      {failures:[...writeErrors]}
    );
    throw error;
  }
}

export function exportCloudSnapshot() {
  return Object.fromEntries(cache.entries());
}

function isMissingIntegrityRpc(error, name) {
  const message=String(error?.message || '');
  return /function|schema cache|not found|PGRST202/i.test(message) && message.includes(name);
}

/** Confirmed write with concurrency protection when the additive SQL upgrade is installed. */
export async function writeCloudValueConfirmed(key, value, visibleValue) {
  if (!initialized || !accessToken) throw new Error('Supabase session is not ready. Please log in again.');
  if (!key || typeof key !== 'string') throw new Error('A valid ERP storage key is required.');
  const token=accessToken, revision=sessionRevision;
  assertCloudKey(key);
  assertWriteAllowed();
  const expected=cachedPayload(key);
  if(visibleValue!==undefined&&cache.has(key)&&!samePayload(visibleValue,expected)) {
    throw new QueuedChangeConflict('The ERP data changed since this page was opened. Reopen the page before saving.');
  }
  const operation=writeQueue.catch(() => undefined).then(async () => {
    assertSession(revision);
    assertWriteAllowed();
    checkQueuedSnapshot(key,expected);
    try {
      await rpc('erp_put_ui_state_if_unchanged', {p_storage_key:key,p_expected:expected,p_payload:value}, {accessToken:token});
    } catch (error) {
      if (!isMissingIntegrityRpc(error,'erp_put_ui_state_if_unchanged')) throw error;
      throw new Error('Secure Supabase saving is not installed. Apply ERP_FLOW_INTEGRITY_UPGRADE.sql in staging first.');
    }
    assertSession(revision);
    cache.set(key,value);
    committed.set(key,value);
    emit('erp-cloud-change',{type:'confirmed-write',key});
    emit('erp-storage-saved',{key});
    emit('erp-operation-feedback',{title:confirmedOperation('save',expected,value)});
  });
  writeQueue=operation;
  try { await operation; }
  catch(error) {
    if(revision===sessionRevision&&!(error instanceof QueuedChangeConflict)&&!writeErrors.length)reportWriteFailure(key,error,true);
    throw error;
  }
}

/** Connected handoffs commit downstream record, link, and invoice detail atomically.
 * Missing SQL upgrade is a hard error: never partially write a transaction. */
export async function writeCloudBatchConfirmed(changes) {
  if(!Array.isArray(changes)||changes.length<2||changes.length>3)throw new Error('Two or three ERP sections required.');
  return commitSections(changes,'erp_commit_ui_state_batch');
}
export async function restoreCloudSectionsConfirmed(entries) {
  if(!Array.isArray(entries)||!entries.length||entries.length>500)throw new Error('Choose a backup with 1 to 500 data sections.');
  return commitSections(entries.map(([key,value])=>({key,value})),'erp_restore_ui_state');
}
async function commitSections(changes,rpcName) {
  if (!initialized || !accessToken) throw new Error('Supabase session is not ready. Please log in again.');
  assertWriteAllowed();
  for (const {key} of changes) assertCloudKey(key);
  if (new Set(changes.map(item => item.key)).size !== changes.length) throw new Error('Duplicate ERP storage keys in one batch.');
  const token=accessToken, revision=sessionRevision;
  const expectedChanges=changes.map(({key,expected,value})=>{
    const current=cachedPayload(key);
    if(expected!==undefined&&cache.has(key)&&!samePayload(expected,current)) {
      throw new QueuedChangeConflict(`The ${key} records changed since this page was opened. Reload before saving.`);
    }
    return {key,expected:current,payload:value};
  });
  const operation=writeQueue.catch(() => undefined).then(async () => {
    assertSession(revision);
    assertWriteAllowed();
    for(const {key,expected} of expectedChanges)checkQueuedSnapshot(key,expected);
    try {
      await rpc(rpcName,{p_changes:expectedChanges},{accessToken:token});
    } catch(error) {
      if (!isMissingIntegrityRpc(error,rpcName)) throw error;
      if(rpcName==='erp_restore_ui_state')throw new Error('Atomic restore is unavailable. Apply ERP_WORKSPACE_INTEGRITY.sql first.');
      // A partial multi-document save would corrupt transaction lineage. Fail
      // closed until the atomic SQL upgrade is installed in Supabase.
      throw new Error('Atomic workflow saving is unavailable. Apply supabase/ERP_FLOW_INTEGRITY_UPGRADE.sql and retry; no document was created.');
    }
    assertSession(revision);
    for(const item of expectedChanges) {
      cache.set(item.key,item.payload);
      committed.set(item.key,item.payload);
    }
    emit('erp-operation-feedback',{title:rpcName==='erp_restore_ui_state'?'Restored':expectedChanges.map(item=>confirmedOperation('save',item.expected,item.payload)).find(title=>title!=='Saved')||'Saved'});
    for(const item of expectedChanges) {
      emit('erp-cloud-change',{type:'confirmed-write',key:item.key});
      emit('erp-storage-saved',{key:item.key});
    }
  });
  writeQueue=operation;
  try {await operation;}
  catch(error) {
    if(revision===sessionRevision&&!(error instanceof QueuedChangeConflict)&&!writeErrors.length)reportWriteFailure(rpcName,error,true);
    throw error;
  }
}

// Only the dispatch-to-invoice transactions use this recovery path. A receipt
// lives in the existing document JSON, so confirmation does not depend on the
// server returning byte-identical collections (triggers may normalize fields).
const DISPATCH_WRITE_TIMEOUT_MS=120000;
const DISPATCH_CONFIRM_READ_TIMEOUT_MS=30000;
const isRecoverableWrite=error=>error.uncertainWrite||error.status===408||error.status>=500||error.code==='57014'&&Boolean(error.status);
function attachCommitReceipt(payload,base,type){
 const key=`dfab-process-${type}`,receipt=globalThis.crypto.randomUUID();
 const targets=Object.entries(payload[key]||{}).filter(([number,doc])=>doc?.module===type&&doc.number===number&&!sameConfirmedPayload(doc,base[key]?.[number]));
 if(targets.length!==1)return null;
 const [number,doc]=targets[0];
 // Keep the receipt inside history: approval-only roles may change history,
 // but cannot change arbitrary document fields.
 const history=[...(doc.history||[])];
 if(history.length)history[history.length-1]={...history[history.length-1],commitReceipt:receipt};
 else history.push({action:'handoff',status:doc.status,at:new Date().toISOString(),commitReceipt:receipt});
 payload[key][number]={...doc,history};
 return {key,number,receipt,status:doc.status};
}
async function recoverProcessWrite({args,options,rpcName,payload,base,keys,receipt,revision,numbered,initialError}){
 const label=receipt?.key==='dfab-process-Delivery Challan'?(numbered?'Challan creation':'Challan save/approval'):numbered?'Invoice creation':receipt?.key==='dfab-process-Sales Invoice'?'Invoice save':'Challan approval';
 const readOutcome=async()=>{
  const rows=await rpc('erp_get_ui_state',{}, {accessToken:options.accessToken,timeoutMs:DISPATCH_CONFIRM_READ_TIMEOUT_MS,storageKeys:keys});
  assertSession(revision);
  if(!Array.isArray(rows))throw new Error('Invalid transaction read-back.');
  const actual=new Map(rows.map(row=>[row.storage_key,row.payload]));
  if(receipt){
   const matches=Object.entries(actual.get(receipt.key)||{}).filter(([number,doc])=>doc?.history?.some(entry=>entry.commitReceipt===receipt.receipt)&&String(doc.status).trim().toUpperCase()===String(receipt.status).trim().toUpperCase()&&(numbered||number===receipt.number));
   // A unique receipt written in the same atomic transaction proves the
   // commit. Never guess a number based on the source or latest sequence.
   if(matches.length===1&&matches[0][1].number===matches[0][0]&&(!numbered||numbered(matches[0][0]))&&keys.every(key=>actual.has(key)||payload[key]===null))return {state:'committed',actual,number:matches[0][0]};
  }
  if(!numbered&&keys.every(key=>sameConfirmedPayload(actual.get(key)??null,payload[key])))return {state:'committed',actual};
  if(keys.every(key=>sameConfirmedPayload(actual.get(key)??null,base[key])))return {state:'unchanged'};
  return {state:'changed'};
 };
 // A failed read is not evidence of a failed write. Check again, including
 // after a retry response, before reporting an unresolved outcome.
 const check=async()=>{
  for(let attempt=0;attempt<3;attempt++){
   assertSession(revision);
   if(attempt)await new Promise(resolve=>setTimeout(resolve,attempt*750));
   try{const result=await readOutcome();if(result.state==='committed'||attempt===2)return result;}
   catch(error){assertSession(revision);if(error.status===401||error.status===403)throw error;}
  }
  return {state:'unknown'};
 };
 emit('erp-approval-retry',{message:`${label}: response delayed. Checking the saved transaction…`});
 let outcome=await check();
 if(outcome.state==='committed')return outcome;
 // Only a confirmed unchanged snapshot permits the identical CAS retry.
 // The database lock and CAS protect against a late first commit.
 if(outcome.state==='unchanged'){
  assertSession(revision);
  emit('erp-approval-retry',{message:`${label}: no commit found yet. Retrying once with the original snapshot…`});
  try{const number=await rpc(rpcName,args,options);return {state:'success',number};}
  catch(error){
   outcome=await check();
   if(outcome.state==='committed')return outcome;
   // A definite server rejection after a definite cancellation is safe to surface.
   if(initialError.code==='57014'&&outcome.state==='unchanged'&&!isRecoverableWrite(error))throw error;
  }
 }
 throw Object.assign(new Error(`${label} outcome is uncertain. The database could not confirm this transaction. Reopen the saved record before retrying; no additional automatic write will be sent.`),{confirmationPending:true});
}
async function readConfirmedReceipt(receipt,number,keys,payload,token,revision){
 if(!receipt)return null;
 try{
  const rows=await rpc('erp_get_ui_state',{}, {accessToken:token,timeoutMs:DISPATCH_CONFIRM_READ_TIMEOUT_MS,storageKeys:keys});
  assertSession(revision);
  if(!Array.isArray(rows))return null;
  const actual=new Map(rows.map(row=>[row.storage_key,row.payload]));
  const saved=actual.get(receipt.key)?.[number];
  if(saved?.history?.some(entry=>entry.commitReceipt===receipt.receipt)&&String(saved.status).trim().toUpperCase()===String(receipt.status).trim().toUpperCase()&&keys.every(key=>actual.has(key)||payload[key]===null))return {actual};
 }catch{assertSession(revision);}
 return null;
}
function hydrateRecoveredSections(keys,payload,outcome){
 for(const key of keys){const value=outcome?.actual?outcome.actual.get(key)??null:payload[key];cache.set(key,value);committed.set(key,value);}
}

/** Save process headers, lines and lineage together, using the edit snapshot. */
export async function commitProcessChanges(changes, expected, action = 'save') {
  if (!initialized || !accessToken) throw new Error('Supabase session is not ready. Please log in again.');
  assertWriteAllowed();
  if (!changes || Array.isArray(changes) || typeof changes !== 'object' ||
      !expected || Array.isArray(expected) || typeof expected !== 'object') throw new Error('Invalid process snapshot.');
  const keys = Object.keys(changes);
  if (!keys.length || keys.length > 500 || keys.length !== Object.keys(expected).length ||
      keys.some(key => !Object.hasOwn(expected, key))) throw new Error('Every process section requires its original snapshot.');
  if (!['save','approve','reject','handoff','payment','close','delete'].includes(action)) throw new Error('Invalid process action.');
  // Detach caller objects before waiting behind any earlier saves.
  const payload = structuredClone(changes), base = structuredClone(expected);
  for (const key of keys) {
    assertCloudKey(key);
    if (!samePayload(base[key], cachedPayload(key))) throw new QueuedChangeConflict('The ERP data changed since this page was opened. Reopen the page before saving.');
  }
  const token = accessToken, revision = sessionRevision;
  const operation = writeQueue.catch(() => undefined).then(async () => {
    assertSession(revision);
    assertWriteAllowed();
    for (const key of keys) checkQueuedSnapshot(key, base[key]);
    try {
      const challanApproval=['save','approve','handoff'].includes(action)&&keys.includes('dfab-process-Delivery Challan')&& !sameConfirmedPayload(payload['dfab-process-Delivery Challan'],base['dfab-process-Delivery Challan']);
      const invoiceSave=['save','approve','handoff'].includes(action)&&keys.includes('dfab-process-Sales Invoice')&&!sameConfirmedPayload(payload['dfab-process-Sales Invoice'],base['dfab-process-Sales Invoice']);
      const recoverable=challanApproval||invoiceSave;
      const receipt=recoverable?attachCommitReceipt(payload,base,challanApproval?'Delivery Challan':'Sales Invoice'):null;
      const args={p_changes:payload,p_expected:base,p_action:action};
      const options=recoverable?{accessToken:token,timeoutMs:DISPATCH_WRITE_TIMEOUT_MS,dispatchTimeout:true}:{accessToken:token};
      let outcome;
      try{await rpc('erp_commit_process',args,options);}
      catch(error){
       if(!recoverable||!isRecoverableWrite(error))throw error;
       outcome=await recoverProcessWrite({args,options,rpcName:'erp_commit_process',payload,base,keys,receipt,revision,numbered:null,initialError:error});
      }
      assertSession(revision);
      if(receipt&&!outcome?.actual)outcome=await readConfirmedReceipt(receipt,receipt.number,keys,payload,token,revision);
      assertSession(revision);
      hydrateRecoveredSections(keys,payload,outcome);
    } catch (error) {
      if (!isMissingIntegrityRpc(error,'erp_commit_process')) throw error;
      throw new Error('Atomic process saving is unavailable. Apply supabase/DFAB_PROCESS_UPGRADE.sql before saving.');
    }
    emit('erp-cloud-change',{type:'process-commit'});
    emit('erp-storage-saved',{key:keys.join(', ')});
    const processKey=keys.find(k=>k.startsWith('dfab-process-')&&!k.startsWith('dfab-process-payments')&&JSON.stringify(base[k])!==JSON.stringify(payload[k]));
    emit('erp-operation-feedback',{title:confirmedOperation(action,base[processKey],committedPayload(processKey))});
    return Object.fromEntries(keys.map(key=>[key,committedPayload(key)]));
  });
  writeQueue = operation;
  try { return await operation; }
  catch (error) {
    if (revision === sessionRevision && !(error instanceof QueuedChangeConflict) && !writeErrors.length) reportWriteFailure('erp_commit_process',error,true);
    throw error;
  }
}

/** Atomically assign the document number and save all related JSON sections.
 * A failed save rolls back the number allocation on the Supabase server. */
export async function commitNumberedProcess(changes, expected, type, prefix, year, action='save') {
 if(!initialized||!accessToken)throw new Error('Supabase session is not ready. Please log in again.');
 assertWriteAllowed();
 const keys=Object.keys(changes);
 if(!keys.includes(`dfab-process-${type}`))throw new Error('New document storage section is missing.');
 const base=structuredClone(expected),payload=structuredClone(changes);
 for(const key of keys){assertCloudKey(key);if(!samePayload(base[key],cachedPayload(key)))throw new QueuedChangeConflict('The ERP data changed since this document was opened. Refresh before retrying.');}
 const token=accessToken,revision=sessionRevision;
 const operation=writeQueue.catch(()=>undefined).then(async()=>{
  assertSession(revision);assertWriteAllowed();
  for(const key of keys)checkQueuedSnapshot(key,base[key]);
  let number,outcome;
  const invoice=['Sales Invoice','Delivery Challan'].includes(type);
  const receipt=invoice?attachCommitReceipt(payload,base,type):null;
  const validNumber=value=>typeof value==='string'&&value.startsWith(`${prefix}/${year}/`)&&/^\d{5,}$/.test(value.slice(`${prefix}/${year}/`.length));
  const args={p_document_type:type,p_prefix:prefix,p_financial_year:year,p_changes:payload,p_expected:base,p_action:action};
  const options=invoice?{accessToken:token,timeoutMs:DISPATCH_WRITE_TIMEOUT_MS,dispatchTimeout:true}:{accessToken:token};
  try{
   number=await rpc('erp_commit_process_numbered',args,options);
  }catch(error){
   if(isMissingIntegrityRpc(error,'erp_commit_process_numbered'))throw new Error('Atomic numbering is unavailable. Apply supabase/migrations/20261208_atomic_process_numbers.sql before creating new documents.');
   if(!invoice||!isRecoverableWrite(error))throw error;
   outcome=await recoverProcessWrite({args,options,rpcName:'erp_commit_process_numbered',payload,base,keys,receipt,revision,numbered:validNumber,initialError:error});number=outcome.number;
  }
  if(!validNumber(number))throw new Error('Supabase returned an invalid document number. Reload to reconcile the saved record.');
  assertSession(revision);
  const materialized=JSON.parse(JSON.stringify(payload).replaceAll('__ERP_PENDING_NUMBER__',number));
  if(receipt&&!outcome?.actual)outcome=await readConfirmedReceipt(receipt,number,keys,materialized,token,revision);
  assertSession(revision);
  hydrateRecoveredSections(keys,materialized,outcome);
  emit('erp-cloud-change',{type:'process-commit'});
  emit('erp-storage-saved',{key:keys.join(', ')});
  emit('erp-operation-feedback',{title:'Created'});
  return number;
 });
 writeQueue=operation;
 try{return await operation;}catch(error){
  if(revision===sessionRevision&&!(error instanceof QueuedChangeConflict)&&!writeErrors.length)reportWriteFailure('erp_commit_process_numbered',error,true);
  throw error;
 }
}

export async function nextProcessNumber(type, prefix, year) {
  if (!initialized || !accessToken) throw new Error('Supabase session is not ready. Please log in again.');
  assertWriteAllowed();
  if ([type,prefix,year].some(value => typeof value !== 'string' || !value.trim())) throw new Error('Document type, prefix and financial year are required.');
  const token = accessToken, revision = sessionRevision;
  await flushCloudWrites();
  assertSession(revision);
  let number;
  try {
    number = await rpc('erp_next_process_no', {p_document_type:type,p_prefix:prefix,p_financial_year:year}, {accessToken:token});
  } catch (error) {
    if (!isMissingIntegrityRpc(error,'erp_next_process_no')) throw error;
    throw new Error('Process numbering is unavailable. Apply supabase/DFAB_PROCESS_UPGRADE.sql first.');
  }
  assertSession(revision);
  if (typeof number !== 'string' || !number.trim()) throw new Error('Supabase did not return a valid document number.');
  return number;
}
