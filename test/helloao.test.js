import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHelloAOChapter, loadHelloAOPassages } from '../src/utils/helloao.js';
import { helloAOText } from '../src/data/translations.js';
const text = helloAOText('helloao-pan_irv');
const example = (content, chapter = 1) => ({ translation: {id:'pan_irv'}, book: { id:'GEN', commonName:'ਉਤਪਤ' }, chapter:{number:chapter,content} });
const c={book:0,chapter:1};
const verse=(number,text)=>({type:'verse',number,text});
const heading=text=>({type:'heading',text});
test('HelloAO preserves source verse IDs, script, headings and partial selection',()=>{
  const original='ਟੈਸਟ\u0a3c';
  const response = example([heading('ਸਿਰਲੇਖ'),verse(1,original),{type:'line_break'},heading('Heading'),verse(3,'Three')]);
  const result=parseHelloAOChapter(response,text,{...c,fromVerse:2,toVerse:3});
  assert.deepEqual(result.verses,[[3,'Three']]);
  assert.deepEqual(result.headings,[[1,'ਸਿਰਲੇਖ','s1'],[3,'Heading','s1']]);
  assert.equal(parseHelloAOChapter(response,text,c).verses[0][1],original);
  assert.equal(result.bookName,'ਉਤਪਤ');
});
test('preserves out-of-order verse numbering without fabricating missing verses',()=>{
  const result=parseHelloAOChapter(example([verse(6,'Six'),verse(21,'Twenty-one'),verse(22,'Twenty-two'),verse(7,'Seven')]),text,c);
  assert.deepEqual(result.verses.map(v=>v[0]),[6,21,22,7]);
  assert.throws(()=>parseHelloAOChapter(example([verse(1,'One'),verse(1,'Duplicate')]),text,c));
  assert.throws(()=>parseHelloAOChapter(example([verse(1,'One')],2),text,c));
  assert.throws(()=>parseHelloAOChapter(example([verse(1,'One')]),helloAOText('helloao-pan_bib'),c));
});
test('requests only scheduled chapters, deduplicates repeated ranges, and sends no cookie or referrer',async()=>{
  const requests=[];
  const fetch=async(url,opts)=>{requests.push([url,opts]);return {ok:true,json:async()=>example([verse(1,'A'),verse(2,'B')])}};
  const result=await loadHelloAOPassages(text,[{...c,toVerse:1},{...c,fromVerse:2}],fetch);
  assert.equal(requests.length,1);
  assert.deepEqual(requests[0],['https://bible.helloao.org/api/pan_irv/GEN/1.simple.json',{credentials:'omit',referrerPolicy:'no-referrer'}]);
  assert.deepEqual(result.chapters.map(a=>a.verses),[[[1,'A']],[[2,'B']]]);
  await assert.rejects(loadHelloAOPassages(text,[c],async()=>({ok:false,status:503})),/503/);
});
