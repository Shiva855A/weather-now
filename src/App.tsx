import { useEffect, useState } from 'react';
import type { City } from './types';
import { searchCities, getCurrent } from './api/openMeteo';
import { weatherCodeLabel } from './utils/weatherCodes';
import { Unit, formatTemp, formatWind, degToCompass, formatLocalTime } from './utils/format';
import { loadRecent, pushRecent } from './utils/storage';

export default function App() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<City[]>([]);
  const [selected, setSelected] = useState<City | null>(null);
  const [unit, setUnit] = useState<Unit>('metric');
  const [current, setCurrent] = useState<any>(null);
  const [recent, setRecent] = useState<City[]>(loadRecent());
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query) { setSuggestions([]); return; }
    const t = setTimeout(async () => {
      try { setSuggestions(await searchCities(query)); }
      catch { setSuggestions([]); }
    }, 500);
    return () => clearTimeout(t);
  }, [query]);

  async function selectCity(c: City) {
    setSelected(c);
    setSuggestions([]);
    setQuery(`${c.name}${c.country ? ', ' + c.country : ''}`);
    setStatus('loading');
    setError(null);
    try {
      const cur = await getCurrent(c.latitude, c.longitude);
      setCurrent(cur);
      setStatus('ready');
      setRecent(pushRecent(c));
    } catch (e: any) {
      setStatus('error');
      setError(e?.message || 'Failed to load weather');
    }
  }

  const canShow = selected && current && status === 'ready';

  return (
    <div className="min-h-screen flex items-start justify-center p-4 sm:p-8">
      <div className="w-full max-w-xl">
        <header className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Weather Now</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">Current conditions at a glance (Open‑Meteo)</p>
        </header>

        <div className="relative">
          <input
            aria-label="Search city"
            role="combobox"
            aria-expanded={suggestions.length > 0}
            aria-controls="suggestions"
            placeholder="Search city (e.g., Paris)"
            className="w-full rounded-2xl border border-gray-300 dark:border-gray-700 bg-white/70 dark:bg-gray-800 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {suggestions.length > 0 && (
            <ul id="suggestions" role="listbox" className="absolute z-10 mt-2 w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg">
              {suggestions.map((s, i) => (
                <li key={`${s.name}-${i}`} role="option"
                    className="px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={() => selectCity(s)}>
                  {s.name}{s.country ? `, ${s.country}` : ''}
                </li>
              ))}
            </ul>
          )}
        </div>

        {recent.length > 0 && (
          <div className="mt-4">
            <div className="text-xs uppercase tracking-wide text-gray-500 mb-1">Recent</div>
            <div className="flex flex-wrap gap-2">
              {recent.map((c, i) => (
                <button key={i} onClick={() => selectCity(c)}
                  className="rounded-full border border-gray-300 dark:border-gray-700 px-3 py-1 text-sm hover:bg-gray-100 dark:hover:bg-gray-800">
                  {c.name}{c.country ? `, ${c.country}` : ''}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 flex items-center gap-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">Units:</span>
          <button onClick={() => setUnit('metric')} className={`px-3 py-1 rounded-full border ${unit==='metric' ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 dark:border-gray-700'}`}>°C</button>
          <button onClick={() => setUnit('imperial')} className={`px-3 py-1 rounded-full border ${unit==='imperial' ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 dark:border-gray-700'}`}>°F</button>
        </div>

        <div className="mt-6">
          {status === 'idle' && (
            <p className="text-gray-600 dark:text-gray-400">Search a city to see the weather now.</p>
          )}
          {status === 'loading' && (
            <div className="animate-pulse rounded-2xl bg-gray-200 dark:bg-gray-800 h-40" />
          )}
          {status === 'error' && (
            <div className="rounded-2xl border border-red-300 bg-red-50 dark:bg-red-900/20 p-4 text-red-700 dark:text-red-300">{error}</div>
          )}

          {canShow && (
            <article className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-800 p-5 shadow-sm">
              <header className="flex items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-semibold">{selected!.name}{selected!.country ? `, ${selected!.country}` : ''}</h2>
                  <p className="text-xs text-gray-500">Last updated {formatLocalTime(current.timeISO, selected!.timezone)}</p>
                </div>
                <span className="text-sm px-2 py-1 rounded-full border border-gray-300 dark:border-gray-700">{weatherCodeLabel(current.code)}</span>
              </header>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Metric label="Temperature" value={formatTemp(current.temperature, unit)} />
                <Metric label="Feels like" value={formatTemp(current.apparent, unit)} />
                <Metric label="Humidity" value={`${current.humidity}%`} />
                <Metric label="Precipitation" value={`${current.precip} mm`} />
                <Metric label="Wind" value={`${formatWind(current.windSpeed, unit)} ${degToCompass(current.windDir)}`} />
                <Metric label="Daylight" value={current.isDay ? 'Day' : 'Night'} />
              </div>
            </article>
          )}
        </div>

        <footer className="mt-10 text-xs text-gray-500">
          Powered by Open‑Meteo • Built for Jamie
        </footer>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-3">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-xl font-semibold">{value}</div>
    </div>
  );
}
