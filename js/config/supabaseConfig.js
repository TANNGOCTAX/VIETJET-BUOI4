/**
 * Public client-side Supabase configuration.
 *
 * Security notice:
 * - Only the Project URL and Publishable (anon) Key are placed here.
 * - NEVER place database passwords or service_role secret keys in frontend code.
 * - Table access is strictly governed by Supabase Row Level Security (RLS) policies.
 */

export const SUPABASE_CONFIG = {
  url: 'https://qvbgixyxfvuonjjofrmz.supabase.co',
  publishableKey: 'sb_publishable_DO503z2k-cp6RqQiutIhTQ_f8ECJq2L',
  enabled: true,
};
