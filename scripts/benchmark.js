/*
 * Simple runtime benchmark comparing strip-ansi-modern vs a naive SGR-only regex.
 * Run after build:
 *   npm run build && node scripts/benchmark.js
 */

import { hrtime } from 'node:process';

async function loadStrip() {
  const mod = await import('../dist/index.mjs');
  return mod.default;
}

function naiveStrip(input) {
  return input.replace(/\x1B\[[0-9;]*m/g, '');
}

function sample(size = 5000) {
  const colors = ['31', '32', '33', '34', '35', '36', '1;34', '0'];
  const ctrls = ['2K', '1A', 'H'];
  let s = '';
  for (let i = 0; i < size; i++) {
    const c = colors[i % colors.length];
    const ctrl = ctrls[i % ctrls.length];
    s += `foo\x1B[${c}mbar\x1B[0m baz\x1B[${ctrl}] qux `;
    if (i % 1000 === 0) s += `\x1B]0;Title ${i}\x07`;
  }
  return s;
}

(async () => {
  const stripAnsi = await loadStrip();
  const input = sample(20000);

  const t1 = hrtime.bigint();
  const a = stripAnsi(input);
  const t2 = hrtime.bigint();

  const t3 = hrtime.bigint();
  const b = naiveStrip(input);
  const t4 = hrtime.bigint();

  console.log('Lengths equal:', a.length === b.length);
  console.log('strip-ansi-modern:', Number(t2 - t1) / 1e6, 'ms');
  console.log('naive regex:       ', Number(t4 - t3) / 1e6, 'ms');
})();
