import { z } from "zod";

/**
 * Validation schema for project submissions.
 * Used by both the client form (via @hookform/resolvers/zod)
 * and the server action (for defense-in-depth).
 *
 * Database CHECK constraints provide a third layer of validation.
 */

// Valid category IDs — must match the seeded categories in the DB
export const CATEGORY_IDS = [
  "finance",
  "health",
  "education",
  "productivity",
  "ai-ml",
  "dev-tools",
  "ecommerce",
  "social",
  "gaming",
  "entertainment",
  "creative",
  "travel",
  "food",
  "news",
  "other",
] as const;

export const projectSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be 100 characters or less"),

  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must be 2000 characters or less"),

  github_url: z
    .string()
    .url("Must be a valid URL")
    .refine(
      (url) => url.includes("github.com"),
      "Must be a GitHub URL (github.com/...)"
    ),

  demo_url: z
    .string()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")), // allow empty string

  hero_image: z
  .string()
  .url("Must be a valid URL")
  .optional()
  .or(z.literal("")),

  category_id: z.enum(CATEGORY_IDS, {
    message: "Please select a category",
  }),

  tags: z
    .array(z.string().trim().min(1).max(30))
    .max(5, "Maximum 5 tags allowed"),

  tech_stack: z
    .array(z.string().trim().min(1).max(30))
    .max(10, "Maximum 10 tech stack items allowed"),
});

export type ProjectFormValues = z.infer<typeof projectSchema>;