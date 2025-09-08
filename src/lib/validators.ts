import { z } from "zod";

// Skema untuk membuat dan memperbarui kursus
export const createCourseSchema = z.object({
  title: z.string().min(3, "Judul minimal harus 3 karakter"),
  description: z.string().min(10, "Deskripsi minimal harus 10 karakter"),
});

export const updateCourseSchema = z.object({
  title: z.string().min(3, "Judul minimal harus 3 karakter").optional(),
  description: z
    .string()
    .min(10, "Deskripsi minimal harus 10 karakter")
    .optional(),
});

// --- Skema untuk Kuis ---
const answerSchema = z.object({
  text: z.string().min(1, "Teks jawaban tidak boleh kosong"),
  isCorrect: z.boolean(),
});

const questionSchema = z.object({
  text: z.string().min(5, "Teks pertanyaan minimal harus 5 karakter"),
  answers: z
    .array(answerSchema)
    .min(2, "Harus ada minimal 2 pilihan jawaban")
    .refine(
      (answers) => {
        return answers.filter((a) => a.isCorrect).length === 1;
      },
      {
        message:
          "Setiap pertanyaan harus memiliki tepat satu jawaban yang benar.",
      }
    ),
});

export const createQuizSchema = z.object({
  title: z.string().min(3, "Judul kuis minimal harus 3 karakter"),
  description: z.string().optional(),
  passingGrade: z
    .number()
    .int()
    .min(0)
    .max(100, "Passing grade harus antara 0 dan 100"),
  questions: z
    .array(questionSchema)
    .min(1, "Kuis harus memiliki minimal 1 pertanyaan"),
});

export const submitQuizSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().cuid("ID pertanyaan tidak valid"),
        chosenAnswerId: z.string().cuid("ID jawaban tidak valid"),
      })
    )
    .min(1, "Harus ada setidaknya satu jawaban yang dikirim"),
});

// --- BARU: Skema untuk Tugas / Submission ---

// Skema untuk siswa saat mengirimkan tugas
export const createSubmissionSchema = z.object({
  fileUrl: z.string().url({ message: "URL file tidak valid" }),
});

// Skema untuk mentor saat memberikan nilai
export const gradeSubmissionSchema = z.object({
  score: z.number().min(0, "Nilai minimal 0").max(100, "Nilai maksimal 100"),
  feedback: z.string().optional(),
});
