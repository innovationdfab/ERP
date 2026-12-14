import {canonicalErpPage,defaultReportSettings,mergeReportSettings} from './report-catalog.js';
import {routeOperationsIssue,routeApprovalIssue,bomMasterIssue} from './engineering-master-readiness.js';
import {DateInput} from './date-input.jsx';
import {visibleRows,isVisibleRecord,configureTestVisibility,loadTestRecordFlags,isVisibleSearchHit,visibleReportRows} from './test-record-isolation.js';
import {OperationFeedback} from './operation-feedback.jsx';
import {matchesSearch,withinDateRange,dateRangeIssue,reportParameterMatches} from './filter-rules.js';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { showNotice as alert, askConfirmation as confirm, InAppDialogHost } from './in-app-dialog.jsx';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import {
  Archive, Bell, Boxes, Briefcase, Building, Building2, CalendarDays, CheckCircle2,
  ChevronDown, ChevronRight, ArrowLeft, CircleSlash, ClipboardList, Clock3, Cog, CreditCard,
  Database, FileSpreadsheet, FileText, Filter, Folder, Grid3X3, Layers3, List,
  LogOut, Mail, Menu, Package, PencilLine, Plus, RefreshCw, ReceiptText, Route,
  Ruler, Search, Settings, ShoppingCart, SlidersHorizontal, Tags, ThumbsDown,
  Upload, UserCircle2, Users, WalletCards, Wrench, X, ArrowRight, Factory,
  Truck, BadgeCheck, Boxes as StockIcon, Send, IndianRupee, Activity, ShieldCheck,
  Eye, EyeOff, Save, Trash2, BarChart3, Gauge, AlertTriangle, CircleDollarSign, Command,
  PanelLeftClose, PanelLeftOpen, HelpCircle, MoreHorizontal, ExternalLink, Sparkles, Zap, GitBranch,
  XCircle, Check, Keyboard, ArrowUpRight, TrendingUp, TrendingDown, MonitorCog
} from 'lucide-react';
import logo from './assets/dfab-logo.png';
import './styles.css';
import './ui-refinements.css';
import './sap-enterprise.css';
import './premium-forms.css';
import { PremiumUploadField, PremiumImportPage, FormSectionHeading, FormDialogBackdrop } from './premium-forms.jsx';
import { todayISO, isoDate, displayDate, readStored, writeStored, fieldType, validateFields, parseCsv, csvCell, validateBackup, readAttachment } from './erp-utils.js';
import { signInWithPassword, signOut, getAuthUser, invokeFunction, renewCurrentSession, changeAuthPassword, setInvitedAuthPassword, requestPasswordVerification, rpc } from './backend/supabase-rest.js';
import { requiresInitialPasswordChange, initialPasswordIssue } from './login-policy.js';
import { loginFailureMessage } from './login-failure.js';
import './login-initial.css';
import './login-enhancements.css';
import { LoginWelding } from './login-welding.jsx';
import AdminControl from './admin-control.jsx';
import AdminPreview from './admin-preview.jsx';
import {canUseLocalAdminPreview} from './admin-preview-policy.js';
import './admin-preview.css';
import { setAdminToken, loadMyAccess, loadWorkflowRuntime, loadWorkspaceActivity, loadWorkspaceTransactions } from './admin-api.js';
import { canAccess as canAdminAccess } from './admin-permissions.js';
import { restorePreviousErpDataOnce, getRestoredDataStatus } from './restored-seed-data.js';
import { initializeCloudStore, setCloudAccessToken, readCloudValue, exportCloudSnapshot, flushCloudWrites, resetCloudWriteErrors, writeCloudValueConfirmed, writeCloudBatchConfirmed, restoreCloudSectionsConfirmed } from './backend/cloud-store.js';
import { findRecord, recordToObject, validateConnectedRecord, resolveWorkflowContext, validateProductionProgress, receiptPostingStatus, canRejectProductionDocument, nextProductionStatus } from './workflow-integrity.js';
import { describeDocument, documentReportRows, fetchConflict, hasDocumentValue, invoiceColumns } from './document-data.js';
import { referenceFetchValues, dispatchInvoiceSource, referenceSelectionConflict, sourceProvenance, verifyDispatchInvoice, activeSource } from './document-fetch.js';
import { calculateInvoice } from './invoice-calculations.js';
import { InvoiceProducts, InvoiceCharges, InvoiceExpenses } from './invoice-line-editor.jsx';
import { imantraTransactions, imantraForwardStatuses, imantraReportDefinitions, imantraReportRows, validateImantraDocument, imantraReferenceSource, imantraForwardPrefill } from './imantra-integration.js';
import {ProcessWorkspace,ProcessHub,ProcessPayments} from './process-workspace.jsx';
import {ProcessPrintPage} from './process-print.jsx';
import {schemas as processSchemas,newLine,optionsFor,inputType,SOP_FLOWS,FLOW_LABELS,QUALITY_MODULES,nextStages} from './process-schema.js';
import {processDocuments,requestProcessOpen,requestAssistantDraft,freshDocument} from './process-store.js';
import {documentAmounts} from './process-rules.js';
import {resolveLineHsn,selectProductLine,fetchSourceTypes} from './process-fetch.js';
import {partyMasterOptions} from './party-master.js';
import {prepareAssistantDraft,assistantDraftFieldAllowed} from './erp-assistant-draft.js';
import './process-workspace.css';
import {isRangedStockReport,postedStockMovements,stockBalances,stockMovementSources,stockReportRows,validateStockChange} from './imantra-stock.js';
import {configuredSourceValue} from './admin-lineage.js';

import { priceStorageKey, readPriceRecords, validatePrice } from './price-records.js';
import { actualEntryFields, referenceForms, referenceDefaults, transactionHeader, referenceInputType, referenceOptions, invoiceHeaderKeys, detailsFromRow, rowStatus, rowMatchesColumns, applyReferenceFetch } from './reference-forms.js';
import { extensionPages } from './erp-extensions.js';
import { ErpExtensions } from './erp-extensions.jsx';
import { ReferenceField, ReferenceAttachments, ReferenceFetch, TransactionEditor, TransactionValues } from './reference-form-controls.jsx';
import './print-layout.css';
import './screen-readability.css';
import {usePendingInbox,PendingTaskButton,PendingTaskDrawer} from './pending-task-inbox.jsx';
import {pendingTaskKey} from './pending-task-model.js';
import {NotificationCentre} from './notification-centre.jsx';
import {EnquiryMailPage} from './enquiry-mail.jsx';
import {ErpAssistant} from './erp-assistant.jsx';
import {buildAssistantKnowledge} from './erp-assistant-knowledge.js';
import {dateBounds,masterSource} from './erp-assistant-model.js';
import {pendingAssignments} from './pending-task-model.js';
import {VendorFollowupPage} from './vendor-followup.jsx';
import {FOLLOWUP_PAGE,canFollowup} from './vendor-followup-model.js';
import {canReviewEnquiryMail,ENQUIRY_MAIL_PAGE} from './enquiry-mail-model.js';
import {refreshCloudStoreForTask} from './backend/cloud-store.js';

const groups = [];

const uniqueText = values => [...new Set(values.flatMap(value => Array.isArray(value) ? value : [value]).map(value => String(value ?? '').trim()).filter(value => value && value !== '-'))];
const cloudSection = key => readCloudValue(key,undefined);
const arrayRows = key => { const value=cloudSection(key); return Array.isArray(value) ? visibleRows(key,value) : []; };
const objectRows = key => { const value=cloudSection(key); return value && typeof value==='object' && !Array.isArray(value) ? value : {}; };
const valuesAt = (key,indexes=[0]) => arrayRows(key).flatMap(row => Array.isArray(row) ? indexes.map(index=>row[index]) : []);

function databaseSuggestions(label=''){
  const name=String(label).replaceAll('*','').trim().toLowerCase();
  let values=[];
  const products=arrayRows('dfab-erp-products-v3');
  const customers=arrayRows('dfab-erp-customers-v2');
  const vendors=arrayRows('dfab-erp-vendors-v2');
  const productDetails=objectRows('dfab-erp-products-details-v1');
  if(/product code|item code|raw material code/.test(name)) values.push(...products.map(r=>r?.[0]));
  else if(/product|item|material|raw material/.test(name)) values.push(...products.flatMap(r=>[r?.[0],r?.[1]]));
  if(name==='prospect') values.push(...valuesAt('dfab-erp-prospects-v2',[0,1]),...customers.flatMap(r=>[r?.[0],r?.[1]]));
  if(name==='kind attention') values.push(...arrayRows('dfab-live-kind-attention').map(r=>r?.name));
  if(/customer|consignee|party/.test(name)) values.push(...customers.flatMap(r=>[r?.[0],r?.[1]]));
  if(/vendor|supplier/.test(name)) values.push(...vendors.flatMap(r=>[r?.[0],r?.[1]]));
  if(/account/.test(name)) values.push(...customers.flatMap(r=>[r?.[0],r?.[1]]),...vendors.flatMap(r=>[r?.[0],r?.[1]]));
  if(/group/.test(name)) values.push(...arrayRows('dfab-erp-product-groups-v2').map(r=>typeof r==='string'?r:r?.name),...products.map(r=>r?.[3]));
  if(/uom|unit/.test(name)) values.push(...valuesAt('dfab-erp-uoms',[0,1]),...valuesAt('dfab-erp-UOM',[0,1,2]),...products.map(r=>r?.[4]));
  if(/type/.test(name)&&/product/.test(name)) values.push(...valuesAt('dfab-erp-product-types',[0]),...valuesAt('dfab-erp-Types',[0,1]),...products.map(r=>r?.[2]));
  if(/category/.test(name)) values.push(...valuesAt('dfab-erp-product-categories',[0,1]),...valuesAt('dfab-erp-Categories',[0,1]));
  if(/hsn/.test(name)) values.push(...valuesAt('dfab-erp-hsn-master',[0]),...valuesAt('dfab-erp-HSN Master',[0]));
  if(/process|operation/.test(name)) values.push(...valuesAt('dfab-erp-Process Master',[0,1]), ...arrayRows('dfab-live-process').flatMap(r=>[r.code,r.description]));
  if(/machine|work ?center/.test(name)) values.push(...valuesAt('dfab-erp-WorkCenter/Machine Master',[0,1]), ...arrayRows('dfab-live-workcenters').flatMap(r=>[r.code,r.description]), ...arrayRows('dfab-live-machines').flatMap(r=>[r.code,r.description]));
  if(/department/.test(name)) values.push(...arrayRows('dfab-live-departments').map(r=>typeof r==='string'?r:r?.name),...valuesAt('dfab-erp-Department Master',[0,1]));
  if(/user|employee|owner|inspector|requested by|approved by|assigned by|reviewed by|calibrated by/.test(name)) values.push(...valuesAt('dfab-erp-Users',[0,1]),...arrayRows('dfab-live-department-users').flatMap(r=>r&&typeof r==='object'?[r.username]:[]));
  if(/work order|wo no/.test(name)) values.push(...valuesAt('dfab-erp-Work Order',[0]));
  if(/sales order|so no/.test(name)) values.push(...valuesAt('dfab-erp-Sales Orders',[0]));
  if(/purchase order|po no/.test(name)) values.push(...valuesAt('dfab-erp-Purchase Orders',[0]));
  if(/indent no|purchase indent/.test(name)) values.push(...valuesAt('dfab-erp-Purchase Indents',[0]));
  if(/grn/.test(name)) values.push(...valuesAt('dfab-erp-GRN',[0]));
  if(/output no/.test(name)) values.push(...valuesAt('dfab-erp-Production Output',[0]));
  if(/issue dc/.test(name)) values.push(...valuesAt('dfab-erp-Outsource Issue DC',[0]));
  if(/material request|request no/.test(name)) values.push(...valuesAt('dfab-erp-Material Request',[0]));
  if(/material issue|issue no/.test(name)) values.push(...valuesAt('dfab-erp-Material Issue',[0]));
  if(/inward no/.test(name)) values.push(...valuesAt('dfab-erp-Job Work Inward',[0]));
  if(/^qc no$|inspection no/.test(name)) values.push(...valuesAt('dfab-erp-Inward QC',[0]),...valuesAt('dfab-erp-Outward QC',[0]));
  if(/^dc no$|delivery challan/.test(name)) values.push(...valuesAt('dfab-erp-Delivery Challan',[0]));
  if(/enquiry/.test(name)) values.push(...valuesAt('dfab-erp-Sales Enquiries',[0]));
  if(/quotation/.test(name)) values.push(...valuesAt('dfab-erp-Sales Quotations',[0]));
  if(/purchase invoice|vendor invoice/.test(name)) values.push(...valuesAt('dfab-erp-Purchase',[0]));
  else if(/sales invoice|customer invoice|^invoice$|invoice no/.test(name)) values.push(...arrayRows('dfab-erp-sales-invoices-v2').map(r=>r?.[1]));
  if(/transaction number|transaction record|reference no|reference$/.test(name)) ['Sales Enquiries','Sales Quotations','Sales Orders','Purchase Orders','GRN','Work Order','Material Request','Material Issue','Route Cards','Production Output','Delivery Challan','Vendor Payments','Customer Payments'].forEach(module=>values.push(...valuesAt(`dfab-erp-${module}`,[0])));
  if(/bom/.test(name)) values.push(...valuesAt('dfab-erp-production-bom-v2',[0]));
  if(/route card|linked route/.test(name)) values.push(...valuesAt('dfab-erp-route-card-v2',[0]));
  // Additional operation references are sourced only from the matching saved document type.
  if(imantraReferenceSource[Object.keys(imantraReferenceSource).find(key=>key.toLowerCase()===name)]) {
    const refKey=Object.keys(imantraReferenceSource).find(key=>key.toLowerCase()===name);
    values.push(...valuesAt(`dfab-erp-${imantraReferenceSource[refKey]}`,[0]));
  }
  if(/^project no$/.test(name))values.push(...valuesAt('dfab-erp-Project Planning',[0]));
  if(/^reserve no$/.test(name))values.push(...valuesAt('dfab-erp-Material Reserve',[0]));
  if(/^schedule no$/.test(name))values.push(...valuesAt('dfab-erp-Production Schedule',[0]),...valuesAt('dfab-erp-Dispatch Schedule',[0]));
  if(/location|store/.test(name)) values.push(...Object.values(productDetails).flatMap(d=>d?.location?[d.location]:[]));
  return uniqueText(values).slice(0,250);
}

function productFromDatabase(value=''){
  const term=String(value).trim().toLowerCase();
  return arrayRows('dfab-erp-products-v3').find(r=>String(r?.[0]||'').toLowerCase()===term||String(r?.[1]||'').toLowerCase()===term);
}

function findCloudRow(key,value,indexes=[0]){
  const term=String(value??'').trim().toLowerCase();
  if(!term)return null;
  return arrayRows(key).find(row=>Array.isArray(row)&&indexes.some(index=>String(row?.[index]??'').trim().toLowerCase()===term))||null;
}

function referenceAutofill(label,value){
  const name=String(label).replaceAll('*','').trim().toLowerCase();
  let row=null,data={};
  if(/enquiry/.test(name)){
    row=findCloudRow('dfab-erp-Sales Enquiries',value);if(row)data={Customer:row[1],Product:row[2],Item:row[2],Qty:row[3],'Expected Delivery':row[4]};
  }else if(/quotation no/.test(name)){
    row=findCloudRow('dfab-erp-Sales Quotations',value);if(row)data={Customer:row[1],Enquiry:row[2],Amount:row[3]};
  }else if(/sales order|so no/.test(name)){
    row=findCloudRow('dfab-erp-Sales Orders',value);if(row)data={Customer:row[1],Product:row[3],Item:row[3],Qty:row[4],Delivery:row[5]};
  }else if(/work order|wo no/.test(name)){
    row=findCloudRow('dfab-erp-Work Order',value);if(row)data={'SO No':row[1],Product:row[2],Item:row[2],Material:row[2],Qty:row[3],Machine:row[4]};
  }else if(/purchase order|po no/.test(name)){
    row=findCloudRow('dfab-erp-Purchase Orders',value);if(row)data={Vendor:row[1],'PO Date':row[2],Amount:row[3],'Delivery Date':row[4]};
  }else if(/grn no|^grn$/.test(name)){
    row=findCloudRow('dfab-erp-GRN',value);if(row)data={'PO No':row[1],Vendor:row[2],Item:row[3],Product:row[3],Qty:row[4],'Received Qty':row[4]};
  }else if(/output no/.test(name)){
    row=findCloudRow('dfab-erp-Production Output',value);if(row)data={'WO No':row[1],Product:row[2],Item:row[2],Qty:row[3],'Good Qty':row[3]};
  }else if(/issue dc/.test(name)){
    row=findCloudRow('dfab-erp-Outsource Issue DC',value);if(row)data={Vendor:row[1],'Work Order':row[2],Process:row[3],Qty:row[4]};
  }else if(/inward no/.test(name)){
    row=findCloudRow('dfab-erp-Job Work Inward',value);if(row)data={Customer:row[1],Product:row[3],Material:row[3],Qty:row[4]};
  }else if(/purchase invoice/.test(name)){
    row=findCloudRow('dfab-erp-Purchase',value);if(row)data={Vendor:row[1],'PO No':row[2],Amount:row[4]};
  }else if(/invoice/.test(name)){
    row=findCloudRow('dfab-erp-sales-invoices-v2',value,[1]);if(row)data={Customer:row[3],Amount:row[7]};
  }
  const product=productFromDatabase(value);
  if(product)data={...data,'Product Code':product[0],Product:product[1]||product[0],Item:product[1]||product[0],Material:product[1]||product[0],UOM:product[4],Group:product[3],'Product Group':product[3]};
  return Object.fromEntries(Object.entries(data).filter(([,item])=>item!==undefined&&item!==null&&String(item).trim()!==''));
}

function DatabaseSuggestInput({label,value,onChange,type='text',placeholder='',min,step,max,required=false,className='',onResolved,disableSuggestions=false,ariaLabel,disabled=false}){
  const suggestions=!disableSuggestions&&(type==='text'||type==='email')?databaseSuggestions(label):[];
  const listId=React.useId();
  const resolve=e=>{onChange(e);if(onResolved){const product=productFromDatabase(e.target.value);onResolved(e.target.value,product)}};
  return <><input className={className} aria-label={ariaLabel||label} disabled={disabled} required={required} list={suggestions.length?listId:undefined} type={type} value={value??''} placeholder={placeholder} min={min} max={max} step={step} onInput={type==='date'?resolve:undefined} onChange={resolve}/>{suggestions.length>0&&<datalist id={listId}>{suggestions.map(option=><option key={option} value={option}/>)}</datalist>}</>;
}

function searchCloudRecords(query){
 const term=String(query||'').trim().toLocaleLowerCase();if(term.length<2)return [];
 const snapshot=exportCloudSnapshot(),result=[],seen=new Set();
 const add=(type,page,reference,title,details)=>{if(!page||!reference)return;const key=`${type}|${page}|${reference}`;if(seen.has(key))return;seen.add(key);result.push({type,page,reference:String(reference),title:String(title||reference),details:String(details||'')});};
 const masters={'dfab-erp-customers-v2':['Parties','Customers'],'dfab-erp-vendors-v2':['Parties','Vendors'],'dfab-erp-prospects-v2':['Parties','Prospects'],'dfab-erp-products-v3':['Products','Products']};
 for(const [key,[type,page]] of Object.entries(masters))for(const row of visibleRows(key,snapshot[key]||[])){if(!Array.isArray(row))continue;const content=row.map(x=>String(x??'')).join(' ');if(content.toLocaleLowerCase().includes(term))add(type,page,row[0],`${row[0]} · ${row[1]||''}`,content);}
 for(const [key,data]of Object.entries(snapshot)){
  if(!key.startsWith('dfab-process-')||!data||Array.isArray(data)||typeof data!=='object')continue;
  const page=key.slice('dfab-process-'.length);
  for(const doc of Object.values(data)){
   if(!doc?.number||!isVisibleRecord(key,doc))continue;
   const content=[doc.number,doc.party,...(doc.lines||[]).flatMap(l=>[l.code,l.description,l.drawing]),...Object.values(doc.header||{})].join(' ');
   if(content.toLocaleLowerCase().includes(term))add('Documents',page,doc.number,`${doc.number} · ${doc.party||page}`,content);
  }
 }
 return result.slice(0,100);
}

function collectDatabaseNotifications(){
  const snapshot=exportCloudSnapshot();const result=[];const seen=new Set();
  const push=(module,reference,status,page=module)=>{const key=`${module}|${reference}|${status}`;if(seen.has(key))return;seen.add(key);result.push({module,reference:String(reference||'Record'),status:String(status||'Pending'),page})};
  for(const [key,value] of Object.entries(snapshot)){
    if(!Array.isArray(value)||!key.startsWith('dfab-'))continue;
    const pageMap={'dfab-erp-products-v3':'Products','dfab-erp-customers-v2':'Customers','dfab-erp-vendors-v2':'Vendors','dfab-erp-production-bom-v2':'Production BOM','dfab-erp-route-card-v2':'Route Card','dfab-live-instruments':'Instrument Master','dfab-live-daily-tasks':'Daily Task Master'};const module=pageMap[key]||key.replace(/^dfab-(?:erp|live)-/,'').replace(/-v\d+$/,'').replaceAll('-',' ');
    for(const row of value){
      if(!Array.isArray(row)||!row.length)continue;
      if(!isVisibleRecord(key,row))continue;
      const status=String(rowStatus(row)||'').toUpperCase();
      if(/APPROVAL PENDING|PENDING APPROVAL|REJECTED|QC PENDING|CALIBRATION DUE/.test(status))push(module,row[0]||row[1],rowStatus(row),module);
    }
  }
  const approvals=arrayRows('dfab-erp-Pending Approvals');
  approvals.forEach(row=>{if(Array.isArray(row)&&String(row.at(-1)||'').toLowerCase()==='pending')push(row[0]||'Pending Approvals',row[1]||row[0],row.at(-1),'Pending Approvals')});
  return result.slice(0,50);
}

const menuTree = [
  { label:'Masters', icon:Grid3X3, children:[
    { label:'Products', icon:Package, children:[
      ['HSN Master',Tags],['List',List],['Groups',Layers3],['UOM',Ruler],['Seal Uploads',Upload],
      ['Production BOM',ClipboardList],['Route Card',Route],['Types',Boxes],['Categories',Folder]
    ]},
    { label:'Accounts', icon:CreditCard, children:[['Vendors',Building2],['Customers',Users],['Prospects',Users]] },
    { label:'Production Masters', icon:Package, children:[['Process Master',FileText],['WorkCenter/Machine Master',FileText]] },
    { label:'Other Masters', icon:ClipboardList, children:[
      ['Instrument Master',Wrench],['Department Master',Building],['Quality Master',CheckCircle2],['Daily Task Master',SlidersHorizontal],
      ['Asset Allocation',Briefcase],['Kind Attention',Clock3],['Remark Master',Wrench],['General Task',Briefcase],
      ['Process Price List',Cog],['Vendor Price List',CreditCard],['Customer Price List',WalletCards]
    ]}
  ]},
  { label:'Transactions', icon:FileText, children:[
    { label:'Purchase', icon:FileText, children:[
      ['Purchase Orders',CreditCard],['Vendor Price List',CreditCard],['Purchase Indents',CreditCard],['Customer Price List',CreditCard],
      ['Indent To Order',CreditCard],['GRN',CreditCard],['Purchase',CreditCard],['Tally Link - Purchase',FileSpreadsheet]
    ]},
    { label:'Marketing', icon:FileText, children:[['CRM Pipeline',Activity],['Sales Enquiries',FileText],['Sales Quotations',FileText],['Sales Orders',FileText]] },
    { label:'Sales', icon:FileText, children:[['Sales Invoice',FileText],['Delivery Challan',FileText],['Tally Link - Sales',FileText],['Sales Return',FileText],['Proforma Invoice',FileText],['Credit Note',FileText]] },
    { label:'Stores', icon:Menu, children:[['Material Issue',ReceiptText],['Scrap Entry',ReceiptText],['Opening Stock',ReceiptText],['Excess Stock',ReceiptText],['Shortage Stock',ReceiptText],['Production Output',ReceiptText]] },
    { label:'Quality Control', icon:FileText, children:[['Inward QC',ReceiptText],['Outward QC',ReceiptText],['Inward Quality Rejection',ReceiptText],['Inward Quality',ReceiptText]] },
    { label:'Production Transactions', icon:ReceiptText, children:[['Work Order',ReceiptText],['Outsource Issue DC',ReceiptText],['Job Work Inward',ReceiptText],['Job Work Return DC',ReceiptText],['Outsource Receipt',ReceiptText],['Material Request',ReceiptText],['Route Cards',ReceiptText],['Rejection Note',ReceiptText]] },
    { label:'Approvals', icon:Menu, children:[['Pending Approvals',Menu]] },
    { label:'Payments', icon:WalletCards, children:[['Vendor Payments',WalletCards],['Customer Payments',WalletCards]] },
    { label:'Planning', icon:CalendarDays, children:[['Procurement Planning',CalendarDays],['Procurement Schedule',CalendarDays],['Production Schedule',CalendarDays],['Dispatch Schedule',Truck],['Project Planning',CalendarDays]] },
    { label:'Warehouse & QC', icon:Package, children:[['Pick Slip',ClipboardList],['Put Away',Package],['In-process QC',CheckCircle2],['Job Work QC',CheckCircle2]] },
    { label:'Additional Operations', icon:Factory, children:[['Import Purchase',FileText],['BOM-Based Work Order',Factory],['Input to Production',Package],['Stage Consumption',Package],['Stage Receipt',Package],['Excess Issue',Package],['Return to Store',Package],['Dispatch Intimation',Truck],['Material Reserve',ClipboardList],['Material Unreserved',ClipboardList],['Stock Adjustment',Package],['Job Order',FileText],['Jobwork Material Issue',Package],['Jobwork Material Receipt',Package],['Service Invoice',FileText],['Terminate Order',FileText],['Project Order',Factory],['Delivery Channel',Truck],['Purchase Return',Truck]] }
  ]},
  { label:'Reports', icon:FileText, children:[
    { label:'Stores Reports', icon:FileText, children:[['Regular Stock List',FileText],['Jobwork Inward Register',FileText],['Work Order Register',FileText],['Stock Ledger',FileText],['Stock Report',FileText],['Groupwise Stock Report',FileText]] },
    { label:'Master Reports', icon:FileText, children:[['Vendor Master List',FileText],['Vendor Payment History',FileText],['Customer Master List',FileText],['Product Rack List',FileText],{label:'Vendor Price List',page:'Vendor Price List Report',icon:FileText},['User Daily Task List',FileText],['Time Tracker',FileText]] },
    { label:'Purchase Reports', icon:FileText, children:[['Purchase Order Register',FileText],['Pending Purchase Indent for order',FileText],['Pending Purchase Indent For GR',FileText],['GRN Register',FileText],['Inward QC Register',FileText],['User Wise Transactions List',FileText],['Pending Purchase Order to GRN',FileText],['Pending Payables',FileText],['Purchase Invoice Register',FileText],['Purchase Invoice Itemwise Register',FileText]] },
    { label:'Sales Reports', icon:FileText, children:[['Sales Register',FileText],['Enquiry Register',FileText],['Sales Order Register',FileText],['Sales Register Headerwise',FileText],['Sales Quotation Register',FileText],['Sales Order Created & Closed',FileText],['Sales Quotation Register Headerwise',FileText],['Sales Order Created & Closed Headerwise',FileText],['Credit Note Register',FileText],['Proforma Invoice Register',FileText],['Pending Sales Order for Work Order',FileText],['Pending Sales Order for Invoice',FileText],['Pending Enquiry For QUotation',FileText],['Pending Receivables',FileText],['DC Register Headerwise',FileText],['DC Register',FileText]] },
    { label:'Production Reports', icon:FileText, children:[['Pending Work Order for Production Output',FileText],['Pending Outsource DC to Receipt',FileText],['Outsource DC Register Headerwise',FileText],['Outsource DC Register',FileText],['Outsource DC Register Created to Closed',FileText],['Outsource Receipt Register',FileText],['Rejection Note Register',FileText]] },
    { label:'Quality Reports', icon:FileText, children:[['Pending Jobwork Inward for Quality',FileText]] },
    { label:'i-MANTRA Control Reports', icon:BarChart3, children:Object.keys(imantraReportDefinitions).map(name=>[name,FileText]) }
  ]},
  { label:'Features', icon:Zap, children:[['Enquiry Mail',Mail],['Follow-up',Mail]] },
  { label:'ERP Extensions', icon:Sparkles, children:Object.keys(extensionPages).map(name=>[name,BarChart3]) },
  { label:'System', icon:Settings, children:[
    ['User Roles',CreditCard],
    { label:'Application', icon:Wrench, children:[['Modules',Grid3X3],['Masters',Package],['Transactions',FileText],{label:'Report Settings',page:'Reports',icon:FileText},['Menu',Menu]] },
    ['Database Backup',Database],
    { label:'User Administration', icon:Users, children:[['Users',Users]] }
  ]}
];

const pageAliases = { List:'Products', Groups:'Groups' };
const displayPageNames = { 'Vendor Price List Report':'Vendor Price List' };
const resolvePage = (name) => canonicalErpPage(pageAliases[name] || name);
const normalizeNode = (node) => Array.isArray(node) ? {label:node[0],icon:node[1],children:null,page:null} : node;

// UI-only sidebar accordion helpers. Page content and business flows remain untouched.
const menuStateForPath = (path='') => {
  if(!path)return {};
  const parts=path.split('/').filter(Boolean);const next={};
  for(let i=1;i<=parts.length;i++)next[parts.slice(0,i).join('/')]=true;
  return next;
};
const findMenuParentPath = (target,nodes=menuTree,parentPath='') => {
  const resolvedTarget=resolvePage(target);
  for(const raw of nodes){
    const node=normalizeNode(raw);const key=parentPath?`${parentPath}/${node.label}`:node.label;
    if(Array.isArray(node.children)){
      const found=findMenuParentPath(target,node.children,key);if(found!==null)return found;
    }else if(resolvePage(node.page||node.label)===resolvedTarget){return parentPath;}
  }
  return null;
};

const productCards = [
  {label:'All Products',value:'0',icon:List,tone:'tone-blue'},{label:'Active Products',value:'2101',icon:CheckCircle2,tone:'tone-green'},
  {label:'Approval Pending',value:'0',icon:Archive,tone:'tone-yellow'},{label:'Deactivated Products',value:'2',icon:CircleSlash,tone:'tone-navy'},
  {label:'Rejected Products',value:'15',icon:ThumbsDown,tone:'tone-red'},{label:'Products in Draft',value:'0',icon:PencilLine,tone:'tone-teal'}
];
const customerCards = [
  {label:'All Customers',value:'220',icon:List,tone:'tone-blue'},{label:'Active Customers',value:'220',icon:CheckCircle2,tone:'tone-green'},
  {label:'Approval Pending',value:'0',icon:Archive,tone:'tone-yellow'},{label:'Deactivated Customers',value:'0',icon:CircleSlash,tone:'tone-navy'},
  {label:'Rejected Customers',value:'0',icon:ThumbsDown,tone:'tone-red'},{label:'Customers in Draft',value:'0',icon:PencilLine,tone:'tone-teal'}
];
const vendorCards = [
  {label:'All Vendors',value:'422',icon:List,tone:'tone-blue'},{label:'Active Vendors',value:'420',icon:CheckCircle2,tone:'tone-green'},
  {label:'Approval Pending',value:'0',icon:Archive,tone:'tone-yellow'},{label:'Deactivated Vendors',value:'2',icon:CircleSlash,tone:'tone-navy'},
  {label:'Rejected Vendors',value:'0',icon:ThumbsDown,tone:'tone-red'},{label:'Vendors in Draft',value:'0',icon:PencilLine,tone:'tone-teal'}
];
const salesInvoiceCards = [
  {label:'Invoice [ALL]',value:'84',icon:List,tone:'tone-blue'},{label:'Invoice [APPROVED]',value:'84',icon:CheckCircle2,tone:'tone-green'},
  {label:'Invoice [APPROVAL PENDING]',value:'0',icon:Archive,tone:'tone-magenta'},{label:'Invoice [REJECTED]',value:'0',icon:ThumbsDown,tone:'tone-red'},
  {label:'Invoice [IN DRAFT]',value:'0',icon:PencilLine,tone:'tone-teal'},{label:'Total Value',value:'3,107,197.42',icon:Database,tone:'tone-slate',clickable:false}
];

const coreConfigs = {
  'HSN Master': {columns:['HSN Code','Description','GST %'],fields:['HSN Code','Description','GST %']},
  'UOM': {columns:['UOM Code','Unit Name','Symbol'],fields:['UOM Code','Unit Name','Symbol']},
  'Production BOM': {columns:['BOM No','Product','Revision','Status'],fields:['BOM No','Product','Revision'],statuses:['Draft','Approval Pending','Approved']},
  'Route Card': {columns:['Route No','Product','Process','Status'],fields:['Route No','Product','Process'],statuses:['Draft','Released','Closed']},
  'Types': {columns:['Type Code','Type Name','Description'],fields:['Type Code','Type Name','Description']},
  'Categories': {columns:['Category Code','Category Name','Description'],fields:['Category Code','Category Name','Description']},
  'Prospects': {columns:['Prospect','Contact','Source','Status'],fields:['Prospect','Contact','Source'],statuses:['New','Qualified','Customer','Lost']},
  'Process Master': {columns:['Process Code','Process Name','Department','Status'],fields:['Process Code','Process Name','Department'],statuses:['Active','Inactive']},
  'WorkCenter/Machine Master': {columns:['Machine Code','Machine / Work Center','Department','Hourly Rate','Status'],fields:['Machine Code','Machine / Work Center','Department','Hourly Rate'],statuses:['Available','Running','Maintenance']},
  'CRM Pipeline': {columns:['Lead','Customer','Value','Owner','Stage'],fields:['Lead','Customer','Value','Owner'],statuses:['New','Qualified','Quotation','Won','Lost'],next:'Sales Enquiries'},
  'Sales Enquiries': {columns:['Enquiry No','Customer','Product','Qty','Expected Delivery','Status'],fields:['Enquiry No','Customer','Product','Qty','Expected Delivery'],statuses:['New','Under Review','Quoted','Won','Lost'],next:'Sales Quotations'},
  'Sales Quotations': {columns:['Quotation No','Customer','Enquiry','Amount','Status'],fields:['Quotation No','Customer','Enquiry','Amount'],statuses:['Draft','Approval Pending','Approved','Sent','Accepted','Rejected'],next:'Sales Orders'},
  'Sales Orders': {columns:['SO No','Customer','Customer PO','Product','Qty','Delivery','Status'],fields:['SO No','Customer','Customer PO','Product','Qty','Delivery'],statuses:['Draft','Approved','Production Pending','Production Running','Ready to Dispatch','Completed'],next:'Work Order'},
  'Purchase Indents': {columns:['Indent No','Department','Item','Qty','Required Date','Status'],fields:['Indent No','Department','Item','Qty','Required Date'],statuses:['Draft','Approval Pending','Approved','Converted'],next:'Indent To Order'},
  'Indent To Order': {columns:['Indent No','Vendor','Item','Qty','Action Status'],fields:['Indent No','Vendor','Item','Qty'],statuses:['Open','PO Created'],next:'Purchase Orders'},
  'Purchase Orders': {columns:['PO No','Vendor','PO Date','Amount','Delivery Date','Status'],fields:['PO No','Vendor','PO Date','Amount','Delivery Date'],statuses:['Draft','Approval Pending','Approved','Sent','Partially Received','Received','Closed'],next:'GRN'},
  'GRN': {columns:['GRN No','PO No','Vendor','Item','Received Qty','QC Status'],fields:['GRN No','PO No','Vendor','Item','Received Qty'],statuses:['Awaiting QC','Accepted','Rejected'],next:'Inward QC'},
  'Inward QC': {columns:['QC No','GRN No','Item','Qty','Inspector','Status'],fields:['QC No','GRN No','Item','Qty','Inspector'],statuses:['Pending','Passed','Rejected'],next:'Purchase'},
  'Material Request': {columns:['Request No','Work Order','Item','Qty','Status'],fields:['Request No','Work Order','Item','Qty'],statuses:['Requested','Approved','Issued'],next:'Material Issue'},
  'Material Issue': {columns:['Issue No','Work Order','Item','Qty','Store','Status'],fields:['Issue No','Work Order','Item','Qty','Store'],statuses:['Draft','Issued','Returned'],next:'Route Cards'},
  'Work Order': {columns:['WO No','SO No','Product','Qty','Machine','Status'],fields:['WO No','SO No','Product','Qty','Machine'],statuses:['Planned','Released','Running','QC Pending','Completed'],next:'Material Request'},
  'Route Cards': {columns:['Route No','WO No','Operation','Machine','Completed Qty','Status'],fields:['Route No','WO No','Operation','Machine','Completed Qty'],statuses:['Pending','Running','Completed'],next:'Production Output'},
  'Production Output': {columns:['Output No','WO No','Product','Good Qty','Reject Qty','Status'],fields:['Output No','WO No','Product','Good Qty','Reject Qty'],statuses:['Draft','QC Pending','Accepted'],next:'Outward QC'},
  'Outward QC': {columns:['QC No','Output No','Product','Qty','Inspector','Status'],fields:['QC No','Output No','Product','Qty','Inspector'],statuses:['Pending','Passed','Rejected'],next:'Delivery Challan'},
  'Delivery Challan': {columns:['DC No','Customer','SO No','Product','Qty','Vehicle','Status'],fields:['DC No','Customer','SO No','Product','Qty','Vehicle'],statuses:['Draft','Approved','Dispatched','Delivered'],next:'Sales Invoice'},
  'Sales Return': {columns:['Return No','Invoice','Customer','Product','Qty','Decision'],fields:['Return No','Invoice','Customer','Product','Qty'],statuses:['Inspection','Repair','Replace','Credit Note','Closed'],next:'Credit Note'},
  'Vendor Payments': {columns:['Payment No','Vendor','Invoice','Date','Amount','Status'],fields:['Payment No','Vendor','Invoice','Date','Amount'],statuses:['Pending Approval','Approved','Paid']},
  'Customer Payments': {columns:['Receipt No','Customer','Invoice','Date','Amount','Status'],fields:['Receipt No','Customer','Invoice','Date','Amount'],statuses:['Pending','Part Paid','Settled']},
  'Pending Approvals': {columns:['Document','Reference No','Requested By','Amount','Status'],fields:['Document','Reference No','Requested By','Amount'],statuses:['Pending','Approved','Rejected']},
  'User Roles': {columns:['Role','Users','Description','Status'],fields:['Role','Users','Description'],statuses:['Active','Inactive']},
  'Users': {columns:['User','Employee','Role','Department','Status'],fields:['User','Employee','Role','Department'],statuses:['Active','Locked','Inactive']},
  'Role Permissions': {columns:['Role','Module','View','Create','Edit','Approve'],fields:['Role','Module','View','Create','Edit','Approve']},
  'Activity Log': {columns:['Time','User','Action','Reference','Module'],fields:['Time','User','Action','Reference','Module']}
  , 'Seal Uploads': {columns:['Seal No','Product','Drawing / Document','Uploaded By','Status'],fields:['Seal No','Product','Drawing / Document','Uploaded By'],statuses:['Draft','Verified','Approved']}
  , 'Instrument Master': {columns:['Instrument Code','Instrument Name','Range','Calibration Due','Status'],fields:['Instrument Code','Instrument Name','Range','Calibration Due'],statuses:['Active','Calibration Due','Inactive']}
  , 'Department Master': {columns:['Department Code','Department Name','Head','Cost Center','Status'],fields:['Department Code','Department Name','Head','Cost Center'],statuses:['Active','Inactive']}
  , 'Quality Master': {columns:['Plan Code','Quality Plan','Product Group','Revision','Status'],fields:['Plan Code','Quality Plan','Product Group','Revision'],statuses:['Draft','Approved','Inactive']}
  , 'Daily Task Master': {columns:['Task Code','Task','Department','Frequency','Status'],fields:['Task Code','Task','Department','Frequency'],statuses:['Active','Inactive']}
  , 'Asset Allocation': {columns:['Allocation No','Asset','Employee','Allocated Date','Status'],fields:['Allocation No','Asset','Employee','Allocated Date'],statuses:['Allocated','Returned','Maintenance']}
  , 'Kind Attention': {columns:['Code','Contact Person','Company','Designation','Status'],fields:['Code','Contact Person','Company','Designation'],statuses:['Active','Inactive']}
  , 'Remark Master': {columns:['Remark Code','Remark','Module','Status'],fields:['Remark Code','Remark','Module'],statuses:['Active','Inactive']}
  , 'General Task': {columns:['Task No','Task','Owner','Due Date','Status'],fields:['Task No','Task','Owner','Due Date'],statuses:['Open','In Progress','Completed']}
  , 'PO Number Details': {columns:['PO Number','Customer','PO Date','Value','Status'],fields:['PO Number','Customer','PO Date','Value'],statuses:['Open','Consumed','Closed']}
  , 'Process Price List': {columns:['Price Ref','Process','Vendor','Rate','Effective Date','Status'],fields:['Price Ref','Process','Vendor','Rate','Effective Date'],statuses:['Draft','Active','Expired']}
  , 'RM Inward and Outward': {columns:['Entry No','Raw Material','Inward Qty','Outward Qty','Balance','Date'],fields:['Entry No','Raw Material','Inward Qty','Outward Qty','Balance','Date']}
  , 'SO Number Details': {columns:['SO Number','Customer','Product','Qty','Delivery Date','Status'],fields:['SO Number','Customer','Product','Qty','Delivery Date'],statuses:['Open','In Production','Completed']}
  , 'Vendor Price List': {columns:['Price Ref','Vendor','Item','UOM','Rate','Valid Until','Status'],fields:['Price Ref','Vendor','Item','UOM','Rate','Valid Until'],statuses:['Draft','Active','Expired']}
  , 'Customer Price List': {columns:['Price Ref','Customer','Product','UOM','Rate','Valid Until','Status'],fields:['Price Ref','Customer','Product','UOM','Rate','Valid Until'],statuses:['Draft','Active','Expired']}
  , 'Purchase': {columns:['Invoice No','Vendor','PO No','Invoice Date','Taxable Amount','Status'],fields:['Invoice No','Vendor','PO No','Invoice Date','Taxable Amount'],statuses:['Draft','QC Cleared','Posted','Paid'],next:'Vendor Payments'}
  , 'Tally Link - Purchase': {columns:['Voucher No','Purchase Invoice','Vendor','Amount','Sync Status'],fields:['Voucher No','Purchase Invoice','Vendor','Amount'],statuses:['Pending','Synced','Failed']}
  , 'Tally Link - Sales': {columns:['Voucher No','Sales Invoice','Customer','Amount','Sync Status'],fields:['Voucher No','Sales Invoice','Customer','Amount'],statuses:['Pending','Synced','Failed']}
  , 'Proforma Invoice': {columns:['Proforma No','Customer','SO No','Date','Amount','Status'],fields:['Proforma No','Customer','SO No','Date','Amount'],statuses:['Draft','Approved','Sent','Converted']}
  , 'Credit Note': {columns:['Credit Note No','Invoice','Customer','Date','Amount','Status'],fields:['Credit Note No','Invoice','Customer','Date','Amount'],statuses:['Draft','Approved','Posted'],next:'Customer Payments'}
  , 'Scrap Entry': {columns:['Scrap No','Work Order','Material','Qty','Reason','Status'],fields:['Scrap No','Work Order','Material','Qty','Reason'],statuses:['Draft','Approved','Disposed']}
  , 'Opening Stock': {columns:['Entry No','Item','Warehouse','Qty','Rate','Status'],fields:['Entry No','Item','Warehouse','Qty','Rate'],statuses:['Draft','Posted']}
  , 'Excess Stock': {columns:['Entry No','Item','Warehouse','Excess Qty','Reason','Status'],fields:['Entry No','Item','Warehouse','Excess Qty','Reason'],statuses:['Identified','Approved','Adjusted']}
  , 'Shortage Stock': {columns:['Entry No','Item','Warehouse','Shortage Qty','Reason','Status'],fields:['Entry No','Item','Warehouse','Shortage Qty','Reason'],statuses:['Identified','Approved','Adjusted']}
  , 'Inward Quality Rejection': {columns:['Rejection No','QC No','Vendor','Item','Rejected Qty','Status'],fields:['Rejection No','QC No','Vendor','Item','Rejected Qty'],statuses:['Open','Return Pending','Returned','Closed']}
  , 'Inward Quality': {columns:['Inspection No','GRN No','Item','Accepted Qty','Rejected Qty','Status'],fields:['Inspection No','GRN No','Item','Accepted Qty','Rejected Qty'],statuses:['Pending','Inspected','Posted']}
  , 'Outsource Issue DC': {columns:['DC No','Vendor','Work Order','Process','Qty','Status'],fields:['DC No','Vendor','Work Order','Process','Qty'],statuses:['Draft','Dispatched','Part Received','Closed'],next:'Outsource Receipt'}
  , 'Job Work Inward': {columns:['Inward No','Customer','DC No','Material','Qty','Status'],fields:['Inward No','Customer','DC No','Material','Qty'],statuses:['Received','QC Pending','Accepted','Closed'],next:'Job Work Return DC'}
  , 'Job Work Return DC': {columns:['Return DC No','Customer','Inward No','Product','Qty','Status'],fields:['Return DC No','Customer','Inward No','Product','Qty'],statuses:['Draft','Dispatched','Delivered']}
  , 'Outsource Receipt': {columns:['Receipt No','Issue DC','Vendor','Process','Received Qty','Status'],fields:['Receipt No','Issue DC','Vendor','Process','Received Qty'],statuses:['Received','QC Pending','Accepted','Closed']}
  , 'Rejection Note': {columns:['Rejection No','Work Order','Product','Qty','Reason','Status'],fields:['Rejection No','Work Order','Product','Qty','Reason'],statuses:['Open','Disposition Pending','Rework','Scrap','Closed']}
  , 'Modules': {columns:['Module Code','Module Name','Sequence','Status'],fields:['Module Code','Module Name','Sequence'],statuses:['Active','Inactive']}
  , 'Masters': {columns:['Master Code','Master Name','Module','Menu Sequence','Status'],fields:['Master Code','Master Name','Module','Menu Sequence'],statuses:['Active','Inactive']}
  , 'Transactions': {columns:['Transaction Code','Transaction Name','Module','Approval Required','Status'],fields:['Transaction Code','Transaction Name','Module','Approval Required'],statuses:['Active','Inactive']}
  , 'Reports': {columns:['Report Code','Report Name','Module','Export Type','Status'],fields:['Report Code','Report Name','Module','Export Type'],statuses:['Active','Inactive']}
  , 'Menu': {columns:['Menu Code','Menu Caption','Parent Menu','Route','Status'],fields:['Menu Code','Menu Caption','Parent Menu','Route'],statuses:['Active','Inactive']}
};

Object.assign(coreConfigs, imantraTransactions);

const seeds = {};

const salesInvoiceRows = [];

function App(){

  const [authenticated,setAuthenticated]=useState(false);
  const [adminPreviewOpen,setAdminPreviewOpen]=useState(false);
  const allowAdminPreview=canUseLocalAdminPreview(import.meta.env.DEV,window.location.hostname);
  const [adminAccess,setAdminAccess]=useState(null);
  const [workflowOverrides,setWorkflowOverrides]=useState({});
  const workflowRequestId=useRef(0);
  const refreshActiveWorkflow=async()=>{const id=++workflowRequestId.current;const edges=await loadWorkflowRuntime();if(id===workflowRequestId.current)setWorkflowOverrides(Object.fromEntries((Array.isArray(edges)?edges:[]).map(edge=>[edge.source_page,edge])));};
  const establishAdminAccess=async token=>{
    setAdminToken(token);
    // Employee identity and active ERP role are mandatory. A missing optional
    // workflow endpoint must not prevent a valid employee from signing in.
    const access=await loadMyAccess();
    if(!access?.enabled)throw new Error('This account has no active ERP role. Ask your administrator to assign an access role.');
    configureTestVisibility(Boolean(access.is_admin));
    setAdminAccess(access);
    try { await refreshActiveWorkflow(); }
    catch (error) {
      // Keep the built-in document connections; do not replace permission
      // checks or stored workflow data with client-side guesses.
      console.warn('ERP workflow configuration could not be loaded; continuing with existing document connections.',error);
    }
    return access;
  };
  const [loginValues,setLoginValues]=useState({userId:'',password:''});
  const [authLoading,setAuthLoading]=useState(false);
  const [loginError,setLoginError]=useState('');
  const [loginMessage,setLoginMessage]=useState('');
  const [passwordSetup,setPasswordSetup]=useState(null);
  // Supabase invitation redirects carry a short-lived session in the URL hash.
  // Read only the invitation type and immediately clear its fragment.
  useEffect(()=>{
    const fragment=new URLSearchParams(window.location.hash.replace(/^#/,''));
    if(fragment.get('type')!=='invite')return;
    const invitationToken=fragment.get('access_token')||'';
    window.history.replaceState(null,'',window.location.pathname+window.location.search);
    localStorage.removeItem('dfab-erp-supabase-session');
    if(!invitationToken){setLoginError('Your invitation link is incomplete. Request a new invitation.');setLampOn(true);return;}
    let disposed=false;
    getAuthUser(invitationToken).then(identity=>{
      if(disposed)return;
      if(!identity?.email)throw new Error('Invitation identity could not be verified.');
      setPasswordSetup({email:identity.email,accessToken:invitationToken,invitation:true});
      setPasswordDraft({password:'',confirm:''});
      setPasswordSetupError('');
    }).catch(error=>{if(!disposed){setLampOn(true);setLoginError(error.message||'Invitation expired. Ask your administrator to resend it.');}});
    return()=>{disposed=true};
  },[]);
  const [passwordDraft,setPasswordDraft]=useState({password:'',confirm:''});
  const [passwordSetupError,setPasswordSetupError]=useState('');
  const [passwordSetupLoading,setPasswordSetupLoading]=useState(false);
  const [lampOn,setLampOn]=useState(false);
  const [showLoginPassword,setShowLoginPassword]=useState(false);
  const [sessionChecking,setSessionChecking]=useState(()=>Boolean(localStorage.getItem('dfab-erp-supabase-session')));
  const [sessionRestoreAttempt,setSessionRestoreAttempt]=useState(0);
  const [restoreDelayed,setRestoreDelayed]=useState(false);
  const [filter,setFilter]=useState('');
  const [sidebarQuery,setSidebarQuery]=useState('');
  const [selected,setSelected]=useState('');
  const [sidebarOpen,setSidebarOpen]=useState(()=>window.innerWidth>820);
  const [activePage,setActivePage]=useState(()=>{const path=decodeURIComponent(window.location.pathname);const admin={'/admin/logins':'Admin Control','/admin/departments':'Admin Control','/admin/roles':'Admin Control','/admin/document-flows':'Admin Control','/admin/oversight':'Admin Control'};return resolvePage(admin[path]||((path.startsWith('/module/')&&path.slice(8))||'Home'))});
  const [navigationReference,setNavigationReference]=useState('');
  const [assistantFilters,setAssistantFilters]=useState(null);
  useEffect(()=>{const media=window.matchMedia('(max-width:820px)');const changed=e=>setSidebarOpen(!e.matches);media.addEventListener('change',changed);return()=>media.removeEventListener('change',changed)},[]);
  const [profileOpen,setProfileOpen]=useState(false);
  const [commandOpen,setCommandOpen]=useState(false);
  const [commandQuery,setCommandQuery]=useState('');
  // Define the cloud revision before any effect dependencies reference it.
  // Otherwise the production bundle throws a TDZ ReferenceError during render.
  const [cloudRevision,setCloudRevision]=useState(0);
  const [serverSearchRecords,setServerSearchRecords]=useState([]);
  useEffect(()=>{let disposed=false;const q=commandQuery.trim();if(!commandOpen||q.length<2){setServerSearchRecords([]);return;}const timer=setTimeout(async()=>{try{const auth=JSON.parse(localStorage.getItem('dfab-erp-supabase-session')||'{}');if(!auth.access_token)return;const rows=await rpc('erp_search_records',{p_query:q,p_limit:60},{accessToken:auth.access_token});if(!disposed)setServerSearchRecords((rows||[]).map(r=>({type:r.record_type,page:r.page,reference:r.reference,title:r.title})));}catch{if(!disposed)setServerSearchRecords([]);}},220);return()=>{disposed=true;clearTimeout(timer)};},[commandOpen,commandQuery,cloudRevision]);
  const [notifyOpen,setNotifyOpen]=useState(false);
  const [pendingTaskOpen,setPendingTaskOpen]=useState(false);
  const [pendingTaskOpening,setPendingTaskOpening]=useState('');
  const [pendingTaskError,setPendingTaskError]=useState('');
  const [taskNavigationKey,setTaskNavigationKey]=useState(0);
  const taskOpeningRef=useRef(false);
  const [toast,setToast]=useState('');
  const pendingInbox=usePendingInbox(authenticated,adminAccess,workflowOverrides,setToast);
  useEffect(()=>{if(!authenticated){setPendingTaskOpen(false);setPendingTaskError('');setPendingTaskOpening('');}},[authenticated]);
  useEffect(()=>{const handler=event=>setToast(event.detail?.message||'');window.addEventListener('erp-csv-feedback',handler);return()=>window.removeEventListener('erp-csv-feedback',handler);},[]);
  const [booting,setBooting]=useState(true);

  useEffect(()=>{const h=()=>setCloudRevision(v=>v+1);window.addEventListener('erp-cloud-change',h);return()=>window.removeEventListener('erp-cloud-change',h)},[]);
  useEffect(()=>{
    let cancelled=false;
    setRestoreDelayed(false);
    const deadline=window.setTimeout(()=>{
      // Never cancel or sign out an authenticated session just because a
      // network request is slow. Keep the ongoing restore running, but allow
      // the employee to retry instead of showing an endless passive splash.
      if(!cancelled)setRestoreDelayed(true);
    },8000);
    const retryTransient=async operation=>{
      try{return await operation();}catch(error){
        if(error?.status===401||error?.status===403)throw error;
        if(cancelled)throw error;
        setRestoreDelayed(true);
        return operation();
      }
    };
    const restore=async()=>{
      // An administrator invitation takes precedence over any previous local session.
      if(new URLSearchParams(window.location.hash.replace(/^#/,'' )).get('type')==='invite'){window.clearTimeout(deadline);setSessionChecking(false);return;}
      const savedRaw=localStorage.getItem('dfab-erp-supabase-session');
      if(!savedRaw){window.clearTimeout(deadline);setSessionChecking(false);return;}
      setAuthLoading(true);
      let failedTransient=false;
      try{
        const saved=JSON.parse(savedRaw);
        let auth=saved;
        if(saved.refresh_token&&(!Number(saved.expires_at)||Number(saved.expires_at)*1000-Date.now()<90000)){await renewCurrentSession();auth=JSON.parse(localStorage.getItem('dfab-erp-supabase-session')||savedRaw);}
        if(!auth?.access_token)throw new Error('No valid session');
        // Verify the identity and temporary-password policy before any ERP data RPC.
        const identity=await retryTransient(()=>getAuthUser(auth.access_token));
        if(cancelled)return;
        const email=identity?.email||saved.user||localStorage.getItem('dfab-erp-user-email')||'';
        const storedSession={access_token:auth.access_token,refresh_token:auth.refresh_token||saved.refresh_token||'',expires_at:auth.expires_at||null,user:email};
        localStorage.setItem('dfab-erp-supabase-session',JSON.stringify(storedSession));
        setLoginValues({userId:'',password:''});
      setShowLoginPassword(false);
        if(requiresInitialPasswordChange(identity)){
          setCloudAccessToken('');setAdminToken('');setAdminAccess(null);
          setPasswordSetup({email,accessToken:auth.access_token});
          return;
        }
        // Access policy and UI-state are independent once identity is verified.
        setCloudAccessToken(auth.access_token);
        const [permissions]=await Promise.all([
          retryTransient(()=>establishAdminAccess(auth.access_token)),
          retryTransient(()=>initializeCloudStore(auth.access_token)),
          retryTransient(()=>loadTestRecordFlags(auth.access_token)).catch(()=>{setToast('Test-record isolation is unavailable. Apply the additive Supabase test-record migration.');})
        ]);
        const restored=permissions.is_admin?await restorePreviousErpDataOnce():{restored:false};
        if(restored.restored)await initializeCloudStore(auth.access_token);
        if(cancelled)return;
        const verifiedData=permissions.is_admin?getRestoredDataStatus():{complete:true};
        if(!verifiedData.complete)throw new Error('Administrator data migration verification failed. Review the Supabase restore state.');
        if(cancelled)return;
        setAuthenticated(true);setBooting(true);
        if(restored.restored)setToast(`Supabase synced: ${verifiedData.products} products · ${verifiedData.customers} customers · ${verifiedData.vendors} vendors · ${verifiedData.invoices} invoices`);
      }catch(error){
        if(cancelled)return;
        setLampOn(true);
        const definitivelyInvalid=error?.status===401||error?.status===403;
        failedTransient=!definitivelyInvalid;
        setLoginError(definitivelyInvalid?'Session expired or access denied — please sign in.':`Connection interrupted. Your saved session was retained. ${error?.message||''}`);
        if(failedTransient)setRestoreDelayed(true);
        if(definitivelyInvalid){
          setLoginValues({userId:'',password:''});
          localStorage.removeItem('dfab-erp-supabase-session');
          setCloudAccessToken('');setAdminToken('');setAdminAccess(null);
        }
      }finally{window.clearTimeout(deadline);if(!cancelled){if(!failedTransient)setRestoreDelayed(false);setAuthLoading(false);if(!failedTransient)setSessionChecking(false)}}
    };
    restore();return()=>{cancelled=true;window.clearTimeout(deadline)};
  },[sessionRestoreAttempt]);
  useEffect(()=>{
    if(!authenticated)return;
    const renew=()=>{if(document.visibilityState==='visible')renewCurrentSession().catch(error=>setToast(error.message));};
    const expired=()=>{
      setAuthenticated(false);setCloudAccessToken('');setAdminToken('');setAdminAccess(null);
      setLoginValues({userId:'',password:''});setLampOn(true);
      setLoginError('Your login session ended. Sign in again.');
    };
    const timer=setInterval(renew,600000);
    window.addEventListener('erp-session-expired',expired);
    return()=>{clearInterval(timer);window.removeEventListener('erp-session-expired',expired);};
  },[authenticated]);
  // Refresh the current published document routes when an employee returns to the ERP.
  // This is read-only and does not touch existing records or change page state.
  useEffect(()=>{
    if(!authenticated)return;
    let pending=false,lastCompleted=0;
    const sync=()=>{
      if(document.visibilityState!=='visible'||pending||Date.now()-lastCompleted<1500)return;
      pending=true;
      refreshActiveWorkflow().then(()=>{lastCompleted=Date.now();})
        .catch(()=>{/* Keep last verified workflow on temporary connection errors. */})
        .finally(()=>{pending=false;});
    };
    window.addEventListener('focus',sync);
    document.addEventListener('visibilitychange',sync);
    return()=>{workflowRequestId.current++;window.removeEventListener('focus',sync);document.removeEventListener('visibilitychange',sync)};
  },[authenticated]);
  useEffect(()=>{if(!booting)return;const timer=setTimeout(()=>setBooting(false),520);return()=>clearTimeout(timer)},[booting]);
  const profileRef=useRef(null);
  useEffect(()=>{
    let active=null,previous=null;
    const scan=()=>{const modal=[...document.querySelectorAll('.modal-backdrop .erp-modal,.modal-backdrop .group-create-modal,.command-palette')].at(-1);if(modal&&modal!==active){previous=document.activeElement;active=modal;modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label',modal.querySelector('h2')?.textContent||'ERP dialog');requestAnimationFrame(()=>modal.querySelector('input:not([disabled]),select,textarea,button')?.focus())}else if(!modal&&active){active=null;if(previous?.isConnected)previous.focus()}};
    const observer=new MutationObserver(scan);observer.observe(document.body,{childList:true,subtree:true});
    const keyboard=e=>{if(!active)return;if(e.key==='Escape'){active.querySelector('.modal-head button,.group-modal-head button')?.click()}if(e.key==='Tab'){const items=[...active.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href]')].filter(el=>el.getClientRects().length);const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}};document.addEventListener('keydown',keyboard);return()=>{observer.disconnect();document.removeEventListener('keydown',keyboard)};
  },[]);

  const [openMenus,setOpenMenus]=useState(()=>{try{return JSON.parse(localStorage.getItem(`dfab-erp-open-menus:${localStorage.getItem('dfab-erp-user-email')||'default'}`)||'{}')}catch{return {}}});
  useEffect(()=>{localStorage.setItem(`dfab-erp-open-menus:${loginValues.userId||'default'}`,JSON.stringify(openMenus));},[openMenus]);

  useEffect(()=>{const navigate=()=>{const path=decodeURIComponent(window.location.pathname);const admin={'/admin':'Admin Control','/admin/logins':'Admin Control','/admin/departments':'Admin Control','/admin/roles':'Admin Control','/admin/document-flows':'Admin Control','/admin/oversight':'Admin Control'};setActivePage(resolvePage(admin[path]||(path.startsWith('/module/')?path.slice(8):'Home')));};window.addEventListener('popstate',navigate);return()=>window.removeEventListener('popstate',navigate);},[]);
  useEffect(()=>{const h=e=>{if(profileRef.current&&!profileRef.current.contains(e.target))setProfileOpen(false)};document.addEventListener('mousedown',h);return()=>document.removeEventListener('mousedown',h)},[]);
  useEffect(()=>{const t=setTimeout(()=>setBooting(false),520);return()=>clearTimeout(t)},[]);
  useEffect(()=>{const k=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setCommandOpen(v=>!v)}if(e.key==='Escape'){setCommandOpen(false);setNotifyOpen(false);setPendingTaskOpen(false);setProfileOpen(false)}};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[]);
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),6500);return()=>clearTimeout(t)},[toast]);
  const filteredGroups=useMemo(()=>groups.filter(g=>matchesSearch(g,filter)),[filter]);
  const toggleMenu=key=>setOpenMenus(prev=>{
    if(prev[key]){const parts=key.split('/');parts.pop();return menuStateForPath(parts.join('/'));}
    return menuStateForPath(key);
  });
  const canVisitPage=page=>resolvePage(page)===FOLLOWUP_PAGE?canFollowup(adminAccess):resolvePage(page)===ENQUIRY_MAIL_PAGE?canReviewEnquiryMail(adminAccess):resolvePage(page)==='Admin Control'?true:['Users','User Roles','Role Permissions'].includes(resolvePage(page))?Boolean(adminAccess?.is_admin):canAdminAccess(adminAccess,resolvePage(page),'view');
  const canShowNode=raw=>{const n=normalizeNode(raw);return Array.isArray(n.children)?n.children.some(canShowNode):canVisitPage(n.page||n.label);};
  const goToPage=(page,menuPath=null,reference='',assistantFilter=null)=>{if(page){const p=resolvePage(page);if(!canVisitPage(p)){setToast('Your role does not have access to this ERP module.');return;}const selectedPath=menuPath!==null?menuPath:(findMenuParentPath(p)||'');setOpenMenus(menuStateForPath(selectedPath));setNavigationReference(reference);setAssistantFilters(assistantFilter);setActivePage(p);if(!window.location.pathname.startsWith('/print/'))window.history.pushState({page:p},'',p==='Admin Control'?'/admin':`/module/${encodeURIComponent(p)}`);if(window.innerWidth<=820)setSidebarOpen(false);setProfileOpen(false);setCommandOpen(false);setNotifyOpen(false);setPendingTaskOpen(false);setToast(`${p} opened`)}};
  const login=async e=>{
    e.preventDefault();
    if(!loginValues.userId.trim()||!loginValues.password){setLoginError('Enter your employee email and password to continue.');return;}
    setAuthLoading(true);setLoginError('');setLoginMessage('');
    let credentialsVerified=false;
    let loginStage='authentication';
    try{
      const email=loginValues.userId.trim().toLowerCase();
      const auth=await signInWithPassword(email,loginValues.password);
      const token=auth?.access_token;
      if(!token)throw new Error('Supabase did not return an access token.');
      const identity=await getAuthUser(token);
      credentialsVerified=true;
      const storedSession={access_token:token,refresh_token:auth.refresh_token||'',expires_at:auth.expires_at||null,user:email};
      localStorage.setItem('dfab-erp-user-email',email);
      localStorage.setItem('dfab-erp-supabase-session',JSON.stringify(storedSession));
      if(requiresInitialPasswordChange(identity)){
        setCloudAccessToken('');setAdminToken('');setAdminAccess(null);
        setPasswordSetup({email,accessToken:token});
        setPasswordDraft({password:'',confirm:''});
        setPasswordSetupError('');
        return;
      }
      setCloudAccessToken(token);
      loginStage='ERP access';
      const [permissions]=await Promise.all([
        establishAdminAccess(token),
        initializeCloudStore(token),
        loadTestRecordFlags(token).catch(()=>{setToast('Test-record isolation is unavailable. Apply the additive Supabase test-record migration.');})
      ]);
      loginStage='ERP data';
      const restored=permissions.is_admin?await restorePreviousErpDataOnce():{restored:false};
      if(restored.restored)await initializeCloudStore(token);
      const verifiedData=permissions.is_admin?getRestoredDataStatus():{complete:true};
      if(!verifiedData.complete)throw new Error('Administrator data restore verification failed.');
      setActivePage('Home');setOpenMenus({});setSidebarOpen(window.innerWidth>820);
      setAuthenticated(true);setBooting(true);
      setLoginValues({userId:email,password:''});setShowLoginPassword(false);
      if(restored.restored)setToast(`Supabase synced: ${verifiedData.products} products · ${verifiedData.customers} customers · ${verifiedData.vendors} vendors · ${verifiedData.invoices} invoices`);
    }catch(error){
      setCloudAccessToken('');setAdminToken('');setAdminAccess(null);
      // Preserve an authenticated session when a downstream ERP RPC is missing.
      // A valid employee password must not be mistaken for an Auth failure.
      if(!credentialsVerified)localStorage.removeItem('dfab-erp-supabase-session');
      setLoginError(loginFailureMessage(error,{credentialsVerified,stage:loginStage}));
    }finally{setAuthLoading(false)}
  };
  const finishInitialPasswordSetup=async e=>{
    e.preventDefault();
    if(!passwordSetup)return;
    const issue=initialPasswordIssue(passwordDraft.password,passwordDraft.confirm);
    if(issue){setPasswordSetupError(issue);return;}
    setPasswordSetupLoading(true);setPasswordSetupError('');
    try{
      if(passwordSetup.invitation)await setInvitedAuthPassword(passwordSetup.accessToken,passwordDraft.password);
      else await invokeFunction('erp-admin-invite',{action:'change-initial-password',password:passwordDraft.password},{accessToken:passwordSetup.accessToken});
      // The previous JWT still carries the temporary-password claim. Require a
      // fresh sign-in so permissions are resolved from a newly minted JWT.
      const email=passwordSetup.email;
      localStorage.removeItem('dfab-erp-supabase-session');
      setCloudAccessToken('');setAdminToken('');setAdminAccess(null);
      setPasswordSetup(null);setPasswordDraft({password:'',confirm:''});
      setLoginValues({userId:email,password:''});
      setShowLoginPassword(false);setLampOn(true);
      setLoginMessage('Password updated. Sign in with your new password.');
    }catch(error){setPasswordSetupError(error?.status===404?`Your saved password was accepted. The required first-login password service returned 404 at ${error?.endpoint||'/functions/v1/erp-admin-invite'}. Deploy the latest erp-admin-invite function in the Supabase project used by this ERP. Do not create this account again.`:error.message||'Could not set your new password.');}
    finally{setPasswordSetupLoading(false)}
  };
  const cancelInitialPasswordSetup=()=>{
    localStorage.removeItem('dfab-erp-supabase-session');
    setCloudAccessToken('');setAdminToken('');setAdminAccess(null);
    setPasswordSetup(null);setPasswordDraft({password:'',confirm:''});
    setLoginValues({userId:passwordSetup?.email||'',password:''});setLampOn(true);
  };
  const logout=async()=>{try{await flushCloudWrites()}catch(error){setToast(`Could not finish saving ERP changes: ${error.message}`);return;}let token='';try{token=JSON.parse(localStorage.getItem('dfab-erp-supabase-session')||'{}').access_token||''}catch{}try{await signOut(token)}catch{}localStorage.removeItem('dfab-erp-supabase-session');configureTestVisibility(false);setCloudAccessToken('');setAdminToken('');setAdminAccess(null);setWorkflowOverrides({});setAuthenticated(false);setPasswordSetup(null);setProfileOpen(false);setNotifyOpen(false);setCommandOpen(false);setActivePage('Home');setOpenMenus({});setSidebarOpen(true);setLoginValues({userId:'',password:''})};
  const pageTitle=activePage==='Groups'?'Product Groups':(displayPageNames[activePage]||activePage);
  const commands=[
    ['Home','Executive dashboard',Gauge],['Sales Enquiries','Create and qualify enquiries',Activity],['Sales Quotations','Commercial quotations',FileText],['Sales Orders','Confirmed customer orders',ShoppingCart],['Purchase Orders','Procurement control',CreditCard],['GRN','Goods receipt',Truck],['Work Order','Production execution',Factory],['Pending Approvals','Approval inbox',BadgeCheck],['Sales Invoice','Billing and tax',IndianRupee],['Customer Payments','Collections',WalletCards],['Products','Product master',Package],['Customers','Customer master',Users],['Vendors','Vendor master',Building2],['Activity Log','Audit trail',Activity]
  ];
  const menuCommands=(nodes,parent='')=>nodes.flatMap(raw=>{const n=normalizeNode(raw);return n.children?menuCommands(n.children,n.label):[[resolvePage(n.page||n.label),parent,n.icon||FileText]]});commands.push(...menuCommands(menuTree),['Workflow Guide','ERP process and readiness',HelpCircle],['Settings','Workspace preferences',Settings],['Change Password','Sign-in security',ShieldCheck]);
  commands.push(['Admin Control','Department-wide workflow and access management',ShieldCheck]);
  const visibleCommands=commands.filter((c,i,all)=>all.findIndex(x=>x[0]===c[0])===i).filter(c=>canVisitPage(c[0])&&(c[0]+' '+c[1]).toLowerCase().includes(commandQuery.toLowerCase()));
  const foundRecords=useMemo(()=>{const key=r=>`${r.type}|${r.page}|${r.reference}`,hits=[...searchCloudRecords(commandQuery),...serverSearchRecords].map(record=>({...record,page:resolvePage(record.page)})),seen=new Set();return hits.filter(r=>{if(!canVisitPage(r.page)||!isVisibleSearchHit(r)||seen.has(key(r)))return false;seen.add(key(r));return true;}).slice(0,45)},[commandQuery,cloudRevision,adminAccess,serverSearchRecords]);
  const openFoundRecord=record=>{if(record.type==='Documents')requestProcessOpen(resolvePage(record.page),record.reference);goToPage(resolvePage(record.page),null,record.reference);};
  const notifications=useMemo(()=>notifyOpen?pendingDocuments(adminAccess).filter(item=>!item.unresolved&&canAdminAccess(adminAccess,item.page,'approve')).map(item=>({module:item.page,reference:item.reference,status:item.status,page:item.page})):[],[cloudRevision,activePage,notifyOpen,adminAccess]);
  // Only the personal task panel can trigger this explicit document refresh.
  // Reopening the same module must also select the requested document.
  const openPendingTask=async task=>{
    if(taskOpeningRef.current)return;
    if(!canVisitPage(task.module)){setPendingTaskError('Your role cannot open this document. Ask your administrator for module access.');return;}
    taskOpeningRef.current=true;setPendingTaskOpening(pendingTaskKey(task));setPendingTaskError('');
    try{
      await refreshCloudStoreForTask();
      const saved=processDocuments(task.module,coreConfigs).find(d=>d.number===task.number);
      if(!saved||readStored('dfab-erp-archive-markers-v1',[]).some(m=>m.module===task.module&&m.number===task.number))throw new Error('This document is no longer available to your account. Refresh the pending list.');
      if(String(saved.assignment?.user||'').trim().toLowerCase()!==String(task.assignment.user||'').trim().toLowerCase()){pendingInbox.refresh();throw new Error('This task was reassigned. Refresh your pending list.');}
      requestProcessOpen(task.module,task.number);setTaskNavigationKey(n=>n+1);goToPage(task.module,null,task.number);
    }catch(error){setPendingTaskError(error?.message||'Could not open the saved document. Try again.');}
    finally{taskOpeningRef.current=false;setPendingTaskOpening('');}
  };
  const unreadNotificationCount=pendingInbox.unreadCount;
  const openNoticeDocument=async notice=>{
    if(!canVisitPage(notice.module))throw new Error('Your role cannot open this document.');
    if(processSchemas[notice.module]){
      let record=processDocuments(notice.module,coreConfigs).find(d=>d.number===notice.document_no);
      if(!record){await refreshCloudStoreForTask();record=processDocuments(notice.module,coreConfigs).find(d=>d.number===notice.document_no);}
      if(!record||readStored('dfab-erp-archive-markers-v1',[]).some(m=>m.module===notice.module&&m.number===notice.document_no))throw new Error('This document is no longer available. You can still mark the alert as read.');
      requestProcessOpen(notice.module,notice.document_no);setTaskNavigationKey(n=>n+1);
    }
    goToPage(notice.module,null,notice.document_no);
  };


  if(sessionChecking)return <div className="erp-boot"><div className="boot-orb"><img src={logo} alt="DFAB"/></div><div className="boot-copy"><b>DFAB OneERP</b><span>{restoreDelayed?'Supabase is responding slowly. Your saved session is retained.':'Restoring secure session'}</span>{restoreDelayed&&<><button type="button" className="action-pill gray" onClick={()=>{setRestoreDelayed(false);setSessionRestoreAttempt(n=>n+1);}}>Retry connection</button><button type="button" className="action-pill gray" onClick={()=>{setLoginValues({userId:'',password:''});setSessionChecking(false);setLampOn(true);}}>Use sign-in screen</button></>}</div><div className="boot-bar"><i/></div></div>;
  if(!authenticated && passwordSetup)return <main className="erp-first-login-shell"><section className="erp-first-login-card" aria-labelledby="erp-first-login-title"><div className="erp-first-login-logo"><img src={logo} alt="DFAB"/></div><span className="erp-first-login-kicker">DFAB OneERP · Employee account setup</span><h1 id="erp-first-login-title">Create your personal password</h1><p>{passwordSetup.invitation?'Your administrator invited you to DFAB OneERP. Choose a personal password to activate your login.':'Your account was provisioned by your ERP administrator. Replace the temporary password before accessing company information.'}</p><p className="erp-first-login-email">{passwordSetup.email}</p><form onSubmit={finishInitialPasswordSetup}><label>New password<input type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={passwordDraft.password} onChange={e=>setPasswordDraft(v=>({...v,password:e.target.value}))} placeholder="At least 12 characters"/></label><label>Confirm new password<input type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={passwordDraft.confirm} onChange={e=>setPasswordDraft(v=>({...v,confirm:e.target.value}))} placeholder="Repeat your new password"/></label><small>Use 12 or more characters with letters and numbers. Use a unique password you have not used elsewhere.</small>{passwordSetupError&&<p className="erp-first-login-error" role="alert">{passwordSetupError}</p>}<button type="submit" disabled={passwordSetupLoading}>{passwordSetupLoading?'Saving securely…':'Save password'}</button><button type="button" className="erp-first-login-secondary" disabled={passwordSetupLoading} onClick={cancelInitialPasswordSetup}>Return to login</button></form></section></main>;
  if(!authenticated && adminPreviewOpen)return <AdminPreview publicMode={!allowAdminPreview} onClose={()=>setAdminPreviewOpen(false)}/>;
  if(!authenticated)return <main className={`dfab-login-stage ${lampOn?'lamp-on':'lamp-off'}`}><LoginWelding active={lampOn} onToggle={()=>{setLampOn(value=>!value);setShowLoginPassword(false);}}/><section className="dfab-login-side"><div className={`dfab-login-spotlight ${lampOn?'visible':''}`}><div className="spotlight-rim"/><div className={`weld-spark-burst ${lampOn?'active':''}`} aria-hidden="true"><span className="spark-core"/><span className="spark-ring"/><i/><i/><i/><i/><i/><i/></div><div className={`dfab-login-card-shell ${lampOn?'revealed':'prelit'}`}><form className={`dfab-login-card ${lampOn?'card-live':'card-muted'}`} onSubmit={login}><div className="dfab-login-head"><span>DFAB OneERP</span><h1>Welcome back</h1><p>Sign in to continue into the production workspace.</p></div><div className="login-status-row"><span><BadgeCheck size={14}/> Persistent secure session</span><span><MonitorCog size={14}/> Premium production workspace</span></div><label>Email<input type="email" autoFocus={lampOn} autoComplete="username" onFocus={event=>event.currentTarget.select()} value={loginValues.userId} onChange={e=>setLoginValues(v=>({...v,userId:e.target.value}))} placeholder="name@company.com" readOnly={!lampOn} disabled={!lampOn}/></label><div className="login-password-field"><label htmlFor="employee-login-password">Password</label><div className="login-password-control"><input id="employee-login-password" onFocus={event=>event.currentTarget.select()} autoComplete="current-password" type={showLoginPassword?'text':'password'} value={loginValues.password} onChange={e=>setLoginValues(v=>({...v,password:e.target.value}))} placeholder="Password" readOnly={!lampOn} disabled={!lampOn}/><button type="button" className="login-password-toggle" aria-label={showLoginPassword?'Hide password':'Show password'} aria-controls="employee-login-password" aria-pressed={showLoginPassword} disabled={!lampOn} onClick={()=>setShowLoginPassword(value=>!value)}>{showLoginPassword?<EyeOff size={19} aria-hidden="true"/>:<Eye size={19} aria-hidden="true"/>}</button></div></div>{loginError&&lampOn&&<div className="imantra-login-error" role="alert">{loginError}</div>}{loginMessage&&lampOn&&<div className="erp-login-success" role="status">{loginMessage}</div>}{loginError&&lampOn&&localStorage.getItem('dfab-erp-supabase-session')&&<button type="button" className="action-pill gray" onClick={()=>{setLoginError('');setSessionChecking(true);setSessionRestoreAttempt(value=>value+1);}}>Retry saved session</button>}<button className="dfab-login-submit" type="submit" disabled={authLoading||!lampOn}>{authLoading?'Signing in…':lampOn?'Login to ERP':'Weld to unlock'}</button></form><div className="login-locked-note" role="status"><Zap size={16}/><span>{lampOn?'Welding active · sign in to continue':'Activate the welding torch to illuminate and unlock the login panel.'}</span></div></div></div></section></main>;
  if(booting)return <div className="erp-boot"><div className="boot-orb"><img src={logo} alt="DFAB"/></div><div className="boot-copy"><b>DFAB OneERP</b><span>Preparing enterprise workspace</span></div><div className="boot-bar"><i/></div></div>;
  if(window.location.pathname.startsWith('/print/'))return <ProcessPrintPage configs={coreConfigs} canView={canVisitPage}/>;
  return <div className="app-shell premium-motion-root">
    <header className="topbar premium-topbar">
      <div className="brand-zone premium-brand-zone">
        <button aria-label={sidebarOpen?'Collapse navigation':'Expand navigation'} className="sidebar-toggle" onClick={()=>setSidebarOpen(v=>!v)} title={sidebarOpen?'Collapse navigation':'Expand navigation'}>{sidebarOpen?<PanelLeftClose size={18}/>:<PanelLeftOpen size={18}/>}</button>
        <div className="brand-lockup" onClick={()=>goToPage('Home')} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goToPage('Home')}}} role="button" tabIndex={0}><img src={logo} className="logo" alt="DFAB"/><div className="brand-copy"><b>DFAB OneERP</b><span>{readStored('dfab-workspace-settings',{}).company||'Enterprise Manufacturing Suite'}</span></div></div>
        <div className="breadcrumb premium-breadcrumb"><button className="breadcrumb-home" onClick={()=>goToPage('Home')}>Home</button>{activePage!=='Home'&&<><ChevronRight size={13}/><strong>{pageTitle}</strong></>}</div>
      </div>
      <div className="top-actions premium-actions">
        <button type="button" className={`erp-top-admin-btn ${activePage==='Admin Control'?'is-active':''}`} aria-label="Open Admin Control section" aria-current={activePage==='Admin Control'?'page':undefined} title="Admin Control · employees, permissions and document connections" onClick={()=>goToPage('Admin Control')}><ShieldCheck size={17}/><span>Admin</span></button>
        <button className="global-search premium-search command-launcher" onClick={()=>setCommandOpen(true)}><Search size={17}/><span>Search customers, SO, PO, WO, invoice...</span><kbd>⌘ K</kbd></button>
        <button className="top-icon-btn" title="Help" onClick={()=>goToPage('Workflow Guide')}><HelpCircle size={19}/></button>
        <PendingTaskButton inbox={pendingInbox} open={pendingTaskOpen} onClick={()=>{setPendingTaskError('');setNotifyOpen(false);setProfileOpen(false);setPendingTaskOpen(v=>!v);}}/>
        <button type="button" aria-label={`Open notifications (${pendingInbox.ready?unreadNotificationCount+' unread':'not yet loaded'})`} title="Notifications" aria-expanded={notifyOpen} className="mail-wrap premium-notify fr28-header-icon" onClick={()=>{setPendingTaskOpen(false);setProfileOpen(false);setNotifyOpen(v=>!v);}}><Bell size={19}/>{unreadNotificationCount>0&&<span className="badge">{unreadNotificationCount>99?'99+':unreadNotificationCount}</span>}</button>
        <div className="profile-box" ref={profileRef}><button type="button" aria-label="Open user menu" aria-expanded={profileOpen} title="Profile" className="profile-trigger premium-profile fr28-header-icon" onClick={()=>{setPendingTaskOpen(false);setNotifyOpen(false);setProfileOpen(v=>!v);}}><UserCircle2 size={19}/></button>{profileOpen&&<div className="profile-dropdown premium-profile-dropdown"><div className="profile-drop-head"><b>{loginValues.userId.toUpperCase() || 'KABILG'}</b><span>DFAB Stainless Systems</span></div><button onClick={()=>goToPage('Settings')}>Settings</button><button onClick={()=>goToPage('Change Password')}>Change Password</button><button onClick={()=>goToPage('Activity Log')}>Activity Log</button><div className="profile-divider"/><button onClick={logout}>Logout</button></div>}</div>
      </div>
    </header>
    <div className="workspace">
      <aside className={`sidebar premium-sidebar ${sidebarOpen?'':'collapsed'}`}><div className="side-scroll"><div className="side-content"><div className="side-title">WORKSPACE</div><label className="sidebar-filter-label">Find module<input aria-label="Filter sidebar modules" type="search" value={sidebarQuery} onChange={event=>setSidebarQuery(event.target.value)} placeholder="Search modules and reports"/></label>{menuTree.filter(canShowNode).filter(n=>!sidebarQuery.trim()||matchesSearch(n,sidebarQuery)).map(n=><NavNode key={n.label} node={n} path="" depth={0} openMenus={openMenus} toggleMenu={toggleMenu} activePage={activePage} goToPage={goToPage} canShowNode={canShowNode} searchQuery={sidebarQuery}/>)}</div></div><div className="sidebar-status-panel"><span className="sidebar-status-dot"/><div><b>Cloud workspace</b><small>Supabase connected</small></div></div><div className="company-card premium-company-card"><div><span>Company : <b>DFAB</b></span><span>Fin Year : <b>2026-2027</b></span><span>User : <b>{loginValues.userId.toUpperCase()||'KABILG'}</b></span></div><button className="sidebar-logout-btn" type="button" onClick={logout} title="Logout"><LogOut size={14}/></button></div></aside>
      <div className="page-transition-shell" key={`${activePage}:${taskNavigationKey}`}>{canVisitPage(activePage)?renderPage(activePage,{goToPage,filter,setFilter,filteredGroups,selected,setSelected,adminAccess,workflowOverrides,refreshActiveWorkflow,navigationReference,assistantFilters}):<main className="content page-shell"><h1>Access restricted</h1><p>Your assigned ERP role cannot open this module. Contact an administrator to request access.</p><button className="action-pill blue" onClick={()=>goToPage('Home')}>Go to Home</button></main>}</div>
    </div>
    {pendingTaskOpen&&<PendingTaskDrawer inbox={pendingInbox} onClose={()=>setPendingTaskOpen(false)} onOpen={openPendingTask} opening={pendingTaskOpening} openError={pendingTaskError}/>}
    {notifyOpen&&<NotificationCentre inbox={pendingInbox} approvals={notifications} onClose={()=>setNotifyOpen(false)} onOpen={openNoticeDocument} onOpenApproval={notice=>openFoundRecord({type:'Documents',page:notice.page,reference:notice.reference})} onControlTower={()=>goToPage('Pending Approvals')}/>}
    {commandOpen&&<div className="command-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setCommandOpen(false)}}><section className="command-palette"><div className="command-input-row"><Search size={19}/><input autoFocus value={commandQuery} onChange={e=>setCommandQuery(e.target.value)} placeholder="Search pages, transactions and masters..."/><kbd>ESC</kbd></div><div className="command-meta"><span><Sparkles size={13}/> Quick navigation</span><span>{visibleCommands.length+foundRecords.length} results</span></div><div className="command-results">{!visibleCommands.length&&!foundRecords.length&&<p className="empty-cell">No matching documents, parties, products or modules.</p>}{foundRecords.length>0&&<div className="command-meta">DOCUMENTS · PARTIES · PRODUCTS</div>}{foundRecords.map(record=><button key={`${record.type}-${record.page}-${record.reference}`} onClick={()=>openFoundRecord(record)}><span className="command-icon"><Search size={17}/></span><span className="command-text"><b>{record.title}</b><small>{record.type} · {record.page}</small></span><ArrowUpRight size={15}/></button>)}{visibleCommands.map(([name,desc,Icon])=><button key={name} onClick={()=>goToPage(name)}><span className="command-icon"><Icon size={17}/></span><span className="command-text"><b>{name}</b><small>{desc}</small></span><ArrowUpRight size={15}/></button>)}</div><div className="command-help"><span><Keyboard size={14}/> Ctrl/⌘ + K to open</span><span>Enterprise command palette</span></div></section></div>}
    {adminAccess?.enabled&&<ErpAssistant key={`${adminAccess.profile?.organization_id||''}:${adminAccess.user_id}`} token={assistantToken()} currentPage={activePage} globalSearchOpen={commandOpen} openGlobalSearch={value=>{setCommandQuery(value);setCommandOpen(true);}} closeGlobalSearch={()=>setCommandOpen(false)} openGlobalResultAt={number=>{if(!commandOpen||!Number.isInteger(number)||number<1)throw Error('Open the search results first.');const total=foundRecords.length+visibleCommands.length;if(number>total)throw Error(`Only ${total} search results are visible.`);const record=foundRecords[number-1];if(record){if(!canVisitPage(record.page)||!isVisibleSearchHit(record))throw Error('That result is no longer available.');openFoundRecord(record);return record.reference||record.title;}const destination=visibleCommands[number-1-foundRecords.length]?.[0];if(!destination||!canVisitPage(destination))throw Error('That result is no longer available.');goToPage(destination);return destination;}} openGlobalResult={name=>{const exact=v=>String(v??'').trim().toLowerCase()===String(name).trim().toLowerCase();const rows=foundRecords.filter(r=>exact(r.title)||exact(r.reference));const destinations=visibleCommands.filter(c=>exact(c[0]));if(rows.length+destinations.length!==1)throw Error(rows.length+destinations.length?'Multiple search results match. Specify the exact reference.':'No exact visible search result.');if(rows.length)openFoundRecord(rows[0]);else goToPage(destinations[0][0]);}} closeMenu={path=>{setSidebarQuery('');setOpenMenus(prev=>Object.fromEntries(Object.entries(prev).filter(([key])=>key!==path&&!key.startsWith(path+'/'))));}} openMenu={path=>{const walk=(nodes,parent="")=>nodes.some(raw=>{const n=normalizeNode(raw),key=parent?`${parent}/${n.label}`:n.label;return Array.isArray(n.children)&&((key===path&&canShowNode(n))||walk(n.children,key));});if(!walk(menuTree))throw Error("Menu unavailable for your role.");setSidebarQuery("");setSidebarOpen(true);setOpenMenus(menuStateForPath(path));}} goMenuPage={(page,path)=>goToPage(page,path.split("/").slice(0,-1).join("/"))} knowledge={buildAssistantKnowledge({pages:[...new Set(commands.map(c=>c[0]))].filter(canVisitPage),menu:menuTree,resolvePage,commands,schemas:processSchemas,fetchSources:fetchSourceTypes,flows:SOP_FLOWS,reports:{...liveReportConfigs,...imantraReportDefinitions},reportLayouts:liveReportLayouts,flowLabels:FLOW_LABELS,nextStages,qualityModules:QUALITY_MODULES})} canScreenAction={(page,action)=>canVisitPage(page)&&canAdminAccess(adminAccess,page,action)} openInbox={()=>{setPendingTaskError('');setNotifyOpen(false);setProfileOpen(false);setPendingTaskOpen(true);}} draftPages={Object.keys(processSchemas).filter(p=>canVisitPage(p)&&canAdminAccess(adminAccess,p,'create'))} draftSchemas={Object.fromEntries(Object.entries(processSchemas).filter(([p])=>canVisitPage(p)&&canAdminAccess(adminAccess,p,'create')).map(([p,s])=>[p,{party:s.party,fields:s.fields.filter(assistantDraftFieldAllowed)}]))} validateDraft={(page,input)=>assistantDraft(page,input,adminAccess)} openDraft={async(page,input,isCurrent,assistantConfirm=confirm)=>{if(!canVisitPage(page)||!canAdminAccess(adminAccess,page,'create'))throw Error('Access restricted.');if(!await assistantConfirm('Open the assistant-prepared draft for review? Unsaved changes on the current page may be lost.'))return false;if(!isCurrent())return false;const fresh=await loadMyAccess();if(!fresh?.enabled||fresh.user_id!==adminAccess.user_id||fresh.profile?.organization_id!==adminAccess.profile?.organization_id||!canAdminAccess(fresh,page,'create')||!canAdminAccess(fresh,page,'view'))throw Error('Your permissions changed. Sign in again.');if(!isCurrent())return false;const draft=assistantDraft(page,input,fresh);requestAssistantDraft(draft,fresh.user_id,fresh.profile?.organization_id);setTaskNavigationKey(n=>n+1);goToPage(page);return true;}} readMasterData={kind=>{const source=masterSource(kind);if(!source||!canVisitPage(source.page)||!canAdminAccess(adminAccess,source.page,'view'))throw Error('Access restricted.');if(!Array.isArray(cloudSection(source.key)))throw Error('This master data source is not available.');return arrayRows(source.key);}} readDetail={(page,ref)=>assistantDetail(page,ref,adminAccess)} pages={[...new Set(commands.map(c=>c[0]))].filter(canVisitPage)} refresh={async()=>{const fresh=await loadMyAccess();if(!fresh?.enabled||fresh.user_id!==adminAccess.user_id||fresh.is_admin!==adminAccess.is_admin||fresh.profile?.organization_id!==adminAccess.profile?.organization_id||JSON.stringify(fresh.rights)!==JSON.stringify(adminAccess.rights))throw new Error('ERP permissions changed. Sign in again before using the assistant.');await refreshCloudStoreForTask();}} readRows={page=>{if(!canAdminAccess(adminAccess,page,'view'))throw new Error('Access restricted.');return assistantRows(page,adminAccess);}} readablePages={[...new Set(commands.map(c=>c[0]))].filter(page=>canVisitPage(page)&&assistantCanReadRows(page))} supportsFilters={page=>Boolean(processSchemas[page])} search={term=>searchCloudRecords(term).filter(r=>canVisitPage(r.page)&&isVisibleSearchHit(r))} go={(page,reference,plan)=>{if(!canVisitPage(page))throw new Error('Access restricted.');if(reference){if(processSchemas[page]){requestProcessOpen(page,reference);setTaskNavigationKey(n=>n+1);}goToPage(page,null,reference);}else goToPage(page,null,'',plan&&processSchemas[page]?{...dateBounds(plan.date,todayISO()),status:plan.status,term:plan.term}:null);}} readTasks={async()=>{const data=await rpc('erp_pending_task_snapshot_fr28',{p_include_directory:false,p_revision:null,p_overdue:[]},{accessToken:assistantToken()});if(String(data?.user_id)!==String(adminAccess.user_id)||!Array.isArray(data.tasks))throw new Error('Could not verify live assigned tasks.');return pendingAssignments(data.tasks,workflowOverrides).filter(t=>canVisitPage(t.module)).map(t=>({page:t.module,reference:t.number,date:isoDate(t.assignment?.due),status:t.overdue?'Overdue':'Pending'}));}}/>}
    <OperationFeedback/>{toast&&<div className="erp-toast" role="status"><Check size={15}/>{toast}</div>}
    <InAppDialogHost/>
  </div>;
}

function NavNode({node:raw,path,depth,openMenus,toggleMenu,activePage,goToPage,canShowNode=()=>true,searchQuery=''}){
  if(!canShowNode(raw))return null;const node=normalizeNode(raw);if(searchQuery.trim()&&!matchesSearch(node,searchQuery))return null;const Icon=node.icon||FileText;const key=path?`${path}/${node.label}`:node.label;const hasChildren=Array.isArray(node.children);const isOpen=Boolean(searchQuery.trim())||!!openMenus[key];
  if(!hasChildren){const target=node.page||node.label;return <button className={`nav-tree-item depth-${Math.min(depth,3)} ${activePage===resolvePage(target)?'active':''}`} onClick={()=>goToPage(target,path)} title={node.label}><Icon size={14}/><span>{node.label}</span></button>}
  return <div className="nav-tree-group"><button className={`nav-tree-parent depth-${Math.min(depth,3)}`} onClick={()=>toggleMenu(key)}><span><Icon size={15}/><span>{node.label}</span></span>{node.children.length>0?(isOpen?<ChevronDown size={16}/>:<ChevronRight size={16}/>):<ChevronRight size={16}/>}</button>{node.children.length>0&&<div className={`nav-tree-children ${isOpen?'is-open':''}`}><div className="nav-tree-children-inner">{node.children.filter(canShowNode).map((c,i)=><NavNode key={`${normalizeNode(c).label}-${i}`} node={c} path={key} depth={depth+1} openMenus={openMenus} toggleMenu={toggleMenu} activePage={activePage} goToPage={goToPage} canShowNode={canShowNode} searchQuery={searchQuery}/>)}</div></div>}</div>;
}

function renderPage(activePage,ctx){
  const transactionConfigs=Object.fromEntries(Object.entries(coreConfigs).map(([page,config])=>[page,{...config,workflowOverride:ctx.workflowOverrides?.[page]}]));
  if(Object.hasOwn(extensionPages,activePage))return <ErpExtensions title={activePage} access={ctx.adminAccess} readDocuments={getReferenceRecords} readRows={arrayRows} readDetails={objectRows} goToPage={ctx.goToPage} configs={transactionConfigs}/>;
  if(activePage==='Admin Control'&&!ctx.adminAccess?.is_admin)return <main className="content page-shell admin-root"><div className="admin-title-row"><div><span className="admin-eyebrow">DFAB ONEERP · ADMINISTRATION</span><h1>Admin Control Center</h1><p>Connections, employee access, governance and audit</p></div></div><div className="admin-preview-warning"><ShieldCheck size={22}/><div><b>Administrator role required for live changes.</b><p>The Admin section is available to browse without a second login, but workflow publishing, employee invitations, database operations and permission updates require an authorized company administrator.</p></div></div><div className="admin-public-grid">{[['Workflow connections','Draft, validate and publish controlled document handoffs'],['Employees & logins','Invite, manage and deactivate staff'],['Access rights','Assign module-specific actions to departments and roles'],['Department setup','Manage departments and cost centres'],['Data governance','Map database sections to owner modules'],['Audit trail','Inspect changes made by administrators']].map(([name,description])=><section className="admin-card" key={name}><h2>{name}</h2><p>{description}</p></section>)}</div></main>;
  if(activePage==='Admin Control'||['Users','User Roles','Role Permissions'].includes(activePage)) return <AdminControl initialTab={activePage==='Users'?'users':activePage==='User Roles'||activePage==='Role Permissions'?'roles':'overview'} onWorkflowPublished={ctx.refreshActiveWorkflow} configs={transactionConfigs} storageKeys={Object.keys(exportCloudSnapshot())} storageCounts={Object.fromEntries(Object.entries(exportCloudSnapshot()).map(([key,value])=>[key,Array.isArray(value)?value.length:(value&&typeof value==='object'?Object.keys(value).length:0)]))}/>;
  if(activePage==='Workflow Guide') return <ProcessHub configs={transactionConfigs} goToPage={ctx.goToPage} access={ctx.adminAccess}/>;
  if(activePage==='Settings') return <WorkspaceSettings access={ctx.adminAccess}/>;
  if(activePage==='Change Password') return <LocalSecurityPage/>;
  if(activePage===FOLLOWUP_PAGE) return <VendorFollowupPage access={ctx.adminAccess} configs={transactionConfigs}/>;
  if(activePage===ENQUIRY_MAIL_PAGE) return <EnquiryMailPage access={ctx.adminAccess} goToPage={ctx.goToPage}/>;
  if(activePage==='Home') return <HomePage goToPage={ctx.goToPage} access={ctx.adminAccess}/>;
  if(activePage==='Groups') return <GroupsPage {...ctx}/>;
  if(activePage==='HSN Master') return <HsnMasterPage/>;
  if(activePage==='Products') return <ProductListPage/>;
  if(activePage==='UOM') return <UomMasterPage/>;
  if(activePage==='Seal Uploads') return <SealUploadsPage/>;
  if(activePage==='Production BOM') return <ProductionBomPage/>;
  if(activePage==='Route Card') return <RouteCardMasterPage/>;
  if(activePage==='Types') return <ProductTypePage/>;
  if(activePage==='Categories') return <ProductCategoryPage/>;
  if(activePage==='Customers') return <CustomerPage/>;
  if(activePage==='Vendors') return <VendorPage/>;
  if(activePage==='Prospects') return <CustomerPage accountType="Prospect" initialRows={[]} cardDefs={customerCards} storageKey="dfab-erp-prospects-v2"/>;
  if(activePage==='Process Master') return <ProcessMasterPage/>;
  if(activePage==='WorkCenter/Machine Master') return <WorkCenterMasterPage/>;
  if(activePage==='Instrument Master') return <InstrumentMasterPage/>;
  if(activePage==='Department Master') return <DepartmentMasterPage/>;
  if(activePage==='Quality Master') return <QualityMasterPage/>;
  if(activePage==='Daily Task Master') return <DailyTaskMasterPage/>;
  if(activePage==='Asset Allocation') return <AssetAllocationPage/>;
  if(activePage==='Kind Attention') return <KindAttentionPage/>;
  if(activePage==='Remark Master') return <RemarkMasterPage/>;
  if(activePage==='General Task') return <GeneralTaskPage/>;
  if(activePage==='Process Price List') return <PriceListPage mode="process" access={ctx.adminAccess}/>;
  if(activePage==='Vendor Price List') return <PriceListPage mode="vendor" access={ctx.adminAccess}/>;
  if(activePage==='Customer Price List') return <PriceListPage mode="customer" access={ctx.adminAccess}/>;
  if(processSchemas[activePage])return <ProcessWorkspace key={activePage} title={activePage} configs={transactionConfigs} access={ctx.adminAccess} goToPage={ctx.goToPage} Suggest={DatabaseSuggestInput} navigationReference={ctx.navigationReference} assistantFilters={ctx.assistantFilters}/>;
  if(['Customer Payments','Vendor Payments'].includes(activePage))return <ProcessPayments title={activePage} configs={transactionConfigs} access={ctx.adminAccess} goToPage={ctx.goToPage} Suggest={DatabaseSuggestInput}/>;
  if(activePage==='Database Backup') return <DatabaseBackupPage access={ctx.adminAccess}/>;
  if(liveReportConfigs[activePage]) return <LiveReportPage reportKey={activePage} access={ctx.adminAccess}/>;
  if(activePage==='User Roles') return <SystemUserRolesPage/>;
  if(['Modules','Masters','Transactions','Reports','Menu'].includes(activePage)) return <SystemApplicationPage type={activePage} access={ctx.adminAccess} goToPage={ctx.goToPage}/>;
  if(activePage==='Users') return <SystemUsersPage/>;
  if(activePage==='Role Permissions') return <RolePermissionsPage/>;
  if(activePage==='Pending Approvals') return <PendingApprovalsPage access={ctx.adminAccess} goToPage={ctx.goToPage}/>;
  if(activePage==='Activity Log') return <ActivityLogPage access={ctx.adminAccess}/>;
  return <WorkflowPage key={activePage} title={activePage} goToPage={ctx.goToPage} workflowOverride={ctx.workflowOverrides?.[activePage]} access={ctx.adminAccess} navigationReference={ctx.navigationReference}/>;
}

const workflowLanes=[
  {key:'order',label:'Order → Cash',tone:'lane-blue',steps:[['Sales Enquiries',Activity],['Sales Quotations',FileText],['Sales Orders',ShoppingCart],['Work Order',Factory],['Material Request',ClipboardList],['Material Issue',StockIcon],['Route Cards',Route],['Production Output',Package],['Outward QC',CheckCircle2],['Delivery Challan',Truck],['Sales Invoice',IndianRupee],['Customer Payments',WalletCards]]},
  {key:'procure',label:'Procure → Pay',tone:'lane-green',steps:[['Purchase Indents',ClipboardList],['Indent To Order',ArrowRight],['Purchase Orders',CreditCard],['GRN',Truck],['Inward QC',BadgeCheck],['Purchase',FileText],['Vendor Payments',WalletCards]]},
  {key:'outsource',label:'Outsource / Job Work',tone:'lane-amber',steps:[['Work Order',Factory],['Outsource Issue DC',Truck],['Outsource Receipt',Package],['Inward Quality',BadgeCheck],['Job Work Return DC',Truck]]},
  {key:'returns',label:'Returns / Adjustments',tone:'lane-red',steps:[['Sales Return',RefreshCw],['Credit Note',FileText],['Customer Payments',WalletCards],['Scrap Entry',Trash2]]}
];

const forwardRules={
  ...imantraForwardStatuses,
  'CRM Pipeline':['Qualified','Quotation'],
  'Sales Enquiries':['New','Under Review','Quoted'],
  'Sales Quotations':['Approved','Sent','Accepted'],
  'Sales Orders':['Approved','Production Pending','Production Running'],
  'Purchase Indents':['Approved','Converted'],
  'Indent To Order':['Open'],
  'Purchase Orders':['Approved','Sent','Partially Received'],
  'GRN':['Awaiting QC','Accepted'],
  'Inward QC':['Passed'],
  'Work Order':['Released','Running'],
  'Material Request':['Approved','Issued'],
  'Material Issue':['Issued'],
  'Outsource Issue DC':['Dispatched','Part Received'],
  'Route Cards':['Running','Completed'],
  'Production Output':['QC Pending','Accepted'],
  'Outward QC':['Passed'],
  'Delivery Challan':['Approved','Dispatched','Delivered'],
  'Purchase':['Posted'],
  'Sales Return':['Credit Note'],
  'Credit Note':['Approved','Posted'],
  'Job Work Inward':['Accepted','Closed']
};

function buildHomeSuggestions(goToPage){
  const counts={
    products: arrayRows('dfab-erp-products-v3').length,
    customers: arrayRows('dfab-erp-customers-v2').length,
    vendors: arrayRows('dfab-erp-vendors-v2').length,
    boms: arrayRows('dfab-erp-production-bom-v2').length,
    routes: arrayRows('dfab-erp-route-card-v2').length,
    enquiries: arrayRows('dfab-erp-Sales Enquiries').length,
    quotations: arrayRows('dfab-erp-Sales Quotations').length,
    salesOrders: arrayRows('dfab-erp-Sales Orders').length,
    workOrders: arrayRows('dfab-erp-Work Order').length,
    pos: arrayRows('dfab-erp-Purchase Orders').length,
    grns: arrayRows('dfab-erp-GRN').length,
    invoices: arrayRows('dfab-erp-sales-invoices-v2').length,
  };
  const suggestions=[];
  if(!counts.products) suggestions.push({title:'Create Product Master', text:'Start by adding products so every commercial, stores and production transaction can reference a valid item.', page:'Products', tone:'warning'});
  if(counts.products && (!counts.boms || !counts.routes)) suggestions.push({title:'Finish Engineering Masters', text:'Products are available. Complete Production BOM and Route Card so Work Orders and production output can flow properly.', page:!counts.boms?'Production BOM':'Route Card', tone:'info'});
  if(counts.products && (!counts.customers || !counts.vendors)) suggestions.push({title:'Complete Account Masters', text:'Maintain both customers and vendors to unlock sales, procurement, invoice and payment flows end-to-end.', page:!counts.customers?'Customers':'Vendors', tone:'warning'});
  if(counts.products && counts.customers && !counts.enquiries) suggestions.push({title:'Start the Sales Flow', text:'Raise a Sales Enquiry and progress it to quotation and order so the downstream workflow can be tested properly.', page:'Sales Enquiries', tone:'success'});
  if(counts.salesOrders && !counts.workOrders) suggestions.push({title:'Release Work Orders', text:'Sales orders are present. Generate linked work orders to move into material request, issue and production.', page:'Work Order', tone:'info'});
  if(counts.pos && !counts.grns) suggestions.push({title:'Receive Procured Material', text:'Purchase Orders exist. Post GRN and inward QC so the items can reach stock correctly.', page:'GRN', tone:'info'});
  if(counts.quotations && !counts.salesOrders) suggestions.push({title:'Convert Quotations to Orders', text:'Commercial quotations are available. Move confirmed quotations into Sales Orders to continue the operational chain.', page:'Sales Orders', tone:'success'});
  if(counts.workOrders && !counts.invoices) suggestions.push({title:'Continue to Dispatch & Billing', text:'Work orders exist. Complete production, outward QC, delivery challan and invoice to close the order-to-cash cycle.', page:'Production Output', tone:'info'});
  return suggestions.slice(0,4);
}

function enterpriseDashboardData(access){
  // The same source projection as the corresponding process register is used.
  const count=module=>canAdminAccess(access,module,'view')?processDocuments(module,coreConfigs).length:0;
  return {
    pendingApprovals:pendingDocuments(access).filter(row=>!row.unresolved).length,
    activeSales:count('Sales Orders'),openPO:count('Purchase Orders'),
    activeWO:count('Work Order'),qcPending:count('Inward QC')
  };
}

function HomePage({goToPage,access}){
  const dashboardData=enterpriseDashboardData(access);
  const stats=[['Products','dfab-erp-products-v3',productLiveRows(),'Products',Package],['Customers','dfab-erp-customers-v2',customerRows,'Customers',Users],['Vendors','dfab-erp-vendors-v2',vendorRows,'Vendors',Building2],['Work orders','dfab-erp-Work Order',seeds['Work Order']||[],'Work Order',Factory]];
  const guidance=buildHomeSuggestions(goToPage);
  const flowHealth=[
    {label:'Masters ready',value:['dfab-erp-products-v3','dfab-erp-customers-v2','dfab-erp-vendors-v2'].every(key=>arrayRows(key).length>0)?'Healthy':'Needs attention'},
    {label:'Engineering ready',value:arrayRows('dfab-erp-production-bom-v2').length&&arrayRows('dfab-erp-route-card-v2').length?'Ready':'Pending'},
    {label:'Transactional flow',value:arrayRows('dfab-erp-Sales Orders').length||arrayRows('dfab-erp-Purchase Orders').length?'Active':'Waiting'}
  ];
  return <main className="content page-shell erp-home">
    <section className="home-hero-card premium-home-hero">
      <div className="home-hero-copy">
        <p className="eyebrow">DFAB · MANUFACTURING OPERATIONS</p>
        <h1>Operations workspace</h1>
        <p>{displayDate(todayISO())} · Connected commercial, material, production, quality and finance control.</p>
      </div>
      <div className="home-hero-actions"><button className="action-pill blue" onClick={()=>goToPage('Workflow Guide')}><Route size={16}/> Workflow guide</button></div>
      <div className="home-flow-health">{flowHealth.map(item=><div key={item.label}><small>{item.label}</small><b>{item.value}</b></div>)}</div>
    </section>

    <section className="sap-exec-strip" aria-label="Executive process status">{(()=>{const d=dashboardData;return [
      ['My Inbox',d.pendingApprovals,'Pending approvals','Pending Approvals',BadgeCheck,'critical'],
      ['Sales Orders',d.activeSales,'All sales orders','Sales Orders',ShoppingCart,'info'],
      ['Purchase Orders',d.openPO,'All purchase orders','Purchase Orders',CreditCard,'warning'],
      ['Work Orders',d.activeWO,'All work orders','Work Order',Factory,'success'],
      ['Inward QC',d.qcPending,'All inward QC records','Inward QC',CheckCircle2,'neutral']
    ].map(([label,value,caption,page,Icon,tone])=><button key={label} className={`sap-exec-tile ${tone}`} title={`${label}: ${caption}`} onClick={()=>goToPage(page)}><span className="sap-exec-icon"><Icon size={18}/></span><span><small>{label}</small><b>{Number(value||0).toLocaleString('en-IN')}</b><em>{caption}</em></span><ChevronRight size={15}/></button>)})()}</section>

    <section className="home-metrics" aria-label="ERP master summary">{stats.map(([label,key,fallback,page,Icon])=>{const count=visibleRows(key,readStored(key,fallback)).length;return <button className="home-metric" key={label} onClick={()=>goToPage(page)}><span className="metric-icon"><Icon size={21}/></span><span className="home-metric-copy"><small>{label}</small><b>{count.toLocaleString('en-IN')}</b><em>View records <ArrowUpRight size={13}/></em></span></button>})}</section>

    <section className="card home-command-center">
      <div className="section-intro"><div><p className="eyebrow">OPERATIONS CONTROL</p><h2>Daily command center</h2><p>Open the most-used operational areas directly from the dashboard while the sidebar stays focused on structured navigation.</p></div><span>Live workspace</span></div>
      <div className="home-command-grid">
        {[
          ['Sales pipeline','Sales Enquiries',FileText,'sales',arrayRows('dfab-erp-Sales Enquiries').length],
          ['Purchase control','Purchase Orders',ShoppingCart,'purchase',arrayRows('dfab-erp-Purchase Orders').length],
          ['Production','Work Order',Factory,'production',arrayRows('dfab-erp-Work Order').length],
          ['Quality','Inward QC',BadgeCheck,'quality',arrayRows('dfab-erp-Inward QC').length],
          ['Approvals','Pending Approvals',ShieldCheck,'approval',dashboardData.pendingApprovals],
          ['Inventory','Material Issue',StockIcon,'inventory',arrayRows('dfab-erp-Material Issue').length]
        ].map(([label,page,Icon,tone,count])=><button className={`home-command-tile ${tone}`} key={label} onClick={()=>goToPage(page)}><span className="command-tile-icon"><Icon size={18}/></span><span className="command-tile-copy"><small>{label}</small><b>{Number(count||0).toLocaleString('en-IN')}</b><em>Open module</em></span><ArrowUpRight size={14}/></button>)}
      </div>
    </section>

    {guidance.length>0&&<section className="card home-guidance-card">
      <div className="section-intro"><div><p className="eyebrow">SMART DATA GUIDANCE</p><h2>Suggested next actions from your ERP data</h2><p>The system reads your current masters and transactions, then recommends the next best module to continue the flow correctly.</p></div><span>{guidance.length} suggestions</span></div>
      <div className="home-guidance-grid">{guidance.map(item=><article className={`home-guidance-item ${item.tone||'info'}`} key={item.title}><div><h3>{item.title}</h3><p>{item.text}</p></div><button onClick={()=>goToPage(item.page)}><span>Open {item.page}</span><ArrowUpRight size={14}/></button></article>)}</div>
    </section>}

    <section className="card home-process">
      <div className="section-intro"><div><p className="eyebrow">CONNECTED ERP FLOWS</p><h2>Run the company by document lineage</h2><p>Every downstream document keeps its source reference, quantity gate and approval trail.</p></div><span>{workflowLanes.reduce((sum,lane)=>sum+lane.steps.length,0)} connected stages</span></div>
      <div className="workflow-lanes">{workflowLanes.map(lane=><section className={`workflow-lane ${lane.tone}`} key={lane.key}><div className="workflow-lane-title"><div><b>{lane.label}</b><small>Controlled process flow</small></div><span>{lane.steps.length} stages</span></div><div className="workflow-lane-steps">{lane.steps.map(([name,Icon],i)=><button key={`${lane.key}-${name}`} onClick={()=>goToPage(name)}><small>{String(i+1).padStart(2,'0')}</small><span className="workflow-step-icon"><Icon size={16}/></span><strong>{name}</strong><ArrowUpRight size={13}/></button>)}</div></section>)}</div>
    </section>

    <section className="home-lower">
      <article className="card home-support-card"><div className="home-support-head"><span><Wrench size={18}/></span><div><p className="eyebrow">MASTER DATA</p><h2>Engineering & master readiness</h2></div></div><p>Complete the core masters before releasing live transactions so every document references controlled company data.</p><div className="home-shortcuts">{['Products','Customers','Vendors','Production BOM','Route Card'].map(name=><button key={name} onClick={()=>goToPage(name)}><span>{name}</span><ArrowUpRight size={14}/></button>)}</div></article>
      <article className="card home-support-card"><div className="home-support-head"><span><ShieldCheck size={18}/></span><div><p className="eyebrow">GOVERNANCE</p><h2>Controls & recovery</h2></div></div><p>Use approvals, audit logs, role rights and cloud backup before rollout. Inventory remains traceable through immutable movements.</p><div className="home-shortcuts"><button onClick={()=>goToPage('Pending Approvals')}><span>Approvals</span><ArrowUpRight size={14}/></button><button onClick={()=>goToPage('Activity Log')}><span>Audit log</span><ArrowUpRight size={14}/></button><button onClick={()=>goToPage('Database Backup')}><span>Backup</span><ArrowUpRight size={14}/></button></div></article>
    </section>
  </main>;
}
function WorkflowGuide({goToPage}){
  const controls=[
    ['Sales control','Enquiry → quotation → accepted customer PO → sales order. Work orders can only be released from an approved order.','Sales Enquiries'],
    ['Procurement control','Indent → vendor selection → PO approval → GRN → inward QC. Only accepted material becomes available stock.','Purchase Indents'],
    ['Production control','Approved BOM + released route → work order → material request/issue → operation execution → output. Reject, rework and scrap stay separate.','Work Order'],
    ['Quality control','Inward, in-process and outward inspections are gates. Dispatch must never consume rejected or pending quantity.','Inward QC'],
    ['Dispatch & billing','Passed finished goods → delivery challan → sales invoice. Quantities remain linked to sales-order lines to prevent over-dispatch/over-invoice.','Delivery Challan'],
    ['Finance close','Vendor invoice is matched to PO/GRN/QC; customer receipts and vendor payments allocate against invoices. Receivable/payable balances are derived, not manually typed.','Customer Payments']
  ];
  return <main className="content page-shell"><div className="page-title-row"><div><p className="eyebrow">PRODUCTION PROCESS MODEL</p><h1>ERP workflow & interconnections</h1><p className="page-subtitle">Source-document lineage, quantity gates, approvals and auditability across the full manufacturing cycle.</p></div><button className="action-pill gray" onClick={()=>goToPage('Home')}>Back to Home</button></div><div className="workflow-guide-lanes">{workflowLanes.map(lane=><section className={`card workflow-guide-lane ${lane.tone}`} key={lane.key}><div><h2>{lane.label}</h2><span>{lane.steps.length} connected stages</span></div><div className="workflow-guide-steps">{lane.steps.map(([name,Icon],i)=><React.Fragment key={name}><button onClick={()=>goToPage(name)}><Icon size={17}/><b>{name}</b></button>{i<lane.steps.length-1&&<ChevronRight size={15}/>}</React.Fragment>)}</div></section>)}</div><div className="guide-grid">{controls.map(([name,text,page])=><section className="card guide-card" key={name}><h2>{name}</h2><p>{text}</p><button className="link-button" onClick={()=>goToPage(page)}>Open {page}<ArrowRight size={14}/></button></section>)}</div><section className="card architecture-card"><div><ShieldCheck size={24}/><h2>Production database controls</h2></div><div className="architecture-grid"><span><b>Security</b>Supabase Auth + organization RLS + role permissions</span><span><b>Traceability</b>Document registry + source links + immutable audit log</span><span><b>Inventory</b>Location-based immutable movement ledger</span><span><b>Engineering</b>Revision-controlled BOMs and routes</span><span><b>Finance</b>Derived receivables/payables and payment allocations</span><span><b>Storage</b>JSONB/TOAST compatibility cache plus normalized ERP tables</span></div></section></main>;
}
function WorkspaceSettings({access}){
  const [settings,setSettings]=useStoredRows('dfab-workspace-settings',{company:'DFAB Stainless Systems Pvt Ltd',currency:'INR',financialYear:'2026-2027'},true);const [draft,setDraft]=useState(settings);const [message,setMessage]=useState('');const [saving,setSaving]=useState(false);
  const canSave=canAdminAccess(access,'Settings',readStored('dfab-workspace-settings',null)===null?'create':'edit');
  const save=async e=>{
    e.preventDefault();
    if(saving||!canSave)return;
    if(!draft.company.trim()){setMessage('Enter a company name.');return;}
    setSaving(true);setMessage('');
    try{
      await writeCloudValueConfirmed('dfab-workspace-settings',draft,settings);
      setSettings(draft);setMessage('Workspace preferences saved.');
    }catch(error){setMessage(error.message);}
    finally{setSaving(false);}
  };
  return <main className="content page-shell"><h1>Settings</h1><div className="divider"/><form className="card settings-form" onSubmit={save}><h2>Workspace preferences</h2><p>Shared workspace display preferences.</p><div className="modal-grid">{[['Company display name','company'],['Currency','currency'],['Financial year','financialYear']].map(([label,key])=><label key={key}><span>{label}</span><input required value={draft[key]} onChange={e=>setDraft(v=>({...v,[key]:e.target.value}))}/></label>)}</div><button className="action-pill blue" type="submit" disabled={saving||!canSave}><Save size={16}/> Save preferences</button>{message&&<p role="status">{message}</p>}</form></main>;
}
function LocalSecurityPage(){
  const [current,setCurrent]=useState('');
  const [password,setPassword]=useState('');
  const [confirmation,setConfirmation]=useState('');
  const [nonce,setNonce]=useState('');
  const [verification,setVerification]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [message,setMessage]=useState('');
  const token=()=>JSON.parse(localStorage.getItem('dfab-erp-supabase-session')||'{}').access_token;
  const verify=async()=>{
    if(busy)return;
    setBusy(true);setError('');setMessage('');
    try{await requestPasswordVerification(token());setVerification(true);setMessage('Verification code requested. Check your sign-in email.');}
    catch(problem){setError(problem.message);}
    finally{setBusy(false);}
  };
  const submit=async event=>{
    event.preventDefault();
    if(busy)return;
    setError('');setMessage('');
    if(!current||password.length<12||password.length>128||!/[A-Za-z]/.test(password)||!/[0-9]/.test(password)){
      setError('Enter your current password and a new password of 12–128 characters with a letter and a number.');return;
    }
    if(password!==confirmation||current===password){setError('Confirm the same new password and choose one different from your current password.');return;}
    setBusy(true);
    try{
      await changeAuthPassword(token(),current,password,nonce.trim());
      setCurrent('');setPassword('');setConfirmation('');setNonce('');setVerification(false);
      setMessage('Password changed successfully.');
    }catch(problem){
      if(/reauth|verification|nonce/i.test(problem.message))setVerification(true);
      setError(problem.message);
    }finally{setBusy(false);}
  };
  return <main className="content page-shell">
    <h1>Change Password</h1><div className="divider"/>
    <form className="card settings-form" onSubmit={submit}>
      <h2>Sign-in security</h2>
      <div className="modal-grid">
        <label><span>Current password</span><input type="password" autoComplete="current-password" value={current} onChange={event=>setCurrent(event.target.value)} required/></label>
        <label><span>New password</span><input type="password" autoComplete="new-password" value={password} onChange={event=>setPassword(event.target.value)} required/></label>
        <label><span>Confirm new password</span><input type="password" autoComplete="new-password" value={confirmation} onChange={event=>setConfirmation(event.target.value)} required/></label>
        {verification&&<label><span>Verification code</span><input autoComplete="one-time-code" inputMode="numeric" value={nonce} onChange={event=>setNonce(event.target.value)}/></label>}
      </div>
      {error&&<p className="transaction-editor-error" role="alert">{error}</p>}
      {message&&<p role="status">{message}</p>}
      <div className="action-pills">
        <button type="submit" className="action-pill blue" disabled={busy}><ShieldCheck size={16}/> Change password</button>
        {verification&&<button type="button" className="action-pill gray" onClick={verify} disabled={busy}>Send verification code</button>}
      </div>
    </form>
  </main>;
}

function GroupsPage(){
  const [items,setItems]=useState(()=>{const saved=readStored('dfab-erp-product-groups-v2',[]);return Array.isArray(saved)?saved:[]});
  const [filter,setFilter]=useState('');const [selected,setSelected]=useState('');const [modal,setModal]=useState(false);const [form,setForm]=useState({name:'',description:'',parent:''});
  useSaveChangedRows('dfab-erp-product-groups-v2',items);
  const shown=items.filter(g=>matchesSearch([g.name,g.parent],filter));const active=items.find(g=>g.name===selected);
  const openCreate=parent=>{setForm({name:'',description:'',parent:parent||''});setModal(true)};
  const save=()=>{if(!form.name.trim()){alert('Product group name is required.');return}if(items.some(g=>g.name.toLowerCase()===form.name.trim().toLowerCase())){alert('This group already exists.');return}setItems(v=>[...v,{...form,name:form.name.trim(),description:form.description||form.name.trim()}]);setSelected(form.name.trim());setModal(false)};
  const children=active?items.filter(g=>g.parent===active.name):[];
  return <main className="content page-shell product-groups-live"><h1>Product Groups</h1><div className="divider"/><div className="cards-grid groups-live-grid"><section className="card groups-card"><div className="card-topline"><div/><button className="primary-pill" onClick={()=>openCreate('')}><Plus size={17}/> Create main group</button></div><div className="search-row"><input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search..."/><button className="clear" onClick={()=>setFilter('')}><X size={18}/></button><button className="search-btn" title="Search" onClick={e=>e.currentTarget.parentElement.querySelector('input')?.focus()}><Search size={20}/></button></div><div className="tree-list">{shown.map(g=><button className={`tree-item ${selected===g.name?'active':''}`} key={g.name} onClick={()=>setSelected(g.name)}><span className="tree-stem">{g.parent?'└─':'├─'}</span><Folder size={18} className="folder-icon"/><span>{g.name}</span></button>)}</div></section><section className="card group-info-card group-detail-card">{!active?<div className="select-placeholder">--Select group to view details--</div>:<div className="group-info-body"><h2>{active.name}</h2><span>Group description :</span><b>{active.description}</b><span>Parent group :</span><b>{active.parent||'-'}</b><div className="group-sub-action"><button className="primary-pill" onClick={()=>openCreate(active.name)}><Plus size={16}/> Create sub group</button></div><div className="group-divider"/><span>Sub groups :</span>{children.length>0&&<div className="group-child-list">{children.map(g=><button className="tree-item" key={g.name} onClick={()=>setSelected(g.name)}><Folder size={16}/>{g.name}</button>)}</div>}</div>}</section><section className="card group-info-card group-items-card"><div className="select-placeholder">--Select group to view items in group--</div></section></div>{modal&&<FormDialogBackdrop className="modal-backdrop"><div className="erp-modal group-create-modal"><div className="modal-head"><h2>Create new product group</h2><button className="icon-btn dark" onClick={()=>setModal(false)}><X size={20}/></button></div><div className="modal-grid group-modal-grid"><label className="modal-span-2"><span>Product group name*</span><input autoFocus placeholder="Product group name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label className="modal-span-2"><span>Product group description</span><textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label></div><div className="modal-actions"><button className="group-close-btn" onClick={()=>setModal(false)}>Close</button><button className="group-create-btn" onClick={save}>Create</button></div></div></FormDialogBackdrop>}</main>;
}

function StatCards({items,onSelect}){const selectCard=(index,label)=>{if(!onSelect)return;onSelect(index,label);requestAnimationFrame(()=>requestAnimationFrame(()=>{const content=document.querySelector('.page-transition-shell>.content');const sheet=content?.querySelector('[data-status-sheet="true"]');if(content&&sheet)content.scrollTo({top:Math.max(0,sheet.offsetTop-8),behavior:'smooth'})}))};return <div className="stat-cards">{items.map(({label,value,icon:Icon,tone,clickable=true},index)=>{const canSelect=!!onSelect&&clickable!==false;return <div className={`stat-card ${tone} ${canSelect?'stat-clickable':''}`} key={label} role={canSelect?'button':undefined} tabIndex={canSelect?0:undefined} onClick={()=>canSelect&&selectCard(index,label)} onKeyDown={e=>{if(canSelect&&(e.key==='Enter'||e.key===' ')){e.preventDefault();selectCard(index,label)}}}><Icon size={30}/><div className="stat-label">{label}</div><div className="stat-value">{value}</div></div>})}</div>}

function downloadCsv(filename,columns,rows){
 try{
  const esc=csvCell,csv=[columns.map(esc).join(','),...rows.map(r=>r.map(esc).join(','))].join('\r\n');
  const safeName=`dfab-${String(filename||'export').replace(/\.csv$/i,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}-${new Date().toISOString().slice(0,10)}.csv`;
  const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');
  a.href=url;a.download=safeName;a.style.display='none';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  window.dispatchEvent(new CustomEvent('erp-csv-feedback',{detail:{message:`Exported ${rows.length} row(s) to ${safeName}.`,ok:true}}));
 }catch(error){window.dispatchEvent(new CustomEvent('erp-csv-feedback',{detail:{message:`CSV export failed: ${error.message}`,ok:false}}));}
}

function ProductsPage(){
  const initial=[];
  const [rows,setRows]=useState(()=>readStored('dfab-erp-products',initial));const [type,setType]=useState('');const [group,setGroup]=useState('');const [search,setSearch]=useState('');const [modal,setModal]=useState(false);const [editing,setEditing]=useState(-1);const [form,setForm]=useState({code:'',name:'',type:'Fabricated',group:'',uom:'Nos',revision:'',status:'ACTIVE'});const fileRef=useRef(null);
  useSaveChangedRows('dfab-erp-products',rows);
  const filtered=rows.filter(r=>(!type||r[2]===type)&&(!group||r[3]===group)&&matchesSearch(r,search));const groupOptions=[...new Set([...groups,...rows.map(r=>r[3])])];
  const open=(row=null)=>{const i=row?rows.indexOf(row):-1;setEditing(i);setForm(row?{code:row[0],name:row[1],type:row[2],group:row[3],uom:row[4],revision:row[5],status:row[6]}:{code:`PRD-${String(rows.length+123).padStart(5,'0')}`,name:'',type:'Fabricated',group:'',uom:'Nos',revision:'R01',status:'ACTIVE'});setModal(true)};
  const save=()=>{if(!form.code.trim()||!form.name.trim()||!form.group){alert('Product code, name and group are required.');return}const row=[form.code,form.name,form.type,form.group,form.uom,form.revision||'-',form.status];setRows(v=>editing>=0?v.map((r,i)=>i===editing?row:r):[row,...v]);setModal(false)};
  const importCsv=e=>{const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{const parsed=parseCsv(String(reader.result)).slice(1).filter(r=>r.length>=2).map(r=>[r[0],r[1],r[2]||'Fabricated',r[3]||'UNASSIGNED',r[4]||'Nos',r[5]||'-',r[6]||'ACTIVE']);setRows(v=>[...parsed,...v]);e.target.value=''};reader.readAsText(file)};
  const counts={active:rows.filter(r=>r[6]==='ACTIVE').length,pending:rows.filter(r=>r[6].includes('PENDING')).length,inactive:rows.filter(r=>r[6]==='INACTIVE').length,rejected:rows.filter(r=>r[6]==='REJECTED').length,draft:rows.filter(r=>r[6]==='DRAFT').length};const cards=productCards.map((c,i)=>({...c,value:[rows.length,counts.active,counts.pending,counts.inactive,counts.rejected,counts.draft][i]}));
  return <main className="content page-shell"><h1>Products</h1><div className="divider"/><StatCards items={cards}/><div className="toolbar-row"><div className="filters-inline"><div className="field-col small-col"><label>Select Type</label><select value={type} onChange={e=>setType(e.target.value)}><option value="">--SELECT--</option><option>Fabricated</option><option>Bought Out</option></select></div><div className="field-col wide-col"><label>Select Group</label><select value={group} onChange={e=>setGroup(e.target.value)}><option value="">--SELECT--</option>{groupOptions.map(g=><option key={g}>{g}</option>)}</select></div><div className="master-search"><input placeholder="Search products..." value={search} onChange={e=>setSearch(e.target.value)}/><button title="Search" onClick={e=>e.currentTarget.parentElement.querySelector('input')?.focus()}><Search size={17}/></button></div></div><div className="action-pills"><input ref={fileRef} hidden type="file" accept=".csv" onChange={importCsv}/><button className="action-pill gray" onClick={()=>fileRef.current?.click()}><FileSpreadsheet size={15}/> Excel Product Import</button><button className="action-pill blue" onClick={()=>open()}><Plus size={16}/> Create new</button></div></div><section className="card master-card compact-table"><div className="table-wrap"><table><thead><tr><th>Product Code</th><th>Product Name</th><th>Type</th><th>Group</th><th>UOM</th><th>Drawing Rev</th><th>Status</th><th>Action</th></tr></thead><tbody>{filtered.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i===0?<span className="linkish">{v}</span>:i===6?<span className={`status-pill ${v==='REJECTED'?'rejected':'approved'}`}>{v}</span>:v}</td>)}<td><div className="row-actions"><button title="Edit" onClick={()=>open(r)}><PencilLine size={15}/></button><button title="Toggle status" onClick={()=>setRows(v=>v.map(x=>x===r?[...x.slice(0,6),x[6]==='ACTIVE'?'INACTIVE':'ACTIVE']:x))}><ArrowRight size={15}/></button><button title="Delete" onClick={async()=>{if(await confirm(`Delete ${r[0]}?`))setRows(v=>v.filter(x=>x!==r))}}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div></section>{modal&&<FormDialogBackdrop className="modal-backdrop"><div className="erp-modal"><div className="modal-head"><div><h2>{editing>=0?'Edit':'Create'} Product</h2><p>Product Master</p></div><button className="icon-btn dark" onClick={()=>setModal(false)}><X size={20}/></button></div><div className="modal-grid">{[['Product Code','code'],['Product Name','name'],['Type','type'],['Group','group'],['UOM','uom'],['Drawing Revision','revision'],['Status','status']].map(([label,key])=><label key={key}><span>{label}</span>{key==='type'?<select value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}><option>Fabricated</option><option>Bought Out</option></select>:key==='group'?<select value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}><option value="">--SELECT--</option>{groupOptions.map(g=><option key={g}>{g}</option>)}</select>:key==='status'?<select value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}><option>ACTIVE</option><option>DRAFT</option><option>APPROVAL PENDING</option><option>INACTIVE</option><option>REJECTED</option></select>:<input value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/>}</label>)}</div><div className="modal-actions"><button className="action-pill gray" onClick={()=>setModal(false)}>Cancel</button><button className="action-pill blue" onClick={save}><Save size={15}/> Save</button></div></div></FormDialogBackdrop>}</main>}

// A page opening must not write its initial cached data back to Supabase.
// Only user-driven row changes should persist, including intentional empty collections.
function useSaveChangedRows(key, rows){
  const previous=useRef({key,rows});
  useEffect(()=>{
    const last=previous.current;
    previous.current={key,rows};
    if(last.key!==key||last.rows===rows)return;
    try{writeStored(key,rows);}catch(error){alert(error.message);}
  },[key,rows]);
}

function useStoredRows(key,initial,manualPersist=false){
  const [state,setState]=useState(()=>({key,rows:readStored(key,initial)}));
  const mountedKey=useRef(null);
  if(state.key!==key)setState({key,rows:readStored(key,initial)});
  useEffect(()=>{
    if(state.key!==key)return;
    if(mountedKey.current!==key){mountedKey.current=key;return;}
    if(!manualPersist&&readStored(key,undefined)!==state.rows){
      try{writeStored(key,state.rows);}catch(error){alert(error.message);}
    }
  },[key,state]);
  const setRows=value=>setState(previous=>({key,rows:typeof value==='function'?value(previous.key===key?previous.rows:readStored(key,initial)):value}));
  return [state.key===key?state.rows:readStored(key,initial),setRows];
}
const productTypes=[];
const uomOptions=[];

function HsnMasterPage(){
  const initial=[];
  const [rows,setRows]=useStoredRows('dfab-erp-hsn-master',initial);const [selected,setSelected]=useState('');const [mode,setMode]=useState('');const [form,setForm]=useState({code:'',description:'',cgst:'9',sgst:'9',igst:'18',date:todayISO()});
  const open=kind=>{const current=rows.find(r=>r[0]===selected);setMode(kind);setForm(kind==='revise'&&current?{code:current[0],description:current[1],cgst:current[2],sgst:current[3],igst:current[4],date:todayISO()}:{code:'',description:'',cgst:'9',sgst:'9',igst:'18',date:todayISO()})};
  const save=()=>{if(!form.code.trim()){alert('HSN Code is required.');return}const row=[form.code,form.description||rows.find(r=>r[0]===form.code)?.[1]||'-',form.cgst,form.sgst,form.igst,form.date];setRows(v=>mode==='revise'&&v.some(r=>r[0]===form.code)?v.map(r=>r[0]===form.code?row:r):[row,...v]);setMode('');setSelected(form.code)};
  return <main className="content page-shell"><div className="page-title-row"><h1>HSN Master</h1><div className="action-pills"><button className="action-pill blue" onClick={()=>open('revise')}><Plus size={15}/> Revise HSN</button><button className="action-pill blue" onClick={()=>open('add')}><Plus size={15}/> Add HSN</button></div></div><div className="divider"/><section className="card product-master-card"><div className="product-filter-line"><label><span>HSN Code:</span><select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Select HSN Code</option>{rows.map(r=><option key={r[0]} value={r[0]}>{r[0]} - {r[1]}</option>)}</select></label></div><div className="table-wrap"><table><thead><tr>{['HSN Code','Description','CGST (%)','SGST (%)','IGST (%)','Applicable From'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{rows.filter(r=>!selected||r[0]===selected).map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i===0?<span className="linkish">{v}</span>:v}</td>)}</tr>)}</tbody></table></div></section>{mode&&<FormDialogBackdrop className="modal-backdrop"><div className="erp-modal"><div className="modal-head"><div><h2>{mode==='add'?'Add HSN Code':'Revise HSN'}</h2><p>HSN Master</p></div><button className="icon-btn dark" onClick={()=>setMode('')}><X size={20}/></button></div><div className="modal-grid"><label><span>HSN Code:</span>{mode==='revise'?<select value={form.code} onChange={e=>{const r=rows.find(x=>x[0]===e.target.value);setForm({...form,code:e.target.value,description:r?.[1]||'',cgst:r?.[2]||'9',sgst:r?.[3]||'9',igst:r?.[4]||'18'})}}><option value="">Select HSN Code</option>{rows.map(r=><option key={r[0]}>{r[0]}</option>)}</select>:<input value={form.code} onChange={e=>setForm({...form,code:e.target.value})}/>}</label>{mode==='add'&&<label><span>HSN Description:</span><input value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>}{[['CGST (%):','cgst'],['SGST (%):','sgst'],['IGST (%):','igst']].map(([l,k])=><label key={k}><span>{l}</span><input type="number" value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}<label><span>Applicable From Date:</span><DateInput type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label></div><div className="modal-actions"><button className="action-pill gray" onClick={()=>setMode('')}>Close</button><button className="action-pill blue" onClick={save}><Save size={15}/> Save</button></div></div></FormDialogBackdrop>}</main>
}

function SmallProductMaster({title,buttonLabel,columns,initial,storageKey}){
  const [rows,setRows]=useStoredRows(storageKey,initial);const [modal,setModal]=useState(false);const [editing,setEditing]=useState(-1);const [form,setForm]=useState({});
  const open=(r=null)=>{setEditing(r?rows.indexOf(r):-1);const f={};columns.forEach((c,i)=>f[c]=r?.[i]||'');setForm(f);setModal(true)};const save=()=>{if(!form[columns[0]]?.trim()){alert(`${columns[0]} is required.`);return}const row=columns.map(c=>form[c]||'-');setRows(v=>editing>=0?v.map((x,i)=>i===editing?row:x):[...v,row]);setModal(false)};
  return <main className="content page-shell"><div className="page-title-row"><h1>{title}</h1><button className="action-pill blue" onClick={()=>open()}><Plus size={15}/> {buttonLabel}</button></div><div className="divider"/><section className="card master-card"><div className="table-wrap"><table><thead><tr>{columns.map(c=><th key={c}>{c}</th>)}<th>Actions</th></tr></thead><tbody>{rows.map((r,ri)=><tr key={`${r[0]}-${ri}`}>{r.map((v,i)=><td key={i}>{v}</td>)}<td><div className="row-actions"><button onClick={()=>open(r)} title="Edit"><PencilLine size={14}/></button><button onClick={async()=>{if(await confirm(`Delete ${r[0]}?`))setRows(v=>v.filter(x=>x!==r))}} title="Delete"><Trash2 size={14}/></button></div></td></tr>)}</tbody></table></div></section>{modal&&<FormDialogBackdrop className="modal-backdrop"><div className="erp-modal small-master-modal"><div className="modal-head"><div><h2>{editing>=0?'Edit':buttonLabel}</h2><p>{title}</p></div><button className="icon-btn dark" onClick={()=>setModal(false)}><X size={20}/></button></div><div className="modal-grid">{columns.map(c=><label key={c}><span>{c}</span><input value={form[c]||''} onChange={e=>setForm({...form,[c]:e.target.value})}/></label>)}</div><div className="modal-actions"><button className="action-pill gray" onClick={()=>setModal(false)}>Close</button><button className="action-pill blue" onClick={save}><Save size={15}/> Save</button></div></div></FormDialogBackdrop>}</main>
}
function UomMasterPage(){return <SmallProductMaster title="Product UOMs" buttonLabel="Create New UOM" columns={['Product UOM','UOM Description']} storageKey="dfab-erp-uoms" initial={databaseSuggestions('UOM').map(x=>[x,x])}/>}
function ProductTypePage(){return <SmallProductMaster title="Product Types" buttonLabel="Create New Type" columns={['Product Types']} storageKey="dfab-erp-product-types" initial={[]}/>}
function ProductCategoryPage(){return <SmallProductMaster title="Product Categories" buttonLabel="Create New Category" columns={['Category Code','Product Category']} storageKey="dfab-erp-product-categories" initial={[]}/>}

function SealUploadsPage(){
  const [files,setFiles]=useState({signature:null,without:null}),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
  const [history,setHistory]=useStoredRows('dfab-erp-seal-uploads',[],true);
  const [documents,setDocuments]=useStoredRows('dfab-erp-seal-files-v1',{},true);
  const upload=async()=>{
    if(!files.signature&&!files.without){setMessage('Select at least one document before uploading.');return}
    setMessage('');setBusy(true);
    try{
      const [signature,without]=await Promise.all([readAttachment(files.signature),readAttachment(files.without)]);
      const id=new Date().toISOString(),updated={...documents,[id]:{signature,without}};
      const nextHistory=[[id,signature?.name||'-',without?.name||'-','Uploaded',id],...history];
      await writeCloudBatchConfirmed([
        {key:'dfab-erp-seal-files-v1',expected:documents,value:updated},
        {key:'dfab-erp-seal-uploads',expected:history,value:nextHistory}
      ]);
      setDocuments(updated);setHistory(nextHistory);setFiles({signature:null,without:null});setMessage('Documents saved successfully. You can download them from the upload history.');
    }catch(error){setMessage(error.message||'Could not save these documents. Please try again.')}finally{setBusy(false)}
  };
  return <main className="content page-shell premium-form-page premium-document-page"><div className="page-title-row"><div><span className="premium-page-eyebrow">DOCUMENT WORKSPACE</span><h1>Seal and Signature Documents</h1><p className="page-subtitle">Organize your seal and signature files with a clear preview before saving.</p></div></div><section className="card premium-document-card"><FormSectionHeading title="Upload documents" description="Add one or both versions. Images and PDF documents are supported." icon={Upload}/><div className="premium-document-grid"><section><h3><span>01</span> Signature</h3><p>Choose the document that includes your signature.</p><PremiumUploadField label="Signature document" value={files.signature} onSelect={file=>setFiles(v=>({...v,signature:file}))} accept=".png,.jpg,.jpeg,.webp,.gif,.pdf" disabled={busy}/></section><section><h3><span>02</span> Without Signature</h3><p>Choose the seal document without a signature.</p><PremiumUploadField label="Document without signature" value={files.without} onSelect={file=>setFiles(v=>({...v,without:file}))} accept=".png,.jpg,.jpeg,.webp,.gif,.pdf" disabled={busy}/></section></div><div className="premium-import-footer"><span><ShieldCheck size={16}/> Files are stored in the Supabase-backed ERP workspace</span><button className="action-pill blue" disabled={busy||(!files.signature&&!files.without)} onClick={upload}>{busy?<RefreshCw size={16} className="premium-spinner"/>:<Upload size={16}/>} {busy?'Saving documents…':'Upload'}</button></div>{message&&<p className="premium-upload-message" role="status">{message}</p>}</section>{history.length>0&&<section className="card premium-history-card"><FormSectionHeading title="Upload history" description="Previously saved versions remain available." icon={FileText}/><div className="table-wrap"><table><thead><tr><th>Date</th><th>Signature</th><th>Without Signature</th><th>Status</th></tr></thead><tbody>{history.map((r,i)=><tr key={r[4]||i}>{r.slice(0,4).map((v,j)=><td key={j}>{j===3?<span className="status-pill approved">{v}</span>:j===0&&r[4]?new Date(v).toLocaleString('en-GB'):j===1&&documents[r[4]]?.signature?<a className="link-button" href={documents[r[4]].signature.dataUrl} download={v}>{v}</a>:j===2&&documents[r[4]]?.without?<a className="link-button" href={documents[r[4]].without.dataUrl} download={v}>{v}</a>:v}</td>)}</tr>)}</tbody></table></div></section>}</main>;
}

function ImportSheet({title,onClose,onImport,columns}){return <PremiumImportPage title={title} onClose={onClose} onImport={onImport} columns={columns} onDownloadTemplate={()=>downloadCsv(`${title.replaceAll(' ','-')}-format.csv`,columns,[])}/>}

const productLiveRows=()=>[];

function ProductListPage(){
  const initial=useMemo(()=>productLiveRows(),[]);
  const [rows,setRows]=useStoredRows('dfab-erp-products-v3',initial);const [details,setDetails]=useStoredRows('dfab-erp-products-details-v1',{});const [screen,setScreen]=useState('list');useEffect(()=>{document.querySelector('.page-transition-shell>.content')?.scrollTo(0,0)},[screen]);const [type,setType]=useState('');const [group,setGroup]=useState('');const [applied,setApplied]=useState({type:'',group:''});const [statusFilter,setStatusFilter]=useState('ALL');const [search,setSearch]=useState('');const [missingHsnOnly,setMissingHsnOnly]=useState(false);const [editing,setEditing]=useState(-1);const [tab,setTab]=useState('Store details');const [profileTab,setProfileTab]=useState('Store details');const [profileRow,setProfileRow]=useState(null);const [selected,setSelected]=useState([]);const [pageSize,setPageSize]=useState(10);const [page,setPage]=useState(1);
  const empty={code:'',description:'',type:'',group:'',revision:'',uom:'',location:'',stockable:'STOCKABLE',inventory:'CLASS A',status:'DRAFT',salesDescription:'',salesUom:'',sellingPrice:'',purchaseUom:'',leadTime:'',vendor:'',hsn:'',gst:'18',drawingNo:'',drawingRevision:''};const [form,setForm]=useState(empty);const groupOptions=uniqueText([...arrayRows('dfab-erp-product-groups-v2').map(r=>typeof r==='string'?r:r?.name),...rows.map(r=>r[3])]);const typeOptions=uniqueText([...databaseSuggestions('Product Type'),...rows.map(r=>r[2])]);const uomMasterOptions=uniqueText([...databaseSuggestions('UOM'),...rows.map(r=>r[4])]);
  const missingHsnCodes=useMemo(()=>new Set(rows.filter(r=>!resolveLineHsn({code:r[0]},[r],details)).map(r=>r[0])),[rows,details]);
  const statusKey=statusFilter==='ALL'?'':statusFilter;const filtered=rows.filter(r=>(!applied.type||r[2]===applied.type)&&(!applied.group||String(r[3]??'').trim()===applied.group)&&(!statusKey||r[6]===statusKey)&&(!missingHsnOnly||missingHsnCodes.has(r[0]))&&matchesSearch(r,search));const pages=Math.max(1,Math.ceil(filtered.length/pageSize));const pageRows=filtered.slice((page-1)*pageSize,page*pageSize);useEffect(()=>{setPage(1);setSelected([])},[statusFilter,applied.type,applied.group,search,pageSize,missingHsnOnly]);useEffect(()=>{if(page>pages)setPage(pages)},[page,pages]);
  const masterSave=useSaveMasterDocument('dfab-erp-products-v3',rows,setRows,'dfab-erp-products-details-v1',details,setDetails);
  const openForm=(r=null)=>{setEditing(r?rows.indexOf(r):-1);setForm(r?{...empty,code:r[0],description:r[1],type:r[2],group:r[3],uom:r[4],revision:r[5],status:r[6],...details[r[0]]}:{...empty,code:`PRD-${String(rows.length+123).padStart(5,'0')}`});setTab(r&&missingHsnOnly?'Taxation details':'Store details');setScreen('form')};
  const openProfile=r=>{setForm({...empty,...details[r[0]]});setProfileRow(r);setProfileTab('Store details');setScreen('profile')};const save=async status=>{if(!form.code.trim()||!form.description.trim()||!form.type||!form.group||!form.uom){alert('Product code, description, type, group and stock UOM are required. Create the required masters first if the lists are empty.');return}if(rows.some((r,i)=>i!==editing&&r[0].toLowerCase()===form.code.trim().toLowerCase())){alert('Product code already exists.');return}if(['sellingPrice','leadTime','gst'].some(k=>form[k]!==''&&(!Number.isFinite(Number(form[k]))||Number(form[k])<0))||Number(form.gst)>100){alert('Enter valid non-negative prices, lead time and GST (0–100).');return}const row=[form.code.trim(),form.description,form.type,form.group,form.uom,form.revision||'-',status];if(!await masterSave.save(row,{...form,code:form.code.trim()},editing))return;setStatusFilter(status==='APPROVAL PENDING'?'APPROVAL PENDING':'DRAFT');setScreen('list')};
  const importFile=async file=>{try{const parsed=parseCsv(await file.text()).slice(1);if(!parsed.length)throw new Error('No product rows found.');const codes=new Set(rows.map(r=>r[0].toLowerCase()));const imported=parsed.map((r,i)=>{if(!r[0]||!r[1])throw new Error(`Row ${i+2}: product code and description are required.`);if(codes.has(r[0].toLowerCase()))throw new Error(`Duplicate product code: ${r[0]}`);codes.add(r[0].toLowerCase());return [r[0],r[1],r[2]||'FINISHED GOOD',r[3]||'UNASSIGNED',r[4]||'NOS',r[5]||'-',r[6]||'DRAFT']});setRows(v=>[...imported,...v]);setStatusFilter('ALL');setScreen('list')}catch(error){alert(error.message)}};
  const statusValues=['ALL','ACTIVE','APPROVAL PENDING','DEACTIVATED','REJECTED','DRAFT'];const counts=statusValues.map((s,i)=>i===0?rows.length:rows.filter(r=>r[6]===s).length);const cards=productCards.map((c,i)=>({...c,value:counts[i]}));
  const tabs=['Store details','Sales details','Purchase details','Taxation details','Other details','Attachments/Documents','Bill of Material','Route Card'];const detailFields={
    'Store details':[['Stock UOM','uom','select',uomMasterOptions],['Location','location'],['Is Stockable?','stockable','select',['STOCKABLE','NON STOCKABLE']],['Inventory Category','inventory','select',['CLASS A','CLASS B','CLASS C']]],
    'Sales details':[['Sales Description','salesDescription'],['Sales UOM','salesUom','select',uomMasterOptions],['Selling Price','sellingPrice','number']],
    'Purchase details':[['Purchase UOM','purchaseUom','select',uomMasterOptions],['Lead Time (Days)','leadTime','number'],['Preferred Vendor','vendor']],
    'Taxation details':[['HSN Code','hsn'],['GST (%)','gst','number']],
    'Other details':[['Drawing No.','drawingNo'],['Drawing Revision','drawingRevision']],
    'Attachments/Documents':[['Product Document','attachment','file']],
    'Bill of Material':[['Linked BOM','linkedBom']],
    'Route Card':[['Linked Route Card','linkedRoute']]
  };
  if(screen==='import')return <ImportSheet title="Product Upload - Excel" onClose={()=>setScreen('list')} onImport={importFile} columns={['Product Code','Product Description','Product Type','Product Group','Stock UOM','Revision','Status']}/>;
  if(screen==='profile'&&profileRow){const profilePanels={
    'Store details':[['Stock UOM',profileRow[4]],['Inventory Stockable?',form.stockable||'STOCKABLE'],['Inventory Location',form.location||'STORES'],['Inventory Category',form.inventory||'CLASS A']],
    'Sales details':[['Sales UOM',profileRow[4]],['Sales Rate',form.sellingPrice||'0.00000'],['Conversion Ratio','1.0000']],
    'Purchase details':[['Purchase UOM',profileRow[4]],['Purchase Rate','0.00000'],['Conversion Ratio','1.0000']],
    'Taxation details':[['HSN Code',form.hsn||'-'],['GST (%)',form.gst||'-']],
    'Other details':[['Product Brand','-'],['Rack','-'],['Bin','-'],['Remarks','-'],['MRN No.','-'],['Product category','-'],['Tally Sales Ledger Name','-'],['Tally Purchase Ledger Name','-']],
    'Attachments':[['Documents',form.attachment?<a href={form.attachment.dataUrl} download={form.attachment.name}>{form.attachment.name}</a>:'No attachments']],
    'Bill of Material':[['Linked BOM',form.linkedBom||'No BOM linked']],
    'Route Card':[['Route Card',form.linkedRoute||'No route card linked']]
  };const changeProfileStatus=()=>{const next=profileRow[6]==='ACTIVE'?'DEACTIVATED':'ACTIVE';const updated=[...profileRow.slice(0,6),next];setRows(v=>v.map(x=>x===profileRow?updated:x));setProfileRow(updated)};return <main className="content page-shell product-profile-sheet"><div className="page-title-row"><div><h1>Product Profile</h1><p className="page-subtitle">Products / {profileRow[0]}</p></div><button className="action-pill gray" onClick={()=>setScreen('list')}><X size={15}/> Close</button></div><div className="divider"/><section className="card product-profile-head"><div className="profile-product-photo">{form.photo?<img src={form.photo.dataUrl} alt={profileRow[1]} style={{width:90,height:90,objectFit:'contain'}}/>:<Package size={54}/>}<span>Product</span></div><div className="profile-facts">{[['Product code',profileRow[0]],['Product description',profileRow[1]],['Product group',profileRow[3]],['Product type',profileRow[2]],['Product status',profileRow[6]],['Product revision',profileRow[5]]].map(([k,v])=><div key={k}><span>{k}</span><b className={k==='Product status'?`profile-status ${String(v).toLowerCase()}`:''}>{v}</b></div>)}</div><div className="profile-actions"><button title="Edit Product" onClick={()=>openForm(profileRow)}><PencilLine size={18}/></button><button title={profileRow[6]==='ACTIVE'?'Deactivate Product':'Activate Product'} onClick={changeProfileStatus}>{profileRow[6]==='ACTIVE'?<CircleSlash size={18}/>:<CheckCircle2 size={18}/>}</button></div></section><section className="card product-profile-details"><div className="sheet-tabs">{Object.keys(profilePanels).map(x=><button className={profileTab===x?'active':''} key={x} onClick={()=>setProfileTab(x)}>{x}</button>)}</div><div className="profile-detail-grid">{profilePanels[profileTab].map(([k,v])=><div key={k}><span>{k}</span><b>{v}</b></div>)}</div></section><div className="profile-summary-grid"><section className="card profile-summary"><h3>Actions</h3><button className="stock-button" onClick={()=>alert('Stock movements are available in Reports → Stores → Stock Ledger. Inventory posting still requires backend integration.')}><ShoppingCart size={15}/> Stock</button></section><section className="card profile-summary"><h3>Inventory Status</h3><span>Current Stock</span><b>0.0000 {profileRow[4]}</b></section><section className="card profile-summary"><h3>Purchase Status</h3><span>Pending Purchase Order</span><b>0.00 {profileRow[4]}</b></section><section className="card profile-summary"><h3>Sales Status</h3><span>Pending Sales Order</span><b>0.00 {profileRow[4]}</b></section></div></main>}
  if(screen==='form')return <main className="content page-shell product-sheet premium-form-page"><div className="page-title-row"><button type="button" className="erp-form-back" onClick={()=>setScreen('list')} aria-label="Back to records"><ArrowLeft size={17}/> Back</button><div><h1>{editing>=0?'Edit Product':'Create New Product'}</h1><p className="page-subtitle">Please enter product details</p></div><div className="action-pills"><button className="action-pill blue" disabled={masterSave.saving} onClick={()=>save('APPROVAL PENDING')}><Send size={15}/> Submit</button><button className="action-pill green" disabled={masterSave.saving} onClick={()=>save('DRAFT')}><Save size={15}/> Save as Draft</button><button className="action-pill gray" onClick={()=>setScreen('list')}><X size={15}/> Close</button></div></div><div className="divider"/><section className="card product-form-card"><FormSectionHeading title="Product information" description="Add the core details that identify this product." icon={Package}/><div className="premium-record-layout"><div className="erp-form-grid premium-record-fields"><label><span>Product code*</span><input value={form.code} onChange={e=>setForm({...form,code:e.target.value})}/></label><label className="form-span-2"><span>Product description</span><textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><label><span>Product type*</span><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="">--SELECT--</option>{typeOptions.map(x=><option key={x}>{x}</option>)}</select></label><label><span>Product group*</span><select value={form.group} onChange={e=>setForm({...form,group:e.target.value})}><option value="">--SELECT--</option>{groupOptions.map(x=><option key={x}>{x}</option>)}</select></label><label><span>Product Revision</span><input value={form.revision} onChange={e=>setForm({...form,revision:e.target.value})}/></label></div><aside className="premium-attachment-panel"><span className="premium-panel-caption">PRODUCT IMAGE</span><h3>Give it a clear identity</h3><p>A product image helps your team identify the right item.</p><PremiumUploadField label="Product Photo" compact value={form.photo} accept=".png,.jpg,.jpeg,.webp,.gif" onSelect={async file=>{const photo=await readAttachment(file);setForm(v=>({...v,photo}))}}/></aside></div><div className="sheet-tabs">{tabs.map(x=><button className={tab===x?'active':''} key={x} onClick={()=>setTab(x)}>{x}</button>)}</div><FormSectionHeading title={tab} description="Keep the related product details together." icon={ClipboardList}/><div className="erp-form-grid tab-form">{detailFields[tab].map(([label,key,type='text',options])=><label key={key}><span>{label} :</span>{type==='select'?<select value={form[key]||''} onChange={e=>setForm({...form,[key]:e.target.value})}>{options.map(x=><option key={x}>{x}</option>)}</select>:type==='file'?<PremiumUploadField label={label} value={form[key]} onSelect={async file=>{const attachment=await readAttachment(file);setForm(v=>({...v,[key]:attachment}))}}/>:<DatabaseSuggestInput label={label} type={type} value={form[key]||''} onChange={e=>setForm({...form,[key]:e.target.value})}/>}</label>)}</div></section></main>;
  const selectMode=statusFilter==='ALL'||statusFilter==='APPROVAL PENDING';const toggleSelect=code=>setSelected(v=>v.includes(code)?v.filter(x=>x!==code):[...v,code]);const allSelected=filtered.length>0&&filtered.every(r=>selected.includes(r[0]));const toggleAll=()=>setSelected(allSelected?[]:filtered.map(r=>r[0]));const bulkStatus=status=>{setRows(v=>v.map(r=>selected.includes(r[0])?[...r.slice(0,6),status]:r));setSelected([]);setStatusFilter(status)};const bulkDelete=async()=>{if(!selected.length){alert('Select at least one product.');return}if(await confirm(`Delete ${selected.length} selected product(s)?`)){setRows(v=>v.filter(r=>!selected.includes(r[0])));setSelected([])}};const start=(page-1)*pageSize+1;const end=Math.min(page*pageSize,filtered.length);const pageButtons=Array.from(new Set([1,2,3,4,5,page-1,page,page+1,pages].filter(n=>n>=1&&n<=pages))).sort((a,b)=>a-b);const sheetTitle={ALL:'All Products',ACTIVE:'Active Products','APPROVAL PENDING':'Products Pending for Approval',DEACTIVATED:'Deactivated Products',REJECTED:'Rejected Products',DRAFT:'Products In Draft'}[statusFilter]||'Products';
  return <main className="content page-shell product-list-live"><h1>Products</h1><div className="divider"/><StatCards items={cards} onSelect={i=>setStatusFilter(statusValues[i])}/><div className="toolbar-row"><div className="filters-inline"><div className="field-col small-col"><label>Select Type</label><select value={type} onChange={e=>setType(e.target.value)}><option value="">--SELECT--</option>{productTypes.map(x=><option key={x}>{x}</option>)}</select></div><div className="field-col wide-col"><label>Select Group</label><select value={group} onChange={e=>setGroup(e.target.value)}><option value="">--SELECT--</option>{groupOptions.map(x=><option key={x}>{x}</option>)}</select></div><button className="mini-filter-btn" onClick={()=>setApplied({type,group})}><Filter size={14}/> Filter</button></div><div className="action-pills"><button className="action-pill gray" onClick={()=>setScreen('import')}><FileSpreadsheet size={15}/> Excel Product Import</button><button className="action-pill blue" onClick={()=>openForm()}><Plus size={15}/> Create new</button></div></div>{statusFilter&&<section className="card product-data-card" data-status-sheet="true"><div className="customer-sheet-title product-sheet-title"><span>{sheetTitle} ({filtered.length})</span><div className="product-title-actions"><RefreshCw size={18}/>{selectMode&&<label><input type="checkbox" checked={allSelected} onChange={toggleAll}/> Select All</label>}{statusFilter==='ALL'&&<button className="action-pill red" onClick={bulkDelete}><Trash2 size={14}/> Delete Selected Products</button>}{statusFilter==='APPROVAL PENDING'&&<><button className="action-pill green" onClick={()=>bulkStatus('ACTIVE')}><CheckCircle2 size={14}/> Approve Selected Products</button><button className="action-pill red" onClick={()=>bulkStatus('REJECTED')}><ThumbsDown size={14}/> Reject Selected Products</button></>}</div></div><div className="product-table-controls"><label><input type="checkbox" checked={missingHsnOnly} onChange={e=>setMissingHsnOnly(e.target.checked)}/> Missing HSN only ({missingHsnCodes.size})</label><div className="data-table-head"><label>Show <select value={pageSize} onChange={e=>setPageSize(Number(e.target.value))}>{[10,25,50,100].map(x=><option key={x}>{x}</option>)}</select> entries</label></div><div className="data-search"><span>Search:</span><input value={search} onChange={e=>setSearch(e.target.value)}/></div></div>{filtered.length>0&&<><div className="table-wrap"><table className="product-live-table"><thead><tr>{['Product Code','Description','Product Type','Group','UOM','Status'].map(x=><th key={x}>{x}</th>)}{selectMode&&<th><span>Select</span><br/><span>Delete</span></th>}</tr></thead><tbody>{pageRows.map(r=><tr key={r[0]}><td><button className="link-button" onClick={()=>openProfile(r)}>{r[0]}</button></td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td><td>{r[4]}</td><td><span className={`status-pill ${r[6]==='REJECTED'?'rejected':r[6]==='DEACTIVATED'?'deactivated':'approved'}`}>{r[6]}</span></td>{selectMode&&<td className="select-cell"><input type="checkbox" checked={selected.includes(r[0])} onChange={()=>toggleSelect(r[0])}/></td>}</tr>)}</tbody></table></div><div className="data-table-foot"><span>Showing {start} to {end} of {filtered.length.toLocaleString()} entries</span><div className="pagination" data-erp-page={page} data-erp-page-count={pages}><button disabled={page===1} onClick={()=>setPage(v=>Math.max(1,v-1))}>Previous</button>{pageButtons.map((n,i)=><React.Fragment key={n}>{i>0&&n-pageButtons[i-1]>1&&<span>…</span>}<button className={page===n?'active':''} onClick={()=>setPage(n)}>{n}</button></React.Fragment>)}<button disabled={page===pages} onClick={()=>setPage(v=>Math.min(pages,v+1))}>Next</button></div></div></>}{filtered.length===0&&<div className="product-zero-state">{rows.length===0?'No product records are available.':'No products match the current filters. Change the filters or search to see products.'}</div>}</section>}</main>
}

function ProductionBomPage(){
  const [details,setDetails]=useStoredRows('dfab-erp-bom-details-v1',{});
  const initial=[];const [rows,setRows]=useStoredRows('dfab-erp-production-bom-v2',initial);const [screen,setScreen]=useState('list');useEffect(()=>{document.querySelector('.page-transition-shell>.content')?.scrollTo(0,0)},[screen]);const [customer,setCustomer]=useState('');const [statusFilter,setStatusFilter]=useState('');const [editing,setEditing]=useState(-1);const [form,setForm]=useState({product:'',description:'',qty:'1',remarks:'',number:`BOM/26/${String(rows.length+14).padStart(4,'0')}`,date:todayISO(),revision:'R01',customer:''});const [lines,setLines]=useState([{code:'',description:'',qty:'1',uom:'NOS',rate:'0',scrapPercent:'0',remarks:''}]);
  const masterSave=useSaveMasterDocument('dfab-erp-production-bom-v2',rows,setRows,'dfab-erp-bom-details-v1',details,setDetails);
  const openForm=(r=null)=>{setEditing(r?rows.indexOf(r):-1);setForm(r?{product:r[1],description:r[1],qty:r[3],remarks:'',number:r[0],date:todayISO(),revision:r[4],customer:r[2]}:{product:'',description:'',qty:'1',remarks:'',number:`BOM/26/${String(rows.length+14).padStart(4,'0')}`,date:todayISO(),revision:'R01',customer:''});setLines([{code:'',description:'',qty:'1',uom:'NOS',rate:'0',scrapPercent:'0',remarks:''}]);if(r&&details[r[0]]){setForm(v=>({...v,...details[r[0]].form}));setLines(Array.isArray(details[r[0]].lines)&&details[r[0]].lines.length?details[r[0]].lines:[])}setScreen('form')};
  const save=async status=>{if(!form.product||!form.number){alert('BOM Product and BOM Number are required.');return}if(status!=='DRAFT'){const issue=bomMasterIssue(form,lines,readStored('dfab-erp-products-v3',[]));if(issue){alert(issue);return;}}if(rows.some((r,i)=>i!==editing&&r[0]===form.number)){alert('Document number already exists.');return}const row=[form.number,form.product,form.customer||'-',form.qty,form.revision,status];if(!await masterSave.save(row,{form,lines},editing))return;setScreen('list')};const cards=['All BOM','Active BOM','Approval Pending','Deactivated BOM','Rejected BOM','BOM in Draft'].map((label,i)=>({...productCards[i],label,value:i===0?rows.length:rows.filter(r=>r[5]===['','ACTIVE','APPROVAL PENDING','INACTIVE','REJECTED','DRAFT'][i]).length}));const importFile=async file=>{try{const imported=parseCsv(await file.text()).slice(1);if(!imported.length)throw new Error('No BOM rows found.');const codes=new Set(rows.map(r=>r[0]));for(const r of imported){if(!r[0]||!r[1]||!(Number(r[3])>0))throw new Error('Each BOM needs a number, product and positive quantity.');if(codes.has(r[0]))throw new Error(`Duplicate BOM number: ${r[0]}`);codes.add(r[0])}setRows(v=>[...imported.map(r=>[r[0],r[1],r[2]||'-',r[3],r[4]||'R01',r[5]||'DRAFT']),...v]);setScreen('list')}catch(error){alert(error.message)}};
  if(screen==='import')return <ImportSheet title="BOM Excel Import" onClose={()=>setScreen('list')} onImport={importFile} columns={['BOM Number','Product','Customer','Quantity','Revision','Status']}/>;
  if(screen==='form')return <main className="content page-shell product-sheet premium-form-page"><div className="page-title-row"><button type="button" className="erp-form-back" onClick={()=>setScreen('list')} aria-label="Back to records"><ArrowLeft size={17}/> Back</button><h1>{editing>=0?'Edit Production BOM':'Create Production BOM'}</h1><div className="action-pills"><button className="action-pill blue" disabled={masterSave.saving} onClick={()=>save('APPROVAL PENDING')}><Send size={15}/> Submit for Approval</button><button className="action-pill green" disabled={masterSave.saving} onClick={()=>save('DRAFT')}><Save size={15}/> Save as Draft</button><button className="action-pill gray" onClick={()=>setScreen('list')}><X size={15}/> Cancel</button></div></div><div className="divider"/><section className="card product-form-card"><FormSectionHeading title="BOM details" description="Define the product, revision and component requirements." icon={ClipboardList}/><div className="erp-form-grid">{[['BOM Product*','product'],['Product Description','description','textarea'],['BOM Qty*','qty','number'],['Remarks','remarks','textarea'],['BOM Number*','number'],['BOM Date*','date','date'],['BOM Revision No.*','revision'],['Customer Name','customer']].map(([l,k,t='text'])=><label key={k}><span>{l}</span>{t==='textarea'?<textarea value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/>:<DatabaseSuggestInput label={l} type={t} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} onResolved={(value,product)=>{if(k==='product'&&product)setForm(v=>({...v,product:value,description:product[1]||v.description}))}}/>}</label>)}</div><div className="line-section-head"><b>BOM Products</b><button className="action-pill blue" onClick={()=>setLines(v=>[...v,{code:'',description:'',qty:'1',uom:'NOS',rate:'0',scrapPercent:'0',remarks:''}])}><Plus size={14}/> Add Product</button></div><p className="data-notice">Enter actual raw-material codes, quantities per BOM base quantity and approved scrap allowance. Empty or invalid BOMs cannot be approved.</p><EditableLines columns={['Product Code','Description','Quantity','UOM','Rate','Scrap %','Remarks']} keys={['code','description','qty','uom','rate','scrapPercent','remarks']} rows={lines} setRows={setLines}/></section></main>;
  return <main className="content page-shell"><h1>Production BOM</h1><div className="divider"/><StatCards items={cards} onSelect={i=>setStatusFilter(['','ACTIVE','APPROVAL PENDING','INACTIVE','REJECTED','DRAFT'][i])}/><div className="toolbar-row"><div className="filters-inline"><div className="field-col wide-col"><label>Select Customer</label><select value={customer} onChange={e=>setCustomer(e.target.value)}><option value="">--Select--</option>{[...new Set(rows.map(r=>r[2]))].map(x=><option key={x}>{x}</option>)}</select></div><button className="mini-filter-btn" onClick={()=>setStatusFilter('')}><Filter size={14}/> Filter</button></div><div className="action-pills"><button className="action-pill gray" onClick={()=>setScreen('import')}><FileSpreadsheet size={15}/> Excel BOM Import</button><button className="action-pill blue" onClick={()=>openForm()}><Plus size={15}/> Create new BOM</button></div></div>{statusFilter&&<button className="clear-filter-chip" onClick={()=>setStatusFilter('')}>{statusFilter} <X size={12}/></button>}{rows.some(r=>r[5]==='ACTIVE'&&!details[r[0]]?.lines?.length)&&<p className="data-notice" role="status">Active BOM summaries without saved components: {rows.filter(r=>r[5]==='ACTIVE'&&!details[r[0]]?.lines?.length).map(r=>r[0]).join(', ')}. Add actual raw materials before raising a purchase indent.</p>}<MasterRowsTable columns={['BOM Number','Product','Customer','BOM Qty','Revision','Status']} rows={rows.filter(r=>(!customer||r[2]===customer)&&(!statusFilter||r[5]===statusFilter))} setRows={setRows} onEdit={openForm} approvalIssue={r=>bomMasterIssue({product:r[1],qty:r[3],...details[r[0]]?.form},details[r[0]]?.lines,readStored('dfab-erp-products-v3',[]))}/></main>
}

function RouteCardMasterPage(){
  const [details,setDetails]=useStoredRows('dfab-erp-route-details-v1',{});
  const initial=[];const [rows,setRows]=useStoredRows('dfab-erp-route-card-v2',initial);const [screen,setScreen]=useState('list');useEffect(()=>{document.querySelector('.page-transition-shell>.content')?.scrollTo(0,0)},[screen]);const [statusFilter,setStatusFilter]=useState('');const [editing,setEditing]=useState(-1);const [form,setForm]=useState({product:'',description:'',remarks:'',number:`RC/26/${String(rows.length+414).padStart(4,'0')}`,date:todayISO(),revision:'R01',drawing:'',drawingRevision:''});const [lines,setLines]=useState([{process:'',description:'',type:'In-house',qc:'Yes',workCenter:'',machine:'',setup:'',cycle:'',remarks:''}]);
  const masterSave=useSaveMasterDocument('dfab-erp-route-card-v2',rows,setRows,'dfab-erp-route-details-v1',details,setDetails);
  const openForm=(r=null)=>{setEditing(r?rows.indexOf(r):-1);setForm(r?{product:r[1],description:r[1],remarks:'',number:r[0],date:isoDate(r[2])||todayISO(),revision:r[3],drawing:r[4],drawingRevision:''}:{product:'',description:'',remarks:'',number:`RC/26/${String(rows.length+414).padStart(4,'0')}`,date:todayISO(),revision:'R01',drawing:'',drawingRevision:''});setLines([{process:'',description:'',type:'In-house',qc:'Yes',workCenter:'',machine:'',setup:'',cycle:'',remarks:''}]);if(r&&details[r[0]]){setForm(v=>({...v,...details[r[0]].form}));setLines(Array.isArray(details[r[0]].lines)&&details[r[0]].lines.length?details[r[0]].lines:[])}setScreen('form')};
  const save=async status=>{if(!form.product||!form.number){alert('Route Card Product and Number are required.');return}const issue=status==='DRAFT'?'':routeApprovalIssue(lines);if(issue){alert(issue);return;}if(rows.some((r,i)=>i!==editing&&r[0]===form.number)){alert('Document number already exists.');return}const row=[form.number,form.product,form.date,form.revision,form.drawing||'-',status];if(!await masterSave.save(row,{form,lines},editing))return;setScreen('list')};const cards=['All Route Cards','Active Route Cards','Approval Pending','Deactivated Route Cards','Rejected Route Cards','Route Cards in Draft'].map((label,i)=>({...productCards[i],label,value:i===0?rows.length:rows.filter(r=>r[5]===['','ACTIVE','APPROVAL PENDING','INACTIVE','REJECTED','DRAFT'][i]).length}));
  if(screen==='form')return <main className="content page-shell product-sheet premium-form-page"><div className="page-title-row"><button type="button" className="erp-form-back" onClick={()=>setScreen('list')} aria-label="Back to records"><ArrowLeft size={17}/> Back</button><h1>{editing>=0?'Edit Route Card':'Create Route Card'}</h1><div className="action-pills"><button className="action-pill blue" disabled={masterSave.saving} onClick={()=>save('APPROVAL PENDING')}><Send size={15}/> Submit for Approval</button><button className="action-pill green" disabled={masterSave.saving} onClick={()=>save('DRAFT')}><Save size={15}/> Save as Draft</button><button className="action-pill gray" onClick={()=>setScreen('list')}><X size={15}/> Cancel</button></div></div><div className="divider"/><section className="card product-form-card"><FormSectionHeading title="Route card details" description="Define the product revision and its production operations." icon={Route}/><div className="erp-form-grid">{[['Route Card Product*','product'],['Product Description','description','textarea'],['Remarks','remarks','textarea'],['Route Card Number*','number'],['Issue Date*','date','date'],['Route Card Revision No.*','revision'],['Drawing No.','drawing'],['Drawing Revision','drawingRevision']].map(([l,k,t='text'])=><label key={k}><span>{l}</span>{t==='textarea'?<textarea value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/>:<DatabaseSuggestInput label={l} type={t} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} onResolved={(value,product)=>{if(k==='product'&&product)setForm(v=>({...v,product:value,description:product[1]||v.description,drawing:objectRows('dfab-erp-products-details-v1')[product[0]]?.drawingNo||v.drawing,drawingRevision:objectRows('dfab-erp-products-details-v1')[product[0]]?.drawingRevision||v.drawingRevision}))}}/>}</label>)}</div><div className="line-section-head"><b>Route Processes</b><button className="action-pill blue" onClick={()=>setLines(v=>[...v,{process:'',description:'',type:'In-house',qc:'Yes',workCenter:'',machine:'',setup:'',cycle:'',remarks:''}])}><Plus size={14}/> Add Process</button></div><p className="data-notice">Enter the actual operation sequence from the approved drawing/process plan. Process, work centre, setup time and cycle time are required for approval. Enter 0 only when the verified time is zero. Save a draft to complete later, or submit for approval before loading it on a work order.</p><EditableLines columns={['Process Name','Description','Process Type','QC','Work Center','Machine','Setup Time','Cycle Time','Remarks']} keys={['process','description','type','qc','workCenter','machine','setup','cycle','remarks']} rows={lines} setRows={setLines} requiredKeys={['process','workCenter','setup','cycle']}/></section></main>;
  return <main className="content page-shell"><h1>Route Cards</h1><div className="divider"/><StatCards items={cards} onSelect={i=>setStatusFilter(['','ACTIVE','APPROVAL PENDING','INACTIVE','REJECTED','DRAFT'][i])}/><div className="toolbar-row route-toolbar"><div>{statusFilter&&<button className="clear-filter-chip" onClick={()=>setStatusFilter('')}>{statusFilter} <X size={12}/></button>}</div><button className="action-pill blue" onClick={()=>openForm()}><Plus size={15}/> Create new Route Card</button></div>{rows.some(r=>r[5]==='ACTIVE'&&routeOperationsIssue(details[r[0]]?.lines))&&<p className="data-notice" role="status">Active route cards missing valid operations: {rows.filter(r=>r[5]==='ACTIVE'&&routeOperationsIssue(details[r[0]]?.lines)).map(r=>r[0]).join(', ')}. Open the record, add its verified processes, and submit for approval.</p>}<MasterRowsTable columns={['Route Card No','Product','Issue Date','Revision','Drawing No','Status']} rows={rows.filter(r=>!statusFilter||r[5]===statusFilter)} setRows={setRows} onEdit={openForm} approvalIssue={r=>routeApprovalIssue(details[r[0]]?.lines)}/></main>
}

function EditableLines({columns,keys,rows,setRows,requiredKeys=[]}){
  const update=(rowIndex,key,value)=>setRows(current=>current.map((row,index)=>{
    if(index!==rowIndex)return row;
    const next={...row,[key]:value};
    if(['code','product','item'].includes(key)){
      const product=productFromDatabase(value);
      if(product){if('description' in next)next.description=product[1]||next.description;if('uom' in next)next.uom=product[4]||next.uom;}
    }
    return next;
  }));
  return <div className="table-wrap editable-lines"><table><thead><tr><th>Actions</th><th>Sl.No.</th>{columns.map((x,i)=><th key={x}>{x}{requiredKeys.includes(keys[i])?' *':''}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}><td><button className="line-remove" disabled={rows.length===1} onClick={()=>setRows(v=>v.filter((_,x)=>x!==i))}><Trash2 size={13}/></button></td><td>{i+1}</td>{keys.map((k,columnIndex)=><td key={k}><DatabaseSuggestInput label={columns[columnIndex]||k} required={requiredKeys.includes(k)} type={/qty|rate|setup|cycle|scrapPercent/.test(k)?'number':'text'} min="0" step="any" value={r[k]} onChange={e=>update(i,k,e.target.value)}/></td>)}</tr>)}</tbody></table></div>
}
function MasterRowsTable({columns,rows,setRows,onEdit,approvalIssue}){return <section className="card master-card" data-status-sheet="true"><div className="table-wrap"><table><thead><tr>{columns.map(x=><th key={x}>{x}</th>)}<th>Actions</th></tr></thead><tbody>{rows.map((r,i)=><tr key={`${r[0]}-${i}`}>{r.map((v,j)=><td key={j}>{j===0?<button className="link-button" onClick={()=>onEdit?.(r)}>{v}</button>:j===r.length-1?<span className={`status-pill ${v==='REJECTED'?'rejected':'approved'}`}>{v}</span>:v}</td>)}<td><div className="row-actions">{onEdit&&<button title="Open sheet" onClick={()=>onEdit(r)}><PencilLine size={14}/></button>}<button title="Change status" onClick={()=>{const issue=r.at(-1)!=='ACTIVE'?approvalIssue?.(r):'';if(issue){alert(issue);return;}setRows(v=>v.map(x=>x===r?[...x.slice(0,-1),x.at(-1)==='ACTIVE'?'INACTIVE':'ACTIVE']:x));}}><ArrowRight size={14}/></button><button title="Delete" onClick={async()=>{if(await confirm(`Delete ${r[0]}?`))setRows(v=>v.filter(x=>x!==r))}}><Trash2 size={14}/></button></div></td></tr>)}</tbody></table></div></section>}

const customerRows = [];

const vendorRows = [];

function CustomerPage({accountType='Customer',initialRows=customerRows,cardDefs=customerCards,storageKey='dfab-erp-customers-v2'}){
  const plural=`${accountType}s`;const accountGroup=plural.toUpperCase();
  const [rows,setRows]=useStoredRows(storageKey,initialRows);const [details,setDetails]=useStoredRows(`${storageKey}-details`,{});const [screen,setScreen]=useState('list');useEffect(()=>{document.querySelector('.page-transition-shell>.content')?.scrollTo(0,0)},[screen]);const [statusFilter,setStatusFilter]=useState('ALL');const [search,setSearch]=useState('');const [pageSize,setPageSize]=useState(10);const [page,setPage]=useState(1);const [editing,setEditing]=useState(-1);const [profileRow,setProfileRow]=useState(null);const [profileTab,setProfileTab]=useState('Taxation details');const [formTab,setFormTab]=useState('Taxation details');
  const empty={code:'',name:'',address1:'',address2:'',address3:'',city:'',pincode:'',country:'India',state:'Karnataka',email:'',contactPerson:'',contact:'',sms:'',whatsapp:'',gstStatus:'REGISTERED',gstin:'',gstType:'Pvt Company',priceList:'STANDARD',remarks:''};const [form,setForm]=useState(empty);const statusValues=['ALL','ACTIVE','APPROVAL PENDING','DEACTIVATED','REJECTED','DRAFT'];const visibleMasterRows=visibleRows(storageKey,rows);const counts=statusValues.map((s,i)=>i===0?visibleMasterRows.length:visibleMasterRows.filter(r=>r[8]===s).length);const cards=cardDefs.map((c,i)=>({...c,value:counts[i]}));const statusKey=statusFilter==='ALL'?'':statusFilter;const filtered=visibleRows(storageKey,rows).filter(r=>(!statusKey||r[8]===statusKey)&&matchesSearch(r,search));const pages=Math.max(1,Math.ceil(filtered.length/pageSize));const pageRows=filtered.slice((page-1)*pageSize,page*pageSize);useEffect(()=>setPage(1),[statusFilter,search,pageSize]);useEffect(()=>{if(page>pages)setPage(pages)},[page,pages]);
  const masterSave=useSaveMasterDocument(storageKey,rows,setRows,`${storageKey}-details`,details,setDetails);
  const openForm=(r=null)=>{setEditing(r?rows.indexOf(r):-1);setForm(r?{...empty,code:r[0],name:r[1],city:r[2],state:r[3],country:r[4],email:r[5],contact:r[6],gstStatus:r[7],...details[r[0]]}:{...empty});setFormTab('Taxation details');setScreen('form')};const save=async status=>{if(!form.code.trim()||!form.name.trim()||(accountType==='Customer'&&!form.city.trim())){alert(`${accountType} code, ${accountType.toLowerCase()} name${accountType==='Customer'?' and city':''} are required.`);return}if(rows.some((r,i)=>i!==editing&&r[0].toLowerCase()===form.code.trim().toLowerCase())){alert('Account code already exists.');return}if(form.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)){alert('Enter a valid email address.');return}const row=[form.code.trim(),form.name,form.city,form.state||'-',form.country||'-',form.email||'',form.contact||'',form.gstStatus||'NOT REGISTERED',status];const detail={...form,code:row[0],updatedAt:new Date().toISOString(),updatedBy:sessionStorage.getItem('dfab-erp-user')||'ERP User'};if(!await masterSave.save(row,detail,editing))return;setStatusFilter(status);setScreen('list')};const openProfile=r=>{setForm({...empty,...details[r[0]]});setProfileRow(r);setProfileTab('Taxation details');setScreen('profile')};const changeStatus=()=>{const next=profileRow[8]==='ACTIVE'?'DEACTIVATED':'ACTIVE';const updated=[...profileRow.slice(0,8),next];setRows(v=>v.map(x=>x===profileRow?updated:x));setProfileRow(updated)};
  if(screen==='form'){const mainFields=[[`${accountType} code*`,'code'],[`${accountType} name`,'name'],['Address 1','address1'],['Address 2','address2'],['Address 3','address3'],[accountType==='Customer'?'City*':'City','city'],['Pincode','pincode'],['Country','country','select',['India','Singapore','United States','United Kingdom']],['State','state','select',['Karnataka','Tamil Nadu','Maharashtra','Telangana','Delhi','Gujarat']],['Email id','email','email'],['Contact person','contactPerson'],['Contact number','contact'],['SMS contact number','sms'],['WhatsApp contact number','whatsapp']];const tabFields={'Taxation details':[['GST registration status','gstStatus','select',['EXEMPTED','NOT APPLICABLE','NOT REGISTERED','REGISTERED']],['GSTIN','gstin'],['GST registration type','gstType','select',['Govt Company','LLP','Not Applicable','Partner','Propertiship','Pvt Company','SEZ Unit']]],'Contact details':[['Contact person','contactPerson'],['Contact number','contact'],['SMS contact number','sms'],['WhatsApp contact number','whatsapp'],['Email id','email','email']],'Location details':[['Address 1','address1'],['Address 2','address2'],['Address 3','address3'],['City','city'],['Pincode','pincode'],['State','state'],['Country','country']],'Price list details':[['Price list','priceList']], 'Other details':[['Remarks','remarks']]};return <main className="content page-shell product-sheet customer-form-sheet premium-form-page"><div className="page-title-row"><button type="button" className="erp-form-back" onClick={()=>setScreen('list')} aria-label="Back to records"><ArrowLeft size={17}/> Back</button><div><h1>{editing>=0?`Edit ${accountType}`:`Create New ${accountType}`}</h1><p className="page-subtitle">Please enter {accountType.toLowerCase()} details</p></div><div className="action-pills"><button className="action-pill blue" disabled={masterSave.saving} onClick={()=>save('APPROVAL PENDING')}><CheckCircle2 size={15}/> Submit</button><button className="action-pill green" disabled={masterSave.saving} onClick={()=>save('DRAFT')}><Save size={15}/> Save as Draft</button><button className="action-pill gray" onClick={()=>setScreen('list')}><X size={15}/> Close</button></div></div><div className="divider"/><section className="card product-form-card"><FormSectionHeading title={`${accountType} information`} description="Keep account, contact and address information in one place." icon={Building2}/><div className="erp-form-grid customer-main-fields">{mainFields.map(([label,key,type='text',options])=><label key={`${key}-${label}`}><span>{label}</span>{type==='select'?<select value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}>{options.map(x=><option key={x}>{x}</option>)}</select>:<input type={type} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/>}</label>)}</div><div className="sheet-tabs">{Object.keys(tabFields).map(x=><button className={formTab===x?'active':''} key={x} onClick={()=>setFormTab(x)}>{x}</button>)}</div><div className="erp-form-grid tab-form">{tabFields[formTab].map(([label,key,type='text',options])=><label key={`${formTab}-${key}`}><span>{label}</span>{type==='select'?<select value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}>{options.map(x=><option key={x}>{x}</option>)}</select>:<input type={type} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/>}</label>)}</div></section></main>}
  if(screen==='profile'&&profileRow){const panels={'Taxation details':[['GST registration status',profileRow[7]],['GSTIN',form.gstin||'-'],['GST registration type',form.gstType||'Pvt Company']],'Contact details':[['Contact person',form.contactPerson||'-'],['Contact no.',profileRow[6]||'-'],['SMS contact no.',form.sms||'-'],['WhatsApp contact no.',form.whatsapp||'-'],['Email id',profileRow[5]||'-']],'Location details':[['Address',form.address1||'-'],['City',profileRow[2]],['State',profileRow[3]],['Country',profileRow[4]]],'Price list details':[['Price list',form.priceList||'STANDARD']],'Other details':[['Remarks',form.remarks||'-']],'Attachments':[['Documents','No attachments']]};return <main className="content page-shell customer-profile-sheet"><div className="page-title-row"><div><h1>{accountType} Profile</h1><p className="page-subtitle">{plural} / {profileRow[0]}</p></div><button className="action-pill gray" onClick={()=>setScreen('list')}><X size={15}/> Close</button></div><div className="divider"/><section className="card customer-profile-head"><div className="customer-profile-facts">{[['Account code',profileRow[0]],['Account status',profileRow[8]],['Account name',profileRow[1]],['Account group',accountGroup],['Address',`${profileRow[2]} ${profileRow[3]}`],['State',profileRow[3]],['Country',profileRow[4]],['Contact no.',profileRow[6]||'-'],['Email id',profileRow[5]||'-']].map(([k,v])=><div key={k}><span>{k}</span><b className={k==='Account status'?`profile-status ${String(v).toLowerCase()}`:''}>{v}</b></div>)}</div><div className="customer-profile-actions"><button className="action-pill blue" onClick={()=>openForm(profileRow)}><PencilLine size={14}/> Edit</button><button className={`action-pill ${profileRow[8]==='ACTIVE'?'red':'green'}`} onClick={changeStatus}>{profileRow[8]==='ACTIVE'?<CircleSlash size={14}/>:<CheckCircle2 size={14}/>} {profileRow[8]==='ACTIVE'?'Deactivate':'Activate'}</button></div></section><section className="card product-profile-details"><div className="sheet-tabs">{Object.keys(panels).map(x=><button className={profileTab===x?'active':''} key={x} onClick={()=>setProfileTab(x)}>{x}</button>)}</div><div className="profile-detail-grid">{panels[profileTab].map(([k,v])=><div key={k}><span>{k}</span><b>{v}</b></div>)}</div></section><section className="card customer-user-details"><h3>Database Details</h3><div><span>Last updated by</span><b>{form.updatedBy||'ERP User'}</b><small>{form.updatedAt?new Date(form.updatedAt).toLocaleString('en-GB'):'Saved in Supabase'}</small></div><div><span>Storage</span><b>Supabase PostgreSQL</b><small>Shared company workspace</small></div></section></main>}
  const start=(page-1)*pageSize+1;const end=Math.min(page*pageSize,filtered.length);const pageButtons=Array.from(new Set([1,2,3,4,5,page-1,page,page+1,pages].filter(n=>n>=1&&n<=pages))).sort((a,b)=>a-b);const tableColumns=['Account Code',`${accountType} Name`,'City','State','Country','Email Id','Contact No.','GST Status','Account Status'];return <main className="content page-shell customer-list-live"><h1>{plural}</h1><div className="divider"/><StatCards items={cards} onSelect={i=>setStatusFilter(statusValues[i])}/><div className="toolbar-row entity-toolbar"><div/><div className="action-pills"><button className="action-pill green" onClick={()=>downloadCsv(`${plural}.csv`,tableColumns,rows)}><FileSpreadsheet size={15}/> Excel</button><button className="action-pill blue" onClick={()=>openForm()}><Plus size={16}/> Create new</button></div></div>{statusFilter&&<section className="card customer-data-card" data-status-sheet="true"><div className="customer-sheet-title"><span>{statusFilter==='ALL'?'All':statusFilter.replace('DEACTIVATED','Deactivated').replace('APPROVAL PENDING','Approval Pending').replace('REJECTED','Rejected').replace('DRAFT','Draft')} {plural} ({filtered.length})</span><RefreshCw size={18}/></div><div className="customer-table-controls"><label>Show <select value={pageSize} onChange={e=>setPageSize(Number(e.target.value))}>{[10,25,50,100].map(x=><option key={x}>{x}</option>)}</select> entries</label><div className="data-search"><span>Search:</span><input value={search} onChange={e=>setSearch(e.target.value)}/></div></div>{filtered.length?<><div className="table-wrap customer-table-wrap"><table className="customer-live-table"><thead><tr>{tableColumns.map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{pageRows.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{i===0?<button className="link-button" onClick={()=>openProfile(r)}>{v}</button>:i===8?<span className={`status-pill ${v==='REJECTED'?'rejected':v==='DEACTIVATED'?'deactivated':'approved'}`}>{v}</span>:v}</td>)}</tr>)}</tbody></table></div><div className="data-table-foot"><span>Showing {start} to {end} of {filtered.length.toLocaleString()} entries</span><div className="pagination" data-erp-page={page} data-erp-page-count={pages}><button disabled={page===1} onClick={()=>setPage(v=>Math.max(1,v-1))}>Previous</button>{pageButtons.map((n,i)=><React.Fragment key={n}>{i>0&&n-pageButtons[i-1]>1&&<span>…</span>}<button className={page===n?'active':''} onClick={()=>setPage(n)}>{n}</button></React.Fragment>)}<button disabled={page===pages} onClick={()=>setPage(v=>Math.min(pages,v+1))}>Next</button></div></div></>:<div className="product-zero-state">No {accountType.toLowerCase()} records are available in this status.</div>}</section>}</main>
}

function VendorPage(){return <CustomerPage accountType="Vendor" initialRows={vendorRows} cardDefs={vendorCards} storageKey="dfab-erp-vendors-v2"/>}

function EntityPage({title,cards,footerVisible=false}){
  const initial=[];const key=`dfab-erp-${title.toLowerCase()}`;
  const [rows,setRows]=useState(()=>readStored(key,initial));const [search,setSearch]=useState('');const [modal,setModal]=useState(false);const [editing,setEditing]=useState(-1);const [form,setForm]=useState({code:'',name:'',city:'',detail:'',status:'Active'});
  useSaveChangedRows(key,rows);const filtered=rows.filter(r=>matchesSearch(r,search));const stats=cards.map((c,i)=>({...c,value:[rows.length,rows.filter(r=>r[4]==='Active').length,rows.filter(r=>r[4]==='Approval Pending').length,rows.filter(r=>r[4]==='Deactivated').length,rows.filter(r=>r[4]==='Rejected').length,rows.filter(r=>r[4]==='Draft').length][i]}));
  const open=(r=null)=>{setEditing(r?rows.indexOf(r):-1);setForm(r?{code:r[0],name:r[1],city:r[2],detail:r[3],status:r[4]}:{code:`${title==='Customers'?'CUS':'VEN'}-${String(rows.length+1).padStart(3,'0')}`,name:'',city:'',detail:'',status:'Active'});setModal(true)};const save=()=>{if(!form.code.trim()||!form.name.trim()){alert('Code and name are required.');return}const r=[form.code,form.name,form.city||'-',form.detail||'-',form.status];setRows(v=>editing>=0?v.map((x,i)=>i===editing?r:x):[r,...v]);setModal(false)};
  return <main className="content page-shell entity-page-shell"><h1>{title}</h1><div className="divider"/><StatCards items={stats}/><div className="toolbar-row entity-toolbar"><div className="master-search"><input placeholder={`Search ${title.toLowerCase()}...`} value={search} onChange={e=>setSearch(e.target.value)}/><button title="Search" onClick={e=>e.currentTarget.parentElement.querySelector('input')?.focus()}><Search size={17}/></button></div><div className="action-pills"><button className="action-pill green" onClick={()=>downloadCsv(`${title}.csv`,['Code','Name','City',title==='Customers'?'Payment Terms':'Material / Service','Status'],rows)}><FileSpreadsheet size={15}/> Excel</button><button className="action-pill blue" onClick={()=>open()}><Plus size={16}/> Create new</button></div></div><section className="card master-card compact-table"><div className="table-wrap"><table><thead><tr><th>Code</th><th>{title.slice(0,-1)} Name</th><th>City</th><th>{title==='Customers'?'Payment Terms':'Material / Service'}</th><th>Status</th><th>Action</th></tr></thead><tbody>{filtered.map(r=><tr key={r[0]}>{r.map((v,j)=><td key={j}>{j===0?<span className="linkish">{v}</span>:j===4?<span className={`status-pill ${v==='Rejected'?'rejected':'approved'}`}>{v}</span>:v}</td>)}<td><div className="row-actions"><button title="Edit" onClick={()=>open(r)}><PencilLine size={15}/></button><button title="Change status" onClick={()=>setRows(v=>v.map(x=>x===r?[...x.slice(0,4),x[4]==='Active'?'Deactivated':'Active']:x))}><ArrowRight size={15}/></button><button title="Delete" onClick={async()=>{if(await confirm(`Delete ${r[0]}?`))setRows(v=>v.filter(x=>x!==r))}}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div></section>{footerVisible&&<div className="page-footer-note"><span>DFAB Stainless Systems Pvt Ltd Version 1.4</span><span>User Manual · Terms & Conditions</span></div>}{modal&&<FormDialogBackdrop className="modal-backdrop"><div className="erp-modal"><div className="modal-head"><div><h2>{editing>=0?'Edit':'Create'} {title.slice(0,-1)}</h2><p>{title} Master</p></div><button className="icon-btn dark" onClick={()=>setModal(false)}><X size={20}/></button></div><div className="modal-grid">{[['Code','code'],[`${title.slice(0,-1)} Name`,'name'],['City','city'],[title==='Customers'?'Payment Terms':'Material / Service','detail']].map(([label,k])=><label key={k}><span>{label}</span><input value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}<label><span>Status</span><select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>Active</option><option>Draft</option><option>Approval Pending</option><option>Deactivated</option><option>Rejected</option></select></label></div><div className="modal-actions"><button className="action-pill gray" onClick={()=>setModal(false)}>Cancel</button><button className="action-pill blue" onClick={save}><Save size={15}/> Save</button></div></div></FormDialogBackdrop>}</main>}

function SalesInvoicePage({access,navigationReference=''}){
  const empty={date:todayISO(),series:'LOCAL',customer:'',consignee:'',category:'Labour Job',dc:'',po:'',vehicle:'',project:'',terms:'30 Days',dispatch:'Road',country:'India',attention:'',scope:'',currency:'INR',taxRate:'18'};
  const newLine=()=>({code:'',description:'',quantity:'1',rate:'0'});
  const [rows,setRows]=useStoredRows('dfab-erp-sales-invoices-v2',salesInvoiceRows,true);
  const [details,setDetails]=useStoredRows('dfab-invoice-details-v1',{},true);
  const [search,setSearch]=useState(navigationReference);
  useEffect(()=>{if(navigationReference)setSearch(navigationReference);},[navigationReference]);const [statusFilter,setStatusFilter]=useState('ALL');const [editor,setEditor]=useState(false);const [editing,setEditing]=useState(null);const [form,setForm]=useState(empty);const [lines,setLines]=useState([newLine()]);const [selected,setSelected]=useState(null);const [from,setFrom]=useState('');const [to,setTo]=useState('');
  const [savingInvoice,setSavingInvoice]=useState(false);
  const [section,setSection]=useState('Details');
  const [reading,setReading]=useState(false);
  const [formError,setFormError]=useState('');
  const [attachments,setAttachments]=useState({});
  const [charges,setCharges]=useState({});
  const [expenses,setExpenses]=useState({});
  const invoiceReference=referenceForms['Sales Invoice'];
  const invoiceFields=['Date','Series','Customer','Consignee',...invoiceReference.fields,'Sales Order Reference','Due Date','Tax (%)'].map(label=>({
    label,key:invoiceHeaderKeys[label]||label,
    type:label==='Tax (%)'?'number':referenceInputType(label),
    options:label==='Series'?invoiceReference.series:referenceOptions('Sales Invoice',label)
  }));
  const fetchInvoice=(source,record)=>{
    const conflict=referenceSelectionConflict(source,record,form,form.fetchedFrom);
    if(conflict)return conflict;
    const dispatch=dispatchInvoiceSource(source,record);
    const values={...referenceFetchValues(source,record,invoiceFields.filter(field=>!['Date','Series','Tax (%)'].includes(field.label))),...dispatch.values};
    const sourceLine=dispatch.line;
    const line=lines[0];
    const blankLine=lines.length===1&&!line.description&&!line.code&&line.quantity==='1'&&line.rate==='0';
    if(blankLine&&sourceLine)setLines([{...newLine(),...sourceLine}]);
    setForm(current=>{
      const next=applyReferenceFetch(current,values);
      return {...next,fetchedFrom:sourceProvenance(source,record,next)};
    });
    return '';
  };
  let invoicePreview=null;
  try {invoicePreview=calculateInvoice(lines,String(form.taxRate??''),charges,expenses)} catch {/* Form editing can contain temporarily incomplete values. */}
  const updateLine=(index,key,value)=>{
    const product=key==='code'?productFromDatabase(value):null;
    const detail=product?objectRows('dfab-erp-products-details-v1')[product[0]]:null;
    setLines(current=>current.map((line,i)=>i!==index?line:{
      ...line,[key]:value,...(product?{description:product[1]||'',uom:product[4]||line.uom,
        rate:detail?.sellingPrice||line.rate}:{})
    }));
  };
  const updateCharge=(key,field,value)=>setCharges(current=>({
    ...current,[key]:field?{...current[key],[field]:value}:value
  }));
  const open=(row=null)=>{if(!canAdminAccess(access,'Sales Invoice',row?'edit':'create'))return;setEditing(row?.[1]||null);setForm({...empty,...(row?{date:isoDate(row[2]),customer:row[3],po:row[4],project:row[5]}:{}),...details[row?.[1]]?.form});let savedLines=details[row?.[1]]?.lines;if(!savedLines&&row?.[10]){try{savedLines=JSON.parse(row[10])}catch{/* Legacy summary-only invoice. */}}setLines(savedLines?.length?savedLines:[newLine()]);setAttachments(details[row?.[1]]?.files||{});setCharges(details[row?.[1]]?.charges||{});setExpenses(details[row?.[1]]?.expenses||{});setSection('Details');setFormError('');setEditor(true);setSelected(null)};
  const submitInvoice=async status=>{
    if(savingInvoice||reading||!canAdminAccess(access,'Sales Invoice',editing?'edit':'create'))return;
    if(!form.customer.trim()||!isoDate(form.date)){setSection('Details');setFormError('A valid invoice date and customer are required.');return}
    if(form.dueDate&&(!isoDate(form.dueDate)||form.dueDate<isoDate(form.date))){setFormError('Due Date must be on or after the invoice date.');return;}
    if(['Delivery Challan','Job Work Return DC'].includes(form.fetchedFrom?.module)){
      if(!canAdminAccess(access,form.fetchedFrom.module,'view')){setFormError('Source dispatch access is required to verify billing.');return;}
      const record=getReferenceRecords(form.fetchedFrom.module).find(record=>record.number===form.fetchedFrom.number);
      if(!activeSource(form.fetchedFrom,form)||!record){setFormError('The fetched dispatch reference changed or is unavailable. Reopen and fetch the correct dispatch.');return;}
      const error=verifyDispatchInvoice(form,lines,record,getReferenceRecords('Sales Invoice'),editing);
      if(error){setFormError(error);return;}
    }
    let totals;
    try {totals=calculateInvoice(lines,String(form.taxRate??''),charges,expenses)}
    catch(error){const errorSection=error.message.startsWith('Tax (%)')?'Additional details':
      error.message.startsWith('Charges:')?'Charges':error.message.startsWith('External expenses:')?'External Expenses':'Products';
      setSection(errorSection);setFormError(error.message);return}
    const paid=readStored('dfab-erp-Customer Payments',[]).some(r=>String(r?.[2]||'').toLowerCase()===String(editing||'').toLowerCase());
    const previous=editing&&rows.find(r=>r[1]===editing);
    if(editing&&(paid||previous?.[6]==='APPROVED')){setFormError('An approved invoice or invoice with linked payments cannot be changed.');return}
    let serial=827+rows.length;
    const fy=Number(form.date.slice(0,4))-(Number(form.date.slice(5,7))<4?1:0);
    const prefix=`${form.series==='EXPORT'?'EXP':'SI'}/${String(fy).slice(-2)}-${String(fy+1).slice(-2)}/`;
    while(rows.some(r=>r[1]===`${prefix}${String(serial).padStart(4,'0')}`))serial++;
    const number=editing||`${prefix}${String(serial).padStart(4,'0')}`;
    const row=[previous?.[0]||String(rows.length+1),number,displayDate(form.date),form.customer,form.po||'-',form.project||'-',status,totals.total.toFixed(2),previous?.[8]||'NOT CONNECTED',previous?.[9]||'',JSON.stringify(lines)];
    const updatedRows=editing?rows.map(r=>r[1]===editing?row:r):[row,...rows];
    const updatedDetails={...details,[number]:{form:{...form},fetchedFrom:form.fetchedFrom,files:Object.fromEntries(Object.entries(attachments).filter(([,file])=>file)),lines:lines.map(line=>({...line})),charges,expenses,taxable:totals.taxable,tax:totals.tax,total:totals.total}};
    setFormError('');
    setSavingInvoice(true);
    try {
      await writeCloudBatchConfirmed([
        {key:'dfab-erp-sales-invoices-v2',expected:rows,value:updatedRows},
        {key:'dfab-invoice-details-v1',expected:details,value:updatedDetails}
      ]);
      setRows(updatedRows);setDetails(updatedDetails);
      setStatusFilter(status);setEditor(false);setEditing(null);
    }catch(error){setFormError(`Invoice was not fully saved in Supabase: ${error.message}. Please check the database before trying again.`)}
    finally{setSavingInvoice(false)}
  };
  const canDecideInvoice=canAdminAccess(access,'Sales Invoice','edit')&&canAdminAccess(access,'Sales Invoice','approve');
  const decideInvoice=async status=>{
    if(savingInvoice||selected?.[6]!=='APPROVAL PENDING'||!canDecideInvoice)return;
    const number=selected[1];
    if(status==='APPROVED'){
      const detail=details[number];
      try {
        if(!detail?.form?.customer||!isoDate(detail.form.date))throw new Error('Complete the customer and invoice date before approval.');
        const total=calculateInvoice(detail.lines,String(detail.form.taxRate??''),detail.charges,detail.expenses).total;
        if(total.toFixed(2)!==String(selected[7]))throw new Error('Verify and resubmit the invoice totals before approval.');
      } catch(error){alert(error.message);return}
    }
    setSavingInvoice(true);
    const next=rows.map(row=>row[1]===number?row.map((value,index)=>index===6?status:value):row);
    try {
      await writeCloudValueConfirmed('dfab-erp-sales-invoices-v2',next,rows);
      setRows(next);
      setSelected(next.find(row=>row[1]===number));
      setStatusFilter(status);
    } catch(error){alert(`Invoice decision was not confirmed: ${error.message}`)}
    finally{setSavingInvoice(false)}
  };
  const deleteDraftInvoice=async()=>{
    if(savingInvoice||!selected)return;
    const number=selected[1];
    const links=readStored('dfab-workflow-links-v1',[]);
    const hasPayment=readStored('dfab-erp-Customer Payments',[]).some(r=>String(r?.[2]||'').toLowerCase()===String(number).toLowerCase());
    const hasRelated=links.some(link=>String(link.reference)===String(number)||String(link.created)===String(number));
    if(selected[6]!=='DRAFT'||hasPayment||hasRelated){alert('Only an unlinked draft invoice can be deleted. Use a controlled cancellation for approved or linked invoices.');return}
    if(!await confirm(`Delete draft invoice ${number}?`))return;
    const updatedRows=rows.filter(r=>r[1]!==number);
    const updatedDetails={...details};delete updatedDetails[number];
    setSavingInvoice(true);
    try {
      await writeCloudBatchConfirmed([
        {key:'dfab-erp-sales-invoices-v2',expected:rows,value:updatedRows},
        {key:'dfab-invoice-details-v1',expected:details,value:updatedDetails}
      ]);
      setRows(updatedRows);setDetails(updatedDetails);setSelected(null);
    }catch(error){alert(`Draft invoice deletion was not confirmed in Supabase: ${error.message}`)}
    finally{setSavingInvoice(false)}
  };
  const statusValues=['ALL','APPROVED','APPROVAL PENDING','REJECTED','DRAFT'];const totalValue=rows.reduce((sum,r)=>sum+(Number(r[7])||0),0);const cards=salesInvoiceCards.map((card,index)=>({...card,value:index===5?totalValue.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2}):index===0?rows.length:rows.filter(r=>r[6]===statusValues[index]).length}));
  const filtered=rows.filter(r=>(statusFilter==='ALL'||r[6]===statusFilter)&&withinDateRange(r[2],from,to)&&matchesSearch(r.slice(0,10),search));
  if(editor)return <TransactionEditor title={editing?'Edit Sales Invoice':'New Sales Invoice'}
    reference={editing} busy={savingInvoice||reading} error={formError} onBack={()=>setEditor(false)}
    sections={['Details','Additional details','Products','Charges','External Expenses','Attachments']} active={section} onSectionChange={setSection}
    fetch={<ReferenceFetch title="Sales Invoice" getRecords={module=>canAdminAccess(access,module,'view')?getReferenceRecords(module):[]} onFetch={fetchInvoice} disabled={savingInvoice}/>}
    actions={<>
      <button type="button" className="action-pill green" disabled={savingInvoice||reading} onClick={()=>submitInvoice('DRAFT')}><Save size={15}/> {savingInvoice?'Saving…':'Save as Draft'}</button>
      <button type="button" className="action-pill blue" disabled={savingInvoice||reading} onClick={()=>submitInvoice('APPROVAL PENDING')}><Send size={15}/> Submit for Approval</button>
    </>}>
    <div className="erp-detailed-form">
      <TransactionValues label="Invoice summary" values={[
        ['Status',editing?rows.find(row=>row[1]===editing)?.[6]:'New'],
        ['Currency',form.currency],
        ['Sales Order',form.sourceOrder],
        ['Taxable amount',invoicePreview?.taxable.toFixed(2)??'—'],
        ['Tax',invoicePreview?.tax.toFixed(2)??'—'],
        ['Total',invoicePreview?.total.toFixed(2)??'—'],
        ['External expenses',invoicePreview?.expenseTotal?invoicePreview.expenseTotal.toFixed(2):undefined]
      ]}/>
      <div className="invoice-form-card">
          <div className="reference-panel" hidden={section!=='Details'&&section!=='Additional details'}>
    <h2 className="transaction-section-heading">{section==='Details'?'Invoice details':'Additional details'}</h2>
    <div className="invoice-form-grid">{(section==='Details'?invoiceFields.slice(0,12):invoiceFields.slice(12)).map(field=>
      <ReferenceField key={field.label} field={field} value={form[field.key]} Suggest={DatabaseSuggestInput} module="Sales Invoice" onChange={(key,value)=>setForm(current=>({...current,[key]:value}))}/>
    )}</div>
  </div>
  {section==='Attachments'&&<ReferenceAttachments labels={invoiceReference.files} files={attachments} disabled={reading||savingInvoice}
    onReading={setReading} onChange={(key,value)=>setAttachments(current=>({...current,[key]:value}))}/>}
  {section==='Products'&&<InvoiceProducts lines={lines} totals={invoicePreview} onChange={updateLine}
    Suggest={DatabaseSuggestInput} disabled={savingInvoice} onAdd={()=>setLines(current=>[...current,newLine()])}
    onRemove={index=>setLines(current=>current.filter((_,i)=>i!==index))}/>}
  {section==='Charges'&&<InvoiceCharges charges={charges} totals={invoicePreview} onChange={updateCharge} disabled={savingInvoice}/>}
  {section==='External Expenses'&&<InvoiceExpenses expenses={expenses} disabled={savingInvoice}
    onChange={(key,value)=>setExpenses(current=>({...current,[key]:value}))}/>}

      </div>
    </div>
  </TransactionEditor>;
  return <main className="content page-shell sales-page-shell"><h1>Sales Invoice</h1><div className="divider"/><StatCards items={cards} onSelect={i=>i<5&&setStatusFilter(statusValues[i])}/><div className="toolbar-row"><p className="data-notice">Invoice amounts and legacy samples are retained. E-invoice and email services are not connected.</p><div className="action-pills"><button className="action-pill green" onClick={()=>downloadCsv('Sales-Invoices.csv',['#','Invoice No','Date','Customer','PO','Project','Status','Amount','E-Invoice','Mail'],filtered.map(r=>r.slice(0,10)))}>Export CSV</button><button className="action-pill blue" onClick={()=>open()}><Plus size={16}/> Create new</button></div></div><section className="card report-card sales-scroll-card"><div className="report-header-line"><h2>Sales Invoice ({statusFilter})</h2><div className="report-header-actions"><label>From <DateInput aria-label="From date" type="date" value={from} max={to||undefined} onChange={e=>setFrom(e.target.value)}/></label><label>To <DateInput aria-label="To date" type="date" value={to} min={from||undefined} onChange={e=>setTo(e.target.value)}/></label><button className="refresh-btn" onClick={()=>{setFrom('');setTo('');setSearch('');setStatusFilter('ALL')}}><RefreshCw size={14}/> Reset filters</button></div></div><div className="table-controls"><span>{filtered.length} invoice(s)</span><label>Search <input value={search} onChange={e=>setSearch(e.target.value)}/></label></div><div className="table-wrap sales-table-wrap" tabIndex="0" aria-label="Scrollable sales invoice data"><table><thead><tr>{['#','Invoice No.','Date','Party','PO Number','Project Name','Status','Amount','E-Invoice Status','Mail Status'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{filtered.length?filtered.map(r=><tr key={r[1]}>{r.slice(0,10).map((v,i)=><td key={i}>{i===1?<button className="link-button" onClick={()=>setSelected(r)}>{v}</button>:v}</td>)}</tr>):<tr><td colSpan="10" className="empty-cell">No invoices match these filters.</td></tr>}</tbody></table></div></section>{selected&&<div className="modal-backdrop"><section className="erp-modal"><div className="modal-head"><h2>{selected[1]}</h2><button className="icon-btn dark" title="Close invoice" onClick={()=>setSelected(null)}><X size={20}/></button></div><div className="report-detail-grid">{[['Customer',selected[3]],['Date',selected[2]],['Status',selected[6]],['Amount',selected[7]],...Object.entries(details[selected[1]]?.form||{})].map(([k,v])=><div key={k}><span>{k}</span><b>{v||'-'}</b></div>)}</div><div className="modal-actions">{selected[6]==='APPROVAL PENDING'&&canDecideInvoice&&<>
      <button type="button" className="action-pill green" disabled={savingInvoice} onClick={()=>decideInvoice('APPROVED')}>Approve invoice</button>
      <button type="button" className="action-pill red" disabled={savingInvoice} onClick={()=>decideInvoice('REJECTED')}>Reject invoice</button>
    </>}<button className="action-pill blue" disabled={selected?.[6]==='APPROVED'||readStored('dfab-erp-Customer Payments',[]).some(r=>r?.[2]===selected?.[1])} onClick={()=>open(selected)}><PencilLine size={15}/> Edit invoice</button><button className="action-pill red" disabled={savingInvoice} onClick={deleteDraftInvoice}><Trash2 size={15}/> Delete</button><button className="action-pill gray" onClick={()=>setSelected(null)}>Close</button></div></section></div>}</main>;
}

const liveAccountOptions=[];
const liveUserOptions=[];
const liveTransactionOptions=['Purchase Orders','POS Billing','GRN','Sales Order','Sales Invoice','Work Order','Material Request','Material Issue','Production Output'];
const departmentSeed = [];
const qualityMaterials=['BS-3100 Gr.A2','BS-3100 Gr.B2','G17CrMo5-5','G17CrMoV5-10','ASTM-217 Gr.WC6','ASTM A 351 CF8C','WCB','G17CrMo5-5 to ASTM-A106 Gr.B','G17CrMo5-5 to ASTM-A335 Gr.P11','G17CrMo5-5 to ASTM-A335 Gr.P22','G17CrMo5-5 to ASTM-A312 TP-316L','G17CrMoV5-10 to ASTM-A106 Gr.B','G17CrMoV5-10 to ASTM-A335 Gr.P11','G17CrMoV5-10 to ASTM-A335 Gr.P22','G17CrMoV5-10 to ASTM-A312 TP-316L','G17CrMoV5-10 to ASTM-A182 Gr.F22','BS-3100 Gr.A2 to ASTM-A106 Gr.B','BS-3100 Gr.A2 to ASTM-A335 Gr.P11','BS-3100 Gr.A2 to ASTM-A335 Gr.P22','BS-3100 Gr.A2 to ASTM-A312 TP-304','BS-3100 Gr.B2 to ASTM-A106 Gr.B','BS-3100 Gr.B2 to ASTM-A335 Gr.P11','BS-3100 Gr.B2 to ASTM-A335 Gr.P22','ASTM A 351 CF8C to ASTM A 312 -316L [M330]to [M312]','ASTM-A106 Gr.B [M103]','ASTM-A335 Gr.P11 [M227]','ASTM-A335 Gr.P22 [M203]','ASTM-A312 TP-304 [M303]','ASTM-A312 TP-316L [M312]'];

function LiveMasterModal({title,fields,form,setForm,onClose,onSave,saveLabel='Save'}){
  const validateAndSave=e=>{const controls=e.currentTarget.closest('.erp-modal').querySelectorAll('input,select,textarea');for(const control of controls){if(!control.reportValidity())return}onSave()};
  return <FormDialogBackdrop className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="erp-modal live-master-modal"><div className="modal-head"><h2>{title}</h2><button className="icon-btn dark" onClick={onClose}><X size={20}/></button></div><div className="modal-grid live-master-form">{fields.map(field=><label className={field.wide?'modal-span-2':''} key={field.key}><span>{field.label}</span>{field.type==='select'?<select aria-label={field.label} value={form[field.key]||''} onChange={e=>setForm({...form,[field.key]:e.target.value})}><option value="">{field.placeholder||`-- Select ${field.label} --`}</option>{uniqueText([...(field.options||[]),...databaseSuggestions(field.label)]).map(x=><option key={x}>{x}</option>)}</select>:field.type==='textarea'?<textarea aria-label={field.label} value={form[field.key]||''} placeholder={field.placeholder||''} onChange={e=>setForm({...form,[field.key]:e.target.value})}/>:field.type==='file'?<PremiumUploadField label={field.label} compact value={form[`${field.key}Attachment`]||form[field.key]} onSelect={async file=>{const attachment=await readAttachment(file);setForm(v=>({...v,[field.key]:attachment?.name||'',[`${field.key}Attachment`]:attachment}))}}/>:<DatabaseSuggestInput label={field.label} type={field.type||'text'} value={form[field.key]||''} placeholder={field.placeholder||''} onChange={e=>setForm({...form,[field.key]:e.target.value})}/>}</label>)}</div><div className="modal-actions"><button className="group-close-btn" onClick={onClose}>Cancel</button><button className="action-pill blue" onClick={validateAndSave}><Save size={14}/>{saveLabel}</button></div></div></FormDialogBackdrop>
}

function LiveCrudPage({title,buttonLabel,saveLabel,columns,fields,initialRows,storageKey,emptyText='No data available',builtInReports=false,access,goToPage}){
  const [rows,setRows]=useState(()=>builtInReports?mergeReportSettings(initialRows,readStored(storageKey,[])):readStored(storageKey,initialRows));const [search,setSearch]=useState('');const [entries,setEntries]=useState(10);const [page,setPage]=useState(1);const [modal,setModal]=useState(false);const [editing,setEditing]=useState(-1);const [form,setForm]=useState({});
  useSaveChangedRows(storageKey,rows);
  const filtered=rows.filter(r=>matchesSearch(r,search));const pages=Math.max(1,Math.ceil(filtered.length/entries));const activePage=Math.min(page,pages);const shown=filtered.slice((activePage-1)*entries,activePage*entries);
  useEffect(()=>{setPage(1)},[search,entries]);useEffect(()=>setPage(1),[search,entries]);useEffect(()=>{if(page>pages)setPage(pages)},[page,pages]);
  const open=row=>{const index=row?rows.indexOf(row):-1;setEditing(index);setForm(row?{...row}:{});setModal(true)};
  const save=()=>{const required=fields.find(f=>f.required!==false);if(required&&!String(form[required.key]||'').trim()){alert(`${required.label} is required.`);return}const row={...form};fields.forEach(f=>row[f.key]=form[f.key]||'');columns.forEach(c=>{if(!(c.key in row))row[c.key]=form[c.key]||''});setRows(v=>editing>=0?v.map((x,i)=>i===editing?{...x,...row}:x):[{...row},...v]);setModal(false)};
  return <main className="content page-shell live-master-page"><div className="page-title-row"><h1>{title}</h1><button className="action-pill blue" onClick={()=>open()}><Plus size={15}/>{buttonLabel}</button></div><div className="divider"/>{builtInReports&&<p className="data-notice">Built-in reports are listed automatically. Open a report to see live records; custom report settings are retained. Built-in entries can be edited or marked inactive, but cannot be deleted from the catalog.</p>}<section className="card customer-data-card live-datatable-card"><div className="customer-table-controls"><label>Show <select value={entries} onChange={e=>setEntries(Number(e.target.value))}><option>10</option><option>25</option><option>50</option><option>100</option></select> entries</label><label>Search: <input value={search} onChange={e=>setSearch(e.target.value)}/></label></div><div className="table-wrap"><table className="live-master-table"><thead><tr><th>SI.No</th>{columns.map(c=><th key={c.key}>{c.label}</th>)}<th>Actions</th></tr></thead><tbody>{shown.length?shown.map((row,i)=><tr key={`${row[columns[0].key]}-${i}`}><td>{(page-1)*entries+i+1}</td>{columns.map((c,ci)=><td key={c.key}>{ci===0?<button className="link-button" onClick={()=>open(row)}>{row[c.key]||'-'}</button>:row[`${c.key}Attachment`]?.dataUrl?<a className="link-button" href={row[`${c.key}Attachment`].dataUrl} download={row[`${c.key}Attachment`].name}>{row[c.key]}</a>:row[c.key]||'-'}</td>)}<td><div className="row-actions">{builtInReports&&row.reportKey&&<button type="button" title="Open report" aria-label="Open report" disabled={!canAdminAccess(access,row.reportKey,'view')} onClick={()=>goToPage(row.reportKey)}><ExternalLink size={14}/></button>}<button title="Edit" onClick={()=>open(row)}><PencilLine size={14}/></button><button title="Delete" disabled={builtInReports&&Boolean(row.reportKey)} onClick={async()=>{if(await confirm('Delete this record?'))setRows(v=>v.filter(x=>x!==row))}}><Trash2 size={14}/></button></div></td></tr>):<tr><td className="empty-cell" colSpan={columns.length+2}>{emptyText}</td></tr>}</tbody></table></div><div className="data-table-foot"><span>Showing {filtered.length?((page-1)*entries)+1:0} to {Math.min(page*entries,filtered.length)} of {filtered.length} entries</span><div className="pagination" data-erp-page={page} data-erp-page-count={pages}><button disabled={page===1} onClick={()=>setPage(p=>p-1)}>Previous</button>{Array.from({length:Math.min(5,pages)},(_,i)=>i+1).map(x=><button className={page===x?'active':''} onClick={()=>setPage(x)} key={x}>{x}</button>)}<button disabled={page===pages} onClick={()=>setPage(p=>p+1)}>Next</button></div></div></section>{modal&&<LiveMasterModal title={`${editing>=0?'Edit':'Add'} ${title.replace(' Master','')}`} fields={fields} form={form} setForm={setForm} onClose={()=>setModal(false)} onSave={save} saveLabel={saveLabel||`Save ${title.replace(' Master','')}`}/>}</main>
}

function InstrumentMasterPage(){return <LiveCrudPage title="Instrument" buttonLabel="Add New Instrument" saveLabel="Save Instrument" storageKey="dfab-live-instruments" columns={[{label:'Instrument Name',key:'name'},{label:'Instrument Code',key:'code'},{label:'Serial Number',key:'serial'},{label:'Make',key:'make'},{label:'Calibration Date',key:'calibrationDate'},{label:'Review Date',key:'reviewDate'}]} fields={[{label:'Instrument Name',key:'name'},{label:'Instrument Code',key:'code'},{label:'Serial Number',key:'serial'},{label:'Make',key:'make'},{label:'Capacity',key:'capacity'},{label:'Least Count',key:'leastCount'},{label:'Frequency',key:'frequency'},{label:'Calibration Date',key:'calibrationDate',type:'date'},{label:'Calibrated By',key:'calibratedBy'},{label:'Review Date',key:'reviewDate',type:'date'},{label:'Reviewed By',key:'reviewedBy'}]} initialRows={[]}/>}

function DailyTaskMasterPage(){return <LiveCrudPage title="Daily Task Assignment" buttonLabel="Assign New Task" saveLabel="Save Task" storageKey="dfab-live-daily-tasks" columns={[{label:'User',key:'user'},{label:'Transaction',key:'transaction'},{label:'Task',key:'task'},{label:'Assigned On',key:'assignedOn'},{label:'Priority',key:'priority'},{label:'To Be Completed By',key:'due'}]} fields={[{label:'User',key:'user',type:'select',options:liveUserOptions},{label:'Designation',key:'designation'},{label:'Department',key:'department'},{label:'Transaction',key:'transaction',type:'select',options:liveTransactionOptions},{label:'Transaction Number',key:'transactionNumber',type:'select',options:[]},{label:'Account Code',key:'account',type:'select',options:liveAccountOptions},{label:'Task',key:'task',type:'textarea',wide:true},{label:'Assigned On',key:'assignedOn'},{label:'Priority',key:'priority',type:'select',options:['Low','Medium','High']},{label:'Assigned By',key:'assignedBy'},{label:'To Be Completed By',key:'due',type:'date'},{label:'Remarks',key:'remarks',type:'textarea',wide:true}]} initialRows={[]}/>}

function KindAttentionPage(){return <LiveCrudPage title="Kind Attention List" buttonLabel="Add New Kind Attn" saveLabel="Save Kind" storageKey="dfab-live-kind-attention" columns={[{label:'Kind Attention Name',key:'name'},{label:'Customer Name',key:'customer'},{label:'Contact No',key:'contact'},{label:'To Email',key:'email'},{label:'CC Email',key:'cc'}]} fields={[{label:'Select Account',key:'customer',type:'select',options:liveAccountOptions},{label:'Kind Name',key:'name',placeholder:'Enter Kind Attn Name'},{label:'Contact No',key:'contact',placeholder:'Enter Contact Number'},{label:'To Mail',key:'email',type:'email',placeholder:'Enter To Mail'},{label:'CC Mail',key:'cc',type:'email',placeholder:'test@gmail.com, test1@gmail.com'}]} initialRows={[]}/>}

function RemarkMasterPage(){return <LiveCrudPage title="Remarks List" buttonLabel="Add New Remark" saveLabel="Save Remark" storageKey="dfab-live-remarks" columns={[{label:'Remarks',key:'remark'}]} fields={[{label:'Remark',key:'remark',placeholder:'Enter New Remark'}]} initialRows={[]}/>}

function GeneralTaskPage(){return <LiveCrudPage title="General Task" buttonLabel="Add Task Entry" saveLabel="Save" storageKey="dfab-live-general-task" columns={[{label:'User Name',key:'user'},{label:'Transaction Number',key:'transactionRecord'},{label:'Task Description',key:'task'},{label:'Time Taken',key:'time'},{label:'Remarks',key:'remarks'},{label:'Worked On',key:'workedOn'},{label:'Attachments',key:'file'},{label:'Status',key:'status'}]} fields={[{label:'User',key:'user'},{label:'Transaction Type',key:'transactionType',type:'select',options:['General','Transaction']},{label:'Transaction',key:'transaction',type:'select',options:liveTransactionOptions},{label:'Transaction Records',key:'transactionRecord',type:'select',options:[]},{label:'Worked On',key:'workedOn'},{label:'Task Description',key:'task',type:'textarea',wide:true},{label:'Time Taken (HH:MM)',key:'time',type:'time'},{label:'Remarks',key:'remarks'},{label:'Upload File',key:'file',type:'file',required:false}]} initialRows={[]}/>}

function DepartmentMasterPage(){
  const [departments,setDepartments]=useStoredRows('dfab-live-departments',[]);const [users,setUsers]=useStoredRows('dfab-live-department-users',[]);const [selected,setSelected]=useState('');const [viewAll,setViewAll]=useState(false);const [modal,setModal]=useState('');const [form,setForm]=useState({});const shownUsers=viewAll?users:users.filter(u=>u.department===selected);
  const save=()=>{if(modal==='department'){if(!form.name?.trim())return alert('Department Name is required.');setDepartments(v=>[...v,form.name.trim()])}else{if(!form.department||!form.username?.trim())return alert('Department and Username are required.');setUsers(v=>[...v,{department:form.department,username:form.username,designation:form.designation||'-'}])}setModal('');setForm({})};
  return <main className="content page-shell live-master-page"><div className="page-title-row"><h1>Department</h1><div className="action-pills"><button className="action-pill blue" onClick={()=>{setModal('department');setForm({})}}><Plus size={15}/>Add New Department</button><button className="action-pill blue" onClick={()=>{setModal('user');setForm({department:selected})}}><Plus size={15}/>Add New User</button><button className="action-pill blue" onClick={()=>setViewAll(v=>!v)}><Users size={15}/>User Wise</button></div></div><div className="divider"/><div className="master-split-grid"><section className="card master-list-panel"><div className="live-panel-title">Departments</div>{departments.map(d=><button className={`master-list-item ${selected===d?'active':''}`} key={d} onClick={()=>{setSelected(d);setViewAll(false)}}><Building size={15}/><span>{d}</span><ChevronRight size={14}/></button>)}</section><section className="card master-detail-panel"><div className="live-panel-title">{viewAll?'All Department Users':selected?`${selected} Users`:'Department Users'}</div>{!selected&&!viewAll?<div className="master-placeholder">Select a department to view users</div>:shownUsers.length?<div className="table-wrap"><table><thead><tr><th>SI.No</th><th>Username</th><th>Designation</th>{viewAll&&<th>Department</th>}<th>Actions</th></tr></thead><tbody>{shownUsers.map((u,i)=><tr key={`${u.username}-${i}`}><td>{i+1}</td><td>{u.username}</td><td>{u.designation}</td>{viewAll&&<td>{u.department}</td>}<td><button className="row-icon-danger" onClick={()=>setUsers(v=>v.filter(x=>x!==u))}><Trash2 size={14}/></button></td></tr>)}</tbody></table></div>:<div className="master-placeholder">No users assigned</div>}</section></div>{modal&&<LiveMasterModal title={modal==='department'?'Add New Department':'Add New User'} fields={modal==='department'?[{label:'Department Name',key:'name',placeholder:'Enter Department Name'}]:[{label:'Department',key:'department',type:'select',options:departments},{label:'Username',key:'username'},{label:'Designation',key:'designation'}]} form={form} setForm={setForm} onClose={()=>setModal('')} onSave={save} saveLabel={modal==='department'?'Save Department':'Save User'}/>}</main>
}

function QualityMasterPage(){
  const [materials,setMaterials]=useStoredRows('dfab-live-quality-materials',[]);const [wps,setWps]=useStoredRows('dfab-live-quality-wps',[]);const [electrodes,setElectrodes]=useStoredRows('dfab-live-quality-electrodes',[]);const [modal,setModal]=useState('');const [form,setForm]=useState({});
  const save=()=>{if(modal==='material'){if(!form.name?.trim())return alert('Material Name is required.');setMaterials(v=>[...v,form.name.trim()])}else if(modal==='wps'){if(!form.material||!form.name?.trim())return alert('Material and WPS Name are required.');setWps(v=>[...v,{material:form.material,name:form.name}])}else{if(!form.material||!form.name?.trim())return alert('Material and Electrode Name are required.');setElectrodes(v=>[...v,{material:form.material,wps:form.wps||'-',name:form.name}])}setModal('');setForm({})};
  const list=(title,items,render)=><section className="card quality-panel"><div className="live-panel-title">{title}<span>{items.length}</span></div><div className="quality-list">{items.length?items.map((x,i)=><div key={`${title}-${i}`}><span>{render?render(x):x}</span><button onClick={()=>title==='Materials'?setMaterials(v=>v.filter((_,n)=>n!==i)):title==='WPS'?setWps(v=>v.filter((_,n)=>n!==i)):setElectrodes(v=>v.filter((_,n)=>n!==i))}><X size={12}/></button></div>):<div className="master-placeholder">No data available</div>}</div></section>;
  const fields=modal==='material'?[{label:'Material Name',key:'name'}]:modal==='wps'?[{label:'Select Material',key:'material',type:'select',options:materials},{label:'WPS Name',key:'name'}]:[{label:'Select Material',key:'material',type:'select',options:materials},{label:'Select WPS',key:'wps',type:'select',options:wps.map(x=>x.name)},{label:'Electrode Name',key:'name'}];
  return <main className="content page-shell live-master-page"><div className="page-title-row"><h1>Quality</h1><div className="action-pills"><button className="action-pill blue" onClick={()=>setModal('material')}><Plus size={15}/>Add New Material</button><button className="action-pill blue" onClick={()=>setModal('wps')}><Plus size={15}/>Add New WPS</button><button className="action-pill blue" onClick={()=>setModal('electrode')}><Plus size={15}/>Add New Electrode</button></div></div><div className="divider"/><div className="quality-grid">{list('Materials',materials)}{list('WPS',wps,x=>`${x.name} · ${x.material}`)}{list('Electrodes',electrodes,x=>`${x.name} · ${x.material}`)}</div>{modal&&<LiveMasterModal title={`Add ${modal==='material'?'Material':modal==='wps'?'WPS':'Electrode'}`} fields={fields} form={form} setForm={setForm} onClose={()=>setModal('')} onSave={save} saveLabel={`Save ${modal==='material'?'Material':modal==='wps'?'WPS':'Electrode'}`}/>}</main>
}

function AssetAllocationPage(){
  const [assets,setAssets]=useStoredRows('dfab-live-assets',[]);const [allocations,setAllocations]=useStoredRows('dfab-live-asset-allocations',[]);const [view,setView]=useState('allocations');const [modal,setModal]=useState('');const [form,setForm]=useState({});
  const save=()=>{if(modal==='asset'){if(!form.asset?.trim())return alert('Asset Name is required.');setAssets(v=>[...v,form.asset.trim()])}else{if(!form.to||!form.asset)return alert('Allocate To and Asset are required.');setAllocations(v=>[...v,{asset:form.asset,to:form.to,by:form.by||'',on:form.on||new Date().toISOString()}])}setModal('');setForm({})};
  return <main className="content page-shell live-master-page"><div className="page-title-row"><h1>{view==='allocations'?'Asset Allocation List':'Asset List'}</h1><div className="action-pills"><button className="action-pill blue" onClick={()=>{setModal('asset');setForm({})}}><Plus size={15}/>Add New Asset</button><button className="action-pill blue" onClick={()=>{setModal('allocation');setForm({})}}><Plus size={15}/>Allocate New Asset</button><button className={`action-pill ${view==='allocations'?'green':'gray'}`} onClick={()=>setView('allocations')}>Allocation List</button><button className={`action-pill ${view==='assets'?'green':'gray'}`} onClick={()=>setView('assets')}>Asset List</button></div></div><div className="divider"/><section className="card live-datatable-card"><div className="customer-table-controls"><label>Show <select defaultValue="10"><option>10</option><option>25</option><option>50</option><option>100</option></select> entries</label><label>Search: <input/></label></div><div className="table-wrap"><table><thead><tr>{view==='allocations'?['SI.No','Allocated Asset Name','Allocated To','Allocated By','Allocated On','Actions'].map(x=><th key={x}>{x}</th>):['SI.No','Asset Name','Actions'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{view==='allocations'?allocations.map((a,i)=><tr key={`${a.asset}-${i}`}><td>{i+1}</td><td>{a.asset}</td><td>{a.to}</td><td>{a.by}</td><td>{a.on}</td><td><button className="row-icon-danger" onClick={()=>setAllocations(v=>v.filter(x=>x!==a))}><Trash2 size={14}/></button></td></tr>):assets.map((a,i)=><tr key={a}><td>{i+1}</td><td>{a}</td><td><button className="row-icon-danger" onClick={()=>setAssets(v=>v.filter(x=>x!==a))}><Trash2 size={14}/></button></td></tr>)}</tbody></table></div></section>{modal&&<LiveMasterModal title={modal==='asset'?'Add New Asset':'Allocate New Asset'} fields={modal==='asset'?[{label:'Asset Name',key:'asset',placeholder:'Enter asset name'}]:[{label:'Allocate To',key:'to',type:'select',options:liveUserOptions},{label:'Asset',key:'asset',type:'select',options:assets},{label:'Allocated By',key:'by'},{label:'Allocated On',key:'on'}]} form={form} setForm={setForm} onClose={()=>setModal('')} onSave={save} saveLabel={modal==='asset'?'Save Asset':'Save Allocation'}/>}</main>
}

function ProcessMasterPage(){
  const [rows,setRows]=useStoredRows('dfab-live-process',[]);const [subProcesses,setSubProcesses]=useStoredRows('dfab-live-subprocesses',[]);const [search,setSearch]=useState('');const [modal,setModal]=useState('');const [editing,setEditing]=useState(-1);const [form,setForm]=useState({});const filtered=rows.filter(r=>matchesSearch(r,search));
  const open=(type,row)=>{setModal(type);setEditing(row?rows.indexOf(row):-1);setForm(row?{...row}:type==='sub'?{parent:row?.code||''}:{})};const save=()=>{if(modal==='sub'){if(!form.parent||!form.name?.trim())return alert('Parent Process and Sub Process Name are required.');setSubProcesses(v=>[...v,{parent:form.parent,name:form.name.trim(),description:form.description||''}]);setModal('');setForm({});return}if(!form.code?.trim())return alert('Process Name is required.');const row={code:form.code,description:form.description||'',workcenter:form.workcenter||'',vendor:form.vendor||'',rate:form.rate||''};setRows(v=>editing>=0?v.map((x,i)=>i===editing?row:x):[...v,row]);setModal('')};
  return <main className="content page-shell live-master-page"><div className="page-title-row"><h1>Process</h1><button className="action-pill blue" onClick={()=>open('process')}><Plus size={15}/>Add New Process</button></div><div className="divider"/><section className="card live-datatable-card"><div className="customer-table-controls"><label>Show <select defaultValue="10"><option>10</option><option>25</option><option>50</option><option>100</option></select> entries</label><label>Search: <input value={search} onChange={e=>setSearch(e.target.value)}/></label></div><div className="table-wrap"><table><thead><tr>{['SI.No','Process Code','Process Description','Vendor Name','Rate','Sub process','Actions'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{filtered.map((r,i)=><tr key={`${r.code}-${i}`}><td>{i+1}</td><td>{r.code}</td><td>{r.description}</td><td>{r.vendor}</td><td>{r.rate}</td><td><button className="action-pill blue compact-action" onClick={()=>{setModal('sub');setForm({parent:r.code,name:'',description:''})}}>{`Sub Process (${subProcesses.filter(s=>s.parent===r.code).length})`}</button></td><td><div className="row-actions"><button title="Edit" aria-label="Edit process" onClick={()=>open('process',r)}><PencilLine size={14}/></button><button title="Delete" aria-label="Delete process" onClick={async()=>{if(await confirm('Delete this process?'))setRows(v=>v.filter(x=>x!==r))}}><Trash2 size={14}/></button></div></td></tr>)}</tbody></table></div></section>{modal&&<LiveMasterModal title={modal==='sub'?'Add Sub Process':'Add New Process'} fields={modal==='sub'?[{label:'Parent Process',key:'parent'},{label:'Sub Process Name',key:'name'},{label:'Sub Process Description',key:'description',type:'textarea',wide:true}]:[{label:'Process Name',key:'code',placeholder:'Enter process name'},{label:'Process Description',key:'description',type:'textarea',wide:true,placeholder:'Enter process description'},{label:'Workcenter',key:'workcenter',type:'select',options:['INODE','DFAB Unit1','OUT SOURCE']},{label:'Account',key:'vendor',type:'select',options:liveAccountOptions},{label:'Rate',key:'rate',placeholder:'Enter Rate'}]} form={form} setForm={setForm} onClose={()=>setModal('')} onSave={save} saveLabel={modal==='sub'?'Save Sub Process':'Save Process'}/>}</main>
}

function WorkCenterMasterPage(){
  const [centers,setCenters]=useStoredRows('dfab-live-workcenters',[]);const [machines,setMachines]=useStoredRows('dfab-live-machines',[]);const [selected,setSelected]=useState('');const [modal,setModal]=useState('');const [form,setForm]=useState({});
  const [editing,setEditing]=useState('');
  const [search,setSearch]=useState('');
  const [limit,setLimit]=useState(10);
  const [page,setPage]=useState(1);
  const filtered=centers.filter(center=>matchesSearch([center.name,center.location],search));
  const pageCount=Math.max(1,Math.ceil(filtered.length/limit));
  const shownPage=Math.min(page,pageCount);
  const shown=filtered.slice((shownPage-1)*limit,shownPage*limit);
  const save=()=>{if(modal==='workcenter'){const name=editing||form.name?.trim();
      if(!name)return alert('Workcenter Name is required.');
      if(!editing&&centers.some(center=>center.name.toLowerCase()===name.toLowerCase()))return alert('This workcenter already exists.');
      const center={name,location:form.location?.trim()||'',remarks:form.remarks||''};
      setCenters(current=>editing?current.map(item=>item.name===editing?{...item,...center}:item):[...current,center]);}else{if(!centers.some(center=>center.name===form.workcenter)||!form.code?.trim()||!form.name?.trim())return alert('Workcenter, Machine Code and Machine Name are required.');if(machines.some(machine=>machine.code.toLowerCase()===form.code.trim().toLowerCase()))return alert('This machine code already exists.');
      setMachines(v=>[...v,{...form,code:form.code.trim(),name:form.name.trim()}])}setModal('');setForm({})};const machineFields=[{label:'* Workcenter Name:(mandatory)',key:'workcenter',type:'select',options:centers.map(x=>x.name)},{label:'* Machine Code(mandatory)',key:'code',placeholder:'Enter machine code'},{label:'* Machine Name(mandatory)',key:'name',placeholder:'Enter machine name'},{label:'Machine Make',key:'make',placeholder:'Enter machine make'},{label:'Machine Model',key:'model',placeholder:'Enter machine model'},{label:'Machine Serial No.',key:'serial',placeholder:'Enter machine serial number'},{label:'Machine Vendor',key:'vendor',placeholder:'Enter machine vendor'},{label:'Purchase Date',key:'purchaseDate'},{label:'Commissioned Date',key:'commissionedDate'},{label:'Machine Value',key:'value',type:'number'},{label:'Cost per Hour',key:'cost',type:'number'},{label:'Last Maintenance Date',key:'lastMaintenance'},{label:'Maintenance Due Date',key:'maintenanceDue'},{label:'Calibration Date',key:'calibrationDate'},{label:'Calibrated By.',key:'calibratedBy'}];
  return <main className="content page-shell live-master-page"><div className="page-title-row"><h1>Workcenter</h1><div className="action-pills"><button className="action-pill blue" onClick={()=>{setModal('machine');setForm({workcenter:selected})}}><Plus size={15}/>Add New Machine</button><button className="action-pill blue" onClick={()=>{setEditing('');setModal('workcenter');setForm({})}}><Plus size={15}/>Add New WorkCenter</button></div></div><div className="divider"/><section className="card live-datatable-card"><div className="customer-table-controls"><label>Show <select value={limit} onChange={event=>{setLimit(Number(event.target.value));setPage(1);}}> <option>10</option><option>25</option><option>50</option><option>100</option></select> entries</label><label>Search: <input value={search} onChange={event=>{setSearch(event.target.value);setPage(1);}}/></label></div><div className="table-wrap"><table><thead><tr>{['SI.No','WorkCenter Name','WorkCenter Location','Machine List','Action'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{shown.map((c,i)=><tr key={c.name}><td>{(shownPage-1)*limit+i+1}</td><td>{c.name}</td><td>{c.location}</td><td><button className="action-pill blue compact-action" onClick={()=>setSelected(selected===c.name?'':c.name)}>Machine List</button></td><td><div className="row-actions"><button title="Edit" aria-label="Edit workcenter" onClick={()=>{setEditing(c.name);setModal('workcenter');setForm({...c})}}><PencilLine size={14}/></button><button title="Delete" aria-label="Delete workcenter" onClick={async()=>{if(machines.some(machine=>machine.workcenter===c.name)){alert('Remove the machines before deleting this workcenter.');return;}if(await confirm('Delete this workcenter?')){setCenters(v=>v.filter(x=>x!==c));if(selected===c.name)setSelected('');}}}><Trash2 size={14}/></button></div></td></tr>)}{!shown.length&&<tr><td colSpan="5" className="empty-cell">No workcenters found.</td></tr>}</tbody></table></div>
  <div className="data-table-foot"><span>{filtered.length} workcenters</span><div className="pagination" data-erp-page={shownPage} data-erp-page-count={pageCount}>
    <button type="button" disabled={shownPage<=1} onClick={()=>setPage(shownPage-1)}>Previous</button>
    <button type="button" disabled={shownPage>=pageCount} onClick={()=>setPage(shownPage+1)}>Next</button>
  </div></div></section>{selected&&<section className="card live-datatable-card machine-list-sheet"><div className="customer-sheet-title"><span>{selected} — Machine List</span><RefreshCw size={17}/></div><div className="table-wrap"><table><thead><tr>{['Machine Code','Machine Name','Make','Model','Serial Number','Cost per Hour','Actions'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{machines.filter(m=>m.workcenter===selected).length?machines.filter(m=>m.workcenter===selected).map(m=><tr key={m.code}><td>{m.code}</td><td>{m.name}</td><td>{m.make||'-'}</td><td>{m.model||'-'}</td><td>{m.serial||'-'}</td><td>{m.cost||'-'}</td><td><button className="row-icon-danger" onClick={()=>setMachines(v=>v.filter(x=>x!==m))}><Trash2 size={14}/></button></td></tr>):<tr><td colSpan="7" className="empty-cell">No machines available</td></tr>}</tbody></table></div></section>}{modal&&<LiveMasterModal title={modal==='workcenter'?(editing?'Edit WorkCenter':'Add New WorkCenter'):'Add New Machine'} fields={modal==='workcenter'?[{label:'* Workcenter Name',key:'name',readOnly:!!editing,placeholder:'Enter workcenter name'},{label:'Workcenter Location',key:'location',placeholder:'Enter workcenter location'},{label:'Workcenter Remarks',key:'remarks',type:'textarea',wide:true,placeholder:'Enter workcenter remarks'}]:machineFields} form={form} setForm={setForm} onClose={()=>setModal('')} onSave={save} saveLabel={modal==='workcenter'?'Save WorkCenter':'Save Machine'}/>}</main>
}

const priceProductsFromDatabase=()=>arrayRows('dfab-erp-products-v3').map(row=>[row?.[0]||'',row?.[1]||row?.[0]||'']).filter(row=>row[0]);
const priceProcessesFromDatabase=()=>{const generic=valuesAt('dfab-erp-Process Master',[0,1]);const live=arrayRows('dfab-live-process').flatMap(row=>row&&typeof row==='object'?[row.code,row.description]:[]);return uniqueText([...generic,...live]).map(value=>[value,value])};
const pricePartiesFromDatabase=mode=>(mode==='vendor'?arrayRows('dfab-erp-vendors-v2'):arrayRows('dfab-erp-customers-v2')).map(row=>[row?.[0]||'',row?.[1]||row?.[0]||'']).filter(row=>row[0]);
function PriceListPage({mode,access}){
  const process=mode==='process';
  const partyLabel=mode==='customer'?'Customer':'Vendor';
  const pageTitle=process?'Process Price List':`${partyLabel} Price List`;
  const [search,setSearch]=useState('');
  const [pricePage,setPricePage]=useState(1);
  const [pricePageSize,setPricePageSize]=useState(10);
  const [detailPage,setDetailPage]=useState(1);
  const [masterRevision,setMasterRevision]=useState(0);
  useEffect(()=>{const refresh=()=>setMasterRevision(v=>v+1);window.addEventListener('erp-cloud-change',refresh);return()=>window.removeEventListener('erp-cloud-change',refresh);},[]);
  const [selected,setSelected]=useState('');
  const [reverse,setReverse]=useState(false);
  const [form,setForm]=useState(null);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const products=useMemo(()=>priceProductsFromDatabase(),[masterRevision]);
  const parties=useMemo(()=>pricePartiesFromDatabase(mode),[mode,masterRevision]);
  const processes=useMemo(()=>process?priceProcessesFromDatabase():[],[process,masterRevision]);
  const source=process?processes:reverse?parties:products;
  const filtered=useMemo(()=>source.filter(item=>matchesSearch(item,search)),[source,search]);
  const pricePages=Math.max(1,Math.ceil(filtered.length/pricePageSize));
  const activePricePage=Math.min(pricePage,pricePages);
  const visiblePriceItems=process?filtered:filtered.slice((activePricePage-1)*pricePageSize,activePricePage*pricePageSize);
  const selectedItem=source.find(item=>item[0]===selected);
  const selectedField=process?'process':reverse?'party':'product';
  const detailRows=useMemo(()=>selectedItem?readPriceRecords(mode,exportCloudSnapshot(),products,parties,{field:selectedField,value:selected}):[],[mode,products,parties,selectedItem,selectedField,selected,masterRevision]);
  const detailPages=Math.max(1,Math.ceil(detailRows.length/pricePageSize));
  const activeDetailPage=Math.min(detailPage,detailPages);
  const visibleDetailRows=process?detailRows:detailRows.slice((activeDetailPage-1)*pricePageSize,activeDetailPage*pricePageSize);
  useEffect(()=>setDetailPage(1),[selected,reverse,pricePageSize]);
  const columns=process?['Vendor','Product Code','UOM','Rate','Effective From','Effective To','Status']
    :[reverse?'Product Code':partyLabel,'UOM','Rate','Effective From','Effective To','Status'];
  const toggle=()=>{setReverse(value=>!value);setSearch('');setSelected('');setPricePage(1);};
  const save=async()=>{
    if(saving||!canAdminAccess(access,pageTitle,'create'))return;
    const values={...form,[selectedField]:selected};
    const invalid=validatePrice(values);
    if(invalid){setError(invalid);return;}
    const key=priceStorageKey(mode);
    const saved=readStored(key,[]);
    const record={code:crypto.randomUUID(),product:values.product,party:values.party,uom:values.uom.trim(),rate:Number(values.rate),
      from:isoDate(values.from),until:isoDate(values.until),status:'ACTIVE',...(process?{process:selected}:{})};
    setSaving(true);setError('');
    try{await writeCloudValueConfirmed(key,[record,...saved],saved);setForm(null);}
    catch(problem){setError(problem.message);}
    finally{setSaving(false);}
  };
  const priceFields=form?[
    ...(selectedField!=='party'?[{label:partyLabel,key:'party',type:'select',options:parties.map(([code])=>code)}]:[]),
    ...(selectedField!=='product'?[{label:'Product Code',key:'product',type:'select',options:products.map(([code])=>code)}]:[]),
    {label:'UOM',key:'uom'},{label:'Rate',key:'rate',type:'number'},
    {label:'Effective From',key:'from',type:'date'},{label:'Effective To',key:'until',type:'date'}
  ]:[];
  return <main className="content page-shell live-master-page">
    <div className="page-title-row"><h1>{pageTitle} ({process?'Process':reverse?partyLabel:'Product'} wise)</h1>
      {!process&&<button type="button" className="action-pill blue" onClick={toggle}>{reverse?'Product Wise':`${partyLabel} Wise`}</button>}
    </div><div className="divider"/>
    <div className="price-list-grid">
      <section className="card price-browser">
        <div className="live-panel-title">{process?'Process':reverse?partyLabel:'Products'}</div>
        <div className="price-search"><input aria-label="Search price list" placeholder="Search..." value={search}
          onChange={event=>{setSearch(event.target.value);setPricePage(1);}}/><Search size={16}/></div>
        <div className="price-items">{visiblePriceItems.length?visiblePriceItems.map(([code,description])=>
          <button type="button" className={selected===code?'selected':''} onClick={()=>setSelected(code)} key={code}>
            <h6>{code}</h6><span>{description}</span>
          </button>):<p className="empty-cell">No matching master records.</p>}</div>
        {!process&&<div className="data-table-foot"><span>Showing {filtered.length?(activePricePage-1)*pricePageSize+1:0}–{Math.min(activePricePage*pricePageSize,filtered.length)} of {filtered.length}</span><label>Rows <select aria-label="Price list page size" value={pricePageSize} onChange={e=>{setPricePageSize(Number(e.target.value));setPricePage(1);}}>{[10,25,50,100].map(n=><option key={n}>{n}</option>)}</select></label><div className="pagination" data-erp-page={activePricePage} data-erp-page-count={pricePages}><button disabled={activePricePage===1} onClick={()=>setPricePage(activePricePage-1)}>Previous</button><span>{activePricePage} / {pricePages}</span><button disabled={activePricePage===pricePages} onClick={()=>setPricePage(activePricePage+1)}>Next</button></div></div>}
      </section>
      <section className="card price-detail">{selectedItem?<><div className="price-detail-head">
        <div><h3>{selectedItem[0]}</h3><p>{selectedItem[1]}</p></div>
        {canAdminAccess(access,pageTitle,'create')&&<button type="button" className="action-pill blue" onClick={()=>{
          setError('');setForm({from:todayISO(),uom:findCloudRow('dfab-erp-products-v3',selected)?.[4]||''});
        }}><Plus size={14}/> Add Price</button>}</div>
        <div className="table-wrap"><table><thead><tr>{columns.map(column=><th key={column}>{column}</th>)}</tr></thead>
          <tbody>{visibleDetailRows.length?visibleDetailRows.map(row=><tr key={row.code}>
            {process&&<td>{row.party}</td>}<td>{reverse||process?row.product:row.party}</td>
            <td>{row.uom||'-'}</td><td>{row.rate}</td><td>{displayDate(row.from)||'-'}</td>
            <td>{displayDate(row.until)||'-'}</td><td><span className="status-pill approved">{row.status||'-'}</span></td>
          </tr>):<tr><td className="empty-cell" colSpan={columns.length}>No prices saved.</td></tr>}</tbody>
        </table></div>{!process&&detailRows.length>0&&<div className="data-table-foot"><span>Showing {(activeDetailPage-1)*pricePageSize+1}–{Math.min(activeDetailPage*pricePageSize,detailRows.length)} of {detailRows.length} prices</span><div className="pagination" data-erp-page={activeDetailPage} data-erp-page-count={detailPages}><button type="button" disabled={activeDetailPage===1} onClick={()=>setDetailPage(activeDetailPage-1)}>Previous prices</button><span>{activeDetailPage} / {detailPages}</span><button type="button" disabled={activeDetailPage===detailPages} onClick={()=>setDetailPage(activeDetailPage+1)}>Next prices</button></div></div>}</>:<p className="price-placeholder">Select {process?'a process':reverse?`a ${partyLabel.toLowerCase()}`:'a product'}.</p>}
      </section>
    </div>
    {form&&<LiveMasterModal title={`Add ${partyLabel} Price`} fields={priceFields} form={form} setForm={setForm}
      onClose={()=>{if(!saving)setForm(null);}} onSave={save} saveLabel={saving?'Saving…':'Save Price'} error={error} saving={saving}/>}
  </main>;
}

const liveReportConfigs={
  'Regular Stock List':{columns:['Product Code','Product Description','Product Type','Group','UOM','Available Stock','Rack'],filters:['group','product']},
  'Jobwork Inward Register':{columns:['Jobwork Inward No','Date','Customer','Customer DC No','Product','Qty','UOM','Status'],filters:['date','customer']},
  'Work Order Register':{columns:['Work Order No','Date','Sales Order No','Customer','Product','Order Qty','Produced Qty','Status'],filters:['date','customer','status']},
  'Stock Ledger':{columns:['Date','Transaction Type','Reference No','Product Code','Description','Inward','Outward','Balance','UOM'],filters:['date','product']},
  'Stock Report':{columns:['Product Code','Description','Opening Stock','Inward Qty','Outward Qty','Closing Stock','UOM','Value'],filters:['date','product']},
  'Groupwise Stock Report':{columns:['Group','Product Code','Description','UOM','Opening','Inward','Outward','Closing'],filters:['date','group']},
  'Vendor Master List':{columns:['Vendor Code','Vendor Name','City','State','GSTIN','Contact No','Email','Status'],filters:['vendor','status']},
  'Vendor Payment History':{columns:['Payment No','Payment Date','Vendor','Invoice No','Invoice Date','Paid Amount','Mode','Reference'],filters:['date','vendor']},
  'Customer Master List':{columns:['Customer Code','Customer Name','City','State','GSTIN','Contact No','Email','Status'],filters:['customer','status']},
  'Product Rack List':{columns:['Product Code','Description','Group','Product Type','UOM','Rack Location','Available Stock'],filters:['group','product']},
  'Vendor Price List Report':{title:'Vendor Price List',columns:['Vendor','Product Code','Product Description','UOM','Rate','Effective From','Effective To','Status'],filters:['vendor','product','status']},
  'User Daily Task List':{columns:['Task No','Assigned Date','User','Department','Transaction','Task','Priority','Due Date','Status'],filters:['date','user','status']},
  'Time Tracker':{columns:['Date','User','Department','Task / Transaction','Reference','Start Time','End Time','Duration','Status'],filters:['date','user']},
  'Purchase Order Register':{columns:['PO No','PO Date','Vendor','Indent No','Product / Service','Order Qty','Rate','PO Value','Delivery Date','Status'],filters:['date','vendor','status']},
  'Pending Purchase Indent for order':{columns:['Indent No','Indent Date','Department','Requested By','Product','Indent Qty','Ordered Qty','Balance Qty','Required Date'],filters:['date','product']},
  'Pending Purchase Indent For GR':{columns:['Indent No','PO No','Vendor','Product','Order Qty','Received Qty','Pending Qty','Delivery Date','Status'],filters:['date','vendor']},
  'GRN Register':{columns:['GRN No','GRN Date','PO No','Vendor','Invoice No','Product','Received Qty','Accepted Qty','Rejected Qty','Status'],filters:['date','vendor','status']},
  'Inward QC Register':{columns:['IQC No','Date','GRN No','Vendor','Product','Inspected Qty','Accepted Qty','Rejected Qty','Inspector','Status'],filters:['date','vendor','status']},
  'User Wise Transactions List':{columns:['Date','User','Module','Transaction','Reference No','Account','Created Time','Status'],filters:['date','user','status']},
  'Pending Purchase Order to GRN':{columns:['PO No','PO Date','Vendor','Product','Order Qty','GRN Qty','Pending Qty','Delivery Date','Aging Days'],filters:['date','vendor']},
  'Pending Payables':{columns:['Vendor','Invoice No','Invoice Date','Due Date','Invoice Amount','Paid Amount','Balance Amount','Aging Days','Status'],filters:['date','vendor','status']},
  'Purchase Invoice Register':{columns:['Purchase Invoice No','Invoice Date','Vendor','Vendor Invoice No','PO No','Taxable Amount','Tax Amount','Net Amount','Status'],filters:['date','vendor','status']},
  'Purchase Invoice Itemwise Register':{columns:['Purchase Invoice No','Date','Vendor','Product Code','Description','Qty','UOM','Rate','Taxable Amount','Tax','Net Amount'],filters:['date','vendor','product']},
  'Sales Register':{columns:['Invoice No','Invoice Date','Customer','PO Number','Product','Qty','UOM','Taxable Amount','Tax Amount','Net Amount','Status'],filters:['date','customer','status']},
  'Enquiry Register':{columns:['Enquiry No','Enquiry Date','Customer','Kind Attention','Product','Qty','Expected Date','Owner','Status'],filters:['date','customer','status']},
  'Sales Order Register':{columns:['Sales Order No','SO Date','Customer','Customer PO','Product','Order Qty','Delivered Qty','Pending Qty','Delivery Date','Status'],filters:['date','customer','status']},
  'Sales Register Headerwise':{columns:['Invoice No','Invoice Date','Customer','PO Number','Project','Taxable Amount','CGST','SGST','IGST','Net Amount','E-Invoice Status'],filters:['date','customer']},
  'Sales Quotation Register':{columns:['Quotation No','Date','Customer','Enquiry No','Product','Qty','Rate','Value','Valid Until','Status'],filters:['date','customer','status']},
  'Sales Order Created & Closed':{columns:['Sales Order No','Created Date','Customer','Product','Order Qty','Delivered Qty','Closed Date','Created By','Closed By','Status'],filters:['date','customer','status']},
  'Sales Quotation Register Headerwise':{columns:['Quotation No','Date','Customer','Enquiry No','Value','Validity','Prepared By','Approved By','Status'],filters:['date','customer','status']},
  'Sales Order Created & Closed Headerwise':{columns:['Sales Order No','Created Date','Customer','Customer PO','Order Value','Closed Date','Created By','Closed By','Status'],filters:['date','customer','status']},
  'Credit Note Register':{columns:['Credit Note No','Date','Customer','Invoice No','Reason','Taxable Amount','Tax Amount','Net Amount','Status'],filters:['date','customer','status']},
  'Proforma Invoice Register':{columns:['Proforma No','Date','Customer','Sales Order No','PO Number','Taxable Amount','Tax Amount','Net Amount','Status'],filters:['date','customer','status']},
  'Pending Sales Order for Work Order':{columns:['Sales Order No','SO Date','Customer','Product','Order Qty','Work Order Qty','Pending Qty','Delivery Date','Aging Days'],filters:['date','customer','product']},
  'Pending Sales Order for Invoice':{columns:['Sales Order No','SO Date','Customer','Product','Order Qty','Invoiced Qty','Pending Qty','Delivery Date','Status'],filters:['date','customer','product']},
  'Pending Enquiry For QUotation':{columns:['Enquiry No','Enquiry Date','Customer','Product','Qty','Expected Date','Owner','Aging Days','Status'],filters:['date','customer','status']},
  'Pending Receivables':{columns:['Customer','Invoice No','Invoice Date','Due Date','Invoice Amount','Received Amount','Balance Amount','Aging Days','Status'],filters:['date','customer','status']},
  'DC Register Headerwise':{columns:['DC No','DC Date','Customer','Sales Order No','Vehicle No','Transporter','Created By','Status'],filters:['date','customer','status']},
  'DC Register':{columns:['DC No','DC Date','Customer','Sales Order No','Product','Dispatch Qty','UOM','Vehicle No','Status'],filters:['date','customer','product']},
  'Pending Work Order for Production Output':{columns:['Work Order No','WO Date','Customer','Product','Order Qty','Output Qty','Pending Qty','Target Date','Status'],filters:['date','customer','product']},
  'Pending Outsource DC to Receipt':{columns:['Outsource DC No','DC Date','Vendor','Work Order No','Process','Product','Issued Qty','Received Qty','Pending Qty','Status'],filters:['date','vendor','status']},
  'Outsource DC Register Headerwise':{columns:['Outsource DC No','Date','Vendor','Work Order No','Vehicle No','Created By','Receipt Status','Status'],filters:['date','vendor','status']},
  'Outsource DC Register':{columns:['Outsource DC No','Date','Vendor','Work Order No','Process','Product','Issued Qty','UOM','Received Qty','Status'],filters:['date','vendor','product']},
  'Outsource DC Register Created to Closed':{columns:['Outsource DC No','Created Date','Vendor','Process','Issued Qty','Received Qty','Closed Date','Created By','Closed By','Status'],filters:['date','vendor','status']},
  'Outsource Receipt Register':{columns:['Receipt No','Receipt Date','Outsource DC No','Vendor','Process','Product','Received Qty','Accepted Qty','Rejected Qty','Status'],filters:['date','vendor','status']},
  'Rejection Note Register':{columns:['Rejection Note No','Date','Work Order No','Customer','Product','Rejected Qty','Reason','Disposition','Created By','Status'],filters:['date','customer','status']},
  'Pending Jobwork Inward for Quality':{columns:['Jobwork Inward No','Date','Customer','Customer DC No','Product','Received Qty','Inspected Qty','Pending Qty','Aging Days','Status'],filters:['date','customer','status']}
};

for (const [name, definition] of Object.entries(imantraReportDefinitions)) {
  liveReportConfigs[name] = {columns:definition.columns,filters:['date','status']};
}
liveReportConfigs['Stock List'].columns=['Item','Inward Qty','Outward Qty','Available Qty'];
liveReportConfigs['Stock Valuation'].columns=['Item','Available Qty','Known Unit Cost','Estimated Value'];
liveReportConfigs['Inventory Ageing'].columns=['Item','Latest Dated Movement','Available Qty'];

const reportParams={
  dates:[{label:'From Date',key:'fromDate',value:`${todayISO().slice(0,7)}-01`,kind:'date'},{label:'To Date',key:'toDate',value:todayISO(),kind:'date'}],
  productRange:[{label:'From Product',key:'fromProduct',value:'',kind:'lookup'},{label:'To Product',key:'toProduct',value:'',kind:'lookup'}]
};
const rp=(label,key,kind='lookup',value='')=>({label,key,kind,value});
const liveReportLayouts={
  'Regular Stock List':{title:'Regular Stock List',params:[rp('As On Date','asOnDate','date',todayISO()),rp('From Product','fromProduct'),rp('To Product','toProduct')]},
  'Jobwork Inward Register':{title:'Job Work Inward Register',params:reportParams.dates},
  'Work Order Register':{title:'Work Order Register',params:reportParams.dates},
  'Stock Ledger':{title:'Stock Ledger',params:[...reportParams.dates,rp('Product','product')]},
  'Stock Report':{title:'Productwise Stock Report',params:[...reportParams.dates,rp('Product','product')]},
  'Groupwise Stock Report':{title:'Groupwise Stock Report',params:[...reportParams.dates,rp('Product','product')]},
  'Vendor Master List':{title:'Vendor Master List',params:[rp('Vendor','vendor')]},
  'Vendor Payment History':{title:'Vendor Payment History',params:[...reportParams.dates,rp('Vendor','vendor')]},
  'Customer Master List':{title:'Customer Master List',params:[rp('Customer','customer')]},
  'Product Rack List':{title:'Product Rack List',params:[]},
  'Vendor Price List Report':{title:'Vendor Price List',params:[rp('Product','product'),rp('Vendor','vendor')]},
  'User Daily Task List':{title:'User-Wise Task List',params:reportParams.dates},
  'Time Tracker':{title:'Time Tracker',params:reportParams.dates},
  'Purchase Order Register':{title:'Purchase Order Register',params:[...reportParams.dates,...reportParams.productRange,rp('Vendor','vendor')]},
  'Pending Purchase Indent for order':{title:'Indent Pending for Purchase Order',params:reportParams.dates},
  'Pending Purchase Indent For GR':{title:'Pending PI For GR',params:reportParams.dates},
  'GRN Register':{title:'GRN Register',params:[...reportParams.dates,rp('Vendor','vendor')]},
  'Inward QC Register':{title:'Inward QC Register',params:[...reportParams.dates,rp('Vendor','vendor')]},
  'User Wise Transactions List':{title:'User-wise Transaction List',params:[rp('Transaction Date','transactionDate','date',todayISO())]},
  'Pending Purchase Order to GRN':{title:'Purchase Order Pending For GRN',params:reportParams.dates},
  'Pending Payables':{title:'Pending Payables',params:reportParams.dates},
  'Purchase Invoice Register':{title:'Purchase Invoice Register',params:[...reportParams.dates,...reportParams.productRange,rp('Vendor','vendor')]},
  'Purchase Invoice Itemwise Register':{title:'Purchase Invoice Itemwise Register',params:[...reportParams.dates,...reportParams.productRange,rp('Vendor','vendor')]},
  'Sales Register':{title:'Sales Register',params:[...reportParams.dates,...reportParams.productRange,rp('Customer','customer')]},
  'Enquiry Register':{title:'Enquiry Rigister',params:reportParams.dates},
  'Sales Order Register':{title:'Sales Order Register',params:[...reportParams.dates,...reportParams.productRange,rp('Customer','customer')]},
  'Sales Register Headerwise':{title:'Sales Register Headerwise',params:reportParams.dates},
  'Sales Quotation Register':{title:'Sales Quotation Register',params:reportParams.dates},
  'Sales Order Created & Closed':{title:'Sales Order Created And Closed',params:reportParams.dates},
  'Sales Quotation Register Headerwise':{title:'Sales Quotation Register Headerwise',params:reportParams.dates},
  'Sales Order Created & Closed Headerwise':{title:'Sales Order Created And Closed Headerwise',params:reportParams.dates},
  'Credit Note Register':{title:'Credit Note Register',params:reportParams.dates},
  'Proforma Invoice Register':{title:'Proforma Invoice Register',params:reportParams.dates},
  'Pending Sales Order for Work Order':{title:'Sales Order Pending For Work Order',params:reportParams.dates},
  'Pending Sales Order for Invoice':{title:'Sales Order Pending For Invoice',params:reportParams.dates},
  'Pending Enquiry For QUotation':{title:'Pending enquiry For Quotation',params:reportParams.dates},
  'Pending Receivables':{title:'Pending Receivables',params:[...reportParams.dates,rp('Customer','customer')]},
  'DC Register Headerwise':{title:'Delivery Challan Register Header Wise',params:reportParams.dates},
  'DC Register':{title:'Delivery Challan Register',params:reportParams.dates},
  'Pending Work Order for Production Output':{title:'Pending Work Order For Production Output',params:reportParams.dates},
  'Pending Outsource DC to Receipt':{title:'Pending Outsource DC to Receipt',params:reportParams.dates},
  'Outsource DC Register Headerwise':{title:'Outsource DC Register Header Wise',params:reportParams.dates},
  'Outsource DC Register':{title:'Outsource DC Register',params:reportParams.dates},
  'Outsource DC Register Created to Closed':{title:'Outsource DC Register Created to Closed',params:reportParams.dates},
  'Outsource Receipt Register':{title:'Outsource Receipt Register',params:reportParams.dates},
  'Rejection Note Register':{title:'rejection Note Register',params:reportParams.dates},
  'Pending Jobwork Inward for Quality':{title:'Pending Jobwork Inward For Quality',params:reportParams.dates}
};

const reportSamples = {customers:[],vendors:[],products:[],users:[]};
const normalizeColumn=value=>String(value||'').toLowerCase().replace(/[^a-z0-9]/g,'');
function reportRowsFromDatabase(reportKey,targetColumns,parameters={},canRead=()=>true){
  if(isRangedStockReport(reportKey)||reportKey==='Product Rack List')return stockReportRows(reportKey,targetColumns,arrayRows,objectRows('dfab-erp-products-details-v1'),parameters);
  if(reportKey==='Vendor Price List Report'){
    const products=priceProductsFromDatabase();
    const parties=pricePartiesFromDatabase('vendor');
    const descriptions=new Map(products);
    return readPriceRecords('vendor',exportCloudSnapshot(),products,parties)
      .map(row=>[row.party,row.product,row.description||descriptions.get(row.product)||'-',row.uom||'-',row.rate,row.from||'-',row.until||'-',row.status||'-']);
  }
  const documents=documentReportRows(reportKey,targetColumns,getReferenceRecords,(key,fallback)=>{const value=readStored(key,fallback);return Array.isArray(value)?visibleRows(key,value):value;},canRead);
  if(documents!==null)return documents;
  if(['Stock List','Stock Valuation','Inventory Ageing'].includes(reportKey)){
    const balances=stockBalances(postedStockMovements(key=>arrayRows(key)).filter(m=>withinDateRange(m.date,'',parameters.asOnDate||parameters.toDate||'')));
    if(reportKey==='Stock List')return balances.map(r=>[r.item,r.inward,r.outward,r.closing]);
    if(reportKey==='Stock Valuation')return balances.map(r=>[r.item,r.closing,r.rate??'Not costed',r.rate===null?'Not costed':Math.round(r.closing*r.rate*100)/100]);
    return balances.map(r=>[r.item,r.lastDate||'Date unavailable',r.closing]);
  }
  const integrated=imantraReportRows(reportKey,key=>arrayRows(key),coreConfigs);
  if(integrated!==null)return integrated;
  const pickSource=()=>{
    if(/Vendor Master List/i.test(reportKey))return {rows:arrayRows('dfab-erp-vendors-v2'),columns:['Account Code','Vendor Name','City','State','Country','Email Id','Contact No.','GST Status','Account Status']};
    if(/Customer Master List/i.test(reportKey))return {rows:arrayRows('dfab-erp-customers-v2'),columns:['Account Code','Customer Name','City','State','Country','Email Id','Contact No.','GST Status','Account Status']};
    if(/Product Rack|Stock|Ledger/i.test(reportKey))return {rows:arrayRows('dfab-erp-products-v3'),columns:['Product Code','Product','Type','Group','UOM','Revision','Status']};
    if(/Purchase Order|Purchase Indent/i.test(reportKey))return {rows:arrayRows('dfab-erp-Purchase Orders'),columns:coreConfigs['Purchase Orders'].columns};
    if(/GRN/i.test(reportKey))return {rows:arrayRows('dfab-erp-GRN'),columns:coreConfigs.GRN.columns};
    if(/Inward QC/i.test(reportKey))return {rows:arrayRows('dfab-erp-Inward QC'),columns:coreConfigs['Inward QC'].columns};
    if(/Purchase Invoice|Payable/i.test(reportKey))return {rows:arrayRows('dfab-erp-Purchase'),columns:(coreConfigs.Purchase||getGenericConfig('Purchase')).columns};
    if(/Enquiry/i.test(reportKey))return {rows:arrayRows('dfab-erp-Sales Enquiries'),columns:coreConfigs['Sales Enquiries'].columns};
    if(/Quotation/i.test(reportKey))return {rows:arrayRows('dfab-erp-Sales Quotations'),columns:coreConfigs['Sales Quotations'].columns};
    if(/Sales Order/i.test(reportKey))return {rows:arrayRows('dfab-erp-Sales Orders'),columns:coreConfigs['Sales Orders'].columns};
    if(/Sales Register|Receivable/i.test(reportKey))return {rows:arrayRows('dfab-erp-sales-invoices-v2'),columns:['#','Invoice No','Invoice Date','Customer','PO Number','Project','Status','Net Amount','E-Invoice Status','Mail Status']};
    if(/Credit Note/i.test(reportKey))return {rows:arrayRows('dfab-erp-Credit Note'),columns:(coreConfigs['Credit Note']||getGenericConfig('Credit Note')).columns};
    if(/Proforma/i.test(reportKey))return {rows:arrayRows('dfab-erp-Proforma Invoice'),columns:(coreConfigs['Proforma Invoice']||getGenericConfig('Proforma Invoice')).columns};
    if(/DC Register/i.test(reportKey))return {rows:arrayRows('dfab-erp-Delivery Challan'),columns:coreConfigs['Delivery Challan'].columns};
    if(/Work Order/i.test(reportKey))return {rows:arrayRows('dfab-erp-Work Order'),columns:coreConfigs['Work Order'].columns};
    if(/Outsource Receipt/i.test(reportKey))return {rows:arrayRows('dfab-erp-Outsource Receipt'),columns:(coreConfigs['Outsource Receipt']||getGenericConfig('Outsource Receipt')).columns};
    if(/Outsource/i.test(reportKey))return {rows:arrayRows('dfab-erp-Outsource Issue DC'),columns:(coreConfigs['Outsource Issue DC']||getGenericConfig('Outsource Issue DC')).columns};
    if(/Rejection/i.test(reportKey))return {rows:arrayRows('dfab-erp-Rejection Note'),columns:(coreConfigs['Rejection Note']||getGenericConfig('Rejection Note')).columns};
    if(/Jobwork Inward/i.test(reportKey))return {rows:arrayRows('dfab-erp-Job Work Inward'),columns:(coreConfigs['Job Work Inward']||getGenericConfig('Job Work Inward')).columns};
    if(/Vendor Payment/i.test(reportKey))return {rows:arrayRows('dfab-erp-Vendor Payments'),columns:coreConfigs['Vendor Payments'].columns};
    if(/User Daily Task/i.test(reportKey))return {rows:arrayRows('dfab-live-daily-tasks').map(row=>row&&typeof row==='object'?Object.values(row):row),columns:[]};
    return {rows:arrayRows(`dfab-report-${reportKey}`),columns:targetColumns};
  };
  const source=pickSource();
  if(!source.rows?.length)return [];
  if(!source.columns?.length)return source.rows.filter(Array.isArray).map(row=>targetColumns.map((_,i)=>row[i]??'-'));
  const aliases={
    product:['product','item','description','productdescription'],customer:['customer','party'],vendor:['vendor','supplier'],date:['date','documentdate','invoicedate','podate','grndate','sodate'],status:['status','qcstatus','actionstatus','decision'],qty:['qty','quantity','orderqty','receivedqty','goodqty'],reference:['reference','referenceno']
  };
  return source.rows.filter(Array.isArray).map(row=>{
    const object=Object.fromEntries(source.columns.map((column,index)=>[normalizeColumn(column),row[index]]));
    return targetColumns.map(column=>{
      const target=normalizeColumn(column);if(target in object)return object[target];
      for(const candidates of Object.values(aliases)){if(candidates.some(x=>target.includes(x))){const found=candidates.find(x=>object[x]!==undefined);if(found)return object[found]}}
      const fuzzy=Object.keys(object).find(sourceKey=>sourceKey.includes(target)||target.includes(sourceKey));return fuzzy?object[fuzzy]:'-';
    });
  });
}
const balanceDependencies={
  'Pending Receivables':['Sales Invoice','Customer Payments'],
  'Pending Payables':['Purchase','Vendor Payments'],
  'Pending Purchase Order to GRN':['Purchase Orders','GRN'],
  'Pending Purchase Indent For GR':['Purchase Orders','GRN'],
  'Pending Work Order for Production Output':['Work Order','Production Output'],
  'Pending Sales Order for Work Order':['Sales Orders','Work Order'],
  'Pending Sales Order for Invoice':['Sales Orders','Sales Invoice','Delivery Challan']
};
const stockBalanceReports=new Set(['Stock List','Stock Valuation','Inventory Ageing','Product Rack List']);
function LiveReportPage({reportKey,access}){
  const required=isRangedStockReport(reportKey)||stockBalanceReports.has(reportKey)?stockMovementSources:balanceDependencies[reportKey]||[];
  const canCalculate=required.every(source=>canAdminAccess(access,source,'view'));

  const config=liveReportConfigs[reportKey],layout=liveReportLayouts[reportKey]||{title:config.title||reportKey,params:[]};
  const initialValues=Object.fromEntries(layout.params.map(p=>[p.key,p.value||'']));
  const [values,setValues]=useState(initialValues);const [generated,setGenerated]=useState(true);const [generation,setGeneration]=useState(1);const [search,setSearch]=useState('');const [entries,setEntries]=useState(10);const [page,setPage]=useState(1);const [selected,setSelected]=useState(null);
  const [printing,setPrinting]=useState(false);
  const lastReportKey=useRef(reportKey);
  useEffect(()=>{if(lastReportKey.current===reportKey)return;lastReportKey.current=reportKey;setValues(initialValues);setGenerated(true);setGeneration(value=>value+1);setSearch('');setPage(1)},[reportKey]);
  const auditReport=reportKey==='User Wise Transactions List';
  const [auditRows,setAuditRows]=useState([]);
  const [auditError,setAuditError]=useState('');
  const [loadingAudit,setLoadingAudit]=useState(false);
  const auditDay=isoDate(values.transactionDate);
  useEffect(()=>{
    if(!auditReport||!generation||!canCalculate)return;
    let current=true;
    setAuditRows([]);setAuditError('');setLoadingAudit(true);
    (auditDay?loadWorkspaceTransactions(auditDay):Promise.reject(new Error('Select a transaction date.')))
      .then(data=>{
        if(current)setAuditRows((Array.isArray(data)?data:[]).map(row=>[
          new Date(row.occurred_at).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'}),
          row.actor,row.module,row.operation,row.reference,'-',
          new Date(row.occurred_at).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata'}),row.status||'-'
        ]));
      }).catch(error=>{if(current)setAuditError(error.message);})
      .finally(()=>{if(current)setLoadingAudit(false);});
    return()=>{current=false;};
  },[auditReport,auditDay,generation,canCalculate]);
  const rows=auditReport?auditRows:generated&&canCalculate?visibleReportRows(reportRowsFromDatabase(reportKey,config.columns,values,source=>canAdminAccess(access,source,'view'))):[];
  const dateParams=layout.params.filter(p=>p.kind==='date'),rangeFrom=dateParams.find(p=>/from|start/i.test(p.key)),rangeTo=dateParams.find(p=>/toDate|end/i.test(p.key));
  const parameterError=dateRangeIssue(rangeFrom?values[rangeFrom.key]:'',rangeTo?values[rangeTo.key]:'');
  const filtered=(parameterError?[]:rows).filter(row=>matchesSearch(row,search)
    &&layout.params.every(param=>reportParameterMatches(reportKey,config.columns,row,param,values[param.key])));
  const pages=Math.max(1,Math.ceil(filtered.length/entries));const activePage=Math.min(page,pages);const shown=filtered.slice((activePage-1)*entries,activePage*entries);
  useEffect(()=>{setPage(1)},[search,entries]);
  // Expand only for the print operation, not the interactive paged table.
  const printable=canCalculate&&generated&&!loadingAudit&&!auditError&&canAdminAccess(access,reportKey,'export');
  useEffect(()=>{
    const before=()=>{if(printable)flushSync(()=>setPrinting(true));};
    const after=()=>flushSync(()=>setPrinting(false));
    window.addEventListener('beforeprint',before);window.addEventListener('afterprint',after);
    return()=>{window.removeEventListener('beforeprint',before);window.removeEventListener('afterprint',after);};
  },[printable]);
  const printReport=()=>{if(!printable)return;flushSync(()=>setPrinting(true));try{window.print();}catch(error){setPrinting(false);alert(error.message||'Print could not be opened.');}};
  const reportPrintRows=printing?filtered:shown;
  const generate=()=>{if(parameterError)return;setGenerated(true);setGeneration(value=>value+1);setPage(1);};
  return <main className="content page-shell live-report-page exact-report-page"><h1>{layout.title}</h1><p className="data-notice">Live report · rows are loaded from the Supabase-backed ERP records. Reports load automatically with their default parameters. Use Generate Report to refresh after changing parameters. No demonstration rows are generated.</p>{!generated&&<p className="data-notice" role="status">Select the report parameters, then press Generate Report to display records. The blank area does not mean records are missing.</p>}{!canCalculate&&<p className="data-notice" role="status">This report requires view access to its source transactions.</p>}{isRangedStockReport(reportKey)&&<p className="data-notice">Dated reports exclude undated movements. Balances are blank where undated movements prevent an accurate total.</p>}{parameterError&&<p role="alert" className="transaction-editor-error">{parameterError}</p>}{auditError&&<p className="transaction-editor-error" role="alert">{auditError}</p>}<div className="divider"/><section className="exact-report-parameters"><div className="exact-report-fields">{layout.params.map(param=><label key={param.key}><span>{param.label}</span><div className={`report-param-input ${param.kind==='lookup'?'lookup':''}`}><DatabaseSuggestInput label={param.label} type={param.kind==='date'?'date':'text'} value={param.kind==='date'?isoDate(values[param.key]):(values[param.key]||'')} onChange={e=>{setPage(1);setValues(v=>({...v,[param.key]:e.target.value}))}}/>{param.kind==='date'?<CalendarDays size={14}/>:param.kind==='lookup'?<Search size={14}/>:null}</div></label>)}</div><div className="exact-report-rule"/><div className="exact-report-buttons"><button className="action-pill blue" onClick={generate} disabled={!canCalculate||!!parameterError}><FileText size={14}/> Generate Report</button><button className="action-pill blue" disabled={!canCalculate||!generated||loadingAudit||Boolean(auditError)||!canAdminAccess(access,reportKey,'export')} onClick={printReport}><FileText size={14}/> Print Report</button><button className="action-pill blue" disabled={!canCalculate||!generated||loadingAudit||Boolean(auditError)||!canAdminAccess(access,reportKey,'export')} onClick={()=>downloadCsv(`${layout.title}.csv`,config.columns,generated?filtered:[])}><FileSpreadsheet size={14}/> Export CSV</button></div></section>{!generated?<div className="report-generate-placeholder">Select parameters and click "Generate"</div>:<section className="card live-report-sheet generated-report-sheet" data-generated-report aria-busy={loadingAudit}><div className="customer-sheet-title"><span>{layout.title}</span><RefreshCw size={17}/></div><div className="customer-table-controls"><label>Show <select value={entries} onChange={e=>{setEntries(Number(e.target.value));setPage(1)}}><option>10</option><option>25</option><option>50</option><option>100</option></select> entries</label><label>Search: <input value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/></label></div><div className="table-wrap live-report-table-wrap"><table className="live-report-table"><thead><tr><th>SI.No</th>{config.columns.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{reportPrintRows.length?reportPrintRows.map((row,i)=><tr key={`${reportKey}-${i}`}><td>{(printing?0:(activePage-1)*entries)+i+1}</td>{row.map((v,ci)=><td key={ci}>{ci===0?<button className="link-button" onClick={()=>setSelected(row)}>{v}</button>:/Status|Disposition/.test(config.columns[ci])?<span className={`status-pill ${String(v).includes('PENDING')?'rejected':'approved'}`}>{v}</span>:v}</td>)}</tr>):<tr><td colSpan={config.columns.length+1} className="empty-cell">{loadingAudit?'Loading transaction history…':auditError?'Transaction history is unavailable.':'No matching records found'}</td></tr>}</tbody></table></div><div className="data-table-foot"><span>Showing {filtered.length?(page-1)*entries+1:0} to {Math.min(page*entries,filtered.length)} of {filtered.length} entries</span><div className="pagination" data-erp-page={page} data-erp-page-count={pages}><button disabled={page===1} onClick={()=>setPage(p=>p-1)}>Previous</button>{Array.from({length:Math.min(5,pages)},(_,i)=>i+1).map(p=><button key={p} className={page===p?'active':''} onClick={()=>setPage(p)}>{p}</button>)}{pages>5&&<span>… {pages}</span>}<button disabled={page===pages} onClick={()=>setPage(p=>p+1)}>Next</button></div></div></section>}{selected&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setSelected(null)}><div className="erp-modal report-detail-modal"><div className="modal-head"><div><h2>{layout.title} Details</h2><p>{selected[0]}</p></div><button className="icon-btn dark" onClick={()=>setSelected(null)}><X size={20}/></button></div><div className="report-detail-grid">{config.columns.map((c,i)=><div key={c}><span>{c}</span><b>{selected[i]}</b></div>)}</div><div className="modal-actions"><button className="action-pill gray" onClick={()=>setSelected(null)}>Close</button></div></div></div>}<div className="page-footer-note"><span>DFAB Stainless Systems Pvt Ltd Version 1.4 - Inode Technologies Pvt. Ltd.,</span><span>User Manual · Terms & Conditions</span></div></main>
}

function LegacyLiveReportPage({reportKey}){
  const config=liveReportConfigs[reportKey],title=config.title||reportKey;const [search,setSearch]=useState('');const [entries,setEntries]=useState(10);const [page,setPage]=useState(1);const [selected,setSelected]=useState(null);const [from,setFrom]=useState('2026-04-01');const [to,setTo]=useState(todayISO());const [account,setAccount]=useState('');const [status,setStatus]=useState('');const [refreshing,setRefreshing]=useState(false);
  const rows=visibleReportRows(readStored(`dfab-report-${reportKey}`,[]));const filtered=rows.filter(r=>matchesSearch(r,search)&&(!account||r.join(' ').toLowerCase().includes(account.toLowerCase()))&&(!status||r.join(' ').includes(status)));const pages=Math.max(1,Math.ceil(filtered.length/entries));const activePage=Math.min(page,pages);const shown=filtered.slice((activePage-1)*entries,activePage*entries);
  useEffect(()=>{setPage(1)},[search,entries]);useEffect(()=>setPage(1),[search,entries,account,status]);
  const refresh=()=>{setRefreshing(true);setTimeout(()=>setRefreshing(false),450)};
  return <main className="content page-shell live-report-page"><div className="page-title-row"><h1>{title}</h1></div><div className="divider"/><section className="card report-filter-card"><div className="report-filter-grid">{config.filters.includes('date')&&<><label><span>From Date</span><DateInput type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label><span>To Date</span><DateInput type="date" value={to} onChange={e=>setTo(e.target.value)}/></label></>}{config.filters.some(x=>['vendor','customer','user','group','product'].includes(x))&&<label><span>{config.filters.includes('vendor')?'Vendor':config.filters.includes('customer')?'Customer':config.filters.includes('user')?'User':config.filters.includes('group')?'Product Group':'Product'}</span><select value={account} onChange={e=>setAccount(e.target.value)}><option value="">-- Select All --</option>{(config.filters.includes('vendor')?databaseSuggestions('Vendor'):config.filters.includes('customer')?databaseSuggestions('Customer'):config.filters.includes('user')?databaseSuggestions('User'):config.filters.includes('group')?databaseSuggestions('Product Group'):databaseSuggestions('Product Code')).map(x=><option key={x}>{x}</option>)}</select></label>}{config.filters.includes('status')&&<label><span>Status</span><select value={status} onChange={e=>setStatus(e.target.value)}><option value="">-- Select All --</option><option>APPROVED</option><option>PENDING</option></select></label>}<div className="report-filter-actions"><button className="action-pill blue" onClick={refresh}><RefreshCw size={14} className={refreshing?'spin':''}/> Refresh</button><button className="action-pill green" onClick={()=>downloadCsv(`${title}.csv`,config.columns,filtered.map(row=>row.slice(0,config.columns.length)))}><FileSpreadsheet size={14}/> Excel</button></div></div></section><section className="card live-report-sheet"><div className="customer-sheet-title"><span>{title}</span><button className="sheet-refresh" onClick={refresh} title="Refresh report"><RefreshCw size={17} className={refreshing?'spin':''}/></button></div><div className="customer-table-controls"><label>Show <select value={entries} onChange={e=>setEntries(Number(e.target.value))}><option>10</option><option>25</option><option>50</option><option>100</option></select> entries</label><label>Search: <input value={search} onChange={e=>setSearch(e.target.value)}/></label></div><div className="table-wrap live-report-table-wrap"><table className="live-report-table"><thead><tr><th>SI.No</th>{config.columns.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{shown.length?shown.map((row,i)=><tr key={`${reportKey}-${i}`}><td>{(page-1)*entries+i+1}</td>{row.map((v,ci)=><td key={ci}>{ci===0?<button className="link-button" onClick={()=>setSelected(row)}>{v}</button>:/Status|Disposition/.test(config.columns[ci])?<span className={`status-pill ${String(v).includes('PENDING')?'rejected':'approved'}`}>{v}</span>:v}</td>)}</tr>):<tr><td colSpan={config.columns.length+1} className="empty-cell">No matching records found</td></tr>}</tbody></table></div><div className="data-table-foot"><span>Showing {filtered.length?(page-1)*entries+1:0} to {Math.min(page*entries,filtered.length)} of {filtered.length} entries</span><div className="pagination" data-erp-page={page} data-erp-page-count={pages}><button disabled={page===1} onClick={()=>setPage(p=>p-1)}>Previous</button>{Array.from({length:Math.min(5,pages)},(_,i)=>i+1).map(p=><button key={p} className={page===p?'active':''} onClick={()=>setPage(p)}>{p}</button>)}{pages>5&&<span>… {pages}</span>}<button disabled={page===pages} onClick={()=>setPage(p=>p+1)}>Next</button></div></div></section><div className="page-footer-note"><span>DFAB Stainless Systems Pvt Ltd Version 1.4 - Inode Technologies Pvt. Ltd.,</span><span>User Manual · Terms & Conditions</span></div>{selected&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setSelected(null)}><div className="erp-modal report-detail-modal"><div className="modal-head"><div><h2>{title} Details</h2><p>{selected[0]}</p></div><button className="icon-btn dark" onClick={()=>setSelected(null)}><X size={20}/></button></div><div className="report-detail-grid">{config.columns.map((c,i)=><div key={c}><span>{c}</span><b>{selected[i]}</b></div>)}</div><div className="modal-actions"><button className="action-pill gray" onClick={()=>setSelected(null)}>Close</button><button className="action-pill green" onClick={()=>downloadCsv(`${title}-detail.csv`,config.columns,[selected])}><FileSpreadsheet size={14}/> Excel</button></div></div></div>}</main>
}

const systemApplicationConfigs={
  Modules:{button:'Add New Module',columns:[{label:'Module Code',key:'code'},{label:'Module Name',key:'name'},{label:'Icon',key:'icon'},{label:'Sequence',key:'sequence'},{label:'Status',key:'status'}],rows:[]},
  Masters:{button:'Add New Master',columns:[{label:'Master Code',key:'code'},{label:'Master Name',key:'name'},{label:'Module',key:'module'},{label:'Controller / Route',key:'route'},{label:'Sequence',key:'sequence'},{label:'Status',key:'status'}],rows:[]},
  Transactions:{button:'Add New Transaction',columns:[{label:'Transaction Code',key:'code'},{label:'Transaction Name',key:'name'},{label:'Module',key:'module'},{label:'Approval Required',key:'approval'},{label:'Sequence',key:'sequence'},{label:'Status',key:'status'}],rows:[]},
  Reports:{button:'Add New Report',columns:[{label:'Report Code',key:'code'},{label:'Report Name',key:'name'},{label:'Module',key:'module'},{label:'Export',key:'export'},{label:'Sequence',key:'sequence'},{label:'Status',key:'status'}],rows:[]},
  Menu:{button:'Add New Menu',columns:[{label:'Menu Code',key:'code'},{label:'Menu Caption',key:'name'},{label:'Parent Menu',key:'parent'},{label:'Route',key:'route'},{label:'Icon',key:'icon'},{label:'Sequence',key:'sequence'},{label:'Status',key:'status'}],rows:[]}
};
function SystemApplicationPage({type,access,goToPage}){const c=systemApplicationConfigs[type];const fields=c.columns.map(x=>({label:x.label,key:x.key,type:x.key==='status'?'select':undefined,options:x.key==='status'?['ACTIVE','INACTIVE']:undefined}));const builtInReports=type==='Reports';const defaults=builtInReports?defaultReportSettings(liveReportConfigs,menuTree.find(group=>group.label==='Reports')?.children):c.rows;return <LiveCrudPage title={type} buttonLabel={c.button} saveLabel={`Save ${type.replace(/s$/,'')}`} storageKey={`dfab-system-${type.toLowerCase()}`} columns={c.columns} fields={fields} initialRows={defaults} builtInReports={builtInReports} access={access} goToPage={goToPage}/> }
const liveRoleNames=[];
const liveSystemUserPairs=[];
const liveMappedRightNames=[['Change Password','CUSTOM'],['Customer Master','MASTER'],['Customer Master Report','MASTER'],['Daily Task Master','MASTER'],['Delivery Challan','TRANSACTION'],['General Task Master','MASTER'],['HSN Master','MASTER'],['Job Order Issue Return','TRANSACTION'],['Job Work Issue','TRANSACTION'],['Master Data Configuration','CUSTOM'],['Menu Configuration','CUSTOM'],['Modules Configuration','CUSTOM'],['Performa Invoice','TRANSACTION'],['Po Number Task Master','MASTER'],['Product Categories Master','MASTER'],['Product Group Master','MASTER'],['Product Master','MASTER'],['Product Type Master','MASTER'],['Reports Configutaion','CUSTOM'],['Roles Management','CUSTOM'],['Sales Invoice','TRANSACTION'],['Sales Quotation','TRANSACTION'],['Seal Master','MASTER']];

function LiveSystemTable({title,columns,rows,onOpen}){const [search,setSearch]=useState('');const [entries,setEntries]=useState(10);const [page,setPage]=useState(1);const filtered=rows.filter(r=>matchesSearch(r,search));const pages=Math.max(1,Math.ceil(filtered.length/entries));const activePage=Math.min(page,pages);const shown=filtered.slice((activePage-1)*entries,activePage*entries);
  useEffect(()=>{setPage(1)},[search,entries]);useEffect(()=>setPage(1),[search,entries]);useEffect(()=>{if(page>pages)setPage(pages)},[page,pages]);return <section className="card live-system-list"><div className="live-system-panel-title">{title}</div><div className="customer-table-controls"><label>Show <select value={entries} onChange={e=>setEntries(Number(e.target.value))}><option>10</option><option>25</option><option>50</option><option>100</option></select> entries</label><label>Search: <input value={search} onChange={e=>setSearch(e.target.value)}/></label></div><div className="table-wrap"><table><thead><tr>{columns.map(c=><th key={c}>{c}<span className="sort-arrows">↑↓</span></th>)}</tr></thead><tbody>{shown.map((r,i)=><tr key={`${r[0]}-${i}`}>{r.map((v,n)=><td key={n}>{n===0?<button className="link-button live-strong-link" onClick={()=>onOpen?.(r)}>{v}</button>:n===r.length-1&&v==='ACTIVE'?<span className="live-active-text">{v}</span>:v}</td>)}</tr>)}</tbody></table></div><div className="data-table-foot"><span>Showing {filtered.length?(page-1)*entries+1:0} to {Math.min(page*entries,filtered.length)} of {filtered.length} entries</span><div className="pagination" data-erp-page={page} data-erp-page-count={pages}><button disabled={page===1} onClick={()=>setPage(p=>p-1)}>Previous</button>{Array.from({length:Math.min(6,pages)},(_,i)=>i+1).map(p=><button key={p} className={page===p?'active':''} onClick={()=>setPage(p)}>{p}</button>)}<button disabled={page===pages} onClick={()=>setPage(p=>p+1)}>Next</button></div></div></section>}

function SystemUserRolesPage(){const [selectedRole,setSelectedRole]=useState(null);const [mapped,setMapped]=useStoredRows(`dfab-live-mapped-rights-${selectedRole||'none'}`,[]);const [search,setSearch]=useState('');const [modal,setModal]=useState(false);const [form,setForm]=useState({module:'',type:'MASTER'});if(!selectedRole)return <main className="content page-shell exact-system-page"><h1>User Roles</h1><div className="divider"/><LiveSystemTable title="User Roles" columns={['Role Name','Status']} rows={liveRoleNames.map(x=>[x,'ACTIVE'])} onOpen={r=>setSelectedRole(r[0])}/><div className="page-footer-note"><span>DFAB Stainless Systems Pvt Ltd Version 1.4 - Inode Technologies Pvt. Ltd.,</span><span>User Manual · Terms & Conditions</span></div></main>;const filtered=mapped.filter(r=>matchesSearch(r,search));const add=()=>{if(!form.module.trim())return;setMapped(v=>[[form.module,form.type,'YES','YES','YES','YES','YES'],...v]);setModal(false)};return <main className="content page-shell exact-system-page"><div className="page-title-row"><h1>User Role : {selectedRole}</h1><div className="action-pills"><button className="action-pill gray" onClick={()=>setSelectedRole(null)}><ArrowRight size={14} className="back-icon"/> Back</button><button className="action-pill blue" onClick={()=>setModal(true)}><Plus size={14}/> Map New Right</button></div></div><div className="divider"/><section className="card live-system-list"><div className="live-system-panel-title">Mapped Rights</div><div className="customer-table-controls"><span/><label>Search: <input value={search} onChange={e=>setSearch(e.target.value)}/></label></div><div className="table-wrap"><table className="rights-table"><thead><tr>{['Module','Module Type','View','Create','Edit','Delete','Approve','Remove'].map(x=><th key={x}>{x}<span className="sort-arrows">↑↓</span></th>)}</tr></thead><tbody>{filtered.map((r,i)=><tr key={`${r[0]}-${i}`}><td>{r[0]}</td><td>{r[1]}</td>{r.slice(2,7).map((v,n)=><td className="rights-check" key={n}>{v==='YES'?<Check size={15}/>:<X size={15}/>}</td>)}<td><button className="row-icon-danger" onClick={()=>setMapped(v=>v.filter(x=>x!==r))}><Trash2 size={13}/></button></td></tr>)}</tbody></table></div></section>{modal&&<LiveMasterModal title="Map New Right" fields={[{label:'Module',key:'module'},{label:'Module Type',key:'type',type:'select',options:['MASTER','TRANSACTION','REPORT','CUSTOM']}]} form={form} setForm={setForm} onClose={()=>setModal(false)} onSave={add} saveLabel="Map Right"/>}</main>}

function SystemUsersPage(){const [selected,setSelected]=useState(null);const rows=liveSystemUserPairs.map(([id,first])=>[id,first,'','Admin','','info@dfab.com','ACTIVE']);if(selected)return <main className="content page-shell exact-system-page"><div className="page-title-row"><h1>User : {selected[0]}</h1><button className="action-pill gray" onClick={()=>setSelected(null)}><ArrowRight size={14} className="back-icon"/> Back</button></div><div className="divider"/><section className="card user-profile-sheet"><div className="live-system-panel-title">User Details</div><div className="report-detail-grid">{['User Id','First Name','Last Name','Designation','Contact No','Email Id','Status'].map((x,i)=><div key={x}><span>{x}</span><b>{selected[i]||'-'}</b></div>)}</div></section></main>;return <main className="content page-shell exact-system-page"><h1>Users</h1><div className="divider"/><LiveSystemTable title="Users" columns={['User Id','First Name','Last Name','Designation','Contact No','Email Id','Status']} rows={rows} onOpen={setSelected}/><div className="page-footer-note"><span>DFAB Stainless Systems Pvt Ltd Version 1.4 - Inode Technologies Pvt. Ltd.,</span><span>User Manual · Terms & Conditions</span></div></main>}

function LegacySystemUserRolesPage(){return <LiveCrudPage title="User Roles" buttonLabel="Add New Role" saveLabel="Save Role" storageKey="dfab-system-user-roles" columns={[{label:'Role Name',key:'name'},{label:'Role Description',key:'description'},{label:'Users',key:'users'},{label:'Status',key:'status'}]} fields={[{label:'Role Name',key:'name'},{label:'Role Description',key:'description',type:'textarea',wide:true},{label:'Status',key:'status',type:'select',options:['ACTIVE','INACTIVE']}]} initialRows={[]}/>} 
function LegacySystemUsersPage(){return null}
function RolePermissionsPage(){
  const modules=['Products','Accounts','Purchase','Marketing','Sales','Stores','Quality Control','Production','Reports','System'];const actions=['View','Create','Edit','Delete','Approve','Export'];const [role,setRole]=useState('Administrator');const key=`dfab-permissions-${role}`;const [permissions,setPermissions]=useState(()=>readStored(key,{}));useEffect(()=>{setPermissions(readStored(key,{}))},[role,key]);const checked=(m,a)=>role==='Administrator'||permissions[`${m}-${a}`]!==false;const toggle=(m,a)=>setPermissions(p=>({...p,[`${m}-${a}`]:!checked(m,a)}));const save=()=>{writeStored(key,permissions);alert(`Permissions saved for ${role}.`)};
  return <main className="content page-shell live-master-page"><div className="page-title-row"><h1>Role Permissions</h1><button className="action-pill blue" onClick={save}><Save size={15}/> Save Permissions</button></div><div className="divider"/><section className="card permission-filter"><label><span>User Role</span><select value={role} onChange={e=>setRole(e.target.value)}><option>Administrator</option><option>Sales Manager</option><option>Purchase User</option><option>Store User</option><option>Quality User</option></select></label><button className="action-pill gray" onClick={()=>setPermissions(Object.fromEntries(modules.flatMap(m=>actions.map(a=>[`${m}-${a}`,true]))))}>Select All</button><button className="action-pill gray" onClick={()=>setPermissions(Object.fromEntries(modules.flatMap(m=>actions.map(a=>[`${m}-${a}`,false]))))}>Clear All</button></section><section className="card live-datatable-card permission-sheet"><div className="customer-sheet-title"><span>Menu / Transaction Permissions</span><ShieldCheck size={17}/></div><div className="table-wrap"><table><thead><tr><th>Module / Menu</th>{actions.map(a=><th key={a}>{a}</th>)}</tr></thead><tbody>{modules.map(m=><tr key={m}><td><b>{m}</b></td>{actions.map(a=><td className="permission-cell" key={a}><input type="checkbox" checked={checked(m,a)} disabled={role==='Administrator'} onChange={()=>toggle(m,a)}/></td>)}</tr>)}</tbody></table></div></section></main>
}
function ActivityLogPage({access}){
  const [rows,setRows]=useState([]);
  const [search,setSearch]=useState('');
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [refresh,setRefresh]=useState(0);
  useEffect(()=>{
    let current=true;
    setLoading(true);setError('');
    loadWorkspaceActivity().then(data=>{
      if(current)setRows(Array.isArray(data)?data:[]);
    }).catch(problem=>{if(current)setError(problem.message);})
      .finally(()=>{if(current)setLoading(false);});
    return()=>{current=false;};
  },[refresh]);
  const headers=['Time','User','Action','Reference','Module'];
  const filtered=rows.map(row=>[row.occurred_at,row.actor,row.operation,row.reference,row.module])
    .filter(row=>matchesSearch(row,search));
  return <main className="content page-shell live-report-page">
    <div className="page-title-row"><h1>Activity Log</h1><div className="action-pills">
      <button type="button" className="action-pill blue" disabled={loading} onClick={()=>setRefresh(value=>value+1)}><RefreshCw size={15}/> Refresh</button>
      <button type="button" className="action-pill green" disabled={loading||Boolean(error)||!canAdminAccess(access,'Activity Log','export')}
        onClick={()=>downloadCsv('Activity Log.csv',headers,filtered)}><FileSpreadsheet size={15}/> Export CSV</button>
    </div></div><div className="divider"/>
    {error&&<p role="alert" className="transaction-editor-error">{error}</p>}
    <section className="card live-report-sheet" aria-busy={loading}>
      <div className="table-controls"><span>Latest 250 events</span><label>Search <input value={search} onChange={event=>setSearch(event.target.value)}/></label></div>
      <div className="table-wrap"><table><thead><tr>{headers.map(label=><th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{loading||error||!filtered.length?<tr><td className="empty-cell" colSpan={headers.length}>
          {loading?'Loading activity…':error?'Activity is unavailable.':'No matching activity.'}
        </td></tr>:filtered.map((row,index)=><tr key={index}>{row.map((value,column)=><td key={column}>{value||'—'}</td>)}</tr>)}</tbody>
      </table></div>
    </section>
  </main>;
}

function assistantToken(){try{return JSON.parse(localStorage.getItem('dfab-erp-supabase-session')||'{}').access_token||'';}catch{return '';}}
function assistantDraft(page,input,access){
 if(!access?.enabled||!canAdminAccess(access,page,'view')||!canAdminAccess(access,page,'create'))throw Error('Access restricted.');
 const schema=processSchemas[page];if(!schema)throw Error('This page does not support draft entry.');
 const products=arrayRows('dfab-erp-products-v3'), details=objectRows('dfab-erp-products-details-v1');
 return prepareAssistantDraft({page,input,schema,fresh:freshDocument(page),parties:partyMasterOptions(schema.party),products,newLine,selectLine:(line,code)=>selectProductLine(line,code,products,details),optionsFor,inputType});
}
function assistantDetail(page,reference,access){
 if(!access?.enabled||!canAdminAccess(access,page,'view'))throw Error('Access restricted.');
 if(!processSchemas[page]){const row=assistantRows(page,access).find(r=>r.reference===reference);if(!row)throw Error('Record is unavailable.');return {page,text:[page,reference,row.party,row.date,row.status].filter(Boolean).join(' · ')};}
 if(arrayRows('dfab-erp-archive-markers-v1').some(m=>m.module===page&&m.number===reference))throw Error('Archived record is unavailable.');
 const d=processDocuments(page,coreConfigs).find(x=>x.number===reference);if(!d)throw Error('Record is unavailable.');
 const safe=v=>String(v??'').slice(0,150);const fields=processSchemas[page].fields.filter(k=>typeof d.header?.[k]==='string'||typeof d.header?.[k]==='number').map(k=>`${k}: ${safe(d.header[k])}`).slice(0,12);
 const lines=(d.lines||[]).slice(0,8).map(l=>`${safe(l.code||l.description)} — ${safe(l.quantity)} ${safe(l.uom)}${!d.legacy&&l.rate!==undefined?' at '+safe(l.rate):''}`);
 const amount=!d.legacy&&typeof d.total==='number'?`Saved total: ${d.total.toLocaleString('en-IN')} ${safe(d.header?.['Currency Type']||'')}`:'';
 return {page,text:[`${page} ${reference}.`,d.party&&`Party: ${safe(d.party)}`,d.date&&`Date: ${safe(d.date)}`,`Status: ${safe(d.status)}`,amount,...fields,...lines,(d.lines||[]).length>8?'Showing the first 8 lines.':''].filter(Boolean).join('\n').slice(0,3400)};
}
const assistantArrayMasters={'Products':'dfab-erp-products-v3','Customers':'dfab-erp-customers-v2','Vendors':'dfab-erp-vendors-v2','Prospects':'dfab-erp-prospects-v2','HSN Master':'dfab-erp-hsn-master','UOM':'dfab-erp-uoms','Types':'dfab-erp-product-types','Categories':'dfab-erp-product-categories','Production BOM':'dfab-erp-production-bom-v2','Route Card':'dfab-erp-route-card-v2'};
const assistantObjectMasters={
 Groups:{key:'dfab-erp-product-groups-v2',reference:'name',party:'description'},
 'Process Master':{key:'dfab-live-process',reference:'code',party:'description'},
 'Instrument Master':{key:'dfab-live-instruments',reference:'code',party:'name'},
 'Kind Attention':{key:'dfab-live-kind-attention',reference:'name',party:'customer'},
 'Remark Master':{key:'dfab-live-remarks',reference:'remark'},
};
function assistantCanReadRows(page){return Boolean(assistantArrayMasters[page]||assistantObjectMasters[page]||page==='Department Master'||page==='Pending Approvals'||processSchemas[page]||coreConfigs[page]&&!coreConfigs[page].readOnly&&Array.isArray(cloudSection(`dfab-erp-${page}`)));}
function assistantRows(page,access){
 if(!access?.enabled||!canAdminAccess(access,page,'view'))throw Error('Access restricted.');
 const masterKeys=assistantArrayMasters;
 if(assistantObjectMasters[page]){const m=assistantObjectMasters[page];return arrayRows(m.key).filter(r=>r&&typeof r==='object'&&!Array.isArray(r)&&r[m.reference]).map(r=>({reference:String(r[m.reference]),party:String(m.party?r[m.party]||'':''),date:'',status:String(r.status||'')}));}
 if(page==='Department Master')return arrayRows('dfab-live-departments').filter(r=>typeof r==='string'&&r.trim()).map(reference=>({reference,party:'',date:'',status:''}));
 if(page==='Products'){
  const details=objectRows('dfab-erp-products-details-v1');
  return arrayRows(masterKeys.Products).filter(r=>Array.isArray(r)&&r[0]).map(r=>{const d=details[r[0]]||{};return {reference:String(r[0]),party:String(r[1]||''),date:'',status:String(r[6]||''),searchText:[r[2],r[3],d.salesDescription].filter(v=>typeof v==='string').join(' '),productFields:{hsn:String(resolveLineHsn({code:r[0]},[r],details)||''),uom:String(r[4]||''),status:String(r[6]||'')}};});
 }
 if(masterKeys[page])return arrayRows(masterKeys[page]).filter(Array.isArray).map(r=>({reference:String(r[0]||''),party:String(r[1]||''),date:page==='HSN Master'?isoDate(r[5]):page==='Route Card'?isoDate(r[2]):'',status:String(['Products','Production BOM','Route Card'].includes(page)?r[page==='Products'?6:5]||'':['Vendors','Customers','Prospects'].includes(page)?r[8]||'':'')}));
 if(page==='Pending Approvals')return pendingDocuments(access).filter(d=>!d.unresolved&&canAdminAccess(access,d.page,'view')).map(d=>({page:d.page,reference:d.reference,party:d.party,status:d.status,date:''}));
 if(processSchemas[page]){const archived=new Set((arrayRows('dfab-erp-archive-markers-v1')||[]).filter(m=>m.module===page).map(m=>m.number));return processDocuments(page,coreConfigs).filter(d=>d.number&&!archived.has(d.number)).map(d=>({reference:d.number,party:d.party,date:isoDate(d.date),status:d.status,searchText:(d.lines||[]).map(l=>[l.code,l.description,l.drawing].filter(Boolean).join(' ')).join(' '),...(!d.legacy&&typeof d.total==='number'?{amount:d.total,currency:d.header?.['Currency Type']||''}:{})}));}
 if(coreConfigs[page]&&!coreConfigs[page].readOnly&&Array.isArray(cloudSection(`dfab-erp-${page}`))){const config=coreConfigs[page];return arrayRows(`dfab-erp-${page}`).filter(Array.isArray).map(r=>{const fields=recordToObject(config.columns,r);const extra=detailsFromRow(config.columns,r);const date=isoDate(extra?.header?.Date||fields.Date||fields['PO Date']||fields['Invoice Date']);return {reference:String(r[0]||''),party:String(fields.Customer||fields.Vendor||fields.Supplier||fields.Product||fields.Item||''),date,status:String(fields.Status||fields['QC Status']||fields.Stage||'')};});}
 throw new Error('Live data queries for this page are not configured. You can still open the page directly.');
}
function getReferenceRecords(module){
  const invoice=module==='Sales Invoice';
  const bom=module==='Production BOM';
  const columns=invoice?invoiceColumns:bom?['BOM No','Product','Customer','Qty','Revision','Status']:(coreConfigs[module]||getGenericConfig(module)).columns;
  const key=invoice?'dfab-erp-sales-invoices-v2':bom?'dfab-erp-production-bom-v2':`dfab-erp-${module}`;
  const details=invoice?readStored('dfab-invoice-details-v1',{}):{};
  const records=visibleRows(key,readStored(key,[])||[]).filter(Array.isArray).map(row=>describeDocument(module,columns,row,details?.[row[1]])).filter(record=>record.number);
  const links=readStored('dfab-workflow-links-v1',[]);
  const lookup=(page,field,value)=>{
    if(!hasDocumentValue(value))return null;
    const names=(coreConfigs[page]||getGenericConfig(page)).columns;
    const matching=findRecord(visibleRows(`dfab-erp-${page}`,readStored(`dfab-erp-${page}`,[])),names,field,value);
    return matching?describeDocument(page,names,matching).fields:null;
  };
  return records.map(record=>{
    const process=readStored(`dfab-process-${module}`,{})?.[record.number];
    if(process&&!isVisibleRecord(`dfab-process-${module}`,process))return null;
    if(process){const totals=documentAmounts(process);record={...record,lines:process.lines,fields:{...process.header,...record.fields,Date:process.date,Amount:process.total,'Taxable Amount':totals.taxable,Tax:totals.cgst+totals.sgst+totals.igst,Qty:process.lines.reduce((n,l)=>n+Number(l.quantity||0),0),Product:process.lines.map(l=>l.code||l.description).join(', '),Item:process.lines.map(l=>l.code||l.description).join(', ')}};}
    const fields=resolveWorkflowContext(module,record.fields,lookup,links);
    return {...record,fields,party:fields.Customer||fields.Vendor||fields.Supplier};
  }).filter(Boolean);
}

function useSaveMasterDocument(rowsKey,rows,setRows,detailsKey,details,setDetails){
  const pending=useRef(false);
  const [saving,setSaving]=useState(false);
  const save=async(row,detail,editing)=>{
    if(pending.current)return false;
    const nextRows=editing>=0?rows.map((value,index)=>index===editing?row:value):[row,...rows];
    const nextDetails={...details,[row[0]]:detail};
    if(editing>=0&&rows[editing]?.[0]!==row[0])delete nextDetails[rows[editing][0]];
    pending.current=true;
    setSaving(true);
    try{
      await writeCloudBatchConfirmed([
        {key:rowsKey,expected:rows,value:nextRows},
        {key:detailsKey,expected:details,value:nextDetails}
      ]);
      setRows(nextRows);
      setDetails(nextDetails);
      return true;
    }catch(error){alert(error.message);return false;}
    finally{pending.current=false;setSaving(false);}
  };
  return {save,saving};
}
function pendingDocuments(access){
  const values=[];
  for(const page of Object.keys(processSchemas))if(canAdminAccess(access,page,'view'))for(const doc of processDocuments(page,coreConfigs)){
    if(['APPROVAL PENDING','PENDING APPROVAL'].includes(doc.status))values.push({page,reference:doc.number,party:doc.party,amount:doc.total,status:doc.status});
  }
  for(const [page,config] of Object.entries(coreConfigs)){
    if(processSchemas[page])continue;
    if(page==='Pending Approvals'||!canAdminAccess(access,page,'view')||!config.statuses?.some(status=>/^(approval pending|pending approval)$/i.test(status)))continue;
    for(const doc of getReferenceRecords(page)){
      if(/^(approval pending|pending approval)$/i.test(doc.fields.Status||''))values.push({
        page,reference:doc.number,party:doc.party,amount:doc.fields.Amount,status:doc.fields.Status
      });
    }
  }
  if(!processSchemas['Sales Invoice']&&canAdminAccess(access,'Sales Invoice','view'))for(const doc of getReferenceRecords('Sales Invoice')){
    if(doc.fields.Status==='APPROVAL PENDING')values.push({page:'Sales Invoice',reference:doc.number,party:doc.party,amount:doc.fields.Amount,status:doc.fields.Status});
  }
  if(canAdminAccess(access,'Pending Approvals','view'))for(const row of arrayRows('dfab-erp-Pending Approvals')){
    if(Array.isArray(row)&&row[4]==='Pending'&&!values.some(value=>value.page===row[0]&&value.reference===row[1])){
      const aliases={'Purchase Order':'Purchase Orders','Sales Order':'Sales Orders','Sales Quotation':'Sales Quotations','Work Orders':'Work Order'};
      const page=aliases[row[0]]||row[0];const source=processSchemas[page]?processDocuments(page,coreConfigs).find(d=>d.number===row[1]):null;
      if(source&&!['APPROVAL PENDING','PENDING APPROVAL'].includes(source.status))continue;
      if(values.some(value=>value.page===page&&value.reference===row[1]))continue;
      values.push({page,reference:row[1],party:row[2],amount:row[3],status:source?source.status:'Needs source reconciliation',unresolved:!source});
    }
  }
  return values;
}

function PendingApprovalsPage({access,goToPage}){
  const [search,setSearch]=useState('');
  const docs=pendingDocuments(access).filter(row=>matchesSearch(row,search));
  return <main className="content page-shell live-report-page">
    <h1>Pending Approvals</h1><div className="divider"/>
    <section className="card live-report-sheet">
      <div className="table-controls"><span>{docs.filter(d=>!d.unresolved).length} pending{docs.some(d=>d.unresolved)&&` · ${docs.filter(d=>d.unresolved).length} needs reconciliation`}</span><label>Search <input value={search} onChange={event=>setSearch(event.target.value)}/></label></div>
      <div className="table-wrap"><table><thead><tr>{['Document','Reference','Party or owner','Amount','Status'].map(label=><th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{docs.length?docs.map(row=><tr key={JSON.stringify([row.page,row.reference])}><td>{row.page}</td>
          <td>{!row.unresolved&&canAdminAccess(access,row.page,'view')&&row.page!=='Pending Approvals'&&(Object.hasOwn(coreConfigs,row.page)||row.page==='Sales Invoice')
            ?<button type="button" className="link-button" onClick={()=>goToPage(row.page,null,row.reference)}>{row.reference}</button>:row.reference}</td>
          <td>{row.party||'—'}</td><td>{row.amount??'—'}</td><td>{row.status}</td></tr>):
          <tr><td className="empty-cell" colSpan="5">No matching approvals.</td></tr>}</tbody>
      </table></div>
    </section>
  </main>;
}

function WorkflowPage({title,goToPage,workflowOverride,access,navigationReference=''}){
  const baseConfig=coreConfigs[title]||getGenericConfig(title);
  const config=workflowOverride?.target_page?{...baseConfig,next:workflowOverride.target_page}:baseConfig;
  const permitted=action=>canAdminAccess(access,title,action);
  const storageKey=`dfab-erp-${title}`;
  const [rows,setRows]=useState(()=>{const parsed=readStored(storageKey,[]);const compatible=Array.isArray(parsed)&&parsed.every(r=>rowMatchesColumns(config.columns,r));return compatible?parsed:[]});
  const [search,setSearch]=useState(navigationReference);
  useEffect(()=>{if(navigationReference)setSearch(navigationReference);},[navigationReference]);
  const [editor,setEditor]=useState(false);
  const [form,setForm]=useState({});
  const [editing,setEditing]=useState(-1);
  const [saving,setSaving]=useState(false);
  const [section,setSection]=useState('Details');
  const [reading,setReading]=useState(false);
  const [formError,setFormError]=useState('');
  const [attachments,setAttachments]=useState({});
  const [fetchedFrom,setFetchedFrom]=useState(null);
  const reference=referenceForms[title];
  const header=transactionHeader(title,config);
  const sections=['Details',...(header.length>12?['Additional details']:[]),...(reference?.files.length?['Attachments']:[])];
  const remainingFields=config.fields.filter(key=>!header.some(field=>field.inSummary&&field.key===key));
  const updateAttachments=(key,value)=>setAttachments(current=>({...current,[key]:value}));
  const fetchIntoForm=(source,record)=>{
    const allowed=[...header.filter(field=>field.key!=='Date'&&field.key!=='Series'),...remainingFields
      .filter(key=>key!==config.columns[0]).map(key=>({key,label:key,type:fieldType(key)}))];
    const fields=allowed.filter(field=>!actualEntryFields[title]?.includes(field.key));
    const reference=source.relatedReference||source.reference;
    const relatedNumber=source.relatedReference?record.fields[reference]:record.number;
    const conflict=fetchConflict(reference,form,{number:relatedNumber});
    if(conflict)return conflict;
    const next=applyReferenceFetch(form,referenceFetchValues(source,record,fields));
    if(!Object.keys(next).some(key=>next[key]!==form[key]))return 'All matching fields are already filled.';
    setForm(next);
    setFetchedFrom({module:source.module,number:record.number,field:source.reference});
    return '';
  };
  const lookup=(module,field,reference)=>hasDocumentValue(reference)
    ?getReferenceRecords(module).find(record=>String(record.fields[field]??'').trim().toLowerCase()===String(reference).trim().toLowerCase())?.fields||null
    :null;
  const persist=async(next,reportError=alert)=>{
    const stockError=validateStockChange(title,rows,next,arrayRows);
    if(stockError){reportError(stockError);return false}
    setSaving(true);
    try {await writeCloudValueConfirmed(storageKey,next,rows);setRows(next);return true;}
    catch(error){reportError(`Supabase did not confirm this change. Nothing was applied to this page: ${error.message}`);return false;}
    finally{setSaving(false)}
  };
  const visibleRegisterRows=visibleRows(storageKey,rows);
  const filtered=visibleRegisterRows.filter(r=>matchesSearch(r.slice(0,config.columns.length),search));
  const statusIndex=config.columns.findIndex(c=>/status|stage|decision/i.test(c));
  const advance=async i=>{if(saving||statusIndex<0||!config.statuses)return;
    const updated=rows.map((row,index)=>{
      if(index!==i)return row;
      const status=nextProductionStatus(config.statuses,row[statusIndex]);
      if(!status)return row;
      const next=[...row];
      if(title==='Customer Payments'){
        if(row[statusIndex]!=='Pending')return row;
        const receipt=recordToObject(config.columns,row);
        next[statusIndex]=receiptPostingStatus(receipt,lookup('Sales Invoice','Invoice No',receipt.Invoice),rows)||'Part Paid';
      }else next[statusIndex]=status;
      return next;
    });
    if(updated[i]===rows[i])return;
    const source=recordToObject(config.columns,updated[i]);
    const error=validateFields(config.fields,source)||validateImantraDocument(title,source,lookup)||validateProductionProgress(title,source,lookup)
      ||validateConnectedRecord(title,source,lookup,rows,config.columns);
    if(error){alert(error);return}
    await persist(updated);
  };
  const rejectRecord=async index=>{
    const row=rows[index];
    if(saving||!row||!permitted('approve')||!canRejectProductionDocument(title,row[statusIndex]))return;
    if(!await confirm(`Reject ${title} ${row[0]}?`))return;
    await persist(rows.map((record,i)=>i===index
      ?record.map((value,column)=>column===statusIndex?'Rejected':value)
      :record));
  };
  const forwardRecord=async row=>{
    if(saving)return;
    if(!config.next)return;
    const statusIndexForFlow=config.columns.findIndex(c=>/status|stage|decision/i.test(c));
    const currentStatus=statusIndexForFlow>=0?row[statusIndexForFlow]:'';
    const allowed=workflowOverride?.gate_statuses?.length?workflowOverride.gate_statuses:forwardRules[title];
    if(allowed&&!allowed.includes(currentStatus)){
      alert(`Cannot create ${config.next} while ${title} is "${currentStatus}". Allowed: ${allowed.join(', ')}.`);
      return;
    }
    const targetTitle=config.next;
    if(!permitted('view')||!canAdminAccess(access,targetTitle,'create')){alert('Your role cannot create the next workflow document.');return}
    const linksKey='dfab-workflow-links-v1';const links=readStored(linksKey,[]);
    if(links.some(link=>link.from===title&&String(link.reference).trim().toLowerCase()===String(row[0]).trim().toLowerCase()&&link.to===targetTitle)){alert(`A linked ${targetTitle} was already created for ${row[0]}.`);return}
    const source=resolveWorkflowContext(title,describeDocument(title,config.columns,row).fields,lookup,links);
    const sourceError=validateFields(config.fields,source)||validateProductionProgress(title,source,lookup)||validateConnectedRecord(title,source,lookup,rows,config.columns);
    if(sourceError){alert(sourceError);return}
    if(targetTitle==='Sales Invoice'){
      const targetRows=readStored('dfab-erp-sales-invoices-v2',salesInvoiceRows);let n=targetRows.length+827;while(targetRows.some(r=>r[1]===`SI/DRAFT/${n}`))n++;const number=`SI/DRAFT/${n}`;
      const invoiceRows=[[String(targetRows.length+1),number,displayDate(todayISO()),source.Customer||'',lookup('Sales Orders','SO No',source['SO No'])?.['Customer PO']||'-','-','DRAFT','0','NOT CONNECTED',''],...targetRows];
      setSaving(true);
      try {
        const invoiceDetails=readStored('dfab-invoice-details-v1',{});
        await writeCloudBatchConfirmed([
          {key:'dfab-erp-sales-invoices-v2',expected:targetRows,value:invoiceRows},
          {key:'dfab-invoice-details-v1',expected:invoiceDetails,value:{...invoiceDetails,[number]:{form:{customer:source.Customer||'',sourceOrder:source['SO No']||'',dc:row[0],po:lookup('Sales Orders','SO No',source['SO No'])?.['Customer PO']||'',vehicle:source.Vehicle||'',date:todayISO()},lines:[{code:'',description:source.Product||'',quantity:source.Qty||'1',rate:'0'}]}}},
          {key:linksKey,expected:links,value:[...links,{from:title,reference:row[0],to:targetTitle,created:number,at:new Date().toISOString()}]}
        ]);
        goToPage(targetTitle);
      }catch(error){alert(`Invoice handoff was not fully confirmed by Supabase: ${error.message}. Check the saved documents before retrying.`)}
      finally{setSaving(false)}
      return;
    }
    const target=coreConfigs[targetTitle]||getGenericConfig(targetTitle),targetKey=`dfab-erp-${targetTitle}`,targetRows=readStored(targetKey,seeds[targetTitle]||[]);
    let n=targetRows.length+1;const prefix=targetTitle.split(' ').map(w=>w[0]).join('');while(targetRows.some(r=>r[0]===`${prefix}/${new Date().getFullYear()}/${String(n).padStart(5,'0')}`))n++;
    const sourceReferenceFields={'Sales Quotations':'Enquiry','Sales Orders':'Quotation No','Work Order':'SO No','GRN':'PO No','Inward QC':'GRN No','Route Cards':'WO No','Production Output':'WO No','Outward QC':'Output No','Delivery Challan':'Output No','Outsource Receipt':'Issue DC','Indent To Order':'Indent No','Material Issue':'Work Order','Material Request':'Work Order','Vendor Payments':'Invoice','Credit Note':'Invoice','Customer Payments':'Invoice','Job Work Return DC':'Inward No'};
    const sourceField=sourceReferenceFields[targetTitle];
    const integratedPrefill=imantraForwardPrefill(title,targetTitle,source);
    const created=target.columns.map((column,index)=>{
      if(index===0)return `${prefix}/${new Date().getFullYear()}/${String(n).padStart(5,'0')}`;
      if(/status|stage|decision/i.test(column))return target.statuses?.[0]||'Draft';
      // Output and rejection quantities must use the dedicated manufacturing rules;
      // a configurable template must not bypass these safety defaults.
      if(targetTitle==='Route Cards'&&column==='Completed Qty')return '0';
      if(targetTitle==='Production Output'&&column==='Good Qty')return source['Completed Qty']||'0';
      if(targetTitle==='Production Output'&&column==='Reject Qty')return '0';
      const mappedValue=configuredSourceValue(source,column,workflowOverride?.field_map);
      if(mappedValue!==undefined)return mappedValue;
      if(actualEntryFields[targetTitle]?.includes(column))return '';
      if(Object.hasOwn(integratedPrefill,column))return integratedPrefill[column];
      if(title==='Work Order'&&targetTitle==='Material Request'&&['Item','Qty'].includes(column))return '';
      if(column===sourceField){
        if(targetTitle==='Material Request')return source['WO No']||row[0];
        if(targetTitle==='Material Issue')return source['Work Order']||row[0];
        if(targetTitle==='Route Cards')return source['Work Order']||source['WO No']||row[0];
        if(targetTitle==='Production Output')return source['WO No']||source['Work Order']||row[0];
        if(targetTitle==='Credit Note'||targetTitle==='Customer Payments')return source.Invoice||row[0];
        return row[0];
      }
      if(hasDocumentValue(source[column]))return source[column];
      if(column==='Invoice')return source['Invoice No']||source.Invoice||row[0];
      if(column==='Customer')return source.Customer||lookup('Sales Orders','SO No',source['SO No'])?.Customer||'';
      if(column==='Vendor')return source.Vendor||lookup('GRN','GRN No',source['GRN No'])?.Vendor||'';
      if(column==='Amount')return source.Amount||source['Taxable Amount']||'';
      if(column==='Inward No')return source['Inward No']||row[0];
      if(/qty|quantity/i.test(column))return source['Good Qty']||source['Received Qty']||source.Qty||'';
      if(column==='Delivery')return source.Delivery||source['Expected Delivery']||todayISO();
      if(/date|delivery/i.test(column))return todayISO();
      if(/item|product|material/i.test(column))return source.Item||source.Product||source.Material||lookup('Work Order','WO No',source['WO No']||source['Work Order'])?.Product||'';
      return '';
    });
    const targetHeader=transactionHeader(targetTitle,target);
    if(targetHeader.length){
      const names=['Project Name','Project Name/Code','PO Number','Kind Attention','Scope Of Work','C Number','A Number'];
      if(targetTitle==='Purchase Orders')names.push('Indent No','Item','Qty','UOM','Rate');
      const inherited=Object.fromEntries(targetHeader.filter(field=>!field.inSummary&&names.includes(field.key))
        .map(field=>[field.key,[source[field.key],field.key.startsWith('Project Name')?(source['Project Name/Code']||source['Project Name']):undefined,field.key==='PO Number'?source['Customer PO']:undefined].find(hasDocumentValue)])
        .filter(([,value])=>hasDocumentValue(value)));
      created.push({version:1,header:{Date:todayISO(),Series:referenceForms[targetTitle].series[0],...inherited},files:{}});
    }
    const targetForm=recordToObject(target.columns,created);
    const targetError=validateConnectedRecord(targetTitle,targetForm,lookup,targetRows,target.columns);
    if(targetError){alert(targetError);return}
    // Incomplete linked records remain in their first (draft/pending) status for review.
    setSaving(true);
    try {
      await writeCloudBatchConfirmed([
        {key:targetKey,expected:targetRows,value:[created,...targetRows]},
        {key:linksKey,expected:links,value:[...links,{from:title,reference:row[0],to:targetTitle,created:created[0],at:new Date().toISOString()}]}
      ]);
      goToPage(targetTitle);
    }catch(error){alert(`Document handoff was not fully confirmed by Supabase: ${error.message}. Check the saved documents before retrying.`)}
    finally{setSaving(false)}
  };
  const reverseStatus=async i=>{if(saving||statusIndex<0||!config.statuses)return;
    const current=rows[i];if(!current)return;
    const position=config.statuses.indexOf(current[statusIndex]);
    if(position<=0)return;
    const links=readStored('dfab-workflow-links-v1',[]);
    if(links.some(link=>link.from===title&&String(link.reference)===String(current[0]))){alert('This document has a linked next-stage record. It cannot move back until that connection is resolved.');return}
    const previous=title==='Customer Payments'?config.statuses[0]:
      current[statusIndex]==='Rejected'?config.statuses.find(status=>canRejectProductionDocument(title,status)):config.statuses[position-1];
    if(!previous)return;
    if(!await confirm(`Move ${current[0]} back from ${current[statusIndex]} to ${previous}?`))return;
    const updated=rows.map((row,index)=>index===i?row.map((value,col)=>col===statusIndex?previous:value):row);
    await persist(updated);
  };
  const openCreate=()=>{
    const dates=Object.fromEntries(config.fields.filter(f=>fieldType(f)==='date'&&
      !header.some(field=>field.key===f&&field.key!=='Date')).map(f=>[f,todayISO()]));
    setEditing(-1);
    setForm(reference?{...dates,...referenceDefaults[title],Date:todayISO(),Series:reference.series[0]}:dates);
    setAttachments({});
    setFetchedFrom(null);
    setSection('Details');
    setFormError('');
    setEditor(true);
  };
  const openEdit=row=>{
    const details=detailsFromRow(config.columns,row);
    const data={...details?.header};
    config.columns.forEach((key,index)=>data[key]=fieldType(key)==='date'?isoDate(row[index]):row[index]??'');
    setEditing(rows.indexOf(row));
    setForm(data);
    setAttachments(details?.files||{});
    setFetchedFrom(details?.fetchedFrom||null);
    setSection('Details');
    setFormError('');
    setEditor(true);
  };
  const updateFormField=(field,value)=>setForm(current=>{const fetched=referenceAutofill(field==='Invoice'&&title==='Vendor Payments'?'Purchase Invoice':field,value);const allowed=new Set(config.fields);const merged={...current,[field]:value};for(const [key,item] of Object.entries(fetched)){if(allowed.has(key)&&!actualEntryFields[title]?.includes(key)&&(!merged[key]||key===field))merged[key]=item}
    if(imantraTransactions[title]){
      const sourceTitle=imantraReferenceSource[field];
      if(sourceTitle){const source=lookup(sourceTitle,field,value);if(source)for(const [key,item] of Object.entries(source)){if(allowed.has(key)&&key!==field&&!actualEntryFields[title]?.includes(key)&&!merged[key])merged[key]=item}}
    }
    return merged});
  const saveRecord=async()=>{
    if(saving||reading||!permitted(editing>=0?'edit':'create'))return;
    const extraError=header.find(field=>!field.inSummary&&form[field.key]&&(
      (field.type==='date'&&!isoDate(form[field.key]))||
      (field.type==='number'&&(!Number.isFinite(Number(form[field.key]))||Number(form[field.key])<0))
    ));
    const error=validateFields(config.fields,form)||validateImantraDocument(title,form,lookup)
      ||validateConnectedRecord(title,form,lookup,rows,config.columns,rows[editing]?.[0])||(extraError?`Enter a valid ${extraError.label}.`:'');
    if(error){
      const index=extraError&&error===`Enter a valid ${extraError.label}.`
        ? header.indexOf(extraError)
        : header.findIndex(field=>error.startsWith(`${field.key} `)||error.startsWith(`Enter a valid ${field.key.toLowerCase()}.`));
      setSection(index>=12?'Additional details':'Details');
      setFormError(error);
      return;
    }
    if(rows.some((r,i)=>i!==editing&&String(r[0]).toLowerCase()===String(form[config.columns[0]]).trim().toLowerCase())){setSection('Details');setFormError('Reference already exists.');return}
    const row=config.columns.map(c=>form[c]??((/status|stage|decision/i.test(c)&&config.statuses)?config.statuses[0]:'-'));
    if(reference||fetchedFrom){
      const extra=Object.fromEntries(header.filter(field=>!field.inSummary&&form[field.key]!==undefined).map(field=>[field.key,form[field.key]]));
      const files=Object.fromEntries(Object.entries(attachments).filter(([,file])=>file));
      const provenance=fetchedFrom&&(!fetchedFrom.field||String(form[fetchedFrom.field]??'').trim().toLowerCase()===String(fetchedFrom.number).trim().toLowerCase())
        ?fetchedFrom:undefined;
      row.push({version:1,header:extra,files,...(provenance?{fetchedFrom:provenance}:{})});
    }
    const next=editing>=0?rows.map((r,i)=>i===editing?row:r):[row,...rows];
    setFormError('');
    if(await persist(next,setFormError)){setEditor(false);setForm({});setEditing(-1)}
  };
  const remove=async i=>{
    if(saving||!await confirm('Delete this record?'))return;
    const linked=readStored('dfab-workflow-links-v1',[]).some(link=>link.from===title&&String(link.reference)===String(rows[i]?.[0]));
    if(linked){alert('This record has linked downstream documents and cannot be deleted here.');return}
    await persist(rows.filter((_,idx)=>idx!==i));
  };
  const recordField=(field)=>{
    const type=fieldType(field);
    const options=/status|stage|decision/i.test(field)?config.statuses:undefined;
    return <label key={field}>
      <span className="transaction-required">{field}</span>
      {options?.length
        ? <select required value={form[field]||options[0]} onChange={event=>updateFormField(field,event.target.value)}>
            {options.map(status=><option key={status}>{status}</option>)}
          </select>
        : <DatabaseSuggestInput required label={field==='Invoice'&&title==='Vendor Payments'?'Purchase Invoice':field}
            disableSuggestions={Boolean(imantraTransactions[title]&&field===config.fields[0])}
            type={type} min={type==='number'&&field!=='Quantity Change'?0:undefined} step={type==='number'?'any':undefined}
            value={form[field]??''} onChange={event=>type==='date'?setForm(current=>({...current,[field]:event.target.value})):updateFormField(field,event.target.value)}/>}
    </label>;
  };
  const documentId=remainingFields.find(field=>field===config.columns[0]);
  const sourceModules={
    'Enquiry':'Sales Enquiries','Quotation No':'Sales Quotations','SO No':'Sales Orders','PO No':'Purchase Orders',
    'WO No':'Work Order','GRN No':'GRN','Output No':'Production Output','BOM No':'Production BOM',
    'Issue DC':'Outsource Issue DC','Inward No':'Job Work Inward','Work Order':'Work Order'
  };
  const linkedSources=editor?Object.entries(form).flatMap(([field,value])=>{
    if(field===config.columns[0]||!value)return [];
    const from=field==='Invoice'?(title==='Vendor Payments'?'Purchase':'Sales Invoice'):(imantraReferenceSource[field]||sourceModules[field]);
    if(!from||!canAdminAccess(access,from,'view'))return [];
    const sourceField=field==='Invoice'?'Invoice No':field==='Work Order'?'WO No':field==='Issue DC'?'DC No':field;
    const found=lookup(from,sourceField,value);
    return found?[{field,value,from,found}]:[];
  }):[];
  if(editor)return <TransactionEditor
    title={`${editing>=0?'Edit':'Create'} ${shortLabel(title)}`}
    reference={editing>=0?rows[editing]?.[0]:undefined}
    busy={saving||reading} error={formError} onBack={()=>setEditor(false)}
    sections={sections} active={section} onSectionChange={setSection}
    fetch={<ReferenceFetch title={title} getRecords={module=>canAdminAccess(access,module,'view')?
      getReferenceRecords(module).filter(record=>title!=='Customer Payments'||record.fields.Status==='APPROVED'):[]} onFetch={fetchIntoForm} disabled={saving}/>}
    actions={<button type="button" className="action-pill blue" onClick={saveRecord} disabled={saving||reading||!permitted(editing>=0?'edit':'create')}><Save size={15}/> {saving?'Saving…':'Save'}</button>}>
    <div className="erp-detailed-form">
      <TransactionValues label="Workflow summary" values={[
        ['Status',editing>=0?rows[editing]?.[statusIndex]:config.statuses?.[0]],
        ['Next step',config.next],
        ['Fetched from',fetchedFrom&&(!fetchedFrom.field||String(form[fetchedFrom.field]??'').trim().toLowerCase()===fetchedFrom.number.trim().toLowerCase())&&canAdminAccess(access,fetchedFrom.module,'view')?`${fetchedFrom.module} · ${fetchedFrom.number}`:undefined]
      ]}/>
      {sections.filter(name=>name!=='Attachments').map((name,index)=><section key={name} className="erp-field-section reference-panel" hidden={section!==name}>
        <h2 className="transaction-section-heading">{name==='Details'?'Document details':name}</h2>
        <div className="modal-grid erp-field-grid">
          {name==='Details'&&documentId&&recordField(documentId)}
          {header.slice(index*12,index===0?12:undefined).map(field=>
            <ReferenceField key={field.label} field={field} value={form[field.key]} Suggest={DatabaseSuggestInput} module={title}
              onChange={field.inSummary?updateFormField:(key,value)=>setForm(current=>({...current,[key]:value}))}/>
          )}
          {name==='Details'&&remainingFields.filter(field=>field!==documentId).map(recordField)}
        </div>
      </section>)}
      {section==='Attachments'&&<ReferenceAttachments labels={reference.files} files={attachments}
        onChange={updateAttachments} disabled={reading||saving} onReading={setReading}/>}
      {linkedSources.length>0&&<section className="erp-form-source-section" aria-label="Connected source documents">
        <div className="erp-form-source-header"><GitBranch size={16}/><b>Linked documents</b></div>
        {linkedSources.map(({field,value,from,found})=><div className="erp-linked-document" key={field}>
          <h3>{from} · {value}</h3>
          <TransactionValues label={field} values={Object.entries(found).filter(([name])=>name!==field)}/>
        </div>)}
      </section>}
    </div>
  </TransactionEditor>;
  const isReport=!!config.readOnly;
  return <main className="content master-page page-shell sap-object-page"><div className="page-title-row sap-object-header"><div><span className="sap-object-eyebrow">ENTERPRISE TRANSACTION</span><h1>{title}</h1>{config.description&&<div className="page-subtitle">{config.description}</div>}</div><div className="action-pills">{isReport&&<button className="action-pill green" onClick={()=>downloadCsv(`${title}.csv`,config.columns,filtered.map(row=>row.slice(0,config.columns.length)))}><FileSpreadsheet size={15}/> Export CSV</button>}{config.next&&<button className="action-pill green" onClick={()=>goToPage(config.next)}>Next: {config.next} <ArrowRight size={15}/></button>}{!isReport&&<button className="action-pill green" onClick={()=>downloadCsv(`${title}.csv`,config.columns,filtered.map(row=>row.slice(0,config.columns.length)))}><FileSpreadsheet size={15}/> Export CSV</button>}{!isReport&&<button className="primary-pill" onClick={openCreate} disabled={saving||!permitted('create')}><Plus size={17}/> Create {shortLabel(title)}</button>}</div></div><div className="divider"/>
    <section className="sap-lifecycle-strip"><div><small>Total records</small><b>{visibleRegisterRows.length.toLocaleString('en-IN')}</b></div><div><small>Visible results</small><b>{filtered.length.toLocaleString('en-IN')}</b></div><div><small>Process status</small><b>{config.next?`Connected → ${config.next}`:isReport?'Reporting':'Standalone'}</b></div><div><small>Persistence</small><b>Supabase Cloud</b></div></section>
    {config.statuses&&<div className="mini-status-row">{config.statuses.slice(0,6).map((s,i)=><div className={`mini-status ${['tone-blue','tone-green','tone-yellow','tone-navy','tone-red','tone-teal'][i%6]}`} key={s}><span>{s}</span><b>{visibleRegisterRows.filter(r=>r[statusIndex]===s).length}</b></div>)}</div>}
    <section className="card master-card"><div className="master-toolbar"><div className="workflow-toolbar-left">{config.next&&<span className="workflow-hint">Connected flow → <b>{config.next}</b></span>}{isReport&&<span className="workflow-hint">Report preview · <b>{displayDate(todayISO())}</b></span>}</div><div className="master-search"><input aria-label={`Search ${title}`} placeholder={`Search ${title}...`} value={search} onChange={e=>setSearch(e.target.value)}/><button title="Search records" onClick={e=>e.currentTarget.previousElementSibling?.focus()}><Search size={18}/></button></div></div><div className="table-wrap"><table><thead><tr><th>#</th>{config.columns.map(c=><th key={c}>{c}</th>)}{!isReport&&<th>Action</th>}</tr></thead><tbody>{filtered.length?filtered.map((r,ri)=><tr key={`${r[0]}-${ri}`}><td>{ri+1}</td>{config.columns.map((c,ci)=><td key={c}>{ci===0?<button className="link-button" disabled={!permitted('edit')} onClick={()=>openEdit(r)}>{r[ci]}</button>:(ci===statusIndex?<span className={`status-pill ${String(r[ci]).toLowerCase().includes('reject')||String(r[ci]).toLowerCase().includes('fail')?'rejected':'approved'}`}>{r[ci]}</span>:r[ci])}</td>)}{!isReport&&<td><div className="row-actions"><button title="Edit" disabled={!permitted('edit')} onClick={()=>openEdit(r)}><PencilLine size={15}/></button>{statusIndex>=0&&config.statuses&&<><button type="button" title="Move status back" aria-label={`Move ${r[0]} status back`} disabled={saving||!permitted('approve')||config.statuses.indexOf(r[statusIndex])<=0} onClick={()=>reverseStatus(rows.indexOf(r))}><ArrowLeft size={15}/></button><button title="Advance status" disabled={saving||!permitted('approve')||!nextProductionStatus(config.statuses,r[statusIndex])||(title==='Customer Payments'&&r[statusIndex]!=='Pending')} onClick={()=>advance(rows.indexOf(r))}><ArrowRight size={15}/></button>{canRejectProductionDocument(title,r[statusIndex])&&<button type="button" title="Reject document" aria-label={`Reject ${r[0]}`} disabled={saving||!permitted('approve')} onClick={()=>rejectRecord(rows.indexOf(r))}><XCircle size={15}/></button>}</>}{config.next&&<button title={`Create ${config.next}`} disabled={saving||!canAdminAccess(access,config.next,'create')} onClick={()=>forwardRecord(r)}><Send size={15}/></button>}<button title="Delete" disabled={saving||!permitted('delete')} onClick={()=>remove(rows.indexOf(r))}><Trash2 size={15}/></button></div></td>}</tr>):<tr><td colSpan={config.columns.length+2} className="empty-cell">No records available</td></tr>}</tbody></table></div></section>
  </main>;
}

function getGenericConfig(title){
  const report=/Report|Register|Ledger|List$|History|Tracker|Receivables|Payables|Headerwise|Pending|Created & Closed|User Wise/.test(title);
  if(report&&/Stock|Rack/.test(title))return {columns:['Product Code','Product','Group','UOM','Opening','Inward','Outward','Closing'],fields:[],readOnly:true,description:'Stock balances with product, group and movement details.'};
  if(report&&/Purchase|GRN|Payable|Vendor|Inward QC/.test(title))return {columns:['Reference','Vendor','Document Date','Item / Description','Amount / Qty','Status'],fields:[],readOnly:true,description:'Purchase and vendor control report.'};
  if(report&&/Sales|Enquiry|Quotation|Credit|Proforma|Receivable|DC /.test(title))return {columns:['Reference','Customer','Document Date','Product / Description','Amount / Qty','Status'],fields:[],readOnly:true,description:'Sales, dispatch and collection control report.'};
  if(report&&/Work Order|Outsource|Production|Rejection|Jobwork/.test(title))return {columns:['Reference','Work Order / Vendor','Date','Product / Process','Qty','Status'],fields:[],readOnly:true,description:'Production and job-work execution report.'};
  if(report)return {columns:['Reference','Description','Date','Owner','Value','Status'],fields:[],readOnly:true,description:'Operational report with search and Excel export.'};
  if(title==='Settings')return {columns:['Setting','Value','Updated By','Status'],fields:['Setting','Value','Updated By']};
  if(title==='Change Password')return {columns:['User','Last Changed','Security','Status'],fields:['User','Last Changed','Security']};
  return {columns:['Reference','Description','Date','Status'],fields:['Reference','Description','Date'],statuses:['Draft','Approval Pending','Approved','Closed']};
}

function createDefaultRows(){return [];}

function DatabaseBackupPage({access}){
  const [message,setMessage]=useState('');const [restoreFile,setRestoreFile]=useState(null);
  const generate=async()=>{if(!canAdminAccess(access,'Database Backup','export'))return;try{await flushCloudWrites()}catch(error){setMessage(`Backup could not be verified: ${error.message}`);return}const records=exportCloudSnapshot();const data={schemaVersion:2,createdAt:new Date().toISOString(),company:'DFAB Stainless Systems Pvt Ltd',source:'supabase',records};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`dfab-supabase-backup-${todayISO()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setMessage(`Backup exported: ${Object.keys(records).length} cloud data sections.`)};
  const restore=async event=>{if(!access?.is_admin)return;const file=event.target.files?.[0];if(!file)return;if(file.size>20*1024*1024){setMessage('Restore failed: backup exceeds 20 MB.');return}try{const parsed=JSON.parse(await file.text());const entries=validateBackup(parsed);if(!await confirm(`Restore ${entries.length} data sections to Supabase? Matching sections will be replaced.`))return;setMessage('Saving backup to Supabase…');await restoreCloudSectionsConfirmed(entries);setMessage(`${entries.length} data sections saved to Supabase successfully.`)}catch(error){setMessage(`Restore failed: ${error.message}`)}};
  return <main className="content page-shell"><h1>Database Backup</h1><div className="divider"/><p className="data-notice">Backups are generated from the Supabase-backed ERP workspace. Browser local storage is not used for ERP records.</p><div className="home-lower"><section className="card guide-card"><Database size={28}/><h2>Export cloud records</h2><p>Download the current ERP state as JSON. Authentication tokens are never included.</p><button className="action-pill blue" disabled={!canAdminAccess(access,'Database Backup','export')} onClick={generate}><Database size={15}/> Generate Backup</button></section><section className="card guide-card"><Upload size={28}/><h2>Restore cloud records</h2><p>Import a valid DFAB backup into Supabase after confirmation.</p><PremiumUploadField label="Restore backup JSON" compact disabled={!access?.is_admin} value={restoreFile} accept=".json" maxBytes={20*1024*1024} hint="JSON backup · Up to 20 MB · Confirmation required" onSelect={async file=>{setMessage('');setRestoreFile(file);if(file)await restore({target:{files:[file]}})}}/></section></div>{message&&<p className="data-notice" role="status">{message}</p>}</main>;
}

const shortLabel=t=>t.replace(/ Master$/,'').replace(/ Register$/,'');

class AppErrorBoundary extends React.Component {
  constructor(props){super(props);this.state={error:null};}
  static getDerivedStateFromError(error){return {error};}
  componentDidCatch(error,info){console.error('DFAB ERP render error',error,info);}
  render(){
    if(!this.state.error)return this.props.children;
    return <div className="erp-fatal-shell"><section className="erp-fatal-card"><AlertTriangle size={34}/><h1>ERP workspace could not render</h1><p>{this.state.error?.message||'Unexpected frontend error.'}</p><div className="erp-fatal-actions"><button className="action-pill blue" onClick={()=>window.location.reload()}><RefreshCw size={16}/> Reload</button><button className="action-pill gray" onClick={()=>{localStorage.removeItem('dfab-erp-supabase-session');window.location.reload()}}><LogOut size={16}/> Return to login</button></div></section></div>;
  }
}

createRoot(document.getElementById('root')).render(<AppErrorBoundary><App/></AppErrorBoundary>);
