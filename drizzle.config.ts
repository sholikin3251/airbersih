import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

loadEnvConfig(process.cwd());

const connectionString =
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL ??
    "postgresql://user:password@localhost:5432/airbersih?sslmode=require";

export default defineConfig({
    schema: "./db/schema.ts",
    out: "./drizzle",
    dialect: "postgresql",
    dbCredentials: {
        url: connectionString,
    },
});

