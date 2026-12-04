import assert from 'node:assert/strict';
import {preparedSource} from '../prepared-context.mjs';
const chat=[{is_user:true,mes:'hi'},{mes:'answer'},{is_user:true,mes:'next'}];
const p=preparedSource([{mesId:1,rawPrompt:[{role:'system',content:'chapter'},{role:'user',content:[{type:'text',text:'question'},{type:'image_url',image_url:{url:'private'}}]}]}],chat);
assert.equal(p.index,1);
assert.match(p.text,/chapter/);
assert.match(p.text,/question/);
assert.doesNotMatch(p.text,/private/);
assert.equal(p.omitted,1);
assert.equal(preparedSource([{mesId:1,rawPrompt:'text'}],chat).text,'text');
assert.throws(()=>preparedSource([{mesId:0,rawPrompt:'stale'}],chat));
assert.throws(()=>preparedSource([{mesId:1,rawPrompt:'one'},{mesId:1,rawPrompt:'two'}],chat));
console.log('Prepared Context checks passed.');


const picture=[{role:'system',content:[
 {type:'text',text:'Original persona and Chronicle'},
 {type:'text',text:'\nAvatar of a fictional character'},
 {type:'image_url',image_url:{url:'data:image/png;base64,AAAA',detail:'high'}},
 {type:'text',text:'Historical memory remains'},
 {type:'image_url',image_url:{url:'https://example.invalid/picture.png'}},
]}];
const cleaned=preparedSource([{mesId:1,rawPrompt:picture}],chat);
assert.match(cleaned.text,/Original persona and Chronicle/);
assert.match(cleaned.text,/Historical memory remains/);
assert.doesNotMatch(cleaned.text,/Avatar of a fictional character|base64|example\.invalid/);
assert.equal(cleaned.omitted,2);
assert.equal(cleaned.labelsOmitted,1);
assert.equal(picture[0].content.length,5);
const firstText=preparedSource([{mesId:1,rawPrompt:[{role:'system',content:[{type:'text',text:'\nActual original text'},{type:'image_url',image_url:{url:'x'}}]}]}],chat);
assert.match(firstText.text,/Actual original text/);
const inline=preparedSource([{mesId:1,rawPrompt:'before data:image/jpeg;base64,AAAA after'}],chat);
assert.equal(inline.text,'before [image omitted] after');
assert.equal(inline.inlineImagesOmitted,1);
console.log('Picture Prompt compatibility regression checks passed.');
