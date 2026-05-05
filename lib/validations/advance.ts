
// lib/validations/advance.ts
import { z } from "zod"

export const cashAdvanceSchema = z.object({
    amount: z
        .string()
        .min(1, "Amount is required")
        .transform((val) => parseFloat(val))
        .refine((val) => !isNaN(val) && val > 0, "Amount must be a positive number")
        .refine((val) => val <= 10_000_000, "Amount cannot exceed ₦10,000,000"),

    purpose: z
        .string()
        .min(10, "Please describe the purpose in at least 10 characters")
        .max(500),

    expectedDate: z
        .string()
        .refine((val) => !isNaN(Date.parse(val)), "Please select a valid date")
        .refine((val) => {
            const selectedDate = new Date(val);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            return selectedDate >= today;
        }, "Expected date cannot be in the past"),
})

export type CashAdvanceInput = z.infer<typeof cashAdvanceSchema>