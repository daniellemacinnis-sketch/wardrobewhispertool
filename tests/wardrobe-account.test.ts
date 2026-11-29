import { beforeEach, expect, mock, test } from 'bun:test';

const writes: { table: string; row: Record<string, unknown> }[] = [];
mock.module('@/integrations/supabase/client', () => ({ supabase: {
  from: (table: string) => ({
    select: () => ({ eq: () => ({
      maybeSingle: async () => ({ data: null, error: null }),
      single: async () => ({ data: { display_name: 'Test', preferences: {} }, error: null }),
    }) }),
    upsert: async (row: Record<string, unknown>) => { writes.push({ table, row }); return { error: null }; },
    update: () => ({ eq: async () => ({ error: null }) }),
  }),
  storage: { from: () => ({ createSignedUrl: async () => ({ data: { signedUrl: 'https://example.test/photo' }, error: null }) }) },
} }));

const { accountRead, accountWrite, flushAccount, initializeAccount } = await import('../src/lib/wardrobe/account-store');
const { exportSelection } = await import('../src/lib/wardrobe/export');
const { canEditWardrobe } = await import('../src/lib/wardrobe/store');

beforeEach(async () => {
  writes.length = 0;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => null, setItem: () => {} } });
  await initializeAccount(null);
});

test('a saved wardrobe belongs to the signed-in account, not an input owner', async () => {
  await initializeAccount('owner-a');
  accountWrite('ww:items:v1', []);
  await flushAccount();
  expect(writes[0]?.table).toBe('wardrobes');
  expect(writes[0]?.row['user_id']).toBe('owner-a');
});

test('switching accounts clears the previous private wardrobe', async () => {
  await initializeAccount('owner-a');
  accountWrite('ww:saved:v1', [{ private: 'outfit-a' }]);
  await flushAccount();
  await initializeAccount('owner-b');
  expect(accountRead('ww:saved:v1', [])).toEqual([]);
});

test('sign-out never copies the private wardrobe to device guest storage', async () => {
  const guestWrites: string[] = [];
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => null, setItem: (key: string) => guestWrites.push(key) } });
  await initializeAccount('owner-a');
  accountWrite('ww:items:v1', []);
  await flushAccount();
  await initializeAccount(null);
  expect(guestWrites).toEqual([]);
});

test('signed-out sample wardrobes are read-only and account wardrobes are editable', () => {
  expect(canEditWardrobe(null)).toBe(false);
  expect(canEditWardrobe('owner-a')).toBe(true);
});

test('exports contain only explicitly selected pieces', () => {
  const item = { id: 'a', name: 'Shirt', category: 'top', color: 'ivory', colorHex: '#eee', pattern: 'solid', season: 'all', warmth: 'light', formality: 'casual', createdAt: 0 } as const;
  expect(exportSelection([item, { ...item, id: 'b' }], ['b']).map((piece) => piece.id)).toEqual(['b']);
  expect(exportSelection([item], [])).toEqual([]);
});