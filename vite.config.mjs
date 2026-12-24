import { createRequire } from "node:module";
import { defineConfig } from "vite";
import { renderBody, renderHead } from "./src/render.js";

// Fills index.html with the content from src/config.js.
const content = {
  name: "site-content",
  transformIndexHtml: {
    order: "pre",
    handler: (html) => html.replace("<!--site-head-->", () => renderHead()).replace("<!--site-body-->", () => renderBody()),
  },
};

// Puts the small stylesheet inside the page, so nothing blocks the first paint.
const inlineCss = {
  name: "inline-css",
  enforce: "post",
  transformIndexHtml: {
    order: "post",
    handler: (html, { bundle }) => bundle
      ? html.replace(/<link rel="stylesheet"[^>]*href="\/([^"]+)"[^>]*>/, (tag, file) => {
          const css = bundle[file]?.source;
          if (!css) return tag;
          delete bundle[file];
          return `<style>${css}</style>`;
        })
      : html,
  },
};

// Runs the Vercel contact function locally, so the form behaves as it does online.
const localApi = {
  name: "local-contact-api",
  configureServer: (server) => { server.middlewares.use("/api/contact", contact); },
  configurePreviewServer: (server) => { server.middlewares.use("/api/contact", contact); },
};
async function contact(req, res) {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  try { req.body = JSON.parse(raw || "{}"); } catch { req.body = Object.fromEntries(new URLSearchParams(raw)); }
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => res.end(JSON.stringify(data));
  await createRequire(import.meta.url)("./api/contact.js")(req, res);
}

export default defineConfig({ build: { chunkSizeWarningLimit: 700 }, plugins: [content, inlineCss, localApi] });
