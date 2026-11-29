import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { syncBrevoForUser } from './brevo.server';

export const syncBrevo = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ emailConsent: z.boolean().optional() }).parse(d ?? {}))
  .handler(async ({ context, data }) => ({ status: await syncBrevoForUser(context.userId, data.emailConsent) }));
