import http from "node:http";
const flight = {
  id: "off_live123", sourceOfferId: "off_live123", flightNo: "U22305", airline: "easyJet",
  from: { code: "LTN", city: "London", name: "Luton" }, to: { code: "MAD", city: "Madrid", name: "Madrid" },
  date: "2026-12-23", departAt: "2026-12-23T10:05:00", departMinutes: 605,
  durationMinutes: 145, aircraft: "Airbus A320", stops: 0,
  priceLight: 113.19, currency: "EUR", live: true, bookable: true,
};
const passengers = [{ firstName: "Test", lastName: "Passenger", email: "test@example.invalid", phone: "", nationality: "SK" }];
http.createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1:3199");
  if (url.pathname.includes("/air/orders")) { res.writeHead(500).end("forbidden"); return; }
  res.setHeader("Content-Type", "application/json");
  if (url.searchParams.has("from")) { res.end(JSON.stringify({ flights: [flight] })); return; }
  if (url.searchParams.has("pnr")) {
    res.end(JSON.stringify({ pnr: "GRLABCDE", recordType: "internal_hold", status: "active", holdUntil: "2026-12-03T12:00:00.000Z", flight, passengers }));
    return;
  }
  if (req.method === "POST" && url.pathname === "/partner-holds") {
    res.end(JSON.stringify({ pnr: "GRLABCDE", code: "GRLABCDE", recordType: "internal_hold", status: "active", holdHours: 72,
      holdUntil: "2026-12-03T12:00:00.000Z", total: 113.19, currency: "EUR", pax: 1, flight, passengers }));
    return;
  }
  res.writeHead(404).end(JSON.stringify({ error: "not_found" }));
}).listen(3199, "127.0.0.1", () => console.log("mock GRALMO ready"));
