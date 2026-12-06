import fs from 'fs';
import path from 'path';
import type { Flight } from '@/types';

const dataPath = path.join(process.cwd(), 'data', 'flights.json');
const seedPath = path.join(process.cwd(), 'data', 'flights.seed.json');

const DEPARTED_AFTER_MIN = 10; // minutes after departure when the flight counts as departed
const BOARDING_BEFORE_MIN = 25; // minutes before departure when boarding starts

// Departure time in minutes since midnight, including any delay
function getDepartureMinutes(flight: Flight): number {
  const [h, m] = flight.departureTime.split(':').map(Number);
  return h * 60 + m + (flight.delayMinutes ?? 0);
}

function getNowMinutes(now: Date): number {
  return now.getHours() * 60 + now.getMinutes();
}

function isDeparted(flight: Flight, nowMinutes: number): boolean {
  return nowMinutes > getDepartureMinutes(flight) + DEPARTED_AFTER_MIN;
}

// Only meaningful once isDeparted has been ruled out
function isBoarding(flight: Flight, nowMinutes: number): boolean {
  return nowMinutes >= getDepartureMinutes(flight) - BOARDING_BEFORE_MIN;
}

function isDelayed(flight: Flight): boolean {
  return Boolean(flight.delayMinutes);
}

function computeFlightStatus(flight: Flight): Flight {
  if (flight.status === 'Cancelled') return flight;

  const nowMinutes = getNowMinutes(new Date());

  let status: Flight['status'];
  if (isDeparted(flight, nowMinutes)) {
    status = 'Departed';
  } else if (isBoarding(flight, nowMinutes)) {
    status = 'Boarding';
  } else if (isDelayed(flight)) {
    status = 'Delayed';
  } else {
    status = 'On Time';
  }

  return { ...flight, status };
}

export function readFlights(): Flight[] {
  const raw = fs.readFileSync(dataPath, 'utf-8');
  const flights = JSON.parse(raw) as Flight[];
  return flights.map(computeFlightStatus);
}

export function writeFlights(flights: Flight[]): void {
  fs.writeFileSync(dataPath, JSON.stringify(flights, null, 2), 'utf-8');
}

export function resetToSeed(): Flight[] {
  const raw = fs.readFileSync(seedPath, 'utf-8');
  const seed = JSON.parse(raw) as Flight[];
  writeFlights(seed);
  return seed.map(computeFlightStatus);
}
