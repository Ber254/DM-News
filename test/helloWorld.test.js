import { test } from 'node:test';
import assert from 'node:assert/strict';
import { helloWorld } from '../src/actions/helloWorld.js';

const ok = (values) => async () => ({ ok: true, json: async () => ({ values }) });
const fail = (status) => async () => ({ ok: false, status });

test('uses asUser when it works', async () => {
  const client = {
    asUser: () => ({ requestJira: ok([{ key: 'ALPHA' }, { key: 'BETA' }]) }),
    asApp: () => ({ requestJira: fail(500) }),
  };
  const r = await helloWorld({ name: 'Sam' }, {}, client);
  assert.equal(r.jiraAccessMode, 'asUser');
  assert.deepEqual(r.projectKeys, ['ALPHA', 'BETA']);
  assert.match(r.greeting, /Sam/);
});

test('falls back to asApp and reports the asUser failure', async () => {
  const client = {
    asUser: () => ({ requestJira: fail(403) }),
    asApp: () => ({ requestJira: ok([{ key: 'ALPHA' }]) }),
  };
  const r = await helloWorld({}, {}, client);
  assert.equal(r.jiraAccessMode, 'asApp');
  assert.deepEqual(r.errors, ['asUser: HTTP 403']);
});

test('reports errors when both modes fail', async () => {
  const client = {
    asUser: () => ({ requestJira: fail(401) }),
    asApp: () => ({ requestJira: fail(401) }),
  };
  const r = await helloWorld({}, {}, client);
  assert.equal(r.jiraAccessMode, null);
  assert.equal(r.errors.length, 2);
});
