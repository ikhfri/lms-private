/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import PDFDocument from "pdfkit";
import { writeFile } from "fs/promises";
import path from "path";

const prisma = new PrismaClient();

export async function GET(
  req: NextRequest,
  { params }: { params: { courseId: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { courseId } = params;
  const studentId = session.user.id;

  // Check eligibility
  const enrollment = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId, courseId } },
  });
  if (!enrollment)
    return NextResponse.json({ error: "Not enrolled" }, { status: 403 });

  const quizAttempt = await prisma.quizAttempt.findFirst({
    where: {
      studentId,
      quizId: {
        in: (
          await prisma.quiz.findMany({ where: { courseId } })
        ).map((q) => q.id),
      },
    },
  });
  if (!quizAttempt || quizAttempt.score < 70) {
    return NextResponse.json({ error: "Quiz not passed" }, { status: 403 });
  }

  const submission = await prisma.submission.findFirst({
    where: { studentId, courseId },
  });
  if (!submission?.score || submission.score < 70) {
    return NextResponse.json(
      { error: "Submission not graded sufficiently" },
      { status: 403 }
    );
  }

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  const doc = new PDFDocument();
  const fileName = `certificate-${Date.now()}.pdf`;
  const filePath = path.join(process.cwd(), "public", "certificates", fileName);
  doc.pipe(require("fs").createWriteStream(filePath));

  doc.fontSize(25).text("Certificate of Completion", 100, 100);
  doc.text(`Course: ${course?.title}`, 100, 150);
  doc.text(`Student: ${session.user.name}`, 100, 200);
  doc.text(`Issued: ${new Date().toLocaleDateString()}`, 100, 250);
  doc.end();

  const certificate = await prisma.certificate.create({
    data: { studentId, courseId, pdfUrl: `/certificates/${fileName}` },
  });

  return NextResponse.json({ pdfUrl: certificate.pdfUrl });
}
