import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {

    const body = await req.json();

    const fullName = body.fullName?.trim();
    const email = body.email?.trim();
    const password = body.password?.trim();

    // re check field (cant be empty)
    if (!fullName || !email || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // find specific email to know is the email allready being used or not
    // yes = error 400, no = proceed 
    const emailExists = await prisma.user.findUnique({
      where: { email },
    });
    if (emailExists) {
      return NextResponse.json(
        { error: "Email already used" },
        { status: 400 }
      );
    }

    // hashing password as hashed
    const hashed = await bcrypt.hash(password, 10);

    // start creating or inserting
    const user = await prisma.user.create({
      data: {
        email,
        password: hashed,   // password was hashed before being inserted
        role: "ADMIN",      // fixed role
        admin: {
          create: {         // start adding on admin table
            fullName,       // insert fullname
          },
        },
      },
    });

    // success response
    return NextResponse.json(
      { message: "Admin registered", userId: user.id },
      { status: 201 }
    );

    // error response (error = server error / logic)
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
