 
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

/* ページ別イラスト：実在する古典絵画（Wikimedia Commons公開作品） */
const art = {
  eden: "https://commons.wikimedia.org/wiki/Special:FilePath/Izaak_van_Oosten_-_The_Garden_of_Eden_-_1655-1661.jpg?width=1600",
  greek: "https://commons.wikimedia.org/wiki/Special:FilePath/Frederic_Leighton_-_The_Garden_of_the_Hesperides.jpg?width=1400",
  paradise: "https://commons.wikimedia.org/wiki/Special:FilePath/Paradise_MET_DT4767.jpg?width=1400",
  bosch: "https://commons.wikimedia.org/wiki/Special:FilePath/Hieronymus_Bosch_-_The_Garden_of_Earthly_Delights_-_Garden_of_Earthly_Delights_%28Ecclesia%27s_Paradise%29.jpg?width=1400"
};
const pageArtwork = {
  "index.html": [art.paradise, "ジョヴァンニ・ディ・パオロ《楽園》— 人々と自然が調和する世界"],
  "introduction.html": [art.greek, "フレデリック・レイトン《ヘスペリデスの園》"],
  "about.html": [art.paradise, "ジョヴァンニ・ディ・パオロ《楽園》"],
  "doctrine.html": [art.bosch, "ヒエロニムス・ボス《快楽の園》中央部"],
  "scripture.html": [art.paradise, "ジョヴァンニ・ディ・パオロ《楽園》"],
  "eden.html": [art.eden, "イザーク・ファン・オーステン《エデンの園》"],
  "luminous-life.html": [art.eden, "イザーク・ファン・オーステン《エデンの園》"],
  "rituals.html": [art.greek, "フレデリック・レイトン《ヘスペリデスの園》"],
  "community-ethics.html": [art.paradise, "ジョヴァンニ・ディ・パオロ《楽園》"],
  "discord-guide.html": [art.greek, "フレデリック・レイトン《ヘスペリデスの園》"],
  "join.html": [art.eden, "イザーク・ファン・オーステン《エデンの園》"],
  "members.html": [art.paradise, "ジョヴァンニ・ディ・パオロ《楽園》"],
  "contact.html": [art.greek, "フレデリック・レイトン《ヘスペリデスの園》"],
  "support.html": [art.eden, "イザーク・ファン・オーステン《エデンの園》"],
  "register.html": [art.paradise, "ジョヴァンニ・ディ・パオロ《楽園》"],
  "terms.html": [art.bosch, "ヒエロニムス・ボス《快楽の園》中央部"]
};
const artwork = pageArtwork[currentPage];
const heroSection = document.querySelector("main .page-hero, main .hero");
if (artwork && heroSection) {
  const figure = document.createElement("figure");
  figure.className = "page-artwork";
  figure.innerHTML = `<img src="${artwork[0]}" alt="${artwork[1]}" loading="eager"><figcaption>${artwork[1]}（Wikimedia Commons）</figcaption>`;
  heroSection.insertAdjacentElement("afterend", figure);
}
