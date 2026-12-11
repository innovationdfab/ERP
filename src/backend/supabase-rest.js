/// <reference types="vite/client" />
import { createSessionRefresh } from './session-refresh.js';
/**
 * Lightweight Supabase REST/Auth helper with zero runtime dependencies.
 * Used by the ERP cloud persistence and authentication layers. Browser-local ERP record persistence is disabled.
 */

/** @type {Record<string, string | boolean>} */
const env = import.meta.env || {};
const url = String(env.VITE_SUPABASE_URL || '').trim().replace(/\/$/, '');
const publishableKey = String(
  env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY || ''
).trim();

const hasPlaceholder =
  !url ||
  !publishableKey ||
  /YOUR_PROJECT_ID|YOUR_SUPABASE/i.test(url) ||
  /YOUR_PROJECT_ID|YOUR_SUPABASE/i.test(publishableKey);

export const backendConfigured = !hasPlaceholder;

function requireConfig() {
  if (hasPlaceholder) {
    throw new Error(
      'Supabase is not configured yet. Open .env and replace the Project URL and Publishable key placeholders, then restart npm run dev.'
    );
  }
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)) {
    throw new Error('VITE_SUPABASE_URL is invalid. Copy the exact Project URL from Supabase Connect / Settings > API Keys.');
  }
}

function headers(accessToken, extra = {}) {
  /** @type {Record<string, string>} */
  const result = {
    apikey: publishableKey,
    'Content-Type': 'application/json',
    ...extra,
  };
  // Publishable keys identify the browser app and belong in `apikey`.
  // Only a real signed-in user JWT belongs in Authorization.
  if (accessToken) result.Authorization = `Bearer ${accessToken}`;
  return result;
}

async function transport(path, options = {}) {
  requireConfig();
  // A stalled network request must not leave ERP forms waiting indefinitely.
  // Abort does not guarantee a previously submitted database write was rolled
  // back. Callers must reconcile state after any uncertain write outcome.
  const controller = new AbortController();
  const { timeoutMs = 30000, ...fetchOptions } = options;
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  let bodyText;
  try {
    response = await fetch(`${url}${path}`, { ...fetchOptions, signal: controller.signal });
    bodyText = await response.text();
  } catch (error) {
    if (controller.signal.aborted) {
      throw Object.assign(new Error(`Supabase did not respond within ${timeoutMs/1000} seconds. For a save, reload and confirm whether the document exists before retrying.`),{uncertainWrite:true});
    }
    throw Object.assign(new Error(
      `Cannot reach Supabase. Check your connection and configured project URL. For a save, verify whether it completed before retrying. (${error?.message || 'network error'})`
    ),{uncertainWrite:true});
  } finally {
    clearTimeout(timeout);
  }
  const body = bodyText ? (() => {
    try { return JSON.parse(bodyText); } catch { return bodyText; }
  })() : null;
  if (!response.ok) {
    const detail = body?.message || body?.error_description || body?.error || `Request failed (${response.status})`;
    const identityLogin = path.startsWith('/auth/v1/token?grant_type=password');
    const edgeFunction = path.startsWith('/functions/v1/');
    const message = identityLogin && /invalid login credentials|invalid email or password/i.test(String(detail))
      ? 'Incorrect email or password. Check the employee credentials configured in Admin.'
      : edgeFunction ? detail
      : response.status === 401 && !/api.?key/i.test(String(detail)) ? 'Supabase session expired or is invalid. Sign in again.'
      : response.status === 403 ? 'Permission denied by Supabase. Contact your ERP administrator.'
      : detail;
    throw Object.assign(new Error(String(message)),{status:response.status,code:body?.code||body?.error_code,detail:String(detail),endpoint:path.split('?')[0]});
  }
  return body;
}

const sessionKey='dfab-erp-supabase-session';
const readSession=()=>{
  try{return typeof localStorage==='undefined'?null:JSON.parse(localStorage.getItem(sessionKey)||'null');}catch{return null;}
};
const sessionRefresh=createSessionRefresh({
  read:readSession,
  write:value=>localStorage.setItem(sessionKey,JSON.stringify(value)),
  remove:()=>localStorage.removeItem(sessionKey),
  refresh:refreshToken=>transport('/auth/v1/token?grant_type=refresh_token',{
    method:'POST',headers:headers(),body:JSON.stringify({refresh_token:refreshToken})
  }),
  notify:()=>{if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('erp-session-expired'));},
  lock:task=>typeof navigator!=='undefined'&&navigator.locks
    ?navigator.locks.request('dfab-erp-auth-refresh',task):task()
});

