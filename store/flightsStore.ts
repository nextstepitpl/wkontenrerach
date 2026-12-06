import { create } from 'zustand';
import { sortFlights } from '@/lib/sort';
import type { Flight, FlightStatus, SortDir, SortKey, Terminal } from '@/types';

interface FiltersState {
  terminal: Terminal | 'All';
  airline: string;
  status: FlightStatus | 'All';
}

interface SortState {
  key: SortKey | null;
  dir: SortDir;
}

interface FlightsStore {
  flights: Flight[];
  filters: FiltersState;
  sort: SortState;
  setFlights: (flights: Flight[]) => void;
  setFilter: <K extends keyof FiltersState>(key: K, value: FiltersState[K]) => void;
  toggleSort: (key: SortKey) => void;
  updateFlight: (id: string, updates: Partial<Flight>) => void;
  addFlight: (flight: Flight) => void;
  removeFlight: (id: string) => void;
  resetFlights: (flights: Flight[]) => void;
}

export const useFlightsStore = create<FlightsStore>((set) => ({
  flights: [],
  filters: {
    terminal: 'All',
    airline: 'All',
    status: 'All',
  },
  sort: { key: null, dir: 'asc' },

  setFlights: (flights) => set({ flights }),

  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),

  // New column -> asc, same column -> desc, third click -> back to source order
  toggleSort: (key) =>
    set((state) => {
      if (state.sort.key !== key) return { sort: { key, dir: 'asc' } };
      if (state.sort.dir === 'asc') return { sort: { key, dir: 'desc' } };
      return { sort: { key: null, dir: 'asc' } };
    }),

  updateFlight: (id, updates) =>
    set((state) => ({
      flights: state.flights.map((f) => (f.id === id ? { ...f, ...updates } : f)),
    })),

  addFlight: (flight) => set((state) => ({ flights: [...state.flights, flight] })),

  removeFlight: (id) =>
    set((state) => ({ flights: state.flights.filter((f) => f.id !== id) })),

  resetFlights: (flights) => set({ flights }),
}));

function filterFlights({ flights, filters }: FlightsStore): Flight[] {
  return flights.filter((f) => {
    if (filters.terminal !== 'All' && f.terminal !== filters.terminal) return false;
    if (filters.airline !== 'All' && f.airline !== filters.airline) return false;
    if (filters.status !== 'All' && f.status !== filters.status) return false;
    return true;
  });
}

export function selectFilteredFlights(state: FlightsStore): Flight[] {
  return filterFlights(state);
}

export function selectVisibleFlights(state: FlightsStore): Flight[] {
  return sortFlights(filterFlights(state), state.sort.key, state.sort.dir);
}
