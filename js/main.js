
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
