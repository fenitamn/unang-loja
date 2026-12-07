import { NextRequest, NextResponse } from "next/server";
import { getOrderByReferralCode, storeAvailable } from "@/lib/store";

/** GET /api/orders/referral?code=UL-XXXXXX — validasi kode referral di database. */
export async function GET(req: NextRequest) {
  const code = (req.nextUrl.searchParams.get("code") ?? "").trim().toUpperCase();
  if (!/^UL-[A-Z0-9]{6}$/.test(code)) {
    return NextResponse.json(
      { valid: false, error: "Format kode referral harus UL-XXXXXX." },
      { status: 400 },
    );
  }
  if (!storeAvailable()) {
    return NextResponse.json(
      { valid: false, error: "Database belum dikonfigurasi." },
      { status: 503 },
    );
  }

  try {
    const existing = await getOrderByReferralCode(code);
    if (!existing) {
      return NextResponse.json(
        { valid: false, error: "Kode referral tidak ditemukan." },
        { status: 404 },
      );
    }
    return NextResponse.json({
      valid: true,
      code,
      discountRate: 0.1,
    });
  } catch (error) {
    console.error("[orders:referral]", error);
    return NextResponse.json(
      { valid: false, error: "Gagal memvalidasi kode referral." },
      { status: 500 },
    );
  }
}
