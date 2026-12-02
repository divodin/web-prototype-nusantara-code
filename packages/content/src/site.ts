import type { SiteContent } from "./types";
import { articles } from "./articles";

export const site: SiteContent = {
  name: "Nusantara Code",
  title: "Nusantara Code: Connecting People Through Technology",
  description:
    "Nusantara Code: tempat orang bertemu ide, belajar hal baru, membangun proyek kecil, lalu membagikannya.",
  tagline: "Belajar bersama lewat proyek nyata.",
  repoUrl: "https://github.com/divodin/web-prototype-nusantara-code",
  nav: [
    { id: "home", label: "Beranda" },
    { id: "about", label: "Tentang" },
    { id: "roadmap", label: "Roadmap" },
    { id: "proyek", label: "Proyek", href: "/proyek" },
    { id: "playground", label: "Playground", href: "/playground" },
    { id: "contact", label: "Kontak" },
  ],
  hero: {
    badge: "",
    title: ["Connecting People Through", "Technology."],
    cta: {
      label: "Pilih Jalur Belajar",
      href: "#roadmap",
    },
  },
  discover: {
    title: "Cara anggota belajar di sini.",
    description:
      "Mulai dari karya kecil yang selesai, lanjutkan lewat latihan kolaborasi tim dan jadwal belajar bertahap.",
    tracks: [
      {
        id: "proyek-awal",
        tabLabel: "Proyek awal",
        kicker: "Praktik pertama",
        title: "Mulai dari satu karya kecil yang selesai.",
        description:
          "Daripada merencanakan aplikasi besar yang berhenti di tengah jalan, buat satu fitur sederhana yang bisa langsung dicoba teman belajar.",
        linkLabel: "Baca panduan mulai",
        href: "/blog/mulai-dari-proyek-kecil",
        detail: {
          kind: "checklist",
          heading: "Kebiasaan saat membangun karya awal",
          items: [
            {
              title: "Tentukan satu fokus utama",
              detail:
                "Cukup satu halaman profil, kalkulator biaya patungan, atau daftar catatan sederhana tanpa fitur berlebih.",
            },
            {
              title: "Uji lebih cepat ke teman",
              detail:
                "Tunjukkan versi dasar ke teman komunitas untuk menemukan alur atau tombol yang membingungkan.",
            },
            {
              title: "Catat pelajaran penting",
              detail:
                "Tulis ringkasan kendala, hal yang dicoba, serta bagian yang ingin disempurnakan di sesi berikutnya.",
            },
          ],
        },
      },
      {
        id: "kerja-tim",
        tabLabel: "Kerja tim",
        kicker: "Belajar bersama",
        title: "Bagi peran jelas agar karya selesai bareng.",
        description:
          "Desainer merancang alur layar, pengembang menyusun tampilan dan logika, lalu semua ikut menguji sebelum dipresentasikan.",
        linkLabel: "Baca panduan kolaborasi",
        href: "/blog/belajar-kolaborasi-tim",
        detail: {
          kind: "team",
          heading: "Pembagian peran di proyek komunitas",
          roles: [
            {
              role: "UI/UX Design",
              summary:
                "Merancang alur layar, struktur konten, dan tampilan yang mudah dipakai.",
            },
            {
              role: "Web Development",
              summary:
                "Membangun halaman, interaksi antarmuka, dan sambungan data web yang responsif.",
            },
            {
              role: "Android Development",
              summary:
                "Mengembangkan aplikasi mobile agar layanan bisa dijalankan nyaman dari ponsel.",
            },
          ],
          highlightTitle: "Sesi berbagi & demo rutin",
          highlightNote:
            "Setiap target belajar berakhir dengan uji coba singkat bersama agar anggota saling memberi umpan balik.",
        },
      },
      {
        id: "latihan-mingguan",
        tabLabel: "Jadwal 4 minggu",
        kicker: "Ritme belajar",
        title: "Latihan bertahap sebelum masuk ke proyek tim.",
        description:
          "Jadwal latihan mingguan membantu anggota baru mempelajari materi tiap jalur selangkah demi selangkah tanpa kewalahan.",
        linkLabel: "Baca cara memilih roadmap",
        href: "/blog/memilih-jalur-roadmap",
        detail: {
          kind: "schedule",
          heading: "Ringkasan rencana belajar empat minggu",
          weeks: [
            {
              week: "Minggu 1",
              title: "Kenali dasar jalur pilihanmu",
              detail:
                "Pelajari konsep fondasi desain antarmuka, struktur web, atau pemrograman aplikasi mobile sesuai roadmap.",
            },
            {
              week: "Minggu 2",
              title: "Latihan membuat studi kasus kecil",
              detail:
                "Susun satu komponen atau halaman mandiri untuk mempraktikkan materi minggu pertama.",
            },
            {
              week: "Minggu 3",
              title: "Rapikan tampilan lintas perangkat",
              detail:
                "Uji hasil karya di layar laptop, tablet, dan ponsel supaya nyaman dibaca dan digunakan.",
            },
            {
              week: "Minggu 4",
              title: "Tunjukkan karya dan diskusi bareng",
              detail:
                "Presentasikan hasil latihan ke teman komunitas untuk mendapat masukan perbaikan.",
            },
          ],
        },
      },
    ],
  },
  about: {
    chip: "Tentang kami",
    title: ["Ruang belajar", "teknologi untuk Indonesia."],
    description:
      "Nusantara Code adalah tempat orang bertemu ide: belajar hal baru, membangun proyek kecil, lalu membagikannya. Kami percaya kemajuan digital tumbuh paling cepat saat dikerjakan bersama.",
    features: [
      {
        icon: "belajar",
        title: "Belajar",
        description: "Kelas singkat, tugas nyata, tanpa teori bertele-tele.",
      },
      {
        icon: "kolaborasi",
        title: "Berkolaborasi",
        description: "Temukan partner belajar, bagi peran, dan kerjakan bareng.",
      },
      {
        icon: "berkembang",
        title: "Berkembang Bersama",
        description: "Portofolio tumbuh dari umpan balik komunitas.",
      },
    ],
    cta: {
      label: "Lihat Roadmap",
      href: "#roadmap",
    },
  },
  services: {
    title: "Pilih Roadmap Belajarmu",
    description:
      "Temukan minatmu, ikuti tahap belajarnya, dan wujudkan jadi proyek nyata.",
    approach: {
      eyebrow: "Cara kerja tim",
      title: ["Ide sederhana.", "Dibangun rapi."],
      description:
        "Setiap jalur dirancang agar anggota tidak berhenti di teori: mulai dari masalah nyata, susun alurnya, lalu bangun dan uji bersama teman komunitas.",
      cta: {
        label: "Diskusikan idemu di sini",
        href: "#contact",
      },
    },
    items: [
      {
        slug: "web-development",
        title: "Web Development",
        description:
          "Website cepat dan responsif untuk mengubah idemu menjadi halaman yang benar-benar terpakai.",
        tags: ["Halaman profil", "Aplikasi web"],
        href: "/roadmap/web-development",
      },
      {
        slug: "uiux",
        title: "UI/UX Design",
        description:
          "Alur penggunaan yang jelas dan antarmuka yang nyaman, dirancang mengikuti kebutuhan penggunanya.",
        tags: ["Alur pengguna", "Desain antarmuka"],
        href: "/roadmap/uiux",
      },
      {
        slug: "android-development",
        title: "Android Development",
        description:
          "Aplikasi mobile yang membantu pengguna tetap terhubung dan menyelesaikan tugas dari mana saja.",
        tags: ["Aplikasi mobile", "Prototipe"],
        href: "/roadmap/android-development",
      },
    ],
  },
  blog: {
    title: "Catatan yang layak dibagikan.",
    description:
      "Catatan singkat dan panduan belajar komunitas. Materi serta bacaan baru siap ditambahkan kapan saja.",
    posts: articles,
  },
  contact: {
    title: ["Punya ide atau pertanyaan", "untuk komunitas?"],
    description: [
      "Pilih topik yang paling dekat dengan minatmu,",
      "lalu siapkan draf pesan singkat untuk diskusi bareng.",
    ],
    question: "Topik apa yang ingin kamu bahas?",
    topics: ["Website", "UI/UX Design", "Aplikasi Android", "Materi & Kelas"],
    channelUrl: "",
    channelLabel: "Buka kanal komunitas",
    copyButtonLabel: "Salin draf pesan topik",
    note: "Klik topik di atas untuk melihat pratinjau pesan, lalu salin drafnya untuk dikirim saat menghubungi pengurus komunitas.",
  },
  footer: {
    brand: "NUSANTARA CODE",
    tagline: "Belajar bersama lewat proyek nyata.",
    homeAction: "Kembali ke atas",
    roadmapAction: "Kembali ke beranda",
  },
};
