import React from "react";
import ReactDOM from "react-dom/client";
import JapanApp from "./japan/JapanApp.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <JapanApp />
  </React.StrictMode>
);

// Offline: guarda o site no aparelho para abrir sem sinal (metrô, avião).
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}
