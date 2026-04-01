import { createBrowserClient } from '@supabase/ssr';
import { env } from '$env/dynamic/public';

/** @type {import('@supabase/supabase-js').SupabaseClient | undefined} */
let supabaseBrowserClient;

export function getSupabaseBrowserClient() {
	const PUBLIC_SUPABASE_URL = env.PUBLIC_SUPABASE_URL;
	const PUBLIC_SUPABASE_ANON_KEY = env.PUBLIC_SUPABASE_ANON_KEY;

	if (!PUBLIC_SUPABASE_URL || !PUBLIC_SUPABASE_ANON_KEY) {
		throw new Error(
			'Missing Supabase env vars. Set PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY in your .env file.'
		);
	}

	if (!supabaseBrowserClient) {
		supabaseBrowserClient = createBrowserClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY);
	}

	return supabaseBrowserClient;
}
