import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

// NEXTAUTH CONFIG
const handler = NextAuth({
  session: {
    strategy: "jwt",
  },

  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        identifier: { label: "Email atau NISN", type: "text" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        const identifier = credentials?.identifier?.trim();
        const password = credentials?.password?.trim();

        if (!identifier || !password) return null;

        // 1. CARI USER BERDASARKAN EMAIL
        let user = await prisma.user.findUnique({
          where: { email: identifier },
        });

        // 2. KALAU TIDAK ADA EMAIL, CARI BERDASARKAN NISN
        if (!user) {
          const student = await prisma.student.findUnique({
            where: { nisn: identifier },
            include: { user: true },
          });

          if (student) user = student.user;
        }

        // Jika tetap tidak ada
        if (!user) return null;

        // 3. Compare Password
        const match = await bcrypt.compare(password, user.password);
        if (!match) return null;

        return {
          id: String(user.id),
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      // hanya ketika login
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },

    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    },

    async redirect({ url, baseUrl, token }) {
      if (!token) return "/login";

      if (token.role === "ADMIN") return "/admin/dashboard";
      if (token.role === "LIBRARIAN") return "/librarian/dashboard";
      if (token.role === "STUDENT") return "/student/home";

      return baseUrl;
    },
  },

  pages: {
    signIn: "/login",
  },

  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };
