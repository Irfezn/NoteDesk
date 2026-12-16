import express from 'express';
import { fileURLToPath } from 'node:url';

function validateNote(body = {}) {
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const content = typeof body?.content === 'string' ? body.content.trim() : '';
  if (!title || title.length > 120 || !content || content.length > 5000) return null;
  return { title, content };
}

export function createApp(notes, { serveUi = true } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use('/api', express.json({ limit: '96kb' }));
  const router = express.Router();
  router.param('id', (req, res, next, id) => {
    const number = Number(id);
    if (!/^\d+$/.test(id) || number < 1 || number > 4294967295)
      return res.status(400).json({error:'Invalid note ID.'});
    req.noteId = number;
    next();
  });
  router.get('/notes', async (_req, res) => res.json(await notes.list()));
  router.post('/notes', async (req, res) => {
    const note = validateNote(req.body);
    if (!note) return res.status(400).json({error:'Enter a title (1–120 characters) and content (1–5,000 characters).'});
    res.status(201).json(await notes.create(note));
  });
  router.put('/notes/:id', async (req, res) => {
    const note = validateNote(req.body);
    if (!note) return res.status(400).json({error:'Enter a title (1–120 characters) and content (1–5,000 characters).'});
    const updated = await notes.update(req.noteId, note);
    if (!updated) return res.status(404).json({error:'Note not found.'});
    res.json(updated);
  });
  router.delete('/notes/:id', async (req, res) => {
    if (!await notes.remove(req.noteId)) return res.status(404).json({error:'Note not found.'});
    res.status(204).end();
  });
  router.use((_req, res) => res.status(404).json({error:'API route not found.'}));
  app.use('/api', router);
  if (serveUi) app.use(express.static(fileURLToPath(new URL('../dist/', import.meta.url))));
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({error:'Invalid JSON.'});
    if (err.type === 'entity.too.large') return res.status(413).json({error:'Request body is too large.'});
    console.error('Request failed:', err.code ?? err.name);
    res.status(500).json({error:'Could not complete the request. Please try again.'});
  });
  return app;
}
