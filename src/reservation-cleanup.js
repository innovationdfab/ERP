/** Find only saved non-rejected drafts whose referenced source record is absent. */
export function orphanedDrafts(snapshot){
 const found=[];
 for(const [key,collection] of Object.entries(snapshot)){
  if(!key.startsWith('dfab-process-')||key==='dfab-process-payments'||!collection||Array.isArray(collection)||typeof collection!=='object')continue;
  for(const doc of Object.values(collection)){
   if(!doc||!['DRAFT','APPROVAL PENDING'].includes(doc.status)||!doc.source?.module||!doc.source?.number)continue;
   const source=snapshot[`dfab-process-${doc.source.module}`]?.[doc.source.number];
   if(!source)found.push(doc);
  }
 }
 return found;
}
