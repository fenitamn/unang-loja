import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Destination } from "@/lib/destinations";

export default function DestinationCard({
  destination,
  index,
  name,
  location,
  description,
  bookingLabel,
  mapsLabel,
  newLabel,
}: {
  destination: Destination;
  index: number;
  name: string;
  location: string;
  description: string;
  bookingLabel: string;
  mapsLabel: string;
  newLabel?: string;
}) {
  return (
    <article className="card group flex flex-col overflow-hidden transition hover:border-gold-500 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-deep">
        <Image
          src={destination.image}
          alt={name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-navy-900/85 px-2.5 py-1 font-mono text-[10px] font-bold text-white backdrop-blur-sm">
          {String(index + 1).padStart(2, "0")}
        </span>
        {destination.isNew && newLabel ? (
          <span className="absolute right-3 top-3 rounded-full bg-gold-500 px-2.5 py-1 text-[10px] font-bold text-navy-950 shadow-sm">
            {newLabel}
          </span>
        ) : null}
        <span className="absolute bottom-3 left-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-navy-800 shadow-sm">
          <span aria-hidden="true">📍</span>
          <span className="truncate">{location}</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-lg font-bold leading-snug text-navy-900">{name}</h3>
        <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-soft">{description}</p>

        <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4 sm:flex-row">
          <Link
            href={`/pesan?service=pemanduan&destination=${encodeURIComponent(name)}`}
            className="flex-1 rounded-lg bg-brand-600 px-4 py-2.5 text-center text-xs font-bold text-white transition hover:bg-brand-700"
          >
            {bookingLabel}
          </Link>
          {destination.mapsUrl ? (
            <a
              href={destination.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-navy-200 px-4 py-2.5 text-center text-xs font-bold text-navy-800 transition hover:border-gold-500 hover:text-gold-700"
            >
              {mapsLabel} ↗
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
