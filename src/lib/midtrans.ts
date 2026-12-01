import crypto from "crypto";

/**
 * Konfigurasi & helper Midtrans Snap API (QRIS Otomatis).
 * Mode default: Sandbox (MIDTRANS_IS_PRODUCTION !== "true").
 */

export function midtransIsProduction(): boolean {
  return process.env.MIDTRANS_IS_PRODUCTION?.trim().toLowerCase() === "true";
}

export function midtransServerKey(): string {
  return process.env.MIDTRANS_SERVER_KEY?.trim() || "";
}

export function midtransClientKey(): string {
  return (
    process.env.MIDTRANS_CLIENT_KEY?.trim() ||
    process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY?.trim() ||
    ""
  );
}

export function midtransConfigured(): boolean {
  return Boolean(midtransServerKey());
}

function midtransSnapBaseUrl(): string {
  return midtransIsProduction()
    ? "https://app.midtrans.com"
    : "https://app.sandbox.midtrans.com";
}

function midtransApiBaseUrl(): string {
  return midtransIsProduction()
    ? "https://api.midtrans.com"
    : "https://api.sandbox.midtrans.com";
}

function authHeader(): string {
  const encoded = Buffer.from(`${midtransServerKey()}:`).toString("base64");
  return `Basic ${encoded}`;
}

export interface MidtransSnapResult {
  orderId: string;
  token: string;
  redirectUrl: string;
  snapJsUrl: string;
  clientKey: string;
}

/**
 * Membuat transaksi QRIS di Midtrans Snap API (/snap/v1/transactions).
 * Mengunci metode ke QRIS (other_qris & gopay) dengan nominal sesuai pesanan.
 */
export async function createMidtransSnapQris(params: {
  orderId: string;
  grossAmount: number;
  customerName: string;
  customerEmail?: string | null;
  customerPhone: string;
  itemName: string;
}): Promise<MidtransSnapResult> {
  const amount = Math.max(1000, Math.round(params.grossAmount));
  const payload = {
    transaction_details: {
      order_id: params.orderId,
      gross_amount: amount,
    },
    enabled_payments: ["other_qris", "gopay"],
    item_details: [
      {
        id: params.orderId,
        price: amount,
        quantity: 1,
        name: params.itemName.slice(0, 50),
      },
    ],
    customer_details: {
      first_name: params.customerName.slice(0, 50),
      email: params.customerEmail || "customer@unangloja.id",
      phone: params.customerPhone,
    },
  };

  const res = await fetch(`${midtransSnapBaseUrl()}/snap/v1/transactions`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: authHeader(),
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const data = (await res.json().catch(() => ({}))) as {
    token?: string;
    redirect_url?: string;
    error_messages?: string[];
  };

  if (!res.ok || !data.token || !data.redirect_url) {
    throw new Error(
      data.error_messages?.join(", ") || `Midtrans Snap error (${res.status})`,
    );
  }

  return {
    orderId: params.orderId,
    token: data.token,
    redirectUrl: data.redirect_url,
    snapJsUrl: `${midtransSnapBaseUrl()}/snap/snap.js`,
    clientKey: midtransClientKey(),
  };
}

export interface MidtransStatusResult {
  transactionStatus: string;
  fraudStatus?: string;
  paymentType?: string;
  paid: boolean;
  expired: boolean;
}

/** Mengecek status transaksi ke Midtrans (/v2/{orderId}/status) bila tersedia. */
export async function getMidtransStatus(orderId: string): Promise<MidtransStatusResult> {
  const res = await fetch(
    `${midtransApiBaseUrl()}/v2/${encodeURIComponent(orderId)}/status`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: authHeader(),
      },
      cache: "no-store",
    },
  );

  if (!res.ok) {
    return {
      transactionStatus: "pending",
      paid: false,
      expired: false,
    };
  }

  const data = (await res.json().catch(() => ({}))) as {
    transaction_status?: string;
    fraud_status?: string;
    payment_type?: string;
  };

  const txStatus = (data.transaction_status || "pending").toLowerCase();
  const fraud = (data.fraud_status || "accept").toLowerCase();
  const paid =
    txStatus === "settlement" || (txStatus === "capture" && fraud === "accept");
  const expired = ["expire", "cancel", "deny", "failure"].includes(txStatus);

  return {
    transactionStatus: txStatus,
    fraudStatus: data.fraud_status,
    paymentType: data.payment_type,
    paid,
    expired,
  };
}

/** Verifikasi signature webhook Midtrans (SHA-512). */
export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  const serverKey = midtransServerKey();
  if (!serverKey || !params.signatureKey) return false;
  const raw = `${params.orderId}${params.statusCode}${params.grossAmount}${serverKey}`;
  const expected = crypto.createHash("sha512").update(raw).digest("hex");
  return expected === params.signatureKey;
}
