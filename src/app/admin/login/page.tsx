"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-16 bg-[#F7F8FA] text-[#0B1B3B]"
      style={{ fontFamily: "var(--font-outfit), sans-serif" }}
    >
      <div className="w-full max-w-md">
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 shadow-sm">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-[#0B1B3B] text-[#E6A825] flex items-center justify-center mx-auto mb-4 text-lg font-extrabold">
              UN
            </div>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E6A825] block mb-1">
              NSUMUNC Secretariat
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1B3B]">
              Admin Sign In
            </h1>
            <p className="text-xs text-slate-500 mt-2">
              Restricted to authorized NSUMUNC Executive Board members.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
              >
                Admin Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-3 rounded-lg bg-[#F7F8FA] border border-slate-200 text-sm text-[#0B1B3B] focus:outline-none focus:border-[#0B1B3B] focus:bg-white"
              />
            </div>

            {error && (
              <div className="px-4 py-3 rounded-lg text-xs font-semibold bg-red-50 border border-red-200 text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-[#0B1B3B] text-white text-sm font-bold hover:bg-[#162C5B] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200 text-center">
            <Link
              href="/"
              className="text-xs font-semibold text-slate-500 hover:text-[#0B1B3B] transition-colors"
            >
              ← Back to Public Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
