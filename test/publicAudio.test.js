import { test } from 'node:test';
import assert from 'node:assert/strict';
import { publicAudioSource, publicAudioSources, publicAudioAvailable, publicAudioUrl, loadPublicNarration } from '../src/utils/publicAudio.js';
import { bibleBooks } from '../src/data/bibleBooks.js';

test('public recording URLs match the published book/chapter conventions', () => {
  const bsb = publicAudioSource('en','local-bsb');
  const [dan, kjv] = publicAudioSources('en','local-kjv');
  const rvr = publicAudioSource('es','local');
  assert.equal(bsb.url(0,1),'https://audiotreasure.com/content/BSB/GEN01.m4a');
  assert.equal(bsb.url(18,1),'https://audiotreasure.com/content/BSB/PSA001.m4a');
  assert.equal(dan.url(42,1),'https://www.audiotreasure.com/content/KJV_AT/43_John001.mp3');
  assert.equal(dan.url(18,119),'https://www.audiotreasure.com/content/KJV_AT/19_Psalms119.mp3');
  assert.equal(dan.url(17,1),'https://www.audiotreasure.com/content/KJV_AT/18Job001.mp3');
  assert.equal(dan.url(21,1),'https://www.audiotreasure.com/content/KJV_AT/22_Song_of_Solomon001.mp3');
  assert.equal(dan.url(37,14),'https://www.audiotreasure.com/content/KJV_AT/38_Zechariah014.mp3');
  assert.equal(kjv.url(42,1),'https://www.publicdomainaudiobibles.com/content/mp3/KJV/JHN01.mp3');
  assert.equal(kjv.url(18,119),'https://www.publicdomainaudiobibles.com/content/mp3/KJV/PSA119.mp3');
  assert.equal(rvr.url(42,1),'https://www.publicdomainaudiobibles.com/content/mp3/RVA1909/43_Juan001.mp3');
  assert.equal(rvr.url(56,1),'https://www.publicdomainaudiobibles.com/content/mp3/RVA1909/57_Fil001.mp3');
  for (const source of [bsb,dan,kjv,rvr]) {
    const urls = bibleBooks.flatMap((book,i) => Array.from({length:book.chapters},(_,c)=>source.url(i,c+1)));
    assert.equal(urls.length,1189);
    assert.equal(new Set(urls).size,1189);
    assert.ok(urls.every(url => !url.includes('undefined')));
  }
});

test('never substitute a full public audio chapter for a scheduled partial passage', () => {
  const chapters = [{book:0,chapter:1}];
  assert.ok(publicAudioAvailable('en','local-bsb',chapters));
  assert.equal(publicAudioAvailable('en','local-bsb',[{...chapters[0],fromVerse:5}]),false);
  assert.equal(publicAudioAvailable('en','local-bsb',[{...chapters[0],toVerse:10}]),false);
  assert.equal(publicAudioAvailable('pt','local',chapters),false);
  assert.equal(publicAudioAvailable('es','local-vbl',chapters),false);
  assert.equal(publicAudioAvailable('en','local-kjv',[{book:0,chapter:51}]),false);
});

test('loads only requested tracks with real durations and no fabricated verse markers', async () => {
  const requested=[];
  const chapters=[{book:0,chapter:2},{book:0,chapter:3}];
  const audio = await loadPublicNarration('en','local-kjv',chapters,async url=>{requested.push(url);return 300;});
  assert.equal(audio.chapterOnly,true);
  assert.equal(audio.sourceId,'kjv-dan-wagner');
  assert.ok(audio.credit.includes('Dan Wagner'));
  assert.equal(audio.terms,'https://www.audiotreasure.com/faq.htm');
  assert.equal(audio.tracks.length,2);
  assert.deepEqual(audio.tracks.map(t=>t.duration),[300,300]);
  assert.deepEqual(audio.tracks.map(t=>t.timings),[[],[]]);
  assert.equal(requested.length,2);
  assert.ok(requested.every(url => /01_Genesis00[23]\.mp3$/.test(url)));
  await assert.rejects(loadPublicNarration('en','local-kjv',chapters,async()=>NaN));
  await assert.rejects(loadPublicNarration('en','local-kjv',[{book:0,chapter:2,fromVerse:4}],async()=>300));
});

test('supports a separately hosted free static origin without switching editions', () => {
  assert.equal(publicAudioUrl(publicAudioSource('en','local-bsb'),{book:0,chapter:2},'https://audio.example.org/bible/'),'https://audio.example.org/bible/bsb/0-2.m4a');
});

test('if a Dan Wagner chapter is unavailable, use the synthetic KJV for the entire day', async () => {
  const chapters = [{book:0,chapter:1},{book:0,chapter:2}];
  const requested = [];
  const audio = await loadPublicNarration('en','local-kjv',chapters,async url => {
    requested.push(url);
    if (url.includes('KJV_AT') && url.endsWith('002.mp3')) throw new Error('unavailable');
    return 150;
  });
  assert.equal(audio.sourceId,'kjv');
  assert.ok(audio.credit.includes('synthetic narration'));
  assert.equal(requested.length,4);
  assert.ok(audio.tracks.every(track => track.url.includes('/content/mp3/KJV/')));
});
test('the restricted ministry recording is always streamed directly, never served from a mirror', () => {
  assert.equal(publicAudioUrl(publicAudioSource('en','local-kjv'),{book:0,chapter:1},'https://audio.example.org/bible/'),'https://www.audiotreasure.com/content/KJV_AT/01_Genesis001.mp3');
  assert.equal(publicAudioUrl(publicAudioSources('en','local-kjv')[1],{book:0,chapter:1},'https://audio.example.org/bible/'),'https://audio.example.org/bible/kjv/0-1.mp3');
});
