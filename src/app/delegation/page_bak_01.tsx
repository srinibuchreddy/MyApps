"use client";

import { useState } from "react";

export default function DelegationPrototype() {
  const employees = ["Alice Johnson", "Bob Smith", "Carlos Perez"];
  const businessUnits = ["BU1", "BU2"];
  const accounts = ["6000", "7000"];
  const departments = ["Finance", "HR"];
  const projects = ["Project A", "Project B"];
  const locations = ["NY", "SF"];

  const [delegations, setDelegations] = useState<any[]>([]);
  const [form, setForm] = useState({
    employee: "",
    businessUnit: "",
    account: "",
    department: "",
    project: "",
    location: "",
    limit: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleAdd = () => {
    if (!form.employee || !form.limit) return;
    setDelegations([...delegations, form]);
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
    <div className="min-h-screen bg-gradient-to-r from-blue-50 via-indigo-100 to-blue-200 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-4xl">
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
        <div className="grid grid-cols-2 gap-4">
          <select
            name="businessUnit"
            value={form.businessUnit}
            onChange={handleChange}
            className="border p-3 rounded focus:ring-2 focus:ring-indigo-400"
          >
            <option value="">Business Unit</option>
            {businessUnits.map((bu) => (
              <option key={bu}>{bu}</option>
            ))}
          </select>

          <select
            name="account"
            value={form.account}
            onChange={handleChange}
            className="border p-3 rounded focus:ring-2 focus:ring-indigo-400"
          >
            <option value="">Account</option>
            {accounts.map((acc) => (
              <option key={acc}>{acc}</option>
            ))}
          </select>

          <select
            name="department"
            value={form.department}
            onChange={handleChange}
            className="border p-3 rounded focus:ring-2 focus:ring-indigo-400"
          >
            <option value="">Department</option>
            {departments.map((dep) => (
              <option key={dep}>{dep}</option>
            ))}
          </select>

          <select
            name="project"
            value={form.project}
            onChange={handleChange}
            className="border p-3 rounded focus:ring-2 focus:ring-indigo-400"
          >
            <option value="">Project</option>
            {projects.map((proj) => (
              <option key={proj}>{proj}</option>
            ))}
          </select>

          <select
            name="location"
            value={form.location}
            onChange={handleChange}
            className="border p-3 rounded focus:ring-2 focus:ring-indigo-400"
          >
            <option value="">Location</option>
            {locations.map((loc) => (
              <option key={loc}>{loc}</option>
            ))}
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
        <div className="mt-8">
          <h2 className="text-xl font-semibold text-indigo-700 mb-3">
            Delegations
          </h2>
          {delegations.length === 0 ? (
            <p className="text-gray-500">No delegations added yet.</p>
          ) : (
            <table className="w-full border rounded-lg shadow-sm overflow-hidden">
              <thead>
                <tr className="bg-indigo-100 text-indigo-800">
                  <th className="p-2 border">Employee</th>
                  <th className="p-2 border">BU</th>
                  <th className="p-2 border">Acct</th>
                  <th className="p-2 border">Dept</th>
                  <th className="p-2 border">Proj</th>
                  <th className="p-2 border">Loc</th>
                  <th className="p-2 border">Limit</th>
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
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
