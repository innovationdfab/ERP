import {createClient} from 'npm:@supabase/supabase-js@2.119.2';
import {mailId,parseZohoJson,mailPlainText,normalizeMail} from './mail-utils.js';
const env=(name:string)=>Deno.env.get(name)||'';
const origins=(env('ERP_ALLOWED_ORIGINS')||'https://erp-lyart-beta.vercel.app,http://localhost:5173').split(',').map(s=>s.trim());
const regions=new Set(['com','in','eu','com.au','jp','ca','com.cn','sa']);
const settingNames=['ZOHO_ENQUIRY_ORG_ID','ZOHO_ENQUIRY_ACCOUNT_ID','ZOHO_ENQUIRY_FOLDER_ID','ZOHO_ENQUIRY_CLIENT_ID','ZOHO_ENQUIRY_CLIENT_SECRET','ZOHO_ENQUIRY_REFRESH_TOKEN','ZOHO_ENQUIRY_REGION'];
let token='',expires=0,refreshing:Promise<string>|null=null;
async function oauth(region:string){
 if(token&&Date.now()<expires)return token;
 if(refreshing)return refreshing;
 refreshing=(async()=>{
  const response=await fetch(`https://accounts.zoho.${region}/oauth/v2/token`,{method:'POST',body:new URLSearchParams({grant_type:'refresh_token',client_id:env('ZOHO_ENQUIRY_CLIENT_ID'),client_secret:env('ZOHO_ENQUIRY_CLIENT_SECRET'),refresh_token:env('ZOHO_ENQUIRY_REFRESH_TOKEN')}),signal:AbortSignal.timeout(10000)});
  const data=await response.json();if(!response.ok||typeof data.access_token!=='string')throw new Error('The enquiry mailbox authorization could not be renewed.');
  token=data.access_token;expires=Date.now()+Math.max(0,Math.min(Number(data.expires_in)||3600,3600)-120)*1000;return token;
 })();try{return await refreshing;}finally{refreshing=null;}
}
async function zoho(region:string,path:string){
 for(let attempt=0;attempt<2;attempt++){
  const auth=await oauth(region);
  const response=await fetch(`https://mail.zoho.${region}/api${path}`,{headers:{Authorization:`Zoho-oauthtoken ${auth}`,Accept:'application/json'},signal:AbortSignal.timeout(12000)});
  if(response.status===401&&!attempt){token='';expires=0;continue;}
  if(response.status===429)throw new Error('The enquiry mailbox is rate-limited. Try again shortly.');
  if(!response.ok)throw new Error('Zoho could not retrieve this enquiry email. Check the folder access and retry.');
  const raw=await response.text();if(raw.length>2000000)throw new Error('This email is too large for the review screen. Open it in Zoho Mail.');
  const data=parseZohoJson(raw);if(Number(data.status?.code)!==200)throw new Error('Zoho returned an unsuccessful enquiry response.');return data.data;
 }
 throw new Error('The enquiry mailbox authorization has expired.');
}
Deno.serve(async request=>{
 const origin=request.headers.get('Origin')||'';
 const headers={'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin',...(origins.includes(origin)?{'Access-Control-Allow-Origin':origin}:{}),'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS'};
 const reply=(status:number,body:unknown)=>new Response(JSON.stringify(body),{status,headers});
 if(origin&&!origins.includes(origin))return reply(403,{error:'Origin not allowed.'});
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(request.method!=='POST')return reply(405,{error:'POST required.'});
 const jwt=request.headers.get('Authorization')||'';
 if(!jwt.startsWith('Bearer ')||!env('SUPABASE_URL')||!env('SUPABASE_ANON_KEY'))return reply(401,{error:'ERP sign-in required.'});
 try{
  const caller=createClient(env('SUPABASE_URL'),env('SUPABASE_ANON_KEY'),{global:{headers:{Authorization:jwt}},auth:{persistSession:false}});
  const {data:auth,error:authError}=await caller.auth.getUser();if(authError||!auth.user)return reply(401,{error:'Sign in again.'});
  const [{data:org,error:orgError},{data:view},{data:create}]=await Promise.all([caller.rpc('erp_current_org_id'),caller.rpc('erp_admin_can_page',{p_page:'Sales Enquiries',p_action:'view'}),caller.rpc('erp_admin_can_page',{p_page:'Sales Enquiries',p_action:'create'})]);
  if(orgError||!org||view!==true||create!==true)return reply(403,{error:'Sales Enquiry view and create permissions are required.'});
  const missing=settingNames.filter(name=>!env(name));
  const account=mailId(env('ZOHO_ENQUIRY_ACCOUNT_ID')),folder=mailId(env('ZOHO_ENQUIRY_FOLDER_ID')),region=env('ZOHO_ENQUIRY_REGION');
  if(missing.length||!account||!folder||!regions.has(region))return reply(503,{error:'Enquiry mailbox setup is required. Ask your ERP administrator to configure the read-only Zoho enquiry folder.'});
  if(String(org)!==env('ZOHO_ENQUIRY_ORG_ID'))return reply(403,{error:'This enquiry mailbox is not configured for your organization.'});
  let body;try{body=await request.json();}catch{return reply(400,{error:'Invalid request.'});}
  const base=`/accounts/${account}`;
  if(body.action==='list'){
   const page=Number(body.page??1);if(!Number.isInteger(page)||page<1||page>500)return reply(400,{error:'Invalid inbox page.'});
   const size=20;const query=new URLSearchParams({folderId:folder,start:String((page-1)*size+1),limit:String(size),sortBy:'date',sortorder:'false',includesent:'false'});
   const data=await zoho(region,`${base}/messages/view?${query}`);if(!Array.isArray(data))throw new Error('Invalid mailbox list response.');
   return reply(200,{messages:data.map(row=>normalizeMail(row,account,folder)).filter(Boolean),hasMore:data.length===size,page});
  }
  if(body.action==='detail'){
   const id=typeof body.id==='string'?mailId(body.id):'';if(!id)return reply(400,{error:'Invalid email identifier.'});
   const path=`${base}/folders/${folder}/messages/${id}`;
   const details=await zoho(region,`${path}/details`);const mail=normalizeMail(details,account,folder);
   if(!mail||mail.id!==id)return reply(404,{error:'Email is not in the configured enquiry folder.'});
   const content=await zoho(region,`${path}/content`);if(mailId(content?.messageId)!==id||typeof content.content!=='string')throw new Error('Invalid mailbox message response.');
   let attachments:unknown[]=[];let attachmentWarning='';
   if(mail.hasAttachment){try{const info=await zoho(region,`${path}/attachmentinfo`);const rows=Array.isArray(info)?info:info?.attachments||[];attachments=rows.slice(0,30).map((item:Record<string,unknown>)=>({name:mailPlainText(item.attachmentName||item.fileName||item.name,180),size:String(item.attachmentSize||item.size||'')})).filter((a:{name:string})=>a.name);}catch{attachmentWarning='Attachment names could not be retrieved. Check the original email.';}}
   return reply(200,{...mail,body:mailPlainText(content.content),attachments,attachmentWarning});
  }
  return reply(400,{error:'Unknown enquiry mailbox action.'});
 }catch(error){return reply(502,{error:error instanceof Error&&/^(The enquiry|Zoho|Invalid mailbox|This email)/.test(error.message)?error.message:'Enquiry mailbox could not be reached. Retry from this page. No ERP document was saved.'});}
});
