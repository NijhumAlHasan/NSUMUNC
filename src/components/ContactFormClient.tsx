"use client";

import { useState } from "react";

export default function ContactFormClient({
  subjects = [
    "Join the Club",
    "NSUIMUN Registration",
    "Partnership / Sponsorship",
    "General Inquiry",
    "Media / Press",
  ],
}: {
  subjects?: string[];
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: subjects[0] || "General Inquiry",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setMsg("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("err");
        setMsg(data.error || "Unable to send message.");
      } else {
        setStatus("ok");
        setMsg(data.message || "Your message has been sent to the Secretariat.");
        setForm({ name: "", email: "", subject: subjects[0] || "General Inquiry", message: "" });
      }
    } catch {
      setStatus("err");
      setMsg("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
          Full Name *
        </label>
        <input
          type="text"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Your full name"
          className="w-full px-4 py-3 rounded-lg bg-[#F7F8FA] border border-slate-200 text-sm text-[#001433] focus:outline-none focus:border-[#09529E] focus:bg-white"
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
          Email Address *
        </label>
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="you@university.edu"
          className="w-full px-4 py-3 rounded-lg bg-[#F7F8FA] border border-slate-200 text-sm text-[#001433] focus:outline-none focus:border-[#09529E] focus:bg-white"
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
          Subject
        </label>
        <select
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          className="w-full px-4 py-3 rounded-lg bg-[#F7F8FA] border border-slate-200 text-sm text-[#001433] focus:outline-none focus:border-[#09529E] focus:bg-white"
        >
          {subjects.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
          Message *
        </label>
        <textarea
          rows={4}
          required
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Write your message here..."
          className="w-full px-4 py-3 rounded-lg bg-[#F7F8FA] border border-slate-200 text-sm text-[#001433] focus:outline-none focus:border-[#09529E] focus:bg-white"
        />
      </div>

      {msg && (
        <div
          className={`px-4 py-3 rounded-lg text-xs font-semibold border ${
            status === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {msg}
        </div>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full py-3 rounded-md bg-[#09529E] text-white text-sm font-bold hover:bg-[#001433] transition-colors disabled:opacity-60 cursor-pointer"
      >
        {status === "sending" ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
