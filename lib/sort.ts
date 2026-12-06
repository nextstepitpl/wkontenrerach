import type { Flight, SortDir, SortKey } from '@/types';
import { ALL_STATUSES, ALL_TERMINALS } from '@/types';

// Effective departure in minutes, delay included (same logic as computeFlightStatus)
function departureMinutes(flight: Flight): number {
  const [h, m] = flight.departureTime.split(':').map(Number);
  return h * 60 + m + (flight.delayMinutes ?? 0);
}

function compareByKey(a: Flight, b: Flight, key: SortKey): number {
  switch (key) {
    case 'departureTime':
      return departureMinutes(a) - departureMinutes(b);
    case 'status':
      return ALL_STATUSES.indexOf(a.status) - ALL_STATUSES.indexOf(b.status);
    case 'terminal':
      return ALL_TERMINALS.indexOf(a.terminal) - ALL_TERMINALS.indexOf(b.terminal);
  }
}

// Returns a sorted copy; ties fall back to departure time, then flight number
export function sortFlights(flights: Flight[], key: SortKey | null, dir: SortDir): Flight[] {
  if (key === null) return flights;
  const sign = dir === 'asc' ? 1 : -1;
  return [...flights].sort(
    (a, b) =>
      sign * compareByKey(a, b, key) ||
      departureMinutes(a) - departureMinutes(b) ||
      a.flightNumber.localeCompare(b.flightNumber),
  );
}
