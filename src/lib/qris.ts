/**
 * Utilitas QRIS Dinamis (standar EMVCo / ASPI Indonesia).
 * Mengubah payload QRIS statis Unang Loja menjadi QRIS dinamis dengan
 * menyisipkan Tag 54 (Transaction Amount) dan menghitung ulang CRC16-CCITT,
 * sehingga nominal tagihan otomatis muncul saat pelanggan memindai QRIS.
 */

export const QRIS_MERCHANT_NAME = "Unang Loja, Service";
export const QRIS_NMID = "ID1026651097291";

export const STATIC_QRIS_PAYLOAD =
  process.env.NEXT_PUBLIC_QRIS_STATIC?.trim() ||
  "00020101021126570011ID.DANA.WWW011893600915395701183502099570118350303UMI51440014ID.CO.QRIS.WWW0215ID10266510972910303UMI5204899953033605802ID5919Unang Loja, Service6007Sibolga6105225356304F272";

/** Hitung CRC16-CCITT (polinomial 0x1021, nilai awal 0xFFFF) sesuai standar EMV QRIS. */
export function computeCrc16(payloadWithoutCrc: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payloadWithoutCrc.length; i++) {
    crc ^= payloadWithoutCrc.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * Menghasilkan string QRIS dinamis dengan nominal otomatis (IDR).
 * Jika amount <= 0, mengembalikan QRIS statis asli.
 */
export function buildDynamicQris(amount: number): string {
  const cleanAmount = Math.round(Number.isFinite(amount) ? amount : 0);
  const base = STATIC_QRIS_PAYLOAD.trim();

  if (cleanAmount <= 0) {
    return base;
  }

  // Hapus 4 karakter CRC lama di akhir (setelah tag 6304)
  const withoutCrc = base.endsWith("6304") || base.slice(-8, -4) === "6304"
    ? base.slice(0, -4)
    : `${base}6304`;

  // Ubah Point of Initiation Method dari statis (010211) menjadi dinamis (010212)
  const dynamicHeader = withoutCrc.replace("010211", "010212");

  // Sisipkan Tag 54 (Transaction Amount) tepat sebelum Tag 58 (Country Code "5802ID")
  const amountStr = String(cleanAmount);
  const tag54 = `54${String(amountStr.length).padStart(2, "0")}${amountStr}`;

  const countryIndex = dynamicHeader.indexOf("5802ID");
  const payloadBeforeCrc =
    countryIndex !== -1
      ? `${dynamicHeader.slice(0, countryIndex)}${tag54}${dynamicHeader.slice(countryIndex)}`
      : `${dynamicHeader.slice(0, -4)}${tag54}6304`;

  return `${payloadBeforeCrc}${computeCrc16(payloadBeforeCrc)}`;
}
