import type { City, CurrentWeather } from '../types';

const GEO = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST = 'https://api.open-meteo.com/v1/forecast';

export async function searchCities(name: string, count = 5): Promise<City[]> {
  const url = `${GEO}?name=${encodeURIComponent(name)}&count=${count}&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Geocoding failed');
  const json = await res.json();
  const results: City[] = (json.results || []).map((r: any) => ({
    id: r.id, name: r.name, country: r.country,
    latitude: r.latitude, longitude: r.longitude, timezone: r.timezone
  }));
  return results;
}

export async function getCurrent(lat: number, lon: number): Promise<CurrentWeather> {
  const params = new URLSearchParams({
    latitude: String(lat), longitude: String(lon), timezone: 'auto', forecast_days: '1',
    current: [
      'temperature_2m','apparent_temperature','relative_humidity_2m','precipitation',
      'weather_code','wind_speed_10m','wind_direction_10m','is_day'
    ].join(',')
  });
  const res = await fetch(`${FORECAST}?${params.toString()}`);
  if (!res.ok) throw new Error('Forecast fetch failed');
  const j = await res.json();
  const cur = j.current;
  return {
    temperature: cur.temperature_2m,
    apparent: cur.apparent_temperature,
    humidity: cur.relative_humidity_2m,
    precip: cur.precipitation,
    windSpeed: cur.wind_speed_10m,
    windDir: cur.wind_direction_10m,
    isDay: Boolean(cur.is_day),
    code: cur.weather_code,
    timeISO: cur.time
  } as CurrentWeather;
}
