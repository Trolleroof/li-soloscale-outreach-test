'use client';

import React, { useState } from "react";

const ENDPOINTS = [
  {
    name: "Add lead to contact list and campaign",
    path: "/api/v1/leads",
    fields: [
      { name: "linkedin_url", label: "LinkedIn URL", type: "text", required: true },
      { name: "list_id", label: "List ID", type: "text", required: true },
      { name: "campaign_id", label: "Campaign ID", type: "text", required: true },
      { name: "data", label: "Data (JSON Array, optional)", type: "textarea", required: false },
    ],
  },
  {
    name: "Send message to LinkedIn profile",
    path: "/api/v1/leads/send-message",
    fields: [
      { name: "linkedin_url", label: "LinkedIn URL", type: "text", required: true },
      { name: "sender", label: "Sender (email or identifier)", type: "text", required: true },
      { name: "message", label: "Message", type: "textarea", required: true },
    ],
  },
  {
    name: "Send voice message to LinkedIn profile",
    path: "/api/v1/leads/send-voice",
    fields: [
      { name: "linkedin_url", label: "LinkedIn URL", type: "text", required: true },
      { name: "sender", label: "Sender (email or identifier)", type: "text", required: true },
      { name: "message", label: "Voice Message", type: "textarea", required: true },
    ],
  },
  {
    name: "Get conversation from LinkedIn using lead's URL",
    path: "/api/v1/leads/conversation",
    fields: [
      { name: "linkedin_url", label: "LinkedIn URL", type: "text", required: true },
      { name: "sender", label: "Sender (email or identifier)", type: "text", required: true },
      { name: "is_sale_nav", label: "Is Sales Navigator? (true/false, optional)", type: "text", required: false },
    ],
  },
  {
    name: "Add lead to contact list",
    path: "/api/v1/leads/contact",
    fields: [
      { name: "linkedinUrl", label: "LinkedIn URL", type: "text", required: true },
      { name: "list_id", label: "List ID", type: "text", required: true },
      { name: "data", label: "Data (JSON Array, optional)", type: "textarea", required: false },
    ],
    apiKeyField: "apiKey"
  },
  {
    name: "Add existing lead to campaign",
    path: "/api/v1/leads/campaign",
    fields: [
      { name: "linkedin_url", label: "LinkedIn URL", type: "text", required: true },
      { name: "campaign_id", label: "Campaign ID", type: "text", required: true },
    ],
  },
  {
    name: "Remove lead from campaign",
    path: "/api/v1/leads/campaign/delete",
    fields: [
      { name: "linkedin_url", label: "LinkedIn URL", type: "text", required: true },
    ],
  },
  {
    name: "Delete a lead from workspace",
    path: "/api/v1/leads/contact/delete",
    fields: [
      { name: "linkedin_url", label: "LinkedIn URL", type: "text", required: true },
    ],
  },
];

const API_BASE = "https://prosp.ai";

