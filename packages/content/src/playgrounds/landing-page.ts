import type { PlaygroundTemplate } from "../types";

export const landingPageTemplate: PlaygroundTemplate = {
  slug: "landing-page",
  title: "Landing page",
  description:
    "Halaman promosi satu layar: hero, fitur, ajakan, menu mobile, dan animasi muncul saat digulir.",
  kind: "static",
  entry: "index.html",
  files: [
    {
      path: "index.html",
      content: `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Ruang Belajar Nusantara</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="#beranda">Nusantara<span>Belajar</span></a>

      <button
        class="menu-toggle"
        id="menu-toggle"
        type="button"
        aria-expanded="false"
        aria-controls="menu"
      >
        Menu
      </button>

      <nav class="menu" id="menu" aria-label="Navigasi utama">
        <a href="#fitur">Fitur</a>
        <a href="#alur">Alur belajar</a>
        <a class="menu__cta" href="#mulai">Mulai gratis</a>
      </nav>
    </header>

    <main>
      <section class="hero" id="beranda">
        <div class="hero__copy">
          <p class="eyebrow">Belajar sambil membangun</p>
          <h1>Dari rasa penasaran jadi karya nyata.</h1>
          <p class="hero__lead">
            Ikuti jalur belajar singkat, kerjakan latihan di browser, lalu
            tunjukkan hasilnya ke komunitas. Tanpa instalasi di awal.
          </p>
          <div class="hero__actions">
            <a class="button button--primary" href="#mulai">Coba sekarang</a>
            <a class="button button--ghost" href="#fitur">Lihat fitur</a>
          </div>
          <p class="hero__note">Gratis, terbuka, dan ramah pemula.</p>
        </div>

        <div class="hero__panel" aria-hidden="true">
          <div class="panel__bar">
            <span></span><span></span><span></span>
          </div>
          <pre><code>&lt;main class="karya"&gt;
  &lt;h1&gt;Halo, dunia!&lt;/h1&gt;
  &lt;p&gt;Saya sedang belajar.&lt;/p&gt;
&lt;/main&gt;</code></pre>
          <p class="panel__status">Preview aman di browser</p>
        </div>
      </section>

      <section class="features" id="fitur">
        <p class="eyebrow">Kenapa di sini</p>
        <h2>Tiga hal yang bikin mulai terasa ringan.</h2>
        <div class="features__grid">
          <article class="feature reveal">
            <span class="feature__icon">01</span>
            <h3>Latihan langsung</h3>
            <p>Editor dan preview berdampingan, jadi hasil perubahan langsung terlihat.</p>
          </article>
          <article class="feature reveal">
            <span class="feature__icon">02</span>
            <h3>Jalur yang jelas</h3>
            <p>Materi disusun bertahap dari HTML dasar sampai proyek kecil bersama.</p>
          </article>
          <article class="feature reveal">
            <span class="feature__icon">03</span>
            <h3>Umpan balik teman</h3>
            <p>Bagikan hasil kerja, minta masukan, lalu perbaiki bareng komunitas.</p>
          </article>
        </div>
      </section>

      <section class="steps" id="alur">
        <div class="steps__copy">
          <p class="eyebrow">Alur belajar</p>
          <h2>Empat langkah, satu kebiasaan baru.</h2>
          <p>
            Mulai dari satu latihan kecil hari ini, lalu ulangi besok. Progres
            terasa dari kebiasaan, bukan dari menonton tutorial panjang.
          </p>
        </div>
        <ol class="steps__list">
          <li class="reveal"><strong>Pilih jalur.</strong> Tentukan minat: web, UI/UX, atau Android.</li>
          <li class="reveal"><strong>Coba latihan.</strong> Ubah kode contoh dan amati hasilnya.</li>
          <li class="reveal"><strong>Bangun proyek.</strong> Gabungkan materi jadi satu halaman utuh.</li>
          <li class="reveal"><strong>Bagikan.</strong> Minta masukan dan lanjutkan versi berikutnya.</li>
        </ol>
      </section>

      <section class="cta" id="mulai">
        <div>
          <p class="eyebrow">Siap mulai</p>
          <h2>Buka Playground, ubah satu baris, lihat hasilnya.</h2>
        </div>
        <a class="button button--primary" href="#beranda">Kembali ke atas</a>
      </section>
    </main>

    <footer class="site-footer">
      <p>Dibuat untuk latihan Playground Nusantara Code.</p>
      <p id="tahun"></p>
    </footer>

    <script src="script.js"></script>
  </body>
</html>`,
    },
    {
      path: "styles.css",
      content: `:root {
  --ink: #102c58;
  --muted: #526685;
  --line: #d7e3f4;
  --blue: #0866f5;
  --blue-deep: #0657d6;
  --sky: #f2f7ff;
  --white: #ffffff;
}

* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  background: var(--sky);
  color: var(--ink);
  font-family: system-ui, sans-serif;
  line-height: 1.6;
}

a {
  color: inherit;
  text-decoration: none;
}

.site-header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px clamp(16px, 4vw, 48px);
  background: rgba(242, 247, 255, 0.92);
  border-bottom: 1px solid var(--line);
  backdrop-filter: blur(10px);
}

.brand {
  font-weight: 800;
  letter-spacing: -0.02em;
}

.brand span {
  color: var(--blue);
}

.menu {
  display: flex;
  align-items: center;
  gap: 22px;
  font-size: 14px;
  font-weight: 600;
}

.menu__cta {
  padding: 9px 16px;
  border-radius: 999px;
  background: var(--ink);
  color: var(--white);
}

.menu-toggle {
  display: none;
  min-height: 40px;
  padding: 6px 14px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--white);
  color: var(--ink);
  font: inherit;
  font-weight: 700;
}

.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(280px, 0.95fr);
  gap: clamp(28px, 5vw, 64px);
  align-items: center;
  padding: clamp(48px, 8vw, 96px) clamp(16px, 4vw, 48px);
}

.eyebrow {
  margin: 0 0 10px;
  color: var(--blue-deep);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: clamp(38px, 6vw, 68px);
  line-height: 1.02;
  letter-spacing: -0.035em;
}

.hero__lead {
  max-width: 52ch;
  margin: 20px 0 0;
  color: var(--muted);
  font-size: clamp(16px, 1.6vw, 19px);
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
}

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  padding: 0 22px;
  border-radius: 12px;
  font-weight: 700;
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.button:hover {
  transform: translateY(-2px);
}

.button--primary {
  background: var(--blue);
  color: var(--white);
}

.button--primary:hover {
  background: var(--blue-deep);
}

.button--ghost {
  border: 1px solid var(--line);
  background: var(--white);
}

.hero__note {
  margin-top: 16px;
  color: var(--muted);
  font-size: 13px;
}

.hero__panel {
  overflow: hidden;
  border: 1px solid #1d3a68;
  border-radius: 18px;
  background: #0b1526;
  color: #dbe8ff;
  box-shadow: 0 32px 70px -40px rgba(16, 44, 88, 0.8);
}

.panel__bar {
  display: flex;
  gap: 6px;
  padding: 12px 14px;
  border-bottom: 1px solid #1d3a68;
}

.panel__bar span {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #33517f;
}

.panel__bar span:first-child {
  background: #ff8a7a;
}

.panel__bar span:nth-child(2) {
  background: #ffd23f;
}

.panel__bar span:last-child {
  background: #6ee7b7;
}

.hero__panel pre {
  margin: 0;
  padding: 20px;
  overflow-x: auto;
  font-size: 13px;
  line-height: 1.7;
}

.panel__status {
  margin: 0;
  padding: 10px 20px 16px;
  color: #8fb3e8;
  font-size: 12px;
}

.features,
.steps {
  padding: clamp(40px, 6vw, 80px) clamp(16px, 4vw, 48px);
}

.features h2,
.steps h2,
.cta h2 {
  max-width: 18ch;
  margin: 0;
  font-size: clamp(28px, 4vw, 44px);
  line-height: 1.1;
  letter-spacing: -0.025em;
}

.features__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-top: 32px;
}

.feature {
  padding: 22px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--white);
}

.feature__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #e6f0ff;
  color: var(--blue-deep);
  font-size: 12px;
  font-weight: 800;
}

.feature h3 {
  margin: 16px 0 6px;
  font-size: 18px;
}

.feature p {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
}

.steps {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: clamp(24px, 5vw, 64px);
  align-items: start;
  border-top: 1px solid var(--line);
}

.steps__copy p:last-child {
  max-width: 44ch;
  margin-top: 16px;
  color: var(--muted);
}

.steps__list {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: langkah;
}

.steps__list li {
  counter-increment: langkah;
  padding: 16px 18px 16px 54px;
  position: relative;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--white);
  font-size: 14px;
}

.steps__list li::before {
  content: counter(langkah);
  position: absolute;
  top: 16px;
  left: 18px;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--blue);
  color: var(--white);
  font-size: 12px;
  font-weight: 800;
}

.cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin: 0 clamp(16px, 4vw, 48px) clamp(40px, 6vw, 72px);
  padding: clamp(28px, 5vw, 48px);
  border-radius: 24px;
  background: var(--ink);
  color: var(--white);
}

.cta h2 {
  max-width: 22ch;
  font-size: clamp(24px, 3.4vw, 38px);
}

.cta .eyebrow {
  color: #8fb3e8;
}

.site-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  padding: 20px clamp(16px, 4vw, 48px);
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 13px;
}

.site-footer p {
  margin: 0;
}

.reveal {
  opacity: 0;
  transform: translateY(18px);
  transition: opacity 0.5s ease, transform 0.5s ease;
}

.reveal.is-visible {
  opacity: 1;
  transform: none;
}

@media (max-width: 860px) {
  .hero,
  .steps {
    grid-template-columns: 1fr;
  }

  .features__grid {
    grid-template-columns: 1fr;
  }

  .menu-toggle {
    display: inline-flex;
  }

  .menu {
    position: absolute;
    top: 100%;
    right: 16px;
    left: 16px;
    display: none;
    flex-direction: column;
    align-items: stretch;
    gap: 4px;
    padding: 10px;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: var(--white);
    box-shadow: 0 20px 40px -28px rgba(16, 44, 88, 0.4);
  }

  .menu.is-open {
    display: flex;
  }

  .menu a {
    padding: 10px 12px;
    border-radius: 9px;
  }

  .menu a:hover {
    background: var(--sky);
  }

  .menu__cta {
    text-align: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  .reveal {
    opacity: 1;
    transform: none;
    transition: none;
  }
}`,
    },
    {
      path: "script.js",
      content: `const toggle = document.querySelector("#menu-toggle");
const menu = document.querySelector("#menu");
const year = document.querySelector("#tahun");

if (year) {
  year.textContent = "© " + new Date().getFullYear() + " Nusantara Code";
}

toggle?.addEventListener("click", () => {
  const open = menu?.classList.toggle("is-open") ?? false;
  toggle.setAttribute("aria-expanded", String(open));
});

menu?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    menu.classList.remove("is-open");
    toggle?.setAttribute("aria-expanded", "false");
  }
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.2 }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

console.log("Landing page siap. Coba ubah warna --blue di styles.css.");`,
    },
  ],
};
