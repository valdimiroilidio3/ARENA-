import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import AppErrorBoundary from "./AppErrorBoundary";
import "./style.css";
import "./light-theme.css";
import "./runtime.css";
import "./android.css";
import "./privacy.css";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>,
);

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener(
    "load",
    () => {
      void navigator.serviceWorker
        .register("/sw.js")
        .catch((error) =>
          console.warn("ARENA offline shell registration failed", error),
        );
    },
    { once: true },
  );
}
