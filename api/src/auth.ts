import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db } from "./database";
import type { AccessControl } from "better-auth/plugins/access";
import { organization } from "better-auth/plugins";
import * as schema from "./database/schema";
import { ac, admin, member, owner, viewer } from "./permissions";

export const auth = betterAuth({
  baseURL: "http://localhost:3000",
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  plugins: [
    organization({
      ac: ac as unknown as AccessControl,
      roles: { viewer, member, admin, owner }
    })
  ],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema
  }),

});