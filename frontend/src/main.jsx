import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./styles/index.css";

const RELOAD_STORAGE_KEY = "evora_chunk_reload_at";
const RELOAD_COOLDOWN_MS = 15_000;

function tryReloadForStaleChunk() {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_STORAGE_KEY) || "0");
    if (Date.now() - last < RELOAD_COOLDOWN_MS) return;
    sessionStorage.setItem(RELOAD_STORAGE_KEY, String(Date.now()));
  } catch {
    // ignore storage errors
  }
  window.location.reload();
}

// Automatically recover when a new deployment replaces hashed Vite JS chunks
window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  tryReloadForStaleChunk();
});

window.addEventListener("unhandledrejection", (event) => {
  const msg = String(event.reason?.message || event.reason || "");
  if (
    /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk \d+ failed|Expected a JavaScript-or-Wasm module script/i.test(
      msg
    )
  ) {
    event.preventDefault();
    tryReloadForStaleChunk();
  }
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
