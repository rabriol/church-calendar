import test from 'node:test';
import assert from 'node:assert/strict';
import { analyticsConfig, analyticsPayload, createAnalytics, privacyOptOut, ANALYTICS_OPT_OUT } from '../src/utils/analytics.js';

const cal = 'calendar.sdarmorangevale.com';
const bible = 'bible.sdarmorangevale.com';
const env = {
  VITE_UMAMI_CALENDAR_ID: '11111111-1111-4111-8111-111111111111',
  VITE_UMAMI_BIBLE_ID: '22222222-2222-4222-8222-222222222222',
  VITE_CF_CALENDAR_TOKEN: '1'.repeat(32), VITE_CF_BIBLE_TOKEN: '2'.repeat(32),
};
const loc = (hostname, hash = '', search = '?private=do-not-send') => ({ hostname, hash, search, pathname:'/' });
function harness(location, navigator = {}, settings = env, storage = undefined) {
  const posts = [], scripts = [];
  const client = createAnalytics({ location, navigator, storage, env: settings,
    document: { createElement: () => ({ setAttribute: (name, value) => scripts.push([name,value]) }) },
    send: (url, init) => posts.push({ url, init, data: JSON.parse(init.body) }), appendScript: script => scripts.push(script) });
  return { client, posts, scripts };
}

test('exact production host selects separate provider IDs; local and redirects disabled', () => {
  assert.equal(analyticsConfig(loc(cal), env).website, env.VITE_UMAMI_CALENDAR_ID);
  assert.equal(analyticsConfig(loc(bible), env).website, env.VITE_UMAMI_BIBLE_ID);
  assert.equal(analyticsConfig(loc('localhost'), env), null);
  assert.equal(analyticsConfig(loc('calendar.sdarmorangevale.com.example.com'), env), null);
  assert.equal(analyticsConfig(loc(cal,'#leitura'), env), null);
  assert.equal(analyticsConfig(loc(cal), {}).website, null);
});
test('coarse reader payload never contains URL query/hash, selected chapter/date, identity or referrer', () => {
  const l=loc(bible,'#leitura/ler/2027-01-01/1-2/ouvir');
  const data=analyticsPayload(l,analyticsConfig(l,env),'pt','bible_audio_play_requested');
  assert.deepEqual(data,{type:'event',payload:{website:env.VITE_UMAMI_BIBLE_ID,hostname:bible,url:'/reader',title:'Reader',language:'pt',referrer:'',name:'bible_audio_play_requested'}});
  assert.equal(analyticsPayload(l,analyticsConfig(l,env),'pt','my-private-value'), null);
  assert.equal(analyticsPayload(l,analyticsConfig(l,env),'pt','agenda_zoom_click'), null);
});
test('pageviews are coarse, deduplicated, and events use same-origin no-cookie requests', () => {
  const l=loc(bible); const {client,posts,scripts}=harness(l);
  client.page('en'); client.page('pt');
  l.hash='#leitura/ler/2027-01-01'; client.page('pt');
  l.hash='#leitura/ler/2027-01-02/1-2'; client.page('pt');
  client.event('bible_reading_completed','pt');
  l.hash='#leitura'; client.page('pt');
  assert.equal(posts.length,4);
  assert.deepEqual(posts.map(x=>x.data.payload.url),['/','/reader','/reader','/']);
  assert.equal(posts[2].data.payload.name,'bible_reading_completed');
  assert.ok(posts.every(x=>x.url==='/analytics/api/send'&&x.init.credentials==='omit'&&x.init.referrerPolicy==='no-referrer'));
  assert.equal(scripts.filter(x=>x.src).length,1);
});
test('no tracking when unconfigured, not a production host, DNT/GPC or local opt-out', () => {
  for (const h of [harness(loc(cal),{},{}),harness(loc('localhost')),harness(loc(cal),{doNotTrack:'1'}),harness(loc(bible),{globalPrivacyControl:true}),harness(loc(cal),{},env,{getItem: key => key===ANALYTICS_OPT_OUT?'1':null})]) {
    h.client.page('en'); h.client.event('language_changed','en'); assert.deepEqual(h.posts,[]); assert.deepEqual(h.scripts,[]);
  }
  assert.equal(privacyOptOut({}, {getItem(){throw Error('blocked')}}),true);
});
test('provider failures do not throw into application', () => {
  const client=createAnalytics({location:loc(cal),navigator:{},env,document:{createElement(){throw Error('blocked')}},send(){throw Error('offline')},appendScript(){}});
  assert.doesNotThrow(()=>client.page('en'));
  assert.doesNotThrow(()=>client.event('agenda_event_open','en'));
});
