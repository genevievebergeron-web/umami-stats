import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { GET } from './route';

const SECRET = 's'.repeat(40);
const mocks = vi.hoisted(() => ({
  runRetention: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock('@/lib/prisma', () => ({
  default: { transaction: mocks.transaction },
  getSchema: () => null,
}));

vi.mock('@/lib/retention', async importOriginal => ({
  ...(await importOriginal<typeof import('@/lib/retention')>()),
  runRetention: mocks.runRetention,
}));

beforeEach(() => {
  vi.stubEnv('RETENTION_SECRET', SECRET);
  mocks.transaction.mockImplementation(fn => fn('tx'));
  mocks.runRetention.mockResolvedValue({ counts: {} });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

const call = (query: string, headers?: HeadersInit) =>
  GET(new Request(`http://localhost/api/cron/retention${query}`, { headers }));

test('disabled without a long enough secret', async () => {
  vi.stubEnv('RETENTION_SECRET', 'short');
  expect((await call(`?secret=short`)).status).toBe(503);
  expect(mocks.runRetention).not.toHaveBeenCalled();
});

test('rejects a missing or wrong secret', async () => {
  expect((await call('')).status).toBe(401);
  expect((await call(`?secret=${'x'.repeat(40)}`)).status).toBe(401);
  expect(mocks.runRetention).not.toHaveBeenCalled();
});

test('dry run by default', async () => {
  expect((await call(`?secret=${SECRET}`)).status).toBe(200);
  expect(mocks.runRetention).toHaveBeenCalledWith('tx', {
    websiteId: '352a3bc1-e204-45e8-b23e-ec2bc50a2b3d',
    write: false,
    schema: null,
  });
});

test('write only with mode=write, bearer accepted', async () => {
  await call('?mode=write', { authorization: `Bearer ${SECRET}` });
  expect(mocks.runRetention).toHaveBeenCalledWith('tx', expect.objectContaining({ write: true }));
});

test('site=secr targets only the SECR website', async () => {
  expect((await call(`?secret=${SECRET}&site=secr`)).status).toBe(200);
  expect(mocks.runRetention).toHaveBeenCalledWith('tx', {
    websiteId: 'ca963704-5f6c-4326-8828-8ee75e182afb',
    write: false,
    schema: null,
  });
});

test('site=gb targets only the genevievebergeron.ca website', async () => {
  expect((await call(`?secret=${SECRET}&site=gb`)).status).toBe(200);
  expect(mocks.runRetention).toHaveBeenCalledWith('tx', {
    websiteId: '115d7df9-da81-4dda-ab6f-aefd3104030c',
    write: false,
    schema: null,
  });
});

test('refuses an unknown site without touching the database', async () => {
  for (const site of ['other', 'constructor', '__proto__', '']) {
    expect((await call(`?secret=${SECRET}&site=${site}`)).status).toBe(400);
  }
  expect(mocks.runRetention).not.toHaveBeenCalled();
});
