import { z } from 'zod';

export const historyQuerySchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  subjectId: z.string().optional(),
  divisionId: z.string().optional(),
  studentId: z.string().optional(),
  status: z.enum(['present', 'absent', 'late', 'leave', 'medical', 'sports', 'other']).optional(),
  search: z.string().optional(), // matches student name or PRN
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(25),
});