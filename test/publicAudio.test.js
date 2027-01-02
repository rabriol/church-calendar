import { test } from 'node:test';
import assert from 'node:assert/strict';
import { publicAudioSource, publicAudioAvailable, publicAudioUrl, loadPublicNarration, externalAudioPage } from '../src/utils/publicAudio.js';
import { bibleBooks } from '../src/data/bibleBooks.js';

test('public recording URLs match the published book/chapter conventions', () => {
  const bsb = publicAudioSource('en','local-bsb');
  const dan = publicAudioSource('en','local-kjv');
  const rvr = publicAudioSource('es','local');
  const dora = publicAudioSource('pt','local-nbv');
  assert.equal(bsb.url(0,1),'https://audiotreasure.com/content/BSB/GEN01.m4a');
  assert.equal(bsb.url(18,1),'https://audiotreasure.com/content/BSB/PSA001.m4a');
  assert.equal(dan.url(42,1),'https://www.audiotreasure.com/content/KJV_AT/43_John001.mp3');
  assert.equal(dan.url(18,119),'https://www.audiotreasure.com/content/KJV_AT/19_Psalms119.mp3');
  assert.equal(dan.url(17,1),'https://www.audiotreasure.com/content/KJV_AT/18Job001.mp3');
  assert.equal(dan.url(21,1),'https://www.audiotreasure.com/content/KJV_AT/22_Song_of_Solomon001.mp3');
  assert.equal(dan.url(37,14),'https://www.audiotreasure.com/content/KJV_AT/38_Zechariah014.mp3');
  assert.equal(rvr.url(42,1),'https://theaudiopower.com/SRV/Recordings/Juan%201.mp3');
  assert.equal(rvr.url(56,1),'https://theaudiopower.com/SRV/Recordings/Filem%C3%B3n.mp3');
  assert.equal(dora.url(0,1),'https://mp3.only.bible/v3/pt/nbv-pt/ai-pf-dora/gen-001.mp3');
  assert.equal(dora.url(18,119),'https://mp3.only.bible/v3/pt/nbv-pt/ai-pf-dora/psa-119.mp3');
  assert.equal(dora.url(65,22),'https://mp3.only.bible/v3/pt/nbv-pt/ai-pf-dora/rev-022.mp3');
  const cornilescu = publicAudioSource('en','helloao-ron_wp');
  const cuv = publicAudioSource('pt','helloao-cmn_cu1');
  const punjabi = publicAudioSource('pa','helloao-pan_irv');
  assert.equal(punjabi.url(0,1),'https://vachan.sgp1.cdn.digitaloceanspaces.com/audio_bibles/pan/irv/gen/1.mp3');
  assert.equal(punjabi.url(18,119),'https://vachan.sgp1.cdn.digitaloceanspaces.com/audio_bibles/pan/irv/psa/119.mp3');
  assert.equal(punjabi.url(57,1),'https://vachan.sgp1.cdn.digitaloceanspaces.com/audio_bibles/pan/irv/heb/1.mp3');
  assert.equal(punjabi.url(65,22),'https://vachan.sgp1.cdn.digitaloceanspaces.com/audio_bibles/pan/irv/rev/22.mp3');
  assert.equal(rvr.url(0,1),'https://theaudiopower.com/SRV/Recordings/G%C3%A9nesis%201.mp3');
  assert.equal(rvr.url(18,119),'https://theaudiopower.com/SRV/Recordings/Salmos%20119.mp3');
  assert.equal(rvr.url(30,1),'https://theaudiopower.com/SRV/Recordings/Abd%C3%ADas.mp3');
  assert.equal(cornilescu.url(0,1),'https://audio.bible.helloao.org/api/ron_924/GEN/1/audio/wordproject.mp3');
  assert.equal(cuv.url(65,22),'https://audio.bible.helloao.org/api/cmn_cuv/REV/22/audio/mandarin.mp3');
  for (const source of [bsb,dan,rvr,dora,cornilescu,cuv,punjabi]) {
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
  assert.equal(publicAudioAvailable('pt','local-nbv',chapters),true);
  assert.equal(publicAudioAvailable('pt','local-nbv',[{...chapters[0],fromVerse:5}]),false);
  assert.equal(publicAudioAvailable('pt','local-nbv',[{...chapters[0],toVerse:5}]),false);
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

test('if a Dan Wagner chapter is unavailable, do not silently substitute the former synthetic KJV recording', async () => {
  const requested = [];
  await assert.rejects(loadPublicNarration('en','local-kjv',[{book:0,chapter:1}],async url => {
    requested.push(url);
    throw new Error('unavailable');
  }));
  assert.deepEqual(requested,['https://www.audiotreasure.com/content/KJV_AT/01_Genesis001.mp3']);
});
test('the restricted ministry recording is always streamed directly, never served from a mirror', () => {
  assert.equal(publicAudioUrl(publicAudioSource('en','local-kjv'),{book:0,chapter:1},'https://audio.example.org/bible/'),'https://www.audiotreasure.com/content/KJV_AT/01_Genesis001.mp3');
});

test('Dora streams only exact NBV chapter audio, with rights and source attribution', async () => {
  const urls=[];
  const audio=await loadPublicNarration('pt','local-nbv',[{book:0,chapter:1}],async url=>{urls.push(url);return 219;});
  assert.equal(audio.title,'Nova Bíblia Viva — IA Dora');
  assert.equal(audio.sourceId,'nbv-dora');
  assert.equal(audio.chapterOnly,true);
  assert.equal(audio.tracks[0].duration,219);
  assert.equal(audio.terms,'https://creativecommons.org/licenses/by-sa/4.0/');
  assert.match(audio.credit,/only\.bible/);
  assert.match(audio.credit,/Biblica/);
  assert.match(audio.credit,/CC BY-SA 4\.0/);
  assert.deepEqual(urls,['https://mp3.only.bible/v3/pt/nbv-pt/ai-pf-dora/gen-001.mp3']);
  assert.equal(publicAudioUrl(publicAudioSource('pt','local-nbv'),{book:0,chapter:1},'https://audio.example.org/bible/'),urls[0]);
  await assert.rejects(loadPublicNarration('pt','local',[{book:0,chapter:1}],async()=>219));
});


test('new recordings are exact edition matches and direct-only, without fabricated verse timings', async () => {
  const chapters=[{book:0,chapter:1},{book:18,chapter:8},{book:57,chapter:1}];
  for (const [language,id,sourceId,host] of [
    ['es','local','rvr1909-samuel-montoya','theaudiopower.com'],
    ['en','helloao-ron_wp','cornilescu-wordproject-ao','audio.bible.helloao.org'],
    ['pt','helloao-cmn_cu1','cuv-mandarin-ao','audio.bible.helloao.org'],
    ['pa','helloao-pan_irv','punjabi-irv-davar','vachan.sgp1.cdn.digitaloceanspaces.com'],
  ]) {
    const requested=[];
    const audio=await loadPublicNarration(language,id,chapters,async url=>{requested.push(url);return 180;},'https://audio.example.org');
    assert.equal(audio.sourceId,sourceId);
    assert.equal(audio.chapterOnly,true);
    assert.equal(audio.tracks.length,3);
    assert.ok(audio.tracks.every(t=>t.timings.length===0));
    assert.ok(requested.every(url=>new URL(url).hostname===host));
    assert.equal(publicAudioAvailable(language,id,[{book:0,chapter:1,fromVerse:2}]),false);
  }
  for(const id of ['helloao-cmn_cbs','helloao-pan_bib']) {
    assert.equal(publicAudioSource('en',id),null);
  }
  assert.equal(publicAudioSource('es','local-vbl'),null);
});

test('Punjabi IRV links to the matching published recording without bypassing same-origin restrictions', () => {
  assert.equal(publicAudioSource('pa','helloao-pan_irv').id,'punjabi-irv-davar');
  assert.equal(externalAudioPage('helloao-pan_irv',{book:0,chapter:1}),'https://listen.talkingbibles.org/en/language/pan-0071-04-bb/01_genesis?chapter=1');
  assert.equal(externalAudioPage('helloao-pan_irv',{book:18,chapter:119}),'https://listen.talkingbibles.org/en/language/pan-0071-04-bb/19_psalms?chapter=119');
  assert.equal(externalAudioPage('helloao-pan_irv',{book:57,chapter:1}),'https://listen.talkingbibles.org/en/language/pan-0071-04-bb/19_hebrews?chapter=1');
  assert.equal(externalAudioPage('helloao-pan_irv',{book:65,chapter:22}),'https://listen.talkingbibles.org/en/language/pan-0071-04-bb/27_revelation?chapter=22');
  assert.equal(externalAudioPage('helloao-pan_bib',{book:0,chapter:1}),null);
  const urls=bibleBooks.flatMap((book,i)=>Array.from({length:book.chapters},(_,c)=>externalAudioPage('helloao-pan_irv',{book:i,chapter:c+1})));
  assert.equal(urls.length,1189);
  assert.equal(new Set(urls).size,1189);
  assert.ok(urls.every(Boolean));
});

test('Punjabi IRV uses the licensed Davar recording from Vachan, never the PCV translation', async () => {
  const requested=[];
  const audio=await loadPublicNarration('pa','helloao-pan_irv',[{book:0,chapter:1}],async url=>{requested.push(url);return 325;});
  assert.equal(audio.sourceId,'punjabi-irv-davar');
  assert.match(audio.credit,/Davar Partners International/);
  assert.match(audio.credit,/CC BY-SA 4.0/);
  assert.equal(audio.terms,'https://creativecommons.org/licenses/by-sa/4.0/');
  assert.equal(audio.chapterOnly,true);
  assert.equal(publicAudioSource('pa','helloao-pan_bib'),null);
  assert.equal(publicAudioUrl(publicAudioSource('pa','helloao-pan_irv'),{book:0,chapter:1},'https://example.org'),requested[0]);
});
