import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const RequirementsSchema = z.object({
  destinations: z.array(z.string()).default([]),
  startDate: isoDate.nullable().default(null),
  endDate: isoDate.nullable().default(null),
  durationDays: z.number().int().min(1).max(60).nullable().default(null),
  travellers: z.number().int().min(1).max(50).nullable().default(null),
  budgetAmount: z.number().positive().nullable().default(null),
  budgetCurrency: z.string().length(3).nullable().default(null),
  hotelCategory: z.string().nullable().default(null),
  transport: z.string().nullable().default(null),
  interests: z.array(z.string()).default([]),
});

export type Requirements = z.infer<typeof RequirementsSchema>;
