import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {

    // trying to fetch data as body (await so that the it wait till the data fetched then run the other code)  
    const body = await req.json();

    const fullName = body.fullname?.trim();
    const email = body.email?.trim();
    const password = body.password?.trim();

    // check all field to be filled
    if (!fullName || !email || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // chechk specific email (insereted by user on the register field)
    // if the email was on the database = email was used
    const emailExists = await prisma.user.findUnique({
      where: { email },
    });
    if (emailExists) {
      return NextResponse.json(
        { error: "Email already used" },
        { status: 400 }
      );
    }
    
    // hashing pasword, declare hashed password as "hashed"
    const hashed = await bcrypt.hash(password, 10);

    // starting create a user (insert)
    const user = await prisma.user.create({
      data: {
        email,               
        password: hashed,   // only hashed password will be inserted  
        role: "LIBRARIAN",  // fixed role 
        librarian: {        // add to librarian table (chiild)
          create: {
            fullName,       // inserting fullname
          },
        },
      },
    });

    // success response
    return NextResponse.json(
      { message: "Librarian registered", userId: user.id },
      { status: 201 }
    );
    // error response, if error = caused by server error or logic eror
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
