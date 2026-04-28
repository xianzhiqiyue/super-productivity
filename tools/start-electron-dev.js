#!/usr/bin/env node
/*
 * Starts the Angular dev server, waits until it is reachable, then launches
 * Electron in DEV mode. This avoids Electron loading chrome-error://chromewebdata
 * when `npm start` is run before localhost:4200 is ready.
 */
const { spawn } = require('child_process');
const http = require('http');
const path = require('path');

const FRONTEND_URL = process.env.SP_DEV_SERVER_URL || 'http://127.0.0.1:4200/';
const WAIT_TIMEOUT_MS = Number(process.env.SP_DEV_SERVER_TIMEOUT_MS || 120000);
const WAIT_INTERVAL_MS = 500;
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const electronCmd = path.join(
  process.cwd(),
  'node_modules',
  '.bin',
  process.platform === 'win32' ? 'electron.cmd' : 'electron',
);

let frontendProcess;
let electronProcess;
let isShuttingDown = false;

const log = (msg) => console.log(`[start-electron-dev] ${msg}`);

const killProcess = (child) => {
  if (!child || child.killed) return;
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/f', '/t'], { stdio: 'ignore' });
  } else {
    child.kill('SIGTERM');
  }
};

const shutdown = (code = 0) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  killProcess(electronProcess);
  killProcess(frontendProcess);
  setTimeout(() => process.exit(code), 100);
};

const isFrontendReachable = (url) =>
  new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve(!!res.statusCode && res.statusCode < 500);
    });

    req.on('error', () => resolve(false));
    req.setTimeout(WAIT_INTERVAL_MS, () => {
      req.destroy();
      resolve(false);
    });
  });

const waitForFrontend = (url) =>
  new Promise((resolve, reject) => {
    const startedAt = Date.now();

    const tryRequest = () => {
      const req = http.get(url, (res) => {
        res.resume();
        if (res.statusCode && res.statusCode < 500) {
          resolve();
        } else {
          retry();
        }
      });

      req.on('error', retry);
      req.setTimeout(WAIT_INTERVAL_MS, () => {
        req.destroy();
        retry();
      });
    };

    const retry = () => {
      if (Date.now() - startedAt > WAIT_TIMEOUT_MS) {
        reject(new Error(`Timed out waiting for Angular dev server at ${url}`));
        return;
      }
      setTimeout(tryRequest, WAIT_INTERVAL_MS);
    };

    tryRequest();
  });

const spawnFrontend = () => {
  log('Starting Angular dev server on port 4200…');
  frontendProcess = spawn(npmCmd, ['run', 'startFrontend'], {
    stdio: 'inherit',
    shell: false,
  });

  frontendProcess.on('exit', (code, signal) => {
    if (isShuttingDown) return;
    console.error(`[start-electron-dev] Angular dev server exited (${signal || code}).`);
    shutdown(typeof code === 'number' ? code : 1);
  });
};

const spawnElectron = () => {
  log('Angular dev server is ready. Launching Electron…');
  electronProcess = spawn(electronCmd, ['.', '--no-sandbox'], {
    stdio: 'inherit',
    shell: false,
    env: {
      ...process.env,
      NODE_ENV: 'DEV',
    },
  });

  electronProcess.on('exit', (code, signal) => {
    if (isShuttingDown) return;
    log(`Electron exited (${signal || code}). Stopping Angular dev server…`);
    shutdown(typeof code === 'number' ? code : 0);
  });
};

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
process.on('exit', () => {
  killProcess(electronProcess);
  killProcess(frontendProcess);
});

(async () => {
  if (await isFrontendReachable(FRONTEND_URL)) {
    log(`Using existing Angular dev server at ${FRONTEND_URL}`);
    spawnElectron();
    return;
  }

  spawnFrontend();
  try {
    await waitForFrontend(FRONTEND_URL);
    spawnElectron();
  } catch (err) {
    console.error(`[start-electron-dev] ${err.message}`);
    shutdown(1);
  }
})();
