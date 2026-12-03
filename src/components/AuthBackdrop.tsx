import Image from "next/image";
import { PHOTOS } from "@/lib/images";

/**
 * Latar foto untuk halaman autentikasi pelanggan.
 * Foto dibuat tetap terlihat, sementara kartu form tetap terbaca karena
 * memakai latar putih solid di atasnya.
 */
export default function AuthBackdrop({ children }: { children: React.ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-950">
      <Image
        src={PHOTOS.heroLogin}
        alt=""
        fill
        priority
        sizes="100vw"
        quality={90}
        className="object-cover object-center"
      />

      <div aria-hidden="true" className="absolute inset-0 bg-navy-950/35" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-navy-950/45 via-transparent to-navy-950/65"
      />

      <div className="relative mx-auto flex min-h-[68vh] max-w-6xl items-center px-4 py-12 md:py-20">
        <div className="w-full">{children}</div>
      </div>
    </section>
  );
}
