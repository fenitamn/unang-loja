import crypto from "crypto";

/**
 * Konfigurasi & helper Midtrans Core API (QRIS Otomatis).
 * Mode default: Sandbox (MIDTRANS_IS_PRODUCTION !== "true").
 */

export function midtransIsProduction(): boolean {
  return process.env.MIDTRANS_IS_PRODUCTION?.trim().toLowerCase() === "true";
}

export function midtransServerKey(): string {
  return process.env.MIDTRANS_SERVER_KEY?.trim() || "";
}

export function midtransConfigured(): boolean {
  return Boolean(midtransServerKey());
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

export interface MidtransQrisChargeResult {
  orderId: string;
  transactionId: string;
  transactionStatus: string;
  grossAmount: number;
  qrString: string | null;
  qrUrl: string | null;
  expiryTime: string | null;
}

/**
 * Membuat transaksi QRIS di Midtrans Core API (/v2/charge).
 * Menghasilkan qr_string & URL gambar QRIS dengan nominal yang sudah dikunci.
 */
export async function chargeMidtransQris(params: {
  orderId: string;
  grossAmount: number;
  customerName: string;
  customerEmail?: string | null;
  customerPhone: string;
  itemName: string;
}): Promise<MidtransQrisChargeResult> {
  const amount = Math.max(1000, Math.round(params.grossAmount));
  const payload = {
    payment_type: "qris",
    transaction_details: {
      order_id: params.orderId,
      gross_amount: amount,
    },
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
    qris: {
      acquirer: "gopay",
    },
  };

  const res = await fetch(`${midtransApiBaseUrl()}/v2/charge`, {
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
    status_code?: string;
    status_message?: string;
    transaction_id?: string;
    transaction_status?: string;
    order_id?: string;
    gross_amount?: string;
    qr_string?: string;
    expiry_time?: string;
    actions?: Array<{ name?: string; url?: string }>;
  };

  if (!res.ok || (data.status_code && !["200", "201"].includes(data.status_code))) {
    throw new Error(data.status_message || `Midtrans error (${res.status})`);
  }

  const qrAction = data.actions?.find((a) => a.name === "generate-qr-code");

  return {
    orderId: data.order_id || params.orderId,
    transactionId: data.transaction_id || "",
    transactionStatus: data.transaction_status || "pending",
    grossAmount: amount,
    qrString: data.qr_string || null,
    qrUrl: qrAction?.url || null,
    expiryTime: data.expiry_time || null,
  };
}

export interface MidtransStatusResult {
  transactionStatus: string;
  fraudStatus?: string;
  paymentType?: string;
  paid: boolean;
  expired: boolean;
}

/** Mengecek status transaksi langsung ke Midtrans (/v2/{orderId}/status). */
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

  const data = (await res.json().catch(() => ({}))) as {
    status_code?: string;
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
