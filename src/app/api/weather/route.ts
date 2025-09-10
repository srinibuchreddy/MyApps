import { NextResponse } from "next/server";

/**
 * GET /api/weather
 * Uses OpenWeather free endpoints (current + 5-day/3-hour) and returns a compact shape.
 * Requires: OPENWEATHER_KEY in .env.local (server-side var, NOT NEXT_PUBLIC).
 */
export async function GET() {
  try {
    const key = process.env.OPENWEATHER_KEY; // server-only
    if (!key) {
      return NextResponse.json(
        { error: "Server missing OPENWEATHER_KEY" },
        { status: 500 }
      );
    }

    // Seattle, WA
    const lat = 47.6062;
    const lon = -122.3321;

    const curUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=imperial&appid=${key}`;
    const fcUrl  = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=imperial&appid=${key}`;

    const [curRes, fcRes] = await Promise.all([fetch(curUrl), fetch(fcUrl)]);
    if (!curRes.ok) {
      const txt = await curRes.text();
      return NextResponse.json({ error: `Current weather failed: ${txt}` }, { status: 502 });
    }
    if (!fcRes.ok) {
      const txt = await fcRes.text();
      return NextResponse.json({ error: `Forecast failed: ${txt}` }, { status: 502 });
    }

    const curData = await curRes.json();
    const fcData  = await fcRes.json();

    type OWItem = {
      dt: number;
      main: { temp_min: number; temp_max: number; temp: number };
      weather: { id: number; description: string }[];
    };

    // Group 3h entries into days → daily min/max + representative code
    const byDay: Record<string, { unix: number; min: number; max: number; code: number }> = {};
    (fcData.list as OWItem[]).forEach((item) => {
      const d = new Date(item.dt * 1000);
      const dayKey = d.toISOString().slice(0, 10); // yyyy-mm-dd
      const min = Math.round(item.main.temp_min);
      const max = Math.round(item.main.temp_max);
      const code = item.weather?.[0]?.id ?? 800;

      if (!byDay[dayKey]) {
        byDay[dayKey] = { unix: item.dt, min, max, code };
      } else {
        byDay[dayKey].min = Math.min(byDay[dayKey].min, min);
        byDay[dayKey].max = Math.max(byDay[dayKey].max, max);
        // Prefer "worse" code for visibility (simple heuristic)
        if (code < byDay[dayKey].code) byDay[dayKey].code = code;
      }
    });

    const daily = Object.values(byDay)
      .sort((a, b) => a.unix - b.unix)
      .slice(0, 7)
      .map((d) => ({ unix: d.unix, minF: d.min, maxF: d.max, code: d.code }));

    const payload = {
      now: {
        tempF: Math.round(curData.main.temp),
        condition: curData.weather?.[0]?.description ?? "weather",
        code: curData.weather?.[0]?.id ?? 800,
      },
      daily,
      source: "openweather",
    };

    // Cache server-side for 10 min
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "s-maxage=600, stale-while-revalidate=60" },
    });
  } catch {
    return NextResponse.json({ error: "Server error fetching weather" }, { status: 500 });
  }
}

