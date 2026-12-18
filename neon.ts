import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // Declare your Neon services here
  preview: {
    realtime: { allowedOrigins: ["http://localhost:3000", "http://127.0.0.1:3000"] },
  },
  auth: true,
  // Enable after upgrading the organization from Free to a paid plan.
  aiGateway: process.env.ENABLE_AI_GATEWAY === "true" ? true : undefined,
  functions: {
    hello: { name: "Hello World", source: "./hello.ts" },
    insights: {
      name: "Portfolio insights",
      source: "./functions/insights.ts",
      env: { ORIGIN_SECRET: process.env.ORIGIN_SECRET! },
    },
  },
  buckets: {
    // "private" is the default; use "public_read" for anonymous reads
    assets: { access: "private" },
  },
  // Branch policy: per-branch tuning
  branch: (branch) => {
    if (branch.isDefault) {
      // Default branch: no overrides, uses project defaults
      return {};
    }
    if (!branch.exists) {
      // New non-default branches: auto-expire
      // Run `neon checkout <name>` to create a new branch with these settings
      return { ttl: "7d" };
    }
    // Existing branch: no changes
    return {};
  },
});
