import type { NextAuthConfig } from "next-auth";

export default {
  providers: [],
  trustHost: true,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  callbacks: {
    authorized({ auth, request }) {
      const path = request.nextUrl.pathname;
      const role = auth?.user?.role;
      if (path.startsWith("/admin")) return role === "ADMIN";
      if (path.startsWith("/vendor")) return role === "VENDOR" || role === "ADMIN";
      if (path.startsWith("/dashboard")) return !!auth?.user;
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.role = (token.role as "CUSTOMER" | "VENDOR" | "ADMIN") ?? "CUSTOMER";
        session.user.id = token.id as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
