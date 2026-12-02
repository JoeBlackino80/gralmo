import { AIRPORT_DATA } from "./airports";
import type { Airport } from "./booking";

const AIRPORTS: Airport[] = AIRPORT_DATA;

const norm = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export function searchAirports(
  query: string,
  countryName: (countryCode: string) => string,
): Airport[] {
  const needle = norm(query.trim());
  if (!needle) return [];

  const exactCode = AIRPORTS.find((airport) => airport.code.toLowerCase() === needle);
  if (exactCode) return [exactCode];

  const starts: Airport[] = [];
  const contains: Airport[] = [];
  for (const airport of AIRPORTS) {
    const city = norm(airport.city);
    const name = norm(airport.name);
    const code = airport.code.toLowerCase();
    const country = norm(countryName(airport.countryCode));
    if (city.startsWith(needle) || code.startsWith(needle) || name.startsWith(needle)) {
      starts.push(airport);
    } else if (
      city.includes(needle) ||
      name.includes(needle) ||
      country.startsWith(needle) ||
      code.includes(needle)
    ) {
      contains.push(airport);
    }
    if (starts.length >= 8) break;
  }
  return [...starts, ...contains].slice(0, 8);
}
