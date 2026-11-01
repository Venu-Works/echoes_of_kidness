import { z } from "zod";

export const FeedbackSchema = z.object({
  type: z.enum(["suggestion", "problem", "other"]),
  message: z.string().trim().min(10, "Please write at least a few words").max(2000, "Please keep it under 2,000 characters"),
  email: z.string().trim().max(254).refine(
    (value) => value === "" || z.email().safeParse(value).success,
    "Enter a valid email, or leave it blank"
  ).optional(),
  page: z.string().max(300).refine(
    (value) => value.startsWith("/") && !value.startsWith("//") && !/[\\\s]/.test(value),
    "Page must be a local path"
  ).optional(),
  website: z.string().optional(),
});
