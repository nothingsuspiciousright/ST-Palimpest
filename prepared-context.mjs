// Read-only extraction of text from SillyTavern's saved Prompt Itemization.
export function preparedSource(items,chat){
 if(!Array.isArray(items)||!Array.isArray(chat))throw Error('Prompt Itemization unavailable.');
 let index=-1;
 for(let i=chat.length-1;i>=0;i--){const m=chat[i];if(m&&!m.is_user&&!m.is_system&&typeof m.mes==='string'&&m.mes.trim()){index=i;break;}}
 if(index<0)throw Error('No assistant reply with a saved prompt.');
 const matches=items.filter(x=>Number(x?.mesId)===index&&x?.rawPrompt);
 if(matches.length!==1)throw Error('No unique saved Prompt Itemization for the latest assistant reply. Generate a normal reply first or select Recap mode.');
 const item=matches[0],raw=item.rawPrompt;
 let omitted=0,labelsOmitted=0,inlineImagesOmitted=0,parts=[];
 const clean=text=>String(text).replace(/data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=_-]+/gi,()=>{inlineImagesOmitted++;return '[image omitted]';});
 if(typeof raw==='string')parts.push(clean(raw));
 else if(Array.isArray(raw)){
  for(const m of raw){
   const role=['system','user','assistant','developer','tool'].includes(m?.role)?m.role:'unknown';
   let body='';
   if(typeof m?.content==='string')body=clean(m.content);
   else if(Array.isArray(m?.content)){
    const blocks=m.content;
    body=blocks.map((p,i)=>{
     if(p?.type==='text'&&typeof p.text==='string'){
      // Picture Prompt appends a standalone newline-prefixed label immediately before its image.
      // Never remove the first text block: it may be the actual character or persona description.
      const next=blocks[i+1];
      if(i>0&&next?.type==='image_url'&&/^\n[^\r\n]+$/.test(p.text)&&Object.keys(p).every(k=>k==='type'||k==='text')){labelsOmitted++;return '';}
      return clean(p.text);
     }
     omitted++;return '';
    }).filter(Boolean).join('\n');
   }else if(m?.content!=null)omitted++;
   if(m?.tool_calls||m?.function_call)omitted++;
   if(body.trim())parts.push(`[SAVED PROMPT MESSAGE | ${role}]\n${body}`);
  }
 }else throw Error('Unsupported saved prompt format.');
 const text=parts.join('\n\n').trim();
 if(!text)throw Error('Saved prompt has no readable text.');
 return {index,text,omitted,labelsOmitted,inlineImagesOmitted,preset:String(item.presetName??''),tokenizer:String(item.tokenizer??'')};
}
