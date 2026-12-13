import { api } from "./client";

// Share public events across tabs. Authentication stays in sessionStorage.
const key = "seatmela:discover:" + (import.meta.env.VITE_API_ORIGIN || "local");

export function cachedEvents() {
  try {
    const snapshot = JSON.parse(localStorage.getItem(key));
    if (
      snapshot &&
      Date.now() - snapshot.time < 60_000 &&
      Array.isArray(snapshot.rows)
    ) {
      return snapshot.rows;
    }
  } catch {
    // Storage can be disabled by the browser.
  }
  return [];
}

async function loadEvents() {
  const rows = await api("/discover");
  try {
    localStorage.setItem(key, JSON.stringify({ time: Date.now(), rows }));
  } catch {
    // A full browser cache should never prevent live results from rendering.
  }
  return rows;
}

// Start the first request while the browser loads React and the page components.
let initial = loadEvents();
initial.catch(() => {}); // The component handles any rejection once mounted.

export function discover() {
  const request = initial || loadEvents();
  initial = null;
  return request;
}
