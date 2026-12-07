import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

// Em produção (build no GitHub Actions) servimos o app sob /claude/ (Pages do repo).
// No dev local, base = "/" para HMR funcionar normalmente.
const base = process.env.GITHUB_ACTIONS ? "/claude/" : "/";

// Lista todos os arquivos de public/ (ícones, PDF offline, calendário).
function publicFiles(dir = "public") {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? publicFiles(p) : [relative("public", p).replace(/\\/g, "/")];
  });
}

// Gera sw.js no build: guarda o site inteiro no celular para abrir sem internet.
// - Página: tenta a rede primeiro (pega atualização); sem sinal, usa a cópia.
// - JS/CSS/ícones/PDF: cópia local primeiro (nomes com hash mudam a cada deploy).
function offlineSW() {
  return {
    name: "offline-sw",
    apply: "build",
    generateBundle(_, bundle) {
      const files = ["./", ...Object.keys(bundle).filter((f) => f !== "index.html"), ...publicFiles()]
        .filter((f) => f !== "sw.js");
      const version = new Date().toISOString();
      const code = `// Gerado no build (${version}).
const CACHE = "japao-${version}";
const PRECACHE = ${JSON.stringify(files)};
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(PRECACHE.map((u) =>
    c.add(new Request(u, { cache: "reload" })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k.startsWith("japao-")).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms));
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (req.mode === "navigate") {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const res = await Promise.race([fetch(req), timeout(5000)]);
        if (res.ok) c.put("./", res.clone());
        return res;
      } catch {
        return (await c.match("./")) || (await caches.match("./")) || Response.error();
      }
    })());
    return;
  }
  const fonts = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin !== self.location.origin && !fonts) return;
  e.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: !fonts });
    const net = fetch(req).then(async (res) => {
      if (res.ok || res.type === "opaque") (await caches.open(CACHE)).put(req, res.clone());
      return res;
    });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  })());
});
`;
      this.emitFile({ type: "asset", fileName: "sw.js", source: code });
    },
  };
}

export default defineConfig({
  base,
  plugins: [react(), offlineSW()],
  server: {
    host: true,
    port: 5173,
  },
  build: {
    // Divide vendors em chunks próprios: melhora cache entre deploys e
    // permite carregar Leaflet em paralelo com o código do app.
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
          leaflet: ["leaflet", "react-leaflet"],
        },
      },
    },
  },
});
