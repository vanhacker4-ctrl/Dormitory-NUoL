import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  auth: false,
  functions: {
    api: {
      name: "dormitory api",
      source: "api/index.ts",
      env: {
        ADMIN_AUTH_SECRET: {
          value: process.env.ADMIN_AUTH_SECRET,
          required: true,
        },
        ADMIN_PASSCODE: {
          value: process.env.ADMIN_PASSCODE,
          required: true,
        },
        STAFF_PASSCODE: {
          value: process.env.STAFF_PASSCODE,
          required: true,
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
