"use client";

import { useEffect, useMemo, useState } from "react";

/** ---------- Types ---------- */
type Delegation = {
  employee: string;
  businessUnit: string;
  account: string;
  department: string;
  project: string;
  location: string;
  limit: string;
  status: "Pending Approval" | "Approved" | "Rejected";
};

type WeatherState = {
  loading: boolean;
  error?: string;
  now?: {
    tempF: number;
    condition: string;
  };
  daily?: Array<{
    date: string;   // ISO date
    minF: number;
    maxF: number;
    code: number;   // weathercode
  }>;
};

/** ---------- Helpers ---------- */
const WMO_DESC: Record<number, string> = {
  0: "Clear", 1: "Mainly clear", 2: "Partly cloudy", 3: "Cloudy",
  45: "Fog", 48: "Rime fog",
  51: "Drizzle", 53: "Drizzle", 55: "Drizzle",
  61: "Rain", 63: "Rain", 65: "Heavy rain",
  66: "Freezing rain", 67: "Freezing rain",
  71: "Snow", 73: "Snow", 75: "Heavy snow",
  77: "Snow grains",
  80: "Rain showers", 81: "Rain showers", 82: "Heavy showers",
  85: "Snow showers", 86: "Snow showers",
  95: "Thunderstorm", 96: "Thunderstorm", 99: "Severe thunder",
};

const WMO_EMOJI: Record<number, string> = {
  0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️",
  45: "🌫️", 48: "🌫️",
  51: "🌦️", 53: "🌦️", 55: "🌦️",
  61: "🌧️", 63: "🌧️", 65: "🌧️",
  66: "🌧️", 67: "🌧️",
  71: "🌨️", 73: "🌨️", 75: "❄️",
  77: "❄️",
  80: "🌦️", 81: "🌦️", 82: "⛈️",
  85: "🌨️", 86: "❄️",
  95: "⛈️", 96: "⛈️", 99: "⛈️",
};

function codeToDesc(code: number) {
  return WMO_DESC[code] ?? "Weather";
}
function codeToEmoji(code: number) {
  return WMO_EMOJI[code] ?? "🌤️";
}
function toF(celsius: number) {
  return Math.round(celsius * 9/5 + 32);
}
function shortWeekday(isoDate: string) {
  return new Date(isoDate + "T00:00:00").toLocaleDateString(undefined, { weekday: "short" });
}

