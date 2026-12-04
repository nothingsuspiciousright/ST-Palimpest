import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {storyEntry,prefixSignature,resumeBoundary,fitHistory,measureMessages,validateLimit} from '../summary-budget.mjs';

const hash=x=>createHash('sha256').update(x).digest('hex');
const chat=[
 {mes:'hello\u2800world',is_user:true},
 {mes:'<ru>long original</ru><en><details><summary>recap</summary>short fact</details></en>'},
 {mes:'original without recap'},
];
assert.match(storyEntry(chat[0],0).text,/hello world/);
assert.equal(storyEntry(chat[1],1).kind,'recap');
assert.doesNotMatch(storyEntry(chat[1],1).text,/long original/);
assert.match(storyEntry(chat[1],1).text,/short fact/);
assert.equal(storyEntry(chat[2],2).kind,'original');
assert.equal(storyEntry({is_system:true,mes:'private'},0),null);
assert.throws(()=>storyEntry({mes:'wrong',swipes:['selected'],swipe_id:0},0));
assert.equal(storyEntry({mes:'<en><details><summary>recap</summary>a</details></en><en><details><summary>recap</summary>b</details></en>'},0).kind,'original');
const coverage={end:2,reviewed:true,signature:prefixSignature(chat,2,hash)};
assert.equal(resumeBoundary(chat,coverage,hash),2);
assert.equal(resumeBoundary([...chat,{mes:'new'}],coverage,hash),2);
assert.equal(resumeBoundary([{...chat[0],mes:'edited'},...chat.slice(1)],coverage,hash),0);
assert.equal(resumeBoundary(chat,{...coverage,reviewed:false},hash),0);
const make=xs=>[{content:xs.map(x=>x.text).join('')}];
const count=async x=>x.length;
const plan=await fitHistory(Array.from({length:10},(_,i)=>({index:i,text:'x'.repeat(1000)})),make,4096,1000,count);
assert.equal(plan.count,2);
assert.ok(plan.tokens<=validateLimit(4096,1000));
await assert.rejects(fitHistory([{text:'x'.repeat(9999)}],make,4096,1000,count));
assert.equal((await measureMessages([{content:'я'}],async()=>{throw Error('offline')})).tokens,10);
assert.throws(()=>validateLimit(10000,10000));
console.log('Recap budget regression checks passed.');
