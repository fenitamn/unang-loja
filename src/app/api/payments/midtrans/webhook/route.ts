import { NextRequest, NextResponse } from "next/server";
import { verifyMidtransSignature } from "@/lib/midtrans";
import { getOrderByResi, updateOrder } from "@/lib/store";

type MidtransWebhookPayload = {
  order_id?: string;
  status_code?: string;
  gross_amount?: string;
  signature_key?: string;
  transaction_status?: string;
  fraud_status?: string;
  payment_type?: string;
};

/**
 * POST /api/payments/midtrans/webhook
 * Menerima notifikasi otomatis (webhook) dari Midtrans saat QRIS dibayar.
 */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as MidtransWebhookPayload;

  const orderId = String(body.order_id || "").trim();
  const statusCode = String(body.status_code || "").trim();
  const grossAmount = String(body.gross_amount || "").trim();
  const signatureKey = String(body.signature_key || "").trim();

  if (!orderId || !statusCode || !grossAmount || !signatureKey) {
    return NextResponse.json({ error: "Payload webhook tidak lengkap." }, { status: 400 });
  }

  const valid = verifyMidtransSignature({
    orderId,
    statusCode,
    grossAmount,
    signatureKey,
  });

  if (!valid) {
    console.warn("[midtrans:webhook] signature mismatch", {
      orderId,
      statusCode,
      grossAmount,
    });
    return NextResponse.json({ error: "Signature tidak valid." }, { status: 403 });
  }

  const order = await getOrderByResi(orderId);
  if (!order) {
    return NextResponse.json({ ok: true, message: "Order tidak ditemukan." });
  }

  const txStatus = (body.transaction_status || "").toLowerCase();
  const fraud = (body.fraud_status || "accept").toLowerCase();

  if (txStatus === "settlement" || (txStatus === "capture" && fraud === "accept")) {
    await updateOrder(order.id, {
      payment_status: "PAID",
      status: order.status === "BARU" ? "DIKONFIRMASI" : order.status,
      verified_at: new Date().toISOString(),
      verified_by: "Midtrans QRIS Webhook",
    });
  } else if (["expire", "cancel", "deny", "failure"].includes(txStatus)) {
    if (order.payment_status !== "PAID") {
      await updateOrder(order.id, {
        payment_status: "REJECTED",
      });
    }
  }

  return NextResponse.json({ ok: true });
}
