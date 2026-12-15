
/* =================================
   LUMINOUS COMMUNION
   Shared Navigation System
================================= */

const navigation = [
  { name: "HOME", url: "index.html" },
  { name: "はじめに", url: "introduction.html" },
  { name: "SCRIPTURE", url: "scripture.html" },
  { name: "DOCTRINE", url: "doctrine.html" },
  { name: "RITUALS", url: "rituals.html" },
  { name: "ABOUT", url: "about.html" },
  { name: "SUPPORT", url: "support.html" }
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
          aria-label="Open navigation menu"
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
    menuButton.setAttribute("aria-label", "Open navigation menu");
    menuButton.textContent = "☰";
  }

  function toggleMenu() {
    const isOpen = nav.classList.toggle("is-open");

    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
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

/* FOOTER */

const footer = document.getElementById("site-footer");

if (footer) {
  footer.innerHTML = `
    <div class="site-footer">
      <p>LUMINOUS COMMUNION</p>
      <p>Exploring the next horizon of human consciousness.</p>
      <p>© ${new Date().getFullYear()} Luminous Communion</p>
    </div>
  `;
}
