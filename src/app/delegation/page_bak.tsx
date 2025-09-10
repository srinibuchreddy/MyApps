"use client";

import { useState } from "react";

export default function DelegationPrototype() {
  // Mock data
  const employees = ["Alice Johnson", "Bob Smith", "Carlos Perez"];
  const businessUnits = ["BU1", "BU2"];
  const accounts = ["6000", "7000"];
  const departments = ["Finance", "HR"];
  const projects = ["Project A", "Project B"];
  const locations = ["NY", "SF"];

  const [delegations, setDelegations] = useState([]);
  const [form, setForm] = useState({
    employee: "",
    businessUnit: "",
    account: "",
    department: "",
    project: "",
    location: "",
    limit: ""
  });

  const handleChange = (e) =>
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
      limit: ""
    });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Delegate Financial Authority</h1>

      {/* Employee Selection */}
      <select
        name="employee"
        value={form.employee}
        onChange={handleChange}
        className="border p-2 rounded w-full"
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
          className="border p-2 rounded"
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
          className="border p-2 rounded"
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
          className="border p-2 rounded"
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
          className="border p-2 rounded"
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
          className="border p-2 rounded"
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
          className="border p-2 rounded"
        />
      </div>

      <button
        onClick={handleAdd}
        className="bg-blue-600 text-white px-4 py-2 rounded shadow"
      >
        Add Delegation
      </button>

      {/* Delegation List */}
      <div>
        <h2 className="text-xl font-semibold mt-6">Delegations</h2>
        {delegations.length === 0 ? (
          <p className="text-gray-500">No delegations added yet.</p>
        ) : (
          <table className="w-full border mt-2">
            <thead>
              <tr className="bg-gray-100">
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
                <tr key={i}>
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
  );
}

