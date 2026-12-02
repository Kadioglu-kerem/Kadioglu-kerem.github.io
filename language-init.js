(() => {
  document.documentElement.classList.add("js");
  let saved = "";
  try {
    saved = localStorage.getItem("kerem-portfolio.language") || "";
  } catch {}
  const requested = new URLSearchParams(location.search).get("lang");
  const valid = (value) => value === "en" || value === "tr";
  const language = valid(requested)
    ? requested
    : valid(saved)
      ? saved
      : (navigator.language || "en").toLowerCase().startsWith("tr")
        ? "tr"
        : "en";
  window.__keremLanguage = language;
  document.documentElement.lang = language;
  if (valid(requested)) {
    try {
      localStorage.setItem("kerem-portfolio.language", language);
    } catch {}
  }
})();