export async function renewCurrentSession(){
  const saved=readSession();
  return saved?.access_token?sessionRefresh.ensure(saved.access_token):null;
}

async function request(path,options={}){
  const supplied=options.headers?.Authorization?.replace(/^Bearer /,'');
  if(!supplied)return transport(path,options);
  let token=await sessionRefresh.ensure(supplied);
  const authorized=()=>({...options,headers:{...options.headers,Authorization:`Bearer ${token}`}});
  try{return await transport(path,authorized());}
  catch(error){
    if(error.status!==401||path.startsWith('/auth/v1/')||/api.?key/i.test(error.detail||''))throw error;
    const next=await sessionRefresh.ensure(token,{force:true});
    if(next===token)throw error;
    token=next;
    return transport(path,authorized());
  }
}

export async function signInWithPassword(email, password) {
  if (!email?.trim() || !password) throw new Error('Email and password are required.');
  return request('/auth/v1/token?grant_type=password', {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ email: email.trim(), password }),
  });
}


export async function getAuthUser(accessToken) {
  if (!accessToken) throw new Error('No active login session.');
  return request('/auth/v1/user', { headers: headers(accessToken) });
}

/** Set a personal password using the short-lived session supplied by a verified
 * Supabase Auth invitation link. Never store the invitation tokens or password. */
export async function setInvitedAuthPassword(accessToken, password) {
  if (!accessToken) throw new Error('Invitation session is missing. Request a new administrator invitation.');
  return transport('/auth/v1/user', {
    method:'PUT', headers:headers(accessToken), body:JSON.stringify({password})
  });
}

export async function changeAuthPassword(accessToken, currentPassword, password, nonce = '') {
  if (!accessToken) throw new Error('No active login session.');
  return request('/auth/v1/user', {
    method:'PUT', headers:headers(accessToken),
    body:JSON.stringify({current_password:currentPassword,password,...(nonce?{nonce}:{})})
  });
}

export async function requestPasswordVerification(accessToken) {
  if (!accessToken) throw new Error('No active login session.');
  return request('/auth/v1/reauthenticate',{headers:headers(accessToken)});
}

