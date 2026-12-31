import test from 'node:test';
import assert from 'node:assert/strict';
import { readerLayout, spreadGroups } from '../src/utils/readerLayout.js';
import { loadSettings, saveSettings } from '../src/utils/textSettings.js';

test('automatic reader layouts respect phone, tablet orientation and desktop', () => {
  assert.equal(readerLayout('auto', {width:390,height:844,touch:true}), 'immersive');
  assert.equal(readerLayout('auto', {width:844,height:390,touch:true}), 'immersive');
  assert.equal(readerLayout('auto', {width:768,height:1024,touch:true}), 'editorial');
  assert.equal(readerLayout('auto', {width:1024,height:768,touch:true}), 'spreads');
  assert.equal(readerLayout('auto', {width:1366,height:1024,touch:true}), 'spreads');
  assert.equal(readerLayout('auto', {width:1440,height:900,touch:false}), 'pages');
  assert.equal(readerLayout('pages', {width:390,height:844,touch:true}), 'pages');
  assert.equal(readerLayout('scroll', {width:1440,height:900,touch:false}), 'spreads');
});

test('vertical spreads cover each verse exactly once, with long verses intact', () => {
  const lengths = Array.from({length:176}, (_,i) => i === 80 ? 5000 : 104 + i % 50);
  const groups = spreadGroups(lengths,{width:944,height:768,size:18,lines:1.6});
  assert.ok(groups.length > 2);
  assert.deepEqual(groups.flatMap(([start,end]) => Array.from({length:end-start}, (_,i)=>start+i)), lengths.map((_,i)=>i));
  assert.ok(groups.some(([start,end]) => start === 80 && end === 81));
  assert.deepEqual(spreadGroups([], {width:944,height:768,size:18,lines:1.6}), []);
});

test('old text preferences remain compatible and navigation choice survives storage', () => {
  const data = new Map([['leitura2027.text',JSON.stringify({size:21,lines:1.95,theme:'sepia'})]]);
  globalThis.window = {localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}};
  try {
    assert.deepEqual(loadSettings(),{size:21,lines:1.95,theme:'sepia',mode:'auto'});
    saveSettings({...loadSettings(),mode:'scroll'});
    assert.deepEqual(loadSettings(),{size:21,lines:1.95,theme:'sepia',mode:'scroll'});
    saveSettings({...loadSettings(),mode:'invalid'});
    assert.equal(loadSettings().mode,'auto');
  } finally { delete globalThis.window; }
});
