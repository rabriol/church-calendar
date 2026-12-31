import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createResponseCache, responseLifetime } from '../src/utils/apiResponseCache.js';

test('YouVersion cache uses explicit max-age minus Age, no persistent or guessed lifetime', () => {
  assert.equal(responseLifetime(new Headers({'Cache-Control':'public, max-age=60',Age:'20'})),40000);
  assert.equal(responseLifetime(new Headers({'Cache-Control':'private, max-age=30'})),30000);
  assert.equal(responseLifetime(new Headers({'Cache-Control':'no-store, max-age=120'})),0);
  assert.equal(responseLifetime(new Headers({'Cache-Control':'no-cache, max-age=120'})),0);
  assert.equal(responseLifetime(new Headers()),0);
});

test('deduplicates in-flight requests, expires authorized cache and does not retain uncached text', async () => {
  let calls = 0, time = 1000;
  const get = createResponseCache(async path => new Response(JSON.stringify({call:++calls}), {
    headers: path === 'cached' ? {'Cache-Control':'max-age=1'} : {}
  }),()=>time);
  const [first, concurrent] = await Promise.all([get('cached'),get('cached')]);
  assert.deepEqual(first,concurrent);
  assert.equal((await get('cached')).call,1);
  time += 1001;
  assert.equal((await get('cached')).call,2);
  assert.equal((await get('uncached')).call,3);
  assert.equal((await get('uncached')).call,4);
});

test('rate limit blocks calls across endpoints until Retry-After expires', async () => {
  let calls = 0, time = 1000;
  const get = createResponseCache(async () => {
    calls++;
    return calls === 1 ? new Response('limited',{status:429,headers:{'Retry-After':'5'}}) : new Response('{}');
  },()=>time);
  await assert.rejects(get('versions'), /429/);
  await assert.rejects(get('audio'), /temporarily unavailable/);
  assert.equal(calls,1);
  time += 5000;
  await get('audio');
  assert.equal(calls,2);
});

test('network or browser CORS error pauses additional requests temporarily', async () => {
  let calls = 0, time = 1000;
  const get = createResponseCache(async () => {
    calls++;
    if (calls === 1) throw new TypeError('Failed to fetch');
    return new Response('{}');
  },()=>time);
  await assert.rejects(get('text'), TypeError);
  await assert.rejects(get('audio'), /temporarily unavailable/);
  time += 30000;
  await get('audio');
  assert.equal(calls,2);
});
