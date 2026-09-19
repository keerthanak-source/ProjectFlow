import {
  createClient,
  type SupabaseClient,
} from '@supabase/supabase-js';

let supabaseServer: SupabaseClient | null = null;

function getEnv(...names: string[]): string {
  for (const name of names) {
    const value = process.env[name]?.trim();

    if (value) {
      return value;
    }
  }

  throw new Error(
    `Missing required environment variable. Expected one of: ${names.join(
      ', ',
    )}`,
  );
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.SUPABASE_URL?.trim();

  const key =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  return Boolean(url && key);
}

export function getSupabaseServer(): SupabaseClient {
  if (supabaseServer) {
    return supabaseServer;
  }

  let url = getEnv('SUPABASE_URL');

  const secretKey = getEnv(
    'SUPABASE_SECRET_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
  );

  // ----------------------------------------------------------
  // IMPORTANT:
  // Supabase URL must be the project URL only.
  //
  // Example:
  // https://your-project.supabase.co
  //
  // Remove accidental /rest/v1, trailing API paths, etc.
  // ----------------------------------------------------------

  url = url
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/rest\/v1$/i, '');

  // ----------------------------------------------------------
  // Create server-side Supabase client
  // ----------------------------------------------------------

  supabaseServer = createClient(
    url,
    secretKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },

      global: {
        headers: {
          'X-Client-Info':
            'projectflow-server',
        },
      },
    },
  );

  return supabaseServer;
}