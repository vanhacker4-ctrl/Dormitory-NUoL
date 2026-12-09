import { Hono } from "hono";
import { cors } from "hono/cors";
import type { Pool } from "pg";
import { types } from "pg";
import {
  validateDormitoryRuntimeEnv,
  type DormitoryRuntimeEnv,
} from "./config/env";
import { verifyAdminToken } from "./middleware/auth";
import { registerAuthRoutes } from "./routes/auth";
import { registerHealthRoutes } from "./routes/health";
import { registerLeaderRoutes } from "./routes/leaders";
import { registerNotificationRoutes } from "./routes/notifications";
import { registerRequestRoutes } from "./routes/requests";
import { registerStudentRoutes } from "./routes/students";

// Keep PostgreSQL DATE columns as exact YYYY-MM-DD strings without local TZ shifts
types.setTypeParser(1082, (val: string) => val);

export { validateDormitoryRuntimeEnv, type DormitoryRuntimeEnv } from "./config/env";

export function createDormitoryApp(
  pool: Pool,
  runtimeEnv: DormitoryRuntimeEnv
): Hono {
  validateDormitoryRuntimeEnv(runtimeEnv);

  const app = new Hono();

  app.use(
    "*",
    cors({
      origin: "*",
      allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowHeaders: ["Content-Type", "Authorization"],
    })
  );

  const verifyToken = (authHeader: string | undefined) =>
    verifyAdminToken(authHeader, runtimeEnv.ADMIN_AUTH_SECRET);

  const vapid = {
    publicKey: runtimeEnv.VAPID_PUBLIC_KEY,
    privateKey: runtimeEnv.VAPID_PRIVATE_KEY,
    subject: runtimeEnv.VAPID_SUBJECT,
  };

  const trackBg = (p: Promise<unknown>) => {
    const safe = p.catch((err) => console.error("Background push task error:", err));
    runtimeEnv.onBackgroundTask?.(safe);
  };

  registerHealthRoutes(app, pool, runtimeEnv);
  registerAuthRoutes(app, pool, runtimeEnv);
  registerStudentRoutes(app, pool, verifyToken);
  registerRequestRoutes(app, pool, { verifyToken, vapid, trackBg });
  registerLeaderRoutes(app, pool, {
    verifyToken,
    adminEmail: runtimeEnv.ADMIN_EMAIL,
  });
  registerNotificationRoutes(app, pool, { verifyToken, vapid });

  return app;
}
