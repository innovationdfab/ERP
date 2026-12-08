/** Reservations are tracked separately per downstream stage, never combined across stages. */
export function sourceReservationRows(source,documents){
 const children=(documents||[]).filter(d=>d.source?.module===source.module&&d.source?.number===source.number&&d.status!=='REJECTED');
 const modules=[...new Set(children.map(child=>child.module))];
 return (source.lines||[]).flatMap(line=>(modules.length?modules:['—']).map(module=>{
  const linked=children.filter(child=>child.module===module);
  const sum=docs=>docs.reduce((acc,doc)=>acc+(doc.lines||[]).filter(row=>row.sourceLineId===line.id).reduce((n,row)=>n+Number(row.quantity||0),0),0);
  const reserved=sum(linked);
  const consumed=sum(linked.filter(d=>!['DRAFT','APPROVAL PENDING'].includes(d.status)));
  const ordered=Number(line.quantity||0);
  return {lineId:line.id,label:line.code||line.description,stage:module,ordered,reserved,consumed,available:Math.max(0,ordered-reserved)};
 }));
}
