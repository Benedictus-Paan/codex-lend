import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {

    const body = await req.json();

    const identifier = body.identifier?.trim();
    const password = body.password?.trim();

    // checking all field was not empty
    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Missing identifier or password" },
        { status: 400 }
      );
    }

    // check login by email if user was using email
    let user = await prisma.user.findUnique({
      where: { email: identifier },
    });

    // if email was not found then try nisn
    if (!user) {
      const student = await prisma.student.findUnique({
        where: { nisn: identifier },
        include: { user: true },
      });

      if (student) user = student.user;
    }

    // if user was not found = response error 404 (user not found)
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // compare password to user password using bcrypt.compare
    // false = error invalid pass   true = proceed
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return NextResponse.json(
        { error: "Invalid password" },
        { status: 401 }
      );
    }

    // making a cookie to know which was this user id, what role this was, and email
    return NextResponse.json(
      {
        message: "Login successful",
        user: {
          id: user.id,
          role: user.role,
          email: user.email,
        },
      },
      { status: 200 }
    );
    // catch error (could be causef by server eror or intruder)
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
