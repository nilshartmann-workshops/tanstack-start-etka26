import { z } from "zod/v4";

// ─── Schemas ──────────────────────────────────────────────────────────────────

export const CategoryIdSchema = z.enum([
  "katze",
  "hund",
  "reptil",
  "pflanze",
  "sonstiges",
]);
export type CategoryId = z.infer<typeof CategoryIdSchema>;

export const PostSchema = z.object({
  id: z.string(),
  title: z.string(),
  author: z.string(),
  description: z.string(),
  animal: z.string(),
  timeframe: z.string(),
  location: z.string(),
  category: CategoryIdSchema,
  interested: z.number().int().nonnegative(),
  createdAt: z.iso.datetime(),
});
export type Post = z.infer<typeof PostSchema>;

export const OfferSchema = z.object({
  id: z.string(),
  postId: z.string(),
  author: z.string(),
  text: z.string(),
  createdAt: z.iso.datetime(),
});
export type Offer = z.infer<typeof OfferSchema>;

export const CreateOfferSchema = z.object({
  author: z.string().min(1, "Benutzername darf nicht leer sein."),
  text: z.string().min(1, "Hilfsangebot darf nicht leer sein."),
});
export type CreateOfferInput = z.infer<typeof CreateOfferSchema>;

/**
 * POST /api/posts
 * Neues Gesuch erstellen.
 */
export const CreatePostSchema = z.object({
  title: z.string().min(1),
  author: z.string().min(1),
  description: z.string().min(1),
  animal: z.string().min(1),
  timeframe: z.string().min(1),
  location: z.string().min(1),
  category: CategoryIdSchema,
});
export type CreatePostInput = z.infer<typeof CreatePostSchema>;
