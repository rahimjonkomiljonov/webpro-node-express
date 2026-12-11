const { test } = require('node:test');
const assert = require('node:assert/strict');
const labServer = require('../node-lab/server');
const { letter, grade } = require('../grades/grades');
const { createApp: courses } = require('../courses-api/server');
const { createApp: items } = require('../mini-api/server');
const { createApp: exercises } = require('../express-exercises/server');

// starts a server on a free port, runs the checks, then closes it
async function withServer(server, run) {
  await new Promise((resolve) => server.listen(0, resolve));
  try {
    const base = `http://localhost:${server.address().port}`;
    await run(async (path, method = 'GET', body) => {
      const res = await fetch(base + path, {
        method,
        headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
        body: typeof body === 'string' ? body : JSON.stringify(body),
      });
      const text = await res.text();
      let data = text;
      try { data = JSON.parse(text); } catch { /* plain text */ }
      return { status: res.status, data };
    });
  } finally {
    server.closeAllConnections();
    server.close();
  }
}
const http = require('node:http');

test('node lab: routes, data file and 404', () =>
  withServer(labServer, async (call) => {
    assert.deepEqual(await call('/'), { status: 200, data: 'Welcome' });
    const time = await call('/time');
    assert.ok(!Number.isNaN(Date.parse(time.data.time)));
    assert.equal((await call('/data')).data.course, 'Web Programming');
    assert.equal((await call('/other')).status, 404);
  }));

test('grade calculator: boundaries', () => {
  assert.deepEqual([90, 89.99, 80, 70, 60, 59.99].map(letter), ['A', 'B', 'B', 'C', 'D', 'F']);
  assert.equal(grade({ name: 'x', scores: [85, 92, 78] }).average, 85);
});

test('courses API: full CRUD and validation', () =>
  withServer(http.createServer(courses({ log: false })), async (call) => {
    assert.equal((await call('/api/courses')).data.length, 3);
    assert.equal((await call('/api/courses?dept=cs')).data.length, 2);
    assert.equal((await call('/api/courses/cs101')).data.code, 'CS101');
    assert.equal((await call('/api/courses/NOPE')).status, 404);

    assert.equal((await call('/api/courses', 'POST', { code: 'CS301' })).status, 400);
    assert.equal((await call('/api/courses', 'POST', { code: 'CS301', name: 'Web', credits: 'three' })).status, 400);
    assert.equal((await call('/api/courses', 'POST', { code: 'CS301', name: 'Web', credits: 3 })).status, 201);
    assert.equal((await call('/api/courses', 'POST', { code: 'cs301', name: 'Web', credits: 3 })).status, 409);

    const patched = await call('/api/courses/CS301', 'PATCH', { credits: 4, code: 'HACK' });
    assert.equal(patched.data.credits, 4);
    assert.equal(patched.data.code, 'CS301');
    assert.equal((await call('/api/courses/CS301', 'PATCH', { credits: -1 })).status, 400);

    assert.equal((await call('/api/courses/CS301', 'DELETE')).status, 204);
    assert.equal((await call('/api/courses/CS301', 'DELETE')).status, 404);
    assert.equal((await call('/api/courses', 'POST', '{broken')).status, 400);
  }));

test('mini API: create, list, delete', () =>
  withServer(http.createServer(items()), async (call) => {
    const made = await call('/api/items', 'POST', { name: 'pen', id: 99 });
    assert.equal(made.status, 201);
    assert.equal(made.data.id, 1);
    assert.equal((await call('/api/items')).data.length, 1);
    assert.equal((await call('/api/items/1', 'DELETE')).status, 204);
    assert.equal((await call('/api/items')).data.length, 0);
  }));

test('express exercises', () =>
  withServer(http.createServer(exercises()), async (call) => {
    assert.equal((await call('/ex1')).status, 200);
    assert.equal((await call('/ex1?stop=1')).status, 403);
    assert.equal((await call('/api/users', 'POST', { name: 'Kim' })).status, 400);
    assert.equal((await call('/api/users', 'POST', { name: 'Kim', email: 'k@x.kr' })).status, 201);
    const all = await call('/ex3/users/42?page=2', 'POST', { a: 1 });
    assert.deepEqual(all.data, { params: { id: '42' }, query: { page: '2' }, body: { a: 1 } });
    assert.equal((await call('/ex4/too-early', 'POST', { a: 1 })).data.body, 'undefined');
    assert.deepEqual((await call('/ex4/after', 'POST', { a: 1 })).data.body, { a: 1 });
  }));
