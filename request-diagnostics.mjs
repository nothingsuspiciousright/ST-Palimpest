// Classify errors without displaying provider text, chat excerpts or credentials.
export function requestFailure(error){
 const parts=[];let e=error;
 for(let i=0;e&&i<5;i++,e=e.cause){for(const k of ['message','code','type','status','statusCode'])if(typeof e[k]==='string'||typeof e[k]==='number')parts.push(String(e[k]).slice(0,2000));if(typeof e==='string')parts.push(e.slice(0,2000));}
 const t=parts.join(' ');
 const http=t.match(/(?:HTTP\s*|response status\s*|status(?: code)?[:= ]+)\s*(\d{3})\b/i)?.[1]??parts.find(x=>/^[45]\d\d$/.test(x));
 const prefix=http?'HTTP '+http+' · ':'';
 if(/content[_ -]?filter|safety|blocked[_ -]?content|moderation|policy violation/i.test(t))return prefix+'Provider reported a content or safety restriction.';
 if(/context[_ -]?(?:length|size|window)|context limit|too many tokens|maximum context|exceeds.{0,60}context/i.test(t))return prefix+'Provider reported a context limit.';
 if(/max(?:imum)?[_ -]?(?:output|completion)[_ -]?tokens|max_tokens|response length/i.test(t))return prefix+'Provider reported an output token limit or invalid output setting.';
 if(http==='401'||http==='403'||/unauthorized|invalid api key|authentication/i.test(t))return prefix+'Authentication or access refused.';
 if(http==='429'||/quota|rate limit|resource_exhausted/i.test(t))return prefix+'Quota or rate limit reported.';
 if(http==='400')return prefix+'Provider rejected request parameters or content (specific reason unavailable).';
 if(http==='413')return prefix+'Request body too large.';
 if(http==='404')return prefix+'Endpoint or model not found.';
 if(http&&Number(http)>=500)return prefix+'Server or upstream error.';
 if(/failed to fetch|networkerror|network error|timeout|timed out/i.test(t))return prefix+'Network or timeout error.';
 if(/no summary text returned|empty response/i.test(t))return prefix+'No summary text returned.';
 if(/Text-only summary guard/.test(t))return 'Local text-only guard refused the request.';
 if(/Micro-preset missing|API key unavailable|Select a unique saved/i.test(t))return 'Local summary profile configuration is incomplete.';
 return prefix+'Specific provider error unavailable.';
}
