import type { IncomingMessage, ServerResponse } from "node:http";
import { defineConfig, loadEnv, runnerImport, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { functionBaseUrl } from "@neon/env";

interface WebApiModule {
  default: {
    fetch: (request: Request) => Promise<Response>;
  };
}

function createLocalApiBridgePlugin(
  loadedEnv: Record<string, string>,
  enabled: boolean
): Plugin {
  let appPromise: Promise<WebApiModule["default"]> | null = null;

  const getApp = () => {
    if (!appPromise) {
      for (const [key, value] of Object.entries(loadedEnv)) {
        if (process.env[key] === undefined && value !== undefined) {
          process.env[key] = value;
        }
      }
      appPromise = runnerImport<WebApiModule>("/api/index.ts").then(
        (res) => res.module.default
      );
    }
    return appPromise;
  };

  const middleware = async (
    req: IncomingMessage,
    res: ServerResponse,
    next: (err?: unknown) => void
  ) => {
    if (!enabled || !req.url || !req.url.startsWith("/api/")) {
      return next();
    }

    try {
      const app = await getApp();
      const method = req.method ?? "GET";
      const headers = new Headers();
      for (const [key, rawValue] of Object.entries(req.headers)) {
        if (Array.isArray(rawValue)) {
          for (const item of rawValue) headers.append(key, item);
        } else if (typeof rawValue === "string") {
          headers.set(key, rawValue);
        }
      }

      const chunks: Buffer[] = [];
      if (method !== "GET" && method !== "HEAD") {
        for await (const chunk of req) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        }
      }

      const url = `http://${req.headers.host ?? "127.0.0.1"}${req.url}`;
      const webReq = new Request(url, {
        method,
        headers,
        body:
          chunks.length > 0 ? new Uint8Array(Buffer.concat(chunks)) : undefined,
      });

      const webRes = await app.fetch(webReq);
      res.statusCode = webRes.status;
      webRes.headers.forEach((value, key) => {
        if (key.toLowerCase() !== "content-encoding") {
          res.setHeader(key, value);
        }
      });

      const buf = Buffer.from(await webRes.arrayBuffer());
      res.end(buf);
    } catch (err) {
      next(err);
    }
  };

  return {
    name: "local-neon-api-bridge",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig(({ mode }) => {
  const loaded = loadEnv(mode, process.cwd(), "");
  const branchId = loaded.NEON_BRANCH_ID || process.env.NEON_BRANCH_ID;
  const hostSuffix =
    loaded.NEON_FUNCTION_HOST_SUFFIX || process.env.NEON_FUNCTION_HOST_SUFFIX;

  let neonApiUrl = loaded.VITE_API_BASE_URL || "";
  if (
    !neonApiUrl &&
    loaded.VITE_USE_NEON_FUNCTION === "true" &&
    branchId &&
    hostSuffix
  ) {
    try {
      neonApiUrl = functionBaseUrl("api", {
        NEON_BRANCH_ID: branchId,
        NEON_FUNCTION_HOST_SUFFIX: hostSuffix,
      });
    } catch {
      neonApiUrl = "";
    }
  }

  const hasLocalApiBridge = Boolean(
    (loaded.DATABASE_URL || process.env.DATABASE_URL) &&
      (loaded.ADMIN_AUTH_SECRET || process.env.ADMIN_AUTH_SECRET) &&
      (loaded.ADMIN_PASSCODE || process.env.ADMIN_PASSCODE)
  );

  return {
    plugins: [
      react(),
      tailwindcss(),
      createLocalApiBridgePlugin(loaded, hasLocalApiBridge),
    ],
    publicDir: "picture",
    define: {
      __NEON_API_URL__: JSON.stringify(neonApiUrl),
      __LOCAL_API_BRIDGE__: JSON.stringify(hasLocalApiBridge),
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            icons: ["lucide-react"],
            motion: ["framer-motion"],
            forms: ["react-hook-form", "@hookform/resolvers", "zod"],
          },
        },
      },
    },
  };
});
