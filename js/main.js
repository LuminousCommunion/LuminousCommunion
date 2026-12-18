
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
  { name: "Discord運営ガイド", url: "discord-guide.html" },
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

const currentPage =
  window.location.pathname.split("/").pop() || "index.html";

const header = document.getElementById("site-header");

if (header) {
  header.innerHTML = `
    <div class="site-header">
      <div class="container header-inner">

        <a class="site-logo" href="index.html">
          LUMINOUS COMMUNION
        </a>

        <button
          class="menu-toggle"
          type="button"
          aria-label="メニューを開く"
          aria-expanded="false"
          aria-controls="main-navigation"
        >
          ☰
        </button>

        <nav class="site-nav" id="main-navigation">
          ${navigation.map(item => `
            <a
              href="${item.url}"
              ${currentPage === item.url ? 'aria-current="page"' : ""}
            >
              ${item.name}
            </a>
          `).join("")}
        </nav>

      </div>
    </div>
  `;

  const menuButton = header.querySelector(".menu-toggle");
  const nav = header.querySelector(".site-nav");

  function closeMenu() {
    nav.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "メニューを開く");
    menuButton.textContent = "☰";
  }

  function toggleMenu() {
    const isOpen = nav.classList.toggle("is-open");

    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute(
      "aria-label",
      isOpen ? "メニューを閉じる" : "メニューを開く"
    );

    menuButton.textContent = isOpen ? "✕" : "☰";
  }

  menuButton.addEventListener("click", toggleMenu);

  document.addEventListener("click", event => {
    if (
      !nav.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {
      closeMenu();
    }
  });

  nav.addEventListener("click", event => {
    if (event.target.closest("a")) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 700) {
      closeMenu();
    }
  });
}

/* =================================
   フッター
================================= */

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
    </div>
  `;
}


/* =================================
   ページ別の絵画風イラスト
================================= */
const pageArtwork = {
  "index.html": ["images/home-vision.svg", "人々の内なる光を象徴する幻想的な情景"],
  "introduction.html": ["images/home-vision.svg", "人々を優しく迎える光の情景"],
  "about.html": ["images/home-vision.svg", "一人ひとりの内面に宿る輝き"],
  "doctrine.html": ["images/sumera-cycle.svg", "生命と世界の大きな循環"],
  "scripture.html": ["images/sumera-cycle.svg", "生命の循環と人間の可能性"],
  "eden.html": ["images/eden-family.svg", "花咲く庭園で世代を越えた家族が食卓を囲む情景"],
  "luminous-life.html": ["images/village-community.svg", "自然と調和し助け合う村の暮らし"],
  "rituals.html": ["images/music-worship.svg", "音楽を囲み心を通わせるオンライン礼拝"],
  "community-ethics.html": ["images/communal-spring.svg", "自然な身体観と互いの尊厳を大切にする情景"],
  "discord-guide.html": ["images/kizuna-community.svg", "安心できるオンラインのつながりと対話"],
  "join.html": ["images/kizuna-community.svg", "人々がつながり支え合う姿"],
  "members.html": ["images/kizuna-community.svg", "共同体の人々が結び合う姿"],
  "contact.html": ["images/kizuna-community.svg", "人と人との対話とつながり"],
  "support.html": ["images/kizuna-community.svg", "互いを支え合う共同体"],
  "register.html": ["images/home-vision.svg", "新しい一歩を迎える光"]
};

const artwork = pageArtwork[currentPage];
const heroSection = document.querySelector("main .page-hero, main .hero");

if (artwork && heroSection) {
  const figure = document.createElement("figure");
  figure.className = "page-artwork";
  figure.innerHTML = `
    <img src="${artwork[0]}" alt="${artwork[1]}" loading="eager">
    <figcaption>${artwork[1]}</figcaption>
  `;
  heroSection.insertAdjacentElement("afterend", figure);
}
