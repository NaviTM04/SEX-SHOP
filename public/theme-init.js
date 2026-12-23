// Aplica el tema guardado antes del primer pintado.
// Se carga como archivo externo para no necesitar scripts inline en la CSP.
try {
  document.documentElement.dataset.theme =
    localStorage.getItem("osadia-theme") === "dark" ? "dark" : "light";
} catch {
  document.documentElement.dataset.theme = "light";
}

// Al publicar una versión, algún archivo puede tardar unos segundos en estar
// disponible. Si falla, se vuelve a pedir sin caché y se recarga la página.
(() => {
  const KEY = "osadia-reload";
  const MAX_ATTEMPTS = 5;
  let scheduled = false;

  const repair = () => {
    // Sin conexión, recargar solo empeora las cosas.
    if (scheduled || !navigator.onLine) return;
    scheduled = true;

    let attempt = 1;
    try {
      const last = JSON.parse(sessionStorage.getItem(KEY)) || {};
      if (Date.now() - last.time < 60000) attempt = last.attempt + 1;
      if (attempt > MAX_ATTEMPTS) return;
      sessionStorage.setItem(KEY, JSON.stringify({ attempt, time: Date.now() }));
    } catch {
      return; // Sin registro de intentos se podría recargar sin fin.
    }

    document.documentElement.dataset.repairing = "true";
    setTimeout(async () => {
      const files = [...document.querySelectorAll('script[src*="/static/"], link[href*="/static/"]')];
      await Promise.allSettled(files.map((file) => fetch(file.src || file.href, { cache: "reload" })));
      location.reload();
    }, attempt * 1000);
  };

  window.addEventListener("error", ({ target }) => {
    const url = target instanceof HTMLScriptElement ? target.src : target instanceof HTMLLinkElement ? target.href : "";
    if (url.includes("/static/")) repair();
  }, true);
  // Las páginas sin archivos asociados no pasan por una etiqueta: Vite avisa aparte.
  window.addEventListener("vite:preloadError", repair);
})();
