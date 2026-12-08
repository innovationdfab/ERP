import {readStored} from './erp-utils.js';

// The same employee collections used by the ERP's existing user suggestions.
// Do not query the administrator-only directory or create a second user source.
const active = value => value !== false && !['inactive', 'disabled', 'locked', 'suspended', 'deleted', 'false', '0'].includes(String(value ?? '').trim().toLowerCase());
const string = value => String(value ?? '').trim();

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

export const isResponsibleUser = (value, users) => users.some(user => user.id === value);
