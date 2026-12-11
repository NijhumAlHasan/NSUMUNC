import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { syncDbToCloud, prepareDbForMutation } from "@/lib/cloud-sync";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb, type Announcement } from "@/lib/db";

async function guard() {
  if (!(await isAdminAuthenticated()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return null;
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard();
  if (g) return g;
  try {
    await prepareDbForMutation();
    const { id } = await params;
    const payload = (await req.json()) as {
      title?: string;
      body?: string;
      category?: string;
      is_active?: number | boolean;
    };
    const db = getDb();
    const existing = db.prepare("SELECT * FROM announcements WHERE id=?").get(id) as Announcement | undefined;
    if (!existing) {
      return NextResponse.json({ error: "Announcement not found" }, { status: 404 });
    }

    const nextTitle = payload.title !== undefined ? payload.title.trim() : existing.title;
    const nextBody = payload.body !== undefined ? payload.body.trim() : existing.body;
    const nextCategory = payload.category !== undefined ? (payload.category || "general") : existing.category;
    if (!nextTitle || !nextBody) {
      return NextResponse.json({ error: "Title and body are required" }, { status: 400 });
    }
    const activeVal = payload.is_active !== undefined ? (payload.is_active ? 1 : 0) : existing.is_active;

    db.prepare(
      "UPDATE announcements SET title=?, body=?, category=?, is_active=?, updated_at=CURRENT_TIMESTAMP WHERE id=?"
    ).run(nextTitle, nextBody, nextCategory, activeVal, id);
    await syncDbToCloud();
    revalidatePath("/", "layout");
    return NextResponse.json(
      { success: true },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (err) {
    console.error("PUT /api/admin/announcements/[id] error:", err);
    return NextResponse.json({ error: "Failed to update announcement" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const g = await guard();
  if (g) return g;
  try {
    await prepareDbForMutation();
    const { id } = await params;
    getDb().prepare("DELETE FROM announcements WHERE id=?").run(id);
    await syncDbToCloud();
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/admin/announcements/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete announcement" }, { status: 500 });
  }
}