/** ---------- Component ---------- */
export default function DelegationPrototype() {
  // Mock lists
  const employees = ["Alice Johnson", "Bob Smith", "Carlos Perez"];
  const businessUnits = ["BU1", "BU2"];
  const accounts = ["6000", "7000"];
  const departments = ["Finance", "HR"];
  const projects = ["Project A", "Project B"];
  const locations = ["NY", "SF"];

  const [delegations, setDelegations] = useState<Delegation[]>([]);
  const [form, setForm] = useState({
    employee: "",
    businessUnit: "",
    account: "",
    department: "",
    project: "",
    location: "",
    limit: "",
  });

  // Seattle weather (Open-Meteo; no key, CORS-friendly)
  const [weather, setWeather] = useState<WeatherState>({ loading: true });

  useEffect(() => {
    let cancelled = false;

async function fetchWeather() {
  try {
    setWeather({ loading: true });

    // Seattle lat/lon (or you can use q=Seattle,US)
    const lat = 47.6062;
    const lon = -122.3321;

    const key = process.env.NEXT_PUBLIC_OPENWEATHER_KEY;

    const url = `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&units=imperial&exclude=minutely,hourly,alerts&appid=${key}`;

    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    setWeather({
      loading: false,
      now: {
        tempF: Math.round(data.current.temp),
        condition: data.current.weather[0].description,
      },
      daily: data.daily.slice(0, 7).map((d: any) => ({
        date: new Date(d.dt * 1000).toISOString().split("T")[0],
        minF: Math.round(d.temp.min),
        maxF: Math.round(d.temp.max),
        code: d.weather[0].id, // OpenWeather condition code
      })),
    });
  } catch (e: any) {
    setWeather({ loading: false, error: "Could not load weather." });
  }
}


    fetchWeather();
    const id = setInterval(fetchWeather, 1000 * 60 * 15); // refresh every 15 min
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleAdd = () => {
    if (!form.employee || !form.limit) return;
    setDelegations((prev) => [
      ...prev,
      {
        ...form,
        status: "Pending Approval",
      },
    ]);
    setForm({
      employee: "",
      businessUnit: "",
      account: "",
      department: "",
      project: "",
      location: "",
      limit: "",
    });
  };

  const todayCode = useMemo(() => weather.daily?.[0]?.code ?? 2, [weather.daily]);

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-50 via-indigo-100 to-blue-200 flex flex-col md:flex-row p-6 gap-6">
      {/* Sidebar: Seattle Weather */}
      <aside className="md:w-72 w-full bg-white rounded-2xl shadow-lg p-5 self-start">
        <h2 className="text-xl font-bold text-indigo-700 mb-3 text-center">Seattle Weather</h2>

        {/* Card: Now */}
        <div className="rounded-xl border p-4 flex items-center justify-between mb-4">
          <div>
            <div className="text-sm text-gray-500">Now</div>
            {weather.loading ? (
              <div className="animate-pulse h-6 w-28 bg-gray-200 rounded mt-1" />
            ) : weather.error ? (
              <div className="text-red-600">{weather.error}</div>
            ) : (
              <>
                <div className="text-2xl font-semibold">
                  {weather.now?.tempF ?? "--"}°F
                </div>
                <div className="text-gray-600">{weather.now?.condition}</div>
              </>
            )}
          </div>
          <div className="text-4xl">
            {weather.loading ? "🔄" : codeToEmoji(todayCode)}
          </div>
        </div>

        {/* Card: 7-Day Forecast */}
        <div className="rounded-xl border p-3">
          <div className="text-sm font-semibold text-gray-700 mb-2">7-Day Forecast</div>
          {weather.loading ? (
            <div className="space-y-2">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
                  <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
                </div>
              ))}
            </div>
          ) : weather.error ? (
            <div className="text-red-600 text-sm">{weather.error}</div>
          ) : (
            <ul className="space-y-2">
              {weather.daily?.map((d, i) => (
                <li key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{codeToEmoji(d.code)}</span>
                    <span className="text-sm text-gray-700">{shortWeekday(d.date)}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {d.minF}° / <span className="font-medium text-gray-800">{d.maxF}°</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="text-[11px] text-gray-400 mt-3 text-center">
            Updated every 15 minutes
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center text-indigo-700 mb-8">
          Delegate Financial Authority
        </h1>

        {/* Employee Selection */}
        <select
          name="employee"
          value={form.employee}
          onChange={handleChange}
          className="border p-3 rounded w-full mb-4 focus:ring-2 focus:ring-indigo-400"
        >
          <option value="">Select Employee</option>
          {employees.map((emp) => (
            <option key={emp}>{emp}</option>
          ))}
        </select>

        {/* Chartfield Form */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <select name="businessUnit" value={form.businessUnit} onChange={handleChange} className="border p-3 rounded focus:ring-2 focus:ring-indigo-400">
            <option value="">Business Unit</option>
            {businessUnits.map((bu) => <option key={bu}>{bu}</option>)}
          </select>

          <select name="account" value={form.account} onChange={handleChange} className="border p-3 rounded focus:ring-2 focus:ring-indigo-400">
            <option value="">Account</option>
            {accounts.map((acc) => <option key={acc}>{acc}</option>)}
          </select>

          <select name="department" value={form.department} onChange={handleChange} className="border p-3 rounded focus:ring-2 focus:ring-indigo-400">
            <option value="">Department</option>
            {departments.map((dep) => <option key={dep}>{dep}</option>)}
          </select>

          <select name="project" value={form.project} onChange={handleChange} className="border p-3 rounded focus:ring-2 focus:ring-indigo-400">
            <option value="">Project</option>
            {projects.map((proj) => <option key={proj}>{proj}</option>)}
          </select>

          <select name="location" value={form.location} onChange={handleChange} className="border p-3 rounded focus:ring-2 focus:ring-indigo-400">
            <option value="">Location</option>
            {locations.map((loc) => <option key={loc}>{loc}</option>)}
          </select>

          <input
            type="number"
            name="limit"
            value={form.limit}
            onChange={handleChange}
            placeholder="Dollar Limit"
            className="border p-3 rounded focus:ring-2 focus:ring-indigo-400"
          />
        </div>

        <button
          onClick={handleAdd}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg mt-6 w-full transition shadow-md"
        >
          Add Delegation
        </button>

        {/* Delegation List */}
        <section className="mt-8">
          <h2 className="text-xl font-semibold text-indigo-700 mb-3">Delegations</h2>
          {delegations.length === 0 ? (
            <p className="text-gray-500">No delegations added yet.</p>
          ) : (
            <>
              <div className="w-full overflow-x-auto">
                <table className="min-w-[720px] w-full border rounded-lg shadow-sm overflow-hidden">
                  <thead>
                    <tr className="bg-indigo-100 text-indigo-800">
                      <th className="p-2 border">Employee</th>
                      <th className="p-2 border">BU</th>
                      <th className="p-2 border">Acct</th>
                      <th className="p-2 border">Dept</th>
                      <th className="p-2 border">Proj</th>
                      <th className="p-2 border">Loc</th>
                      <th className="p-2 border">Limit</th>
                      <th className="p-2 border">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {delegations.map((d, i) => (
                      <tr key={i} className="text-center">
                        <td className="p-2 border">{d.employee}</td>
                        <td className="p-2 border">{d.businessUnit}</td>
                        <td className="p-2 border">{d.account}</td>
                        <td className="p-2 border">{d.department}</td>
                        <td className="p-2 border">{d.project}</td>
                        <td className="p-2 border">{d.location}</td>
                        <td className="p-2 border">${d.limit}</td>
                        <td className="p-2 border text-yellow-600 font-medium">{d.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Workflow */}
              <div className="mt-6 space-y-4">
                <h3 className="text-lg font-semibold text-indigo-700">Approval Workflow</h3>
                {delegations.map((d, i) => (
                  <div key={i} className="flex flex-wrap items-center justify-center gap-3">
                    <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-lg shadow">{d.employee}</span>
                    <span className="text-gray-500">➡️</span>
                    <span className="px-4 py-2 bg-green-100 text-green-800 rounded-lg shadow">Approver: Bob Gore</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
