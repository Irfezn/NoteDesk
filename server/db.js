import mysql from 'mysql2/promise';
import { readFile } from 'node:fs/promises';

export async function connect() {
  const env = process.env;
  const pool = mysql.createPool({
    host: env.DB_HOST ?? '127.0.0.1',
    port: Number(env.DB_PORT ?? 3306),
    user: env.DB_USER ?? 'root',
    password: env.DB_PASSWORD ?? '',
    database: env.DB_NAME ?? 'sudu_notes',
    charset: 'utf8mb4',
    connectionLimit: 5,
    timezone: 'Z',
    connectTimeout: 8000
  });
  try {
    await pool.query("SET time_zone = '+00:00'");
    pool.on('connection', (connection) => connection.query("SET time_zone = '+00:00'"));
    await pool.query(await readFile(new URL('../schema.sql', import.meta.url), 'utf8'));
    return pool;
  } catch (error) {
    await pool.end();
    throw error;
  }
}

export function notesRepository(db) {
  const columns = 'id, title, content, created_at, updated_at';
  const find = async (id) => {
    const [rows] = await db.execute(`SELECT ${columns} FROM notes WHERE id = ?`, [id]);
    return rows[0] ?? null;
  };
  return {
    async list() {
      const [rows] = await db.execute(`SELECT ${columns} FROM notes ORDER BY updated_at DESC, id DESC`);
      return rows;
    },
    async create({title, content}) {
      const [result] = await db.execute('INSERT INTO notes (title, content) VALUES (?, ?)', [title, content]);
      return find(result.insertId);
    },
    async update(id, {title, content}) {
      await db.execute('UPDATE notes SET title = ?, content = ? WHERE id = ?', [title, content, id]);
      return find(id);
    },
    async remove(id) {
      const [result] = await db.execute('DELETE FROM notes WHERE id = ?', [id]);
      return result.affectedRows > 0;
    }
  };
}
