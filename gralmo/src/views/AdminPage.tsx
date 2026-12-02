import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BedDouble,
  Check,
  Copy,
  Download,
  Euro,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Plane,
  RefreshCw,
  Ticket,
  Trash2,
  Users,
  Webhook,
} from "lucide-react";
import {
  createPartnerKey,
  createWebhook,
  deleteWebhook,
  fetchAllHotelHolds,
  fetchAllReservations,
  fetchInviteRequests,
  fetchPartnerKeys,
  fetchWebhooks,
  setHotelHoldPaid,
  setPartnerKeyActive,
  setReservationPaid,
  setWebhookActive,
  WEBHOOK_EVENTS,
  type HotelHoldRow,
  type PartnerKeyRow,
  type ReservationRow,
  type WebhookRow,
} from "@/lib/api";
import { backendEnabled } from "@/lib/config";
import {
  adminSession,
  adminSignIn,
  adminSignOut,
  type AdminSession,
} from "@/lib/auth";

interface InviteRow {
  name: string;
  email: string;
  status: string;
  created_at: string;
}

const fmtDT = (iso: string) => {
  try {
    return new Date(iso).toLocaleString("en-GB", { hour12: false });
  } catch {
    return iso;
  }
};

/** Bezpečné CSV (bodkočiarka, úvodzovkovanie) a stiahnutie súboru. */
const csvCell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

function downloadCSV(filename: string, header: string[], rows: unknown[][]) {
  const csv = [header, ...rows]
    .map((r) => r.map(csvCell).join(";"))
    .join("\r\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function AdminPage() {
  // undefined = overujem uloženú reláciu, null = nepripojený, inak prihlásený admin
  const [session, setSession] = useState<AdminSession | null | undefined>(
    undefined
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void adminSession().then((s) => setSession(s));
  }, []);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const s = await adminSignIn(email.trim().toLowerCase(), password);
    setBusy(false);
    if (s) {
      setSession(s);
      setPassword("");
    } else {
      setErr("Wrong e-mail, password, or not an admin account.");
    }
  };

  const logout = async () => {
    await adminSignOut();
    setSession(null);
    setPassword("");
  };

  if (session === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-night-50/50 px-4 pt-16">
        <div className="card w-full max-w-sm p-8 text-center text-sm text-night-500">
          Checking session…
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-night-50/50 px-4 pt-16">
        <div className="card w-full max-w-sm p-8 text-center">
          <Lock className="mx-auto h-10 w-10 text-night-400" />
          <h1 className="mt-4 font-display text-xl font-extrabold">
            GRALMO air – Admin
          </h1>
          <p className="mt-1 text-sm text-night-500">Restricted area.</p>
          <form onSubmit={login} className="mt-5 space-y-3 text-start">
            <input
              type="email"
              className="input"
              placeholder="E-mail"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErr("");
              }}
              required
              autoComplete="username"
            />
            <input
              type="password"
              className="input"
              placeholder="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErr("");
              }}
              required
              autoComplete="current-password"
            />
            {err && <p className="text-sm font-semibold text-red-600">{err}</p>}
            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <Dashboard onLogout={logout} email={session.email} />;
}

