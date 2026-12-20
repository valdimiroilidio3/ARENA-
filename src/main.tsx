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
      const hadController = Boolean(navigator.serviceWorker.controller);
      let refreshing = false;
      if (hadController) {
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => {
            if (refreshing) return;
            refreshing = true;
            window.location.reload();
          },
          { once: true },
        );
      }
      void navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then((registration) => registration.update())
        .catch((error) =>
          console.warn("ARENA offline shell registration failed", error),
        );
    },
    { once: true },
  );
}
