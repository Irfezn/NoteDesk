import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { loadEnvFile } from 'node:process';
import { connect, notesRepository } from '../server/db.js';

test('MySQL create, read, update and delete', {skip: process.env.TEST_MYSQL !== '1'}, async () => {
  try { loadEnvFile(); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const pool = await connect();
  const notes = notesRepository(pool);
  let created;
  try {
    const title = "Test note for Irfan: " + randomUUID();
    created = await notes.create({title, content:'MySQL stores this row.'});
    assert.equal(created.title, title);
    assert.equal((await notes.list()).find(n => n.id === created.id)?.content, 'MySQL stores this row.');
    assert.equal((await notes.update(created.id,{title,content:'Updated content'})).content,'Updated content');
    assert.equal(await notes.remove(created.id),true);
    assert.equal(await notes.remove(created.id),false);
    assert.equal((await notes.update(created.id,{title,content:'Missing'})),null);
  } finally {
    if (created) await notes.remove(created.id);
    await pool.end();
  }
});
