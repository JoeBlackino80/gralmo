function currentUtcDate() {
  return new Date().toISOString().slice(0, 10);
}

export function configureTrustProxy(app) {
  app.set("trust proxy", 1);
}

export function isValidSearchDate(value, minDate = currentUtcDate()) {
  const text = String(value ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const parsed = new Date(`${text}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.toISOString().slice(0, 10) === text && text >= minDate;
}

export function areValidHotelDates(checkin, checkout, minDate = currentUtcDate()) {
  return isValidSearchDate(checkin, minDate) &&
    isValidSearchDate(checkout, minDate) && String(checkout) > String(checkin);
}

export function sendSearchFailure(res, error, collectionKey) {
  if (error?.status === 404) return res.status(200).json({ [collectionKey]: [] });
  return res.status(502).json({ error: "upstream" });
}

export function safeUpstreamStatus(error) {
  return Number.isInteger(error?.status) ? error.status : null;
}
