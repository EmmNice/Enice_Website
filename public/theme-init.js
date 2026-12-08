/* Runs before the React bundle so the saved public-site theme is applied before first paint. */
(() => {
  const root = document.documentElement;
  const isManager = window.location.pathname.startsWith("/office-dc5zk6");

  if (isManager) {
    root.classList.remove("site", "theme-light");
    root.style.colorScheme = "light";
    return;
  }

  let theme = "light";
  try {
    const saved = window.localStorage.getItem("enice-site-theme");
    if (saved === "dark" || saved === "light") theme = saved;
  } catch {
    // Storage may be disabled; the public site defaults to light mode.
  }

  root.classList.add("site");
  root.classList.toggle("theme-light", theme === "light");
  root.style.colorScheme = theme;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.setAttribute("content", theme === "light" ? "#ffffff" : "#05070d");
})();
