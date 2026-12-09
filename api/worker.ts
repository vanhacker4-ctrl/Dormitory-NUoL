import { Pool } from "pg";
import { createDormitoryApp } from "./createApp";

export interface CloudflareWorkerEnv {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
  DATABASE_URL: string;
  ADMIN_AUTH_SECRET: string;
  ADMIN_EMAIL?: string;
  ADMIN_PASSCODE: string;
  STAFF_EMAIL?: string;
  STAFF_PASSCODE: string;
  VAPID_PUBLIC_KEY: string;
  VAPID_PRIVATE_KEY: string;
  VAPID_SUBJECT?: string;
  NEON_BRANCH?: string;
}

export default {
  async fetch(
    request: Request,
    env: CloudflareWorkerEnv,
    ctx: { waitUntil: (promise: Promise<unknown>) => void }
  ): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/") && url.pathname !== "/api") {
      return env.ASSETS.fetch(request);
    }

    const requiredKeys: Array<keyof CloudflareWorkerEnv> = [
      "DATABASE_URL",
      "ADMIN_AUTH_SECRET",
      "ADMIN_PASSCODE",
      "STAFF_PASSCODE",
      "VAPID_PUBLIC_KEY",
      "VAPID_PRIVATE_KEY",
    ];
    const missing = requiredKeys.filter((key) => {
      const val = env[key];
      return typeof val !== "string" || val.trim().length === 0;
    });
    if (missing.length > 0) {
      const detail = `Missing required Worker environment variables: ${missing.join(", ")}. Configure .dev.vars for local dev or Wrangler secrets for production.`;
      console.error(`[worker] ${detail}`);
      return new Response(
        JSON.stringify({
          title: "Server Configuration Error",
          status: 500,
          detail,
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/problem+json" },
        }
      );
    }

    const pool = new Pool({
      connectionString: env.DATABASE_URL,
      max: 1,
    });

    const bgTasks: Array<Promise<unknown>> = [];
    const app = createDormitoryApp(pool, {
      ADMIN_AUTH_SECRET: env.ADMIN_AUTH_SECRET,
      ADMIN_EMAIL: env.ADMIN_EMAIL,
      ADMIN_PASSCODE: env.ADMIN_PASSCODE,
      STAFF_EMAIL: env.STAFF_EMAIL,
      STAFF_PASSCODE: env.STAFF_PASSCODE,
      VAPID_PUBLIC_KEY: env.VAPID_PUBLIC_KEY,
      VAPID_PRIVATE_KEY: env.VAPID_PRIVATE_KEY,
      VAPID_SUBJECT: env.VAPID_SUBJECT,
      NEON_BRANCH: env.NEON_BRANCH ?? "cloudflare-workers",
      onBackgroundTask: (promise) => {
        bgTasks.push(promise);
      },
    });

    try {
      return await app.fetch(request);
    } finally {
      ctx.waitUntil(
        Promise.allSettled(bgTasks).finally(() => pool.end().catch(() => {}))
      );
    }
  },
};
