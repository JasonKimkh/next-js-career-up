import { z } from 'zod'

// --- Step schemas ---

export const step1Schema = z.object({
  title: z
    .string()
    .min(1, '제목을 입력하세요.')
    .max(100, '제목은 100자 이하여야 합니다.'),
  description: z
    .string()
    .max(500, '설명은 500자 이하여야 합니다.')
    .optional(),
  priority: z.enum(['low', 'medium', 'high']),
})

export const step2Schema = z.object({
  assigneeId: z.string().optional(),
  dueDate: z
    .string()
    .optional()
    .refine(
      (val) => !val || !isNaN(Date.parse(val)),
      { message: '올바른 날짜 형식이 아닙니다.' }
    ),
})

// Full schema = step1 + step2 (step3 is review-only)
export const fullTaskSchema = step1Schema.merge(step2Schema)

export type Step1Data = z.infer<typeof step1Schema>
export type Step2Data = z.infer<typeof step2Schema>
export type TaskWizardData = z.infer<typeof fullTaskSchema>
