// Read-only extraction of text from SillyTavern's saved Prompt Itemization.
export function preparedSource(items,chat){
 if(!Array.isArray(items)||!Array.isArray(chat))throw Error('Prompt Itemization unavailable.');
 let index=-1;
 for(let i=chat.length-1;i>=0;i--){const m=chat[i];if(m&&!m.is_user&&!m.is_system&&typeof m.mes==='string'&&m.mes.trim()){index=i;break;}}
 if(index<0)throw Error('No assistant reply with a saved prompt.');
 const matches=items.filter(x=>Number(x?.mesId)===index&&x?.rawPrompt);
 if(matches.length!==1)throw Error('No unique saved Prompt Itemization for the latest assistant reply. Generate a normal reply first or select Recap mode.');
 const item=matches[0],raw=item.rawPrompt;
 let omitted=0,parts=[];
 if(typeof raw==='string')parts.push(raw);
 else if(Array.isArray(raw)){
  for(const m of raw){
   const role=['system','user','assistant','developer','tool'].includes(m?.role)?m.role:'unknown';
   let body='';
   if(typeof m?.content==='string')body=m.content;
   else if(Array.isArray(m?.content)){
    body=m.content.map(p=>{if(p?.type==='text'&&typeof p.text==='string')return p.text;omitted++;return '';}).filter(Boolean).join('\n');
   }else if(m?.content!=null)omitted++;
   if(m?.tool_calls||m?.function_call)omitted++;
   if(body.trim())parts.push(`[SAVED PROMPT MESSAGE | ${role}]\n${body}`);
  }
 }else throw Error('Unsupported saved prompt format.');
 const text=parts.join('\n\n').trim();
 if(!text)throw Error('Saved prompt has no readable text.');
 return {index,text,omitted,preset:String(item.presetName??''),tokenizer:String(item.tokenizer??'')};
}
