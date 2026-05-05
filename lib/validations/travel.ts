// ZOD SCHEMA: Define What Valid Data Looks Like

// lib/validations/travel.ts
import { z } from "zod"

export const travelRequestSchema = z.object({
    destination: z
        .string()
        .min(3, "Destination must be at least 3 characters")
        .max(100),

    purpose: z
        .string()
        .min(10, "Please describe the purpose in at least 10 characters")
        .max(500),

    startDate: z
        .string()
        .refine((val) => !isNaN(Date.parse(val)), "Please select a valid start date")
        .refine((val) => {
            const selectedDate = new Date(val);
            const today = new Date();
            today.setHours(0, 0, 0, 0); // reset to midnight for comparison
            return selectedDate >= today;
        }, "Start date cannot be in the past"),

    endDate: z
        .string()
        .refine((val) => !isNaN(Date.parse(val)), "Please select a valid end date"),

    estimatedCost: z
        .string()
        .optional()
        .transform((val) => (val ? parseFloat(val) : undefined))
        .refine((val) => val === undefined || val > 0, "Cost must be a positive number"),
})
    // Cross-field validation: end date must be after start date
    .refine(
        (data) => new Date(data.endDate) >= new Date(data.startDate),
        {
            message: "End date must be after start date",
            path: ["endDate"], // which field shows the error
        }
    )

export type TravelRequestInput = z.infer<typeof travelRequestSchema>