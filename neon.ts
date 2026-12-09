import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  auth: false,
  functions: {
    api: {
      name: "dormitory api",
      source: "backend/index.ts",
      env: {
        ADMIN_AUTH_SECRET: {
          value: process.env.ADMIN_AUTH_SECRET,
          required: true,
        },
        ADMIN_EMAIL: {
          value: process.env.ADMIN_EMAIL,
          required: false,
        },
        ADMIN_PASSCODE: {
          value: process.env.ADMIN_PASSCODE,
          required: true,
        },
        STAFF_EMAIL: {
          value: process.env.STAFF_EMAIL,
          required: false,
        },
        STAFF_PASSCODE: {
          value: process.env.STAFF_PASSCODE,
          required: true,
        },
        VAPID_PUBLIC_KEY: {
          value: process.env.VAPID_PUBLIC_KEY,
          required: true,
        },
        VAPID_PRIVATE_KEY: {
          value: process.env.VAPID_PRIVATE_KEY,
          required: true,
        },
        VAPID_SUBJECT: {
          value: process.env.VAPID_SUBJECT,
          required: false,
        },
      },
    },
  },
  branch: (branch) => {
    if (branch.isDefault) {
      return {};
    }
    if (!branch.exists) {
      return { ttl: "7d" };
    }
    return {};
  },
});
