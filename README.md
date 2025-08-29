# Weather Now
Current weather at a glance for any city using Open‑Meteo. Built with React + TypeScript + Tailwind.

## Quick Start
```bash
npm install
npm run dev
# build for production
npm run build && npm run preview
```

## Features
- Debounced city search via Open‑Meteo Geocoding (no API key)
- Current conditions: temperature, feels-like, humidity, wind, precipitation, condition label
- °C/°F unit toggle
- Recent cities (localStorage)
- Accessible combobox + listbox
- Lightweight, mobile-first UI

## Tech
- React 18, Vite, TypeScript
- Tailwind CSS
- Vitest + Testing Library (sample tests)

## Project Structure
```
src/
  api/openMeteo.ts
  utils/{format.ts, storage.ts, weatherCodes.ts}
  types.ts
  App.tsx
  main.tsx
index.html
index.css
```
