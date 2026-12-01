import { NextResponse } from "next/server";
import { getDb, getDbConfig } from "@/lib/supabase";

// Jangan pernah mengembalikan nilai env/secret di endpoint ini.
export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDbConfig();
  const authSecret = Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.trim().length >= 16);
  const adminSeed = Boolean(
    process.env.ADMIN_EMAIL?.trim() &&
      process.env.ADMIN_PASSWORD &&
      process.env.ADMIN_PASSWORD.length >= 8,
  );
  const noStore = { "Cache-Control": "no-store" };

  if (!db.configured) {
    return NextResponse.json(
      { ok: false, database: "missing", db, authSecret, adminSeed },
      { status: 503, headers: noStore },
    );
  }

  try {
    const { error } = await getDb().from("app_users").select("id", {
      count: "exact",
      head: true,
    });
    if (error) {
      return NextResponse.json(
        {
          ok: false,
          database: "error",
          code: error.code ?? "DB_ERROR",
          db,
          authSecret,
          adminSeed,
        },
        { status: 503, headers: noStore },
      );
    }
    return NextResponse.json(
      { ok: true, database: "supabase", db, authSecret, adminSeed },
      { headers: noStore },
    );
  } catch (error) {
    console.error("[health] database check failed", error);
    return NextResponse.json(
      { ok: false, database: "error", code: "DB_UNREACHABLE", db, authSecret, adminSeed },
      { status: 503, headers: noStore },
    );
  }
}
