// inside your component file (same as before)
type OWForecastItem = {
  dt: number; // unix
  main: { temp_min: number; temp_max: number; temp: number };
  weather: { id: number; description: string }[];
};

function owCodeToEmoji(code: number) {
  if (code === 800) return "☀️";
  if (code >= 200 && code < 300) return "⛈️";
  if (code >= 300 && code < 600) return "🌧️";
  if (code >= 600 && code < 700) return "❄️";
  if (code >= 700 && code < 800) return "🌫️";
  if (code > 800) return "☁️";
  return "🌤️";
}
function shortWeekdayFromUnix(unix: number) {
  return new Date(unix * 1000).toLocaleDateString(undefined, { weekday: "short" });
}

useEffect(() => {
  async function fetchWeather() {
    try {
      setWeather({ loading: true });

      const lat = 47.6062;
      const lon = -122.3321;
      const key = process.env.NEXT_PUBLIC_OPENWEATHER_KEY;

      if (!key) throw new Error("Missing NEXT_PUBLIC_OPENWEATHER_KEY");

      // 1) Current weather
      const curUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=imperial&appid=${key}`;
      // 2) 5-day / 3-hour forecast
      const fcUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=imperial&appid=${key}`;

      const [curRes, fcRes] = await Promise.all([
        fetch(curUrl, { cache: "no-store" }),
        fetch(fcUrl, { cache: "no-store" }),
      ]);
      if (!curRes.ok) throw new Error(`Current HTTP ${curRes.status}`);
      if (!fcRes.ok) throw new Error(`Forecast HTTP ${fcRes.status}`);

      const curData = await curRes.json();
      const fcData = await fcRes.json();

      // Group 3-hour forecast entries by day to compute min/max
      const byDay: Record<string, { dt: number; min: number; max: number; code: number }> = {};
      (fcData.list as OWForecastItem[]).forEach((item) => {
        const d = new Date(item.dt * 1000);
        const keyDay = d.toISOString().slice(0, 10); // yyyy-mm-dd
        const min = Math.round(item.main.temp_min);
        const max = Math.round(item.main.temp_max);
        const code = item.weather?.[0]?.id ?? 800;

        if (!byDay[keyDay]) {
          byDay[keyDay] = { dt: item.dt, min, max, code };
        } else {
          byDay[keyDay].min = Math.min(byDay[keyDay].min, min);
          byDay[keyDay].max = Math.max(byDay[keyDay].max, max);
          // Keep the most “severe” code (rough heuristic): prefer storms/rain over clouds/clear
          if (code < byDay[keyDay].code) byDay[keyDay].code = code;
        }
      });

      const days = Object.values(byDay)
        .sort((a, b) => a.dt - b.dt)
        .slice(0, 7);

      setWeather({
        loading: false,
        now: {
          tempF: Math.round(curData.main.temp),
          condition: curData.weather?.[0]?.description ?? "weather",
          code: curData.weather?.[0]?.id ?? 800,
        },
        daily: days.map((d) => ({
          date: new Date(d.dt * 1000).toISOString(), // for display only
          minF: d.min,
          maxF: d.max,
          code: d.code,
        })),
      });
    } catch (e: any) {
      console.error("Weather error:", e);
      setWeather({ loading: false, error: "Could not load weather." });
    }
  }

  fetchWeather();
}, []);
