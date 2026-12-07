import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getOrderByResi, listGuides, storeAvailable, updateOrder } from "@/lib/store";
import { extractMysteryTheme, normalizeResi } from "@/lib/data";

/** GET /api/track?resi=UL-... — data pelacakan publik (aman: tidak ada bukti bayar / kontak pribadi). */
export async function GET(req: NextRequest) {
  const rawResi = req.nextUrl.searchParams.get("resi") ?? "";
  const resi = normalizeResi(rawResi);
  if (!resi) {
    return NextResponse.json({ error: "Resi wajib diisi." }, { status: 400 });
  }
  if (!storeAvailable()) {
    return NextResponse.json({ error: "Database belum dikonfigurasi." }, { status: 503 });
  }

  try {
    const order = await getOrderByResi(resi);
    if (!order) {
      return NextResponse.json({ error: "Resi tidak ditemukan." }, { status: 404 });
    }

    const user = await getSession();
    // Jika pelanggan sedang login dan pesanan cocok (atau belum tertaut customer_id), sinkronkan otomatis ke database
    if (user && user.role === "customer" && !order.customer_id) {
      if (
        (order.email && user.email && order.email.toLowerCase() === user.email.toLowerCase()) ||
        (order.phone && user.phone && order.phone.replace(/\D/g, "") === user.phone.replace(/\D/g, ""))
      ) {
        await updateOrder(order.id, { customer_id: user.id }).catch(() => null);
      }
    }

    const guides = await listGuides();
    const guide = order.guide_id ? guides.find((g) => g.id === order.guide_id) : null;

    return NextResponse.json({
      order: {
        resi: order.resi,
        status: order.status,
        payment_status: order.payment_status,
        service_key: order.service_key,
        mystery_theme: extractMysteryTheme(order.notes),
        date: order.date,
        meeting_point: order.meeting_point,
        zone: order.zone,
        suitcases: order.suitcases,
        participants: order.participants,
        name: order.name,
        seal_code: order.seal_code,
        guide_name: guide?.name ?? null,
        ketertarikan_pelanggan: order.ketertarikan_pelanggan ?? [],
        kode_referral: order.kode_referral ?? null,
        total: order.total,
        payment_method: order.payment_method,
        created_at: order.created_at,
        updated_at: order.updated_at,
        verified_at: order.verified_at,
      },
    });
  } catch (error) {
    console.error("[track]", error);
    return NextResponse.json({ error: "Gagal melacak pesanan." }, { status: 500 });
  }
}
