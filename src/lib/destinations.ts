/**
 * Destinasi wisata dari dokumen sumber "Bukit sibea bea.docx".
 *
 * Nama, tautan peta, dan foto diambil dari dokumen tersebut. Teks nama,
 * lokasi, dan deskripsi disimpan di messages/{id,en}.json agar situs tetap
 * mendukung dua bahasa.
 */
export interface Destination {
  slug: string;
  image: string;
  mapsUrl?: string;
  isNew?: boolean;
}

export const DESTINATIONS: Destination[] = [
  {
    slug: "bukit-sibea-bea",
    image: "/images/wisata/bukit-sibea-bea.jpg",
    mapsUrl: "https://share.google/8XO7dJT4GTUaodpn1",
  },
  {
    slug: "panatapan-dolok-nagugun",
    image: "/images/wisata/panatapan-dolok-nagugun.jpg",
    mapsUrl: "https://share.google/zFuD98NLQEXeaA7UD",
  },
  {
    slug: "bukit-holbung",
    image: "/images/wisata/bukit-holbung.jpg",
    mapsUrl: "https://share.google/nmJlCJPuqHQuP8ZcX",
  },
  {
    slug: "air-terjun-efrata",
    image: "/images/wisata/air-terjun-efrata.jpg",
    mapsUrl: "https://share.google/DXqUOowo8jsUfuLhU",
  },
  {
    slug: "danau-sidihoni",
    image: "/images/wisata/danau-sidihoni.jpg",
    mapsUrl: "https://share.google/5p6G6liEwpcIUOtjM",
  },
  {
    slug: "pantai-batuhoda",
    image: "/images/wisata/pantai-batuhoda.jpg",
    mapsUrl: "https://share.google/I4QsGSyPAg6fK55K1",
  },
  {
    slug: "aek-rangat-pangururan",
    image: "/images/wisata/aek-rangat-pangururan.jpg",
    mapsUrl: "https://share.google/SfPzmdH3c4Ev8yUWJ",
  },
  {
    slug: "desa-wisata-tomok-parsaoran",
    image: "/images/wisata/desa-wisata-tomok-parsaoran.jpg",
    mapsUrl: "https://share.google/afKPq3jg3nnUmpoif",
  },
  {
    slug: "huta-siallagan",
    image: "/images/wisata/huta-siallagan.jpg",
    mapsUrl: "https://share.google/cB79DoIVMS4bPHZUX",
  },
  {
    slug: "pantai-pasir-putih-parbaba",
    image: "/images/wisata/pantai-pasir-putih-parbaba.jpg",
    mapsUrl: "https://share.google/DOERxun2mq6MGhlgU",
  },
  {
    slug: "aek-sipitu-dai",
    image: "/images/wisata/aek-sipitu-dai.jpg",
    isNew: true,
  },
  {
    slug: "air-terjun-situmurun-binangalom",
    image: "/images/wisata/air-terjun-situmurun-binangalom.jpg",
    isNew: true,
  },
  {
    slug: "bukit-beta",
    image: "/images/wisata/bukit-beta.jpg",
    isNew: true,
  },
  {
    slug: "desa-tomok",
    image: "/images/wisata/desa-tomok.jpg",
    isNew: true,
  },
  {
    slug: "pusuk-buhit-samosir",
    image: "/images/wisata/pusuk-buhit-samosir.jpg",
    isNew: true,
  },
  {
    slug: "tano-ponggol",
    image: "/images/wisata/tano-ponggol.jpg",
    isNew: true,
  },
];
