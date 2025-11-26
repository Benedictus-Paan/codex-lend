import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";


export async function POST(req: Request) {
  try {
    // fetch data from the register page
    const body = await req.json()

    // add trim + declare body.json
    const email = body.email?.trim();
    const fullName = body.fullName?.trim();
    const nisn = body.nisn?.trim();
    const className = body.className?.trim();
    const password = body.password?.trim();
    
    if (!fullName || !nisn || !className || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // check existing email, email found = allready used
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

    // check existing nisn, nisn found = allready registered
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

    // Create user + student
    const user = await prisma.user.create({
      data: {
        email: email || null, // nullable because email was optional
        password: hashed,     // pass but have been hashed by bcrypt
        role: "STUDENT",      // fixed role so that this register can't resulting other role 
        student: {      
          create: {           // now adding to student table (child)
            fullName,
            nisn,
            class: className,
          },
        },
      },
    });

    // success response
    return NextResponse.json(
      { message: "Student registered", userId: user.id },
      { status: 201 }
    );
    // error response (can be caused of server eror or just logic eror)
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
