/**
 * Shared Auth Utilities for Edge Functions
 *
 * Verifies the caller's Supabase JWT from the Authorization header and
 * returns the verified user.  All Edge Functions MUST call this instead
 * of accepting a user_id from the request body.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

declare const Deno: any;

export interface VerifiedUser {
  id: string;
  email?: string;
}

/**
 * Extract and verify the Bearer token from the request.
 * Returns the verified Supabase user or throws with a 401 Response.
 */
export async function requireAuth(req: Request): Promise<VerifiedUser> {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Response(
      JSON.stringify({ error: 'Missing or invalid Authorization header' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const token = authHeader.replace('Bearer ', '');

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Response(
      JSON.stringify({ error: 'Supabase credentials not configured' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Use an anon client so the JWT is validated against Supabase Auth
  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  const { data: { user }, error } = await userClient.auth.getUser();

  if (error || !user) {
    throw new Response(
      JSON.stringify({ error: 'Unauthorized' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  return { id: user.id, email: user.email };
}
