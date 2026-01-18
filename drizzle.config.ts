import { defineConfig } from "drizzle-kit";
import * as dotenv from "dotenv";

// Load .env manual karena drizzle-kit kadang berjalan di luar context Bun/Next
dotenv.config({ path: ".env.local" });

export default defineConfig({
  schema: "./db/schema.ts", // Path disesuaikan (tanpa src)
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
