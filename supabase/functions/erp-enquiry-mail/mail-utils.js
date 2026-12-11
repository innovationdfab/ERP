export const mailId=value=>/^\d{1,25}$/.test(String(value||''))?String(value):'';
// Zoho uses 19-digit IDs. Preserve integer tokens before JSON.parse rounds them.
export function parseZohoJson(text){return JSON.parse(text.replace(/"(?:\\.|[^"\\])*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g,token=>/^-?\d{16,}$/.test(token)?`"${token}"`:token));}
const decode=text=>text.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(original,entity)=>{const named={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '};if(entity[0]!=='#')return named[entity.toLowerCase()]||original;const n=entity[1].toLowerCase()==='x'?parseInt(entity.slice(2),16):Number(entity.slice(1));return n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):'';});
// Never send executable HTML to the client or load remote resources/tracking pixels.
export function mailPlainText(html,max=24000){return decode(String(html||'').slice(0,500000).replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|head|iframe|object|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'').replace(/<br\b[^>]*>|<\/(?:div|p|li|tr|h[1-6]|blockquote)>/gi,'\n').replace(/<\/(?:td|th)>/gi,' | ').replace(/<[^>]*>/g,'')).replace(/\r/g,'').replace(/\n{3,}/g,'\n\n').trim().slice(0,max);}
export function normalizeMail(row,account,folder){
 const id=mailId(row?.messageId);if(!id||mailId(row.folderId)!==folder)return null;
 return {id,key:`zoho:${account}:${id}`,sender:mailPlainText(row.sender,200),from:mailPlainText(row.fromAddress,200),subject:mailPlainText(row.subject,240)||'(No subject)',received:String(row.receivedTime||row.sentDateInGMT||''),summary:mailPlainText(row.summary,500),hasAttachment:['1','true'].includes(String(row.hasAttachment).toLowerCase())};
}
