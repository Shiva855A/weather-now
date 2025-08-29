import type { City } from '../types';
const KEY = 'weather-now-recent-v1';

export const loadRecent = (): City[] => {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
  catch { return []; }
};

export const pushRecent = (city: City) => {
  const list = loadRecent();
  const exists = list.find((c) => c.name === city.name && c.country === city.country);
  const next = [city, ...list.filter((c) => c !== exists)].slice(0, 5);
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
};
