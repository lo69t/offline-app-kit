/* سيرفر محلي صغير: يقدّم ملفات مجلد public على 127.0.0.1 بس، ويفتح المتصفح.
 * بدون أي اعتماديات خارجية.
 *
 * الاستخدام:  node app/server.js [--port 7777] [--no-open]
 */
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { exec } = require('node:child_process');

const PUBLIC_DIR = path.join(__dirname, 'public');
const HOST = '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon'
};

function parseArgs(argv) {
  const args = { port: 7777, open: true };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--port' && argv[i + 1]) args.port = Number(argv[++i]);
    else if (argv[i] === '--no-open') args.open = false;
  }
  return args;
}

function send(res, status, body, type) {
  res.writeHead(status, {
    'Content-Type': type || 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(body);
}

function openBrowser(url) {
  const command = process.platform === 'win32'
    ? 'start "" "' + url + '"'
    : process.platform === 'darwin' ? 'open "' + url + '"' : 'xdg-open "' + url + '"';
  exec(command, () => {});
}

function createServer() {
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://' + HOST);
    let filePath = path.join(PUBLIC_DIR, decodeURIComponent(url.pathname));

    // منع الخروج من مجلد public
    if (!filePath.startsWith(PUBLIC_DIR)) return send(res, 403, 'ممنوع');

    if (url.pathname === '/api/ping') {
      return send(res, 200, JSON.stringify({ ok: true, time: new Date().toISOString() }), MIME['.json']);
    }

    fs.stat(filePath, (error, stat) => {
      if (!error && stat.isDirectory()) filePath = path.join(filePath, 'index.html');
      fs.readFile(filePath, (readError, data) => {
        if (readError) return send(res, 404, 'الصفحة غير موجودة');
        const type = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
        send(res, 200, data, type);
      });
    });
  });
}

function start(port, triesLeft, shouldOpen) {
  const server = createServer();
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE' && triesLeft > 0) {
      start(port + 1, triesLeft - 1, shouldOpen);
    } else {
      console.error('تعذر تشغيل السيرفر:', error.message);
      process.exit(1);
    }
  });
  server.listen(port, HOST, () => {
    const url = 'http://' + HOST + ':' + port + '/';
    console.log('البرنامج شغال على ' + url);
    console.log('اقفل النافذة دي عشان توقف البرنامج.');
    if (shouldOpen) openBrowser(url);
  });
}

const startArgs = parseArgs(process.argv);
start(startArgs.port, 5, startArgs.open);
