import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { validateBrief, generateDraft } from './marketing.mjs';
import { createCounter, validEvent } from './analytics.mjs';

const root = dirname(fileURLToPath(import.meta.url));
if (existsSync(join(root, '.env'))) process.loadEnvFile(join(root, '.env'));
const apiKey = process.env.OPENAI_API_KEY?.trim();
const port = Number(process.env.PORT || 3000);
const counter = createCounter(join(root, 'data', 'analytics.json'));
const assets = new Map([
  ['/', ['ecosystem.html', 'text/html; charset=utf-8']],
  ['/blox', ['blox.html', 'text/html; charset=utf-8']],
  ['/analytics', ['analytics.html', 'text/html; charset=utf-8']],
  ['/studio', ['studio.html', 'text/html; charset=utf-8']],
  ['/studio-brand.css', ['studio-brand.css', 'text/css; charset=utf-8']],
  ['/ecosystem.css', ['ecosystem.css', 'text/css; charset=utf-8']],
  ['/ecosystem.js', ['ecosystem.js', 'text/javascript; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']]
]);
function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}
const server = http.createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  try {
    if (req.method === 'GET' && path === '/api/analytics') return json(res, 200, await counter.snapshot());
    if (req.method === 'POST' && path === '/api/events') {
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 1024) return json(res, 413, { error: 'Event is too large.' });
      }
      let event;
      try { event = JSON.parse(body)?.event; } catch { return json(res, 400, { error: 'Invalid JSON.' }); }
      if (!validEvent(event)) return json(res, 400, { error: 'Unknown event.' });
      await counter.record(event);
      return json(res, 200, { recorded: true });
    }
    if (req.method === 'GET' && path === '/api/status') return json(res, 200, { mode: apiKey ? 'ai' : 'template' });
    if (req.method === 'POST' && path === '/api/generate') {
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 20000) return json(res, 413, { error: 'Brief is too large.' });
      }
      let brief;
      try { brief = validateBrief(JSON.parse(body)); }
      catch (error) { return json(res, 400, { error: error instanceof SyntaxError ? 'Invalid JSON.' : error.message }); }
      try { return json(res, 200, await generateDraft(brief, { apiKey, model: process.env.OPENAI_MODEL || undefined })); }
      catch { return json(res, 502, { error: 'AI generation failed. Check the server API configuration and try again.' }); }
    }
    if (req.method === 'GET' && assets.has(path)) {
      const [file, type] = assets.get(path);
      const content = await readFile(join(root, 'public', file));
      res.writeHead(200, { 'Content-Type': type });
      return res.end(content);
    }
    json(res, 404, { error: 'Not found.' });
  } catch { if (!res.headersSent) json(res, 500, { error: 'Request failed.' }); }
});
server.listen(port, '127.0.0.1', () => console.log(`Bloxology Marketing Studio: http://127.0.0.1:${port}`));
