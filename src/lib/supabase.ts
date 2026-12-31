import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();
const rawCopilotEndpoint = (import.meta.env.VITE_COPILOT_ENDPOINT ?? '').trim();

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const isSupabaseConfigured: boolean = isValidHttpUrl(rawUrl) && rawAnonKey.length > 0;

export const supabaseConfigError: string | null = isSupabaseConfigured
  ? null
  : !rawUrl && !rawAnonKey
    ? 'Supabase is not configured (missing VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY). Local Copilot, games, and printables still work.'
    : !isValidHttpUrl(rawUrl)
      ? 'VITE_SUPABASE_URL is missing or not a valid http(s) URL.'
      : 'VITE_SUPABASE_ANON_KEY is missing.';

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey)
  : null;

export const supabaseAnonKey: string = rawAnonKey;

/**
 * Returns the server-side Copilot endpoint if configured, either explicitly via
 * VITE_COPILOT_ENDPOINT or derived from VITE_SUPABASE_URL.
 */
export function getCopilotEndpoint(): string | null {
  if (rawCopilotEndpoint && isValidHttpUrl(rawCopilotEndpoint)) {
    return rawCopilotEndpoint.replace(/\/$/, '');
  }
  if (isSupabaseConfigured) {
    return `${rawUrl.replace(/\/$/, '')}/functions/v1/copilot`;
  }
  return null;
}

export function isSupabaseEdgeEndpoint(endpoint: string): boolean {
  if (!isSupabaseConfigured) return false;
  return endpoint.startsWith(rawUrl.replace(/\/$/, ''));
}