function Dashboard({
  onLogout,
  email,
}: {
  onLogout: () => void;
  email: string;
}) {
  const [res, setRes] = useState<ReservationRow[] | null>(null);
  const [hotelHolds, setHotelHolds] = useState<HotelHoldRow[] | null>(null);
  const [invites, setInvites] = useState<InviteRow[] | null>(null);
  const [keys, setKeys] = useState<PartnerKeyRow[] | null>(null);
  const [whs, setWhs] = useState<WebhookRow[] | null>(null);
  const [whPartner, setWhPartner] = useState("");
  const [whUrl, setWhUrl] = useState("");
  const [whSecret, setWhSecret] = useState("");
  const [whEvents, setWhEvents] = useState<string[]>([...WEBHOOK_EVENTS]);
  const [whBusy, setWhBusy] = useState(false);
  const [whErr, setWhErr] = useState("");
  const [whOk, setWhOk] = useState("");
  const [newPartner, setNewPartner] = useState("");
  const [keyBusy, setKeyBusy] = useState(false);
  const [keyErr, setKeyErr] = useState("");
  const [createdKey, setCreatedKey] = useState("");
  const [copied, setCopied] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [r, h, i, k, w] = await Promise.all([
      fetchAllReservations(),
      fetchAllHotelHolds(),
      fetchInviteRequests(),
      fetchPartnerKeys(),
      fetchWebhooks(),
    ]);
    setRes(r);
    setHotelHolds(h);
    setInvites((i as InviteRow[] | null) ?? []);
    setKeys(k);
    setWhs(w);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /** Zaplatené / nezaplatené – toggle prehodením stĺpca paid v DB */
  const togglePaid = async (code: string, paid: boolean) => {
    const ok = await setReservationPaid(code, paid);
    if (ok) {
      setRes((list) => list?.map((r) => (r.code === code ? { ...r, paid } : r)) ?? null);
    }
  };

  const toggleHotelPaid = async (code: string, paid: boolean) => {
    const ok = await setHotelHoldPaid(code, paid);
    if (ok) {
      setHotelHolds(
        (list) => list?.map((r) => (r.code === code ? { ...r, paid } : r)) ?? null
      );
    }
  };

  if (!backendEnabled) {
    return (
      <div className="mx-auto max-w-3xl px-4 pb-20 pt-28">
        <div className="card p-8 text-center">
          Backend is not configured – cannot load data.
        </div>
      </div>
    );
  }

  const rows = res ?? [];
  const now = Date.now();

  const exportReservations = () => {
    downloadCSV(
      `gralmo-reservations-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "PNR",
        "Last name",
        "Route",
        "Flight",
        "Date",
        "Fare",
        "Pax",
        "Total EUR",
        "Hold until",
        "Status",
        "Paid",
        "Created",
      ],
      rows.map((r) => {
        const snap = r.snapshot as {
          from?: { code?: string };
          to?: { code?: string };
          flightNo?: string;
          date?: string;
        } | null;
        const status =
          r.status === "active" &&
          r.hold_until &&
          new Date(r.hold_until).getTime() <= now
            ? "expired"
            : r.status;
        return [
          r.code,
          r.last_name,
          `${snap?.from?.code ?? ""} -> ${snap?.to?.code ?? ""}`,
          snap?.flightNo ?? "",
          snap?.date ?? "",
          r.fare,
          r.pax,
          Number(r.total) || 0,
          r.hold_until ? fmtDT(r.hold_until) : "",
          status,
          r.paid ? "yes" : "no",
          fmtDT(r.created_at),
        ];
      })
    );
  };

  const exportInvites = () => {
    downloadCSV(
      `gralmo-requests-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Name", "Email", "Type", "Date"],
      (invites ?? []).map((i) => [
        i.name,
        i.email,
        i.status === "notify" ? "waitlist" : "partner application",
        fmtDT(i.created_at),
      ])
    );
  };
  const activeHolds = rows.filter(
    (r) =>
      r.status === "active" &&
      r.hold_until &&
      new Date(r.hold_until).getTime() > now
  ).length;
  const revenue = rows
    .filter((r) => r.status === "active")
    .reduce((s, r) => s + (Number(r.total) || 0), 0);
  const hRows = hotelHolds ?? [];
  const hotelActiveHolds = hRows.filter(
    (r) =>
      r.status === "active" &&
      r.hold_until &&
      new Date(r.hold_until).getTime() > now
  ).length;
  const hotelRevenue = hRows
    .filter((r) => r.status === "active")
    .reduce((s, r) => s + (Number(r.total) || 0), 0);
  const pendingInvites = (invites ?? []).filter((i) => i.status === "pending");
  const notifyList = (invites ?? []).filter((i) => i.status === "notify");

  const generateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartner.trim()) {
      setKeyErr("Enter the partner (company) name first.");
      return;
    }
    setKeyBusy(true);
    setKeyErr("");
    setCreatedKey("");
    const key = await createPartnerKey(newPartner);
    setKeyBusy(false);
    if (!key) {
      setKeyErr("Failed to create the key. Check connection and try again.");
      return;
    }
    setCreatedKey(key);
    setNewPartner("");
    setKeys(await fetchPartnerKeys());
  };

  const copyKey = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopied(key);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  const toggleKey = (row: PartnerKeyRow) => {
    setPartnerKeyActive(row.key, !row.active);
    setKeys(
      (prev) =>
        prev?.map((k) =>
          k.key === row.key ? { ...k, active: !row.active } : k
        ) ?? null
    );
  };

  const addWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!whPartner.trim() || !/^https:\/\/.+/.test(whUrl.trim())) {
      setWhErr("Enter the partner name and a valid https:// URL.");
      return;
    }
    if (whEvents.length === 0) {
      setWhErr("Select at least one event.");
      return;
    }
    setWhBusy(true);
    setWhErr("");
    setWhOk("");
    const ok = await createWebhook(whPartner, whUrl, whSecret, whEvents);
    setWhBusy(false);
    if (!ok) {
      setWhErr("Failed to add the subscription. Check connection and try again.");
      return;
    }
    setWhOk(`Subscription for ${whPartner.trim()} added — events are being delivered now.`);
    setWhPartner("");
    setWhUrl("");
    setWhSecret("");
    setWhEvents([...WEBHOOK_EVENTS]);
    setWhs(await fetchWebhooks());
  };

  const toggleWebhook = (row: WebhookRow) => {
    setWebhookActive(row.url, !row.active);
    setWhs(
      (prev) =>
        prev?.map((w) =>
          w.url === row.url ? { ...w, active: !row.active } : w
        ) ?? null
    );
  };

  const removeWebhook = (row: WebhookRow) => {
    if (!window.confirm(`Delete webhook subscription for ${row.partner}?`)) return;
    deleteWebhook(row.url);
    setWhs((prev) => prev?.filter((w) => w.url !== row.url) ?? null);
  };

  const stat = (Icon: typeof Ticket, label: string, value: string) => (
    <div className="card flex items-center gap-4 p-5">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-night-600/10 text-night-700">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-night-400">
          {label}
        </div>
        <div className="font-display text-xl font-extrabold">{value}</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-night-50/50 pb-20 pt-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold">
              <Plane className="h-6 w-6 text-night-600" /> GRALMO air – Admin
            </h1>
            <p className="text-sm text-night-500">
              Reservations, partner applications and waitlist.
              <span className="ml-1 font-semibold text-night-600">
                Signed in as {email}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={exportReservations}
              className="rounded-xl border border-night-200 px-4 py-2 text-sm font-bold text-night-600 hover:bg-night-50"
            >
              <Download className="mr-1 inline h-4 w-4" /> Reservations CSV
            </button>
            <button
              onClick={exportInvites}
              className="rounded-xl border border-night-200 px-4 py-2 text-sm font-bold text-night-600 hover:bg-night-50"
            >
              <Download className="mr-1 inline h-4 w-4" /> Requests CSV
            </button>
            <button onClick={load} className="btn-primary !py-2">
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />{" "}
              Refresh
            </button>
            <button
              onClick={onLogout}
              className="rounded-xl border border-night-200 px-4 py-2 text-sm font-bold text-night-600 hover:bg-night-50"
            >
              <LogOut className="mr-1 inline h-4 w-4" /> Lock
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stat(Ticket, "Reservations", String(rows.length))}
          {stat(Plane, "Active holds", String(activeHolds))}
          {stat(Ticket, "Revenue (active)", `€${Math.round(revenue)}`)}
          {stat(Users, "Invite requests", String(pendingInvites.length))}
          {stat(Mail, "Waitlist", String(notifyList.length))}
          {stat(BedDouble, "Hotel holds", String(hotelActiveHolds))}
          {stat(BedDouble, "Hotel revenue", `€${Math.round(hotelRevenue)}`)}
        </div>

        <div className="card mt-8 overflow-x-auto">
          <h2 className="border-b border-night-100 px-5 py-4 font-display text-lg font-extrabold">
            Reservations
          </h2>
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="text-start text-xs uppercase tracking-wider text-night-400">
                <th className="px-5 py-3 text-start">PNR</th>
                <th className="px-3 py-3 text-start">Last name</th>
                <th className="px-3 py-3 text-start">Route</th>
                <th className="px-3 py-3 text-start">Flight</th>
                <th className="px-3 py-3 text-start">Fare</th>
                <th className="px-3 py-3 text-start">Pax</th>
                <th className="px-3 py-3 text-start">Total</th>
                <th className="px-3 py-3 text-start">Hold until</th>
                <th className="px-3 py-3 text-start">Status</th>
                <th className="px-3 py-3 text-start">Paid</th>
                <th className="px-3 py-3 text-start">Created</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={11} className="px-5 py-8 text-center text-night-400">
                    {loading ? "Loading…" : "No reservations yet."}
                  </td>
                </tr>
              )}
              {rows.map((r) => {
                const snap = r.snapshot as {
                  from?: { code?: string; city?: string };
                  to?: { code?: string; city?: string };
                  flightNo?: string;
                  date?: string;
                } | null;
                const status =
                  r.status === "active" &&
                  r.hold_until &&
                  new Date(r.hold_until).getTime() <= now
                    ? "expired"
                    : r.status;
                return (
                  <tr
                    key={r.code}
                    className="border-t border-night-50 hover:bg-night-50/50"
                  >
                    <td className="px-5 py-3 font-bold">{r.code}</td>
                    <td className="px-3 py-3">{r.last_name}</td>
                    <td className="px-3 py-3">
                      {snap?.from?.code} → {snap?.to?.code}
                    </td>
                    <td className="px-3 py-3">
                      {snap?.flightNo}
                      <span className="text-night-400"> {snap?.date}</span>
                    </td>
                    <td className="px-3 py-3">{r.fare}</td>
                    <td className="px-3 py-3">{r.pax}</td>
                    <td className="px-3 py-3 font-semibold">
                      €{Number(r.total) || 0}
                    </td>
                    <td className="px-3 py-3">
                      {r.hold_until ? fmtDT(r.hold_until) : "—"}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          status === "active"
                            ? "bg-emerald-100 text-emerald-700"
                            : status === "cancelled"
                              ? "bg-night-100 text-night-500"
                              : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <button
                        onClick={() => void togglePaid(r.code, !r.paid)}
                        title={r.paid ? "Mark as unpaid" : "Mark as paid (bank transfer received)"}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition ${
                          r.paid
                            ? "bg-emerald-600 text-white hover:bg-emerald-700"
                            : "bg-night-100 text-night-600 hover:bg-amber-100 hover:text-amber-700"
                        }`}
                      >
                        <Euro className="h-3.5 w-3.5" />
                        {r.paid ? "paid" : "pending"}
                      </button>
                    </td>
                    <td className="px-3 py-3 text-night-500">
                      {fmtDT(r.created_at)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="card mt-8 overflow-x-auto">
          <h2 className="flex items-center gap-2 border-b border-night-100 px-5 py-4 font-display text-lg font-extrabold">
            <BedDouble className="h-5 w-5 text-night-600" /> Hotel holds
          </h2>
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="text-start text-xs uppercase tracking-wider text-night-400">
                <th className="px-5 py-3 text-start">Code</th>
                <th className="px-3 py-3 text-start">Last name</th>
                <th className="px-3 py-3 text-start">Hotel</th>
                <th className="px-3 py-3 text-start">Stay</th>
                <th className="px-3 py-3 text-start">Rooms</th>
                <th className="px-3 py-3 text-start">Total</th>
                <th className="px-3 py-3 text-start">Hold until</th>
                <th className="px-3 py-3 text-start">Status</th>
                <th className="px-3 py-3 text-start">Paid</th>
                <th className="px-3 py-3 text-start">Partner</th>
                <th className="px-3 py-3 text-start">Created</th>
              </tr>
            </thead>
            <tbody>
              {hRows.length === 0 && (
                <tr>
                  <td colSpan={11} className="px-5 py-8 text-center text-night-400">
                    {loading ? "Loading…" : "No hotel holds yet."}
                  </td>
                </tr>
              )}
              {hRows.map((r) => {
                const snap = r.snapshot as {
                  name?: string;
                  city?: string;
                  stars?: number;
                } | null;
                const status =
                  r.status === "active" &&
                  r.hold_until &&
                  new Date(r.hold_until).getTime() <= now
                    ? "expired"
                    : r.status;
                return (
                  <tr
                    key={r.code}
                    className="border-t border-night-50 hover:bg-night-50/50"
                  >
                    <td className="px-5 py-3 font-bold">{r.code}</td>
                    <td className="px-3 py-3">{r.last_name}</td>
                    <td className="px-3 py-3">
                      {snap?.name}
                      <span className="text-night-400">
                        {" "}
                        {snap?.city} {"★".repeat(snap?.stars ?? 0)}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      {r.checkin} → {r.checkout}
                    </td>
                    <td className="px-3 py-3">{r.rooms}</td>
                    <td className="px-3 py-3 font-semibold">
                      €{Number(r.total) || 0}
                    </td>
                    <td className="px-3 py-3">
                      {r.hold_until ? fmtDT(r.hold_until) : "—"}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          status === "active"
                            ? "bg-emerald-100 text-emerald-700"
                            : status === "cancelled"
                              ? "bg-night-100 text-night-500"
                              : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <button
                        onClick={() => void toggleHotelPaid(r.code, !r.paid)}
                        title={
                          r.paid
                            ? "Mark as unpaid"
                            : "Mark as paid (bank transfer received)"
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition ${
                          r.paid
                            ? "bg-emerald-600 text-white hover:bg-emerald-700"
                            : "bg-night-100 text-night-600 hover:bg-amber-100 hover:text-amber-700"
                        }`}
                      >
                        <Euro className="h-3.5 w-3.5" />
                        {r.paid ? "paid" : "pending"}
                      </button>
                    </td>
                    <td className="px-3 py-3 text-night-500">{r.partner ?? "—"}</td>
                    <td className="px-3 py-3 text-night-500">
                      {fmtDT(r.created_at)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="card mt-8 overflow-x-auto">
          <h2 className="border-b border-night-100 px-5 py-4 font-display text-lg font-extrabold">
            Partner applications &amp; waitlist
          </h2>
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wider text-night-400">
                <th className="px-5 py-3 text-start">Name</th>
                <th className="px-3 py-3 text-start">Email</th>
                <th className="px-3 py-3 text-start">Type</th>
                <th className="px-3 py-3 text-start">Date</th>
              </tr>
            </thead>
            <tbody>
              {(invites ?? []).length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-night-400">
                    {loading ? "Loading…" : "No requests yet."}
                  </td>
                </tr>
              )}
              {(invites ?? []).map((i, idx) => (
                <tr
                  key={`${i.email}-${idx}`}
                  className="border-t border-night-50 hover:bg-night-50/50"
                >
                  <td className="px-5 py-3 font-semibold">
                    {i.name || "—"}
                  </td>
                  <td className="px-3 py-3">{i.email}</td>
                  <td className="px-3 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        i.status === "notify"
                          ? "bg-sky-100 text-sky-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {i.status === "notify" ? "waitlist" : "partner"}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-night-500">
                    {fmtDT(i.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card mt-8 overflow-x-auto">
          <h2 className="flex items-center gap-2 border-b border-night-100 px-5 py-4 font-display text-lg font-extrabold">
            <KeyRound className="h-5 w-5 text-night-600" /> Partner API keys
          </h2>
          <div className="px-5 py-4">
            <form onSubmit={generateKey} className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                className="input max-w-xs"
                placeholder="Partner / company name"
                value={newPartner}
                onChange={(e) => {
                  setNewPartner(e.target.value);
                  setKeyErr("");
                }}
              />
              <button type="submit" className="btn-primary !py-2.5" disabled={keyBusy}>
                {keyBusy ? "Generating…" : "Generate key"}
              </button>
              <span className="text-xs text-night-400">
                The key works immediately against the partner API (hold ticketing 48/120/240 h, PNR check).
              </span>
            </form>
            {keyErr && (
              <p className="mt-3 rounded-lg bg-red-50 p-2.5 text-xs font-semibold text-red-600">
                {keyErr}
              </p>
            )}
            {createdKey && (
              <p className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-800">
                <Check className="h-4 w-4" /> New key created — copy it now, it is shown only here:
                <code className="rounded bg-white px-2 py-1 font-mono text-xs text-night-800 ring-1 ring-emerald-200">
                  {createdKey}
                </code>
                <button
                  type="button"
                  onClick={() => copyKey(createdKey)}
                  className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  {copied === createdKey ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </>
                  )}
                </button>
              </p>
            )}

            <table className="mt-5 w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wider text-night-400">
                  <th className="px-3 py-2 text-start">Partner</th>
                  <th className="px-3 py-2 text-start">Key</th>
                  <th className="px-3 py-2 text-start">Status</th>
                  <th className="px-3 py-2 text-start">Last used</th>
                  <th className="px-3 py-2 text-start">Created</th>
                  <th className="px-3 py-2 text-start"></th>
                </tr>
              </thead>
              <tbody>
                {(keys ?? []).length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-night-400">
                      {loading ? "Loading…" : "No partner keys yet."}
                    </td>
                  </tr>
                )}
                {(keys ?? []).map((k) => (
                  <tr key={k.key} className="border-t border-night-50 hover:bg-night-50/50">
                    <td className="px-3 py-3 font-semibold">{k.partner}</td>
                    <td className="px-3 py-3">
                      <code className="rounded bg-night-100 px-1.5 py-0.5 font-mono text-xs font-bold text-night-700">
                        {k.key}
                      </code>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          k.active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-night-100 text-night-500"
                        }`}
                      >
                        {k.active ? "active" : "disabled"}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-night-500">
                      {k.last_used_at ? fmtDT(k.last_used_at) : "—"}
                    </td>
                    <td className="px-3 py-3 text-night-500">
                      {fmtDT(k.created_at)}
                    </td>
                    <td className="px-3 py-3 text-end">
                      <button
                        type="button"
                        onClick={() => copyKey(k.key)}
                        className="me-2 rounded-lg border border-night-200 px-2.5 py-1 text-xs font-bold text-night-600 hover:bg-night-50"
                      >
                        {copied === k.key ? "Copied" : "Copy"}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleKey(k)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                          k.active
                            ? "bg-red-50 text-red-600 hover:bg-red-100"
                            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        }`}
                      >
                        {k.active ? "Disable" : "Enable"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card mt-8 overflow-x-auto">
          <h2 className="flex items-center gap-2 border-b border-night-100 px-5 py-4 font-display text-lg font-extrabold">
            <Webhook className="h-5 w-5 text-night-600" /> Webhook subscriptions
          </h2>
          <div className="px-5 py-4">
            <form onSubmit={addWebhook} className="space-y-3">
              <div className="flex flex-wrap gap-3">
                <input
                  type="text"
                  className="input max-w-xs"
                  placeholder="Partner name"
                  value={whPartner}
                  onChange={(e) => {
                    setWhPartner(e.target.value);
                    setWhErr("");
                  }}
                />
                <input
                  type="url"
                  className="input max-w-md flex-1"
                  placeholder="https://validflight.com/webhooks/gralmo"
                  value={whUrl}
                  onChange={(e) => {
                    setWhUrl(e.target.value);
                    setWhErr("");
                  }}
                />
                <input
                  type="text"
                  className="input max-w-xs"
                  placeholder="Secret (optional)"
                  value={whSecret}
                  onChange={(e) => setWhSecret(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-night-400">
                  Events:
                </span>
                {WEBHOOK_EVENTS.map((ev) => (
                  <label key={ev} className="flex items-center gap-1.5 text-sm font-semibold text-night-700">
                    <input
                      type="checkbox"
                      checked={whEvents.includes(ev)}
                      onChange={(e) =>
                        setWhEvents((prev) =>
                          e.target.checked
                            ? [...prev, ev]
                            : prev.filter((x) => x !== ev)
                        )
                      }
                      className="h-4 w-4 accent-night-600"
                    />
                    {ev}
                  </label>
                ))}
                <button type="submit" className="btn-primary !py-2.5 ms-auto" disabled={whBusy}>
                  {whBusy ? "Adding…" : "Add subscription"}
                </button>
              </div>
            </form>
            {whErr && (
              <p className="mt-3 rounded-lg bg-red-50 p-2.5 text-xs font-semibold text-red-600">
                {whErr}
              </p>
            )}
            {whOk && (
              <p className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-800">
                <Check className="h-4 w-4" /> {whOk}
              </p>
            )}

            <table className="mt-5 w-full min-w-[680px] text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wider text-night-400">
                  <th className="px-3 py-2 text-start">Partner</th>
                  <th className="px-3 py-2 text-start">URL</th>
                  <th className="px-3 py-2 text-start">Events</th>
                  <th className="px-3 py-2 text-start">Status</th>
                  <th className="px-3 py-2 text-start">Created</th>
                  <th className="px-3 py-2 text-start"></th>
                </tr>
              </thead>
              <tbody>
                {(whs ?? []).length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-night-400">
                      {loading ? "Loading…" : "No webhook subscriptions yet."}
                    </td>
                  </tr>
                )}
                {(whs ?? []).map((w) => (
                  <tr key={w.url} className="border-t border-night-50 hover:bg-night-50/50">
                    <td className="px-3 py-3 font-semibold">{w.partner}</td>
                    <td className="max-w-[260px] truncate px-3 py-3">
                      <span className="font-mono text-xs text-night-600" title={w.url}>
                        {w.url}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        {(w.events ?? []).map((ev) => (
                          <span
                            key={ev}
                            className="rounded-full bg-night-100 px-2 py-0.5 text-[11px] font-bold text-night-600"
                          >
                            {ev}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          w.active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-night-100 text-night-500"
                        }`}
                      >
                        {w.active ? "active" : "paused"}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-night-500">
                      {fmtDT(w.created_at)}
                    </td>
                    <td className="px-3 py-3 text-end">
                      <button
                        type="button"
                        onClick={() => toggleWebhook(w)}
                        className={`me-2 rounded-lg px-2.5 py-1 text-xs font-bold ${
                          w.active
                            ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        }`}
                      >
                        {w.active ? "Pause" : "Resume"}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeWebhook(w)}
                        className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-night-400">
              Events: reservation.created (new reservation/hold), reservation.cancelled, hotel.hold.created, hotel.hold.cancelled, hold.expired (released automatically after 48/120/240 h).
            </p>
          </div>
        </div>

        <p className="mt-6 flex items-center gap-1.5 text-xs text-night-400">
          <ArrowLeft className="h-3.5 w-3.5" /> Hidden page – not linked from the
          public site. Session is verified against Supabase Auth; press Lock to
          sign out on this device.
        </p>
      </div>
    </div>
  );
}
