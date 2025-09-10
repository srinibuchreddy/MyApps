"use client";

import { useEffect, useState } from "react";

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
  now?: { tempF: number; condition: string; code: number };
  daily?: Array<{ unix: number; minF: number; maxF: number; code: number }>;
};

type OWForecastItem = {
  dt: number;
  main: { temp_min: number; temp_max: number; temp: number };
  weather: { id: number; description: string }[];
};

function owCodeToEmoji(code: number) {
  if (code === 800) return "☀️";                    // clear
  if (code >= 200 && code < 300) return "⛈️";        // thunderstorm
  if (code >= 300 && code < 600) return "🌧️";        // rain/drizzle
  if (code >= 600 && code < 700) return "❄️";        // snow
  if (code >= 700 && code < 800) return "🌫️";        // atmosphere
  if (code > 800) return "☁️";                       // clouds
  return "🌤️";
}
function weekdayShort(unix: number) {
  return new Date(unix * 1000).toLocaleDateString(undefined, { weekday: "short" });
}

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

  const [weather, setWeather] = useState<WeatherState>({ loading: true });

useEffect(() => {
  async function load() {
    try {
      setWeather({ loading: true });
      const res = await fetch("/api/weather", { cache: "no-store" });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setWeather({
        loading: false,
        now: data.now,
        daily: data.daily,
      });
    } catch (e) {
      setWeather({ loading: false, error: "Could not load weather." });
    }
  }
  load();
}, []);


  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleAdd = () => {
    if (!form.employee || !form.limit) return;
    setDelegations(prev => [...prev, { ...form, status: "Pending Approval" }]);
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

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-50 via-indigo-100 to-blue-200 flex flex-col md:flex-row p-6 gap-6">
      {/* Sidebar: Seattle Weather */}
      <aside className="md:w-72 w-full bg-white rounded-2xl shadow-lg p-5 self-start">
        <h2 className="text-xl font-bold text-indigo-700 mb-3 text-center">Seattle Weather</h2>

        {/* Current */}
        <div className="rounded-xl border p-4 flex items-center justify-between mb-4">
          {weather.loading ? (
            <div className="animate-pulse h-8 w-28 bg-gray-200 rounded" />
          ) : weather.error ? (
            <div className="text-red-600 text-sm">{weather.error}</div>
          ) : (
            <>
              <div>
                <div className="text-2xl font-semibold">{weather.now?.tempF}°F</div>
                <div className="capitalize text-gray-600 text-sm">{weather.now?.condition}</div>
              </div>
              <div className="text-4xl">{owCodeToEmoji(weather.now?.code ?? 800)}</div>
            </>
          )}
        </div>

        {/* 5–7 day forecast */}
        <div className="rounded-xl border p-3">
          <div className="text-sm font-semibold text-gray-700 mb-2">Forecast</div>
          {weather.loading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between animate-pulse">
                  <div className="h-4 w-16 bg-gray-200 rounded" />
                  <div className="h-4 w-24 bg-gray-200 rounded" />
                </div>
              ))}
            </div>
          ) : weather.error ? (
            <div className="text-red-600 text-sm">{weather.error}</div>
          ) : (
            <ul className="space-y-2">
              {weather.daily?.slice(0, 5).map((d, i) => (
                <li key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{owCodeToEmoji(d.code)}</span>
                    <span className="text-sm text-gray-700">{weekdayShort(d.unix)}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {d.minF}° / <span className="font-medium text-gray-800">{d.maxF}°</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="text-[11px] text-gray-400 mt-3 text-center">OpenWeather Free API</div>
        </div>
      </aside>

      {/* Main app */}
      <main className="flex-1 bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center text-indigo-700 mb-8">Delegate Financial Authority</h1>

        <select
          name="employee"
          value={form.employee}
          onChange={handleChange}
          className="border p-3 rounded w-full mb-4 focus:ring-2 focus:ring-indigo-400"
        >
          <option value="">Select Employee</option>
          {employees.map(emp => <option key={emp}>{emp}</option>)}
        </select>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <select name="businessUnit" value={form.businessUnit} onChange={handleChange} className="border p-3 rounded focus:ring-2 focus:ring-indigo-400">
            <option value="">Business Unit</option>
            {businessUnits.map(bu => <option key={bu}>{bu}</option>)}
          </select>

          <select name="account" value={form.account} onChange={handleChange} className="border p-3 rounded focus:ring-2 focus:ring-indigo-400">
            <option value="">Account</option>
            {accounts.map(acc => <option key={acc}>{acc}</option>)}
          </select>

          <select name="department" value={form.department} onChange={handleChange} className="border p-3 rounded focus:ring-2 focus:ring-indigo-400">
            <option value="">Department</option>
            {departments.map(dep => <option key={dep}>{dep}</option>)}
          </select>

          <select name="project" value={form.project} onChange={handleChange} className="border p-3 rounded focus:ring-2 focus:ring-indigo-400">
            <option value="">Project</option>
            {projects.map(proj => <option key={proj}>{proj}</option>)}
          </select>

          <select name="location" value={form.location} onChange={handleChange} className="border p-3 rounded focus:ring-2 focus:ring-indigo-400">
            <option value="">Location</option>
            {locations.map(loc => <option key={loc}>{loc}</option>)}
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

              {/* Approval Workflow */}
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
