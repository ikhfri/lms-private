/* eslint-disable @typescript-eslint/no-unused-vars */
// src/app/api/register/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs"; // npm install bcryptjs @types/bcryptjs

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  const { email, name, password, role = "STUDENT" } = await req.json();
  const hashedPassword = await hash(password, 12);

  try {
    const user = await prisma.user.create({
      data: { email, name, password: hashedPassword, role }, // Note: NextAuth typically handles email/password separately
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "User exists" }, { status: 400 });
  }
}
