import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        identifier: { label: "Email or NISN", type: "text" },
        password: { label: "Password", type: "password" },
      },                                           //Type '({ identifier, password }: Record<"identifier" | "password", string> | undefined) => Promise<{ id: number; email: string | null; password: string; createdAt: Date; role: Role; updatedAt: Date; } | null>' is not assignable to type '(credentials: Record<"identifier" | "password", string> | undefined, req: Pick<RequestInternal, "body" | "query" | "headers" | "method">) => Awaitable<...>'.↵ Type 'Promise<{ id: 
      async authorize({ identifier, password }) {
        const student = await prisma.student.findUnique({
          where: { nisn: identifier },
          include: { user: true },
        });

        const user =
          student?.user ||
          (await prisma.user.findUnique({
            where: { email: identifier },
          }));

        if (!user) return null;
        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return null;

        return user;
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) token.role = user.role;
      return token;
    },
    async session({ session, token }) {
      session.user.role = token.role;
      return session;
    },
  },

  pages: {
    signIn: "/login",
  },
});
