import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const logsDir = path.join(rootDir, 'logs');
const logFile = path.join(logsDir, 'requests.log');

if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

const PORT = Number.parseInt(process.env.PORT || '8787', 10);
const HOST = process.env.HOST || '0.0.0.0';

function nowIso() {
  return new Date().toISOString();
}

function logLine(line) {
  const msg = `[${nowIso()}] ${line}`;
  console.log(msg);
  try {
    fs.appendFileSync(logFile, msg + '\n', 'utf8');
  } catch {
    // ignore file logging errors
  }
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Jaytendo-Test'
  });
  res.end(body);
}

function collectBody(req, maxBytes = 1024 * 256) {
  return new Promise((resolve) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total <= maxBytes) chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve('');
      const text = Buffer.concat(chunks).toString('utf8');
      resolve(text);
    });
    req.on('error', () => resolve(''));
  });
}

const server = http.createServer(async (req, res) => {
  const method = req.method || 'GET';
  const host = req.headers.host || '';
  const url = req.url || '/';
  const remote = req.socket?.remoteAddress || 'unknown';

  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Jaytendo-Test'
    });
    res.end();
    return;
  }

  const bodyText = (method === 'GET' || method === 'HEAD') ? '' : await collectBody(req);
  const bodyPreview = bodyText ? bodyText.slice(0, 500).replace(/\s+/g, ' ') : '';

  logLine(`${remote} ${method} ${host}${url}${bodyPreview ? ` body="${bodyPreview}"` : ''}`);

  if (url === '/health') {
    return sendJson(res, 200, {
      ok: true,
      service: 'jaytendo-backend-test-server',
      mode: 'local-test',
      time: nowIso(),
      message: 'Jaytendo test server is running'
    });
  }

  if (url === '/' || url === '/status') {
    return sendJson(res, 200, {
      ok: true,
      service: 'jaytendo-backend-test-server',
      network: 'jaytendo',
      mode: 'local-test',
      message: 'Jaytendo test server reachable. This is a placeholder server for plugin/server testing.',
      request: {
        method,
        host,
        url
      }
    });
  }

  // Generic placeholder for plugin/service endpoint probes during testing.
  return sendJson(res, 200, {
    ok: true,
    service: 'jaytendo-backend-test-server',
    mode: 'placeholder-endpoint',
    message: 'Request received by Jaytendo test server (no real service logic implemented yet).',
    request: {
      method,
      host,
      url,
      userAgent: req.headers['user-agent'] || null,
      contentType: req.headers['content-type'] || null
    }
  });
});

server.listen(PORT, HOST, () => {
  logLine(`Jaytendo test server listening on http://${HOST}:${PORT}`);
  logLine(`Health: http://127.0.0.1:${PORT}/health`);
  logLine('This is a free local test server (runs while your PC is on).');
});
