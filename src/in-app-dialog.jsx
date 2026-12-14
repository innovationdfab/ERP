import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './in-app-dialog.css';

// A single sequential queue prevents overlapping confirmations and ensures each
// caller receives its own answer. No browser-native alert/confirm is used.
let nextId = 0;
const pending = [];
const listeners = new Set();
const notify = () => { for (const listener of listeners) listener(); };
function enqueue(message, type, assistantOwner=null) {
  return new Promise(resolve => {
    pending.push({ id: ++nextId, message: String(message ?? ''), type, resolve, assistantOwner });
    notify();
  });
}
export function showNotice(message) { return enqueue(message, 'notice'); }
export function askConfirmation(message, {assistantOwner=null}={}) { return enqueue(message, 'confirm', assistantOwner); }
// Only the owner of an active ordinary confirmation may resolve it. Never
// accept a manually opened dialog or typed/destructive confirmation by voice.
export function assistantConfirmation(owner) {
  const entry=pending[0];
  return owner&&entry?.type==='confirm'&&entry.assistantOwner===owner?{id:entry.id,message:entry.message}:null;
}
export function answerAssistantConfirmation(owner,id,answer) {
  const entry=assistantConfirmation(owner);
  if(!entry||entry.id!==id||typeof answer!=='boolean')return false;
  const active=pending.shift();active.resolve(answer);notify();return true;
}
export function cancelAssistantConfirmations(owner) {
  if(!owner)return;
  let changed=false;
  for(let i=pending.length-1;i>=0;i--){if(pending[i].assistantOwner===owner){const [entry]=pending.splice(i,1);entry.resolve(false);changed=true;}}
  if(changed)notify();
}
export function askTypedConfirmation(message,requiredText) { return new Promise(resolve=>{pending.push({id:++nextId,message:String(message||''),type:'typed',requiredText:String(requiredText||''),resolve});notify();}); }
export function InAppDialogHost() {
  const [active, setActive] = useState(null);
  const [typedValue,setTypedValue]=useState('');
  const buttonRef = useRef(null);
  useEffect(() => {
    const update = () => setActive(pending[0] || null);
    listeners.add(update);
    update();
    return () => listeners.delete(update);
  }, []);
  useEffect(() => { setTypedValue('');if (active) buttonRef.current?.focus(); }, [active]);
  const settle = answer => {
    if (!active || pending[0]?.id !== active.id) return;
    pending.shift();
    active.resolve(answer);
    notify();
  };
  useEffect(() => {
    if (!active) return undefined;
    const keydown = e => {
      if (e.key === 'Escape') { e.preventDefault(); settle(false); }
      if (e.key === 'Tab') {
        const buttons = document.querySelectorAll('.erp-app-dialog input:not([disabled]), .erp-app-dialog button:not([disabled])');
        if (!buttons.length) return;
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  // settle uses only the currently displayed dialog.
  }, [active]);
  if (!active) return null;
  return createPortal(<div className="erp-dialog-scrim" role="presentation">
    <section className="erp-app-dialog" role="alertdialog" aria-modal="true" aria-labelledby="erp-dialog-title" aria-describedby="erp-dialog-content">
      <div className="erp-dialog-glyph" aria-hidden="true">{active.type === 'confirm'||active.type==='typed' ? '?' : 'i'}</div>
      <h2 id="erp-dialog-title">{active.type === 'confirm'||active.type==='typed' ? 'Please confirm' : 'ERP notification'}</h2>
      <p id="erp-dialog-content">{active.message}</p>
      {active.type==='typed'&&<label className="erp-dialog-typed">Type <strong>{active.requiredText}</strong> to confirm<input autoComplete="off" value={typedValue} onChange={e=>setTypedValue(e.target.value)} aria-label="Typed confirmation" /></label>}
      <div className="erp-dialog-actions">
        {(active.type === 'confirm'||active.type==='typed') && <button ref={buttonRef} type="button" className="erp-dialog-cancel" onClick={() => settle(false)}>Cancel</button>}
        <button ref={active.type === 'notice' ? buttonRef : undefined} type="button" className="erp-dialog-accept" disabled={active.type==='typed'&&typedValue!==active.requiredText} onClick={() => settle(true)}>{active.type === 'confirm'||active.type==='typed' ? 'Confirm' : 'OK'}</button>
      </div>
    </section>
  </div>, document.body);
}
