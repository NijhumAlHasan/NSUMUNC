import { list, put } from "@vercel/blob";
import { getDb, getSiteContent } from "./db";

const STATE_BLOB_PATH = "nsumunc-cms-state.json";
const EXCLUDED_SETTING_KEYS = new Set([
  "admin_password",
  "preview_claimed_device",
  "invite_token",
]);

type CloudCmsState = {
  updatedAt: number;
  settings: Record<string, string>;
  announcements: Record<string, unknown>[];
  events: Record<string, unknown>[];
  team_members: Record<string, unknown>[];
  achievements: Record<string, unknown>[];
  gallery_items: Record<string, unknown>[];
};

let lastAppliedBlobTime = 0;
let lastAppliedVersion = 0;
let syncInFlight: Promise<void> | null = null;

function isCloudEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function ensureCloudSynced(force = false): Promise<void> {
  if (!isCloudEnabled()) return;

  if (syncInFlight) {
    await syncInFlight;
    if (!force) return;
  }

  syncInFlight = (async () => {
    try {
      const res = await list({ prefix: STATE_BLOB_PATH, limit: 5 });
      const match = res.blobs.find((b) => b.pathname === STATE_BLOB_PATH);
      if (!match) return;

      const blobTime = match.uploadedAt ? new Date(match.uploadedAt).getTime() : 0;
      if (!force && blobTime > 0 && blobTime === lastAppliedBlobTime) {
        return;
      }

      const fetchRes = await fetch(`${match.url}?v=${blobTime || Date.now()}`, { cache: "no-store" });
      if (!fetchRes.ok) return;

      const state = (await fetchRes.json()) as CloudCmsState;
      if (!state || typeof state.updatedAt !== "number") return;
      if (!force && state.updatedAt <= lastAppliedVersion) {
        if (blobTime > 0) lastAppliedBlobTime = blobTime;
        return;
      }

      const database = getDb();
      const apply = database.transaction(() => {
        if (state.settings) {
          const upsert = database.prepare(
            "INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)"
          );
          for (const [k, v] of Object.entries(state.settings)) {
            if (EXCLUDED_SETTING_KEYS.has(k)) continue;
            if (typeof v === "string") upsert.run(k, v);
          }
        }

        if (Array.isArray(state.announcements)) {
          database.exec("DELETE FROM announcements");
          const ins = database.prepare(
            "INSERT INTO announcements (id, title, body, category, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, COALESCE(?, CURRENT_TIMESTAMP), COALESCE(?, CURRENT_TIMESTAMP))"
          );
          for (const a of state.announcements) {
            ins.run(a.id ?? null, a.title ?? "", a.body ?? "", a.category ?? "general", a.is_active ?? 1, a.created_at ?? null, a.updated_at ?? null);
          }
        }

        if (Array.isArray(state.events)) {
          database.exec("DELETE FROM events");
          const ins = database.prepare(
            "INSERT INTO events (id, year, title, short_title, theme, date_label, description, image, type, status, delegates, committees, days, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
          );
          for (const e of state.events) {
            ins.run(
              e.id ?? null,
              e.year ?? "2026",
              e.title ?? "",
              e.short_title ?? "",
              e.theme ?? "",
              e.date_label ?? "",
              e.description ?? "",
              e.image ?? "",
              e.type ?? "conference",
              e.status ?? "completed",
              e.delegates ?? null,
              e.committees ?? null,
              e.days ?? null,
              e.sort_order ?? 0,
              e.is_active ?? 1
            );
          }
        }

        if (Array.isArray(state.team_members)) {
          database.exec("DELETE FROM team_members");
          const ins = database.prepare(
            "INSERT INTO team_members (id, role, name, initial, description, image, body_type, wing, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
          );
          for (const m of state.team_members) {
            ins.run(
              m.id ?? null,
              m.role ?? "",
              m.name ?? "TBA",
              m.initial ?? "N",
              m.description ?? "",
              m.image ?? "",
              m.body_type ?? "executive",
              m.wing ?? "",
              m.sort_order ?? 0,
              m.is_active ?? 1
            );
          }
        }

        if (Array.isArray(state.achievements)) {
          database.exec("DELETE FROM achievements");
          const ins = database.prepare(
            "INSERT INTO achievements (id, conference, name, award, image, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)"
          );
          for (const ac of state.achievements) {
            ins.run(
              ac.id ?? null,
              ac.conference ?? "",
              ac.name ?? "",
              ac.award ?? "",
              ac.image ?? "",
              ac.sort_order ?? 0,
              ac.is_active ?? 1
            );
          }
        }

        if (Array.isArray(state.gallery_items)) {
          database.exec("DELETE FROM gallery_items");
          const ins = database.prepare(
            "INSERT INTO gallery_items (id, src, caption, category, year, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)"
          );
          for (const g of state.gallery_items) {
            ins.run(
              g.id ?? null,
              g.src ?? "",
              g.caption ?? "",
              g.category ?? "Conference",
              g.year ?? "2026",
              g.sort_order ?? 0,
              g.is_active ?? 1
            );
          }
        }
      });

      apply();
      lastAppliedVersion = state.updatedAt;
      if (blobTime > 0) lastAppliedBlobTime = blobTime;
    } catch (err) {
      console.error("ensureCloudSynced error:", err);
    } finally {
      syncInFlight = null;
    }
  })();

  await syncInFlight;
}

export async function prepareDbForMutation(): Promise<void> {
  await ensureCloudSynced(true);
}

export async function getLiveSiteContent() {
  await ensureCloudSynced();
  return getSiteContent();
}

export async function syncDbToCloud(): Promise<void> {
  if (!isCloudEnabled()) return;

  try {
    const database = getDb();
    const settingsRows = database
      .prepare("SELECT key, value FROM site_settings")
      .all() as { key: string; value: string }[];
    const settings: Record<string, string> = {};
    for (const r of settingsRows) {
      if (!EXCLUDED_SETTING_KEYS.has(r.key)) {
        settings[r.key] = r.value;
      }
    }

    const updatedAt = Date.now();
    const payload: CloudCmsState = {
      updatedAt,
      settings,
      announcements: database.prepare("SELECT * FROM announcements ORDER BY id ASC").all() as Record<string, unknown>[],
      events: database.prepare("SELECT * FROM events ORDER BY sort_order ASC, id ASC").all() as Record<string, unknown>[],
      team_members: database.prepare("SELECT * FROM team_members ORDER BY sort_order ASC, id ASC").all() as Record<string, unknown>[],
      achievements: database.prepare("SELECT * FROM achievements ORDER BY sort_order ASC, id ASC").all() as Record<string, unknown>[],
      gallery_items: database.prepare("SELECT * FROM gallery_items ORDER BY sort_order ASC, id ASC").all() as Record<string, unknown>[],
    };

    await put(STATE_BLOB_PATH, JSON.stringify(payload), {
      access: "public",
      allowOverwrite: true,
      addRandomSuffix: false,
      cacheControlMaxAge: 0,
      contentType: "application/json",
    });

    lastAppliedVersion = updatedAt;
    lastAppliedBlobTime = updatedAt;
  } catch (err) {
    console.error("syncDbToCloud error:", err);
  }
}
