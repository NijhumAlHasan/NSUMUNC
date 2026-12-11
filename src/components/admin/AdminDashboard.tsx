"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  Announcement,
  DbEvent,
  TeamMember,
  DbAchievement,
  DbGalleryItem,
  ContactMessage,
  NewsletterSubscriber,
} from "@/lib/db";
import MirrorAdminEditor from "./MirrorAdminEditor";

type Props = {
  initialAnnouncements: Announcement[];
  initialEvents: DbEvent[];
  initialTeam: TeamMember[];
  initialAchievements: DbAchievement[];
  initialGallery: DbGalleryItem[];
  initialMessages: ContactMessage[];
  initialSubscribers: NewsletterSubscriber[];
  initialSettings: Record<string, string>;
};

export default function AdminDashboard({
  initialAnnouncements,
  initialEvents,
  initialTeam,
  initialAchievements,
  initialGallery,
  initialMessages,
  initialSubscribers,
  initialSettings,
}: Props) {
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements);
  const [settings, setSettings] = useState<Record<string, string>>(initialSettings);
  const [toast, setToast] = useState<{ text: string; type: "ok" | "err" } | null>(null);
  const router = useRouter();

  const notify = (text: string, type: "ok" | "err" = "ok") => {
    setToast({ text, type });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const saveSettingsSubset = async (
    updates: Record<string, string>,
    successMessage = "Changes saved to live website ✓"
  ) => {
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Failed to save changes", "err");
      } else {
        setSettings((prev) => ({ ...prev, ...updates }));
        notify(successMessage, "ok");
        router.refresh();
      }
    } catch {
      notify("Network error while saving settings", "err");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="admin-light-theme min-h-screen pt-0 pb-20 bg-[#F7F8FA] text-[#0B1B3B]">
      {/* Floating Toast Notification */}
      {toast && (
        <div
          className="fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-2xl font-bold text-sm flex items-center gap-3 border animate-fade-in-up"
          style={{
            background: toast.type === "ok" ? "rgba(6, 38, 22, 0.96)" : "rgba(45, 10, 14, 0.96)",
            borderColor: toast.type === "ok" ? "#4ade80" : "#f87171",
            color: "white",
          }}
        >
          <span>{toast.type === "ok" ? "✅" : "⚠️"}</span>
          <span>{toast.text}</span>
          <button onClick={() => setToast(null)} className="ml-2 text-xs opacity-75 hover:opacity-100">
            ✕
          </button>
        </div>
      )}

      {/* Top bar */}
      <header
        className="glass-dark border-b sticky top-0 z-40 px-4 sm:px-6 py-3"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, var(--un-blue), var(--gold))" }}
            >
              <svg viewBox="0 0 40 40" className="w-5 h-5" fill="none" stroke="white" strokeWidth="2">
                <circle cx="20" cy="20" r="17" />
                <ellipse cx="20" cy="20" rx="8" ry="17" />
                <line x1="3" y1="20" x2="37" y2="20" />
              </svg>
            </div>
            <div>
              <span className="text-white font-extrabold text-sm sm:text-base">Admin Control Center</span>
              <span className="text-xs ml-2 hidden sm:inline" style={{ color: "var(--gold-bright)" }}>
                Live Site Mirror Editor
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold border border-white/15 transition-all hover:border-white/30"
              style={{ color: "var(--text-base)" }}
            >
              View Live Site ↗
            </a>
            <button
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all hover:border-red-500/40"
              style={{ color: "#f87171", borderColor: "rgba(239,68,68,0.25)" }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <MirrorAdminEditor
          settings={settings}
          onSaveSubset={saveSettingsSubset}
          notify={notify}
          announcements={announcements}
          setAnnouncements={setAnnouncements}
          initialEvents={initialEvents}
          initialTeam={initialTeam}
          initialAchievements={initialAchievements}
          initialGallery={initialGallery}
          initialMessages={initialMessages}
          initialSubscribers={initialSubscribers}
        />
      </div>
    </div>
  );
}
