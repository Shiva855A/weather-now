export type City = {
  id?: number;
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
};

export type CurrentWeather = {
  temperature: number; // °C
  apparent: number;    // °C
  humidity: number;    // %
  precip: number;      // mm
  windSpeed: number;   // km/h (Open-Meteo default)
  windDir: number;     // degrees
  isDay: boolean;
  code: number;        // weather_code
  timeISO: string;     // ISO string of current time (approx)
};
