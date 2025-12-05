import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

// Type definition untuk return authorize
interface AuthUser {
  id: string;
  email: string | null;
  fullName: string;
  role: "ADMIN" | "LIBRARIAN" | "STUDENT";
  roleId: number;
  nisn?: string;
  className?: string;
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        identifier: { label: "Email atau NISN", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials): Promise<AuthUser | null> {
        if (!credentials?.identifier || !credentials?.password) {
          throw new Error("Harap isi email/NISN dan password");
        }

        const { identifier, password } = credentials;
        let user = null;
        let profileData = null;

        try {
          // LOGIKA: Jika identifier mengandung @, cari di tabel User
          if (identifier.includes('@')) {
            // Cari user berdasarkan email
            user = await prisma.user.findUnique({
              where: { email: identifier },
              include: {
                role: true
              }
            });

            if (!user) {
              throw new Error("Email tidak ditemukan");
            }
          } 
          // Jika identifier TIDAK mengandung @, cari sebagai NISN
          else {
            // Cari student berdasarkan NISN
            const student = await prisma.student.findUnique({
              where: { nisn: identifier },
              include: {
                user: {
                  include: {
                    role: true
                  }
                }
              }
            });

            if (!student) {
              throw new Error("NISN tidak ditemukan");
            }

            user = student.user;
            profileData = {
              type: "student",
              data: student
            };
          }

          // VERIFIKASI PASSWORD
          const passwordMatch = await bcrypt.compare(password, user.password);
          if (!passwordMatch) {
            throw new Error("Password salah");
          }

          // AMBIL DATA PROFILE BERDASARKAN ROLE
          let fullName = "";
          let nisn = undefined;
          let className = undefined;

          // Jika sudah punya profileData (login dengan NISN)
          if (profileData && profileData.type === "student") {
            fullName = profileData.data.fullName;
            nisn = profileData.data.nisn;
            className = profileData.data.class;
          } 
          // Jika login dengan email, cari profile berdasarkan role
          else {
            if (user.role.id === 3) { // STUDENT
              const student = await prisma.student.findUnique({
                where: { userId: user.id }
              });
              if (student) {
                fullName = student.fullName;
                nisn = student.nisn;
                className = student.class;
              }
            } 
            else if (user.role.id === 2) { // LIBRARIAN
              const librarian = await prisma.librarian.findUnique({
                where: { userId: user.id }
              });
              if (librarian) {
                fullName = librarian.fullName;
              }
            } 
            else if (user.role.id === 1) { // ADMIN
              const admin = await prisma.admin.findUnique({
                where: { userId: user.id }
              });
              if (admin) {
                fullName = admin.fullName;
              }
            }
          }

          // TYPE CAST role string ke specific type
          const role = user.role.role as "ADMIN" | "LIBRARIAN" | "STUDENT";

          // RETURN USER OBJECT UNTUK SESSION
          return {
            id: user.id.toString(),
            email: user.email,
            role: role,
            roleId: user.role.id,
            fullName: fullName,
            nisn: nisn,
            className: className
          };

        } catch (error: any) {
          console.error("Auth error:", error);
          throw new Error(error.message || "Terjadi kesalahan saat login");
        }
      }
    })
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const authUser = user as AuthUser;
        token.id = authUser.id;
        token.email = authUser.email;
        token.role = authUser.role;
        token.roleId = authUser.roleId;
        token.fullName = authUser.fullName;
        token.nisn = authUser.nisn;
        token.className = authUser.className;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string | null;
        session.user.role = token.role as "ADMIN" | "LIBRARIAN" | "STUDENT";
        session.user.roleId = token.roleId as number;
        session.user.fullName = token.fullName as string;
        session.user.nisn = token.nisn as string | undefined;
        session.user.className = token.className as string | undefined;
      }
      return session;
    }
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};