import { parseEnv } from "@neon/env";
import { attachDatabasePool } from "@neon/functions";
import { Pool } from "pg";
import config from "../neon";
import { createDormitoryApp } from "./createApp";

const env = parseEnv(config, "api");

const pool = new Pool({
  connectionString: env.postgres.databaseUrl,
  max: 5,
});
attachDatabasePool(pool);

const app = createDormitoryApp(pool, {
  ADMIN_AUTH_SECRET: env.function.ADMIN_AUTH_SECRET,
  ADMIN_EMAIL: env.function.ADMIN_EMAIL,
  ADMIN_PASSCODE: env.function.ADMIN_PASSCODE,
  STAFF_EMAIL: env.function.STAFF_EMAIL,
  STAFF_PASSCODE: env.function.STAFF_PASSCODE,
  VAPID_PUBLIC_KEY: env.function.VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY: env.function.VAPID_PRIVATE_KEY,
  VAPID_SUBJECT: env.function.VAPID_SUBJECT,
  NEON_BRANCH: process.env.NEON_BRANCH ?? "production",
});

export default app;
