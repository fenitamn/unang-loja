import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getMidtransStatus, midtransConfigured } from "@/lib/midtrans";
import { getOrderByResi, updateOrder } from "@/lib/store";

/**
 * GET /api/payments/midtrans/status?resi=UL-...
 * Mengecek status pembayaran QRIS ke database & langsung ke Midtrans API.
 * Jika Midtrans menyatakan sudah settlement/lunas, otomatis update database menjadi PAID.
 */
export async function GET(req: NextRequest) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  }

  const resi = req.nextUrl.searchParams.get("resi")?.trim() || "";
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
      paid: true,
      expired: false,
      paymentStatus: "PAID",
      orderStatus: order.status,
      resi: order.resi,
    });
  }

  if (!midtransConfigured()) {
    return NextResponse.json({
      paid: false,
      expired: false,
      paymentStatus: order.payment_status,
      orderStatus: order.status,
      resi: order.resi,
    });
  }

  try {
    const status = await getMidtransStatus(order.resi);

    if (status.paid) {
      const nextOrderStatus = order.status === "BARU" ? "DIKONFIRMASI" : order.status;
      await updateOrder(order.id, {
        payment_status: "PAID",
        status: nextOrderStatus,
        verified_at: new Date().toISOString(),
        verified_by: "Midtrans QRIS (Otomatis)",
      });
      return NextResponse.json({
        paid: true,
        expired: false,
        paymentStatus: "PAID",
        orderStatus: nextOrderStatus,
        resi: order.resi,
      });
    }

    if (status.expired) {
      return NextResponse.json({
        paid: false,
        expired: true,
        paymentStatus: "REJECTED",
        orderStatus: order.status,
        resi: order.resi,
      });
    }

    return NextResponse.json({
      paid: false,
      expired: false,
      paymentStatus: order.payment_status,
      orderStatus: order.status,
      resi: order.resi,
    });
  } catch (error) {
    console.error("[midtrans:status]", error);
    return NextResponse.json({
      paid: false,
      expired: false,
      paymentStatus: order.payment_status,
      orderStatus: order.status,
      resi: order.resi,
    });
  }
}
