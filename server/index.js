import { loadEnvFile } from 'node:process';
import { connect, notesRepository } from './db.js';
import { createApp } from './app.js';

try {
  try { loadEnvFile(); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const pool = await connect();
  const port = Number(process.env.PORT ?? 3000);
  const server = createApp(notesRepository(pool)).listen(port, '0.0.0.0', () => {
    console.log(`Notes ready on port ${port}`);
  });
  server.on('error', async (error) => {
    console.error('Unable to start HTTP server:', error.code ?? error.message);
    await pool.end();
    process.exitCode = 1;
  });
} catch (error) {
  console.error('Database connection/setup failed:', error.code ?? error.message);
  console.error('Check MySQL is running, the database exists, and DB_* settings are correct.');
  process.exitCode = 1;
}
