/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(
  req: NextRequest,
  { params }: { params: { courseId: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { courseId } = params;
  const { answers } = await req.json(); 

  const quiz = await prisma.quiz.findFirst({ where: { courseId } });
  if (!quiz) return NextResponse.json({ error: "No quiz" }, { status: 404 });

  const questions = quiz.questions as any[];
  let score = 0;
  questions.forEach((q, i) => {
    if (answers[i] === q.correct) score++;
  });
  const total = questions.length;
  const percentage = Math.round((score / total) * 100);

  const attempt = await prisma.quizAttempt.create({
    data: { studentId: session.user.id, quizId: quiz.id, score: percentage },
  });

  return NextResponse.json({ ...attempt, percentage });
}
