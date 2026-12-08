import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(PROJECT_DIR, 'dist');
const PROFILE_DIR = path.join(PROJECT_DIR, '.app-profile');
const HOST = '127.0.0.1';
const PORT = 41753;
const APP_URL = `http://${HOST}:${PORT}/`;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
};

function isExecutableFile(filePath) {
  if (!filePath) return false;
  try {
    fs.accessSync(filePath, process.platform === 'win32' ? fs.constants.F_OK : fs.constants.X_OK);
    return fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function findInPath(names) {
  const dirs = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  for (const name of names) {
    for (const dir of dirs) {
      const full = path.join(dir, name);
      if (isExecutableFile(full)) return full;
    }
  }
  return null;
}

function findBrowserExecutable() {
  if (process.platform === 'win32') {
    const candidates = [
      path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    ];
    return candidates.find((p) => isExecutableFile(p)) || null;
  }

  if (process.platform === 'linux') {
    const fromPath = findInPath([
      'google-chrome',
      'google-chrome-stable',
      'chromium',
      'chromium-browser',
      'microsoft-edge',
      'microsoft-edge-stable',
      'brave-browser',
    ]);
    if (fromPath) return fromPath;

    // Common Ubuntu / Fedora / Snap / Flatpak paths
    const linuxCandidates = [
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
      '/snap/bin/chromium',
      '/usr/bin/microsoft-edge',
      '/usr/bin/brave-browser',
      '/var/lib/flatpak/exports/bin/com.google.Chrome',
      '/var/lib/flatpak/exports/bin/org.chromium.Chromium',
      '/var/lib/flatpak/exports/bin/com.microsoft.Edge',
      '/var/lib/flatpak/exports/bin/com.brave.Browser',
    ];
    return linuxCandidates.find((p) => isExecutableFile(p)) || null;
  }

  if (process.platform === 'darwin') {
    const macCandidates = [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
      '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    ];
    return macCandidates.find((p) => isExecutableFile(p)) || null;
  }

  return null;
}

function isServerAlreadyRunning() {
  return new Promise((resolve) => {
    const req = http.get({ host: HOST, port: PORT, path: '/__health', timeout: 400 }, (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (urlPath === '/__health') {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('ok');
        return;
      }

      const relPath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const fullPath = path.resolve(DIST_DIR, relPath);

      if (!fullPath.startsWith(DIST_DIR + path.sep) && fullPath !== DIST_DIR) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
      }

      fs.stat(fullPath, (err, stat) => {
        if (err || !stat.isFile()) {
          const fallback = path.join(DIST_DIR, 'index.html');
          fs.readFile(fallback, (fbErr, data) => {
            if (fbErr) {
              res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
              res.end('Not Found');
              return;
            }
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(data);
          });
          return;
        }

        const ext = path.extname(fullPath).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Cache-Control': 'no-cache',
        });
        fs.createReadStream(fullPath).pipe(res);
      });
    });

    server.on('error', reject);
    server.listen(PORT, HOST, () => resolve(server));
  });
}

async function main() {
  if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    console.error('dist/index.html not found. Run "npm run build" first.');
    process.exit(1);
  }

  const alreadyUp = await isServerAlreadyRunning();
  let server = null;
  if (!alreadyUp) {
    server = await startStaticServer();
  }

  const shutdown = () => {
    if (server) {
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(0), 1000).unref();
    } else {
      process.exit(0);
    }
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  const browserExe = findBrowserExecutable();
  if (!browserExe) {
    // Fallback for Firefox-only Ubuntu/Fedora desktops or macOS default browser
    const opener = process.platform === 'linux' ? findInPath(['xdg-open']) : process.platform === 'darwin' ? '/usr/bin/open' : null;
    if (opener) {
      const openerChild = spawn(opener, [APP_URL], { stdio: 'ignore', detached: true });
      openerChild.unref();
      console.log(`Opened ${APP_URL} in your default browser. Press Ctrl+C to stop the local server.`);
      if (!server) process.exit(0);
      return;
    }
    console.error(`No supported browser found. Open ${APP_URL} manually.`);
    if (!server) process.exit(0);
    return;
  }

  fs.mkdirSync(PROFILE_DIR, { recursive: true });

  const child = spawn(
    browserExe,
    [
      `--app=${APP_URL}`,
      `--user-data-dir=${PROFILE_DIR}`,
      '--window-size=1440,900',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--disable-background-mode',
    ],
    {
      stdio: 'ignore',
      windowsHide: false,
    }
  );

  child.on('exit', shutdown);
  child.on('error', shutdown);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
