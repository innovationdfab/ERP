import {readStored} from './erp-utils.js';

// The same employee collections used by the ERP's existing user suggestions.
// Do not query the administrator-only directory or create a second user source.
const active = value => value !== false && !['inactive', 'disabled', 'locked', 'suspended', 'deleted', 'false', '0'].includes(String(value ?? '').trim().toLowerCase());
const string = value => String(value ?? '').trim();

let verifiedDirectory=null;
let verifiedRequired=false;
export function requireVerifiedResponsibleDirectory(required){verifiedRequired=Boolean(required);}
export function responsibleDirectoryReady(){return verifiedDirectory!==null;}
// Supabase-authenticated employee profiles are used only for task assignments;
// legacy master choices remain unchanged for inspectors and historical forms.
export function setResponsibleDirectory(rows){verifiedDirectory=Array.isArray(rows)?rows:null;}

export function activeResponsibleUsers() {
  const users = readStored('dfab-erp-Users', []);
  const departmentUsers = readStored('dfab-live-department-users', []);
  const unique = new Map();
  for (const row of [...(Array.isArray(users) ? users : []), ...(Array.isArray(departmentUsers) ? departmentUsers : [])]) {
    if (!row) continue;
    const identifier = Array.isArray(row)
      ? string(row[0])
      : string(row.user_id || row.username || row.email || row.code || row.id);
    const label = Array.isArray(row)
      ? string(row[1] || row[0])
      : string(row.display_name || row.name || row.employee || row.username || row.email || identifier);
    const status = Array.isArray(row) ? row[4] : row.active === false ? false : row.status ?? row.active;
    if (!identifier || !active(status)) continue;
    if (!unique.has(identifier)) unique.set(identifier, {id: identifier, label});
  }
  return [...unique.values()].sort((a,b)=>a.label.localeCompare(b.label));
}

const directoryIdentifier=employee=>{
 const email=string(employee.email);
 return email&&employee.aliases?.includes(email.toLowerCase())?email:string(employee.id);
};
// New assignments use real active login accounts. Keep an existing matched
// legacy alias selectable without introducing duplicate choices for everyone.
export function assignmentResponsibleUsers(value=''){
 if(verifiedDirectory===null)return verifiedRequired?[]:activeResponsibleUsers();
 const options=new Map();
 for(const employee of verifiedDirectory){
  const identifier=directoryIdentifier(employee);
  if(!identifier)continue;
  const label=string(employee.label||employee.email||employee.id);
  options.set(identifier,{id:identifier,label,email:employee.email});
  if(value&&employee.aliases?.includes(string(value).toLowerCase())&&!options.has(value))options.set(value,{id:value,label,email:employee.email});
 }
 return [...options.values()].sort((a,b)=>a.label.localeCompare(b.label));
}
export const isResponsibleUser = (value, users) => users.some(user => user.id === value)||Boolean(value&&(verifiedDirectory||[]).some(employee=>employee.aliases?.includes(string(value).toLowerCase())));

export const isAssignmentResponsibleUser=value=>Boolean(value&&assignmentResponsibleUsers(value).some(user=>user.id===value));