export default function Dashboard() {
  const [apiKey, setApiKey] = useState("");
  const [results, setResults] = useState<any[]>(Array(ENDPOINTS.length).fill(null));
  const [loading, setLoading] = useState<number | null>(null);
  const [errors, setErrors] = useState<(string | null)[]>(Array(ENDPOINTS.length).fill(null));
  const [forms, setForms] = useState<any[]>(
    ENDPOINTS.map(endpoint => {
      const obj: any = {};
      endpoint.fields.forEach(f => (obj[f.name] = ""));
      return obj;
    })
  );

  const handleChange = (formIdx: number, field: string, value: string) => {
    setForms(prev => {
      const copy = [...prev];
      copy[formIdx] = { ...copy[formIdx], [field]: value };
      return copy;
    });
  };

  const handleSubmit = async (formIdx: number, e: React.FormEvent) => {
    e.preventDefault();
    setLoading(formIdx);
    setErrors(prev => prev.map((v, i) => (i === formIdx ? null : v)));
    setResults(prev => prev.map((v, i) => (i === formIdx ? null : v)));
    const endpoint = ENDPOINTS[formIdx];
    let body: any = { ...forms[formIdx] };
    // Use correct API key field name
    if (endpoint.apiKeyField) {
      body[endpoint.apiKeyField] = apiKey;
    } else {
      body.api_key = apiKey;
    }
    // Parse JSON fields
    endpoint.fields.forEach(f => {
      if (f.type === "textarea" && f.name === "data" && body[f.name]) {
        try {
          body[f.name] = JSON.parse(body[f.name]);
        } catch {
          setErrors(prev => prev.map((v, i) => (i === formIdx ? "Invalid JSON in data field" : v)));
          setLoading(null);
          return;
        }
      }
      if (f.name === "is_sale_nav" && body[f.name]) {
        body[f.name] = body[f.name] === "true";
      }
    });
    try {
      const res = await fetch(API_BASE + endpoint.path, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      setResults(prev => prev.map((v, i) => (i === formIdx ? data : v)));
    } catch (err: any) {
      setErrors(prev => prev.map((v, i) => (i === formIdx ? err.message : v)));
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-white text-black flex flex-col items-center p-8 gap-8">
      <h1 className="text-4xl font-extrabold mb-4 tracking-tight text-black drop-shadow">Prosp API Dashboard</h1>
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8 mb-8 flex flex-col gap-4 border border-gray-300">
        <label className="font-semibold text-lg text-black">API Key (used for all requests):
          <input
            type="text"
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            className="border-2 border-gray-300 rounded-lg px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-black w-full mt-2 bg-white transition placeholder-gray-500"
            placeholder="Enter your API key"
          />
        </label>
      </div>
      <div className="w-full max-w-2xl flex flex-col gap-10">
        {ENDPOINTS.map((endpoint, idx) => (
          <section key={endpoint.name} className="bg-white rounded-2xl shadow-lg p-8 border border-gray-300 transition hover:shadow-2xl hover:border-black">
            <h2 className="text-2xl font-bold mb-4 text-black flex items-center gap-2">
              <span className="inline-block w-2 h-6 bg-black rounded-r mr-2" />
              {endpoint.name}
            </h2>
            <form onSubmit={e => handleSubmit(idx, e)} className="flex flex-col gap-5">
              {endpoint.fields.map(field => (
                <label key={field.name} className="flex flex-col gap-1 text-base font-medium text-black">
                  {field.label}{field.required && <span className="text-red-500">*</span>}:
                  {field.type === "textarea" ? (
                    <textarea
                      value={forms[idx][field.name]}
                      onChange={e => handleChange(idx, field.name, e.target.value)}
                      className="border-2 border-gray-300 rounded-lg px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-black bg-white transition placeholder-gray-500"
                      rows={3}
                      placeholder={field.label}
                      required={field.required}
                    />
                  ) : (
                    <input
                      type={field.type}
                      value={forms[idx][field.name]}
                      onChange={e => handleChange(idx, field.name, e.target.value)}
                      className="border-2 border-gray-300 rounded-lg px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-black bg-white transition placeholder-gray-500"
                      placeholder={field.label}
                      required={field.required}
                    />
                  )}
                </label>
              ))}
              <button
                type="submit"
                className="bg-black text-white rounded-lg px-6 py-2 font-semibold shadow hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black disabled:opacity-50 transition"
                disabled={loading === idx}
              >
                {loading === idx ? "Sending..." : "Send Request"}
              </button>
            </form>
            {errors[idx] && <div className="text-red-600 mt-4 font-semibold bg-red-50 border border-red-200 rounded-lg px-4 py-2">Error: {errors[idx]}</div>}
            {results[idx] && (
              <div className="mt-6">
                <h3 className="font-semibold text-black mb-2">Response:</h3>
                <pre className="bg-gray-100 border border-gray-300 p-4 rounded-lg text-xs overflow-x-auto text-black shadow-inner">
                  {JSON.stringify(results[idx], null, 2)}
                </pre>
              </div>
            )}
          </section>
        ))}
      </div>
      <footer className="text-xs text-gray-500 mt-12">Powered by <a href="https://prosp.apidocumentation.com" className="underline hover:text-black" target="_blank" rel="noopener noreferrer">Prosp API docs</a></footer>
    </div>
  );
}