export async function refreshSession(refreshToken) {
  if (!refreshToken) throw new Error('No refresh token is available.');
  return request('/auth/v1/token?grant_type=refresh_token', {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
}

export async function signOut(accessToken) {
  if (!accessToken) return;
  await request('/auth/v1/logout', { method: 'POST', headers: headers(accessToken) });
}

/** @param {{accessToken?: string, select?: string, query?: string}} [options] */
export async function selectRows(table, options = {}) {
  const { accessToken, select = '*', query = '' } = options;
  if (!/^[a-z0-9_]+$/i.test(table)) throw new Error('Invalid table name.');
  const suffix = query ? `&${query.replace(/^&/, '')}` : '';
  return request(`/rest/v1/${table}?select=${encodeURIComponent(select)}${suffix}`, {
    headers: headers(accessToken),
  });
}

/** @param {{accessToken?: string, returnRows?: boolean}} [options] */
export async function insertRows(table, rows, options = {}) {
  const { accessToken, returnRows = true } = options;
  if (!/^[a-z0-9_]+$/i.test(table)) throw new Error('Invalid table name.');
  if (!Array.isArray(rows) || rows.length === 0) throw new Error('At least one row is required.');
  return request(`/rest/v1/${table}`, {
    method: 'POST',
    headers: headers(accessToken, { Prefer: returnRows ? 'return=representation' : 'return=minimal' }),
    body: JSON.stringify(rows),
  });
}

/** @param {{accessToken?: string}} [options] */
export async function updateRows(table, values, filterQuery, options = {}) {
  const { accessToken } = options;
  if (!/^[a-z0-9_]+$/i.test(table)) throw new Error('Invalid table name.');
  if (!filterQuery) throw new Error('A filter is required for updates.');
  return request(`/rest/v1/${table}?${filterQuery}`, {
    method: 'PATCH',
    headers: headers(accessToken, { Prefer: 'return=representation' }),
    body: JSON.stringify(values),
  });
}

/** @param {{accessToken?: string, onConflict?: string, returnRows?: boolean}} [options] */
export async function upsertRows(table, rows, options = {}) {
  const { accessToken, onConflict = '', returnRows = true } = options;
  if (!/^[a-z0-9_]+$/i.test(table)) throw new Error('Invalid table name.');
  if (!Array.isArray(rows) || rows.length === 0) throw new Error('At least one row is required.');
  const conflict = onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : '';
  return request(`/rest/v1/${table}${conflict}`, {
    method: 'POST',
    headers: headers(accessToken, { Prefer: `${returnRows ? 'return=representation' : 'return=minimal'},resolution=merge-duplicates` }),
    body: JSON.stringify(rows),
  });
}

/** @param {{accessToken?: string}} [options] */
export async function deleteRows(table, filterQuery, options = {}) {
  const { accessToken } = options;
  if (!/^[a-z0-9_]+$/i.test(table)) throw new Error('Invalid table name.');
  if (!filterQuery) throw new Error('A filter is required for deletes.');
  return request(`/rest/v1/${table}?${filterQuery}`, {
    method: 'DELETE',
    headers: headers(accessToken, { Prefer: 'return=minimal' }),
  });
}

// Remember a missing optional migration only for this loaded browser instance.
let scopedStateReadAvailable=true;
/** @param {{accessToken?: string, timeoutMs?: number, storageKeys?: string[], dispatchTimeout?: boolean}} [options] */
export async function rpc(functionName, args = {}, options = {}) {
  const { accessToken, timeoutMs, storageKeys, dispatchTimeout } = options;
  if (!/^[a-z0-9_]+$/i.test(functionName)) throw new Error('Invalid function name.');
  // The optional FR25 read RPC filters before evaluating the existing module
  // access predicates and returning JSON. Keep full hydration and write RPCs unchanged.
  if(functionName==='erp_get_ui_state'&&scopedStateReadAvailable&&storageKeys?.length&&storageKeys.length<=500&&storageKeys.every(key=>typeof key==='string')){
    try{return await request('/rest/v1/rpc/erp_get_ui_state_sections_fr25',{
      method:'POST',headers:headers(accessToken),body:JSON.stringify({p_storage_keys:[...new Set(storageKeys)]}),...(timeoutMs?{timeoutMs}:{})
    });}catch(error){
      if(error.status!==404||error.code!=='PGRST202')throw error;
      scopedStateReadAvailable=false;
      // Only a missing signature permits the legacy filtered read. No write replay.
    }
  }
  const filter=functionName==='erp_get_ui_state'&&storageKeys?.length?`?storage_key=${encodeURIComponent(`in.(${storageKeys.map(key=>JSON.stringify(key)).join(',')})`)}`:'';
  const send=name=>request(`/rest/v1/rpc/${name}${filter}`, {
    method: 'POST',
    headers: headers(accessToken),
    body: JSON.stringify(args),
    ...(timeoutMs?{timeoutMs}:{}),
  });
  // The optional FR22 wrappers have a function-specific server timeout. They
  // delegate to the original secured RPCs; no other ERP request is rerouted.
  const scoped=dispatchTimeout?({erp_commit_process:'erp_commit_dispatch_fr22',erp_commit_process_numbered:'erp_commit_dispatch_numbered_fr22'})[functionName]:undefined;
  if(!scoped)return send(functionName);
  try{return await send(scoped);}
  catch(error){
    // A missing schema-cache signature proves the wrapper never executed.
    // Do NOT retry through another endpoint on a network error/timeout.
    if(error.status===404&&error.code==='PGRST202')return send(functionName);
    throw error;
  }
}

/** Supabase Edge Functions run with a server-side service key; never expose it in Vite. */
/** @param {{accessToken?: string, timeoutMs?: number}} [options] */
export async function invokeFunction(name, payload, options = {}) {
  const {accessToken,timeoutMs} = options;
  if (!/^[a-z0-9-]+$/i.test(name)) throw new Error('Invalid function name.');
  if (!accessToken) throw new Error('Sign in before inviting a user.');
  return request(`/functions/v1/${name}`, {
    method:'POST', headers:headers(accessToken), body:JSON.stringify(payload),...(timeoutMs?{timeoutMs}:{}),
  });
}
