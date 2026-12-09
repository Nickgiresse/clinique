import { z } from "zod";

export const SignupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Le nom doit contenir au moins 2 caractères.")
    .max(100, "Le nom est trop long."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Adresse email invalide."),
  phone: z
    .string()
    .trim()
    .min(8, "Le numéro de téléphone est trop court.")
    .max(20, "Le numéro de téléphone est trop long.")
    .regex(/^\+?[0-9\s().-]+$/, "Numéro de téléphone invalide."),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
    .max(72, "Le mot de passe ne peut pas dépasser 72 caractères."),
});

export const LoginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Adresse email invalide."),
  password: z.string().min(1, "Le mot de passe est requis."),
});

export type AuthState =
  | { errors?: Record<string, string>; message?: string }
  | undefined;

export function fieldErrors(error: z.ZodError) {
  const errors: Record<string, string> = {};

  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    errors[field] ??= issue.message;
  }

  return errors;
}
