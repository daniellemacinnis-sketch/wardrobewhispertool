/** Removes an account: its private photos, its rows and the sign-in itself. */
export async function deleteAccountData(userId: string) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const storage = supabaseAdmin.storage.from('wardrobe-private');
  const folders = [userId];
  const paths: string[] = [];

  while (folders.length) {
    const folder = folders.pop()!;
    let offset = 0;
    while (true) {
      const { data: entries, error } = await storage.list(folder, { limit: 1000, offset });
      if (error) throw error;
      for (const entry of entries) {
        const path = `${folder}/${entry.name}`;
        if (entry.id === null) folders.push(path);
        else paths.push(path);
      }
      if (entries.length < 1000) break;
      offset += 1000;
    }
  }

  for (let index = 0; index < paths.length; index += 100) {
    const { error } = await storage.remove(paths.slice(index, index + 100));
    if (error) throw error;
  }

  for (const table of ['wardrobe_shares', 'wardrobes', 'account_activity', 'feedback', 'user_roles'] as const) {
    const { error } = await supabaseAdmin.from(table).delete().eq('user_id', userId);
    if (error) throw error;
  }
  const { error: profileError } = await supabaseAdmin.from('profiles').delete().eq('id', userId);
  if (profileError) throw profileError;
  const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
  if (error) throw error;
}
