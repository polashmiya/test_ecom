// DEVELOPMENT ONLY: starts the mock Store API and `next dev` pointed at it.
// Usage: npm run dev:mock            (extra args go to next dev, e.g. -- -p 3001)
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = process.env.MOCK_API_PORT || '4010';

const mock = spawn(process.execPath, ['mock/store-api.cjs'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, PORT: port },
});

const next = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit',
  env: {
    ...process.env,
    NEXT_PUBLIC_API_BASE_URL: `http://localhost:${port}`,
    NEXT_PUBLIC_DOMAIN_OVERRIDE: 'shop.princebazar.com',
  },
});

const stop = () => {
  mock.kill();
  next.kill();
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
next.on('exit', (code) => {
  mock.kill();
  process.exit(code ?? 0);
});
