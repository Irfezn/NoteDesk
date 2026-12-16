import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../server/app.js';

export function fakeNotes() {
  const rows = new Map();
  let nextId = 0;
  return {
    list: async () => [...rows.values()].reverse(),
    create: async note => {
      const row = {id:++nextId, ...note, created_at:new Date().toISOString(), updated_at:new Date().toISOString()};
      rows.set(row.id, row);
      return row;
    },
    update: async (id, note) => {
      if (!rows.has(id)) return null;
      const row = {...rows.get(id), ...note, updated_at:new Date().toISOString()};
      rows.set(id, row);
      return row;
    },
    remove: async id => rows.delete(id)
  };
}

test('CRUD, validation, and missing notes through HTTP', async (t) => {
  const server = createApp(fakeNotes()).listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}/api/notes`;
  const send = (method, body, path = '') => fetch(base + path, {
    method, ...(body ? {headers:{'Content-Type':'application/json'},body:JSON.stringify(body)} : {})
  });
  assert.deepEqual(await (await send('GET')).json(), []);
  assert.equal((await send('POST',{title:'   ',content:'hello'})).status,400);
  assert.equal((await send('POST',{title:'a'.repeat(121),content:'hello'})).status,400);
  assert.equal((await send('POST', { title: 'Valid title', content: 'a'.repeat(5001) })).status, 400);
  const response = await send('POST',{title:"  Irfan's demo  ",content:'First note'});
  assert.equal(response.status,201);
  const row = await response.json();
  assert.equal(row.title,"Irfan's demo");
  assert.equal((await (await send('GET')).json()).length,1);
  const path = '/' + row.id;
  assert.equal((await (await send('PUT',{title:'Updated',content:'New content'},path)).json()).title,'Updated');
  assert.equal((await send('PUT',{title:'Updated',content:'New content'},'/99')).status,404);
  assert.equal((await send('DELETE',null,'/not-an-id')).status,400);
  assert.equal((await send('DELETE',null,path)).status,204);
  assert.equal((await send('DELETE',null,path)).status,404);
  assert.deepEqual(await (await send('GET')).json(), []);
});
