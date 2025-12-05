import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {      
      id: string;
      email: string | null;
      role: "ADMIN" | "LIBRARIAN" | "STUDENT";
      roleId: number;
      fullName: string;
      nisn?: string;
      className?: string;
    };
  }

  interface User {
    id: string;
    email: string | null;
    role: "ADMIN" | "LIBRARIAN" | "STUDENT";
    roleId: number;
    fullName: string;
    nisn?: string;
    className?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    email: string | null;
    role: "ADMIN" | "LIBRARIAN" | "STUDENT";
    roleId: number;
    fullName: string;
    nisn?: string;
    className?: string;
  }
}