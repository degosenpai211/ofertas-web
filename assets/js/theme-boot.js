// Script clásico en <head>: fija el tema antes del primer pintado. Los ES modules se
// ejecutan después y producirían un parpadeo. La clave debe coincidir con THEME_STORAGE_KEY.
(function applySavedTheme() {
  const THEME_STORAGE_KEY = "ofertas-theme"
  const saved = localStorage.getItem(THEME_STORAGE_KEY)
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
  const isDark = saved === "dark" || (saved !== "light" && prefersDark)
  document.documentElement.dataset.theme = isDark ? "dark" : "light"
})()

// Temporada navideña: del 1 de diciembre al 6 de enero el sitio se viste de Navidad y la
// portada muestra la promo de diciembre. Para revisarlo fuera de fecha: ?navidad=1 (o =0).
// El valor "navidad" debe coincidir con SEASON.id en assets/js/render/season.js.
;(function applySeason() {
  const forced = new URLSearchParams(window.location.search).get("navidad")
  const today = new Date()
  const month = today.getMonth()
  const inSeason = month === 11 || (month === 0 && today.getDate() <= 6)
  const isOn = forced === null ? inSeason : forced === "1"
  if (isOn) document.documentElement.dataset.season = "navidad"
})()
