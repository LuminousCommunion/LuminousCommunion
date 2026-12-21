 
/* =================================
   LUMINOUS COMMUNION
   共通ナビゲーションシステム
================================= */

const navigation = [
  { name: "ホーム", url: "index.html" },
  { name: "はじめに", url: "introduction.html" },
  { name: "聖典", url: "scripture.html" },
  { name: "教義", url: "doctrine.html" },
  { name: "実践と儀式", url: "rituals.html" },
  { name: "共同体の倫理", url: "community-ethics.html" },
  { name: "Discord参加案内", url: "discord-guide.html" },
  { name: "EDEN（エデン）", url: "eden.html" },
  { name: "ルミナスライフの実践", url: "luminous-life.html" },
  { name: "ルミナスについて", url: "about.html" },
  { name: "参加のご案内", url: "join.html" },
  { name: "会員登録・ログイン", url: "register.html" },
  { name: "会員専用ページ", url: "members.html" },
  { name: "お問い合わせ・FAQ", url: "contact.html" },
  { name: "活動への任意支援", url: "support.html" },
  { name: "規約・ポリシー", url: "terms.html" }
];

const currentPage = window.location.pathname.split("/").pop() || "index.html";
const header = document.getElementById("site-header");

if (header) {
  header.innerHTML = `
    <div class="site-header"><div class="container header-inner">
      <a class="site-logo" href="index.html">LUMINOUS COMMUNION</a>
      <button class="menu-toggle" type="button" aria-label="メニューを開く" aria-expanded="false" aria-controls="main-navigation">☰</button>
      <nav class="site-nav" id="main-navigation">
        ${navigation.map(item => `<a href="${item.url}" ${currentPage === item.url ? 'aria-current="page"' : ""}>${item.name}</a>`).join("")}
      </nav>
    </div></div>`;
  const menuButton = header.querySelector(".menu-toggle");
  const nav = header.querySelector(".site-nav");
  function closeMenu() {
    nav.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "メニューを開く");
    menuButton.textContent = "☰";
  }
  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "メニューを閉じる" : "メニューを開く");
    menuButton.textContent = isOpen ? "✕" : "☰";
  });
  document.addEventListener("click", event => {
    if (!nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
  nav.addEventListener("click", event => { if (event.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });
  window.addEventListener("resize", () => { if (window.innerWidth > 700) closeMenu(); });
}

const footer = document.getElementById("site-footer");
if (footer) {
  footer.innerHTML = `
    <div class="site-footer">
      <p>LUMINOUS COMMUNION</p>
      <p>人間の輝きと、次なる意識の地平を探求する。</p>
      <div class="footer-links">
        <a href="contact.html">お問い合わせ</a>
        <a href="support.html">活動への任意支援</a>
        <a href="terms.html">規約・ポリシー</a>
      </div>
      <p>© ${new Date().getFullYear()} Luminous Communion</p>
    </div>`;
}

/* ページ別イラスト */
const pageArtwork = {
  "index.html": ["images/communion-art.svg", "人々が互いの輝きを分かち合う情景"],
  "introduction.html": ["images/communion-art.svg", "人々を迎える光とつながり"],
  "about.html": ["images/communion-art.svg", "一人ひとりの輝きが響き合う姿"],
  "doctrine.html": ["images/sumera-art.svg", "生命と世界の大きな循環"],
  "scripture.html": ["images/sumera-art.svg", "SUMERAの循環と人間の可能性"],
  "eden.html": ["images/eden-paradise.svg", "神殿と花咲く庭園、泉を囲む人々の理想郷"],
  "luminous-life.html": ["images/village-art.svg", "自然と調和し助け合う理想郷の暮らし"],
  "rituals.html": ["images/music-art.svg", "音楽とともに心を通わせる儀式の情景"],
  "community-ethics.html": ["images/village-art.svg", "村と泉のほとりで互いを尊重し語らう人々"],
  "discord-guide.html": ["images/communion-art.svg", "安心できる対話と人々のつながり"],
  "join.html": ["images/communion-art.svg", "新しい仲間を迎える共同体"],
  "members.html": ["images/communion-art.svg", "共同体の人々が結び合う姿"],
  "contact.html": ["images/communion-art.svg", "人と人との対話とつながり"],
  "support.html": ["images/village-art.svg", "互いを支え合い育てる共同体"],
  "register.html": ["images/communion-art.svg", "新しい一歩を迎える光"],
  "terms.html": ["images/sumera-art.svg", "共同体を支える原則と調和"]
};
const artwork = pageArtwork[currentPage];
const heroSection = document.querySelector("main .page-hero, main .hero");
if (artwork && heroSection) {
  const figure = document.createElement("figure");
  figure.className = "page-artwork";
  figure.innerHTML = `<img src="${artwork[0]}" alt="${artwork[1]}" loading="eager"><figcaption>${artwork[1]}</figcaption>`;
  heroSection.insertAdjacentElement("afterend", figure);
}
