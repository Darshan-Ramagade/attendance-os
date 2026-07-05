import { z } from 'zod';

export const subjectSchema = z.object({
  name: z.string().min(1).max(120),
  code: z.string().max(30).optional(),
  semester: z.string().max(30).optional(),
});

export const divisionSchema = z.object({
  name: z.string().min(1).max(60),
  year: z.string().max(30).optional(),
  department: z.string().max(80).optional(),
});