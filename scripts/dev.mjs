import { spawn } from 'node:child_process';

const children = [];

function start(name, cmd, args) {
  const proc = spawn(cmd, args, { stdio: 'inherit', shell: true });
  proc.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });
  children.push(proc);
  return proc;
}

start('api', 'node', ['server/index.mjs']);
start('vite', 'npx', ['vite']);

function shutdown() {
  for (const child of children) {
    try {
      child.kill();
    } catch {
      // ignore
    }
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
