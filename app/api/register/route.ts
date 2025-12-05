import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Trim semua input
    const email = body.email?.trim();
    const fullName = body.fullName?.trim();
    const nisn = body.nisn?.trim();
    const className = body.className?.trim();
    const password = body.password?.trim();

    // Pastikan semua field wajib terisi
    if (!fullName || !nisn || !className || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Cek email (jika email diisi)
    if (email) {
      const emailExists = await prisma.user.findUnique({
        where: { email },
      });
      if (emailExists) {
        return NextResponse.json(
          { error: "Email already used" },
          { status: 400 }
        );
      }
    }

    // Cek nisn harus unik
    const nisnExists = await prisma.student.findUnique({
      where: { nisn },
    });
    if (nisnExists) {
      return NextResponse.json(
        { error: "NISN already exists" },
        { status: 400 }
      );
    }

    const hashed = await bcrypt.hash(password, 10);

    // roleId = 3 (STUDENT)
    const user = await prisma.user.create({
      data: {
        email: email || null, // email opsional
        password: hashed,     // simpan password hashed
        role: {
          connect: { id: 3 }, // assign role STUDENT
        },
        student: {
          create: {
            fullName,
            nisn,
            class: className,
          },
        },
      },
    });

    return NextResponse.json(
      { message: "Student registered", userId: user.id },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
