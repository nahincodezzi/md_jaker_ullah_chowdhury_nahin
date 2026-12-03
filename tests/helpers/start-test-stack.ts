import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { startMockSupabaseServer } from './mock-supabase-server';
import { TEST_ENV } from '../e2e/test-env';

function runCommandAsync(cmd: string, args: string[], env: NodeJS.ProcessEnv): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: 'inherit', env, shell: true });
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} ${args.join(' ')} exited with code ${code}`));
    });
    child.on('error', reject);
  });
}

async function main() {
  const mock = await startMockSupabaseServer({
    port: TEST_ENV.MOCK_SUPABASE_PORT,
    adminEmail: TEST_ENV.ADMIN_EMAIL,
    adminPassword: TEST_ENV.ADMIN_PASSWORD,
    anonKey: TEST_ENV.ANON_KEY,
    serviceKey: TEST_ENV.SERVICE_KEY,
  });

  const env: NodeJS.ProcessEnv = {
    ...process.env,
    SUPABASE_URL: TEST_ENV.MOCK_SUPABASE_URL,
    SUPABASE_ANON_KEY: TEST_ENV.ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: TEST_ENV.SERVICE_KEY,
    ADMIN_PATH: TEST_ENV.ADMIN_PATH,
    ADMIN_EMAIL: TEST_ENV.ADMIN_EMAIL,
    REVALIDATE_SECRET: TEST_ENV.REVALIDATE_SECRET,
    CRON_SECRET: TEST_ENV.CRON_SECRET,
    NEXT_PUBLIC_SITE_URL: TEST_ENV.APP_URL,
  };

  console.log('[test-stack] Seeding mock Supabase HTTP server...');
  await runCommandAsync('npx', ['tsx', 'supabase/seed.ts'], env);

  await fs.rm(path.resolve(process.cwd(), '.next'), { recursive: true, force: true });
  console.log('[test-stack] Building Next.js production bundle...');
  await runCommandAsync('npx', ['next', 'build'], env);

  console.log(`[test-stack] Starting Next.js on ${TEST_ENV.APP_URL}...`);
  const nextProc = spawn('npx', ['next', 'start', '-p', String(TEST_ENV.APP_PORT), '-H', '127.0.0.1'], {
    stdio: 'inherit',
    env,
    shell: true,
  });

  const shutdown = async () => {
    nextProc.kill('SIGTERM');
    await mock.close();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());

  nextProc.on('exit', async (code) => {
    await mock.close();
    process.exit(code ?? 0);
  });
}

main().catch((err) => {
  console.error('[test-stack] Fatal:', err);
  process.exit(1);
});
