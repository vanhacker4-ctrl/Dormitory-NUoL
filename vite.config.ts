import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { functionBaseUrl } from "@neon/env";

export default defineConfig(({ mode }) => {
  const loaded = loadEnv(mode, process.cwd(), "");
  const branchId = loaded.NEON_BRANCH_ID || process.env.NEON_BRANCH_ID;
  const hostSuffix =
    loaded.NEON_FUNCTION_HOST_SUFFIX || process.env.NEON_FUNCTION_HOST_SUFFIX;

  let neonApiUrl = loaded.VITE_API_BASE_URL || "";
  if (!neonApiUrl && branchId && hostSuffix) {
    try {
      neonApiUrl = functionBaseUrl("api", {
        NEON_BRANCH_ID: branchId,
        NEON_FUNCTION_HOST_SUFFIX: hostSuffix,
      });
    } catch {
      neonApiUrl = "";
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    publicDir: "picture",
    define: {
      __NEON_API_URL__: JSON.stringify(neonApiUrl),
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            icons: ["lucide-react"],
          },
        },
      },
    },
  };
});
