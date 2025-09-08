/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;
  try {
    const enrollment = await prisma.enrollment.create({
      data: { studentId: session.user.id, courseId: id },
    });
    return NextResponse.json(enrollment);
  } catch (error) {
    return NextResponse.json({ error: "Enrollment failed" }, { status: 400 });
  }
}
