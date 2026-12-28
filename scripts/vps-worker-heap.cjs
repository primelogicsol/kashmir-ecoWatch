/**
 * Ensures Next.js static-generation child workers (spawned via jest-worker /
 * child_process.fork with isolatedMemory: true) receive an explicit V8 heap cap
 * (default 3584 MB) on 8 GB VPS hosts where Node's default 2048 MB cap is
 * ~150 MB below the 2,335-route static prerender peak.
 */
const cp = require('node:child_process');

const heapMb = Number(process.env.KEW_WORKER_HEAP_MB || 3584);
const origFork = cp.fork;

cp.fork = function patchedKewWorkerFork(modulePath, args, options) {
  if (Array.isArray(args)) {
    const opts = { ...(options || {}) };
    const execArgv = Array.isArray(opts.execArgv) ? [...opts.execArgv] : [];
    if (!execArgv.some((a) => a.includes('max-old-space-size'))) {
      execArgv.push(`--max-old-space-size=${heapMb}`);
    }
    opts.execArgv = execArgv;
    return origFork.call(this, modulePath, args, opts);
  }
  const opts = { ...(args || {}) };
  const execArgv = Array.isArray(opts.execArgv) ? [...opts.execArgv] : [];
  if (!execArgv.some((a) => a.includes('max-old-space-size'))) {
    execArgv.push(`--max-old-space-size=${heapMb}`);
  }
  opts.execArgv = execArgv;
  return origFork.call(this, modulePath, opts);
};
