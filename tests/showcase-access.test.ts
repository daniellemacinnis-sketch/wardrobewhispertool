import { expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';

// Integration checks against the current database, not migration source text.
function query(sql: string): Array<Record<string, unknown>> {
  return JSON.parse(execFileSync('lovable', ['supabase', 'query', sql], { encoding: 'utf8' })) as Array<Record<string, unknown>>;
}

test('new showcase shares default to unpublished', () => {
  const rows = query("select column_default, is_nullable from information_schema.columns where table_schema='public' and table_name='wardrobe_shares' and column_name='is_published'");
  expect(rows).toHaveLength(1);
  expect(rows[0]?.['column_default']).toBe('false');
  expect(rows[0]?.['is_nullable']).toBe('NO');
});

test('friends can only read explicitly published showcase rows that are listed in the gallery', () => {
  const rows = query("select qual from pg_policies where schemaname='public' and tablename='wardrobe_shares' and cmd='SELECT' and 'anon'=any(roles)");
  expect(rows).toHaveLength(1);
  expect(rows[0]?.['qual']).toBe('((is_published = true) AND (listed = true))');
});

test('signed-in readers see published, listed rows or their own rows', () => {
  const rows = query("select qual from pg_policies where schemaname='public' and tablename='wardrobe_shares' and cmd='SELECT' and 'authenticated'=any(roles)");
  expect(rows).toHaveLength(1);
  expect(rows[0]?.['qual']).toBe('(((is_published = true) AND (listed = true)) OR (user_id = ( SELECT auth.uid() AS uid)))');
});