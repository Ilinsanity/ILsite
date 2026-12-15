import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Vercel runs api/*.ts as serverless functions on the live site. This
// does the same for `npm run dev`, so /api/now-playing works locally too.
function vercelApiDev(): Plugin {
  return {
    name: "vercel-api-dev",
    configureServer(server) {
      server.middlewares.use("/api/now-playing", async (req, res) => {
        try {
          const mod = await server.ssrLoadModule("/api/now-playing.ts");
          const response: Response = await mod.GET(new Request(`http://localhost${req.originalUrl ?? ""}`));
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (err) {
          console.error(err);
          res.statusCode = 500;
          res.end();
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Make SPOTIFY_* from .env.local visible to the api/ function in dev.
  // (Only server-side: nothing here is sent to the browser.)
  const env = loadEnv(mode, process.cwd(), "SPOTIFY_");
  Object.assign(process.env, env);

  return {
    plugins: [react(), tailwindcss(), vercelApiDev()],
  };
});
