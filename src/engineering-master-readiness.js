// Validate engineering masters before approval, without inventing manufacturing data.
const text=value=>String(value??'').trim();
const finiteNonnegative=value=>text(value)!==''&&Number.isFinite(Number(value))&&Number(value)>=0;
const positive=value=>finiteNonnegative(value)&&Number(value)>0;
const same=(a,b)=>text(a).toUpperCase()===text(b).toUpperCase();
export function routeOperationsIssue(lines){
 if(!Array.isArray(lines)||!lines.length)return 'Add at least one verified route operation before approval.';
 for(const [i,line] of lines.entries()){
  if(!text(line?.process))return `Operation ${i+1}: enter the actual process name.`;
  if(!finiteNonnegative(line.setup)||!finiteNonnegative(line.cycle))return `Operation ${i+1}: enter valid non-negative setup and cycle times.`;
 }
 return '';
}
// Require complete engineering information on new submissions/approvals only.
// Existing approved legacy operation loading keeps its established compatibility rules.
export function routeApprovalIssue(lines){
 const issue=routeOperationsIssue(lines);if(issue)return issue;
 for(const [i,line] of lines.entries())if(!text(line.workCenter))return `Operation ${i+1}: enter the actual work centre.`;
 return '';
}
export function bomMasterIssue(form,lines,products){
 if(!positive(form?.qty))return 'BOM quantity must be greater than zero.';
 if(!Array.isArray(lines)||!lines.length)return 'Add verified raw-material components before approval.';
 const finished=products.find(row=>same(row[0],form.product)||same(row[1],form.product));
 for(const [i,line] of lines.entries()){
  const material=products.find(row=>same(row[0],line?.code)&&text(line?.code));
  if(!material)return `BOM line ${i+1}: select an existing raw-material product code.`;
  if((finished&&same(material[0],finished[0]))||same(material[0],form.product)||same(material[1],form.product))return `BOM line ${i+1}: the finished product cannot be its own raw material.`;
  if(!same(material[2],'RAW MATERIAL'))return `BOM line ${i+1}: ${material[0]} must be classified as RAW MATERIAL.`;
  if(!positive(line.qty)||!text(line.uom))return `BOM line ${i+1}: enter a positive quantity and UOM.`;
  const scrap=text(line.scrapPercent??line.scrap_pct??line.scrap??0);
  if(scrap&&(!finiteNonnegative(scrap)||Number(scrap)>100))return `BOM line ${i+1}: scrap must be between 0 and 100 percent.`;
 }
 return '';
}
