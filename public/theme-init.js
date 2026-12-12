// Aplica el tema guardado antes del primer pintado.
// Se carga como archivo externo para no necesitar scripts inline en la CSP.
try {
  document.documentElement.dataset.theme =
    localStorage.getItem("osadia-theme") === "dark" ? "dark" : "light";
} catch {
  document.documentElement.dataset.theme = "light";
}
