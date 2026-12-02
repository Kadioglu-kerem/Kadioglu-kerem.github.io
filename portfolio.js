(() => {
  "use strict";
  let language = window.__keremLanguage === "tr" ? "tr" : "en";
  const dictionary = { en: {}, tr: {} };
  let copyStatusKey = "";
  const t = (key, values = {}) =>
    String(dictionary[language][key] ?? dictionary.en[key] ?? key).replace(
      /\{(\w+)\}/g,
      (m, k) => (Object.hasOwn(values, k) ? String(values[k]) : m),
    );
  function apply(root = document) {
    const texts = [...root.querySelectorAll("[data-i18n]")];
    if (root instanceof Element && root.matches("[data-i18n]"))
      texts.unshift(root);
    for (const node of texts) {
      const key = node.dataset.i18n;
      if (
        Object.hasOwn(dictionary.en, key) ||
        Object.hasOwn(dictionary.tr, key)
      )
        node.textContent = t(key);
    }
    const attrs = [...root.querySelectorAll("[data-i18n-attr]")];
    if (root instanceof Element && root.matches("[data-i18n-attr]"))
      attrs.unshift(root);
    for (const node of attrs)
      for (const pair of node.dataset.i18nAttr.split(",")) {
        const at = pair.indexOf(":");
        if (at < 1) continue;
        const attribute = pair.slice(0, at).trim(),
          key = pair.slice(at + 1).trim();
        if (
          Object.hasOwn(dictionary.en, key) ||
          Object.hasOwn(dictionary.tr, key)
        )
          node.setAttribute(attribute, t(key));
      }
    document.documentElement.lang = language;
    document
      .querySelectorAll("[data-language]")
      .forEach((button) =>
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.language === language),
        ),
      );
    document
      .querySelectorAll('meta[property="og:locale"]')
      .forEach(
        (meta) => (meta.content = language === "tr" ? "tr_TR" : "en_US"),
      );
    if (copyStatusKey) {
      const node = document.getElementById("copy-status");
      if (node) node.textContent = t(copyStatusKey);
    }
  }
  function setLanguage(next, { persist = true, announce = false } = {}) {
    if (next !== "en" && next !== "tr") return;
    language = next;
    if (persist) {
      try {
        localStorage.setItem("kerem-portfolio.language", next);
      } catch {}
    }
    const url = new URL(location.href);
    if (url.searchParams.has("lang") && url.searchParams.get("lang") !== next) {
      url.searchParams.set("lang", next);
      history.replaceState(null, "", url);
    }
    apply();
    document.dispatchEvent(
      new CustomEvent("kerem:languagechange", { detail: { language } }),
    );
    if (announce) {
      const status = document.getElementById("language-status");
      if (status) status.textContent = t("language.changed");
    }
  }
  window.KeremSite = {
    t,
    getLanguage: () => language,
    setLanguage,
    apply,
    has: (key, locale = language) =>
      Object.hasOwn(dictionary[locale] || {}, key),
    register(values) {
      for (const locale of ["en", "tr"])
        Object.assign(dictionary[locale], values[locale] || {});
      apply();
    },
  };
  function start() {
    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-language]");
      if (button) setLanguage(button.dataset.language, { announce: true });
    });
    window.addEventListener("storage", (event) => {
      if (
        event.key === "kerem-portfolio.language" &&
        ["en", "tr"].includes(event.newValue)
      )
        setLanguage(event.newValue, { persist: false });
    });
    const menu = document.querySelector(".menu-toggle"),
      nav = document.getElementById("main-nav");
    function setMenu(open) {
      if (!menu || !nav) return;
      menu.setAttribute("aria-expanded", String(open));
      menu.dataset.i18nAttr = `aria-label:nav.${open ? "close" : "open"}`;
      menu.setAttribute("aria-label", t(open ? "nav.close" : "nav.open"));
      nav.classList.toggle("is-open", open);
    }
    menu?.addEventListener("click", () =>
      setMenu(menu.getAttribute("aria-expanded") !== "true"),
    );
    nav?.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        menu?.getAttribute("aria-expanded") === "true"
      ) {
        setMenu(false);
        menu.focus();
      }
    });
    const compact = matchMedia("(max-width:1000px)");
    compact.addEventListener("change", () => {
      if (!compact.matches) setMenu(false);
    });
    for (const group of document.querySelectorAll("[data-tab-group]")) {
      const tabs = [...group.querySelectorAll("[data-tab]")];
      function activate(key, focus = false) {
        for (const tab of tabs) {
          const active = tab.dataset.tab === key;
          tab.setAttribute("aria-selected", String(active));
          tab.tabIndex = active ? 0 : -1;
          const panel = document.getElementById(
            tab.getAttribute("aria-controls"),
          );
          if (panel) panel.hidden = !active;
          if (active && focus) tab.focus({ preventScroll: true });
        }
      }
      tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => activate(tab.dataset.tab));
        tab.addEventListener("keydown", (event) => {
          let target;
          if (event.key === "ArrowRight") target = (index + 1) % tabs.length;
          else if (event.key === "ArrowLeft")
            target = (index - 1 + tabs.length) % tabs.length;
          else if (event.key === "Home") target = 0;
          else if (event.key === "End") target = tabs.length - 1;
          else return;
          event.preventDefault();
          activate(tabs[target].dataset.tab, true);
        });
      });
      if (tabs.length) activate(tabs[0].dataset.tab);
    }
    const copy = document.getElementById("copy-email");
    copy?.addEventListener("click", async () => {
      const email = "keremkadioglu9@gmail.com";
      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(email);
          copied = true;
        }
      } catch {}
      if (!copied) {
        const input = document.createElement("textarea");
        input.value = email;
        input.readOnly = true;
        input.style.cssText = "position:fixed;left:-9999px;top:0";
        document.body.append(input);
        input.select();
        try {
          copied = document.execCommand("copy");
        } catch {}
        input.remove();
        copy.focus({ preventScroll: true });
      }
      copyStatusKey = copied ? "contact.copied" : "contact.copyFailed";
      document.getElementById("copy-status").textContent = t(copyStatusKey);
    });
    const reduced = matchMedia("(prefers-reduced-motion:reduce)");
    if ("IntersectionObserver" in window && !reduced.matches) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
        },
        { threshold: 0.05, rootMargin: "0px 0px -15px 0px" },
      );
      document
        .querySelectorAll("[data-reveal]")
        .forEach((node) => observer.observe(node));
      document.documentElement.classList.add("motion-ready");
      reduced.addEventListener("change", () => {
        if (reduced.matches) {
          document.documentElement.classList.remove("motion-ready");
          observer.disconnect();
        }
      });
    }
    const fine = matchMedia("(hover:hover) and (pointer:fine)");
    for (const node of document.querySelectorAll("[data-parallax]")) {
      function reset() {
        node.style.setProperty("--tilt-x", "0deg");
        node.style.setProperty("--tilt-y", "0deg");
      }
      node.addEventListener(
        "pointermove",
        (event) => {
          if (reduced.matches || !fine.matches || event.pointerType === "touch")
            return;
          const box = node.getBoundingClientRect();
          const x = (event.clientX - box.left) / box.width - 0.5,
            y = (event.clientY - box.top) / box.height - 0.5;
          node.style.setProperty("--tilt-x", `${(-y * 3).toFixed(2)}deg`);
          node.style.setProperty("--tilt-y", `${(x * 3).toFixed(2)}deg`);
        },
        { passive: true },
      );
      node.addEventListener("pointerleave", reset);
      reduced.addEventListener("change", reset);
    }
    apply();
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
