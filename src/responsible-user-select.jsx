import React from 'react';
import {assignmentResponsibleUsers,responsibleDirectoryReady} from './responsible-user-options.js';

/** Shared controlled employee selector for legacy and process document forms. */
export function ResponsibleUserSelect({label='Next responsible user',value='',onChange,disabled=false,required=true}) {
  const errorId=React.useId();
  const users=assignmentResponsibleUsers(value);
  const missing=users.length===0;
  // Keep old values visible on historical documents, but do not treat them
  // as a selectable active employee for a new or revised assignment.
  const isKnown=users.some(user=>user.id===value);
  return <label><span className="erp-field-label">{label}{required&&<span className="erp-required-star" aria-hidden="true"> *</span>}</span>
    <select aria-label={label} value={value||''} onChange={event=>onChange(event.target.value)}
      disabled={disabled||missing} required={required} aria-required={required||undefined} aria-invalid={missing||Boolean(value&&!isKnown)}
      aria-describedby={missing?errorId:undefined}>
      <option value="">Select responsible user</option>
      {value&&!isKnown&&<option value={value} disabled>{value} (not an active employee — select again)</option>}
      {users.map(user=><option key={user.id} value={user.id}>{user.label}</option>)}
    </select>
    {missing&&<small id={errorId} role="alert" className="process-error">{responsibleDirectoryReady()?'No active employees available':'No active employees available yet. Refresh P to load verified ERP logins.'}</small>}
  </label>;
}
