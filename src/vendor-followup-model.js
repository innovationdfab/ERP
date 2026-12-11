export const FOLLOWUP_PAGE='Follow-up';
export const templates=['When will the pending material be delivered?','When will the order be completed?','Can you confirm the dispatch date?','What is the reason for the delivery delay?','Can you confirm the remaining quantity and delivery date?','Has the material been dispatched? Please provide tracking details.'];
export const greeting="Hello, I'm an automated assistant from DFAB Stainless Systems Pvt Ltd.";
export const canFollowup=access=>Boolean(access?.enabled&&(access.is_admin||(access.rights?.['Purchase Orders']?.view&&access.rights?.['Purchase Orders']?.edit&&access.rights?.Vendors?.view&&access.rights?.GRN?.view)));
export const activeOrder=d=>!d?.is_test&&!d?.archived&&['APPROVED','SENT','PARTIALLY RECEIVED'].includes(String(d?.status||'').trim().toUpperCase());
const norm=x=>String(x??'').trim().toLowerCase();
export function groupVendors(orders,masters){
 const groups=new Map();
 for(const order of orders){if(!activeOrder(order)||!order.number||!order.party)continue;
 const matches=masters.filter(r=>Array.isArray(r)&&[r[0],r[1]].some(x=>norm(x)===norm(order.party)));
 const master=matches.length===1?matches[0]:null;
 const key=master?String(master[0]):`unmatched:${norm(order.party)}`;
 if(!groups.has(key))groups.set(key,{key,name:master?.[1]||order.party,phone:master?.[6]||'',email:master?.[5]||'',verified:Boolean(master),orders:[]});
 groups.get(key).orders.push(order);
 }
 return [...groups.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
export function scheduleISO(date,time,now=Date.now()){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time))throw Error('Select a valid date and time.');
 const dt=new Date(`${date}T${time}:00+05:30`);
 if(!Number.isFinite(+dt)||+dt<=now)throw Error('Choose a future date and time (IST).');
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(dt);
 const val=t=>parts.find(p=>p.type===t)?.value;
 if(`${val('year')}-${val('month')}-${val('day')}`!==date)throw Error('Invalid calendar date.');
 return dt.toISOString();
}
export const callCounts=jobs=>({attempts:jobs.filter(j=>j.channel==='call'&&j.attempted_at).length,answered:jobs.filter(j=>j.channel==='call'&&j.status==='answered').length,missed:jobs.filter(j=>j.channel==='call'&&j.status==='no_answer').length,messages:jobs.filter(j=>j.channel==='message'&&['sent','answered'].includes(j.status)).length,emails:jobs.filter(j=>j.channel==='email'&&['sent','answered'].includes(j.status)).length});

// Test contacts are supplied only by the organization-scoped follow-up RPC.
export function withTestVendor(vendors, fixture){
 if(!fixture||fixture.key!=='__followup_test_kabil__'||fixture.is_test!==true)return vendors;
 return [{key:fixture.key,name:fixture.name,phone:fixture.phone,email:fixture.email,verified:true,isTest:true,orders:[{number:'TEST-FOLLOWUP-001',status:'TEST ONLY'}]},...vendors.filter(v=>v.key!==fixture.key)];
}

export const visibleJobs=jobs=>jobs.filter(j=>!j.deleted_at);
export const canDeleteJob=j=>!j.deleted_at&&['awaiting_configuration','queued','answered','no_answer','sent','failed','cancelled'].includes(j.status);
