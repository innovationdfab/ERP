/** Use only report pages implemented in the application, not demo report rows. */
export function defaultReportSettings(definitions,groups){
 const groupByPage=new Map();
 for(const group of groups||[])for(const child of group.children||[]){const page=Array.isArray(child)?child[0]:child.page||child.label;groupByPage.set(page,group.label);}
 return Object.keys(definitions||{}).map((name,index)=>({code:`RPT-${name.toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/^-|-$/g,'')}`,name,module:groupByPage.get(name)||'Reports',export:'CSV',sequence:String(index+1),status:'ACTIVE',reportKey:name}));
}
export function mergeReportSettings(defaults,saved){
 const existing=Array.isArray(saved)?saved:[],used=new Set();
 const rows=defaults.map(base=>{
  const index=existing.findIndex((row,i)=>!used.has(i)&&row&&[row.reportKey,row.name,row.code].some(value=>value===base.reportKey||value===base.code));
  if(index<0)return base;
  used.add(index);return {...base,...existing[index],reportKey:base.reportKey};
 });
 return [...rows,...existing.filter((row,index)=>row&&!used.has(index))];
}
export const canonicalErpPage=name=>({'Goods Receipt Note':'GRN','Work Orders':'Work Order','Report':'Reports','Purchase Order':'Purchase Orders'})[name]||name;
