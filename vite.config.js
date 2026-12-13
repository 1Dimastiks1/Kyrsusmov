import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

const leads = () => ({
  name: "leads",
  configureServer(server) {
    Object.assign(process.env, loadEnv(server.config.mode, process.cwd(), "TELEGRAM_"));
    server.middlewares.use("/api/lead", async (req, res) => {
      if (req.method !== "POST") {
        res.statusCode = 405;
        return res.end();
      }
      const body = await Array.fromAsync(req);
      const { POST } = await server.ssrLoadModule("/api/lead.js");
      const reply = await POST(new Request(`http://${req.headers.host}/api/lead`, { method: "POST", headers: req.headers, body: Buffer.concat(body) }));
      res.statusCode = reply.status;
      res.setHeader("Content-Type", "application/json");
      return res.end(await reply.text());
    });
  },
});

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), leads()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        paddington: resolve(import.meta.dirname, "paddington.html"),
      },
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react") || id.includes("node_modules/scheduler")) return "react";
          if (id.includes("framer-motion") || id.includes("motion-dom") || id.includes("motion-utils")) return "motion";
        },
      },
    },
  },
});
