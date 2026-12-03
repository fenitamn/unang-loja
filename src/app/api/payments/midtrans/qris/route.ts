import { NextRequest, NextResponse } from "next/server";
import { getSession, sameOrigin } from "@/lib/auth";
import { serviceLabel } from "@/lib/admin-ui";
import { createMidtransSnapQris, midtransConfigured } from "@/lib/midtrans";
import { getOrderByResi } from "@/lib/store";

/**
 * POST /api/payments/midtrans/qris
 * Membuat sesi pembayaran QRIS Midtrans Snap untuk pesanan berdasarkan nomor resi.
 */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 403 });
  }
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  }
  if (!midtransConfigured()) {
    return NextResponse.json(
      {
        error:
          "Midtrans Server Key belum diisi di .env.local / Vercel. Silakan isi MIDTRANS_SERVER_KEY terlebih dahulu.",
        code: "MIDTRANS_NOT_CONFIGURED",
      },
      { status: 503 },
    );
  }

  const body = (await req.json().catch(() => ({}))) as { resi?: string };
  const resi = String(body.resi || "").trim();
  if (!resi) {
    return NextResponse.json({ error: "Nomor resi wajib diisi." }, { status: 400 });
  }

  const order = await getOrderByResi(resi);
  if (!order) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
  }
  if (user.role !== "admin" && order.customer_id && order.customer_id !== user.id) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  if (order.payment_status === "PAID") {
    return NextResponse.json({
      alreadyPaid: true,
      resi: order.resi,
      total: order.total,
    });
  }

  try {
    const snap = await createMidtransSnapQris({
      orderId: order.resi,
      grossAmount: order.total,
      customerName: order.name,
      customerEmail: order.email,
      customerPhone: order.phone,
      itemName: serviceLabel(order.service_key) || "Layanan Unang Loja",
    });

    return NextResponse.json({
      alreadyPaid: false,
      resi: order.resi,
      total: order.total,
      snapToken: snap.token,
      redirectUrl: snap.redirectUrl,
      snapJsUrl: snap.snapJsUrl,
      clientKey: snap.clientKey,
      qrString: snap.qrString,
      qrisUrl: snap.qrisUrl,
      qrisExpiration: snap.qrisExpiration,
    });
  } catch (error) {
    console.error("[midtrans:qris]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `Gagal membuat pembayaran QRIS Midtrans: ${error.message}`
            : "Gagal menghubungi Midtrans.",
      },
      { status: 502 },
    );
  }
}
