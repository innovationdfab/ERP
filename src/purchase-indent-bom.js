/** Build raw-material indent lines from an approved ERP production BOM.
 * Finished goods must never be copied directly into a procurement indent.
 */
const clean = value => String(value ?? '').trim();
const same = (a,b) => clean(a).toLowerCase() === clean(b).toLowerCase();
const usable = status => ['APPROVED','ACTIVE','RELEASED'].includes(clean(status).toUpperCase());
export function explodePurchaseIndent(sourceLines,bomRows,bomDetails,productRows=[]){
 const indentLines=[],unmatched=[];
 for(const finished of sourceLines){
  const product=productRows.find(row=>Array.isArray(row)&&(same(row[0],finished.code)||same(row[1],finished.description)));
  const match=(bomRows||[]).filter(row=>Array.isArray(row)&&usable(row[5])&&(
    [finished.code,finished.description,product?.[0],product?.[1]].some(value=>value&&(same(row[1],value)||same(bomDetails?.[row[0]]?.form?.product,value)))
  )).at(-1);
  const entry=match&&bomDetails?.[match[0]],components=entry?.lines||[];
  if(!match||!components.length){unmatched.push(finished);continue;}
  const baseQty=Number(entry?.form?.qty||match[3]||1);
  if(!Number.isFinite(baseQty)||baseQty<=0)throw new Error(`BOM ${match[0]} has an invalid finished-goods base quantity.`);
  const ordered=Number(finished.quantity);
  if(!Number.isFinite(ordered)||ordered<=0)throw new Error('A source item has an invalid quantity.');
  for(const component of components){
   const code=clean(component.code),description=clean(component.description),perBom=Number(component.qty);
   if(!(code||description)||!Number.isFinite(perBom)||perBom<=0)throw new Error(`BOM ${match[0]} has an incomplete raw-material line. Correct the BOM before raising an indent.`);
   if((code&&same(code,finished.code))||(description&&same(description,finished.description)))throw new Error(`BOM ${match[0]} contains the finished item itself. Correct the raw-material list.`);
   const master=productRows.find(row=>Array.isArray(row)&&((code&&same(row[0],code))||(description&&same(row[1],description))));
   if(master&&/FINISHED GOOD/i.test(clean(master[2])))throw new Error(`BOM ${match[0]} contains a finished-good component (${code||description}). Select raw material instead.`);
   const scrap=Number(component.scrapPercent??component.scrap_pct??component.scrap??entry?.form?.scrapPercent??entry?.form?.scrap_pct??0);
   if(!Number.isFinite(scrap)||scrap<0||scrap>100)throw new Error(`BOM ${match[0]} has an invalid scrap percentage for ${code||description}.`);
   indentLines.push({id:crypto.randomUUID(),code,description,quantity:String(perBom*ordered/baseQty*(1+scrap/100)),uom:clean(component.uom)||clean(master?.[4])||'NOS',rate:clean(component.rate)||'0',discount:'0',cgst:'0',sgst:'0',igst:'0',hsn:'',group:'Raw Material',type:'Raw Material',remarks:`BOM ${match[0]} · ${finished.code||finished.description}`});
  }
 }
 return {lines:indentLines,unmatched};
}
