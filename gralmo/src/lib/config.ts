// ─── GRALMO air – backend connection ─────────────────────────────────────────
// Fill in after the Supabase project is created (Project Settings → API).
// When SUPABASE_URL is empty, the app transparently falls back to
// per-browser storage (localStorage), so the site works before setup.

export const SUPABASE_URL = "https://bshwmzmwugcgawisomnt.supabase.co";
export const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzaHdtem13dWdjZ2F3aXNvbW50Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE2MzgxNzEsImV4cCI6MjEwNzIxNDE3MX0.plE1Pb0KiryBCOhAp45Ohu5T3i4aRPvxI1XG8ShCixg"; // public anon key, safe to ship in the client

export const backendEnabled = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

// Samostatné GA4 konto a vlastníctvo GRALMO, webový stream gralmo.com.
// Prázdne ID = žiadne odosielanie do Googlu.
export const GA4_MEASUREMENT_ID = "G-T09QJ65SZN";

// ─── Platba bankovým prevodom ────────────────────────────────────────────────
// Pokyny k platbe sa zobrazujú v potvrdení rezervácie, v správe rezervácie
// a v potvrdzovacom e-maile. Kým je IBAN prázdny, stránka zobrazí len
// všeobecnú poznámku (žiadne falošné číslo účtu).
export const PAYMENT_IBAN = "";
export const PAYMENT_BANK = "";
export const PAYMENT_BENEFICIARY = "GRALMO AIR";
