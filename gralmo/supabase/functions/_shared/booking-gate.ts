// Default-deny server gate for every order-creating endpoint.
// Opening orders requires both explicit opt-ins; live search needs neither.
export function bookingGateResponse(
  env: { get(name: string): string | undefined },
  cors: Record<string, string>,
): Response | null {
  const searchOnly = env.get("SEARCH_ONLY_MODE") !== "false";
  const bookingOpen = env.get("BOOKING_OPEN") === "true";
  if (!searchOnly && bookingOpen) return null;

  return new Response(
    JSON.stringify({ error: "booking_unavailable", searchOnly }),
    {
      status: 403,
      headers: { ...cors, "Content-Type": "application/json" },
    },
  );
}
