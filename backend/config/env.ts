export interface DormitoryRuntimeEnv {
  ADMIN_AUTH_SECRET: string;
  ADMIN_EMAIL?: string;
  ADMIN_PASSCODE: string;
  STAFF_EMAIL?: string;
  STAFF_PASSCODE: string;
  VAPID_PUBLIC_KEY: string;
  VAPID_PRIVATE_KEY: string;
  VAPID_SUBJECT?: string;
  NEON_BRANCH?: string;
  onBackgroundTask?: (promise: Promise<unknown>) => void;
}

/**
 * Ensures all required backend runtime environment variables are present
 * before registering routes or handling requests.
 */
export function validateDormitoryRuntimeEnv(
  runtimeEnv: Partial<DormitoryRuntimeEnv>
): void {
  const requiredKeys: Array<keyof DormitoryRuntimeEnv> = [
    "ADMIN_AUTH_SECRET",
    "ADMIN_PASSCODE",
    "STAFF_PASSCODE",
    "VAPID_PUBLIC_KEY",
    "VAPID_PRIVATE_KEY",
  ];

  const missing = requiredKeys.filter((key) => {
    const val = runtimeEnv[key];
    return typeof val !== "string" || val.trim().length === 0;
  });

  if (missing.length > 0) {
    throw new Error(
      `Missing required backend environment variables: ${missing.join(", ")}. ` +
        `Copy .env.example to .env.local and configure them.`
    );
  }
}
