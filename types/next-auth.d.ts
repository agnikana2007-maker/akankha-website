import type { DefaultSession } from "next-auth";

type AppRole = "CUSTOMER" | "VENDOR" | "ADMIN";

declare module "next-auth" {
  interface Session {
    user: { id: string; role: AppRole } & DefaultSession["user"];
  }
  interface User {
    role?: AppRole;
  }
}
