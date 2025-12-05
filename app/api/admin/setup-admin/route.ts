import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const fullName = body.fullName?.trim();
    const email = body.email?.trim();
    const password = body.password?.trim();

    // Pastikan semua field wajib terisi
    if (!fullName || !email || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Cek email apakah sudah digunakan
    const emailExists = await prisma.user.findUnique({
      where: { email },
    });
    if (emailExists) {
      return NextResponse.json(
        { error: "Email already used" },
        { status: 400 }
      );
    }

    const hashed = await bcrypt.hash(password, 10);

    // roleId = 3 (ADMIN)
    const user = await prisma.user.create({
      data: {
        email,
        password: hashed, // simpan password yang sudah di-hash
        role: {
          connect: { id: 1 }, // assign role ADMIN melalui roleId
        },
        admin: {
          create: {
            fullName, // masukkan nama admin ke tabel admin
          },
        },
      },
    });

    return NextResponse.json(
      { message: "Admin registered", userId: user.id },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
