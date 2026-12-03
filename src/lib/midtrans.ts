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

export function midtransSignatureKey(): string {
  return process.env.MIDTRANS_SIGNATURE_KEY?.trim() || "";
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
  qrString: string | null;
  qrisUrl: string | null;
  qrisExpiration: string | null;
}

/**
 * Membuat transaksi QRIS di Midtrans Snap API (/snap/v1/transactions)
 * lalu langsung men-charge metode other_qris agar barcode QRIS (qr_string & qris_url)
 * langsung muncul tanpa menu pilihan metode pembayaran lagi.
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
    enabled_payments: ["other_qris"],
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

  // Langsung charge other_qris pada token Snap agar barcode QRIS langsung tersedia
  let qrString: string | null = null;
  let qrisUrl: string | null = null;
  let qrisExpiration: string | null = null;
  try {
    const chargeRes = await fetch(
      `${midtransSnapBaseUrl()}/snap/v2/transactions/${encodeURIComponent(data.token)}/charge`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ payment_type: "other_qris" }),
        cache: "no-store",
      },
    );
    const chargeData = (await chargeRes.json().catch(() => ({}))) as {
      qr_string?: string;
      qris_url?: string;
      qris_expiration?: string;
    };
    if (chargeData.qr_string) qrString = chargeData.qr_string;
    if (chargeData.qris_url) qrisUrl = chargeData.qris_url;
    if (chargeData.qris_expiration) qrisExpiration = chargeData.qris_expiration;
  } catch {
    // Fallback tetap mengembalikan redirectUrl jika charge langsung gagal
  }

  return {
    orderId: params.orderId,
    token: data.token,
    redirectUrl: data.redirect_url,
    snapJsUrl: `${midtransSnapBaseUrl()}/snap/snap.js`,
    clientKey: midtransClientKey(),
    qrString,
    qrisUrl,
    qrisExpiration,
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

/** Verifikasi signature webhook Midtrans (SHA-512) menggunakan Signature Secret Key atau Server Key. */
export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  if (!params.signatureKey) return false;
  const candidateKeys = [midtransSignatureKey(), midtransServerKey()].filter(Boolean);
  if (candidateKeys.length === 0) return false;

  const amounts = Array.from(
    new Set([
      params.grossAmount,
      Number.isFinite(Number(params.grossAmount))
        ? Number(params.grossAmount).toFixed(2)
        : params.grossAmount,
      Number.isFinite(Number(params.grossAmount))
        ? String(Math.round(Number(params.grossAmount)))
        : params.grossAmount,
    ]),
  );

  for (const key of candidateKeys) {
    for (const amt of amounts) {
      const raw = `${params.orderId}${params.statusCode}${amt}${key}`;
      const expected = crypto.createHash("sha512").update(raw).digest("hex");
      if (expected === params.signatureKey) {
        return true;
      }
    }
  }
  return false;
}
