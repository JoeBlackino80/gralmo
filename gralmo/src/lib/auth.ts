// ─── GRALMO air – admin authentication (Supabase Auth / GoTrue REST) ─────────
// Plain-fetch wrapper so we don't need supabase-js in the bundle.

import { SUPABASE_URL, SUPABASE_ANON_KEY, backendEnabled } from "./config";

const AUTH = `${SUPABASE_URL}/auth/v1`;
const STORE_KEY = "gralmo-admin-auth";

export interface AdminSession {
  token: string;
  email: string;
}

const authHeaders = () => ({
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  "Content-Type": "application/json",
});

/** E-maily, ktoré sa smú dostať do admin panela. */
export const ADMIN_EMAILS = ["admin@gralmo.com"];

export async function adminSignIn(
  email: string,
  password: string
): Promise<AdminSession | null> {
  if (!backendEnabled) return null;
  try {
    const r = await fetch(`${AUTH}/token?grant_type=password`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ email, password }),
    });
    if (!r.ok) return null;
    const data = await r.json();
    if (!data?.access_token || !data?.user?.email) return null;
    const session: AdminSession = {
      token: data.access_token as string,
      email: data.user.email as string,
    };
    if (!ADMIN_EMAILS.includes(session.email)) return null; // nie admin
    localStorage.setItem(STORE_KEY, JSON.stringify(session));
    return session;
  } catch {
    return null;
  }
}

/** Načíta uloženú reláciu a overí ju proti Supabase (platnosť tokenu). */
export async function adminSession(): Promise<AdminSession | null> {
  if (!backendEnabled) return null;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as AdminSession;
    const r = await fetch(`${AUTH}/user`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${session.token}`,
      },
    });
    if (!r.ok) {
      localStorage.removeItem(STORE_KEY);
      return null;
    }
    const user = await r.json();
    if (!user?.email || !ADMIN_EMAILS.includes(user.email)) {
      localStorage.removeItem(STORE_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export async function adminSignOut(): Promise<void> {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const session = JSON.parse(raw) as AdminSession;
      await fetch(`${AUTH}/logout`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${session.token}`,
        },
      });
    }
  } catch {
    /* ignore */
  }
  localStorage.removeItem(STORE_KEY);
}
