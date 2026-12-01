import Image from "next/image";
import { Breadcrumb, Eyebrow } from "@/components/ui";

type PageHeroProps = {
  image: string;
  alt: string;
  eyebrow: React.ReactNode;
  eyebrowIcon?: string;
  title: React.ReactNode;
  subtitle: React.ReactNode;
  breadcrumb?: string[];
  homeLabel?: string;
  imagePosition?: string;
  className?: string;
  children?: React.ReactNode;
};

/**
 * Hero halaman fitur: background full-width, overlay ringan, dan teks terang.
 * Overlay dibuat miring dari kiri agar area teks tetap terbaca tanpa menutupi
 * seluruh foto. Bagian kanan foto dibiarkan lebih terang.
 */
export default function PageHero({
  image,
  alt,
  eyebrow,
  eyebrowIcon,
  title,
  subtitle,
  breadcrumb,
  homeLabel,
  imagePosition = "object-center",
  className = "",
  children,
}: PageHeroProps) {
  return (
    <section
      className={`relative isolate overflow-hidden border-b border-white/10 bg-navy-950 ${className}`}
    >
      <Image
        src={image}
        alt={alt}
        fill
        priority
        sizes="100vw"
        quality={90}
        className={`object-cover ${imagePosition}`}
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-navy-950/80 via-navy-950/50 to-navy-950/25 md:from-navy-950/65 md:via-navy-950/30 md:to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-navy-950/35 via-transparent to-transparent"
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-8 md:pb-16 md:pt-10">
        {breadcrumb ? (
          <Breadcrumb items={breadcrumb} homeLabel={homeLabel} tone="light" />
        ) : null}

        <div className={`${breadcrumb ? "mt-6" : ""} max-w-3xl`}>
          <Eyebrow tone="outline" icon={eyebrowIcon}>
            {eyebrow}
          </Eyebrow>
          <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-white drop-shadow-md md:text-[42px] md:leading-[1.08]">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/90 drop-shadow-sm md:text-base">
            {subtitle}
          </p>
        </div>

        {children ? <div className="mt-6">{children}</div> : null}
      </div>
    </section>
  );
}
