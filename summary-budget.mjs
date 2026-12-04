// Source-aware, bounded summary preparation. No network calls or chat mutations.
export function cleanText(text){return String(text??'').replace(/\u2800/gu,' ');}

export function storyEntry(m,i){
 if(!m||m.is_system||typeof m.mes!=='string'||!m.mes.trim())return null;
 if(Array.isArray(m.swipes)&&m.swipes[m.swipe_id??0]!==m.mes)throw Error('Selected swipe mismatch at message '+(i+1)+'. No request sent.');
 const raw=m.mes;
 const matches=[...raw.matchAll(/<en\s*>\s*<details\b[^>]*>\s*<summary\s*>\s*recap\s*<\/summary\s*>([\s\S]*?)<\/details\s*>\s*<\/en\s*>/giu)];
 const useRecap=!m.is_user&&matches.length===1&&matches[0][1].trim()&&!/<\/?(?:en|details|summary)\b/iu.test(matches[0][1]);
 return {index:i,kind:m.is_user?'user':useRecap?'recap':'original',text:`[MESSAGE ${i+1} | ${m.is_user?'USER':useRecap?'RECAP':'STORY (no valid recap)'} | ${String(m.name||'').replace(/[\r\n]/gu,' ')}]\n${cleanText(useRecap?matches[0][1]:raw).trim()}`};
}

export function prefixSignature(chat,end,hash){return String(end)+':'+hash(JSON.stringify(chat.slice(0,end).map(m=>[!!m?.is_user,!!m?.is_system,m?.name??'',m?.swipe_id??null,m?.mes??''])));}

export function resumeBoundary(chat,coverage,hash){return coverage?.reviewed===true&&Number.isSafeInteger(coverage.end)&&coverage.end>=0&&coverage.end<=chat.length&&coverage.signature===prefixSignature(chat,coverage.end,hash)?coverage.end:0;}

export function validateLimit(context,output){if(!Number.isSafeInteger(context)||context<4096||context>2000000||!Number.isSafeInteger(output)||output<1||output>=context)throw Error('Invalid summary context/output limits. Set a larger context or smaller response.');return Math.floor(context*.9)-output-128;}

export async function measureMessages(messages,count){let measured=0,method='ST text tokenizer + safety margin';for(const m of messages){const t=String(m.content??'');let n;try{n=await count(t);}catch{}if(!Number.isSafeInteger(n)||n<0||(!n&&t)){n=0;for(const ch of t){const cp=ch.codePointAt(0);n+=cp<128?1:cp<2048?2:cp<65536?3:4;}method='UTF-8 byte upper estimate (tokenizer unavailable)';}measured+=n+8;}return {tokens:measured,method};}

export async function fitHistory(entries,makeMessages,context,output,count){
 const budget=validateLimit(context,output);if(!entries.length)throw Error('No new story messages to summarize.');
 const base=await measureMessages(makeMessages([]),count);if(base.tokens>budget)throw Error('Summary prompt and reference memory exceed input budget. No request sent.');
 let lo=0,hi=entries.length,best=null;
 while(lo<=hi){const n=Math.floor((lo+hi)/2),messages=makeMessages(entries.slice(0,n)),m=await measureMessages(messages,count);if(m.tokens<=budget){best={count:n,messages,...m,budget};lo=n+1;}else hi=n-1;}
 if(!best?.count)throw Error('Even one complete story message exceeds input budget. No request sent.');
 return best;
}
